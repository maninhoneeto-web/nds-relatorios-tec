import React, { useRef, useState } from 'react';
import { Upload, Trash2, Check, Building2 } from 'lucide-react';
import { CompanyProfile } from '../types';
import { COLOR_PRESETS } from '../data/defaults';
import { optimizeImageForStorage } from '../utils/storage';

interface CompanyTabProps {
  company: CompanyProfile;
  compact?: boolean;
  onChange: (next: CompanyProfile) => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10';
const labelClass = 'mb-1.5 block text-xs font-semibold text-slate-700';

export function CompanyTab({ company, compact = false, onChange }: CompanyTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const updateField = <K extends keyof CompanyProfile>(field: K, value: CompanyProfile[K]) => {
    onChange({ ...company, [field]: value });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Selecione uma imagem nos formatos PNG, JPG, SVG ou WebP.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('O arquivo excede 5 MB. Utilize uma imagem mais leve.');
      e.target.value = '';
      return;
    }

    try {
      setIsProcessing(true);
      const dataUrl = await optimizeImageForStorage(file, {
        maxWidth: 720,
        quality: 0.9,
        preserveTransparency: true,
      });
      updateField('logoDataUrl', dataUrl);
    } catch {
      setUploadError('Não foi possível processar a imagem da logo.');
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const accent = company.accentColor || '#1B2A4A';

  return (
    <div className={compact ? 'space-y-5' : 'grid grid-cols-1 gap-6 lg:grid-cols-12 items-start'}>
      {/* Main Form */}
      <div className={compact ? 'space-y-5' : 'lg:col-span-8 space-y-6'}>
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Identidade da Empresa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Estes dados compõem automaticamente o cabeçalho e o rodapé do papel timbrado A4 e permanecem salvos ao iniciar novos relatórios.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="company-name" className={labelClass}>
                Nome da Empresa
              </label>
              <input
                id="company-name"
                type="text"
                value={company.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Ex.: NDS CFTV Digital"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="company-subtitle" className={labelClass}>
                Subtítulo / Especialidade
              </label>
              <input
                id="company-subtitle"
                type="text"
                value={company.subtitle}
                onChange={(e) => updateField('subtitle', e.target.value)}
                placeholder="Ex.: Engenharia de CFTV IP e Redes Estruturadas"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="company-lead" className={labelClass}>
                Responsável Técnico
              </label>
              <input
                id="company-lead"
                type="text"
                value={company.technicalLead}
                onChange={(e) => updateField('technicalLead', e.target.value)}
                placeholder="Nome completo"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="company-role" className={labelClass}>
                Cargo / Qualificação na Assinatura
              </label>
              <input
                id="company-role"
                type="text"
                value={company.technicalRole}
                onChange={(e) => updateField('technicalRole', e.target.value)}
                placeholder="Ex.: Responsável Técnico · CREA/CFT"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="company-phone" className={labelClass}>
                Telefone / WhatsApp
              </label>
              <input
                id="company-phone"
                type="tel"
                value={company.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                onBlur={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  if (raw.length === 11) {
                    updateField(
                      'phone',
                      `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7)}`
                    );
                  } else if (raw.length === 10) {
                    updateField(
                      'phone',
                      `(${raw.slice(0, 2)}) ${raw.slice(2, 6)}-${raw.slice(6)}`
                    );
                  }
                }}
                placeholder="Ex.: (61) 99830-8655"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="company-email" className={labelClass}>
                E-mail Corporativo
              </label>
              <input
                id="company-email"
                type="email"
                value={company.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="Ex.: contato@ndscftvdigital.com.br"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="company-website" className={labelClass}>
                Site
              </label>
              <input
                id="company-website"
                type="text"
                value={company.website}
                onChange={(e) => updateField('website', e.target.value)}
                placeholder="Ex.: ndscftvdigital.com.br"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="company-area" className={labelClass}>
                Área de Atuação
              </label>
              <input
                id="company-area"
                type="text"
                value={company.serviceArea}
                onChange={(e) => updateField('serviceArea', e.target.value)}
                placeholder="Ex.: Brasília – DF e Entorno"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="company-cnpj" className={labelClass}>
                CNPJ / Registro Profissional <span className="font-normal text-slate-400">(opcional)</span>
              </label>
              <input
                id="company-cnpj"
                type="text"
                value={company.cnpjOrRegistry}
                onChange={(e) => updateField('cnpjOrRegistry', e.target.value)}
                placeholder="Ex.: 00.000.000/0001-00 · CREA-DF 00000/D"
                className={`${inputClass} font-mono text-[13px]`}
              />
            </div>
          </div>
        </section>

        {/* Accent color picker */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Cor Principal do Papel Timbrado
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Aplicada à faixa divisória do cabeçalho, cabeçalho da tabela de equipamentos e destaques institucionais do PDF.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {COLOR_PRESETS.map((preset) => {
              const selected = accent.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => updateField('accentColor', preset.hex)}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
                    style={{ backgroundColor: preset.hex }}
                  >
                    {selected && <Check className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-slate-800">
                      {preset.name}
                    </span>
                    <span className="block font-mono text-[11px] text-slate-500">
                      {preset.hex.toUpperCase()}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <label htmlFor="custom-color-picker" className="text-xs font-semibold text-slate-700">
              Cor personalizada:
            </label>
            <input
              id="custom-color-picker"
              type="color"
              value={accent}
              onChange={(e) => updateField('accentColor', e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
            />
            <input
              type="text"
              aria-label="Código hexadecimal da cor"
              value={accent}
              onChange={(e) => updateField('accentColor', e.target.value)}
              className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
            />
          </div>
        </section>
      </div>

      {/* Right Column: Logo Upload + Mini Letterhead Header Preview */}
      <div className="lg:col-span-4 space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Logomarca
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Envie sua logo em PNG, JPG ou SVG (preferencialmente fundo transparente).
            </p>
          </div>

          <div className="flex min-h-[140px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
            {company.logoDataUrl ? (
              <img
                src={company.logoDataUrl}
                alt={`Logomarca de ${company.name || 'empresa'}`}
                referrerPolicy="no-referrer"
                className="max-h-24 max-w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <Building2 className="h-9 w-9 stroke-[1.5]" />
                <span className="text-xs text-slate-500">Nenhuma logo enviada</span>
              </div>
            )}
          </div>

          {uploadError && (
            <p className="mt-2.5 text-xs font-medium text-red-700">{uploadError}</p>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
            onChange={handleLogoUpload}
            className="hidden"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              {company.logoDataUrl ? 'Trocar Logo' : 'Enviar Logo'}
            </button>

            {company.logoDataUrl && (
              <button
                type="button"
                onClick={() => updateField('logoDataUrl', null)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-red-50 hover:text-red-700 hover:border-red-200 whitespace-nowrap cursor-pointer"
                title="Remover logo"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remover
              </button>
            )}
          </div>
        </section>

        {/* Compact Live Header Preview */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 text-xs font-semibold text-slate-600">
            Prévia do Cabeçalho Timbrado
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3 pb-3" style={{ borderBottom: `2.5px solid ${accent}` }}>
              <div className="flex min-w-0 items-center gap-2.5">
                {company.logoDataUrl ? (
                  <img
                    src={company.logoDataUrl}
                    alt="Prévia logo"
                    className="h-9 max-w-[90px] object-contain"
                  />
                ) : (
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-display text-xs font-bold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {(company.name || 'ND')
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() || '')
                      .join('') || 'ND'}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-bold text-slate-900">
                    {company.name || 'Nome da Empresa'}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">
                    {company.subtitle || 'Especialidade técnica'}
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-right text-[9px] leading-relaxed text-slate-500">
                {company.phone && <div className="font-mono">{company.phone}</div>}
                {company.website && <div>{company.website}</div>}
                {!company.phone && !company.website && <div>Contato</div>}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[9px] text-slate-400">
              <span>{company.serviceArea || 'Área de atuação'}</span>
              <span className="font-mono">A4</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
