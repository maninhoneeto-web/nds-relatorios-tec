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
  XCircle,
  RefreshCw,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ChecklistItem,
  ChecklistStatus,
  EquipmentCatalogPreset,
  EquipmentItem,
  EquipmentPhoto,
  EquipmentPhotoTag,
  EvidencePhoto,
  ReportData,
  ReportSection,
  ReportTemplateMeta,
  VerdictStatus,
} from '../types';
import {
  createId,
  EQUIPMENT_CATALOG,
  QUICK_TEXT_SNIPPETS,
  REPORT_TEMPLATES,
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
  'Relatório Técnico',
  'Laudo Técnico',
  'Parecer Técnico',
  'Relatório de Comissionamento',
  'Vistoria Técnica',
  'Estudo de Dimensionamento',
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
    value: 'atencao',
    label: 'Atenção',
    activeClass: 'border-amber-600 bg-amber-50 text-amber-800 font-semibold',
  },
  {
    value: 'critico',
    label: 'Crítico',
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
    value: 'aprovado',
    label: 'Aprovado',
    description: 'Sistema dentro das especificações técnicas.',
    icon: CheckCircle2,
    activeClass: 'border-emerald-600 bg-emerald-50/70',
    badgeClass: 'text-emerald-700',
  },
  {
    value: 'ressalvas',
    label: 'Aprovado com Ressalvas',
    description: 'Operacional, porém exige adequações preventivas.',
    icon: AlertTriangle,
    activeClass: 'border-amber-600 bg-amber-50/70',
    badgeClass: 'text-amber-700',
  },
  {
    value: 'substituicao',
    label: 'Substituição Recomendada',
    description: 'Migração ou troca de ativos indicada.',
    icon: RefreshCw,
    activeClass: 'border-sky-700 bg-sky-50/70',
    badgeClass: 'text-sky-800',
  },
  {
    value: 'reprovado',
    label: 'Reprovado / Crítico',
    description: 'Risco operacional elevado; ação imediata.',
    icon: XCircle,
    activeClass: 'border-red-600 bg-red-50/70',
    badgeClass: 'text-red-700',
  },
];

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

