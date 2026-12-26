import {
  BeforeAfterPair,
  ChecklistItem,
  ColorPreset,
  CompanyProfile,
  EquipmentCatalogPreset,
  ReportData,
  ReportSection,
  ReportTemplateMeta,
  SystemType,
  TextSnippet,
} from '../types';

export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'Azul Corporativo', hex: '#1B2A4A' },
  { name: 'Grafite Executivo', hex: '#27303F' },
  { name: 'Azul Marinho Técnico', hex: '#0F3D5E' },
  { name: 'Verde Institucional', hex: '#16423C' },
  { name: 'Cinza Chumbo', hex: '#334155' },
  { name: 'Bordô Sóbrio', hex: '#5C1E26' },
];

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  name: 'NDS CFTV Digital',
  subtitle: 'Engenharia de CFTV e Redes Estruturadas',
  technicalLead: 'Benedito da Cunha Machado Neto',
  technicalRole: 'Responsável Técnico',
  phone: '(61) 99830-8655',
  email: '',
  website: 'ndscftvdigital.com.br',
  serviceArea: 'Brasília – DF e Entorno',
  cnpjOrRegistry: '',
  accentColor: '#1B2A4A',
  logoDataUrl: null,
};

export const SYSTEM_META: Record<
  SystemType,
  {
    label: string;
    shortLabel: string;
    subtitle: string;
    docBadge: string;
    titlePlaceholder: string;
    sectionPlaceholders: [string, string, string];
  }
> = {
  hd: {
    label: 'Sistema HD (Analógico / DVR)',
    shortLabel: 'Sistema HD',
    subtitle: 'Laudo técnico para câmeras analógicas Multi-HD, DVR, fontes 12V e conectores BNC/baluns',
    docBadge: 'Sistema HD · Analógico / DVR',
    titlePlaceholder:
      'Ex.: Manutenção Corretiva de Câmeras Analógicas, Fonte 12V e DVR Multi-HD',
    sectionPlaceholders: [
      'Informe o motivo da visita, problema relatado pela unidade (ex.: câmera sem imagem, interferência, DVR apitando) e a causa raiz identificada em campo...',
      'Descreva os serviços executados na prática (troca de BNC/balun, medição de tensão 12V, teste de canal no DVR, limpeza de lente/IR, reorganização do rack)...',
      'Apresente o status conclusivo do sistema HD, orientações de uso/manutenção preventiva ou necessidade de orçamento para troca de peças/DVR...',
    ],
  },
  ip: {
    label: 'Sistema IP (NVR / Rede Estruturada)',
    shortLabel: 'Sistema IP',
    subtitle: 'Laudo técnico para câmeras IP, switches PoE, NVRs, fluxos RTSP/ONVIF e rede estruturada',
    docBadge: 'Sistema IP · NVR / Rede Estruturada',
    titlePlaceholder:
      'Ex.: Diagnóstico de Switch PoE, Cabeamento Estruturado e Gravação em NVR',
    sectionPlaceholders: [
      'Informe o motivo da visita, problema relatado (ex.: perda de vídeo, travamento de streaming, queda de porta PoE) e a causa raiz identificada na rede/NVR...',
      'Descreva os serviços e testes realizados (medição PoE, teste de throughput/uplink, validação RTSP/ONVIF, verificação de discos do NVR e patch panel)...',
      'Apresente o parecer conclusivo do sistema IP, recomendações de estabilidade/VLAN ou necessidade de orçamento para substituição de switch, cabos ou NVR...',
    ],
  },
};

