export type TabId = 'company' | 'client' | 'report';

export type WorkspaceLayout = 'split' | 'edit' | 'preview';

export type SystemType = 'hd' | 'ip';

export type ChecklistStatus =
  | 'aprovado'
  | 'corrigido'
  | 'atencao'
  | 'reprovado'
  | 'na';

export type VerdictStatus = 'resolvido' | 'ressalvas' | 'pendente' | '';

export interface ChecklistItem {
  id: string;
  label: string;
  status: ChecklistStatus;
  note: string;
}

export interface CompanyProfile {
  name: string;
  subtitle: string;
  technicalLead: string;
  technicalRole: string;
  phone: string;
  email: string;
  website: string;
  serviceArea: string;
  cnpjOrRegistry: string;
  accentColor: string;
  logoDataUrl: string | null;
}

export interface ClientInfo {
  name: string;
  storeUnit: string;
  recipient: string;
  address: string;
  contact: string;
  protocolNumber: string;
  serviceOrderNumber: string;
  issueDate: string;
  signerName: string;
  signerRole: string;
}

export interface SavedClient {
  id: string;
  name: string;
  storeUnit: string;
  recipient: string;
  address: string;
  contact: string;
  savedAt: string;
}

export interface ReportSection {
  id: string;
  title: string;
  content: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  quantity: string;
  capacityOrRole: string;
  notes: string;
}

export interface BeforeAfterPair {
  id: string;
  title: string;
  beforeDataUrl: string | null;
  beforeCaption: string;
  afterDataUrl: string | null;
  afterCaption: string;
}

export interface EvidencePhoto {
  id: string;
  dataUrl: string;
  caption: string;
  dateLocation: string;
}

export interface ReportData {
  systemType: SystemType;
  docType: string;
  title: string;
  sections: ReportSection[];
  videosSentSeparately: boolean;
  checklistBySystem: Record<SystemType, ChecklistItem[]>;
  showEquipmentTable: boolean;
  equipmentSectionTitle: string;
  equipment: EquipmentItem[];
  beforeAfterPairs: BeforeAfterPair[];
  photosSectionTitle: string;
  photoColumns: 2 | 3;
  photos: EvidencePhoto[];
  verdict: VerdictStatus;
  verdictSummary: string;
  client: ClientInfo;
}

export interface ColorPreset {
  name: string;
  hex: string;
}

export interface TextSnippet {
  id: string;
  label: string;
  text: string;
}

export interface EquipmentCatalogPreset {
  id: string;
  category: string;
  name: string;
  quantity: string;
  capacityOrRole: string;
  notes: string;
}

export interface ReportTemplateMeta {
  id: 'corrective' | 'preventive' | 'replacement' | 'blank';
  title: string;
  subtitle: string;
  docType: string;
}
