import React, { useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  FileText,
  Table2,
  Camera,
  ClipboardCheck,
  LayoutTemplate,
  PackagePlus,
  ShieldCheck,
  AlertTriangle,
  Clock3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  BeforeAfterPair,
  ChecklistItem,
  ChecklistStatus,
  EquipmentCatalogPreset,
  EquipmentItem,
  EvidencePhoto,
  ReportData,
  ReportTemplateMeta,
  VerdictStatus,
} from '../types';
import {
  createEmptyBeforeAfterPair,
  createId,
  EQUIPMENT_CATALOG_BY_SYSTEM,
  QUICK_SNIPPETS_BY_SYSTEM,
  REPORT_TEMPLATES,
  SYSTEM_META,
} from '../data/defaults';
import { optimizeImageForStorage } from '../utils/storage';

interface ReportTabProps {
  report: ReportData;
  compact?: boolean;
  onChange: (next: ReportData) => void;
  onApplyTemplate: (templateId: ReportTemplateMeta['id']) => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10';
const labelClass = 'mb-1.5 block text-xs font-semibold text-slate-700';

const DOC_TYPES = [
  'Laudo Técnico',
  'Relatório Técnico',
  'Parecer Técnico',
  'Relatório de Manutenção',
  'Vistoria Técnica',
];

const CHECKLIST_OPTIONS: {
  value: ChecklistStatus;
  label: string;
  activeClass: string;
}[] = [
  {
    value: 'aprovado',
    label: 'Aprovado',
    activeClass: 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold',
  },
  {
    value: 'corrigido',
    label: 'Corrigido',
    activeClass: 'border-sky-600 bg-sky-50 text-sky-800 font-semibold',
  },
  {
    value: 'atencao',
    label: 'Atenção',
    activeClass: 'border-amber-600 bg-amber-50 text-amber-800 font-semibold',
  },
  {
    value: 'reprovado',
    label: 'Reprovado',
    activeClass: 'border-red-600 bg-red-50 text-red-800 font-semibold',
  },
  {
    value: 'na',
    label: 'N/A',
    activeClass: 'border-slate-500 bg-slate-100 text-slate-800 font-semibold',
  },
];

const VERDICT_OPTIONS: {
  value: Exclude<VerdictStatus, ''>;
  label: string;
  description: string;
  icon: typeof CheckCircle2;
  activeClass: string;
  badgeClass: string;
}[] = [
  {
    value: 'resolvido',
    label: 'RESOLVIDO / APROVADO',
    description: 'Atendimento finalizado com sistema operando normalmente.',
    icon: CheckCircle2,
    activeClass: 'border-emerald-600 bg-emerald-50/70',
    badgeClass: 'text-emerald-700',
  },
  {
    value: 'ressalvas',
    label: 'CONCLUÍDO COM RESSALVAS',
    description: 'Operacional, porém com pontos de atenção registrados.',
    icon: AlertTriangle,
    activeClass: 'border-amber-600 bg-amber-50/70',
    badgeClass: 'text-amber-700',
  },
  {
    value: 'pendente',
    label: 'PENDENTE / REQUER ORÇAMENTO',
    description: 'Aguardando troca de peças, equipamento ou aprovação.',
    icon: Clock3,
    activeClass: 'border-orange-600 bg-orange-50/70',
    badgeClass: 'text-orange-700',
  },
];

const DEFAULT_VERDICT_SUMMARIES: Record<
  'hd' | 'ip',
  Record<Exclude<VerdictStatus, ''>, string>
> = {
  hd: {
    resolvido:
      'Atendimento concluído com sistema HD restabelecido, imagem validada e gravação ativa no DVR.',
    ressalvas:
      'Sistema HD operacional, porém com pontos de atenção registrados que requerem acompanhamento preventivo.',
    pendente:
      'Aguardando aprovação de orçamento ou troca de componentes para normalização completa do sistema HD / DVR.',
  },
  ip: {
    resolvido:
      'Atendimento concluído com câmeras IP restabelecidas, alimentação PoE estável e gravação ativa no NVR.',
    ressalvas:
      'Sistema IP operacional, porém com pontos de atenção na rede/NVR registrados para acompanhamento.',
    pendente:
      'Aguardando aprovação de orçamento ou troca de ativos de rede/NVR para normalização completa do sistema IP.',
  },
};

const ALL_DEFAULT_VERDICT_SUMMARIES = new Set<string>([
  ...Object.values(DEFAULT_VERDICT_SUMMARIES.hd),
  ...Object.values(DEFAULT_VERDICT_SUMMARIES.ip),
]);

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

function parseNumericQuantity(qty: string): number {
  const match = /\d+/.exec(qty);
  return match ? Number(match[0]) : 0;
}

export function ReportTab({
  report,
  compact = false,
  onChange,
  onApplyTemplate,
}: ReportTabProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [openSnippetSections, setOpenSnippetSections] = useState<Record<string, boolean>>({});
  const [pendingVerdict, setPendingVerdict] = useState<Exclude<VerdictStatus, ''> | null>(
    null
  );

  const systemMeta = SYSTEM_META[report.systemType];
  const systemSnippets = QUICK_SNIPPETS_BY_SYSTEM[report.systemType];
  const systemCatalog = EQUIPMENT_CATALOG_BY_SYSTEM[report.systemType];
  const activeChecklist = report.checklistBySystem[report.systemType];

  // Sections (strictly 3 objective sections)
  const updateSectionContent = (index: number, content: string) => {
    const nextSections = report.sections.map((sec, i) =>
      i === index ? { ...sec, content } : sec
    );
    onChange({ ...report, sections: nextSections });
  };

  const appendSnippetToSection = (index: number, text: string) => {
    const target = report.sections[index];
    if (!target) return;
    const current = target.content.trim();
    updateSectionContent(index, current ? `${current}\n\n${text}` : text);
  };

  // Checklist
  const updateChecklistItem = (id: string, patch: Partial<ChecklistItem>) => {
    const nextList = activeChecklist.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    onChange({
      ...report,
      checklistBySystem: {
        ...report.checklistBySystem,
        [report.systemType]: nextList,
      },
    });
  };

  // Equipment
  const addEquipmentRow = () => {
    const newItem: EquipmentItem = {
      id: createId('eq'),
      name: '',
      quantity: '01 un',
      capacityOrRole: '',
      notes: '',
    };
    onChange({
      ...report,
      showEquipmentTable: true,
      equipment: [...report.equipment, newItem],
    });
  };

  const addEquipmentFromCatalog = (preset: EquipmentCatalogPreset) => {
    const newItem: EquipmentItem = {
      id: createId('eq'),
      name: preset.name,
      quantity: preset.quantity,
      capacityOrRole: preset.capacityOrRole,
      notes: preset.notes,
    };
    onChange({
      ...report,
      showEquipmentTable: true,
      equipment: [...report.equipment, newItem],
    });
  };

  const updateEquipmentRow = (id: string, patch: Partial<EquipmentItem>) => {
    onChange({
      ...report,
      equipment: report.equipment.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    });
  };

  const removeEquipmentRow = (id: string) => {
    onChange({
      ...report,
      equipment: report.equipment.filter((row) => row.id !== id),
    });
  };

  const moveEquipmentRow = (index: number, direction: -1 | 1) => {
    onChange({
      ...report,
      equipment: moveItem(report.equipment, index, direction),
    });
  };

  // Before / After Comparison Pairs
  const addBeforeAfterPair = () => {
    onChange({
      ...report,
      beforeAfterPairs: [
        ...report.beforeAfterPairs,
        createEmptyBeforeAfterPair(`Comparativo ${report.beforeAfterPairs.length + 1}`),
      ],
    });
  };

  const updateBeforeAfterPair = (id: string, patch: Partial<BeforeAfterPair>) => {
    onChange({
      ...report,
      beforeAfterPairs: report.beforeAfterPairs.map((pair) =>
        pair.id === id ? { ...pair, ...patch } : pair
      ),
    });
  };

  const removeBeforeAfterPair = (id: string) => {
    const remaining = report.beforeAfterPairs.filter((pair) => pair.id !== id);
    onChange({
      ...report,
      beforeAfterPairs:
        remaining.length > 0 ? remaining : [createEmptyBeforeAfterPair()],
    });
  };

  const handleBeforeAfterUpload = async (
    pairId: string,
    side: 'before' | 'after',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      e.target.value = '';
      return;
    }
    try {
      const optimized = await optimizeImageForStorage(file, {
        maxWidth: 960,
        quality: 0.78,
      });
      if (side === 'before') {
        updateBeforeAfterPair(pairId, { beforeDataUrl: optimized });
      } else {
        updateBeforeAfterPair(pairId, { afterDataUrl: optimized });
      }
    } finally {
      e.target.value = '';
    }
  };