export const QUICK_SNIPPETS_BY_SYSTEM: Record<SystemType, TextSnippet[]> = {
  hd: [
    {
      id: 'hd-power',
      label: 'Fonte 12V com queda de tensão',
      text: 'Foi identificada oscilação e queda de tensão na fonte chaveada 12V responsável pela alimentação das câmeras, provocando perda de imagem no período noturno quando o infravermelho é acionado.',
    },
    {
      id: 'hd-bnc',
      label: 'Conector BNC / Balun oxidado',
      text: 'Constatou-se mau contato e oxidação nos conectores BNC/baluns de vídeo, gerando ruído, imagem esbranquiçada e intermitência no canal do DVR.',
    },
    {
      id: 'hd-coax',
      label: 'Readequação de cabeamento coaxial/UTP',
      text: 'Realizada revisão e readequação das emendas e terminações do cabeamento coaxial/UTP, eliminando interferência eletromagnética e perda de sinal.',
    },
    {
      id: 'hd-dvr-hd',
      label: 'DVR / HD revisado',
      text: 'Os canais do DVR, o agendamento de gravação e a integridade do disco rígido foram verificados, confirmando gravação contínua e retenção compatível com a operação da loja.',
    },
    {
      id: 'hd-focus-ir',
      label: 'Foco, lente e IR validados',
      text: 'Após limpeza e ajuste de posicionamento, as câmeras apresentaram enquadramento adequado, foco nítido e acionamento regular dos LEDs infravermelhos.',
    },
    {
      id: 'hd-budget',
      label: 'Substituição de fonte/DVR indicada',
      text: 'Recomenda-se orçamento para substituição preventiva dos componentes desgastados, assegurando estabilidade elétrica e disponibilidade contínua das gravações.',
    },
  ],
  ip: [
    {
      id: 'ip-throughput',
      label: 'Falha de throughput / uplink',
      text: 'Foi identificada saturação de throughput no switch de acesso/uplink, ocasionando perda de quadros (frame drop), atraso e queda intermitente no streaming das câmeras IP.',
    },
    {
      id: 'ip-ports',
      label: 'Portas sem intercomunicação',
      text: 'Constatou-se falha de intercomunicação entre portas do switch, impedindo a comunicação estável entre as câmeras IP, o NVR e as estações de monitoramento.',
    },
    {
      id: 'ip-poe-ok',
      label: 'Câmeras operacionais via PoE',
      text: 'As câmeras IP permaneceram operacionais quando testadas em porta PoE nominal (IEEE 802.3af/at), confirmando que a causa da instabilidade concentra-se na camada de rede/comutação.',
    },
    {
      id: 'ip-rtsp',
      label: 'Fluxos RTSP / ONVIF validados',
      text: 'Os fluxos de vídeo principal e secundário foram validados via RTSP/ONVIF com bitrate e taxa de quadros otimizados para estabilidade do NVR.',
    },
    {
      id: 'ip-nvr-retention',
      label: 'Retenção / discos do NVR',
      text: 'Foram avaliados o status S.M.A.R.T. dos discos e a autonomia de retenção do NVR, recomendando-se uso exclusivo de HDDs linha Surveillance 24×7.',
    },
    {
      id: 'ip-intelbras',
      label: 'Migração para arquitetura Intelbras',
      text: 'Recomenda-se padronização para switches Gigabit PoE gerenciáveis e NVRs Intelbras homologados, garantindo suporte nacional, reposição ágil de peças e VLAN dedicada de CFTV.',
    },
  ],
};

