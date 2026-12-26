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
  Video,
  Network,
} from 'lucide-react';
import {
  ClientInfo,
  CompanyProfile,
  ReportData,
  ReportTemplateMeta,
  SavedClient,
  SystemType,
  TabId,
  WorkspaceLayout,
} from './types';
import {
  createBlankReport,
  createId,
  createReportFromTemplate,
  createSampleReport,
  SYSTEM_META,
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
  { id: 'report', label: 'Laudo Técnico', shortLabel: 'Laudo', icon: FileText },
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
  const [pendingSystemSwitch, setPendingSystemSwitch] = useState<SystemType | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2800);
  };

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

  useEffect(() => {
    const ok = saveSavedClients(savedClients);
    if (ok) setLastSavedAt(formatTimeNow());
  }, [savedClients]);

  useEffect(() => {
    const ok = saveCurrentReport(report);
    if (ok) {
      setLastSavedAt(formatTimeNow());
      setStorageWarning(null);
    } else {
      setStorageWarning(
        'Limite de armazenamento do navegador atingido. Remova algumas fotos para continuar salvando automaticamente.'
      );
    }
  }, [report]);

  const handleSwitchSystem = (nextSystem: SystemType) => {
    if (report.systemType === nextSystem) return;
    const hasFilledContent =
      report.title.trim().length > 0 ||
      report.sections.some((s) => s.content.trim().length > 0) ||
      report.verdictSummary.trim().length > 0 ||
      report.equipment.length > 0;
    if (hasFilledContent) {
      setPendingSystemSwitch(nextSystem);
      return;
    }
    setReport((prev) => ({
      ...prev,
      systemType: nextSystem,
    }));
    showToast(
      nextSystem === 'hd'
        ? 'Modo alterado para Sistema HD (Analógico / DVR).'
        : 'Modo alterado para Sistema IP (NVR / Rede Estruturada).'
    );
  };

  const confirmSystemSwitch = (loadDefaultTemplate: boolean) => {
    if (!pendingSystemSwitch) return;
    const nextSystem = pendingSystemSwitch;
    if (loadDefaultTemplate) {
      setReport((prev) => {
        const next = createReportFromTemplate(
          'corrective',
          nextSystem,
          prev.client,
          prev.checklistBySystem
        );
        return {
          ...next,
          beforeAfterPairs: prev.beforeAfterPairs,
          photos: prev.photos,
          photoColumns: prev.photoColumns,
        };
      });
      showToast(
        `Modelo padrão carregado para ${SYSTEM_META[nextSystem].shortLabel}.`
      );
    } else {
      setReport((prev) => ({
        ...prev,
        systemType: nextSystem,
      }));
      showToast(
        `Modo alterado para ${SYSTEM_META[nextSystem].shortLabel} mantendo o texto atual.`
      );
    }
    setPendingSystemSwitch(null);
  };

  const completion = useMemo(() => {
    const activeChecklist = report.checklistBySystem[report.systemType];
    const checks = [
      { label: 'Empresa', done: Boolean(company.name.trim() && company.technicalLead.trim()) },
      { label: 'Cliente', done: Boolean(report.client.name.trim()) },
      {
        label: 'Conteúdo',
        done: Boolean(
          report.title.trim() &&
            report.sections.slice(0, 3).some((s) => s.content.trim().length > 0)
        ),
      },
      {
        label: 'Checklist',
        done: activeChecklist.some((c) => c.status !== 'na'),
      },
      {
        label: 'Fotos',
        done:
          report.beforeAfterPairs.some((p) => p.beforeDataUrl || p.afterDataUrl) ||
          report.photos.length > 0,
      },
      { label: 'Parecer', done: report.verdict !== '' },
    ];
    const doneCount = checks.filter((c) => c.done).length;
    const percent = Math.round((doneCount / checks.length) * 100);
    return { doneCount, total: checks.length, percent };
  }, [company.name, company.technicalLead, report]);

  const handleSaveClientPreset = (client: ClientInfo) => {
    const trimmedName = client.name.trim();
    if (!trimmedName) return;

    const existingIndex = savedClients.findIndex(
      (c) =>
        c.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        c.storeUnit.trim().toLowerCase() === client.storeUnit.trim().toLowerCase()
    );

    const record: SavedClient = {
      id: existingIndex >= 0 ? savedClients[existingIndex].id : createId('cli'),
      name: trimmedName,
      storeUnit: client.storeUnit.trim(),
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
        storeUnit: preset.storeUnit,
        recipient: preset.recipient,
        address: preset.address,
        contact: preset.contact,
      },
    }));
    showToast(`Cliente "${preset.name}" aplicado ao laudo.`);
  };

  const applyTemplateNow = (templateId: ReportTemplateMeta['id']) => {
    setReport((prev) => {
      const next = createReportFromTemplate(
        templateId,
        prev.systemType,
        prev.client,
        prev.checklistBySystem
      );
      return {
        ...next,
        beforeAfterPairs: prev.beforeAfterPairs,
        photos: prev.photos,
        photoColumns: prev.photoColumns,
      };
    });
    setPendingTemplate(null);
    const labelMap: Record<ReportTemplateMeta['id'], string> = {
      corrective: 'Manutenção Corretiva',
      preventive: 'Revisão Preventiva',
      replacement: 'Troca / Orçamento',
      blank: 'Em branco',
    };
    showToast(
      `Modelo "${labelMap[templateId]}" aplicado (${SYSTEM_META[report.systemType].shortLabel}).`
    );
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
    setReport(createBlankReport(report.systemType));
    setConfirmResetOpen(false);
    setActiveTab('client');
    if (layoutMode === 'preview') setLayoutMode('split');
    showToast('Novo laudo iniciado. Os dados da empresa foram preservados.');
  };

  const handleLoadSample = () => {
    setReport(createSampleReport(report.systemType));
    setActiveTab('report');
    showToast(
      `Exemplo carregado para ${SYSTEM_META[report.systemType].shortLabel}.`
    );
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
      {/* Compact Executive Top Navigation Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6">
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
            <span>PDF A4</span>
            {layoutMode === 'preview' && (
              <span
                className="absolute inset-x-2 bottom-0 h-[2px] rounded-full"
                style={{ backgroundColor: accent }}
              />
            )}
          </button>
        </nav>
      </header>

      <main className="print-reset mx-auto max-w-[1680px] px-4 py-4 sm:px-6">
        {/* Prominent System Type Selector (HD vs IP) */}
        <div className="no-print mb-3 rounded-xl border border-slate-200 bg-white p-2">
          <div
            role="tablist"
            aria-label="Tipo de sistema do laudo"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={report.systemType === 'hd'}
              onClick={() => handleSwitchSystem('hd')}
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                report.systemType === 'hd'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Video className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-bold">
                    Sistema HD (Analógico / DVR)
                  </div>
                  <div
                    className={`truncate text-[11px] ${
                      report.systemType === 'hd' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Fontes 12V, BNC/baluns, coaxial e DVR Multi-HD
                  </div>
                </div>
              </div>
              {report.systemType === 'hd' && (
                <span className="shrink-0 text-[10px] font-bold tracking-wide text-slate-200">
                  ATIVO
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={report.systemType === 'ip'}
              onClick={() => handleSwitchSystem('ip')}
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                report.systemType === 'ip'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Network className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-bold">
                    Sistema IP (NVR / Rede Estruturada)
                  </div>
                  <div
                    className={`truncate text-[11px] ${
                      report.systemType === 'ip' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Switches PoE, RTSP/ONVIF, Cat6 e NVR
                  </div>
                </div>
              </div>
              {report.systemType === 'ip' && (
                <span className="shrink-0 text-[10px] font-bold tracking-wide text-slate-200">
                  ATIVO
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Workspace Toolbar: Status, Progress, Layout Switch, Actions */}
        <div className="no-print mb-4 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {report.client.protocolNumber || 'Sem protocolo'}
                </span>
                {report.client.serviceOrderNumber && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      {report.client.serviceOrderNumber}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Salvo às {lastSavedAt}</span>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200"
                  role="progressbar"
                  aria-valuenow={completion.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progresso de preenchimento do laudo"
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
                  {completion.doneCount}/{completion.total} ({completion.percent}%)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Modo de visualização"
                className="hidden lg:flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLayoutMode('split')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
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
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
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
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Exemplo
              </button>

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                Novo
              </button>
            </div>
          </div>
        </div>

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
            <div className="no-print lg:col-span-6 min-w-0">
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

            <div className="print-reset hidden lg:block lg:col-span-6 lg:sticky lg:top-[70px] min-w-0">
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

      {/* Confirmation Modal: New Report */}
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
              Iniciar novo laudo?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Os dados do cliente, os 3 blocos técnicos, checklist, tabela de equipamentos, fotos Antes/Depois e adicionais serão limpos. Os dados e a logo da <strong className="font-semibold text-slate-800">Minha Empresa</strong> e a lista de clientes salvos serão preservados.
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

      {/* Confirmation Modal: Apply Template */}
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
              Aplicar modelo ({SYSTEM_META[report.systemType].shortLabel})?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              O modelo substituirá o título, os 3 blocos técnicos, o checklist de {SYSTEM_META[report.systemType].shortLabel}, a tabela de equipamentos e o parecer final. Os dados de <strong className="font-semibold text-slate-800">Minha Empresa</strong>, <strong className="font-semibold text-slate-800">Cliente</strong> e fotos já anexadas serão preservados.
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

      {/* Confirmation Modal: Switch System Type (HD / IP) */}
      {pendingSystemSwitch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="system-switch-dialog-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="system-switch-dialog-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Alternar para {SYSTEM_META[pendingSystemSwitch].shortLabel}?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Este laudo já possui conteúdo preenchido. Deseja carregar o modelo padrão de <strong className="font-semibold text-slate-800">{SYSTEM_META[pendingSystemSwitch].label}</strong> (evitando misturar termos de HD e IP) ou manter o texto atual? Os dados da empresa, cliente e fotos serão preservados.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingSystemSwitch(null)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => confirmSystemSwitch(false)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
              >
                Manter texto atual
              </button>
              <button
                type="button"
                onClick={() => confirmSystemSwitch(true)}
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Carregar modelo padrão
              </button>
            </div>
          </div>
        </div>
      )}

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
