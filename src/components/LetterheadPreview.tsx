import { Fragment, useEffect, useRef, useState } from 'react';
import {
  Printer,
  ZoomIn,
  ZoomOut,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MinusCircle,
  RefreshCw,
} from 'lucide-react';
import {
  ChecklistStatus,
  CompanyProfile,
  EquipmentPhotoTag,
  ReportData,
  VerdictStatus,
} from '../types';
import { formatDateBR } from '../utils/storage';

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
  atencao: {
    label: 'Atenção',
    className: 'border-amber-300 bg-amber-50 text-amber-800',
    icon: AlertTriangle,
  },
  critico: {
    label: 'Crítico',
    className: 'border-red-300 bg-red-50 text-red-800',
    icon: XCircle,
  },
  na: {
    label: 'N/A',
    className: 'border-slate-200 bg-slate-100 text-slate-600',
    icon: MinusCircle,
  },
};

const EQUIPMENT_TAG_META: Record<
  EquipmentPhotoTag,
  { label: string; className: string }
> = {
  antes: {
    label: 'Antes',
    className: 'border-amber-300 bg-amber-50 text-amber-800',
  },
  depois: {
    label: 'Depois',
    className: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  },
  registro: {
    label: 'Registro',
    className: 'border-slate-300 bg-slate-100 text-slate-700',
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
  aprovado: {
    label: 'APROVADO',
    boxClass: 'border-emerald-300 bg-emerald-50/70',
    barColor: '#059669',
    textColor: '#065F46',
    icon: CheckCircle2,
  },
  ressalvas: {
    label: 'APROVADO COM RESSALVAS',
    boxClass: 'border-amber-300 bg-amber-50/70',
    barColor: '#D97706',
    textColor: '#92400E',
    icon: AlertTriangle,
  },
  substituicao: {
    label: 'SUBSTITUIÇÃO RECOMENDADA',
    boxClass: 'border-sky-300 bg-sky-50/70',
    barColor: '#0369A1',
    textColor: '#075985',
    icon: RefreshCw,
  },
  reprovado: {
    label: 'REPROVADO / CRÍTICO',
    boxClass: 'border-red-300 bg-red-50/70',
    barColor: '#DC2626',
    textColor: '#991B1B',
    icon: XCircle,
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
          className="my-2 list-disc space-y-1 pl-5 text-[9.8pt] leading-[1.55] text-slate-800"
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
          className="my-2 list-decimal space-y-1.5 pl-5 text-[9.8pt] leading-[1.55] text-slate-800"
        >
          {lines.map((line, lineIdx) => (
            <li key={lineIdx}>{line.replace(/^\d+\.\s+/, '')}</li>
          ))}
        </ol>
      );
    }

    return (
      <div key={blockIdx} className="my-1.5 space-y-1 text-[9.8pt] leading-[1.58] text-slate-800">
        {lines.map((line, lineIdx) => {
          if (/^[•\-*]\s+/.test(line)) {
            return (
              <p key={lineIdx} className="pl-4 -indent-2.5">
                <span className="mr-1.5 font-semibold text-slate-500">•</span>
                {line.replace(/^[•\-*]\s+/, '')}
              </p>
            );
          }
          return <p key={lineIdx}>{line}</p>;
        })}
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

  const filledSections = report.sections.filter((s) => s.content.trim().length > 0);
  const filledEquipment = report.equipment.filter(
    (e) =>
      e.name.trim().length > 0 ||
      e.capacityOrRole.trim().length > 0 ||
      e.notes.trim().length > 0
  );
  const activeChecklist = report.checklist.filter(
    (c) => c.status !== 'na' || c.note.trim().length > 0
  );
  const hasVerdict = report.verdict !== '';

  const hasAnyContent =
    report.title.trim().length > 0 ||
    filledSections.length > 0 ||
    filledEquipment.length > 0 ||
    activeChecklist.length > 0 ||
    report.photos.length > 0 ||
    hasVerdict;

  const totalUnits = filledEquipment.reduce(
    (acc, item) => acc + parseNumericQuantity(item.quantity),
    0
  );

  let sectionCounter = 0;

  return (
    <div className="space-y-3">
      {/* Preview Toolbar (only in standalone preview mode) */}
      {!embedded && (
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
          <div className="min-w-0">
            <div className="font-display text-sm font-semibold text-slate-900">
              Visualização em Papel Timbrado A4
            </div>
            <p className="text-xs text-slate-500">
              Formato 210 × 297 mm · Ao salvar em PDF, ative “Gráficos de segundo plano” para preservar as faixas e etiquetas coloridas.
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

      {/* Embedded Live Preview Mini Header */}
      {embedded && (
        <div className="no-print flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Prévia A4 em tempo real</span>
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

      {/* A4 Sheet Wrapper */}
      <div
        ref={containerRef}
        className={`print-reset ${
          embedded
            ? 'rounded-xl border border-slate-200 bg-slate-200/60 p-3 overflow-hidden'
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
              transform:
                effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
              transformOrigin: embedded ? 'top left' : 'top center',
            }}
          >
            <article ref={sheetRef} className="a4-sheet overflow-hidden">
              {/* Top Corporate Color Bar */}
              <div
                className="-mx-[16mm] -mt-[15mm] mb-5 h-[6px] print:mx-0 print:mt-0 print:mb-4 print:rounded-sm"
                style={{ backgroundColor: accent }}
              />

              {/* INSTITUTIONAL HEADER */}
              <header className="print-avoid-break">
                <div className="flex items-start justify-between gap-6 pb-3.5">
                  {/* Left: Logo & Company Identity */}
                  <div className="flex min-w-0 items-center gap-4">
                    {company.logoDataUrl ? (
                      <img
                        src={company.logoDataUrl}
                        alt={company.name || 'Logo da Empresa'}
                        referrerPolicy="no-referrer"
                        className="max-h-[56px] max-w-[155px] shrink-0 object-contain"
                      />
                    ) : (
                      <div
                        className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-md font-display text-lg font-bold tracking-tight text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {getInitials(company.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div
                        className="font-display text-[16.5pt] font-bold leading-tight tracking-tight"
                        style={{ color: accent }}
                      >
                        {company.name || 'NDS CFTV Digital'}
                      </div>
                      {company.subtitle && (
                        <div className="mt-0.5 text-[9pt] font-medium text-slate-600">
                          {company.subtitle}
                        </div>
                      )}
                      {company.cnpjOrRegistry && (
                        <div className="mt-0.5 font-mono text-[7.8pt] text-slate-500">
                          {company.cnpjOrRegistry}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Contact Info */}
                  <div className="shrink-0 text-right text-[8.2pt] leading-[1.55] text-slate-600">
                    {company.phone && (
                      <div className="font-mono font-medium text-slate-800">
                        {company.phone}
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

                {/* Crisp double hairline divider */}
                <div
                  className="h-[2px] w-full"
                  style={{ backgroundColor: accent }}
                />

                {/* Report Identification Block */}
                <div className="mt-3.5 rounded-md border border-slate-200 bg-slate-50/90 px-4 py-2.5 text-[8.6pt]">
                  <div className="grid grid-cols-12 gap-x-4 gap-y-2">
                    <div className="col-span-7">
                      <div className="text-[7pt] font-semibold text-slate-500">
                        Cliente / Organização
                      </div>
                      <div className="font-semibold text-slate-900">
                        {report.client.name || 'Não informado'}
                      </div>
                    </div>
                    <div className="col-span-3">
                      <div className="text-[7pt] font-semibold text-slate-500">
                        Protocolo
                      </div>
                      <div className="font-mono text-[8.5pt] font-semibold text-slate-900 tabular-nums">
                        {report.client.protocolNumber || '—'}
                      </div>
                    </div>
                    <div className="col-span-2 text-right">
                      <div className="text-[7pt] font-semibold text-slate-500">
                        Emissão
                      </div>
                      <div className="font-mono text-[8.5pt] font-medium text-slate-800 tabular-nums">
                        {formatDateBR(report.client.issueDate)}
                      </div>
                    </div>

                    <div className="col-span-5 border-t border-slate-200/80 pt-1.5">
                      <div className="text-[7pt] font-semibold text-slate-500">
                        Destinatário / Setor
                      </div>
                      <div className="text-slate-800">
                        {report.client.recipient || '—'}
                      </div>
                    </div>
                    <div className="col-span-7 border-t border-slate-200/80 pt-1.5">
                      <div className="text-[7pt] font-semibold text-slate-500">
                        Contato
                      </div>
                      <div className="text-slate-800">
                        {report.client.contact || '—'}
                      </div>
                    </div>

                    {report.client.address && (
                      <div className="col-span-12 border-t border-slate-200/80 pt-1.5">
                        <div className="text-[7pt] font-semibold text-slate-500">
                          Endereço / Local da Unidade
                        </div>
                        <div className="text-slate-800">{report.client.address}</div>
                      </div>
                    )}
                  </div>
                </div>
              </header>

              {/* DOCUMENT BODY */}
              <main className="mt-5 flex-1">
                {/* Document Title */}
                <div className="print-avoid-break mb-5 border-b border-slate-200 pb-3.5">
                  <div
                    className="text-[8.2pt] font-bold tracking-wide"
                    style={{ color: accent }}
                  >
                    {report.docType || 'Relatório Técnico'}
                  </div>
                  <h1 className="mt-0.5 font-display text-[14.5pt] font-bold leading-snug text-slate-900 [text-wrap:balance]">
                    {report.title || 'Relatório Técnico de Infraestrutura e CFTV IP'}
                  </h1>
                </div>

                {!hasAnyContent ? (
                  <div className="no-print my-8 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                    <FileText className="mb-2.5 h-7 w-7 text-slate-400" />
                    <h2 className="font-display text-sm font-semibold text-slate-800">
                      Documento aguardando preenchimento
                    </h2>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                      Selecione um dos Modelos Prontos ou edite os campos para acompanhar a atualização instantânea nesta folha A4.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {!embedded && (
                        <button
                          type="button"
                          onClick={onGoToReport}
                          className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Editar Relatório
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onLoadSample}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                      >
                        Carregar Modelo Intelbras
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Narrative Sections */}
                    {filledSections.map((section) => {
                      sectionCounter += 1;
                      const numberLabel = String(sectionCounter).padStart(2, '0');
                      return (
                        <section key={section.id} className="print-avoid-break">
                          <h2 className="print-break-after-avoid mb-1.5 flex items-baseline gap-2 border-b border-slate-200 pb-1 font-display text-[10.8pt] font-bold text-slate-900">
                            <span
                              className="font-mono text-[9.2pt] font-semibold tabular-nums"
                              style={{ color: accent }}
                            >
                              {numberLabel}.
                            </span>
                            <span>{section.title || 'Seção Técnica'}</span>
                          </h2>
                          <div className="text-justify">
                            {renderFormattedContent(section.content)}
                          </div>
                        </section>
                      );
                    })}

                    {/* Visual Inspection Checklist */}
                    {activeChecklist.length > 0 &&
                      (() => {
                        sectionCounter += 1;
                        const numberLabel = String(sectionCounter).padStart(2, '0');
                        return (
                          <section className="print-avoid-break pt-0.5">
                            <h2 className="print-break-after-avoid mb-2.5 flex items-baseline gap-2 border-b border-slate-200 pb-1 font-display text-[10.8pt] font-bold text-slate-900">
                              <span
                                className="font-mono text-[9.2pt] font-semibold tabular-nums"
                                style={{ color: accent }}
                              >
                                {numberLabel}.
                              </span>
                              <span>Checklist Técnico de Inspeção</span>
                            </h2>

                            <div className="grid grid-cols-2 gap-2.5">
                              {activeChecklist.map((item) => {
                                const meta = CHECKLIST_STYLES[item.status];
                                const Icon = meta.icon;
                                return (
                                  <div
                                    key={item.id}
                                    className="print-avoid-break flex flex-col justify-between gap-1.5 rounded-md border border-slate-200 bg-slate-50/60 px-3 py-2"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="text-[8.6pt] font-semibold leading-snug text-slate-900">
                                        {item.label}
                                      </span>
                                      <span
                                        className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-[7pt] font-bold whitespace-nowrap ${meta.className}`}
                                      >
                                        <Icon className="h-2.5 w-2.5 shrink-0" />
                                        {meta.label}
                                      </span>
                                    </div>
                                    {item.note.trim() && (
                                      <p className="text-[7.8pt] leading-snug text-slate-600">
                                        {item.note}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </section>
                        );
                      })()}

                    {/* Equipment / Sizing Table */}
                    {filledEquipment.length > 0 &&
                      (() => {
                        sectionCounter += 1;
                        const numberLabel = String(sectionCounter).padStart(2, '0');
                        return (
                          <section className="pt-0.5">
                            <h2 className="print-break-after-avoid mb-2.5 flex items-baseline gap-2 border-b border-slate-200 pb-1 font-display text-[10.8pt] font-bold text-slate-900">
                              <span
                                className="font-mono text-[9.2pt] font-semibold tabular-nums"
                                style={{ color: accent }}
                              >
                                {numberLabel}.
                              </span>
                              <span>
                                {report.equipmentSectionTitle ||
                                  'Dimensionamento de Equipamentos'}
                              </span>
                            </h2>

                            <table className="print-table w-full border-collapse text-left text-[8.6pt]">
                              <thead>
                                <tr style={{ backgroundColor: accent }} className="text-white">
                                  <th className="w-[28%] border border-slate-300/25 px-2.5 py-2 font-semibold">
                                    Item / Equipamento
                                  </th>
                                  <th className="w-[10%] border border-slate-300/25 px-2 py-2 text-center font-semibold">
                                    Qtd.
                                  </th>
                                  <th className="w-[34%] border border-slate-300/25 px-2.5 py-2 font-semibold">
                                    Capacidade / Função Técnica
                                  </th>
                                  <th className="w-[28%] border border-slate-300/25 px-2.5 py-2 font-semibold">
                                    Status / Observação
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filledEquipment.map((row, idx) => {
                                  const rowPhotos = row.photos ?? [];
                                  const rowBg = idx % 2 === 1 ? 'bg-slate-50' : 'bg-white';
                                  return (
                                    <Fragment key={row.id}>
                                      <tr
                                        className={`${rowBg} ${
                                          rowPhotos.length > 0 ? 'print-break-after-avoid' : ''
                                        }`}
                                      >
                                        <td className="border border-slate-200 px-2.5 py-1.5 align-top font-semibold text-slate-900">
                                          {row.name || '—'}
                                        </td>
                                        <td className="border border-slate-200 px-2 py-1.5 text-center align-top font-mono text-[8.2pt] font-medium text-slate-800 tabular-nums whitespace-nowrap">
                                          {row.quantity || '—'}
                                        </td>
                                        <td className="border border-slate-200 px-2.5 py-1.5 align-top text-slate-700 leading-snug">
                                          {row.capacityOrRole || '—'}
                                        </td>
                                        <td className="border border-slate-200 px-2.5 py-1.5 align-top text-slate-600 leading-snug">
                                          {row.notes || '—'}
                                        </td>
                                      </tr>
                                      {rowPhotos.length > 0 && (
                                        <tr className={`print-avoid-break ${rowBg}`}>
                                          <td
                                            colSpan={4}
                                            className="border border-slate-200 px-2.5 py-2"
                                          >
                                            <div
                                              className={`grid gap-2.5 ${
                                                rowPhotos.length >= 3
                                                  ? 'grid-cols-3'
                                                  : 'grid-cols-2'
                                              }`}
                                            >
                                              {rowPhotos.map((photo) => {
                                                const tagMeta = EQUIPMENT_TAG_META[photo.tag];
                                                return (
                                                  <figure
                                                    key={photo.id}
                                                    className="print-avoid-break overflow-hidden rounded border border-slate-200 bg-white"
                                                  >
                                                    <div className="aspect-[4/3] w-full bg-slate-100">
                                                      <img
                                                        src={photo.dataUrl}
                                                        alt={
                                                          photo.caption ||
                                                          `${tagMeta.label} — ${row.name}`
                                                        }
                                                        referrerPolicy="no-referrer"
                                                        className="h-full w-full object-cover"
                                                      />
                                                    </div>
                                                    <figcaption className="flex flex-col gap-1 border-t border-slate-200 bg-slate-50 px-2 py-1.5">
                                                      <span
                                                        className={`self-start rounded border px-1.5 py-0.5 text-[6.8pt] font-bold leading-none ${tagMeta.className}`}
                                                      >
                                                        {tagMeta.label}
                                                      </span>
                                                      {photo.caption.trim() && (
                                                        <span className="text-[7.5pt] leading-snug text-slate-700">
                                                          {photo.caption}
                                                        </span>
                                                      )}
                                                    </figcaption>
                                                  </figure>
                                                );
                                              })}
                                            </div>
                                          </td>
                                        </tr>
                                      )}
                                    </Fragment>
                                  );
                                })}
                              </tbody>
                              <tfoot>
                                <tr className="bg-slate-100 text-[8pt] text-slate-700">
                                  <td
                                    colSpan={4}
                                    className="border border-slate-200 px-2.5 py-1.5 font-medium"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span>
                                        Resumo da tabela:{' '}
                                        <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                                          {filledEquipment.length}
                                        </strong>{' '}
                                        {filledEquipment.length === 1
                                          ? 'item especificado'
                                          : 'itens especificados'}
                                      </span>
                                      <span className="font-mono tabular-nums text-slate-800">
                                        Total: {totalUnits}{' '}
                                        {totalUnits === 1 ? 'unidade' : 'unidades'}
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </section>
                        );
                      })()}

                    {/* Evidence Photos Grid (2 or 3 columns) */}
                    {report.photos.length > 0 &&
                      (() => {
                        sectionCounter += 1;
                        const numberLabel = String(sectionCounter).padStart(2, '0');
                        const gridClass =
                          report.photoColumns === 3
                            ? 'grid grid-cols-3 gap-3'
                            : 'grid grid-cols-2 gap-3.5';
                        return (
                          <section className="pt-0.5">
                            <h2 className="print-break-after-avoid mb-2.5 flex items-baseline gap-2 border-b border-slate-200 pb-1 font-display text-[10.8pt] font-bold text-slate-900">
                              <span
                                className="font-mono text-[9.2pt] font-semibold tabular-nums"
                                style={{ color: accent }}
                              >
                                {numberLabel}.
                              </span>
                              <span>
                                {report.photosSectionTitle ||
                                  'Registro Fotográfico de Evidências'}
                              </span>
                            </h2>

                            <div className={gridClass}>
                              {report.photos.map((photo, idx) => (
                                <figure
                                  key={photo.id}
                                  className="print-avoid-break overflow-hidden rounded-md border border-slate-200 bg-white"
                                >
                                  <div className="aspect-[4/3] w-full bg-slate-100">
                                    <img
                                      src={photo.dataUrl}
                                      alt={photo.caption || `Figura ${idx + 1}`}
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <figcaption className="border-t border-slate-200 bg-slate-50 px-2.5 py-2">
                                    <div className="flex flex-wrap items-center justify-between gap-1 text-[7.2pt] text-slate-500">
                                      <span
                                        className="font-bold"
                                        style={{ color: accent }}
                                      >
                                        Figura {idx + 1}
                                      </span>
                                      {photo.dateLocation.trim() && (
                                        <span className="font-mono truncate max-w-full">
                                          {photo.dateLocation}
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-0.5 text-[7.9pt] leading-snug text-slate-700">
                                      {photo.caption || 'Evidência registrada em campo.'}
                                    </p>
                                  </figcaption>
                                </figure>
                              ))}
                            </div>
                          </section>
                        );
                      })()}

                    {/* Final Verdict Seal / Box */}
                    {hasVerdict &&
                      (() => {
                        const verdict = VERDICT_META[report.verdict as Exclude<VerdictStatus, ''>];
                        const Icon = verdict.icon;
                        return (
                          <section
                            className={`print-avoid-break overflow-hidden rounded-md border ${verdict.boxClass}`}
                          >
                            <div
                              className="h-[4px] w-full"
                              style={{ backgroundColor: verdict.barColor }}
                            />
                            <div className="flex items-start gap-3 px-4 py-3">
                              <Icon
                                className="mt-0.5 h-5 w-5 shrink-0"
                                style={{ color: verdict.barColor }}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-2">
                                  <span className="text-[7.5pt] font-semibold text-slate-500">
                                    Parecer Técnico Conclusivo:
                                  </span>
                                  <span
                                    className="font-display text-[10pt] font-bold tracking-wide"
                                    style={{ color: verdict.textColor }}
                                  >
                                    {verdict.label}
                                  </span>
                                </div>
                                {report.verdictSummary.trim() && (
                                  <p className="mt-1 text-[8.8pt] leading-relaxed text-slate-800">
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

              {/* SIGNATURES & INSTITUTIONAL FOOTER */}
              <footer className="print-avoid-break mt-8 pt-5">
                {/* Dual Signature Block */}
                <div className="grid grid-cols-2 gap-10 pb-5 pt-7">
                  <div className="text-center">
                    <div className="mx-auto mb-2 h-[1px] w-full border-t border-slate-400" />
                    <div className="font-display text-[9pt] font-bold text-slate-900">
                      {company.technicalLead || 'Responsável Técnico'}
                    </div>
                    <div className="text-[8pt] text-slate-600">
                      {company.technicalRole || 'Responsável Técnico'}
                      {company.name ? ` · ${company.name}` : ''}
                    </div>
                    <div className="mt-1 font-mono text-[7.2pt] text-slate-400">
                      Data: {formatDateBR(report.client.issueDate)}
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="mx-auto mb-2 h-[1px] w-full border-t border-slate-400" />
                    <div className="font-display text-[9pt] font-bold text-slate-900">
                      {report.clientSignatureLabel ||
                        'Aceite do Cliente / Comissão de TI'}
                    </div>
                    <div className="truncate text-[8pt] text-slate-600">
                      {report.client.name || 'Assinatura / Carimbo'}
                    </div>
                    <div className="mt-1 font-mono text-[7.2pt] text-slate-400">
                      Data: _____ / _____ / _________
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
                    Protocolo {report.client.protocolNumber || '—'}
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
