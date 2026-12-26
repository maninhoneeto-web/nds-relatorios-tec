import { useEffect, useRef, useState } from 'react';
import {
  Printer,
  ZoomIn,
  ZoomOut,
  FileText,
  CheckCircle2,
  Wrench,
  AlertTriangle,
  XCircle,
  MinusCircle,
  Clock3,
  Video,
} from 'lucide-react';
import { ChecklistStatus, CompanyProfile, ReportData, VerdictStatus } from '../types';
import { SYSTEM_META } from '../data/defaults';
import { formatDateBR, formatPhoneBR } from '../utils/storage';

interface LetterheadPreviewProps {
  company: CompanyProfile;
  report: ReportData;
  embedded?: boolean;
  onPrint: () => void;
  onLoadSample: () => void;
  onGoToReport: () => void;
}

const A4_WIDTH_PX = 793.7; // 210mm at 96dpi

const CHECKLIST_STYLES: Record<
  ChecklistStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  aprovado: {
    label: 'Aprovado',
    className: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  corrigido: {
    label: 'Corrigido',
    className: 'border-sky-300 bg-sky-50 text-sky-800',
    icon: Wrench,
  },
  atencao: {
    label: 'Atenção',
    className: 'border-amber-300 bg-amber-50 text-amber-800',
    icon: AlertTriangle,
  },
  reprovado: {
    label: 'Reprovado',
    className: 'border-red-300 bg-red-50 text-red-800',
    icon: XCircle,
  },
  na: {
    label: 'N/A',
    className: 'border-slate-200 bg-slate-100 text-slate-600',
    icon: MinusCircle,
  },
};

const VERDICT_META: Record<
  Exclude<VerdictStatus, ''>,
  {
    label: string;
    boxClass: string;
    barColor: string;
    textColor: string;
    icon: typeof CheckCircle2;
  }
> = {
  resolvido: {
    label: 'RESOLVIDO / APROVADO',
    boxClass: 'border-emerald-300 bg-emerald-50/75',
    barColor: '#059669',
    textColor: '#065F46',
    icon: CheckCircle2,
  },
  ressalvas: {
    label: 'CONCLUÍDO COM RESSALVAS',
    boxClass: 'border-amber-300 bg-amber-50/75',
    barColor: '#D97706',
    textColor: '#92400E',
    icon: AlertTriangle,
  },
  pendente: {
    label: 'PENDENTE / REQUER ORÇAMENTO',
    boxClass: 'border-orange-300 bg-orange-50/75',
    barColor: '#EA580C',
    textColor: '#9A3412',
    icon: Clock3,
  },
};

function renderFormattedContent(content: string) {
  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, blockIdx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const isBulletList = lines.every((l) => /^[•\-*]\s+/.test(l));
    if (isBulletList) {
      return (
        <ul
          key={blockIdx}
          className="my-1.5 list-disc space-y-0.5 pl-4 text-[9.2pt] leading-[1.48] text-slate-800"
        >
          {lines.map((line, lineIdx) => (
            <li key={lineIdx}>{line.replace(/^[•\-*]\s+/, '')}</li>
          ))}
        </ul>
      );
    }

    const isNumberedList = lines.every((l) => /^\d+\.\s+/.test(l));
    if (isNumberedList) {
      return (
        <ol
          key={blockIdx}
          className="my-1.5 list-decimal space-y-0.5 pl-4 text-[9.2pt] leading-[1.48] text-slate-800"
        >
          {lines.map((line, lineIdx) => (
            <li key={lineIdx}>{line.replace(/^\d+\.\s+/, '')}</li>
          ))}
        </ol>
      );
    }

    return (
      <div
        key={blockIdx}
        className="my-1 space-y-1 text-[9.2pt] leading-[1.5] text-slate-800"
      >
        {lines.map((line, lineIdx) => (
          <p key={lineIdx}>{line}</p>
        ))}
      </div>
    );
  });
}

function getInitials(name: string): string {
  const words = (name || 'ND').trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + (words[1]?.[0] || '')).toUpperCase();
}

function parseNumericQuantity(qty: string): number {
  const match = /\d+/.exec(qty);
  return match ? Number(match[0]) : 0;
}

