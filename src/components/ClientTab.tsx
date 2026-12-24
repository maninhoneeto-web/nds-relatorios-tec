import { useState } from 'react';
import { BookmarkPlus, Trash2, RefreshCw, UserCheck } from 'lucide-react';
import { ClientInfo, SavedClient } from '../types';
import { generateProtocolNumber } from '../data/defaults';

interface ClientTabProps {
  client: ClientInfo;
  savedClients: SavedClient[];
  compact?: boolean;
  onChangeClient: (next: ClientInfo) => void;
  onSaveClientPreset: (client: ClientInfo) => void;
  onDeleteClientPreset: (id: string) => void;
  onApplyClientPreset: (preset: SavedClient) => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10';
const labelClass = 'mb-1.5 block text-xs font-semibold text-slate-700';

export function ClientTab({
  client,
  savedClients,
  compact = false,
  onChangeClient,
  onSaveClientPreset,
  onDeleteClientPreset,
  onApplyClientPreset,
}: ClientTabProps) {
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const updateField = <K extends keyof ClientInfo>(field: K, value: ClientInfo[K]) => {
    onChangeClient({ ...client, [field]: value });
  };

  const handleSaveToList = () => {
    if (!client.name.trim()) {
      setSaveFeedback('Informe ao menos a Razão Social ou Nome do Cliente.');
      return;
    }
    onSaveClientPreset(client);
    setSaveFeedback('Cliente salvo na lista rápida.');
    window.setTimeout(() => setSaveFeedback(null), 2600);
  };

  return (
    <div className={compact ? 'space-y-5' : 'grid grid-cols-1 gap-6 lg:grid-cols-12 items-start'}>
      {/* Main client details */}
      <div className={compact ? '' : 'lg:col-span-8'}>
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Dados do Cliente e Identificação
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Preencha o destinatário, endereço da unidade e os dados de protocolo deste relatório.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveToList}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Salvar na lista rápida
            </button>
          </div>

          {saveFeedback && (
            <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
              {saveFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="client-name" className={labelClass}>
                Razão Social / Nome do Cliente
              </label>
              <input
                id="client-name"
                type="text"
                value={client.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Ex.: Condomínio / Empresa / Órgão"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-recipient" className={labelClass}>
                Destinatário / Setor
              </label>
              <input
                id="client-recipient"
                type="text"
                value={client.recipient}
                onChange={(e) => updateField('recipient', e.target.value)}
                placeholder="Ex.: Comissão de TI, Diretoria, Coordenação"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-contact" className={labelClass}>
                Contato (Nome / Telefone / E-mail)
              </label>
              <input
                id="client-contact"
                type="text"
                value={client.contact}
                onChange={(e) => updateField('contact', e.target.value)}
                placeholder="Ex.: João Silva · (61) 99999-0000 · ti@empresa.com.br"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="client-address" className={labelClass}>
                Endereço / Local da Obra ou Unidade
              </label>
              <input
                id="client-address"
                type="text"
                value={client.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Ex.: SHN Quadra 02, Bloco F — Asa Norte, Brasília – DF"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-protocol" className={labelClass}>
                Número do Protocolo / Relatório
              </label>
              <div className="flex gap-2">
                <input
                  id="client-protocol"
                  type="text"
                  value={client.protocolNumber}
                  onChange={(e) => updateField('protocolNumber', e.target.value)}
                  placeholder="Ex.: NDS-2026-001"
                  className={`${inputClass} font-mono text-[13px] tabular-nums`}
                />
                <button
                  type="button"
                  onClick={() => updateField('protocolNumber', generateProtocolNumber())}
                  title="Gerar novo número de protocolo"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="client-date" className={labelClass}>
                Data de Emissão
              </label>
              <input
                id="client-date"
                type="date"
                value={client.issueDate}
                onChange={(e) => updateField('issueDate', e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Saved Clients Quick List */}
      <div className="lg:col-span-4">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Clientes Salvos
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {savedClients.length === 0
                ? 'Nenhum cliente cadastrado na lista rápida.'
                : `${savedClients.length} ${savedClients.length === 1 ? 'cliente disponível' : 'clientes disponíveis'} para reaproveitamento.`}
            </p>
          </div>

          {savedClients.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
              Preencha os dados ao lado e clique em <strong className="font-semibold text-slate-700">Salvar na lista rápida</strong> para reutilizar em futuros relatórios.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {savedClients.map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {item.name}
                      </div>
                      {item.recipient && (
                        <div className="truncate text-xs text-slate-500">
                          {item.recipient}
                        </div>
                      )}
                      {item.address && (
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {item.address}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onApplyClientPreset(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-900 hover:text-white hover:border-slate-900 cursor-pointer"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Usar cliente
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClientPreset(item.id)}
                      title="Excluir da lista"
                      className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
