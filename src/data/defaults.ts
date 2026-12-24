import {
  ChecklistItem,
  ColorPreset,
  CompanyProfile,
  EquipmentCatalogPreset,
  ReportData,
  ReportTemplateMeta,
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
  subtitle: 'Engenharia de CFTV IP e Redes Estruturadas',
  technicalLead: 'Benedito da Cunha Machado Neto',
  technicalRole: 'Responsável Técnico',
  phone: '',
  email: '',
  website: 'ndscftvdigital.com.br',
  serviceArea: 'Brasília – DF e Entorno',
  cnpjOrRegistry: '',
  accentColor: '#1B2A4A',
  logoDataUrl: null,
};

export const QUICK_TEXT_SNIPPETS: TextSnippet[] = [
  {
    id: 'throughput-fail',
    label: 'Falha de throughput',
    text: 'Foi identificada saturação crítica de throughput no barramento/uplink dos switches de acesso e gravação, gerando descarte de pacotes, travamento de streaming em alta definição e perda intermitente de quadros (frame drop) nas gravações contínuas.',
  },
  {
    id: 'no-intercom',
    label: 'Portas sem intercomunicação',
    text: 'Constatou-se falha de intercomunicação entre portas do mesmo segmento LAN, impedindo o tráfego estável entre as câmeras IP, o servidor de gravação e as estações de monitoramento devido à degradação de hardware e ausência de gerenciamento de camada 2.',
  },
  {
    id: 'parts-logistics',
    label: 'Inviabilidade de peças/logística',
    text: 'A manutenção corretiva dos equipamentos legados mostra-se técnica e economicamente inviável, em razão da descontinuação de peças de reposição, alto custo de logística/importação e ausência de garantia e atualização de firmware pelo fabricante.',
  },
  {
    id: 'poe-cameras-ok',
    label: 'Câmeras operacionais via PoE',
    text: 'As câmeras IP de campo permaneceram operacionais quando alimentadas individualmente via PoE dentro da faixa nominal IEEE 802.3af/at, evidenciando que a origem principal das instabilidades está concentrada na camada de comutação e gravação central.',
  },
  {
    id: 'intelbras-migration',
    label: 'Recomendação de migração Intelbras',
    text: 'Recomenda-se a migração padronizada para arquitetura Intelbras (switches Gigabit PoE gerenciáveis, NVRs/NVDs homologados com redundância de armazenamento e gestão unificada SIM Next), assegurando suporte técnico nacional, pronta disponibilidade de peças e menor custo total de propriedade (TCO).',
  },
  {
    id: 'retention-low',
    label: 'Retenção abaixo de 30 dias',
    text: 'A capacidade útil instalada de armazenamento apresenta autonomia real inferior ao requisito mínimo de 30 dias de gravação contínua, exigindo adequação dos discos rígidos para linha Surveillance 24×7 com arranjo tolerante a falhas.',
  },
  {
    id: 'vlan-segmentation',
    label: 'Segmentação por VLAN dedicada',
    text: 'É indispensável isolar o tráfego de vídeo em uma VLAN exclusiva de CFTV, com IGMP Snooping e QoS ativos, evitando contenção de banda e interferência mútua com a rede corporativa de dados e Wi-Fi.',
  },
];

