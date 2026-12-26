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
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10';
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
      setSaveFeedback('Informe ao menos o Cliente / Organização.');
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
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Identificação do Atendimento e Cliente
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Dados exibidos no bloco superior do laudo em PDF e na área de assinatura do cliente.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveToList}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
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

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="client-name" className={labelClass}>
                Cliente / Organização
              </label>
              <input
                id="client-name"
                type="text"
                value={client.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Ex.: Rede / Condomínio / Empresa"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-store" className={labelClass}>
                Loja / Unidade
              </label>
              <input
                id="client-store"
                type="text"
                value={client.storeUnit}
                onChange={(e) => updateField('storeUnit', e.target.value)}
                placeholder="Ex.: Loja 04 — Asa Norte"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="client-address" className={labelClass}>
                Endereço / Local
              </label>
              <input
                id="client-address"
                type="text"
                value={client.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Ex.: SHN Quadra 02, Bloco F — Brasília – DF"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-contact" className={labelClass}>
                Contato / Solicitante
              </label>
              <input
                id="client-contact"
                type="text"
                value={client.contact}
                onChange={(e) => updateField('contact', e.target.value)}
                placeholder="Ex.: Maria Souza · (61) 99999-0000"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-recipient" className={labelClass}>
                Setor / Destinatário <span className="font-normal text-slate-400">(opcional)</span>
              </label>
              <input
                id="client-recipient"
                type="text"
                value={client.recipient}
                onChange={(e) => updateField('recipient', e.target.value)}
                placeholder="Ex.: Gerência / TI / Manutenção"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-protocol" className={labelClass}>
                Protocolo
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
              <label htmlFor="client-os" className={labelClass}>
                Nº da OS do Cliente <span className="font-normal text-slate-400">(opcional · ex.: Auvo)</span>
              </label>
              <input
                id="client-os"
                type="text"
                value={client.serviceOrderNumber}
                onChange={(e) => updateField('serviceOrderNumber', e.target.value)}
                placeholder="Ex.: OS-14820"
                className={`${inputClass} font-mono text-[13px] tabular-nums`}
              />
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

            <div className="hidden sm:block" />

            <div className="sm:col-span-2 border-t border-slate-100 pt-3.5">
              <div className="mb-2 text-xs font-semibold text-slate-700">
                Responsável pela Loja / Cliente (Assinatura no PDF — opcional)
              </div>
              <p className="mb-3 text-[11px] text-slate-500">
                Se deixar em branco, o PDF exibirá linhas limpas para preenchimento manual e assinatura.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="client-signer-name" className={labelClass}>
                    Nome completo
                  </label>
                  <input
                    id="client-signer-name"
                    type="text"
                    value={client.signerName}
                    onChange={(e) => updateField('signerName', e.target.value)}
                    placeholder="Ex.: Ana Paula Ferreira"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="client-signer-role" className={labelClass}>
                    Cargo
                  </label>
                  <input
                    id="client-signer-role"
                    type="text"
                    value={client.signerRole}
                    onChange={(e) => updateField('signerRole', e.target.value)}
                    placeholder="Ex.: Gerente / Supervisora"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Saved Clients Quick List */}
      <div className={compact ? '' : 'lg:col-span-4'}>
        <section className="rounded-xl border border-slate-200 bg-white p-5">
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
              Preencha os dados ao lado e clique em <strong className="font-semibold text-slate-700">Salvar na lista rápida</strong> para reutilizar em futuros laudos.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {savedClients.map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </div>
                    {item.storeUnit && (
                      <div className="truncate text-xs font-medium text-slate-600">
                        {item.storeUnit}
                      </div>
                    )}
                    {item.address && (
                      <div className="mt-0.5 truncate text-[11px] text-slate-400">
                        {item.address}
                      </div>
                    )}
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