export const EQUIPMENT_CATALOG_BY_SYSTEM: Record<SystemType, EquipmentCatalogPreset[]> = {
  hd: [
    {
      id: 'hd-cat-fonte-10a',
      category: 'Alimentação',
      name: 'Fonte Chaveada 12V 10A (Colmeia)',
      quantity: '01 un',
      capacityOrRole: 'Alimentação estabilizada para câmeras HD / Multi-HD',
      notes: 'Substituição recomendada',
    },
    {
      id: 'hd-cat-bnc',
      category: 'Conectividade',
      name: 'Conector BNC Mola + P4 Borne',
      quantity: '04 un',
      capacityOrRole: 'Terminação de vídeo e alimentação 12V sem mau contato',
      notes: 'Trocado em campo',
    },
    {
      id: 'hd-cat-balun',
      category: 'Conectividade',
      name: 'Par de Balun Passivo HD',
      quantity: '02 un',
      capacityOrRole: 'Transmissão de vídeo HD via cabo UTP com proteção',
      notes: 'Substituído',
    },
    {
      id: 'hd-cat-coax',
      category: 'Cabeamento',
      name: 'Cabo Coaxial Bipolar 4mm (80% malha)',
      quantity: '01 cx',
      capacityOrRole: 'Vídeo e alimentação integrados para câmeras analógicas',
      notes: 'Adequação de trecho',
    },
    {
      id: 'hd-cat-cam',
      category: 'Câmeras HD',
      name: 'Câmera Bullet / Dome Multi-HD 1080p',
      quantity: '01 un',
      capacityOrRole: 'Imagem Full HD com IR noturno · compatível HDCVI/TVI/AHD',
      notes: 'Recomendada para troca',
    },
    {
      id: 'hd-cat-dvr',
      category: 'Gravação DVR',
      name: 'DVR Intelbras MHDX 16 canais',
      quantity: '01 un',
      capacityOrRole: 'Gravação contínua Multi-HD · acesso remoto',
      notes: 'Orçamento / substituição',
    },
    {
      id: 'hd-cat-hdd',
      category: 'Armazenamento',
      name: 'Disco Rígido Surveillance 4 TB / 8 TB',
      quantity: '01 un',
      capacityOrRole: 'Gravação contínua 24×7 para DVR',
      notes: 'Verificar retenção',
    },
    {
      id: 'hd-cat-nobreak',
      category: 'Energia',
      name: 'Nobreak Senoidal / Interativo',
      quantity: '01 un',
      capacityOrRole: 'Autonomia elétrica para DVR e fonte 12V',
      notes: 'Proteção contra surtos',
    },
  ],
  ip: [
    {
      id: 'ip-cat-sw-24',
      category: 'Switches PoE',
      name: 'Switch Intelbras Gigabit LAN PoE 24p',
      quantity: '01 un',
      capacityOrRole: '24 portas Gigabit PoE+ · Uplink SFP · VLAN / QoS',
      notes: 'Substituição de comutação',
    },
    {
      id: 'ip-cat-nvr-32',
      category: 'Gravação NVR',
      name: 'NVR Intelbras 32 canais',
      quantity: '01 un',
      capacityOrRole: 'Gravação contínua H.265 · Suporte 4K · RTSP/ONVIF',
      notes: 'Rack principal',
    },
    {
      id: 'ip-cat-nvr-16',
      category: 'Gravação NVR',
      name: 'NVR Intelbras 16 canais',
      quantity: '01 un',
      capacityOrRole: 'Até 16 câmeras IP · H.265+ · Acesso remoto',
      notes: 'Unidade / setor secundário',
    },
    {
      id: 'ip-cat-cam',
      category: 'Câmeras IP',
      name: 'Câmera IP VIPW Full HD / 4K',
      quantity: '01 un',
      capacityOrRole: 'Alimentação PoE · Protocolo ONVIF / RTSP',
      notes: 'Substituição / expansão',
    },
    {
      id: 'ip-cat-cat6',
      category: 'Cabeamento',
      name: 'Cabo UTP Cat6 100% Cobre',
      quantity: '01 cx',
      capacityOrRole: 'Certificação Gigabit / PoE+ · Homologação Anatel',
      notes: 'Readequação de pontos',
    },
    {
      id: 'ip-cat-rack',
      category: 'Infraestrutura',
      name: 'Rack / Patch Panel 24P + Guias',
      quantity: '01 cj',
      capacityOrRole: 'Organização e identificação da rede estruturada',
      notes: 'Adequação física',
    },
    {
      id: 'ip-cat-hdd',
      category: 'Armazenamento',
      name: 'Disco Rígido Surveillance 8 TB / 16 TB',
      quantity: '02 un',
      capacityOrRole: 'Escrita intensiva 24×7 para NVR',
      notes: 'Retenção ≥ 30 dias',
    },
    {
      id: 'ip-cat-nobreak',
      category: 'Energia',
      name: 'Nobreak Senoidal (Rack)',
      quantity: '01 un',
      capacityOrRole: 'Proteção elétrica e autonomia para switch e NVR',
      notes: 'Continuidade operacional',
    },
  ],
};

export const REPORT_TEMPLATES: ReportTemplateMeta[] = [
  {
    id: 'corrective',
    title: 'Manutenção Corretiva',
    subtitle: 'Diagnóstico de falha, correção em campo e testes',
    docType: 'Laudo Técnico',
  },
  {
    id: 'preventive',
    title: 'Revisão Preventiva',
    subtitle: 'Inspeção completa, limpeza, organização e status',
    docType: 'Relatório Técnico',
  },
  {
    id: 'replacement',
    title: 'Troca / Orçamento',
    subtitle: 'Diagnóstico conclusivo indicando substituição de ativos',
    docType: 'Laudo Técnico',
  },
  {
    id: 'blank',
    title: 'Em branco',
    subtitle: 'Limpa os 3 blocos mantendo cliente e empresa',
    docType: 'Laudo Técnico',
  },
];

