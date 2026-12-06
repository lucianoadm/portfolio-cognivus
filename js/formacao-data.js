/* ==========================================================================
   SISTEMA: Portfólio Pessoal & Mapa Interativo de Capacidades — COGNIVUS
   VERSÃO: v11.0.0 — curadoria executiva, evidências clicáveis e 6 eixos
   ARQUIVO: js/formacao-data.js
   LINGUAGEM: JavaScript (ES6+)
   AUTOR: Luciano P. de Moura
   DATA: 2026-12

   Campos por item:
     h         horas (número; 4h42min = 4.7). null quando não se aplica (marco executivo/local).
     status    concluido | andamento | pratico
     nota      texto curto exibido junto às horas (ex.: "carga total do curso")
     local     exibido no lugar das horas quando h é null
     url       link externo clicável para evidência/fonte oficial (opcional)
     urlLabel  rótulo curto do link externo (opcional)

   Para atualizar o mapa e os KPIs, edite apenas este arquivo: todos os totais
   são calculados automaticamente. Nenhum dado documental sensível é exposto.
   ========================================================================== */
window.FORMACAO_EIXOS = [
  {
    id: 1,
    codigo: '01',
    curto: 'Gestão & Operações',
    titulo: 'Gestão de negócios, operações e compliance',
    resumo: 'Maturidade executiva construída da operação industrial ao nível estratégico: administração, MBA, liderança de equipes em múltiplos turnos, qualidade ISO, PCP, suprimentos públicos e governança regulatória.',
    links: [
      { label: 'Trajetória no LinkedIn', url: 'https://www.linkedin.com/in/luciano-moura-cognivus' },
      { label: 'Governança Cognivus', url: 'https://cognivus.com.br/governanca.html' }
    ],
    itens: [
      {
        nome: 'Bacharelado em Administração de Empresas',
        inst: 'Faculdade Dehoniana',
        h: 3150,
        status: 'concluido',
        desc: 'Base sólida em governança corporativa, finanças, estratégia organizacional e engenharia de processos.',
        url: 'http://lattes.cnpq.br/9239342165420617',
        urlLabel: 'Currículo Lattes'
      },
      {
        nome: 'MBA Executivo em Gestão de Negócios e Marketing',
        inst: 'Universidade Cândido Mendes',
        h: 600,
        status: 'concluido',
        desc: 'Tomada de decisão executiva, construção de cenários estratégicos, viabilidade e inteligência mercadológica.',
        url: 'http://lattes.cnpq.br/9239342165420617',
        urlLabel: 'Currículo Lattes'
      },
      {
        nome: 'Gestão Industrial em Ambiente SMT e Liderança Operacional',
        inst: 'Indústria Eletrônica · 3 turnos · +100 colaboradores',
        h: null,
        local: 'Atuação executiva',
        status: 'pratico',
        desc: 'Coordenação integrada de processo, testes, reparo, manutenção e embalagem, com interface direta com diretoria e clientes externos.',
        url: 'https://www.linkedin.com/in/luciano-moura-cognivus',
        urlLabel: 'Ver no LinkedIn'
      },
      {
        nome: 'Qualidade Industrial, Normas ISO e Auditoria de Processos',
        inst: '4 ambientes industriais · ~4 anos de atuação',
        h: 80,
        nota: 'certificações internas',
        status: 'pratico',
        desc: 'Inspeção pré, em linha e pós-processo, embarque controlado, rastreabilidade documental, instruções de trabalho e melhoria contínua.',
        url: 'https://www.linkedin.com/in/luciano-moura-cognivus',
        urlLabel: 'Ver no LinkedIn'
      },
      {
        nome: 'Planejamento e Controle da Produção (PCP) e Suprimentos',
        inst: 'Setor Industrial e Setor Público (UGE · Polícia Civil)',
        h: null,
        local: 'Operações & Logística',
        status: 'pratico',
        desc: 'Dimensionamento de capacidade produtiva, análise de gargalos, reestruturação de almoxarifados com POPs e controle gerencial por KPIs.',
        url: 'https://www.linkedin.com/in/luciano-moura-cognivus',
        urlLabel: 'Ver no LinkedIn'
      },
      {
        nome: 'Segurança do Trabalho e Liderança de CIPA',
        inst: 'Capacitação em SST · Presidente e Vice-Presidente da CIPA',
        h: 280,
        nota: 'capacitação complementar',
        status: 'concluido',
        desc: 'Gestão de riscos ocupacionais, conformidade normativa, liderança multidisciplinar e disseminação de cultura prevencionista.',
        url: 'https://www.linkedin.com/in/luciano-moura-cognivus',
        urlLabel: 'Ver no LinkedIn'
      },
      {
        nome: 'Governança de Dados',
        inst: 'ENAP — Escola Nacional de Administração Pública',
        h: 30,
        status: 'concluido',
        desc: 'Políticas de qualidade, arquitetura institucional e ciclo de vida da informação com aproveitamento de 94,7%.',
        url: 'https://cognivus.com.br/governanca.html',
        urlLabel: 'Governança Cognivus'
      },
      {
        nome: 'Responsabilidade Jurídica nos Ambientes Digitais',
        inst: 'Gran Faculdade',
        h: 30,
        status: 'concluido',
        desc: 'Mitigação de riscos legais, responsabilidade civil e compliance no ecossistema digital.',
        url: 'https://cognivus.com.br/governanca.html',
        urlLabel: 'Governança Cognivus'
      },
      {
        nome: 'Extensão em Compliance e Proteção de Dados',
        inst: 'PUCRS / Escola de Direito',
        h: 10,
        status: 'concluido',
        desc: 'Governança corporativa, ESG, normas ISO, gestão de riscos, auditoria e tratamento de dados pessoais (LGPD).',
        url: 'https://cognivus.com.br/governanca.html',
        urlLabel: 'Governança Cognivus'
      },
      {
        nome: 'Proteção de Dados Pessoais (LGPD) — ENAP & SENAI',
        inst: 'ENAP (10h) e SENAI-SP (4h)',
        h: 14,
        status: 'concluido',
        desc: 'Marco legal brasileiro, bases de tratamento, direitos dos titulares, anonimização e responsabilização corporativa.',
        url: 'https://cognivus.com.br/governanca.html',
        urlLabel: 'Governança Cognivus'
      },
      {
        nome: 'Fundamentos de ESG',
        inst: 'FM2S',
        h: 7,
        status: 'concluido',
        desc: 'Economia circular, gestão de stakeholders, padrões internacionais e indicadores de sustentabilidade.',
        url: 'http://lattes.cnpq.br/9239342165420617',
        urlLabel: 'Currículo Lattes'
      }
    ]
  },
  {
    id: 2,
    codigo: '02',
    curto: 'Jurimetria & BI',
    titulo: 'Jurimetria, estatística e Business Intelligence',
    resumo: 'Síntese entre rigor estatístico e inteligência jurídica: modelagem de risco processual, ciência de dados aplicada, linguagem R, Power BI corporativo e IA explicável (XAI).',
    links: [
      { label: 'LexMetric (Cognivus)', url: 'https://lexmetric.cognivus.com.br/' },
      { label: 'CoreMaster (Cognivus)', url: 'https://coremaster.cognivus.com.br/' },
      { label: 'Currículo Lattes', url: 'http://lattes.cnpq.br/9239342165420617' }
    ],
    itens: [
      {
        nome: 'Pós-graduação (Especialização) em Jurimetria',
        inst: 'Faculdade Unyleya',
        h: 420,
        status: 'concluido',
        nota: 'Ciência de Dados Aplicada ao Direito',
        desc: 'Especialização concluída integrando estatística, inferência causal, modelagem de risco e análise quantitativa de decisões judiciais.',
        url: 'http://lattes.cnpq.br/9239342165420617',
        urlLabel: 'Currículo Lattes'
      },
      {
        nome: 'Introdução à Jurimetria',
        inst: 'Adequa Cursos',
        h: 80,
        status: 'concluido',
        desc: 'Análise quantitativa de risco processual, indicadores judiciais e predição estratégica.',
        url: 'https://lexmetric.cognivus.com.br/',
        urlLabel: 'Abrir LexMetric'
      },
      {
        nome: 'Microsoft Power BI para Business Intelligence e Data Science',
        inst: 'Data Science Academy',
        h: 72,
        status: 'concluido',
        desc: 'Arquitetura analítica, modelagem dimensional e dashboards executivos (aproveitamento 95%).',
        url: 'https://cognivus.com.br/aplicacoes.html',
        urlLabel: 'Aplicações Cognivus'
      },
      {
        nome: 'Trilha Excel Avançado e Modelagem Gerencial',
        inst: 'ENAP — Intro, Intermediário e Avançado (nota 100)',
        h: 85,
        status: 'concluido',
        desc: 'Modelagem matemática, automação lógica, simulação financeira e controles operacionais de alto desempenho.'
      },
      {
        nome: 'Trilha Data Science (Excel avançado e cenários)',
        inst: 'Alura',
        h: 60,
        status: 'concluido',
        desc: 'Simulação de cenários, Power Pivot, tabelas dinâmicas, lógica booleana e detecção de padrões.'
      },
      {
        nome: 'Estatística Aplicada — Conceitos, Posição e Dispersão',
        inst: 'IFRS (40h) e ENAP (20h)',
        h: 60,
        status: 'concluido',
        desc: 'Base estatística rigorosa com aproveitamento superior a 90% em todos os módulos.'
      },
      {
        nome: 'Trilha Power BI (ETL, DAX e Visualização)',
        inst: 'Alura',
        h: 32,
        status: 'concluido',
        desc: 'Pipelines ETL no Power Query, modelagem DAX e painéis decisórios ponta a ponta.'
      },
      {
        nome: 'Análise de Dados e Inteligência de Negócios',
        inst: 'Gran Faculdade',
        h: 30,
        status: 'concluido',
        desc: 'Extração de valor analítico e métricas estratégicas a partir de bases operacionais.'
      },
      {
        nome: 'Excel com Inteligência Artificial (Bootcamp)',
        inst: 'DIO / Santander',
        h: 26,
        status: 'concluido',
        desc: 'Aceleração de análises e automação de rotinas analíticas combinando planilhas e IA.'
      },
      {
        nome: 'Big Data em Apoio à Tomada de Decisão',
        inst: 'ENAP',
        h: 25,
        status: 'concluido',
        desc: 'Arquiteturas de grandes volumes de dados voltadas à decisão institucional e corporativa.'
      },
      {
        nome: 'Análise de Dados: Leitura Crítica das Informações',
        inst: 'ENAP',
        h: 23,
        status: 'concluido',
        desc: 'Avaliação crítica de evidências, vieses estatísticos e limites da inferência baseada em dados.'
      },
      {
        nome: 'Análise de Dados em Linguagem R',
        inst: 'ENAP',
        h: 20,
        status: 'concluido',
        desc: 'Programação estatística em RStudio (dplyr, ggplot2) aplicada à pesquisa jurimétrica e analítica.',
        url: 'https://cognivus.com.br/producao-cientifica.html',
        urlLabel: 'Produção Científica'
      }
    ]
  },
  {
    id: 3,
    codigo: '03',
    curto: 'IA & Cognição',
    titulo: 'Inteligência Artificial e arquitetura cognitiva',
    resumo: 'Engenharia de prompts restritiva, processamento de linguagem natural, orquestração multi-agentes e IA auditável com supervisão humana (Human-in-the-Loop).',
    links: [
      { label: 'Multi-Agents Cognivus', url: 'https://multi-agents.cognivus.com.br/' },
      { label: 'Prompt Cache Hub', url: 'https://cache-prompt.cognivus.com.br/' },
      { label: 'Credencial Anthropic', url: 'https://verify.skilljar.com/c/8gjprkrqmtxn' }
    ],
    itens: [
      {
        nome: 'Trilha Inteligência Artificial Generativa e Prompts',
        inst: 'Alura',
        h: 28,
        status: 'concluido',
        desc: 'Desenho de prompts estruturados, otimização de qualidade e aplicação produtiva de LLMs.'
      },
      {
        nome: 'Processamento de Linguagem Natural (PLN)',
        inst: 'ENAP',
        h: 25,
        status: 'concluido',
        desc: 'Tratamento computacional de textos jurídicos e corporativos não estruturados (nota 100).'
      },
      {
        nome: 'Análise de Sentimentos em Computação',
        inst: 'UFRGS — Plataforma Lúmina',
        h: 20,
        status: 'concluido',
        desc: 'Pipelines de PLN, classificação textual e técnicas aplicadas de aprendizado de máquina.'
      },
      {
        nome: 'CLAUDE 101: Fluência em IA e Framework 4D',
        inst: 'Anthropic Academy',
        h: 4,
        status: 'concluido',
        desc: 'Delegação, descrição, discernimento e diligência para uso auditável e de alta fidelidade com LLMs.',
        url: 'https://verify.skilljar.com/c/8gjprkrqmtxn',
        urlLabel: 'Verificar credencial'
      },
      {
        nome: 'CLAUDE 101: Projetos, Artefatos e Pesquisa',
        inst: 'Anthropic Academy',
        h: 4,
        status: 'concluido',
        desc: 'Organização de conhecimento, conexões de ferramentas e fluxos estruturados de análise profunda.',
        url: 'https://verify.skilljar.com/c/o5enercxudru',
        urlLabel: 'Verificar credencial'
      },
      {
        nome: 'Fluência e Fundamentos da Inteligência Artificial',
        inst: 'SENAI-SP',
        h: 8,
        status: 'concluido',
        desc: 'IA tradicional e generativa aplicada à produtividade, processos de trabalho e decisão corporativa.'
      },
      {
        nome: 'Prompting Responsável: Maximizar a IA nos Negócios',
        inst: 'Santander Academy / Microsoft Founderz',
        h: 8,
        status: 'concluido',
        desc: 'Critérios éticos, controle de risco e governança na adoção empresarial de IA generativa.'
      },
      {
        nome: 'Ética na Inteligência Artificial',
        inst: 'SENAI-SP',
        h: 4,
        status: 'concluido',
        desc: 'Pilares da IA responsável, marco legal, transparência algorítmica e mitigação de vieses.'
      },
      {
        nome: 'IA para Profissionais do Direito e Setor Público',
        inst: 'ENAP e Fundação Bradesco',
        h: 6,
        status: 'concluido',
        desc: 'Engenharia de prompt eficaz para servidores públicos e aplicação criteriosa de IA na Justiça.'
      },
      {
        nome: 'Arquitetura Multi-Agentes, JSON Auditável e Chain of Verification',
        inst: 'Ecossistema Cognivus (LexOS)',
        h: null,
        local: 'Sistemas em produção',
        status: 'pratico',
        desc: 'Orquestração de agentes especializados com esquemas JSON estritos, fallback de modelos e revisão humana obrigatória.',
        url: 'https://multi-agents.cognivus.com.br/',
        urlLabel: 'Abrir Multi-Agents'
      }
    ]
  },
  {
    id: 4,
    codigo: '04',
    curto: 'Engenharia & Cloud',
    titulo: 'Engenharia de software, nuvem e ecossistema digital',
    resumo: 'Desenvolvimento ciclo completo (interface, lógica analítica, persistência em nuvem e governança) sustentando aplicações web, dados em Python e infraestrutura proprietária.',
    links: [
      { label: 'Ecossistema Cognivus', url: 'https://cognivus.com.br/aplicacoes.html' },
      { label: 'GitHub', url: 'https://github.com/lucianoadm' }
    ],
    itens: [
      {
        nome: 'Imersão prática em engenharia de software e segurança',
        inst: 'Desenvolvimento de ecossistemas digitais',
        h: 860,
        status: 'pratico',
        desc: 'Codificação ponta a ponta em Python, HTML5, CSS3 e JavaScript com arquitetura modular e protocolos internos de governança.',
        url: 'https://cognivus.com.br/',
        urlLabel: 'Explorar Cognivus'
      },
      {
        nome: 'Arquitetura de microsserviços e APIs para IA',
        inst: 'Implementação aplicada',
        h: 180,
        status: 'pratico',
        desc: 'Integração segura de APIs generativas, cotas de uso, cache de prompts e arquitetura BYOK orientada à privacidade.',
        url: 'https://cognivus.com.br/aplicacoes.html',
        urlLabel: 'Ver aplicações'
      },
      {
        nome: 'Aplicações de dados em Python e Streamlit',
        inst: 'Ecossistema Cognivus',
        h: 160,
        status: 'pratico',
        desc: 'Painéis analíticos, ferramentas de RAG local (ChromaDB) e sistemas de apoio à decisão em produção.',
        url: 'https://github.com/lucianoadm',
        urlLabel: 'Ver GitHub'
      },
      {
        nome: 'Interfaces web estruturadas e sistemas interativos',
        inst: '88+ projetos HTML / CSS / JS',
        h: 140,
        status: 'pratico',
        desc: 'Aplicações responsivas, visualizações interativas, gráficos cognitivos e manipulação estruturada de JSON/CSV.',
        url: 'https://cognivus.com.br/aplicacoes.html',
        urlLabel: 'Ver catálogo'
      },
      {
        nome: 'Modelagem NoSQL, Autenticação e Regras de Segurança',
        inst: 'Firebase (Firestore, Auth e Hosting)',
        h: 80,
        status: 'pratico',
        desc: 'Persistência em tempo real, regras de acesso estritas e deploy sob domínio próprio protegido (INPI).',
        url: 'https://cognivus.com.br/governanca.html',
        urlLabel: 'Arquitetura LGPD'
      },
      {
        nome: 'DevOps, DNS, Versionamento e Gateways Transacionais',
        inst: 'GitHub / Firebase / Registro.br / Webhooks',
        h: 55,
        status: 'pratico',
        desc: 'Esteiras de publicação, apontamento de subdomínios, segurança transacional e integração de checkout.',
        url: 'https://github.com/lucianoadm',
        urlLabel: 'Ver GitHub'
      },
      {
        nome: 'Trilha Fundamentos de Nuvem & AWS AI Practitioner',
        inst: 'AWS Acelera Brasil',
        h: 9.93,
        status: 'concluido',
        desc: 'Arquitetura global AWS, segurança em nuvem e serviços gerenciados de inteligência artificial.'
      }
    ]
  },
  {
    id: 5,
    codigo: '05',
    curto: 'Direito & Pesquisa',
    titulo: 'Ciências jurídicas, setor público e produção científica',
    resumo: 'Formação jurídica aliada à vivência direta no contencioso público e à pesquisa científica em jurimetria, governança regulatória e inteligência artificial.',
    links: [
      { label: 'Produção Científica', url: 'https://cognivus.com.br/producao-cientifica.html' },
      { label: 'Currículo Lattes', url: 'http://lattes.cnpq.br/9239342165420617' }
    ],
    itens: [
      {
        nome: 'Bacharelado em Direito',
        inst: 'Faculdade Anhanguera de Taubaté',
        h: 3700,
        status: 'andamento',
        nota: 'carga total · não somada ao concluído',
        desc: 'Graduação em curso com foco em Direito Público, Processo Civil, Direito Digital e governança regulatória.',
        url: 'http://lattes.cnpq.br/9239342165420617',
        urlLabel: 'Currículo Lattes'
      },
      {
        nome: 'Estágio em Direito no Setor Público (Contencioso Geral)',
        inst: 'Procuradoria Geral do Estado de São Paulo (PGE-SP)',
        h: null,
        local: 'Taubaté-SP',
        status: 'andamento',
        desc: 'Assistência jurídica direta junto a procuradores do Estado em contencioso geral e núcleo da saúde (peças processuais e recursos).',
        url: 'https://www.linkedin.com/in/luciano-moura-cognivus',
        urlLabel: 'Ver no LinkedIn'
      },
      {
        nome: 'Pesquisa Científica — Jurimetria, Causalidade e Governança 4.0',
        inst: 'ExpoCompliance 2026 · RESD (Unyleya) · Academia.edu',
        h: null,
        local: 'Produção acadêmica',
        status: 'pratico',
        desc: 'Artigos e resumos científicos sobre modelos preditivos explicáveis (XAI), limites epistemológicos da IA na jurimetria e pauta ambiental.',
        url: 'https://cognivus.com.br/producao-cientifica.html',
        urlLabel: 'Ler publicações'
      },
      {
        nome: 'Extensão Universitária — Cidadania Digital Segura',
        inst: 'Faculdade Anhanguera · Projeto de Extensão',
        h: null,
        local: 'Impacto social',
        status: 'pratico',
        desc: 'Oficina educativa e aplicação web interativa dedicada à prevenção de crimes cibernéticos e direitos digitais.',
        url: 'https://cognivus.com.br/aplicacoes.html',
        urlLabel: 'Ver na Cognivus'
      }
    ]
  },
  {
    id: 6,
    codigo: '06',
    curto: 'Comunicação & Ensino',
    titulo: 'Comunicação executiva, retórica e capacitação',
    resumo: 'Tradução de modelos complexos em decisões claras para diretorias, bancas e equipes, respaldada por docência pública, oratória formal e storytelling com dados.',
    links: [
      { label: 'Escola Cognivus', url: 'https://escola.cognivus.com.br/' },
      { label: 'Axion Rhetorical', url: 'https://axionrethorical.cognivus.com.br/' },
      { label: 'A Hexalogia (Pilar)', url: 'pilar.html' }
    ],
    itens: [
      {
        nome: 'Comunicação Assertiva: Oratória, Retórica e Apresentação',
        inst: 'ENAP',
        h: 50,
        status: 'concluido',
        desc: 'Estruturação argumentativa, dicção, clareza executiva e sustentação técnica perante audiências estratégicas.',
        url: 'https://axionrethorical.cognivus.com.br/',
        urlLabel: 'Abrir Axion Rhetorical'
      },
      {
        nome: 'Storytelling com Dados para Comunicação Profissional',
        inst: 'ENAP',
        h: 25,
        status: 'concluido',
        desc: 'Conversão de análises estatísticas e indicadores gerenciais em narrativas executivas de decisão.'
      },
      {
        nome: 'Comunicação Escrita Corporativa',
        inst: 'Fundação Bradesco',
        h: 40,
        status: 'concluido',
        desc: 'Precisão textual, estruturação formal e redação clara para documentos institucionais e relatórios.'
      },
      {
        nome: 'Contador de Histórias — Estrutura Narrativa',
        inst: 'SENAC',
        h: 16,
        status: 'concluido',
        desc: 'Construção de enredos, precisão na descrição de fatos e retenção de atenção em apresentações.'
      },
      {
        nome: 'Docência em Capacitação Profissional (Projeto AMETRA)',
        inst: 'Prefeitura de Taubaté · Escolas do Trabalho',
        h: null,
        local: 'Educação pública',
        status: 'pratico',
        desc: 'Ministração de cursos práticos de informática e Pacote Office, orientação pedagógica e formação de turmas.',
        url: 'https://escola.cognivus.com.br/',
        urlLabel: 'Escola Cognivus'
      },
      {
        nome: 'Produção Autoral, Composição e Narrativa Sonora',
        inst: 'A Hexalogia & Estúdio Autoral',
        h: 35,
        status: 'pratico',
        desc: 'Síntese criativa unindo dramaturgia, direção sonora e filosofia pessoal como alicerce de clareza mental.',
        url: 'pilar.html',
        urlLabel: 'Acessar A Hexalogia'
      }
    ]
  }
];