export function LetterheadPreview({
  company,
  report,
  embedded = false,
  onPrint,
  onLoadSample,
  onGoToReport,
}: LetterheadPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [autoScale, setAutoScale] = useState<number>(1);
  const [sheetHeight, setSheetHeight] = useState<number>(1123);

  useEffect(() => {
    if (!embedded) return;
    const containerEl = containerRef.current;
    if (!containerEl) return;

    const updateScale = () => {
      const availWidth = containerEl.clientWidth - 24;
      if (availWidth <= 0) return;
      const nextScale = Math.min(1, availWidth / A4_WIDTH_PX);
      setAutoScale(Math.max(0.45, Number(nextScale.toFixed(3))));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(containerEl);
    return () => ro.disconnect();
  }, [embedded]);

  useEffect(() => {
    if (!embedded) return;
    const sheetEl = sheetRef.current;
    if (!sheetEl) return;

    const updateHeight = () => {
      setSheetHeight(sheetEl.offsetHeight || 1123);
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(sheetEl);
    return () => ro.disconnect();
  }, [embedded, report, company]);

  const effectiveScale = embedded ? autoScale : zoom / 100;
  const accent = /^#[0-9a-fA-F]{6}$/.test(company.accentColor)
    ? company.accentColor
    : '#1B2A4A';
  const systemMeta = SYSTEM_META[report.systemType];

  const filledSections = report.sections
    .slice(0, 3)
    .filter((s, idx) => s.content.trim().length > 0 || (idx === 2 && report.videosSentSeparately));

  const checklistItems = report.checklistBySystem[report.systemType];
  const evaluatedChecklistCount = checklistItems.filter(
    (c) => c.status !== 'na'
  ).length;
  const hasEvaluatedChecklist = checklistItems.some(
    (c) => c.status !== 'na' || c.note.trim().length > 0
  );

  const filledEquipment = report.showEquipmentTable
    ? report.equipment.filter(
        (e) =>
          e.name.trim().length > 0 ||
          e.capacityOrRole.trim().length > 0 ||
          e.notes.trim().length > 0
      )
    : [];

  const filledBeforeAfterPairs = report.beforeAfterPairs.filter(
    (pair) => pair.beforeDataUrl || pair.afterDataUrl
  );

  const hasVerdict = report.verdict !== '';

  const hasAnyContent =
    report.title.trim().length > 0 ||
    filledSections.length > 0 ||
    hasEvaluatedChecklist ||
    filledEquipment.length > 0 ||
    filledBeforeAfterPairs.length > 0 ||
    report.photos.length > 0 ||
    hasVerdict;

  const totalUnits = filledEquipment.reduce(
    (acc, item) => acc + parseNumericQuantity(item.quantity),
    0
  );

  const formattedPhone = company.phone.trim() ? formatPhoneBR(company.phone) : '';

  return (
    <div className="space-y-3">
      {/* Standalone Preview Toolbar */}
      {!embedded && (
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
          <div className="min-w-0">
            <div className="font-display text-sm font-semibold text-slate-900">
              Visualização A4 · {systemMeta.label}
            </div>
            <p className="text-xs text-slate-500">
              Espaçamento otimizado para 2 páginas A4 (ou 3 com fotos adicionais). Ao salvar em PDF, mantenha “Gráficos de segundo plano” ativo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
                title="Reduzir zoom"
                className="rounded p-1 text-slate-600 hover:bg-white hover:text-slate-900 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[44px] text-center font-mono text-xs font-medium text-slate-700 tabular-nums">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(115, z + 10))}
                title="Aumentar zoom"
                className="rounded p-1 text-slate-600 hover:bg-white hover:text-slate-900 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92 whitespace-nowrap cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <Printer className="h-4 w-4" />
              Imprimir / Salvar PDF
            </button>
          </div>
        </div>
      )}

      {/* Embedded Split View Mini Header */}
      {embedded && (
        <div className="no-print flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              Prévia A4 · {systemMeta.shortLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] tabular-nums">
              {Math.round(autoScale * 100)}%
            </span>
          </div>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3 w-3" />
            Imprimir PDF
          </button>
        </div>
      )}

      {/* A4 Canvas */}
      <div
        ref={containerRef}
        className={`print-reset ${
          embedded
            ? 'overflow-hidden rounded-xl border border-slate-200 bg-slate-200/60 p-3'
            : 'overflow-x-auto pb-8 pt-1'
        }`}
      >
        <div
          className="print-reset mx-auto"
          style={
            embedded
              ? {
                  width: `${Math.round(A4_WIDTH_PX * effectiveScale)}px`,
                  height: `${Math.round(sheetHeight * effectiveScale)}px`,
                  position: 'relative',
                }
              : undefined
          }
        >
          <div
            className="a4-zoom-wrapper mx-auto origin-top-left transition-transform duration-150"
            style={{
              width: '210mm',
              transform: effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
              transformOrigin: embedded ? 'top left' : 'top center',
            }}
          >
            <article ref={sheetRef} className="a4-sheet overflow-hidden">
              {/* Top Corporate Color Bar */}
              <div
                className="-mx-[13mm] -mt-[11mm] mb-3.5 h-[5px] print:mx-0 print:mt-0 print:mb-3 print:rounded-sm"
                style={{ backgroundColor: accent }}
              />

              {/* INSTITUTIONAL HEADER */}
              <header className="print-avoid-break">
                <div className="flex items-start justify-between gap-5 pb-2.5">
                  <div className="flex min-w-0 items-center gap-3.5">
                    {company.logoDataUrl ? (
                      <img
                        src={company.logoDataUrl}
                        alt={company.name || 'Logo da Empresa'}
                        referrerPolicy="no-referrer"
                        className="max-h-[48px] max-w-[140px] shrink-0 object-contain"
                      />
                    ) : (
                      <div
                        className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-md font-display text-base font-bold tracking-tight text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {getInitials(company.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div
                        className="font-display text-[15pt] font-bold leading-tight tracking-tight"
                        style={{ color: accent }}
                      >
                        {company.name || 'NDS CFTV Digital'}
                      </div>
                      {company.subtitle && (
                        <div className="text-[8.5pt] font-medium text-slate-600">
                          {company.subtitle}
                        </div>
                      )}
                      {company.cnpjOrRegistry && (
                        <div className="font-mono text-[7.5pt] text-slate-500">
                          {company.cnpjOrRegistry}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right text-[8pt] leading-[1.48] text-slate-600">
                    {formattedPhone && (
                      <div className="font-mono font-semibold text-slate-900">
                        {formattedPhone}
                      </div>
                    )}
                    {company.email && <div>{company.email}</div>}
                    {company.website && (
                      <div className="font-semibold text-slate-800">
                        {company.website}
                      </div>
                    )}
                    {company.serviceArea && (
                      <div className="text-slate-500">{company.serviceArea}</div>
                    )}
                  </div>
                </div>

                <div className="h-[2px] w-full" style={{ backgroundColor: accent }} />

                {/* Compact Service Identification Grid */}
                <div className="mt-2.5 rounded-md border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-[8.2pt]">
                  <div className="grid grid-cols-12 gap-x-3 gap-y-1.5">
                    <div className="col-span-5">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Cliente / Organização
                      </div>
                      <div className="font-semibold text-slate-900">
                        {report.client.name || 'Não informado'}
                      </div>
                    </div>
                    <div className="col-span-3">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Loja / Unidade
                      </div>
                      <div className="font-medium text-slate-800">
                        {report.client.storeUnit || '—'}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Protocolo
                      </div>
                      <div className="font-mono text-[8pt] font-semibold text-slate-900 tabular-nums">
                        {report.client.protocolNumber || '—'}
                      </div>
                    </div>
                    <div className="col-span-2 text-right">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Emissão
                      </div>
                      <div className="font-mono text-[8pt] font-medium text-slate-800 tabular-nums">
                        {formatDateBR(report.client.issueDate)}
                      </div>
                    </div>

                    <div className="col-span-5 border-t border-slate-200/80 pt-1">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Contato / Solicitante
                      </div>
                      <div className="text-slate-800">
                        {report.client.contact || '—'}
                      </div>
                    </div>
                    <div className="col-span-3 border-t border-slate-200/80 pt-1">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Setor / Destinatário
                      </div>
                      <div className="text-slate-800">
                        {report.client.recipient || '—'}
                      </div>
                    </div>
                    <div className="col-span-4 border-t border-slate-200/80 pt-1 text-right">
                      <div className="text-[6.6pt] font-semibold text-slate-500">
                        Nº da OS do Cliente
                      </div>
                      <div className="font-mono text-[8pt] font-semibold text-slate-800 tabular-nums">
                        {report.client.serviceOrderNumber || '—'}
                      </div>
                    </div>

                    {report.client.address && (
                      <div className="col-span-12 border-t border-slate-200/80 pt-1">
                        <div className="text-[6.6pt] font-semibold text-slate-500">
                          Endereço / Local
                        </div>
                        <div className="text-slate-800">{report.client.address}</div>
                      </div>
                    )}
                  </div>
                </div>
              </header>

              {/* DOCUMENT BODY */}
              <main className="mt-3.5 flex-1">
                {/* Title & System Mode Kicker */}
                <div className="print-avoid-break mb-3.5 border-b border-slate-200 pb-2.5">
                  <div
                    className="flex flex-wrap items-center gap-2 text-[7.8pt] font-bold tracking-wide"
                    style={{ color: accent }}
                  >
                    <span>{report.docType || 'Laudo Técnico'}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>{systemMeta.docBadge}</span>
                  </div>
                  <h1 className="mt-0.5 font-display text-[13pt] font-bold leading-snug text-slate-900 [text-wrap:balance]">
                    {report.title || `Atendimento Técnico — ${systemMeta.label}`}
                  </h1>
                </div>

                {!hasAnyContent ? (
                  <div className="no-print my-8 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                    <FileText className="mb-2.5 h-7 w-7 text-slate-400" />
                    <h2 className="font-display text-sm font-semibold text-slate-800">
                      Laudo aguardando preenchimento
                    </h2>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                      Escolha um modelo rápido para <strong>{systemMeta.shortLabel}</strong> ou preencha os 3 blocos técnicos ao lado.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {!embedded && (
                        <button
                          type="button"
                          onClick={onGoToReport}
                          className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Editar Laudo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onLoadSample}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                      >
                        Carregar Exemplo ({systemMeta.shortLabel})
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {/* 3 Lean Technical Sections */}
                    {report.sections.slice(0, 3).map((section, idx) => {
                      const hasText = section.content.trim().length > 0;
                      const showVideoNote = idx === 2 && report.videosSentSeparately;
                      if (!hasText && !showVideoNote) return null;

                      return (
                        <section key={section.id} className="print-avoid-break">
                          <h2 className="print-break-after-avoid mb-1 flex items-baseline gap-1.5 border-b border-slate-200 pb-0.5 font-display text-[10pt] font-bold text-slate-900">
                            <span
                              className="font-mono text-[8.8pt] font-semibold tabular-nums"
                              style={{ color: accent }}
                            >
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            <span>{section.title}</span>
                          </h2>
                          {hasText && (
                            <div className="text-justify">
                              {renderFormattedContent(section.content)}
                            </div>
                          )}
                          {showVideoNote && (
                            <div className="mt-1.5 flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[8pt] font-medium text-slate-700">
                              <Video className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                              <span>
                                Vídeos comprobatórios enviados separadamente em conjunto com este laudo.
                              </span>
                            </div>
                          )}
                        </section>
                      );
                    })}

                    {/* Dynamic 6-Item Technical Checklist */}
                    {hasEvaluatedChecklist && (
                      <section className="print-avoid-break pt-0.5">
                        <h2 className="print-break-after-avoid mb-2 flex items-baseline justify-between gap-2 border-b border-slate-200 pb-0.5 font-display text-[10pt] font-bold text-slate-900">
                          <span>Checklist Técnico · {systemMeta.shortLabel}</span>
                          <span className="font-mono text-[7.2pt] font-normal text-slate-500 tabular-nums">
                            {evaluatedChecklistCount}/{checklistItems.length} avaliados
                          </span>
                        </h2>

                        <div className="grid grid-cols-2 gap-2">
                          {checklistItems.map((item) => {
                            const meta = CHECKLIST_STYLES[item.status];
                            const Icon = meta.icon;
                            return (
                              <div
                                key={item.id}
                                className="print-avoid-break flex flex-col justify-between gap-1 rounded border border-slate-200 bg-slate-50/70 px-2.5 py-1.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-[8pt] font-semibold leading-snug text-slate-900">
                                    {item.label}
                                  </span>
                                  <span
                                    className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[6.8pt] font-bold whitespace-nowrap ${meta.className}`}
                                  >
                                    <Icon className="h-2.5 w-2.5 shrink-0" />
                                    {meta.label}
                                  </span>
                                </div>
                                {item.note.trim() && (
                                  <p className="text-[7.4pt] leading-snug text-slate-600">
                                    {item.note}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* Optional Equipment / Parts Table (hidden when empty or disabled) */}
                    {filledEquipment.length > 0 && (
                      <section className="pt-0.5">
                        <h2 className="print-break-after-avoid mb-2 border-b border-slate-200 pb-0.5 font-display text-[10pt] font-bold text-slate-900">
                          {report.equipmentSectionTitle ||
                            'Peças / Equipamentos Substituídos ou Recomendados'}
                        </h2>

                        <table className="print-table w-full border-collapse text-left text-[8.2pt]">
                          <thead>
                            <tr style={{ backgroundColor: accent }} className="text-white">
                              <th className="w-[29%] border border-slate-300/25 px-2.5 py-1.5 font-semibold">
                                Item / Equipamento
                              </th>
                              <th className="w-[10%] border border-slate-300/25 px-2 py-1.5 text-center font-semibold">
                                Qtd.
                              </th>
                              <th className="w-[34%] border border-slate-300/25 px-2.5 py-1.5 font-semibold">
                                Função / Descrição
                              </th>
                              <th className="w-[27%] border border-slate-300/25 px-2.5 py-1.5 font-semibold">
                                Status / Observação
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filledEquipment.map((row, idx) => (
                              <tr
                                key={row.id}
                                className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}
                              >
                                <td className="border border-slate-200 px-2.5 py-1.5 align-top font-semibold text-slate-900">
                                  {row.name || '—'}
                                </td>
                                <td className="border border-slate-200 px-2 py-1.5 text-center align-top font-mono text-[8pt] font-medium text-slate-800 tabular-nums whitespace-nowrap">
                                  {row.quantity || '—'}
                                </td>
                                <td className="border border-slate-200 px-2.5 py-1.5 align-top text-slate-700 leading-snug">
                                  {row.capacityOrRole || '—'}
                                </td>
                                <td className="border border-slate-200 px-2.5 py-1.5 align-top text-slate-600 leading-snug">
                                  {row.notes || '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="bg-slate-100 text-[7.6pt] text-slate-700">
                              <td
                                colSpan={4}
                                className="border border-slate-200 px-2.5 py-1 font-medium"
                              >
                                <div className="flex items-center justify-between">
                                  <span>
                                    Total:{' '}
                                    <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                                      {filledEquipment.length}
                                    </strong>{' '}
                                    {filledEquipment.length === 1 ? 'item' : 'itens'}
                                  </span>
                                  <span className="font-mono tabular-nums text-slate-800">
                                    Soma das quantidades: {totalUnits} un.
                                  </span>
                                </div>
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </section>
                    )}

                    {/* Side-by-Side Before & After Comparison */}
                    {filledBeforeAfterPairs.length > 0 && (
                      <section className="space-y-2.5 pt-0.5">
                        <h2 className="print-break-after-avoid mb-1.5 border-b border-slate-200 pb-0.5 font-display text-[10pt] font-bold text-slate-900">
                          Comparativo Antes e Depois
                        </h2>

                        {filledBeforeAfterPairs.map((pair) => (
                          <div
                            key={pair.id}
                            className="print-avoid-break rounded-md border border-slate-200 bg-slate-50/60 p-2"
                          >
                            {pair.title.trim() && (
                              <div className="mb-1.5 text-[8pt] font-semibold text-slate-800">
                                {pair.title}
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-2.5">
                              {/* Before */}
                              <figure className="overflow-hidden rounded border border-slate-200 bg-white">
                                <div className="flex items-center justify-between border-b border-slate-200 bg-amber-50 px-2 py-1">
                                  <span className="text-[7pt] font-bold text-amber-800">
                                    ANTES
                                  </span>
                                </div>
                                {pair.beforeDataUrl ? (
                                  <div className="flex aspect-[4/3] max-h-[245px] w-full items-center justify-center bg-slate-50 p-1">
                                    <img
                                      src={pair.beforeDataUrl}
                                      alt={pair.beforeCaption || 'Registro fotográfico antes'}
                                      referrerPolicy="no-referrer"
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex aspect-[4/3] items-center justify-center bg-slate-50 text-[7.5pt] text-slate-400">
                                    Sem registro
                                  </div>
                                )}
                                {pair.beforeCaption.trim() && (
                                  <figcaption className="border-t border-slate-100 px-2 py-1.5 text-[7.5pt] leading-snug text-slate-700">
                                    {pair.beforeCaption}
                                  </figcaption>
                                )}
                              </figure>

                              {/* After */}
                              <figure className="overflow-hidden rounded border border-slate-200 bg-white">
                                <div className="flex items-center justify-between border-b border-slate-200 bg-emerald-50 px-2 py-1">
                                  <span className="text-[7pt] font-bold text-emerald-800">
                                    DEPOIS
                                  </span>
                                </div>
                                {pair.afterDataUrl ? (
                                  <div className="flex aspect-[4/3] max-h-[245px] w-full items-center justify-center bg-slate-50 p-1">
                                    <img
                                      src={pair.afterDataUrl}
                                      alt={pair.afterCaption || 'Registro fotográfico depois'}
                                      referrerPolicy="no-referrer"
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex aspect-[4/3] items-center justify-center bg-slate-50 text-[7.5pt] text-slate-400">
                                    Sem registro
                                  </div>
                                )}
                                {pair.afterCaption.trim() && (
                                  <figcaption className="border-t border-slate-100 px-2 py-1.5 text-[7.5pt] leading-snug text-slate-700">
                                    {pair.afterCaption}
                                  </figcaption>
                                )}
                              </figure>
                            </div>
                          </div>
                        ))}
                      </section>
                    )}

                    {/* Additional Photographic Registry (clean editable captions only!) */}
                    {report.photos.length > 0 && (
                      <section className="pt-0.5">
                        <h2 className="print-break-after-avoid mb-2 border-b border-slate-200 pb-0.5 font-display text-[10pt] font-bold text-slate-900">
                          {report.photosSectionTitle || 'Registro Fotográfico Adicional'}
                        </h2>

                        <div
                          className={
                            report.photoColumns === 3
                              ? 'grid grid-cols-3 gap-2.5'
                              : 'grid grid-cols-2 gap-3'
                          }
                        >
                          {report.photos.map((photo, idx) => (
                            <figure
                              key={photo.id}
                              className="print-avoid-break overflow-hidden rounded border border-slate-200 bg-white"
                            >
                              <div
                                className={`flex aspect-[4/3] w-full items-center justify-center bg-slate-50 p-1 ${
                                  report.photoColumns === 3
                                    ? 'max-h-[185px]'
                                    : 'max-h-[245px]'
                                }`}
                              >
                                <img
                                  src={photo.dataUrl}
                                  alt={
                                    photo.caption.trim() ||
                                    `Evidência técnica ${idx + 1}`
                                  }
                                  referrerPolicy="no-referrer"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                              <figcaption className="border-t border-slate-200 bg-slate-50 px-2 py-1.5">
                                <div className="flex items-center justify-between gap-1 text-[7pt] text-slate-500">
                                  <span
                                    className="font-bold"
                                    style={{ color: accent }}
                                  >
                                    Figura {idx + 1}
                                  </span>
                                  {photo.dateLocation.trim() && (
                                    <span className="font-mono truncate">
                                      {photo.dateLocation}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[7.5pt] leading-snug text-slate-700">
                                  {photo.caption.trim() ||
                                    'Evidência técnica registrada em campo.'}
                                </p>
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Final Verdict Box */}
                    {hasVerdict &&
                      (() => {
                        const verdict =
                          VERDICT_META[report.verdict as Exclude<VerdictStatus, ''>];
                        const Icon = verdict.icon;
                        return (
                          <section
                            className={`print-avoid-break overflow-hidden rounded-md border ${verdict.boxClass}`}
                          >
                            <div
                              className="h-[4px] w-full"
                              style={{ backgroundColor: verdict.barColor }}
                            />
                            <div className="flex items-start gap-2.5 px-3.5 py-2.5">
                              <Icon
                                className="mt-0.5 h-4 w-4 shrink-0"
                                style={{ color: verdict.barColor }}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-1.5">
                                  <span className="text-[7.2pt] font-semibold text-slate-600">
                                    Status Final:
                                  </span>
                                  <span
                                    className="font-display text-[9.5pt] font-bold tracking-wide"
                                    style={{ color: verdict.textColor }}
                                  >
                                    {verdict.label}
                                  </span>
                                </div>
                                {report.verdictSummary.trim() && (
                                  <p className="mt-0.5 text-[8.4pt] leading-snug text-slate-800">
                                    {report.verdictSummary}
                                  </p>
                                )}
                              </div>
                            </div>
                          </section>
                        );
                      })()}
                  </div>
                )}
              </main>

              {/* CORPORATE DUAL SIGNATURE BLOCK */}
              <footer className="print-avoid-break mt-6 pt-3">
                <div className="grid grid-cols-2 gap-8 pb-4 pt-3">
                  {/* Left: Technical Lead */}
                  <div className="flex flex-col justify-end rounded border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-center">
                    <div className="mx-auto mb-1.5 mt-7 w-full border-t border-slate-400" />
                    <div className="font-display text-[8.8pt] font-bold text-slate-900">
                      {company.technicalLead || 'Benedito da Cunha Machado Neto'}
                    </div>
                    <div className="text-[7.6pt] text-slate-600">
                      {company.technicalRole || 'Responsável Técnico'}
                      {company.name ? ` · ${company.name}` : ''}
                    </div>
                    <div className="mt-1 font-mono text-[7.2pt] text-slate-500">
                      Data: {formatDateBR(report.client.issueDate)}
                    </div>
                  </div>

                  {/* Right: Client / Store Responsible with explicit fields */}
                  <div className="rounded border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-[7.6pt] text-slate-700">
                    <div className="mb-1.5 font-display text-[8pt] font-bold text-slate-900">
                      Responsável pela Loja / Cliente
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-end gap-1.5">
                        <span className="shrink-0 font-semibold text-slate-600">
                          Nome:
                        </span>
                        <span className="flex-1 border-b border-slate-400 pb-0.5 font-medium text-slate-900">
                          {report.client.signerName || '\u00A0'}
                        </span>
                      </div>
                      <div className="flex items-end gap-1.5">
                        <span className="shrink-0 font-semibold text-slate-600">
                          Cargo:
                        </span>
                        <span className="flex-1 border-b border-slate-400 pb-0.5 text-slate-800">
                          {report.client.signerRole || '\u00A0'}
                        </span>
                      </div>
                      <div className="flex items-end gap-1.5 pt-2">
                        <span className="shrink-0 font-semibold text-slate-600">
                          Assinatura:
                        </span>
                        <span className="flex-1 border-b border-slate-400 pb-0.5">
                          {'\u00A0'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-0.5 font-mono text-[7.2pt] text-slate-500">
                        <span>Data: ____ / ____ / ________</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Institutional Line */}
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-t-2 pt-2 text-[7.2pt] text-slate-500"
                  style={{ borderTopColor: accent }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-700">
                      {company.name || 'NDS CFTV Digital'}
                    </span>
                    {formattedPhone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{formattedPhone}</span>
                      </>
                    )}
                    {company.website && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{company.website}</span>
                      </>
                    )}
                    {company.serviceArea && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{company.serviceArea}</span>
                      </>
                    )}
                  </div>
                  <div className="font-mono tabular-nums text-slate-500">
                    {report.client.protocolNumber || '—'}
                    {report.client.serviceOrderNumber
                      ? ` · ${report.client.serviceOrderNumber}`
                      : ''}
                  </div>
                </div>
              </footer>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
