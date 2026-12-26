import {
  ChecklistItem,
  ChecklistStatus,
  CompanyProfile,
  ReportData,
  SavedClient,
  SystemType,
  VerdictStatus,
} from '../types';
import {
  createBlankReport,
  createDefaultChecklist,
  createDefaultSections,
  createEmptyBeforeAfterPair,
  createSampleReport,
  DEFAULT_COMPANY_PROFILE,
} from '../data/defaults';

const KEYS = {
  company: 'nds_report_company_v1',
  clients: 'nds_report_clients_v1',
  report: 'nds_report_current_v1',
} as const;

export function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return raw;
}

export function loadCompanyProfile(): CompanyProfile {
  try {
    const raw = localStorage.getItem(KEYS.company);
    if (!raw) return DEFAULT_COMPANY_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CompanyProfile>;
    const mergedPhone = parsed.phone?.trim()
      ? formatPhoneBR(parsed.phone.trim())
      : DEFAULT_COMPANY_PROFILE.phone;
    return {
      ...DEFAULT_COMPANY_PROFILE,
      ...parsed,
      phone: mergedPhone,
    };
  } catch {
    return DEFAULT_COMPANY_PROFILE;
  }
}

export function saveCompanyProfile(profile: CompanyProfile): boolean {
  try {
    localStorage.setItem(KEYS.company, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function loadSavedClients(): SavedClient[] {
  try {
    const raw = localStorage.getItem(KEYS.clients);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((c) => ({
      id: String(c.id ?? ''),
      name: String(c.name ?? ''),
      storeUnit: String(c.storeUnit ?? ''),
      recipient: String(c.recipient ?? ''),
      address: String(c.address ?? ''),
      contact: String(c.contact ?? ''),
      savedAt: String(c.savedAt ?? ''),
    }));
  } catch {
    return [];
  }
}

export function saveSavedClients(clients: SavedClient[]): boolean {
  try {
    localStorage.setItem(KEYS.clients, JSON.stringify(clients));
    return true;
  } catch {
    return false;
  }
}

function normalizeChecklistStatus(status: unknown): ChecklistStatus {
  if (status === 'aprovado') return 'aprovado';
  if (status === 'corrigido') return 'corrigido';
  if (status === 'atencao') return 'atencao';
  if (status === 'reprovado' || status === 'critico') return 'reprovado';
  return 'na';
}

function normalizeVerdict(verdict: unknown): VerdictStatus {
  if (verdict === 'resolvido' || verdict === 'aprovado') return 'resolvido';
  if (verdict === 'ressalvas') return 'ressalvas';
  if (verdict === 'pendente' || verdict === 'substituicao' || verdict === 'reprovado') {
    return 'pendente';
  }
  return '';
}

function migrateChecklistList(
  rawList: unknown,
  systemType: SystemType
): ChecklistItem[] {
  const defaults = createDefaultChecklist(systemType);
  if (!Array.isArray(rawList) || rawList.length === 0) return defaults;

  return defaults.map((def, idx) => {
    const match = rawList.find((item) => item && item.id === def.id) ?? rawList[idx];
    if (!match) return def;
    return {
      ...def,
      status: normalizeChecklistStatus(match.status),
      note: typeof match.note === 'string' ? match.note : '',
    };
  });
}

export function loadCurrentReport(): ReportData {
  try {
    const raw = localStorage.getItem(KEYS.report);
    if (!raw) return createSampleReport('ip');
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const systemType: SystemType = parsed.systemType === 'hd' ? 'hd' : 'ip';
    const fallback = createBlankReport(systemType);

    // Migrate old 5-section format cleanly into the 3 lean sections
    let sections = createDefaultSections();
    if (Array.isArray(parsed.sections) && parsed.sections.length > 0) {
      if (parsed.sections.length === 3) {
        sections = [
          {
            id: 'sec-diagnosis',
            title: 'Diagnóstico e Cenário Encontrado',
            content: String((parsed.sections[0] as { content?: string })?.content ?? ''),
          },
          {
            id: 'sec-execution',
            title: 'Execução Técnica e Testes Realizados',
            content: String((parsed.sections[1] as { content?: string })?.content ?? ''),
          },
          {
            id: 'sec-conclusion',
            title: 'Consideração Final e Recomendações',
            content: String((parsed.sections[2] as { content?: string })?.content ?? ''),
          },
        ];
      } else {
        const rawTexts = parsed.sections.map((s) =>
          String((s as { content?: string })?.content ?? '').trim()
        );
        const s0 = [rawTexts[0], rawTexts[1]].filter(Boolean).join('\n\n');
        const s1 = rawTexts[2] || '';
        const s2 = rawTexts.slice(3).filter(Boolean).join('\n\n');
        sections = createDefaultSections([s0, s1, s2]);
      }
    }

    const rawChecklistBySystem = parsed.checklistBySystem as
      | Partial<Record<SystemType, unknown>>
      | undefined;

    const checklistBySystem: Record<SystemType, ChecklistItem[]> = {
      hd: migrateChecklistList(
        rawChecklistBySystem?.hd ?? (systemType === 'hd' ? parsed.checklist : undefined),
        'hd'
      ),
      ip: migrateChecklistList(
        rawChecklistBySystem?.ip ?? (systemType === 'ip' ? parsed.checklist : undefined),
        'ip'
      ),
    };

    const rawEquipment = Array.isArray(parsed.equipment) ? parsed.equipment : [];
    const equipment = rawEquipment.map((item) => {
      const e = item as Record<string, unknown>;
      return {
        id: String(e.id ?? fallback.client.protocolNumber),
        name: String(e.name ?? ''),
        quantity: String(e.quantity ?? '01 un'),
        capacityOrRole: String(e.capacityOrRole ?? ''),
        notes: String(e.notes ?? ''),
      };
    });

    const rawPairs = Array.isArray(parsed.beforeAfterPairs)
      ? parsed.beforeAfterPairs
      : [createEmptyBeforeAfterPair()];

    const beforeAfterPairs =
      rawPairs.length > 0
        ? rawPairs.map((pair) => {
            const p = pair as Record<string, unknown>;
            return {
              id: String(p.id ?? createEmptyBeforeAfterPair().id),
              title: String(p.title ?? 'Comparativo de Atendimento'),
              beforeDataUrl:
                typeof p.beforeDataUrl === 'string' ? p.beforeDataUrl : null,
              beforeCaption: typeof p.beforeCaption === 'string' ? p.beforeCaption : '',
              afterDataUrl: typeof p.afterDataUrl === 'string' ? p.afterDataUrl : null,
              afterCaption: typeof p.afterCaption === 'string' ? p.afterCaption : '',
            };
          })
        : [createEmptyBeforeAfterPair()];

    const rawPhotos = Array.isArray(parsed.photos) ? parsed.photos : [];
    const photos = rawPhotos.map((photo) => {
      const p = photo as Record<string, unknown>;
      // Never leak raw numeric filenames into captions
      const rawCaption = typeof p.caption === 'string' ? p.caption.trim() : '';
      const looksLikeFilename =
        /^(img|dsc|pxl|whatsapp|photo|captura|screenshot)[\s_-]*\d+/i.test(rawCaption) ||
        /^\d{6,}/.test(rawCaption);
      return {
        id: String(p.id ?? ''),
        dataUrl: String(p.dataUrl ?? ''),
        caption: looksLikeFilename ? '' : rawCaption,
        dateLocation: typeof p.dateLocation === 'string' ? p.dateLocation : '',
      };
    });

    const rawClient = (parsed.client ?? {}) as Record<string, unknown>;

    return {
      systemType,
      docType: typeof parsed.docType === 'string' ? parsed.docType : 'Laudo Técnico',
      title: typeof parsed.title === 'string' ? parsed.title : '',
      sections,
      videosSentSeparately: Boolean(parsed.videosSentSeparately),
      checklistBySystem,
      showEquipmentTable:
        typeof parsed.showEquipmentTable === 'boolean'
          ? parsed.showEquipmentTable
          : equipment.length > 0,
      equipmentSectionTitle:
        typeof parsed.equipmentSectionTitle === 'string'
          ? parsed.equipmentSectionTitle
          : 'Peças / Equipamentos Substituídos ou Recomendados',
      equipment,
      beforeAfterPairs,
      photosSectionTitle:
        typeof parsed.photosSectionTitle === 'string'
          ? parsed.photosSectionTitle
          : 'Registro Fotográfico Adicional',
      photoColumns: parsed.photoColumns === 3 ? 3 : 2,
      photos,
      verdict: normalizeVerdict(parsed.verdict),
      verdictSummary:
        typeof parsed.verdictSummary === 'string' ? parsed.verdictSummary : '',
      client: {
        name: String(rawClient.name ?? ''),
        storeUnit: String(rawClient.storeUnit ?? ''),
        recipient: String(rawClient.recipient ?? ''),
        address: String(rawClient.address ?? ''),
        contact: String(rawClient.contact ?? ''),
        protocolNumber: String(rawClient.protocolNumber ?? fallback.client.protocolNumber),
        serviceOrderNumber: String(rawClient.serviceOrderNumber ?? ''),
        issueDate: String(rawClient.issueDate ?? fallback.client.issueDate),
        signerName: String(rawClient.signerName ?? ''),
        signerRole: String(rawClient.signerRole ?? ''),
      },
    };
  } catch {
    return createSampleReport('ip');
  }
}

export function saveCurrentReport(report: ReportData): boolean {
  try {
    localStorage.setItem(KEYS.report, JSON.stringify(report));
    return true;
  } catch {
    return false;
  }
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
    reader.readAsDataURL(file);
  });
}

export async function optimizeImageForStorage(
  file: File,
  options: { maxWidth: number; quality: number; preserveTransparency?: boolean }
): Promise<string> {
  if (file.type === 'image/svg+xml') {
    return readFileAsDataUrl(file);
  }

  const dataUrl = await readFileAsDataUrl(file);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth, naturalHeight } = img;
      if (naturalWidth <= options.maxWidth && options.preserveTransparency) {
        resolve(dataUrl);
        return;
      }

      const scale = Math.min(1, options.maxWidth / naturalWidth);
      const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
      const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      if (options.preserveTransparency && file.type === 'image/png') {
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/png'));
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', options.quality));
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