export function createId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateProtocolNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const seq = String(Math.floor(100 + Math.random() * 900));
  return `NDS-${year}-${seq}`;
}

export function createDefaultChecklist(systemType: SystemType): ChecklistItem[] {
  if (systemType === 'hd') {
    return [
      { id: 'hd-chk-power', label: 'Alimentação / Fonte 12V', status: 'na', note: '' },
      { id: 'hd-chk-bnc', label: 'Conectores BNC / Baluns / Bornes', status: 'na', note: '' },
      { id: 'hd-chk-cable', label: 'Cabeamento (Coaxial / UTP)', status: 'na', note: '' },
      { id: 'hd-chk-cam', label: 'Câmeras (Imagem, Foco e IR)', status: 'na', note: '' },
      { id: 'hd-chk-dvr', label: 'DVR (Canais, Gravação, HD e Retenção)', status: 'na', note: '' },
      { id: 'hd-chk-rack', label: 'Rack / Organização / Nobreak', status: 'na', note: '' },
    ];
  }

  return [
    { id: 'ip-chk-poe', label: 'Alimentação PoE / Tensão', status: 'na', note: '' },
    { id: 'ip-chk-cable', label: 'Cabeamento Estruturado / Certificação', status: 'na', note: '' },
    { id: 'ip-chk-switch', label: 'Throughput / Switch / Uplink', status: 'na', note: '' },
    { id: 'ip-chk-rtsp', label: 'Fluxo RTSP / ONVIF', status: 'na', note: '' },
    { id: 'ip-chk-nvr', label: 'Gravação / Retenção NVR / Discos', status: 'na', note: '' },
    { id: 'ip-chk-rack', label: 'Rack / Patch Panel / Nobreak', status: 'na', note: '' },
  ];
}

export function createDefaultSections(contents: [string, string, string] = ['', '', '']): ReportSection[] {
  return [
    {
      id: 'sec-diagnosis',
      title: 'Diagnóstico e Cenário Encontrado',
      content: contents[0],
    },
    {
      id: 'sec-execution',
      title: 'Execução Técnica e Testes Realizados',
      content: contents[1],
    },
    {
      id: 'sec-conclusion',
      title: 'Consideração Final e Recomendações',
      content: contents[2],
    },
  ];
}

export function createEmptyBeforeAfterPair(title = 'Comparativo de Atendimento'): BeforeAfterPair {
  return {
    id: createId('ba'),
    title,
    beforeDataUrl: null,
    beforeCaption: '',
    afterDataUrl: null,
    afterCaption: '',
  };
}

export function createBlankReport(systemType: SystemType = 'ip'): ReportData {
  return {
    systemType,
    docType: 'Laudo Técnico',
    title: '',
    sections: createDefaultSections(),
    videosSentSeparately: false,
    checklistBySystem: {
      hd: createDefaultChecklist('hd'),
      ip: createDefaultChecklist('ip'),
    },
    showEquipmentTable: false,
    equipmentSectionTitle: 'Peças / Equipamentos Substituídos ou Recomendados',
    equipment: [],
    beforeAfterPairs: [createEmptyBeforeAfterPair()],
    photosSectionTitle: 'Registro Fotográfico Adicional',
    photoColumns: 2,
    photos: [],
    verdict: '',
    verdictSummary: '',
    client: {
      name: '',
      storeUnit: '',
      recipient: '',
      address: '',
      contact: '',
      protocolNumber: generateProtocolNumber(),
      serviceOrderNumber: '',
      issueDate: getTodayIso(),
      signerName: '',
      signerRole: '',
    },
  };
}

