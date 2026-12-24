import { CompanyProfile, ReportData, SavedClient } from '../types';
import {
  createBlankReport,
  createDefaultChecklist,
  createSampleReport,
  DEFAULT_COMPANY_PROFILE,
} from '../data/defaults';

const KEYS = {
  company: 'nds_report_company_v1',
  clients: 'nds_report_clients_v1',
  report: 'nds_report_current_v1',
} as const;

export function loadCompanyProfile(): CompanyProfile {
  try {
    const raw = localStorage.getItem(KEYS.company);
    if (!raw) return DEFAULT_COMPANY_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CompanyProfile>;
    return { ...DEFAULT_COMPANY_PROFILE, ...parsed };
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
    return Array.isArray(parsed) ? parsed : [];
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

export function loadCurrentReport(): ReportData {
  try {
    const raw = localStorage.getItem(KEYS.report);
    if (!raw) return createSampleReport();
    const parsed = JSON.parse(raw) as Partial<ReportData>;
    const fallback = createBlankReport();
    return {
      ...fallback,
      ...parsed,
      photoColumns: parsed.photoColumns === 3 ? 3 : 2,
      verdict: parsed.verdict ?? '',
      verdictSummary: parsed.verdictSummary ?? '',
      checklist:
        Array.isArray(parsed.checklist) && parsed.checklist.length > 0
          ? parsed.checklist
          : createDefaultChecklist(),
      client: {
        ...fallback.client,
        ...(parsed.client ?? {}),
      },
      sections: Array.isArray(parsed.sections) ? parsed.sections : fallback.sections,
      equipment: Array.isArray(parsed.equipment)
        ? parsed.equipment.map((item) => ({
            ...item,
            photos: Array.isArray(item.photos) ? item.photos : [],
          }))
        : fallback.equipment,
      photos: Array.isArray(parsed.photos)
        ? parsed.photos.map((p) => ({
            ...p,
            dateLocation: p.dateLocation ?? '',
          }))
        : fallback.photos,
    };
  } catch {
    return createBlankReport();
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

/**
 * Optimizes raster evidence photos client-side so multiple field photos
 * print crisply on A4 while fitting comfortably inside localStorage.
 */
export async function optimizeImageForStorage(
  file: File,
  options: { maxWidth: number; quality: number; preserveTransparency?: boolean }
): Promise<string> {
  const isSvg = file.type === 'image/svg+xml';
  if (isSvg) {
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
