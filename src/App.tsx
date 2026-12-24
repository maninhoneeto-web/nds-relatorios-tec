import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  UserRound,
  FileText,
  FilePlus2,
  Printer,
  AlertTriangle,
  Columns2,
  Maximize2,
  Eye,
  BookOpen,
} from 'lucide-react';
import {
  ClientInfo,
  CompanyProfile,
  ReportData,
  ReportTemplateMeta,
  SavedClient,
  TabId,
  WorkspaceLayout,
} from './types';
import {
  createBlankReport,
  createId,
  createReportFromTemplate,
  createSampleReport,
} from './data/defaults';
import {
  loadCompanyProfile,
  loadCurrentReport,
  loadSavedClients,
  saveCompanyProfile,
  saveCurrentReport,
  saveSavedClients,
} from './utils/storage';
import { CompanyTab } from './components/CompanyTab';
import { ClientTab } from './components/ClientTab';
import { ReportTab } from './components/ReportTab';
import { LetterheadPreview } from './components/LetterheadPreview';

const TABS: { id: TabId; label: string; shortLabel: string; icon: typeof Building2 }[] = [
  { id: 'company', label: 'Minha Empresa', shortLabel: 'Empresa', icon: Building2 },
  { id: 'client', label: 'Cliente', shortLabel: 'Cliente', icon: UserRound },
  { id: 'report', label: 'Relatório Técnico', shortLabel: 'Relatório', icon: FileText },
];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('report');
  const [layoutMode, setLayoutMode] = useState<WorkspaceLayout>('split');
  const [company, setCompany] = useState<CompanyProfile>(() => loadCompanyProfile());
  const [savedClients, setSavedClients] = useState<SavedClient[]>(() => loadSavedClients());
  const [report, setReport] = useState<ReportData>(() => loadCurrentReport());
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => formatTimeNow());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const [pendingTemplate, setPendingTemplate] = useState<ReportTemplateMeta['id'] | null>(
    null
  );

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2800);
  };

  // Auto-save Company Profile
  useEffect(() => {
    const ok = saveCompanyProfile(company);
    if (ok) {
      setLastSavedAt(formatTimeNow());
      setStorageWarning(null);
    } else {
      setStorageWarning(
        'Limite de armazenamento local atingido. Reduza o tamanho da logo ou remova algumas fotos.'
      );
    }
  }, [company]);

  // Auto-save Saved Clients
  useEffect(() => {
    const ok = saveSavedClients(savedClients);
    if (ok) setLastSavedAt(formatTimeNow());
  }, [savedClients]);

  // Auto-save Current Report
  useEffect(() => {
    const ok = saveCurrentReport(report);
    if (ok) {
      setLastSavedAt(formatTimeNow());
      setStorageWarning(null);
    } else {
      setStorageWarning(
        'Limite de armazenamento do navegador atingido. Remova algumas fotos de evidência para continuar salvando automaticamente.'
      );
    }
  }, [report]);

  // Report completeness checklist for progress bar
  const completion = useMemo(() => {
    const checks = [
      { label: 'Empresa', done: Boolean(company.name.trim() && company.technicalLead.trim()) },
      { label: 'Cliente', done: Boolean(report.client.name.trim()) },
      {
        label: 'Conteúdo',
        done: Boolean(
          report.title.trim() &&
            report.sections.some((s) => s.content.trim().length > 0)
        ),
      },
      {
        label: 'Checklist',
        done: report.checklist.some((c) => c.status !== 'na'),
      },
      {
        label: 'Equipamentos',
        done: report.equipment.some((e) => e.name.trim().length > 0),
      },
      { label: 'Parecer', done: report.verdict !== '' },
    ];
    const doneCount = checks.filter((c) => c.done).length;
    const percent = Math.round((doneCount / checks.length) * 100);
    return { checks, doneCount, total: checks.length, percent };
  }, [company.name, company.technicalLead, report]);

  const handleSaveClientPreset = (client: ClientInfo) => {
    const trimmedName = client.name.trim();
    if (!trimmedName) return;

    const existingIndex = savedClients.findIndex(
      (c) => c.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    const record: SavedClient = {
      id: existingIndex >= 0 ? savedClients[existingIndex].id : createId('cli'),
      name: trimmedName,
      recipient: client.recipient.trim(),
      address: client.address.trim(),
      contact: client.contact.trim(),
      savedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      const updated = [...savedClients];
      updated[existingIndex] = record;
      setSavedClients(updated);
    } else {
      setSavedClients([record, ...savedClients]);
    }
  };

  const handleDeleteClientPreset = (id: string) => {
    setSavedClients((prev) => prev.filter((c) => c.id !== id));
  };

  const handleApplyClientPreset = (preset: SavedClient) => {
    setReport((prev) => ({
      ...prev,
      client: {
        ...prev.client,
        name: preset.name,
        recipient: preset.recipient,
        address: preset.address,
        contact: preset.contact,
      },
    }));
    showToast(`Cliente "${preset.name}" aplicado ao relatório.`);
  };

  const applyTemplateNow = (templateId: ReportTemplateMeta['id']) => {
    setReport((prev) => createReportFromTemplate(templateId, prev.client));
    setPendingTemplate(null);
    const labelMap: Record<ReportTemplateMeta['id'], string> = {
      'intelbras-migration': 'Diagnóstico e Substituição (Intelbras)',
      'network-inspection': 'Vistoria Técnica de Rede',
      commissioning: 'Entrega de Obra / Comissionamento',
      blank: 'Em branco',
    };
    showToast(`Modelo "${labelMap[templateId]}" aplicado.`);
  };

  const handleRequestTemplate = (templateId: ReportTemplateMeta['id']) => {
    const hasWrittenContent =
      report.title.trim().length > 0 ||
      report.sections.some((s) => s.content.trim().length > 0);
    if (hasWrittenContent) {
      setPendingTemplate(templateId);
      return;
    }
    applyTemplateNow(templateId);
  };

  const handleNewReport = () => {
    setReport(createBlankReport());
    setConfirmResetOpen(false);
    setActiveTab('client');
    if (layoutMode === 'preview') setLayoutMode('split');
    showToast('Novo relatório iniciado. Os dados da empresa foram preservados.');
  };

  const handleLoadSample = () => {
    setReport(createSampleReport());
    setActiveTab('report');
    showToast('Modelo completo de diagnóstico CFTV IP carregado.');
  };

  const handlePrint = () => {
    if (layoutMode === 'edit') {
      setLayoutMode('preview');
      window.setTimeout(() => {
        window.print();
      }, 140);
      return;
    }
    window.print();
  };

  const accent = /^#[0-9a-fA-F]{6}$/.test(company.accentColor)
    ? company.accentColor
    : '#1B2A4A';

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900">
      {/* Compact Executive Top Navigation Bar (hidden on print) */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('report');
              setLayoutMode('split');
            }}
            className="truncate font-display text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer max-w-[210px]"
          >
            {company.name || 'NDS CFTV Digital'}
          </button>

          {/* Zone 2: Navigation Tabs */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id && layoutMode !== 'preview';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (layoutMode === 'preview') setLayoutMode('split');
                  }}
                  className={`relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span
                      className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-92 whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <nav
          aria-label="Navegação móvel"
          className="flex md:hidden overflow-x-auto border-t border-slate-100 bg-white px-2"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id && layoutMode !== 'preview';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (layoutMode === 'preview') setLayoutMode('edit');
                }}
                className={`relative flex flex-1 min-w-[78px] items-center justify-center gap-1 px-2 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-slate-900 font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.shortLabel}</span>
                {isActive && (
                  <span
                    className="absolute inset-x-2 bottom-0 h-[2px] rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setLayoutMode('preview')}
            className={`relative flex flex-1 min-w-[78px] items-center justify-center gap-1 px-2 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              layoutMode === 'preview' ? 'text-slate-900 font-semibold' : 'text-slate-500'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>A4 / PDF</span>
            {layoutMode === 'preview' && (
              <span
                className="absolute inset-x-2 bottom-0 h-[2px] rounded-full"
                style={{ backgroundColor: accent }}
              />
            )}
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="print-reset mx-auto max-w-[1680px] px-4 py-4 sm:px-6">
        {/* Compact Workspace Status + Progress + Layout Switcher Toolbar */}
        <div className="no-print mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Status + Completeness Progress */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {report.client.protocolNumber || 'Sem protocolo'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Rascunho salvo automaticamente ({lastSavedAt})
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div
                  className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-200"
                  role="progressbar"
                  aria-valuenow={completion.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progresso de preenchimento do relatório"
                >
                  <div
                    className="h-full transition-all duration-200"
                    style={{
                      width: `${completion.percent}%`,
                      backgroundColor: accent,
                    }}
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                  {completion.doneCount}/{completion.total} seções ({completion.percent}%)
                </span>
              </div>
            </div>

            {/* Right Controls: View Switcher + Quick Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* View mode segmented control (desktop) */}
              <div
                role="group"
                aria-label="Modo de visualização"
                className="hidden lg:flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLayoutMode('split')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    layoutMode === 'split'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Dividido
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('edit')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    layoutMode === 'edit'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('preview')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    layoutMode === 'preview'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Visualizar A4
                </button>
              </div>

              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Exemplo
              </button>

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                Novo
              </button>
            </div>
          </div>
        </div>

        {/* Storage warning banner if quota exceeded */}
        {storageWarning && (
          <div className="no-print mb-4 flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>{storageWarning}</span>
          </div>
        )}

        {/* Workspace Content */}
        {layoutMode === 'preview' ? (
          <LetterheadPreview
            company={company}
            report={report}
            onPrint={handlePrint}
            onLoadSample={handleLoadSample}
            onGoToReport={() => {
              setActiveTab('report');
              setLayoutMode('split');
            }}
          />
        ) : layoutMode === 'split' ? (
          <div className="print-reset grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
            {/* Left Column: Editor (hidden on print) */}
            <div className="no-print lg:col-span-6 xl:col-span-6 min-w-0">
              {activeTab === 'company' && (
                <CompanyTab company={company} compact onChange={setCompany} />
              )}
              {activeTab === 'client' && (
                <ClientTab
                  client={report.client}
                  savedClients={savedClients}
                  compact
                  onChangeClient={(client) => setReport((prev) => ({ ...prev, client }))}
                  onSaveClientPreset={handleSaveClientPreset}
                  onDeleteClientPreset={handleDeleteClientPreset}
                  onApplyClientPreset={handleApplyClientPreset}
                />
              )}
              {activeTab === 'report' && (
                <ReportTab
                  report={report}
                  compact
                  onChange={setReport}
                  onApplyTemplate={handleRequestTemplate}
                />
              )}
            </div>

            {/* Right Column: Live A4 Preview (sticky on desktop) */}
            <div className="print-reset hidden lg:block lg:col-span-6 xl:col-span-6 lg:sticky lg:top-[72px] min-w-0">
              <LetterheadPreview
                company={company}
                report={report}
                embedded
                onPrint={handlePrint}
                onLoadSample={handleLoadSample}
                onGoToReport={() => setActiveTab('report')}
              />
            </div>
          </div>
        ) : (
          /* Full-width Edit Mode */
          <div className="no-print mx-auto max-w-6xl">
            {activeTab === 'company' && (
              <CompanyTab company={company} onChange={setCompany} />
            )}
            {activeTab === 'client' && (
              <ClientTab
                client={report.client}
                savedClients={savedClients}
                onChangeClient={(client) => setReport((prev) => ({ ...prev, client }))}
                onSaveClientPreset={handleSaveClientPreset}
                onDeleteClientPreset={handleDeleteClientPreset}
                onApplyClientPreset={handleApplyClientPreset}
              />
            )}
            {activeTab === 'report' && (
              <ReportTab
                report={report}
                onChange={setReport}
                onApplyTemplate={handleRequestTemplate}
              />
            )}
          </div>
        )}
      </main>

      {/* Confirmation Modal for "Novo Relatório" */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="reset-dialog-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Iniciar novo relatório?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Os dados do cliente, checklist, seções técnicas, equipamentos, fotos e parecer atual serão limpos e um novo protocolo será gerado. Os dados e a logo da aba <strong className="font-semibold text-slate-800">Minha Empresa</strong> e a lista de clientes salvos serão preservados.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleNewReport}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Sim, iniciar novo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for applying Template over existing text */}
      {pendingTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-dialog-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="tpl-dialog-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Aplicar modelo pronto?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              O modelo selecionado substituirá o título, as seções técnicas, o checklist, a tabela de equipamentos e o parecer atual. Os dados da <strong className="font-semibold text-slate-800">Minha Empresa</strong> e do <strong className="font-semibold text-slate-800">Cliente</strong> serão mantidos.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingTemplate(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => applyTemplateNow(pendingTemplate)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Substituir pelo modelo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-40 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