export const EQUIPMENT_CATALOG: EquipmentCatalogPreset[] = [
  {
    id: 'cat-sw-24p',
    category: 'Switches PoE',
    name: 'Switch Intelbras Gigabit LAN PoE 24p',
    quantity: '01 un',
    capacityOrRole: '24 portas Gigabit PoE+ · Uplink SFP · VLAN / QoS',
    notes: 'Substituição de comutação — ativo',
  },
  {
    id: 'cat-nvr-32',
    category: 'Gravação NVR',
    name: 'NVR Intelbras 32 canais',
    quantity: '01 un',
    capacityOrRole: 'Até 32 câmeras IP · Gravação contínua H.265 · Suporte 4K',
    notes: 'Rack principal — gravação central',
  },
  {
    id: 'cat-nvr-16',
    category: 'Gravação NVR',
    name: 'NVR Intelbras 16 canais',
    quantity: '01 un',
    capacityOrRole: 'Até 16 câmeras IP · Fluxo RTSP / ONVIF · H.265+',
    notes: 'Unidade / setor secundário',
  },
  {
    id: 'cat-nvd-poe',
    category: 'Gravação / Core',
    name: 'NVD com Uplink + Switch PoE',
    quantity: '01 un',
    capacityOrRole: 'Uplink Gigabit dedicado · Alimentação PoE integrada',
    notes: 'Arquitetura compacta de borda',
  },
  {
    id: 'cat-cam-vipw',
    category: 'Câmeras IP',
    name: 'Câmera IP VIPW',
    quantity: '04 un',
    capacityOrRole: 'Resolução HD/Full HD · Protocolo ONVIF / RTSP · PoE',
    notes: 'Monitoramento perimetral / interno',
  },
  {
    id: 'cat-rack-pp',
    category: 'Infraestrutura',
    name: 'Rack / Patch Panel',
    quantity: '01 cj',
    capacityOrRole: 'Organização de cabos Cat6 · Guias horizontais e identificação',
    notes: 'Adequação física conforme TIA-568',
  },
  {
    id: 'cat-nobreak',
    category: 'Energia',
    name: 'Nobreak',
    quantity: '01 un',
    capacityOrRole: 'Proteção elétrica e autonomia para switches e NVRs',
    notes: 'Continuidade em quedas de energia',
  },
  {
    id: 'cat-hdd-surv',
    category: 'Armazenamento',
    name: 'HDD Surveillance 24×7 (8 TB)',
    quantity: '02 un',
    capacityOrRole: 'Gravação intensiva contínua · Retenção ≥ 30 dias',
    notes: 'Linha homologada para CFTV IP',
  },
  {
    id: 'cat-cat6',
    category: 'Cabeamento',
    name: 'Cabo UTP Cat6 100% Cobre',
    quantity: '01 cx',
    capacityOrRole: 'Certificação Gigabit / PoE+ · Homologação Anatel',
    notes: 'Readequação de lances reprovados',
  },
];

