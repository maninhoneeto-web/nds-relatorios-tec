export type TabId = 'company' | 'client' | 'report';

export type WorkspaceLayout = 'split' | 'edit' | 'preview';

export type ChecklistStatus = 'aprovado' | 'atencao' | 'critico' | 'na';

export type VerdictStatus =
  | 'aprovado'
  | 'ressalvas'
  | 'substituicao'
  | 'reprovado'
  | '';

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
  recipient: string;
  address: string;
  contact: string;
  protocolNumber: string;
  issueDate: string;
}

export interface SavedClient {
  id: string;
  name: string;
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

export type EquipmentPhotoTag = 'antes' | 'depois' | 'registro';

export interface EquipmentPhoto {
  id: string;
  dataUrl: string;
  tag: EquipmentPhotoTag;
  caption: string;
  fileName: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  quantity: string;
  capacityOrRole: string;
  notes: string;
  photos?: EquipmentPhoto[];
}

export interface EvidencePhoto {
  id: string;
  dataUrl: string;
  caption: string;
  dateLocation: string;
  fileName: string;
}

export interface ReportData {
  docType: string;
  title: string;
  equipmentSectionTitle: string;
  photosSectionTitle: string;
  photoColumns: 2 | 3;
  clientSignatureLabel: string;
  checklist: ChecklistItem[];
  verdict: VerdictStatus;
  verdictSummary: string;
  sections: ReportSection[];
  equipment: EquipmentItem[];
  photos: EvidencePhoto[];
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
  id: 'intelbras-migration' | 'network-inspection' | 'commissioning' | 'blank';
  title: string;
  subtitle: string;
  docType: string;
}