function getRelevantSnippets(sectionTitle: string) {
  const lower = sectionTitle.toLowerCase();
  if (
    lower.includes('resumo') ||
    lower.includes('diagnóstico') ||
    lower.includes('diagnostico') ||
    lower.includes('cenário') ||
    lower.includes('cenario') ||
    lower.includes('evidência') ||
    lower.includes('evidencia') ||
    lower.includes('justificativa') ||
    lower.includes('parecer') ||
    lower.includes('recomenda')
  ) {
    return QUICK_TEXT_SNIPPETS;
  }
  return QUICK_TEXT_SNIPPETS.slice(0, 5);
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

  // Sections handlers
  const updateSection = (id: string, patch: Partial<ReportSection>) => {
    onChange({
      ...report,
      sections: report.sections.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)),
    });
  };

  const appendSnippetToSection = (sectionId: string, text: string) => {
    const target = report.sections.find((s) => s.id === sectionId);
    if (!target) return;
    const current = target.content.trim();
    const nextContent = current ? `${current}\n\n${text}` : text;
    updateSection(sectionId, { content: nextContent });
  };

  const addSection = () => {
    const newSection: ReportSection = {
      id: createId('sec'),
      title: 'Nova Seção Técnica',
      content: '',
    };
    onChange({ ...report, sections: [...report.sections, newSection] });
  };

  const removeSection = (id: string) => {
    onChange({
      ...report,
      sections: report.sections.filter((sec) => sec.id !== id),
    });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    onChange({ ...report, sections: moveItem(report.sections, index, direction) });
  };

  // Checklist handlers
  const updateChecklistItem = (id: string, patch: Partial<ChecklistItem>) => {
    onChange({
      ...report,
      checklist: report.checklist.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  // Equipment handlers
  const addEquipmentRow = () => {
    const newItem: EquipmentItem = {
      id: createId('eq'),
      name: '',
      quantity: '01 un',
      capacityOrRole: '',
      notes: '',
    };
    onChange({ ...report, equipment: [...report.equipment, newItem] });
  };

  const addEquipmentFromCatalog = (preset: EquipmentCatalogPreset) => {
    const newItem: EquipmentItem = {
      id: createId('eq'),
      name: preset.name,
      quantity: preset.quantity,
      capacityOrRole: preset.capacityOrRole,
      notes: preset.notes,
    };
    onChange({ ...report, equipment: [...report.equipment, newItem] });
  };

  const updateEquipmentRow = (id: string, patch: Partial<EquipmentItem>) => {
    onChange({
      ...report,
      equipment: report.equipment.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    });
  };

  const removeEquipmentRow = (id: string) => {
    onChange({
      ...report,
      equipment: report.equipment.filter((row) => row.id !== id),
    });
  };

  const moveEquipmentRow = (index: number, direction: -1 | 1) => {
    onChange({ ...report, equipment: moveItem(report.equipment, index, direction) });
  };

  const EQUIPMENT_PHOTO_TAGS: {
    value: EquipmentPhotoTag;
    label: string;
    activeClass: string;
  }[] = [
    {
      value: 'antes',
      label: 'Antes',
      activeClass: 'border-amber-600 bg-amber-50 text-amber-800 font-semibold',
    },
    {
      value: 'depois',
      label: 'Depois',
      activeClass: 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold',
    },
    {
      value: 'registro',
      label: 'Registro',
      activeClass: 'border-slate-500 bg-slate-100 text-slate-800 font-semibold',
    },
  ];

  const handleEquipmentPhotoUpload = async (
    itemId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const currentItem = report.equipment.find((row) => row.id === itemId);
    const existingPhotos = currentItem?.photos ?? [];

    try {
      const added: EquipmentPhoto[] = [];
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const optimized = await optimizeImageForStorage(file, {
          maxWidth: 800,
          quality: 0.76,
        });
        const totalSoFar = existingPhotos.length + added.length;
        const autoTag: EquipmentPhotoTag =
          totalSoFar === 0 ? 'antes' : totalSoFar === 1 ? 'depois' : 'registro';
        added.push({
          id: createId('eqp'),
          dataUrl: optimized,
          tag: autoTag,
          caption: '',
          fileName: file.name,
        });
      }

      if (added.length > 0) {
        updateEquipmentRow(itemId, { photos: [...existingPhotos, ...added] });
      }
    } finally {
      e.target.value = '';
    }
  };

  const updateEquipmentPhoto = (
    itemId: string,
    photoId: string,
    patch: Partial<EquipmentPhoto>
  ) => {
    const target = report.equipment.find((row) => row.id === itemId);
    if (!target) return;
    const nextPhotos = (target.photos ?? []).map((p) =>
      p.id === photoId ? { ...p, ...patch } : p
    );
    updateEquipmentRow(itemId, { photos: nextPhotos });
  };

  const removeEquipmentPhoto = (itemId: string, photoId: string) => {
    const target = report.equipment.find((row) => row.id === itemId);
    if (!target) return;
    const nextPhotos = (target.photos ?? []).filter((p) => p.id !== photoId);
    updateEquipmentRow(itemId, { photos: nextPhotos });
  };

  const renderEquipmentPhotosStrip = (item: EquipmentItem) => {
    const itemPhotos = item.photos ?? [];
    const inputId = `eq-photo-input-${item.id}`;
    return (
      <div className="mt-2.5 border-t border-slate-200/80 pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
            <Camera className="h-3.5 w-3.5 text-slate-500" />
            Fotos deste item (Antes / Depois)
            {itemPhotos.length > 0 && (
              <span className="font-mono text-slate-500 tabular-nums">
                · {itemPhotos.length}
              </span>
            )}
          </span>
          <label
            htmlFor={inputId}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap"
          >
            <ImagePlus className="h-3 w-3" />
            {itemPhotos.length === 0 ? 'Anexar Foto(s)' : 'Adicionar Foto'}
          </label>
          <input
            id={inputId}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleEquipmentPhotoUpload(item.id, e)}
            className="hidden"
          />
        </div>

        {itemPhotos.length > 0 && (
          <div
            className={`mt-2.5 grid grid-cols-1 gap-2.5 ${
              compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {itemPhotos.map((photo) => (
              <div
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white"
              >
                <div className="aspect-[4/3] w-full bg-slate-100">
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption || `Foto ${photo.tag} do equipamento ${item.name}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-2">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex flex-wrap items-center gap-1">
                      {EQUIPMENT_PHOTO_TAGS.map((tagOpt) => (
                        <button
                          key={tagOpt.value}
                          type="button"
                          onClick={() =>
                            updateEquipmentPhoto(item.id, photo.id, {
                              tag: tagOpt.value,
                            })
                          }
                          className={`rounded border px-1.5 py-0.5 text-[10px] transition-colors cursor-pointer ${
                            photo.tag === tagOpt.value
                              ? tagOpt.activeClass
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {tagOpt.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeEquipmentPhoto(item.id, photo.id)}
                      title="Remover foto"
                      className="rounded border border-slate-200 bg-white p-1 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={photo.caption}
                    onChange={(e) =>
                      updateEquipmentPhoto(item.id, photo.id, {
                        caption: e.target.value,
                      })
                    }
                    placeholder="O que foi encontrado ou feito..."
                    className="w-full rounded border border-slate-200 bg-slate-50/60 px-2 py-1 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Evidence photos handlers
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
          maxWidth: 1100,
          quality: 0.78,
        });
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        added.push({
          id: createId('photo'),
          dataUrl: optimized,
          caption: cleanName || 'Evidência fotográfica registrada em campo',
          dateLocation: `${todayLabel} · `,
          fileName: file.name,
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

  const checklistEvaluatedCount = report.checklist.filter((c) => c.status !== 'na').length;

  return (
    <div className="space-y-5">
      {/* 1. One-Click Templates Library */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="h-4 w-4 text-slate-600" />
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Modelos Prontos (1 Clique)
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Preenche seções, checklist, equipamentos e parecer técnico
          </span>
        </div>

        <div
          className={`grid grid-cols-1 gap-2.5 ${
            compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {REPORT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onApplyTemplate(tpl.id)}
              className="group flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-slate-400 hover:bg-white cursor-pointer"
            >
              <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-700">
                {tpl.docType}
              </span>
              <span className="mt-0.5 text-xs font-semibold text-slate-900">
                {tpl.title}
              </span>
              <span className="mt-1 text-[11px] leading-snug text-slate-500">
                {tpl.subtitle}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Document Title & Header Classification */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <FileText className="h-4 w-4 text-slate-600" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Identificação Técnica do Relatório
          </h2>
        </div>

        <div className={`grid grid-cols-1 gap-3.5 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-12'}`}>
          <div className={compact ? '' : 'md:col-span-4'}>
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

          <div className={compact ? '' : 'md:col-span-8'}>
            <label htmlFor="client-signature-label" className={labelClass}>
              Rótulo da Assinatura do Cliente
            </label>
            <input
              id="client-signature-label"
              type="text"
              value={report.clientSignatureLabel}
              onChange={(e) => onChange({ ...report, clientSignatureLabel: e.target.value })}
              placeholder="Ex.: Aceite do Cliente / Comissão de TI"
              className={inputClass}
            />
          </div>

          <div className={compact ? 'sm:col-span-2' : 'md:col-span-12'}>
            <label htmlFor="report-title" className={labelClass}>
              Título / Assunto do Relatório
            </label>
            <input
              id="report-title"
              type="text"
              value={report.title}
              onChange={(e) => onChange({ ...report, title: e.target.value })}
              placeholder="Ex.: Diagnóstico de Servidores/Switches Legados e Migração Intelbras"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 3. Visual Technical Inspection Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-slate-600" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Checklist Técnico de Inspeção
            </h2>
          </div>
          <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
            {checklistEvaluatedCount}/{report.checklist.length} avaliados
          </span>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${compact ? '' : 'lg:grid-cols-2'}`}>
          {report.checklist.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">{item.label}</span>
                <div className="flex flex-wrap items-center gap-1">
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
              </div>
              <input
                type="text"
                value={item.note}
                onChange={(e) => updateChecklistItem(item.id, { note: e.target.value })}
                placeholder="Observação rápida (opcional)..."
                className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Structured Report Sections with Quick Text Snippets */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Seções do Relatório Técnico
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Use os textos rápidos abaixo de cada campo para montar diagnósticos técnicos em segundos.
            </p>
          </div>
          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Nova Seção
          </button>
        </div>

        {report.sections.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            Nenhuma seção adicionada. Clique em <strong className="font-semibold text-slate-700">Nova Seção</strong> ou escolha um modelo pronto acima.
          </div>
        ) : (
          <div className="space-y-4">
            {report.sections.map((section, idx) => {
              const snippets = getRelevantSnippets(section.title);
              const showAllSnippets =
                openSnippetSections[section.id] ?? idx < 2;

              return (
                <div
                  key={section.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5"
                >
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) => updateSection(section.id, { title: e.target.value })}
                      placeholder="Título da seção"
                      aria-label={`Título da seção ${idx + 1}`}
                      className="min-w-[160px] flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:border-slate-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Mover seção para cima"
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === report.sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Mover seção para baixo"
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(section.id)}
                        title="Remover seção"
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={compact ? 4 : 5}
                    value={section.content}
                    onChange={(e) => updateSection(section.id, { content: e.target.value })}
                    placeholder={`Descreva os detalhes de "${section.title || 'esta seção'}"...`}
                    className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />

                  {/* Quick-insert engineering snippets */}
                  <div className="mt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenSnippetSections((prev) => ({
                            ...prev,
                            [section.id]: !showAllSnippets,
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer mr-1"
                      >
                        {showAllSnippets ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                        Textos rápidos
                      </button>

                      {showAllSnippets &&
                        snippets.map((snippet) => (
                          <button
                            key={snippet.id}
                            type="button"
                            onClick={() => appendSnippetToSection(section.id, snippet.text)}
                            title={snippet.text}
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-900 hover:text-white cursor-pointer"
                          >
                            + {snippet.label}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Equipment Table with Quick Catalog */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Table2 className="h-4 w-4 text-slate-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Tabela de Equipamentos / Dimensionamento
              </h2>
            </div>
            <div className="mt-2 max-w-md">
              <input
                type="text"
                aria-label="Título da tabela no papel timbrado"
                value={report.equipmentSectionTitle}
                onChange={(e) => onChange({ ...report, equipmentSectionTitle: e.target.value })}
                className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCatalogOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                catalogOpen
                  ? 'border-slate-900 bg-slate-100 text-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <PackagePlus className="h-3.5 w-3.5" />
              Inserir do Catálogo Rápido
            </button>
            <button
              type="button"
              onClick={addEquipmentRow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar Item
            </button>
          </div>
        </div>

        {/* Inline Quick Catalog Panel */}
        {catalogOpen && (
          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Catálogo Rápido de CFTV IP (clique para adicionar à tabela)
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
                compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {EQUIPMENT_CATALOG.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => addEquipmentFromCatalog(preset)}
                  className="flex flex-col items-start rounded-md border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-[10px] font-semibold text-slate-500">
                    {preset.category} · {preset.quantity}
                  </span>
                  <span className="mt-0.5 text-xs font-semibold text-slate-900">
                    + {preset.name}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                    {preset.capacityOrRole}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {report.equipment.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            Nenhum item adicionado. Use <strong className="font-semibold text-slate-700">Inserir do Catálogo Rápido</strong> ou clique em <strong className="font-semibold text-slate-700">Adicionar Item</strong>.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-3">
              {report.equipment.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                      Item {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveEquipmentRow(idx, -1)}
                        title="Subir item"
                        className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === report.equipment.length - 1}
                        onClick={() => moveEquipmentRow(idx, 1)}
                        title="Descer item"
                        className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEquipmentRow(item.id)}
                        title="Excluir item"
                        className="rounded border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 gap-2.5 ${compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'}`}>
                    <div className={compact ? 'sm:col-span-9' : 'md:col-span-4'}>
                      <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                        Item / Equipamento
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateEquipmentRow(item.id, { name: e.target.value })
                        }
                        placeholder="Ex.: Switch Intelbras Gigabit LAN PoE 24p"
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-slate-500 focus:outline-none"
                      />
                    </div>
                    <div className={compact ? 'sm:col-span-3' : 'md:col-span-2'}>
                      <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                        Qtd.
                      </label>
                      <input
                        type="text"
                        value={item.quantity}
                        onChange={(e) =>
                          updateEquipmentRow(item.id, { quantity: e.target.value })
                        }
                        placeholder="01 un"
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-slate-500 focus:outline-none"
                      />
                    </div>
                    <div className={compact ? 'sm:col-span-6' : 'md:col-span-3'}>
                      <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                        Capacidade / Função Técnica
                      </label>
                      <input
                        type="text"
                        value={item.capacityOrRole}
                        onChange={(e) =>
                          updateEquipmentRow(item.id, { capacityOrRole: e.target.value })
                        }
                        placeholder="Ex.: 24p PoE+ · Uplink SFP · VLAN"
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
                      />
                    </div>
                    <div className={compact ? 'sm:col-span-6' : 'md:col-span-3'}>
                      <label className="mb-1 block text-[10px] font-semibold text-slate-500">
                        Status / O que fazer ou feito
                      </label>
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) =>
                          updateEquipmentRow(item.id, { notes: e.target.value })
                        }
                        placeholder="Ex.: Substituído e testado via PoE"
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {renderEquipmentPhotosStrip(item)}
                </div>
              ))}
            </div>

            {/* Table Summary Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
              <span>
                Total de itens listados:{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {totalListedItems}
                </strong>
              </span>
              <span>
                Soma das quantidades:{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {totalUnitCount} {totalUnitCount === 1 ? 'unidade' : 'unidades'}
                </strong>
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 6. Evidence Photo Gallery (2 or 3 columns in A4) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-slate-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Galeria Geral de Evidências <span className="font-normal text-slate-400">(opcional)</span>
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Para fotos de Antes e Depois de um equipamento específico, anexe diretamente acima no card do item. Use esta área apenas para fotos gerais do local.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Layout de fotos no A4"
              className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => onChange({ ...report, photoColumns: 2 })}
                className={`rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  report.photoColumns === 2
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2 por linha
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...report, photoColumns: 3 })}
                className={`rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  report.photoColumns === 3
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3 por linha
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {isUploadingPhotos ? 'Processando...' : 'Adicionar Fotos'}
            </button>
          </div>
        </div>

        {photoError && (
          <p className="mb-3 text-xs font-medium text-red-700">{photoError}</p>
        )}

        {report.photos.length === 0 ? (
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-7 text-center transition-colors hover:bg-slate-100/70 cursor-pointer"
          >
            <ImagePlus className="h-5 w-5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-700">
              Clique para anexar fotos de racks, cabeamento, câmeras ou medições
            </span>
            <span className="text-[11px] text-slate-500">
              Otimizadas automaticamente para impressão nítida em A4
            </span>
          </button>
        ) : (
          <div
            className={`grid grid-cols-1 gap-3.5 ${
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
                    alt={photo.caption || `Evidência ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3">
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
                      placeholder="Ex.: 24/12/2026 · Rack Subsolo 1"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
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
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePhoto(idx, -1)}
                        title="Mover foto para trás"
                        className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === report.photos.length - 1}
                        onClick={() => movePhoto(idx, 1)}
                        title="Mover foto para frente"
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

      {/* 7. Final Technical Verdict Stamp */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-slate-600" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Selo / Quadro de Parecer Final
            </h2>
          </div>
          {report.verdict && (
            <button
              type="button"
              onClick={() => onChange({ ...report, verdict: '' })}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Limpar seleção
            </button>
          )}
        </div>

        <div className={`grid grid-cols-1 gap-2.5 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
          {VERDICT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = report.verdict === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...report, verdict: opt.value })}
                className={`flex flex-col items-start rounded-lg border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? opt.activeClass
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className={`h-4 w-4 shrink-0 ${isSelected ? opt.badgeClass : 'text-slate-400'}`} />
                  <span className={`text-xs font-bold ${isSelected ? 'text-slate-900' : 'text-slate-800'}`}>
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

        <div className="mt-3.5">
          <label htmlFor="verdict-summary" className={labelClass}>
            Síntese do Parecer Final <span className="font-normal text-slate-400">(exibida dentro do selo no A4)</span>
          </label>
          <textarea
            id="verdict-summary"
            rows={2}
            value={report.verdictSummary}
            onChange={(e) => onChange({ ...report, verdictSummary: e.target.value })}
            placeholder="Ex.: Recomenda-se a substituição planejada do núcleo legado por arquitetura Intelbras homologada..."
            className={inputClass}
          />
        </div>
      </section>
    </div>
  );
}