export function createReportFromTemplate(
  templateId: ReportTemplateMeta['id'],
  systemType: SystemType,
  existingClient?: ReportData['client'],
  existingChecklistBySystem?: Record<SystemType, ChecklistItem[]>
): ReportData {
  const client = existingClient ?? createBlankReport(systemType).client;
  const baseChecklistBySystem: Record<SystemType, ChecklistItem[]> = {
    hd: existingChecklistBySystem?.hd ?? createDefaultChecklist('hd'),
    ip: existingChecklistBySystem?.ip ?? createDefaultChecklist('ip'),
  };

  if (templateId === 'blank') {
    const blank = createBlankReport(systemType);
    return {
      ...blank,
      client,
      checklistBySystem: {
        ...baseChecklistBySystem,
        [systemType]: createDefaultChecklist(systemType),
      },
    };
  }

  if (systemType === 'hd') {
    if (templateId === 'corrective') {
      return {
        systemType: 'hd',
        docType: 'Laudo Técnico',
        title: 'Manutenção Corretiva em Sistema de CFTV HD (Analógico / DVR)',
        sections: createDefaultSections([
          'Atendimento realizado após relato de falha/intermitência de imagem em canais do sistema analógico HD. Na inspeção local, foram identificados conectores BNC/baluns oxidados e queda de tensão na saída da fonte 12V responsável pelas câmeras afetadas.',
          'Substituídos os conectores BNC e bornes P4 comprometidos, realizada medição de tensão 12V sob carga, conferidos os trechos de cabeamento coaxial/UTP e validados o foco, visão noturna (IR) e gravação contínua no DVR.',
          'O sistema HD foi restabelecido com estabilidade de imagem e gravação normalizada. Recomenda-se manutenção preventiva semestral para limpeza de lentes, revisão de conectores expostos e acompanhamento da saúde do disco rígido do DVR.',
        ]),
        videosSentSeparately: false,
        checklistBySystem: {
          ...baseChecklistBySystem,
          hd: [
            { id: 'hd-chk-power', label: 'Alimentação / Fonte 12V', status: 'corrigido', note: 'Tensão 12V estabilizada sob carga' },
            { id: 'hd-chk-bnc', label: 'Conectores BNC / Baluns / Bornes', status: 'corrigido', note: 'Terminações oxidadas substituídas' },
            { id: 'hd-chk-cable', label: 'Cabeamento (Coaxial / UTP)', status: 'aprovado', note: 'Sem interferências após revisão' },
            { id: 'hd-chk-cam', label: 'Câmeras (Imagem, Foco e IR)', status: 'aprovado', note: 'Imagem nítida e IR testado' },
            { id: 'hd-chk-dvr', label: 'DVR (Canais, Gravação, HD e Retenção)', status: 'aprovado', note: 'Canais gravando normalmente' },
            { id: 'hd-chk-rack', label: 'Rack / Organização / Nobreak', status: 'aprovado', note: 'Energia e rack conferidos' },
          ],
        },
        showEquipmentTable: true,
        equipmentSectionTitle: 'Peças / Equipamentos Substituídos ou Recomendados',
        equipment: [
          {
            id: createId('eq'),
            name: 'Conector BNC Mola + P4 Borne',
            quantity: '04 un',
            capacityOrRole: 'Restabelecimento de sinal de vídeo e alimentação 12V',
            notes: 'Substituído em campo',
          },
        ],
        beforeAfterPairs: [createEmptyBeforeAfterPair('Organização e Conexão HD')],
        photosSectionTitle: 'Registro Fotográfico Adicional',
        photoColumns: 2,
        photos: [],
        verdict: 'resolvido',
        verdictSummary:
          'Atendimento concluído com todos os canais HD restabelecidos, imagem validada e gravação ativa no DVR.',
        client,
      };
    }

    if (templateId === 'preventive') {
      return {
        systemType: 'hd',
        docType: 'Relatório Técnico',
        title: 'Manutenção Preventiva e Inspeção de Sistema CFTV HD / DVR',
        sections: createDefaultSections([
          'Visita preventiva programada para avaliação geral das câmeras analógicas Multi-HD, cabeamento coaxial/UTP, alimentação 12V, integridade do DVR e organização do rack.',
          'Efetuada limpeza das lentes das câmeras, conferência de aperto nos conectores BNC e bornes, medição de fonte 12V, checagem de retenção do HD do DVR e revisão do nobreak.',
          'Sistema operando normalmente dentro dos parâmetros técnicos. Seguir cronograma preventivo semestral para preservar a vida útil dos equipamentos.',
        ]),
        videosSentSeparately: false,
        checklistBySystem: {
          ...baseChecklistBySystem,
          hd: [
            { id: 'hd-chk-power', label: 'Alimentação / Fonte 12V', status: 'aprovado', note: 'Dentro da faixa nominal' },
            { id: 'hd-chk-bnc', label: 'Conectores BNC / Baluns / Bornes', status: 'aprovado', note: 'Firmes e sem oxidação' },
            { id: 'hd-chk-cable', label: 'Cabeamento (Coaxial / UTP)', status: 'aprovado', note: 'Sem rupturas visíveis' },
            { id: 'hd-chk-cam', label: 'Câmeras (Imagem, Foco e IR)', status: 'corrigido', note: 'Lentes limpas e foco ajustado' },
            { id: 'hd-chk-dvr', label: 'DVR (Canais, Gravação, HD e Retenção)', status: 'aprovado', note: 'Gravação e reprodução OK' },
            { id: 'hd-chk-rack', label: 'Rack / Organização / Nobreak', status: 'aprovado', note: 'Organizado e ventilado' },
          ],
        },
        showEquipmentTable: false,
        equipmentSectionTitle: 'Peças / Equipamentos Substituídos ou Recomendados',
        equipment: [],
        beforeAfterPairs: [createEmptyBeforeAfterPair('Revisão de Câmeras / Rack')],
        photosSectionTitle: 'Registro Fotográfico Adicional',
        photoColumns: 2,
        photos: [],
        verdict: 'resolvido',
        verdictSummary: 'Revisão preventiva finalizada com sistema HD em plena operação.',
        client,
      };
    }

    return {
      systemType: 'hd',
      docType: 'Laudo Técnico',
      title: 'Avaliação Técnica e Recomendação de Substituição — Sistema HD / DVR',
      sections: createDefaultSections([
        'Atendimento realizado para investigar falhas recorrentes no sistema de CFTV HD. Identificada degradação na fonte 12V e desgaste físico no DVR/disco rígido, comprometendo a confiabilidade das gravações.',
        'Realizados testes isolados de alimentação, canais de vídeo no DVR e conferência de conectores BNC/baluns para descartar rompimento do cabeamento existente.',
        'Recomenda-se a aprovação de orçamento para substituição dos itens listados abaixo, garantindo retomada da estabilidade e autonomia adequada de gravação.',
      ]),
      videosSentSeparately: false,
      checklistBySystem: {
        ...baseChecklistBySystem,
        hd: [
          { id: 'hd-chk-power', label: 'Alimentação / Fonte 12V', status: 'reprovado', note: 'Oscilação sob carga noturna' },
          { id: 'hd-chk-bnc', label: 'Conectores BNC / Baluns / Bornes', status: 'atencao', note: 'Preventiva indicada na troca' },
          { id: 'hd-chk-cable', label: 'Cabeamento (Coaxial / UTP)', status: 'aprovado', note: 'Infraestrutura aproveitável' },
          { id: 'hd-chk-cam', label: 'Câmeras (Imagem, Foco e IR)', status: 'aprovado', note: 'Operacionais em teste isolado' },
          { id: 'hd-chk-dvr', label: 'DVR (Canais, Gravação, HD e Retenção)', status: 'reprovado', note: 'Falha de retenção/disco' },
          { id: 'hd-chk-rack', label: 'Rack / Organização / Nobreak', status: 'atencao', note: 'Reorganizar na intervenção' },
        ],
      },
      showEquipmentTable: true,
      equipmentSectionTitle: 'Peças / Equipamentos Recomendados para Orçamento',
      equipment: [
        {
          id: createId('eq'),
          name: 'Fonte Chaveada 12V 10A (Colmeia)',
          quantity: '01 un',
          capacityOrRole: 'Alimentação estabilizada para câmeras HD',
          notes: 'Orçamento solicitado',
        },
        {
          id: createId('eq'),
          name: 'DVR Intelbras MHDX 16 canais',
          quantity: '01 un',
          capacityOrRole: 'Gravação contínua Multi-HD',
          notes: 'Substituição recomendada',
        },
        {
          id: createId('eq'),
          name: 'Disco Rígido Surveillance 4 TB / 8 TB',
          quantity: '01 un',
          capacityOrRole: 'Armazenamento 24×7 para DVR',
          notes: 'Inclusão recomendada',
        },
      ],
      beforeAfterPairs: [createEmptyBeforeAfterPair('Registro da Condição Atual')],
      photosSectionTitle: 'Registro Fotográfico Adicional',
      photoColumns: 2,
      photos: [],
      verdict: 'pendente',
      verdictSummary:
        'Aguardando aprovação de orçamento para substituição da fonte 12V e atualização do DVR/disco rígido.',
      client,
    };
  }

  // System Type: IP
  if (templateId === 'corrective') {
    return {
      systemType: 'ip',
      docType: 'Laudo Técnico',
      title: 'Manutenção Corretiva em Sistema CFTV IP (NVR / Rede Estruturada)',
      sections: createDefaultSections([
        'Atendimento solicitado por indisponibilidade intermitente de câmeras IP no NVR. Durante a inspeção, verificou-se instabilidade em porta PoE do switch e falha de conectorização em trecho do cabeamento estruturado.',
        'Executada reterminação de conectores RJ45 Cat6, validação de alimentação PoE sob carga, checagem de throughput/uplink do switch e confirmação dos fluxos RTSP/ONVIF e gravação no NVR.',
        'Sistema IP restabelecido e monitorado sem perda de quadros. Recomenda-se acompanhamento preventivo de saúde dos discos do NVR e manutenção semestral do rack.',
      ]),
      videosSentSeparately: false,
      checklistBySystem: {
        ...baseChecklistBySystem,
        ip: [
          { id: 'ip-chk-poe', label: 'Alimentação PoE / Tensão', status: 'corrigido', note: 'Potência PoE normalizada' },
          { id: 'ip-chk-cable', label: 'Cabeamento Estruturado / Certificação', status: 'corrigido', note: 'Reterminação RJ45 executada' },
          { id: 'ip-chk-switch', label: 'Throughput / Switch / Uplink', status: 'aprovado', note: 'Tráfego estável sem perdas' },
          { id: 'ip-chk-rtsp', label: 'Fluxo RTSP / ONVIF', status: 'aprovado', note: 'Streams principal/secundário OK' },
          { id: 'ip-chk-nvr', label: 'Gravação / Retenção NVR / Discos', status: 'aprovado', note: 'Gravação contínua validada' },
          { id: 'ip-chk-rack', label: 'Rack / Patch Panel / Nobreak', status: 'aprovado', note: 'Rack e energia OK' },
        ],
      },
      showEquipmentTable: false,
      equipmentSectionTitle: 'Peças / Equipamentos Substituídos ou Recomendados',
      equipment: [],
      beforeAfterPairs: [createEmptyBeforeAfterPair('Intervenção no Rack / Rede IP')],
      photosSectionTitle: 'Registro Fotográfico Adicional',
      photoColumns: 2,
      photos: [],
      verdict: 'resolvido',
      verdictSummary:
        'Câmeras IP restabelecidas com alimentação PoE estável, fluxos RTSP validados e gravação ativa no NVR.',
      client,
    };
  }

  if (templateId === 'preventive') {
    return {
      systemType: 'ip',
      docType: 'Relatório Técnico',
      title: 'Manutenção Preventiva — Sistema CFTV IP e Rede Estruturada',
      sections: createDefaultSections([
        'Inspeção preventiva realizada no rack de telecomunicações, switches PoE, patch panels, enlaces estruturados Cat6 e gravador NVR.',
        'Foram conferidos consumo PoE por porta, status de link Gigabit/uplink, fluxos RTSP/ONVIF, saúde dos discos do NVR (S.M.A.R.T.) e limpeza/organização física dos patch cords.',
        'Infraestrutura IP aprovada e operando dentro das especificações. Manter rotina semestral de revisão preventiva.',
      ]),
      videosSentSeparately: false,
      checklistBySystem: {
        ...baseChecklistBySystem,
        ip: [
          { id: 'ip-chk-poe', label: 'Alimentação PoE / Tensão', status: 'aprovado', note: 'Orçamento PoE com folga' },
          { id: 'ip-chk-cable', label: 'Cabeamento Estruturado / Certificação', status: 'aprovado', note: 'Patch cords íntegros' },
          { id: 'ip-chk-switch', label: 'Throughput / Switch / Uplink', status: 'aprovado', note: 'Uplink Gigabit estável' },
          { id: 'ip-chk-rtsp', label: 'Fluxo RTSP / ONVIF', status: 'aprovado', note: 'Bitrate e FPS calibrados' },
          { id: 'ip-chk-nvr', label: 'Gravação / Retenção NVR / Discos', status: 'aprovado', note: 'Discos saudáveis' },
          { id: 'ip-chk-rack', label: 'Rack / Patch Panel / Nobreak', status: 'corrigido', note: 'Limpeza e amarração feitas' },
        ],
      },
      showEquipmentTable: false,
      equipmentSectionTitle: 'Peças / Equipamentos Substituídos ou Recomendados',
      equipment: [],
      beforeAfterPairs: [createEmptyBeforeAfterPair('Organização do Rack / Patch Panel')],
      photosSectionTitle: 'Registro Fotográfico Adicional',
      photoColumns: 2,
      photos: [],
      verdict: 'resolvido',
      verdictSummary: 'Revisão preventiva IP concluída com plena estabilidade de rede e NVR.',
      client,
    };
  }

  return {
    systemType: 'ip',
    docType: 'Laudo Técnico',
    title: 'Diagnóstico de Switch PoE / NVR e Proposta de Substituição Intelbras',
    sections: createDefaultSections([
      'Atendimento técnico realizado para diagnóstico de travamentos e perda de comunicação em câmeras IP. Foram identificadas falhas de throughput, portas sem intercomunicação no switch legado e retenção insuficiente no gravador.',
      'As câmeras IP de campo foram testadas individualmente via PoE nominal e responderam normalmente em RTSP/ONVIF, comprovando que a origem do problema concentra-se na camada de comutação e gravação central.',
      'Recomenda-se orçamento para substituição planejada do núcleo legado por switch Intelbras Gigabit PoE gerenciável e NVR homologado, preservando as câmeras IP já instaladas.',
    ]),
    videosSentSeparately: false,
    checklistBySystem: {
      ...baseChecklistBySystem,
      ip: [
        { id: 'ip-chk-poe', label: 'Alimentação PoE / Tensão', status: 'aprovado', note: 'Câmeras OK em PoE nominal' },
        { id: 'ip-chk-cable', label: 'Cabeamento Estruturado / Certificação', status: 'atencao', note: 'Identificar pontos no patch panel' },
        { id: 'ip-chk-switch', label: 'Throughput / Switch / Uplink', status: 'reprovado', note: 'Portas sem intercomunicação' },
        { id: 'ip-chk-rtsp', label: 'Fluxo RTSP / ONVIF', status: 'aprovado', note: 'Câmeras respondem em teste isolado' },
        { id: 'ip-chk-nvr', label: 'Gravação / Retenção NVR / Discos', status: 'reprovado', note: 'Retenção abaixo do exigido' },
        { id: 'ip-chk-rack', label: 'Rack / Patch Panel / Nobreak', status: 'atencao', note: 'Readequar na migração' },
      ],
    },
    showEquipmentTable: true,
    equipmentSectionTitle: 'Equipamentos Recomendados para Orçamento',
    equipment: [
      {
        id: createId('eq'),
        name: 'Switch Intelbras Gigabit LAN PoE 24p',
        quantity: '01 un',
        capacityOrRole: '24 portas Gigabit PoE+ · Uplink SFP · VLAN / QoS',
        notes: 'Substituição de comutação',
      },
      {
        id: createId('eq'),
        name: 'NVR Intelbras 32 canais',
        quantity: '01 un',
        capacityOrRole: 'Gravação contínua H.265 · Suporte 4K',
        notes: 'Gravação central',
      },
      {
        id: createId('eq'),
        name: 'Disco Rígido Surveillance 8 TB / 16 TB',
        quantity: '02 un',
        capacityOrRole: 'Armazenamento contínuo 24×7',
        notes: 'Retenção ≥ 30 dias',
      },
    ],
    beforeAfterPairs: [createEmptyBeforeAfterPair('Rack / Switch Principal')],
    photosSectionTitle: 'Registro Fotográfico Adicional',
    photoColumns: 2,
    photos: [],
    verdict: 'pendente',
    verdictSummary:
      'Aguardando aprovação de orçamento para substituição do switch PoE e NVR pela arquitetura Intelbras.',
    client,
  };
}

export function createSampleReport(systemType: SystemType = 'ip'): ReportData {
  const sample = createReportFromTemplate('replacement', systemType);
  return {
    ...sample,
    client: {
      name: 'Centro Empresarial Planalto Norte',
      storeUnit: systemType === 'hd' ? 'Loja 02 — Subsolo' : 'Bloco F — Sala TI',
      recipient: 'Comissão de TI e Gerência',
      address: 'SHN Quadra 02, Bloco F — Asa Norte, Brasília – DF',
      contact: 'Ricardo Almeida · (61) 99812-4400',
      protocolNumber: `NDS-${new Date().getFullYear()}-042`,
      serviceOrderNumber: 'OS-14820',
      issueDate: getTodayIso(),
      signerName: '',
      signerRole: '',
    },
  };
}