export const REPORT_TEMPLATES: ReportTemplateMeta[] = [
  {
    id: 'intelbras-migration',
    title: 'Diagnóstico e Substituição',
    subtitle: 'Servidores/switches legados → Arquitetura Intelbras',
    docType: 'Laudo Técnico',
  },
  {
    id: 'network-inspection',
    title: 'Vistoria Técnica de Rede',
    subtitle: 'Laudo de infraestrutura, PoE e cabeamento estruturado',
    docType: 'Laudo Técnico',
  },
  {
    id: 'commissioning',
    title: 'Entrega de Obra / Comissionamento',
    subtitle: 'Checklist de entrega e aceite final de CFTV IP',
    docType: 'Relatório de Comissionamento',
  },
  {
    id: 'blank',
    title: 'Em branco',
    subtitle: 'Estrutura limpa pronta para preenchimento manual',
    docType: 'Relatório Técnico',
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

export function createDefaultChecklist(): ChecklistItem[] {
  return [
    {
      id: 'chk-poe',
      label: 'Alimentação PoE / Tensão',
      status: 'na',
      note: '',
    },
    {
      id: 'chk-cabling',
      label: 'Cabeamento Estruturado / Certificação',
      status: 'na',
      note: '',
    },
    {
      id: 'chk-throughput',
      label: 'Throughput / Uplink Gigabit',
      status: 'na',
      note: '',
    },
    {
      id: 'chk-nvr',
      label: 'Gravação / Retenção NVR/NVD',
      status: 'na',
      note: '',
    },
    {
      id: 'chk-rtsp',
      label: 'Fluxo RTSP / ONVIF',
      status: 'na',
      note: '',
    },
    {
      id: 'chk-rack',
      label: 'Organização de Rack / Patch Panel',
      status: 'na',
      note: '',
    },
  ];
}

export function createBlankReport(): ReportData {
  return {
    docType: 'Relatório Técnico',
    title: '',
    equipmentSectionTitle: 'Dimensionamento e Especificação de Equipamentos',
    photosSectionTitle: 'Registro Fotográfico de Evidências',
    photoColumns: 2,
    clientSignatureLabel: 'Aceite do Cliente / Comissão de TI',
    checklist: createDefaultChecklist(),
    verdict: '',
    verdictSummary: '',
    client: {
      name: '',
      recipient: '',
      address: '',
      contact: '',
      protocolNumber: generateProtocolNumber(),
      issueDate: getTodayIso(),
    },
    sections: [
      {
        id: createId('sec'),
        title: 'Resumo Executivo',
        content: '',
      },
      {
        id: createId('sec'),
        title: 'Cenário Atual e Diagnóstico',
        content: '',
      },
      {
        id: createId('sec'),
        title: 'Evidências Técnicas / Testes Executados',
        content: '',
      },
      {
        id: createId('sec'),
        title: 'Justificativa Técnica',
        content: '',
      },
      {
        id: createId('sec'),
        title: 'Parecer Final e Recomendações',
        content: '',
      },
    ],
    equipment: [],
    photos: [],
  };
}

export function createReportFromTemplate(
  templateId: ReportTemplateMeta['id'],
  existingClient?: ReportData['client']
): ReportData {
  const client = existingClient?.name
    ? existingClient
    : {
        name:
          templateId === 'blank'
            ? ''
            : templateId === 'intelbras-migration'
            ? 'Unidade / Condomínio (Editar Cliente)'
            : existingClient?.name || '',
        recipient: existingClient?.recipient || 'Comissão de TI / Administração',
        address: existingClient?.address || '',
        contact: existingClient?.contact || '',
        protocolNumber: existingClient?.protocolNumber || generateProtocolNumber(),
        issueDate: existingClient?.issueDate || getTodayIso(),
      };

  if (templateId === 'blank') {
    const blank = createBlankReport();
    return { ...blank, client: existingClient || blank.client };
  }

  if (templateId === 'intelbras-migration') {
    return {
      docType: 'Laudo Técnico',
      title:
        'Diagnóstico de Servidores e Switches Legados e Proposta de Migração para Arquitetura Intelbras',
      equipmentSectionTitle: 'Arquitetura Recomendada e Equipamentos',
      photosSectionTitle: 'Registro Fotográfico de Campo e Evidências',
      photoColumns: 2,
      clientSignatureLabel: 'Aceite do Cliente / Comissão de TI',
      client,
      checklist: [
        {
          id: 'chk-poe',
          label: 'Alimentação PoE / Tensão',
          status: 'aprovado',
          note: 'Câmeras estáveis quando isoladas em PoE nominal',
        },
        {
          id: 'chk-cabling',
          label: 'Cabeamento Estruturado / Certificação',
          status: 'atencao',
          note: 'Revisar patch cords oxidados e terminações no rack',
        },
        {
          id: 'chk-throughput',
          label: 'Throughput / Uplink Gigabit',
          status: 'critico',
          note: 'Saturação de backplane e portas sem intercomunicação',
        },
        {
          id: 'chk-nvr',
          label: 'Gravação / Retenção NVR/NVD',
          status: 'critico',
          note: 'Servidor legado com perda de quadros e baixa retenção',
        },
        {
          id: 'chk-rtsp',
          label: 'Fluxo RTSP / ONVIF',
          status: 'aprovado',
          note: 'Câmeras respondem corretamente via RTSP/ONVIF',
        },
        {
          id: 'chk-rack',
          label: 'Organização de Rack / Patch Panel',
          status: 'atencao',
          note: 'Reorganizar guias e identificar pontos no patch panel',
        },
      ],
      verdict: 'substituicao',
      verdictSummary:
        'Recomenda-se a substituição planejada do núcleo legado (switches e servidor de gravação) por arquitetura Intelbras homologada, preservando as câmeras IP operacionais.',
      sections: [
        {
          id: createId('sec'),
          title: 'Resumo Executivo',
          content:
            'Este laudo apresenta o diagnóstico técnico da infraestrutura legada de servidores de gravação e switches de acesso do sistema de CFTV IP.\n\nOs testes confirmaram falhas estruturais de throughput, perda de intercomunicação entre portas LAN e inviabilidade de manutenção por ausência de peças de reposição. As câmeras IP instaladas em campo mantêm operação estável via PoE, viabilizando a migração direcionada do núcleo para arquitetura Intelbras com menor custo e rápida estabilização.',
        },
        {
          id: createId('sec'),
          title: 'Cenário Atual e Diagnóstico',
          content:
            'Durante a análise no rack principal foram verificados os seguintes pontos críticos:\n\n• Portas do switch principal operando sem intercomunicação consistente entre segmentos, derrubando a entrega de vídeo ao servidor.\n• Saturação de throughput no uplink sob tráfego simultâneo das câmeras IP.\n• Inviabilidade de reparo dos módulos legados devido à descontinuação de peças e prazos excessivos de logística.\n• Falta de organização de patch cords e ausência de alimentação estabilizada dedicada.',
        },
        {
          id: createId('sec'),
          title: 'Evidências Técnicas / Testes Executados',
          content:
            'Foram executados testes de bancada e de campo para isolar a causa raiz das falhas:\n\n• Validação individual das câmeras IP via injetor/switch PoE de teste: streaming RTSP/ONVIF contínuo e sem queda de pacotes.\n• Monitoramento de link e latência entre portas do switch legado: oscilações severas e perda de pacotes sob carga.\n• Verificação de saúde dos discos e capacidade de retenção: tempo de armazenamento abaixo do padrão exigido para auditoria.',
        },
        {
          id: createId('sec'),
          title: 'Justificativa Técnica',
          content:
            'A substituição por switches Intelbras Gigabit LAN PoE gerenciáveis e NVRs/NVDs homologados elimina o gargalo de comutação, oferece orçamento PoE estável, permite segmentação lógica por VLAN de CFTV e garante suporte técnico nacional com reposição ágil de componentes.\n\nO aproveitamento das câmeras IP compatíveis com ONVIF/RTSP preserva o investimento já realizado em campo e reduz drasticamente o prazo de parada do sistema.',
        },
        {
          id: createId('sec'),
          title: 'Parecer Final e Recomendações',
          content:
            'Diante das evidências coletadas, recomenda-se a aprovação da substituição imediata dos ativos de comutação e gravação legados pela arquitetura Intelbras especificada na tabela de equipamentos.\n\nApós a implantação, recomenda-se instituir cronograma de manutenção preventiva semestral contemplando verificação de S.M.A.R.T. dos discos, atualização de firmware, testes de autonomia do nobreak e revisão física do rack.',
        },
      ],
      equipment: [
        {
          id: createId('eq'),
          name: 'Switch Intelbras Gigabit LAN PoE 24p',
          quantity: '01 un',
          capacityOrRole: '24 portas Gigabit PoE+ · Uplink SFP · VLAN / QoS',
          notes: 'Substituição direta — rack principal',
        },
        {
          id: createId('eq'),
          name: 'NVR Intelbras 32 canais',
          quantity: '01 un',
          capacityOrRole: 'Até 32 câmeras IP · Gravação contínua H.265 · Suporte 4K',
          notes: 'Gravação central dedicada 24×7',
        },
        {
          id: createId('eq'),
          name: 'NVD com Uplink + Switch PoE',
          quantity: '01 un',
          capacityOrRole: 'Uplink Gigabit dedicado · Alimentação PoE integrada',
          notes: 'Interligação / expansão de setor',
        },
        {
          id: createId('eq'),
          name: 'HDD Surveillance 24×7 (8 TB)',
          quantity: '02 un',
          capacityOrRole: '16 TB bruto · Retenção estimada ≥ 30 dias',
          notes: 'Homologado para escrita contínua',
        },
        {
          id: createId('eq'),
          name: 'Rack / Patch Panel',
          quantity: '01 cj',
          capacityOrRole: 'Identificação de portas e organização Cat6',
          notes: 'Readequação física do rack central',
        },
        {
          id: createId('eq'),
          name: 'Nobreak',
          quantity: '01 un',
          capacityOrRole: 'Autonomia e proteção contra surtos elétricos',
          notes: 'Alimenta switches e gravadores',
        },
      ],
      photos: [],
    };
  }

  if (templateId === 'network-inspection') {
    return {
      docType: 'Laudo Técnico',
      title: 'Vistoria Técnica de Infraestrutura de Rede Estruturada e CFTV IP',
      equipmentSectionTitle: 'Materiais e Adequações Sugeridas',
      photosSectionTitle: 'Registro Fotográfico da Vistoria',
      photoColumns: 2,
      clientSignatureLabel: 'Aceite do Cliente / Comissão de TI',
      client,
      checklist: [
        {
          id: 'chk-poe',
          label: 'Alimentação PoE / Tensão',
          status: 'atencao',
          note: 'Queda de tensão nos lances mais longos (> 80 m)',
        },
        {
          id: 'chk-cabling',
          label: 'Cabeamento Estruturado / Certificação',
          status: 'critico',
          note: 'Lances externos expostos e conectores oxidados',
        },
        {
          id: 'chk-throughput',
          label: 'Throughput / Uplink Gigabit',
          status: 'atencao',
          note: 'Necessário uplink Gigabit dedicado sem compartilhamento',
        },
        {
          id: 'chk-nvr',
          label: 'Gravação / Retenção NVR/NVD',
          status: 'aprovado',
          note: 'Gravação operacional, revisar política de backup',
        },
        {
          id: 'chk-rtsp',
          label: 'Fluxo RTSP / ONVIF',
          status: 'aprovado',
          note: 'Fluxo principal e secundário configurados',
        },
        {
          id: 'chk-rack',
          label: 'Organização de Rack / Patch Panel',
          status: 'critico',
          note: 'Sem identificação de cabos e ventilação obstruída',
        },
      ],
      verdict: 'ressalvas',
      verdictSummary:
        'A rede encontra-se operacional, porém com ressalvas estruturais no cabeamento e na organização do rack que demandam correção preventiva para evitar paradas.',
      sections: [
        {
          id: createId('sec'),
          title: 'Resumo Executivo',
          content:
            'Foi realizada vistoria técnica presencial com foco nas condições físicas do cabeamento estruturado, racks de telecomunicação, qualidade do fornecimento PoE e estabilidade de tráfego IP.',
        },
        {
          id: createId('sec'),
          title: 'Cenário Atual e Diagnóstico',
          content:
            'A infraestrutura opera atualmente com limitações físicas que elevam o risco de falhas intermitentes:\n\n• Cabos UTP sem identificação nas pontas e emendas improvisadas fora de patch panel.\n• Trechos externos sem proteção contra intempéries/UV.\n• Ausência de separação física entre cabos de dados e alimentação elétrica.',
        },
        {
          id: createId('sec'),
          title: 'Evidências Técnicas / Testes Executados',
          content:
            '• Teste de continuidade e mapa de fios nos pontos críticos.\n• Medição de tensão PoE sob carga máxima (IR noturno ativado).\n• Inspeção visual dos racks, coolers, patch panels e aterramento.',
        },
        {
          id: createId('sec'),
          title: 'Parecer Final e Recomendações',
          content:
            'Recomenda-se a readequação do rack principal com patch panel identificado, substituição dos lances externos por cabo Cat6 adequado e implantação de proteção elétrica dedicada via nobreak.',
        },
      ],
      equipment: [
        {
          id: createId('eq'),
          name: 'Cabo UTP Cat6 100% Cobre',
          quantity: '02 cx',
          capacityOrRole: 'Certificação Gigabit / PoE+ · Homologação Anatel',
          notes: 'Substituição de lances reprovados',
        },
        {
          id: createId('eq'),
          name: 'Rack / Patch Panel',
          quantity: '01 cj',
          capacityOrRole: 'Identificação, guias horizontais e patch cords Cat6',
          notes: 'Reorganização do rack principal',
        },
        {
          id: createId('eq'),
          name: 'Nobreak',
          quantity: '01 un',
          capacityOrRole: 'Estabilização de tensão e autonomia elétrica',
          notes: 'Proteção de ativos críticos',
        },
      ],
      photos: [],
    };
  }

  // Commissioning template
  return {
    docType: 'Relatório de Comissionamento',
    title: 'Entrega de Obra e Comissionamento Técnico de Sistema de CFTV IP',
    equipmentSectionTitle: 'Relação de Equipamentos Entregues e Validados',
    photosSectionTitle: 'Evidências Fotográficas da Instalação Finalizada',
    photoColumns: 2,
    clientSignatureLabel: 'Aceite Definitivo da Obra / Comissão de TI',
    client,
    checklist: [
      {
        id: 'chk-poe',
        label: 'Alimentação PoE / Tensão',
        status: 'aprovado',
        note: 'Potência estabilizada em todas as portas PoE',
      },
      {
        id: 'chk-cabling',
        label: 'Cabeamento Estruturado / Certificação',
        status: 'aprovado',
        note: '100% dos pontos testados e identificados',
      },
      {
        id: 'chk-throughput',
        label: 'Throughput / Uplink Gigabit',
        status: 'aprovado',
        note: 'Operação dentro da margem nominal',
      },
      {
        id: 'chk-nvr',
        label: 'Gravação / Retenção NVR/NVD',
        status: 'aprovado',
        note: 'Retenção contínua e acesso remoto validados',
      },
      {
        id: 'chk-rtsp',
        label: 'Fluxo RTSP / ONVIF',
        status: 'aprovado',
        note: 'Streams calibrados (bitrate/FPS)',
      },
      {
        id: 'chk-rack',
        label: 'Organização de Rack / Patch Panel',
        status: 'aprovado',
        note: 'Cabo a cabo identificado e documentado',
      },
    ],
    verdict: 'aprovado',
    verdictSummary:
      'Sistema entregue em pleno funcionamento, com testes de estabilidade, gravação e organização física concluídos e prontos para operação assistida.',
    sections: [
      {
        id: createId('sec'),
        title: 'Resumo Executivo',
        content:
          'Este relatório formaliza a entrega técnica e o comissionamento do sistema de CFTV IP e infraestrutura de rede estruturada, atestando conformidade com o escopo contratado e boas práticas de engenharia.',
      },
      {
        id: createId('sec'),
        title: 'Evidências Técnicas / Testes Executados',
        content:
          '• Teste de foco, ângulo de cobertura e visão noturna (IR) de todas as câmeras IP.\n• Validação de gravação contínua e detecção inteligente nos NVRs/NVDs.\n• Verificação de acesso local/remoto e credenciais entregues ao responsável designado.\n• Teste simulado de queda de energia elétrica com manutenção via nobreak.',
      },
      {
        id: createId('sec'),
        title: 'Parecer Final e Recomendações',
        content:
          'O sistema encontra-se apto para operação imediata. Recomenda-se restringir o acesso administrativo a usuários autorizados, manter backup de configurações e realizar manutenção preventiva semestral.',
      },
    ],
    equipment: [
      {
        id: createId('eq'),
        name: 'Switch Intelbras Gigabit LAN PoE 24p',
        quantity: '01 un',
        capacityOrRole: 'Comutação Gigabit PoE+ configurada e testada',
        notes: 'Entregue e operacional',
      },
      {
        id: createId('eq'),
        name: 'NVR Intelbras 16 canais',
        quantity: '01 un',
        capacityOrRole: 'Gravação contínua e acesso via aplicativo',
        notes: 'Entregue e operacional',
      },
      {
        id: createId('eq'),
        name: 'Câmera IP VIPW',
        quantity: '08 un',
        capacityOrRole: 'Posicionamento e streaming validados',
        notes: 'Entregue e operacional',
      },
    ],
    photos: [],
  };
}

export function createSampleReport(): ReportData {
  const sample = createReportFromTemplate('intelbras-migration');
  return {
    ...sample,
    client: {
      name: 'Centro Empresarial Planalto Norte',
      recipient: 'Comissão de TI e Administração Predial',
      address: 'SHN Quadra 02, Bloco F, Salas 101 a 108 — Asa Norte, Brasília – DF',
      contact: 'Ricardo Almeida · (61) 99812-4400 · ti@planaltonorte.com.br',
      protocolNumber: `NDS-${new Date().getFullYear()}-042`,
      issueDate: getTodayIso(),
    },
  };
}