  // Additional Evidence Photos (NEVER auto-fill raw numeric filenames as captions)
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setPhotoError(null);
    setIsUploadingPhotos(true);

    try {
      const todayLabel = new Date().toLocaleDateString('pt-BR');
      const added: EvidencePhoto[] = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const optimized = await optimizeImageForStorage(file, {
          maxWidth: 980,
          quality: 0.78,
        });
        added.push({
          id: createId('photo'),
          dataUrl: optimized,
          caption: '',
          dateLocation: todayLabel,
        });
      }

      if (added.length > 0) {
        onChange({ ...report, photos: [...report.photos, ...added] });
      }
    } catch {
      setPhotoError('Erro ao processar uma ou mais imagens.');
    } finally {
      setIsUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const updatePhoto = (id: string, patch: Partial<EvidencePhoto>) => {
    onChange({
      ...report,
      photos: report.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const removePhoto = (id: string) => {
    onChange({
      ...report,
      photos: report.photos.filter((p) => p.id !== id),
    });
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    onChange({ ...report, photos: moveItem(report.photos, index, direction) });
  };

  const totalListedItems = report.equipment.length;
  const totalUnitCount = report.equipment.reduce(
    (sum, item) => sum + parseNumericQuantity(item.quantity),
    0
  );
  const checklistEvaluatedCount = activeChecklist.filter((c) => c.status !== 'na').length;

  return (
    <div className="space-y-4">
      {/* 1. One-Click Templates (Strictly matching active system HD / IP) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="h-4 w-4 text-slate-600" />
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Modelos Rápidos · {systemMeta.shortLabel}
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Preenche os 3 blocos e o checklist do modo selecionado
          </span>
        </div>

        <div
          className={`grid grid-cols-1 gap-2 ${
            compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {REPORT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onApplyTemplate(tpl.id)}
              className="group flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-slate-400 hover:bg-white cursor-pointer"
            >
              <span className="text-[10px] font-medium text-slate-500 group-hover:text-slate-700">
                {tpl.docType}
              </span>
              <span className="mt-0.5 text-xs font-semibold text-slate-900">
                {tpl.title}
              </span>
              <span className="mt-0.5 text-[11px] leading-snug text-slate-500">
                {tpl.subtitle}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Identification & Title */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <FileText className="h-4 w-4 text-slate-600" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Título e Tipo do Laudo
          </h2>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'}`}>
          <div className={compact ? 'sm:col-span-4' : 'md:col-span-3'}>
            <label htmlFor="doc-type" className={labelClass}>
              Tipo do Documento
            </label>
            <select
              id="doc-type"
              value={report.docType}
              onChange={(e) => onChange({ ...report, docType: e.target.value })}
              className={inputClass}
            >
              {DOC_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className={compact ? 'sm:col-span-8' : 'md:col-span-9'}>
            <label htmlFor="report-title" className={labelClass}>
              Título do Atendimento
            </label>
            <input
              id="report-title"
              type="text"
              value={report.title}
              onChange={(e) => onChange({ ...report, title: e.target.value })}
              placeholder={systemMeta.titlePlaceholder}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 3. Lean 3-Section Technical Narrative */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3.5 border-b border-slate-100 pb-2.5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Conteúdo Técnico (3 Seções Objetivas)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Textos rápidos adaptados exclusivamente ao <strong>{systemMeta.label}</strong>.
          </p>
        </div>

        <div className="space-y-3.5">
          {report.sections.slice(0, 3).map((section, idx) => {
            const isExpanded = openSnippetSections[section.id] ?? idx === 0;
            return (
              <div
                key={section.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5"
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {section.title}
                  </span>
                </div>

                <textarea
                  rows={compact ? 3 : 4}
                  value={section.content}
                  onChange={(e) => updateSectionContent(idx, e.target.value)}
                  placeholder={systemMeta.sectionPlaceholders[idx] || ''}
                  className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSnippetSections((prev) => ({
                        ...prev,
                        [section.id]: !isExpanded,
                      }))
                    }
                    className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                    Frases rápidas ({systemMeta.shortLabel})
                  </button>

                  {isExpanded &&
                    systemSnippets.map((snippet) => (
                      <button
                        key={snippet.id}
                        type="button"
                        onClick={() => appendSnippetToSection(idx, snippet.text)}
                        title={snippet.text}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-900 hover:text-white cursor-pointer"
                      >
                        + {snippet.label}
                      </button>
                    ))}
                </div>

                {/* Checkbox inside Section 03 */}
                {idx === 2 && (
                  <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={report.videosSentSeparately}
                      onChange={(e) =>
                        onChange({ ...report, videosSentSeparately: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-slate-900 accent-slate-900"
                    />
                    <span>
                      Vídeos comprobatórios enviados separadamente em conjunto com este laudo
                    </span>
                  </label>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Dynamic 6-Item Technical Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-slate-600" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Checklist Técnico · {systemMeta.shortLabel}
            </h2>
          </div>
          <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
            {checklistEvaluatedCount}/6 avaliados
          </span>
        </div>

        <div className={`grid grid-cols-1 gap-2.5 ${compact ? '' : 'lg:grid-cols-2'}`}>
          {activeChecklist.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="mb-2 text-xs font-semibold text-slate-900">
                {item.label}
              </div>
              <div className="mb-2 flex flex-wrap items-center gap-1">
                {CHECKLIST_OPTIONS.map((opt) => {
                  const isSelected = item.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateChecklistItem(item.id, { status: opt.value })}
                      className={`rounded border px-2 py-1 text-[11px] transition-colors whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? opt.activeClass
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={item.note}
                onChange={(e) => updateChecklistItem(item.id, { note: e.target.value })}
                placeholder="Observação curta (opcional)..."
                className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 5. Optional / Hideable Equipment Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div
          className={`mb-3 flex flex-col gap-2.5 border-b border-slate-100 pb-3 ${
            compact ? '' : 'xl:flex-row xl:items-start xl:justify-between'
          }`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Table2 className="h-4 w-4 shrink-0 text-slate-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Tabela de Equipamentos / Peças
              </h2>
              <span className="text-[11px] text-slate-400">(opcional)</span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Se ficar vazia ou oculta, esta seção não aparece no PDF final.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onChange({ ...report, showEquipmentTable: !report.showEquipmentTable })
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                report.showEquipmentTable
                  ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {report.showEquipmentTable ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Visível no PDF
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Oculta no PDF
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCatalogOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              Catálogo {systemMeta.shortLabel}
            </button>

            <button
              type="button"
              onClick={addEquipmentRow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar Item
            </button>
          </div>
        </div>

        {catalogOpen && (
          <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Catálogo Rápido · {systemMeta.label}
              </span>
              <button
                type="button"
                onClick={() => setCatalogOpen(false)}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Fechar
              </button>
            </div>
            <div
              className={`grid grid-cols-1 gap-2 ${
                compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {systemCatalog.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => addEquipmentFromCatalog(preset)}
                  className="flex flex-col items-start rounded-md border border-slate-200 bg-white px-2.5 py-2 text-left transition-colors hover:border-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-[10px] font-semibold text-slate-500">
                    {preset.category} · {preset.quantity}
                  </span>
                  <span className="mt-0.5 text-xs font-semibold text-slate-900">
                    + {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {report.equipment.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            Nenhum item listado — esta seção ficará oculta no PDF. Use <strong className="font-semibold text-slate-700">Catálogo {systemMeta.shortLabel}</strong> ou <strong className="font-semibold text-slate-700">Adicionar Item</strong> se houver troca de peças ou orçamento.
          </div>
        ) : (
          <div className="space-y-2.5">
            {report.equipment.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums">
                    Item {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEquipmentRow(idx, -1)}
                      className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === report.equipment.length - 1}
                      onClick={() => moveEquipmentRow(idx, 1)}
                      className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEquipmentRow(item.id)}
                      className="rounded border border-slate-200 bg-white p-1 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className={`grid grid-cols-1 gap-2 ${compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'}`}>
                  <div className={compact ? 'sm:col-span-9' : 'md:col-span-4'}>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateEquipmentRow(item.id, { name: e.target.value })}
                      placeholder="Item / Peça / Equipamento"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                  <div className={compact ? 'sm:col-span-3' : 'md:col-span-2'}>
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) => updateEquipmentRow(item.id, { quantity: e.target.value })}
                      placeholder="01 un"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                  <div className={compact ? 'sm:col-span-6' : 'md:col-span-3'}>
                    <input
                      type="text"
                      value={item.capacityOrRole}
                      onChange={(e) =>
                        updateEquipmentRow(item.id, { capacityOrRole: e.target.value })
                      }
                      placeholder="Função / Descrição"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                  <div className={compact ? 'sm:col-span-6' : 'md:col-span-3'}>
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => updateEquipmentRow(item.id, { notes: e.target.value })}
                      placeholder="Status / Observação"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
              <span>
                Itens listados:{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {totalListedItems}
                </strong>
              </span>
              <span>
                Soma das quantidades:{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {totalUnitCount} {totalUnitCount === 1 ? 'un.' : 'un.'}
                </strong>
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 6. Comparativo Antes e Depois (Side by Side) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-slate-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Comparativo Antes e Depois
              </h2>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Exibido lado a lado no PDF. Se nenhuma foto for enviada, o comparativo fica oculto.
            </p>
          </div>
          <button
            type="button"
            onClick={addBeforeAfterPair}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo Comparativo
          </button>
        </div>

        <div className="space-y-3.5">
          {report.beforeAfterPairs.map((pair, idx) => (
            <div
              key={pair.id}
              className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="mb-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={pair.title}
                  onChange={(e) =>
                    updateBeforeAfterPair(pair.id, { title: e.target.value })
                  }
                  placeholder={`Título do comparativo ${idx + 1} (ex.: Rack Principal)`}
                  className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-500 focus:outline-none"
                />
                {report.beforeAfterPairs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBeforeAfterPair(pair.id)}
                    title="Remover comparativo"
                    className="rounded border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(['before', 'after'] as const).map((side) => {
                  const isBefore = side === 'before';
                  const dataUrl = isBefore ? pair.beforeDataUrl : pair.afterDataUrl;
                  const caption = isBefore ? pair.beforeCaption : pair.afterCaption;
                  const inputId = `ba-${pair.id}-${side}`;
                  return (
                    <div
                      key={side}
                      className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 px-2.5 py-1.5">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                            isBefore
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {isBefore ? 'Antes' : 'Depois'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <label
                            htmlFor={inputId}
                            className="cursor-pointer text-[11px] font-semibold text-slate-700 hover:text-slate-900"
                          >
                            {dataUrl ? 'Trocar' : 'Enviar foto'}
                          </label>
                          {dataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBeforeAfterPair(
                                  pair.id,
                                  isBefore
                                    ? { beforeDataUrl: null }
                                    : { afterDataUrl: null }
                                )
                              }
                              className="text-[11px] font-medium text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              Remover
                            </button>
                          )}
                        </div>
                        <input
                          id={inputId}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleBeforeAfterUpload(pair.id, side, e)}
                          className="hidden"
                        />
                      </div>

                      {dataUrl ? (
                        <div className="aspect-[4/3] w-full bg-slate-100">
                          <img
                            src={dataUrl}
                            alt={caption || (isBefore ? 'Foto Antes' : 'Foto Depois')}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <label
                          htmlFor={inputId}
                          className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-1.5 bg-slate-50 text-slate-400 transition-colors hover:bg-slate-100/80"
                        >
                          <ImagePlus className="h-5 w-5" />
                          <span className="text-[11px] font-medium text-slate-600">
                            Clique para enviar foto ({isBefore ? 'Antes' : 'Depois'})
                          </span>
                        </label>
                      )}

                      <div className="border-t border-slate-100 p-2">
                        <input
                          type="text"
                          value={caption}
                          onChange={(e) =>
                            updateBeforeAfterPair(
                              pair.id,
                              isBefore
                                ? { beforeCaption: e.target.value }
                                : { afterCaption: e.target.value }
                            )
                          }
                          placeholder={
                            isBefore
                              ? 'Legenda técnica (ex.: Cabos sem identificação)...'
                              : 'Legenda técnica (ex.: Após organização e testes)...'
                          }
                          className="w-full rounded border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Additional Evidence Photo Registry (NO numeric filenames as caption!) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2.5 border-b border-slate-100 pb-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Registro Fotográfico Adicional <span className="text-xs font-normal text-slate-400">(opcional)</span>
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Escreva legendas técnicas descritivas. Nomes de arquivo numéricos nunca são exibidos no PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Fotos por linha no PDF"
              className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => onChange({ ...report, photoColumns: 2 })}
                className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  report.photoColumns === 2
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600'
                }`}
              >
                2/linha
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...report, photoColumns: 3 })}
                className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  report.photoColumns === 3
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600'
                }`}
              >
                3/linha
              </button>
            </div>

            <input
              ref={photoInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploadingPhotos}
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {isUploadingPhotos ? 'Processando...' : 'Adicionar Fotos'}
            </button>
          </div>
        </div>

        {photoError && (
          <p className="mb-2.5 text-xs font-medium text-red-700">{photoError}</p>
        )}

        {report.photos.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            Nenhuma evidência adicional anexada.
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-3 ${
              compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {report.photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
              >
                <div className="aspect-[4/3] w-full bg-slate-100">
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption || `Evidência adicional ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-2.5">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                      Data / Local · Figura {idx + 1}
                    </label>
                    <input
                      type="text"
                      value={photo.dateLocation}
                      onChange={(e) =>
                        updatePhoto(photo.id, { dateLocation: e.target.value })
                      }
                      placeholder="Ex.: 25/12/2026 · Fundos da Loja"
                      className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                      Legenda Técnica
                    </label>
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) =>
                        updatePhoto(photo.id, { caption: e.target.value })
                      }
                      placeholder="Descreva a evidência técnica..."
                      className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePhoto(idx, -1)}
                        className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === report.photos.length - 1}
                        onClick={() => movePhoto(idx, 1)}
                        className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 8. Final Verdict Box */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-slate-600" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Parecer Final
            </h2>
          </div>
          {report.verdict && (
            <button
              type="button"
              onClick={() => {
                setPendingVerdict(null);
                onChange({ ...report, verdict: '' });
              }}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Limpar seleção
            </button>
          )}
        </div>

        <div className={`grid grid-cols-1 gap-2 ${compact ? '' : 'sm:grid-cols-3'}`}>
          {VERDICT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = report.verdict === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  if (report.verdict === opt.value) return;
                  const currentSummary = report.verdictSummary.trim();
                  const nextDefault =
                    DEFAULT_VERDICT_SUMMARIES[report.systemType][opt.value];
                  if (
                    !currentSummary ||
                    ALL_DEFAULT_VERDICT_SUMMARIES.has(currentSummary)
                  ) {
                    setPendingVerdict(null);
                    onChange({
                      ...report,
                      verdict: opt.value,
                      verdictSummary: nextDefault,
                    });
                  } else {
                    setPendingVerdict(opt.value);
                  }
                }}
                className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? opt.activeClass
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? opt.badgeClass : 'text-slate-400'
                    }`}
                  />
                  <span className="text-[11px] font-bold text-slate-900">
                    {opt.label}
                  </span>
                </div>
                <span className="mt-1 text-[11px] leading-snug text-slate-600">
                  {opt.description}
                </span>
              </button>
            );
          })}
        </div>

        {pendingVerdict && (
          <div
            role="alertdialog"
            aria-label="Atualizar resumo do parecer"
            className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-950"
          >
            <span className="leading-snug">
              Alterar para{' '}
              <strong>
                {VERDICT_OPTIONS.find((o) => o.value === pendingVerdict)?.label}
              </strong>
              : deseja substituir o resumo atual pela frase padrão correspondente?
            </span>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onChange({ ...report, verdict: pendingVerdict });
                  setPendingVerdict(null);
                }}
                className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Manter texto atual
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange({
                    ...report,
                    verdict: pendingVerdict,
                    verdictSummary:
                      DEFAULT_VERDICT_SUMMARIES[report.systemType][pendingVerdict],
                  });
                  setPendingVerdict(null);
                }}
                className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Atualizar frase padrão
              </button>
            </div>
          </div>
        )}

        <div className="mt-3">
          <label htmlFor="verdict-summary" className={labelClass}>
            Resumo curto do parecer
          </label>
          <textarea
            id="verdict-summary"
            rows={2}
            value={report.verdictSummary}
            onChange={(e) => onChange({ ...report, verdictSummary: e.target.value })}
            placeholder="Resumo executivo do status final do atendimento..."
            className={inputClass}
          />
        </div>
      </section>
    </div>
  );
}
