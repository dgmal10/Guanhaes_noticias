// URL do servidor backend (padrão de desenvolvimento)
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Tipo de usuário retornado pelo auth
export interface UserSession {
  id: number;
  nome: string;
  email: string;
  role: 'admin' | 'editor' | 'redator';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserSession;
}

// Helpers de sessão
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refresh_token');
}

export function getUserSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('user_session');
  return user ? JSON.parse(user) : null;
}

export function setSession(auth: AuthResponse | null) {
  if (typeof window === 'undefined') return;
  if (auth) {
    localStorage.setItem('access_token', auth.accessToken);
    localStorage.setItem('refresh_token', auth.refreshToken);
    localStorage.setItem('user_session', JSON.stringify(auth.user));
  } else {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_session');
  }
}

// MOCK DATA LAYER (Fallback interativo se o backend estiver offline)
let isDemoMode = true; // Ativado por padrão para facilitar testes locais sem banco de dados
if (typeof window !== 'undefined') {
  const savedDemoMode = localStorage.getItem('is_demo_mode');
  if (savedDemoMode !== null) {
    isDemoMode = savedDemoMode === 'true';
  } else {
    localStorage.setItem('is_demo_mode', 'true');
  }
}

const MOCK_CATEGORIES = [
  { id: 1, nome: 'Guanhães' },
  { id: 2, nome: 'Minas Gerais' },
  { id: 3, nome: 'Brasil' },
  { id: 4, nome: 'Mundo' },
  { id: 5, nome: 'Economia' },
  { id: 6, nome: 'Tecnologia' },
  { id: 7, nome: 'Esportes' },
  { id: 8, nome: 'Negócios' },
  { id: 9, nome: 'Saúde' }
];

const INITIAL_MOCK_NEWS = [
  {
    id: 1,
    titulo: 'Guanhães celebra aniversário com shows gratuitos e eventos na Praça da Matriz',
    subtitulo: 'Cidade se prepara para receber visitantes com atrações musicais locais, festivais de gastronomia e feira de artesanato regional.',
    conteudo: 'A cidade de Guanhães está em clima de festa para celebrar mais um ano de história. A prefeitura municipal preparou uma programação especial que se estenderá por todo o final de semana, com foco na valorização dos artistas locais e na movimentação da economia da nossa região.\n\nNa Praça da Matriz, principal ponto de encontro dos guanhaenses, foi montada uma infraestrutura com palco principal, praça de alimentação e feira especial de produtois e artesãos locais. A expectativa é que mais de dez mil pessoas circulem pelos eventos durante os três dias de programação.\n\nO prefeito destacou a importância de celebrar a data: "Guanhães tem um papel de liderança regional. Trazer essa festa é resgatar o orgulho de nossa população, além de trazer turistas que consomem nos hotéis, restaurantes e lojas locais. É uma festa que se paga com a alegria e com o retorno econômico para os nossos comerciantes".\n\nAlém dos shows de sexta e sábado à noite, o domingo contará com atividades infantis na praça a partir das 9h da manhã, incluindo rua de lazer com brinquedos infláveis gratuitos, distribuição de algodão-doce e apresentações teatrais voltadas para o público infantil.\n\nA polícia militar e a guarda municipal prepararam um esquema especial de segurança para garantir o bem-estar de todas as famílias e visitantes. O trânsito no entorno da praça principal sofrerá interdições temporárias a partir das 17h.',
    imagem_capa: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    audio_url: '',
    slug: 'guanhaes-celebra-aniversario-com-shows-gratuitos-e-eventos-na-praca-da-matriz',
    categoria_id: 1,
    categoria: { id: 1, nome: 'Guanhães' },
    publicado: true,
    autor_id: 1,
    autor: { id: 1, nome: 'Mariana Costa', email: 'mariana.costa@guanhaesnoticias.com' },
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(), // 2h atrás
    updated_at: new Date().toISOString()
  },
  {
    id: 5,
    titulo: 'Exame Nacional do Ensino Médio (ENEM) bate recorde de inscrições confirmadas nesta edição',
    subtitulo: 'Ministério da Educação confirma mais de 5 milhões de candidatos inscritos. Provas serão aplicadas em novembro em todo o território nacional.',
    conteudo: 'O Ministério da Educação (MEC) anunciou hoje que as inscrições para o Exame Nacional do Ensino Médio (ENEM) deste ano superaram as expectativas iniciais, registrando a marca histórica de 5,2 milhões de inscritos confirmados. Este é o maior número de participantes desde 2019, apontando para uma retomada do interesse dos jovens pelo ensino superior público.\n\nDe acordo com o cronograma oficial do Inep, os cartões de confirmação de inscrição, contendo os locais de prova e horários específicos, serão divulgados na segunda quinzena de outubro. As provas serão aplicadas tradicionalmente em dois domingos consecutivos, nos dias 3 e 10 de novembro.\n\nA recomendação dos especialistas em educação é que os candidatos iniciem a revisão dos conteúdos mais cobrados e elaborem redações baseadas em temas de impacto social e político recentes. O ENEM continua sendo a principal porta de entrada para universidades federais e estaduais por meio do Sisu, além de programas de bolsas como o ProUni e financiamentos como o Fies.',
    imagem_capa: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'enem-bate-recorde-de-inscricoes-confirmadas-nesta-edicao',
    categoria_id: 3,
    categoria: { id: 3, nome: 'Brasil' },
    publicado: true,
    autor_id: 3,
    autor: { id: 3, nome: 'G1 Brasil', email: 'contato@g1.com.br' },
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(), // 6h atrás
    updated_at: new Date().toISOString(),
    link_original: 'https://g1.globo.com'
  },
  {
    id: 6,
    titulo: 'Cúpula Mundial do Clima da ONU aprova acordo histórico para aceleração de energias renováveis',
    subtitulo: 'Mais de 190 países assinam compromisso de triplicar a capacidade de energia limpa global até o final desta década.',
    conteudo: 'A Cúpula das Nações Unidas sobre o Clima (COP) encerrou seus trabalhos nesta manhã com a assinatura de um acordo sem precedentes que visa acelerar de forma drástica a transição energética global. O pacto obriga os signatários a investirem pesadamente em fontes de energia renováveis como eólica, solar e hidrogênio verde, reduzindo a dependência histórica de combustíveis fósseis.\n\nO text final estabelece a meta ambiciosa de triplicar a capacidade global de energias verdes até 2030, além de dobrar a eficiência energética nos setores de transporte e construção civil. Representantes de países em desenvolvimento celebraram a inclusão de um fundo especial de financiamento, custeado por nações ricas, para viabilizar a transição em regiões menos industrializadas.\n\nCientistas e ativistas climáticos ponderam que, embora o documento seja uma vitória diplomática histórica, as metas precisam sair do papel com urgência para conter o aumento da temperatura média global abaixo del limite crítico de 1,5°C estabelecido pelo Acordo de Paris.',
    imagem_capa: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'cupula-mundial-do-clima-onu-aprova-acordo-historico-energias-renovaveis',
    categoria_id: 4,
    categoria: { id: 4, nome: 'Mundo' },
    publicado: true,
    autor_id: 4,
    autor: { id: 4, nome: 'BBC News', email: 'contato@bbc.com' },
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(), // 12h atrás
    updated_at: new Date().toISOString(),
    link_original: 'https://www.bbc.com/portuguese'
  },
  {
    id: 2,
    titulo: 'Nova fábrica de laticínios anuncia instalação e projeta 150 novos empregos diretos',
    subtitulo: 'Investimento privado promete fortalecer a bacia leiteira da região e trazer novas oportunidades para produtores rurais de Guanhães.',
    conteudo: 'A economia de Guanhães acaba de ganhar um importante reforço. Um grande grupo do setor de alimentos anunciou nesta manhã o plano de construção de uma moderna fábrica de processamento de leite e derivados no distrito industrial da cidade.\n\nCom previsão de início das obras para o próximo mês, o projeto prevê um investimento de R$ 15 milhões em infraestrutura e compra de maquinários de última geração. No pico operacional, a planta de laticínios processará mais de 80 mil litros de leite por dia, gerando 150 empregos diretos imediatos e cerca de 400 empregos indiretos na logística e transporte.\n\nPara o presidente da associação de produtores rurais local, a vinda do empreendimento é histórica: "Atualmente, muito do nosso leite precisa ser enviado para cooperativas distantes. Ter uma indústria de processamento na nossa porta reduz o frete, melhora as margens de lucro dos pequenos produtores e valoriza nossas terras rurais".\n\nA empresa informou que as contratações para a equipe de construção civil se iniciarão em duas semanas, priorizando mão de obra local. O cadastro de currículos para a área operacional da fábrica será aberto no segundo semestre por meio do Sine municipal.',
    imagem_capa: 'https://images.unsplash.com/photo-1563598108-437554b79745?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'nova-fabrica-de-laticinios-anuncia-instalacao-e-projeta-150-novos-empregos-diretos',
    categoria_id: 5,
    categoria: { id: 5, nome: 'Economia' },
    publicado: true,
    autor_id: 2,
    autor: { id: 2, nome: 'Bruno Rocha', email: 'bruno.rocha@guanhaesnoticias.com' },
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(), // 18h atrás
    updated_at: new Date().toISOString()
  },
  {
    id: 3,
    titulo: 'Inverno antecipado em Minas Gerais derruba temperaturas no leste do estado',
    subtitulo: 'Guanhães registra mínima de 13°C na madrugada; previsão indica continuidade do frio e nevoeiro intenso nas primeiras horas do dia.',
    conteudo: 'Os guanhaenses precisaram tirar os agasalhos do armário mais cedo neste ano. Uma forte massa de ar polar avançou sobre a região sudeste e provocou um declínio acentuado nas temperaturas em toda a região do leste mineiro.\n\nNa última madrugada, a estação de monitoramento local registrou a marca de 13°C nas áreas urbanas, enquanto regiões de serra e áreas rurais registraram marcas próximas a 11°C. O vento frio aumentou a sensação térmica de declínio térmico.\n\nDe acordo com os meteorologistas, este fenômeno decorre de um bloqueio atmosférico que está empurrando frentes frias do sol do continente diretamente para o interior de Minas Gerais. O tempo deve permanecer seco e ensolarado durante o dia, mas com queda rápida na temperatura assim que o sol se pôr.\n\nA secretaria de saúde alertou para cuidados adicionais com a hidratação e a vacinação contra a gripe, especialmente para crianças e idosos, público mais vulnerável a doenças respiratórias típicas do período frio.\n\nA previsão indica que o padrão de noites geladas e manhãs com nevoeiro denso na rodovia BR-120 deve se estender por toda a próxima semana. Motoristas devem redobrar a atenção com a visibilidade reduzida nas primeiras horas da manhã.',
    imagem_capa: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'inverno-antecipado-em-minas-gerais-derruba-temperaturas-no-leste-do-estado',
    categoria_id: 2,
    categoria: { id: 2, nome: 'Minas Gerais' },
    publicado: true,
    autor_id: 1,
    autor: { id: 1, nome: 'Mariana Costa', email: 'mariana.costa@guanhaesnoticias.com' },
    created_at: new Date(Date.now() - 3600000 * 28).toISOString(), // 1.1 dias atrás
    updated_at: new Date().toISOString()
  },
  {
    id: 7,
    titulo: 'Congresso aprova novo marco fiscal que visa estabilizar a dívida pública nos próximos anos',
    subtitulo: 'Texto-base prevê regras estritas para o crescimento dos gastos governamentais vinculados à arrecadação de impostos nacionais.',
    conteudo: 'Em votação histórica realizada na noite de ontem, o Congresso Nacional aprovou, por ampla maioria de votos, as novas diretrizes fiscais que passarão a nortear a economia do país a partir do próximo ciclo orçamentário. O objetivo principal do texto aprovado é controlar o crescimento da dívida pública e transmitir credibilidade para investidores nacionais e internacionais.\n\nO novo arcabouço fiscal estabelece um teto flexível para as despesas públicas, que só poderão crescer até 70% do crescimento real das receitas obtidas no ano anterior. Caso as metas fiscais de superávit primário não sejam cumpridas, são acionados gatilhos automáticos de contenção de despesas, como o congelamento de novas contratações no serviço público.\n\nO mercado financeiro reagiu positivamente à decisão, com o índice da bolsa operando em alta e o dólar registrando queda logo nas primeiras horas de pregão desta manhã. Especialistas afirmam que o marco fiscal é um passo importante, mas o sucesso dependerá da capacidade do governo de arrecadar e conter gastos extraordinários.',
    imagem_capa: 'https://images.unsplash.com/photo-1596558458768-d698e6c703eb?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'congresso-aprova-novo-marco-fiscal-visa-estabilizar-divida-publica',
    categoria_id: 3,
    categoria: { id: 3, nome: 'Brasil' },
    publicado: true,
    autor_id: 3,
    autor: { id: 3, nome: 'Estadão Conteúdo', email: 'contato@estadao.com.br' },
    created_at: new Date(Date.now() - 3600000 * 20).toISOString(), // 20h atrás
    updated_at: new Date().toISOString(),
    link_original: 'https://www.estadao.com.br'
  },
  {
    id: 8,
    titulo: 'Telescópio espacial de última geração revela imagens detalhadas de galáxias formadas nos primórdios do universo',
    subtitulo: 'Novas observações astronômicas desafiam teorias cosmológicas existentes sobre a velocidade de formação das primeiras estrelas.',
    conteudo: 'Uma equipe internacional de astrofísicos divulgou hoje um conjunto de imagens espetaculares capturadas pelo mais moderno telescópio espacial em órbita, revelando a estrutura interna de galáxias espirais que se formaram apenas 300 milhões de anos após o Big Bang. As fotos possuem uma resolução dez vezes superior a qualquer registro anterior.\n\nO que mais intrigou os cientistas foi o tamanho e a luminosidade destas galáxias primordiais. Pelas teorias físicas próximas, elas deveriam ser pequenas e caóticas, mas as imagens mostram galáxias maduras e repletas de estrelas de grande porte, sugerindo que o processo de formação estelar no início do universo ocorreu em um ritmo muito mais veloz do que o previsto.\n\n"Essas descobertas estão nos obrigando a abrir os livros de cosmologia e repensar como a matéria se organizou após a grande explosão", declarou o diretor científico do projeto. Os novos dados devem ajudar a compreender a natureza da matéria escura e a evolução do espaço-tempo.',
    imagem_capa: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'telescopio-espacial-revela-imagens-galaxias-primordios-universo',
    categoria_id: 4,
    categoria: { id: 4, nome: 'Mundo' },
    publicado: true,
    autor_id: 4,
    autor: { id: 4, nome: 'Reuters', email: 'contato@reuters.com' },
    created_at: new Date(Date.now() - 3600000 * 40).toISOString(), // 40h atrás
    updated_at: new Date().toISOString(),
    link_original: 'https://www.reuters.com'
  },
  {
    id: 4,
    titulo: 'Guanhães F.C. vence clássico regional por 2 a 1 e assume liderança isolada da liga',
    subtitulo: 'Com gol no final do segundo tempo, equipe conquista vitória importante sob o apoio fervoroso da torcida no Estádio Municipal.',
    conteudo: 'Foi com muita emoção e suor até o último minuto. O Guanhães Futebol Clube venceu seu maior rival regional na tarde deste domingo pelo placar de 2 a 1, em um Estádio Municipal completamente lotado.\n\nO time da casa começou pressionando e abriu o placar aos 14 minutos do primeiro tempo com um cabeceio certeiro do atacante camisa 9. No entanto, no início da segunda etapa, os visitantes aproveitaram uma falha na saída de bola e empataram a partida, trazendo tensão para as arquibancadas.\n\nA vitória veio nos acréscimos, aos 47 minutos, após uma cobrança de falta ensaiada que terminou com chute forte no ângulo, sem chances para o goleiro adversário. A torcida guanhaense foi ao delírio.\n\nCom este resultado, o Guanhães assume a liderança isolada do torneio regional com 18 pontos, mantendo uma sequência invicta de 6 jogos. O técnico elogiou o foco dos atletas: "Eles acreditaram até o fim. Esse clássico era fundamental para a nossa caminhada para o título".\n\nO próximo compromisso da equipe será fora de casa no próximo sábado, enfrentando o vice-líder da competição, em um confronto que promete definir o rumo dos classificados para as semifinais.',
    imagem_capa: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'guanhaes-fc-vence-classico-regional-por-2-a-1-e-assume-lideranca-isolada-da-liga',
    categoria_id: 7,
    categoria: { id: 7, nome: 'Esportes' },
    publicado: true,
    autor_id: 2,
    autor: { id: 2, nome: 'Bruno Rocha', email: 'bruno.rocha@guanhaesnoticias.com' },
    created_at: new Date(Date.now() - 3600000 * 50).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 9,
    titulo: 'Comércio de Guanhães adota novas tecnologias digitais para expandir vendas e fidelizar clientes',
    subtitulo: 'Lojistas locais investem em e-commerce, pagamentos via Pix e presença digital para impulsionar negócios no varejo regional.',
    conteudo: 'O varejo de Guanhães está passando por uma transformação digital acelerada. Incentivados pela câmara de dirigentes lojistas (CDL), comerciantes de diversos setores estão expandindo suas operações para além das vitrines físicas, investindo em plataformas de vendas online e atendimento personalizado via WhatsApp Business.\n\nA transição para o ambiente digital foi apontada por especialistas como essencial para o crescimento dos negócios a médio e longo prazo. "Os clientes buscam conveniência. O lojista que facilita o processo de compra, oferece entrega rápida em domicílio e aceita formas modernas de pagamento sai na frente na preferência do consumidor", explica o analista de negócios.\n\nPara o segundo semestre, a associação comercial prevê uma série de workshops focados em marketing digital, controle de estoque integrado e técnicas de vendas em redes sociais, abertos a todos os micro e pequenos empreendedores da região.',
    imagem_capa: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'comercio-de-guanhaes-adota-novas-tecnologias-digitais-para-impulsionar-negocios',
    categoria_id: 8,
    categoria: { id: 8, nome: 'Negócios' },
    publicado: true,
    autor_id: 2,
    autor: { id: 2, nome: 'Bruno Rocha', email: 'bruno.rocha@guanhaesnoticias.com' },
    created_at: new Date(Date.now() - 3600000 * 32).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 10,
    titulo: 'Campanha de Vacinação em Guanhães atinge meta de cobertura para grupos prioritários',
    subtitulo: 'Secretaria Municipal de Saúde celebra adesão da população e reforça importância da imunização contra Influenza e COVID-19.',
    conteudo: 'A Secretaria de Saúde de Guanhães divulgou o boletim final da última campanha de imunização, confirmando que a cidade atingiu a meta estipulada pelo Ministério da Saúde. Mais de 90% das pessoas pertencentes aos grupos de risco — incluindo idosos, gestantes, professores e profissionais de saúde — receberam a dose de reforço da vacina.\n\nO secretário de saúde agradeceu o effort das equipes de imunização, que atuaram tanto nos postos de saúde urbanos quanto em ações volantes nas comunidades rurais do município. "A vacinação é o meio mais eficaz e seguro de prevenir surtos de doenças respiratórias graves, especialmente nas épocas mais frias do ano", afirmou.\n\nPara as pessoas que ainda não se vacinaram e pertencem ou não a esses grupos, as doses excedentes continuarão disponíveis nas unidades de saúde de Guanhães enquanto durarem os estoques. Basta comparecer ao posto de saúde mais próximo portando documento de identificação e o cartão de vacina.',
    imagem_capa: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'campanha-de-vacinacao-em-guanhaes-atinge-meta-de-cobertura',
    categoria_id: 9,
    categoria: { id: 9, nome: 'Saúde' },
    publicado: true,
    autor_id: 1,
    autor: { id: 1, nome: 'Mariana Costa', email: 'mariana.costa@guanhaesnoticias.com' },
    created_at: new Date(Date.now() - 3600000 * 15).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 11,
    titulo: 'Inflação oficial do país cai em relação ao mês anterior e surpreende analistas',
    subtitulo: 'Índice de Preços ao Consumidor Amplo (IPCA) fecha com variação abaixo do esperado pelo mercado financeiro.',
    conteudo: 'O índice oficial de inflação do Brasil registrou uma desaceleração importante no último fechamento mensal divulgados pelo IBGE. A queda nos preços dos alimentos e da energia elétrica contribuiu diretamente para o resultado, que veio abaixo da projeção de consenso de mercado.\n\nEspecialistas apontam que a desaceleração abre espaço para novas discussões sobre a redução de taxas de juros básicas na próxima reunião do comitê de política monetária. O Ministério da Fazenda celebrou o resultado, classificando-o como reflexo da estabilização macroeconômica em curso.\n\nCom a inflação sob controle, economistas revisaram a previsão de crescimento do PIB para o encerramento do ano fiscal, prevendo maior dinamismo no consumo das famílias e nos investimentos privados.',
    imagem_capa: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=600&auto=format&fit=crop',
    video_url: '',
    audio_url: '',
    slug: 'inflacao-oficial-do-pais-cai-e-surpreende-analistas',
    categoria_id: 3,
    categoria: { id: 3, nome: 'Brasil' },
    publicado: true,
    autor_id: 3,
    autor: { id: 3, nome: 'O Globo', email: 'contato@oglobo.com.br' },
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    updated_at: new Date().toISOString(),
    link_original: 'https://oglobo.globo.com'
  }
];

const INITIAL_MOCK_ADS = [
  {
    id: 1,
    empresa: 'Supermercado Central de Guanhães',
    banner: '/placeholder-news.jpg',
    link: 'https://google.com',
    posicao: 'topo' as const,
    preco: 1500.00,
    views: 3500,
    clicks: 145,
    ativo: true
  },
  {
    id: 2,
    empresa: 'Sicoob Guanhães',
    banner: '/placeholder-news.jpg',
    link: 'https://google.com',
    posicao: 'lateral' as const,
    preco: 2200.00,
    views: 1800,
    clicks: 92,
    ativo: true
  }
];

// Inicia dados simulados no localStorage se não existirem ou se estiverem desatualizados
function initMockDatabase() {
  if (typeof window === 'undefined') return;
  const existingNews = localStorage.getItem('demo_news');
  // Sobrescreve se não existir, se não tiver a palavra 'Reuters' (notícia do mundo confiável) ou se o tamanho for menor que o esperado
  if (!existingNews || !existingNews.includes('Reuters') || JSON.parse(existingNews).length < INITIAL_MOCK_NEWS.length) {
    localStorage.setItem('demo_news', JSON.stringify(INITIAL_MOCK_NEWS));
  }
  if (!localStorage.getItem('demo_ads')) {
    localStorage.setItem('demo_ads', JSON.stringify(INITIAL_MOCK_ADS));
  }
  if (!localStorage.getItem('demo_users')) {
    localStorage.setItem('demo_users', JSON.stringify([
      { id: 1, nome: 'Administrador Demo', email: 'admin@guanhaes.com', role: 'admin', ativo: true }
    ]));
  }
}

// Wrapper genérico para fetch com detecção e fallback de servidor offline
async function request(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAccessToken();

  const headers = new Headers(options.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Se já detectamos que o servidor está offline ou incorreto, ignora o fetch direto
  if (isDemoMode) {
    return handleMockRequest(endpoint, options);
  }

  try {
    const response = await fetch(url, { ...options, headers });

    // Se o endpoint retornar 404, provavelmente é outro servidor rodando na porta 3000
    if (response.status === 404) {
      throw new TypeError('Endpoint not found (404) - likely wrong server on port 3000');
    }

    if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/refresh') {
      const refreshed = await tryTokenRefresh();
      if (refreshed) {
        const newToken = getAccessToken();
        headers.set('Authorization', `Bearer ${newToken}`);
        return fetch(url, { ...options, headers }).then(res => handleResponse(res));
      } else {
        setSession(null);
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin/login')) {
          window.location.href = '/admin/login?expired=true';
        }
        throw new Error('Sessão expirada. Faça login novamente.');
      }
    }

    return await handleResponse(response);
  } catch (err: any) {
    // Propaga erros de lógica de negócio conhecidos do nosso backend (ex: credenciais incorretas)
    const isOurBackendError = 
      err.message === 'Credenciais inválidas ou conta inativa.' || 
      err.message === 'Credenciais inválidas.' ||
      err.message === 'E-mail já cadastrado.' ||
      err.message === 'E-mail já em uso.' ||
      err.message === 'Acesso negado: Nível de permissão insuficiente.';

    if (!isOurBackendError) {
      console.warn('Servidor backend offline, inválido ou retornou erro inesperado. Ativando Modo de Demonstração Local.', err);
      isDemoMode = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem('is_demo_mode', 'true');
      }
      initMockDatabase();
      return handleMockRequest(endpoint, options);
    }
    
    throw err;
  }
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    // Tenta ler o JSON do erro. Se não for JSON (ex: HTML do Next/Vite), lança TypeError
    const errorData = await response.json().catch(() => null);
    if (errorData === null) {
      throw new TypeError('Response is not JSON');
    }
    const message = errorData.message || 'Erro ao processar requisição';
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }
  
  try {
    return await response.json();
  } catch (e) {
    throw new TypeError('Response is not JSON');
  }
}

async function tryTokenRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (res.ok) {
      const data: AuthResponse = await res.json();
      setSession(data);
      return true;
    }
  } catch (err) {
    console.error('Falha ao tentar renovar token:', err);
  }
  return false;
}

// LOGICA DE REQUISIÇÕES MOCK LOCAIS (localStorage persistente)
function handleMockRequest(endpoint: string, options: RequestInit = {}): any {
  initMockDatabase();

  const getNewsFromLocal = () => JSON.parse(localStorage.getItem('demo_news') || '[]');
  const saveNewsToLocal = (data: any) => localStorage.setItem('demo_news', JSON.stringify(data));
  const getAdsFromLocal = () => JSON.parse(localStorage.getItem('demo_ads') || '[]');
  const saveAdsToLocal = (data: any) => localStorage.setItem('demo_ads', JSON.stringify(data));
  const getUsersFromLocal = () => JSON.parse(localStorage.getItem('demo_users') || '[]');
  const saveUsersToLocal = (data: any) => localStorage.setItem('demo_users', JSON.stringify(data));

  // --- LOGIN ---
  if (endpoint === '/auth/login' && options.method === 'POST') {
    const body = JSON.parse(options.body as string);
    const users = getUsersFromLocal();
    const registeredUser = users.find((u: any) => u.email === body.email && u.ativo);

    if (body.email === 'admin@guanhaes.com' && body.senha === 'adminpassword123') {
      const response: AuthResponse = {
        accessToken: 'mock_access_token',
        refreshToken: 'mock_refresh_token',
        user: { id: 1, nome: 'Administrador Demo', email: 'admin@guanhaes.com', role: 'admin' }
      };
      return Promise.resolve(response);
    } else if (registeredUser) {
      const response: AuthResponse = {
        accessToken: `mock_access_token_${registeredUser.id}`,
        refreshToken: `mock_refresh_token_${registeredUser.id}`,
        user: { id: registeredUser.id, nome: registeredUser.nome, email: registeredUser.email, role: registeredUser.role }
      };
      return Promise.resolve(response);
    }
    throw new Error('E-mail ou senha incorretos no modo demo (use admin@guanhaes.com / adminpassword123 ou colaborador cadastrado).');
  }

  // --- CLIMA ---
  if (endpoint === '/weather/current') {
    return Promise.resolve({
      temp: 23,
      tempMin: 18,
      tempMax: 26,
      descricao: 'Sol entre poucas nuvens (Demo)',
      umidade: 70,
      vento: 11,
      cidade: 'Guanhães',
      icone: '02d',
      timestamp: Date.now(),
      isMock: true
    });
  }

  // --- FINANÇAS ---
  if (endpoint === '/finance/market') {
    return Promise.resolve({
      dolar: { nome: 'Dólar Comercial', valor: '5.10', variacao: '+0.15' },
      euro: { nome: 'Euro', valor: '5.52', variacao: '-0.08' },
      bitcoin: { nome: 'Bitcoin (BTC)', valor: '348.500,00', variacao: '+1.40' },
      ibovespa: { nome: 'IBOVESPA', valor: '128.120', variacao: '+0.12' },
      timestamp: Date.now(),
      isMock: true
    });
  }

  // --- CATEGORIAS ---
  if (endpoint === '/news/categories') {
    return Promise.resolve(MOCK_CATEGORIES);
  }

  // --- LISTAR NOTÍCIAS PÚBLICAS / BUSCA ---
  if (endpoint.startsWith('/news?') || (endpoint === '/news' && (options.method === 'GET' || !options.method))) {
    const urlParams = new URLSearchParams(endpoint.split('?')[1] || '');
    const busca = urlParams.get('busca')?.toLowerCase();
    const categoriaId = urlParams.get('categoriaId');
    const pagina = parseInt(urlParams.get('pagina') || '1', 10);
    const limite = parseInt(urlParams.get('limite') || '10', 10);

    let list = getNewsFromLocal().filter((n: any) => n.publicado === true || String(n.publicado) === 'true');
    
    if (busca) {
      const normalizeStr = (str: string) => 
        str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const normalizedQuery = normalizeStr(busca);
      list = list.filter((n: any) => 
        normalizeStr(n.titulo).includes(normalizedQuery) || 
        (n.subtitulo && normalizeStr(n.subtitulo).includes(normalizedQuery))
      );
    }
    if (categoriaId) {
      list = list.filter((n: any) => String(n.categoria_id) === String(categoriaId));
    }

    const total = list.length;
    const offset = (pagina - 1) * limite;
    const items = list.slice(offset, offset + limite);

    return Promise.resolve({
      items,
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite)
    });
  }

  // --- BUSCAR SLUG ---
  if (endpoint.startsWith('/news/') && (options.method === 'GET' || !options.method || options.method === 'PATCH')) {
    const slugOrId = endpoint.split('/')[2]?.split('?')[0];
    
    // Admin list
    if (slugOrId === 'admin' && endpoint.includes('list')) {
      const urlParams = new URLSearchParams(endpoint.split('?')[1] || '');
      const list = getNewsFromLocal();
      return Promise.resolve({
        items: list,
        total: list.length,
        pagina: 1,
        limite: 100,
        totalPaginas: 1
      });
    }

    // Toggle publish
    if (endpoint.includes('/publicar')) {
      const idStr = endpoint.split('/')[2]?.split('?')[0];
      const body = JSON.parse(options.body as string);
      const list = getNewsFromLocal();
      const item = list.find((n: any) => String(n.id) === String(idStr));
      if (item) {
        item.publicado = body.publicado === true || String(body.publicado) === 'true';
        saveNewsToLocal(list);
      }
      return Promise.resolve(item);
    }

    // Buscar por slug
    const list = getNewsFromLocal();
    const decodedSlugOrId = decodeURIComponent(slugOrId || '').toLowerCase();
    const item = list.find((n: any) => 
      (n.slug && n.slug.toLowerCase() === decodedSlugOrId) || 
      String(n.id).toLowerCase() === decodedSlugOrId
    );
    if (!item) throw new Error('Notícia não encontrada no demo local.');
    return Promise.resolve(item);
  }

  // --- CRIAR / EDITAR / EXCLUIR NOTÍCIA ---
  if (endpoint === '/news' && options.method === 'POST') {
    const body = JSON.parse(options.body as string);
    const list = getNewsFromLocal();
    const newId = list.length > 0 ? Math.max(...list.map((n: any) => Number(n.id) || 0)) + 1 : 1;
    const cat = MOCK_CATEGORIES.find(c => String(c.id) === String(body.categoria_id));
    const newNews = {
      id: newId,
      ...body,
      categoria_id: Number(body.categoria_id),
      publicado: body.publicado !== undefined ? (body.publicado === true || String(body.publicado) === 'true') : true,
      slug: body.titulo.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      categoria: cat,
      autor: { id: 1, nome: 'Administrador Demo', email: 'admin@guanhaes.com' },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    list.unshift(newNews);
    saveNewsToLocal(list);
    return Promise.resolve(newNews);
  }

  if (endpoint.startsWith('/news/') && options.method === 'PUT') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    const body = JSON.parse(options.body as string);
    const list = getNewsFromLocal();
    const index = list.findIndex((n: any) => String(n.id) === String(idStr));
    if (index !== -1) {
      const cat = MOCK_CATEGORIES.find(c => String(c.id) === String(body.categoria_id));
      list[index] = {
        ...list[index],
        ...body,
        categoria_id: Number(body.categoria_id),
        publicado: body.publicado !== undefined ? (body.publicado === true || String(body.publicado) === 'true') : list[index].publicado,
        slug: body.titulo.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        categoria: cat,
        updated_at: new Date().toISOString()
      };
      saveNewsToLocal(list);
      return Promise.resolve(list[index]);
    }
    throw new Error('Notícia não encontrada para atualizar.');
  }

  if (endpoint.startsWith('/news/') && options.method === 'DELETE') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    let list = getNewsFromLocal();
    list = list.filter((n: any) => String(n.id) !== String(idStr));
    saveNewsToLocal(list);
    return Promise.resolve({ success: true });
  }

  // --- UPLOAD MOCK ---
  if (endpoint === '/upload' && options.method === 'POST') {
    // Retorna a própria imagem de capa placeholder no modo demo
    return Promise.resolve({ url: '/placeholder-news.jpg' });
  }

  // --- PUBLICIDADE (ADS) ---
  if (endpoint === '/ads' && (options.method === 'GET' || !options.method)) {
    const activeAds = getAdsFromLocal().filter((a: any) => a.ativo);
    const allAds = getAdsFromLocal();
    activeAds.forEach((ad: any) => {
      const found = allAds.find((a: any) => a.id === ad.id);
      if (found) found.views = (found.views || 0) + 1;
    });
    saveAdsToLocal(allAds);
    return Promise.resolve(activeAds);
  }
  if (endpoint === '/ads/admin/list') {
    return Promise.resolve(getAdsFromLocal());
  }
  if (endpoint === '/ads' && options.method === 'POST') {
    const body = JSON.parse(options.body as string);
    const list = getAdsFromLocal();
    const newId = list.length > 0 ? Math.max(...list.map((a: any) => Number(a.id) || 0)) + 1 : 1;
    const newAd = { id: newId, ...body, preco: parseFloat(body.preco) || 0, views: 0, clicks: 0, ativo: true };
    list.push(newAd);
    saveAdsToLocal(list);
    return Promise.resolve(newAd);
  }
  if (endpoint.startsWith('/ads/') && endpoint.includes('/click') && options.method === 'PATCH') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    const allAds = getAdsFromLocal();
    const ad = allAds.find((a: any) => String(a.id) === String(idStr));
    if (ad) {
      ad.clicks = (ad.clicks || 0) + 1;
      saveAdsToLocal(allAds);
    }
    return Promise.resolve({ success: true });
  }
  if (endpoint.startsWith('/ads/') && options.method === 'PUT') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    const body = JSON.parse(options.body as string);
    const list = getAdsFromLocal();
    const index = list.findIndex((a: any) => String(a.id) === String(idStr));
    if (index !== -1) {
      list[index] = { ...list[index], ...body, preco: parseFloat(body.preco) || 0 };
      saveAdsToLocal(list);
      return Promise.resolve(list[index]);
    }
    throw new Error('Anúncio não encontrado.');
  }
  if (endpoint.startsWith('/ads/') && endpoint.includes('/toggle')) {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    const list = getAdsFromLocal();
    const ad = list.find((a: any) => String(a.id) === String(idStr));
    if (ad) {
      ad.ativo = !ad.ativo;
      saveAdsToLocal(list);
    }
    return Promise.resolve(ad);
  }
  if (endpoint.startsWith('/ads/') && options.method === 'DELETE') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    let list = getAdsFromLocal();
    list = list.filter((a: any) => String(a.id) !== String(idStr));
    saveAdsToLocal(list);
    return Promise.resolve({ success: true });
  }

  // --- USUÁRIOS ---
  if (endpoint === '/users' && (options.method === 'GET' || !options.method)) {
    return Promise.resolve(getUsersFromLocal());
  }
  if (endpoint === '/users' && options.method === 'POST') {
    const body = JSON.parse(options.body as string);
    const list = getUsersFromLocal();
    const newId = list.length > 0 ? Math.max(...list.map((u: any) => Number(u.id) || 0)) + 1 : 1;
    const newUser = { id: newId, nome: body.nome, email: body.email, role: body.role, ativo: true };
    list.push(newUser);
    saveUsersToLocal(list);
    return Promise.resolve(newUser);
  }
  if (endpoint.startsWith('/users/') && options.method === 'PUT') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    const body = JSON.parse(options.body as string);
    const list = getUsersFromLocal();
    const index = list.findIndex((u: any) => String(u.id) === String(idStr));
    if (index !== -1) {
      list[index] = { ...list[index], nome: body.nome, email: body.email, role: body.role };
      saveUsersToLocal(list);
      return Promise.resolve(list[index]);
    }
  }
  // --- ANALYTICS HITS & STATS ---
  if (endpoint === '/analytics/hit' && options.method === 'POST') {
    const today = new Date().toLocaleDateString('en-CA');
    const accesses = JSON.parse(localStorage.getItem('demo_accesses') || '{}');
    accesses[today] = (accesses[today] || 0) + 1;
    localStorage.setItem('demo_accesses', JSON.stringify(accesses));
    return Promise.resolve({ success: true });
  }
  if (endpoint === '/analytics/stats' && (options.method === 'GET' || !options.method)) {
    const accesses = JSON.parse(localStorage.getItem('demo_accesses') || '{}');
    const dailyAccessesList = Object.keys(accesses).map(date => ({
      data: date,
      acessos: accesses[date]
    })).sort((a,b) => a.data.localeCompare(b.data));

    const totalAccesses = Object.values(accesses).reduce((sum: number, val: any) => sum + val, 0) as number;
    const newsCount = getNewsFromLocal().length;
    const adsList = getAdsFromLocal();

    let totalAdInvestment = 0;
    let activeAdInvestment = 0;
    let totalAdViews = 0;
    let totalAdClicks = 0;
    let activeAdsCount = 0;

    const adPerformanceList = adsList.map((ad: any) => {
      const precoNum = Number(ad.preco) || 0;
      totalAdInvestment += precoNum;
      totalAdViews += ad.views || 0;
      totalAdClicks += ad.clicks || 0;
      if (ad.ativo) {
        activeAdInvestment += precoNum;
        activeAdsCount++;
      }
      const ctr = ad.views > 0 ? ((ad.clicks / ad.views) * 100) : 0;
      const cpc = ad.clicks > 0 ? (precoNum / ad.clicks) : 0;

      return {
        id: ad.id,
        empresa: ad.empresa,
        posicao: ad.posicao,
        ativo: ad.ativo,
        preco: precoNum,
        views: ad.views || 0,
        clicks: ad.clicks || 0,
        ctr: parseFloat(ctr.toFixed(2)),
        cpc: parseFloat(cpc.toFixed(2)),
      };
    });

    const averageCtr = totalAdViews > 0 ? ((totalAdClicks / totalAdViews) * 100) : 0;

    return Promise.resolve({
      totalAccesses: totalAccesses || 5420,
      totalNews: newsCount,
      activeAdsCount,
      totalAdInvestment: parseFloat(totalAdInvestment.toFixed(2)),
      activeAdInvestment: parseFloat(activeAdInvestment.toFixed(2)),
      totalAdViews: totalAdViews || 5300,
      totalAdClicks: totalAdClicks || 237,
      averageCtr: parseFloat((averageCtr || (237/5300)*100).toFixed(2)),
      dailyAccesses: dailyAccessesList.length > 0 ? dailyAccessesList : [
        { data: new Date(Date.now() - 3600000 * 24 * 4).toLocaleDateString('en-CA'), acessos: 120 },
        { data: new Date(Date.now() - 3600000 * 24 * 3).toLocaleDateString('en-CA'), acessos: 150 },
        { data: new Date(Date.now() - 3600000 * 24 * 2).toLocaleDateString('en-CA'), acessos: 180 },
        { data: new Date(Date.now() - 3600000 * 24 * 1).toLocaleDateString('en-CA'), acessos: 220 },
        { data: new Date().toLocaleDateString('en-CA'), acessos: 250 }
      ],
      adPerformance: adPerformanceList,
    });
  }

  if (endpoint.startsWith('/users/') && options.method === 'DELETE') {
    const idStr = endpoint.split('/')[2]?.split('?')[0];
    const list = getUsersFromLocal();
    const user = list.find((u: any) => String(u.id) === String(idStr));
    if (user) {
      user.ativo = false;
      saveUsersToLocal(list);
    }
    return Promise.resolve(user);
  }

  return Promise.resolve({});
}

// API Endpoints
export const api = {
  // Autenticação
  login: async (email: string, senhaPlana: string): Promise<AuthResponse> => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha: senhaPlana }),
    });
    setSession(data);
    return data;
  },

  logout: async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch (e) {
      // Ignora erro no logout para limpar a sessão de qualquer forma
    }
    setSession(null);
  },

  // Clima e Finanças
  getWeather: () => request('/weather/current'),
  getFinance: () => request('/finance/market'),

  // Categorias
  getCategories: () => request('/news/categories'),

  // Notícias (Públicas)
  getNews: (params: { busca?: string; categoriaId?: number; pagina?: number; limite?: number }) => {
    const query = new URLSearchParams();
    if (params.busca) query.set('busca', params.busca);
    if (params.categoriaId) query.set('categoriaId', String(params.categoriaId));
    if (params.pagina) query.set('pagina', String(params.pagina));
    if (params.limite) query.set('limite', String(params.limite));
    return request(`/news?${query.toString()}`);
  },

  getNewsBySlug: (slug: string) => request(`/news/${slug}`),

  // Banners de Publicidade (Público)
  getAds: () => request('/ads'),

  // Notícias (Admin)
  getAdminNews: (params: { busca?: string; categoriaId?: number; pagina?: number; limite?: number }) => {
    const query = new URLSearchParams();
    if (params.busca) query.set('busca', params.busca);
    if (params.categoriaId) query.set('categoriaId', String(params.categoriaId));
    if (params.pagina) query.set('pagina', String(params.pagina));
    if (params.limite) query.set('limite', String(params.limite));
    return request(`/news/admin/list?${query.toString()}`);
  },

  createNews: (data: any) => request('/news', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  updateNews: (id: number, data: any) => request(`/news/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  togglePublishNews: (id: number, publicado: boolean) => request(`/news/${id}/publicar`, {
    method: 'PATCH',
    body: JSON.stringify({ publicado }),
  }),

  deleteNews: (id: number) => request(`/news/${id}`, {
    method: 'DELETE',
  }),

  // Upload de arquivos
  uploadFile: async (file: File): Promise<{ url: string }> => {
    if (isDemoMode) {
      // No modo demo, converte o arquivo enviado para Base64 Data URL local
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({ url: reader.result as string });
        };
        reader.onerror = () => {
          reject(new Error('Falha ao processar arquivo de imagem localmente.'));
        };
        reader.readAsDataURL(file);
      });
    }
    const formData = new FormData();
    formData.append('file', file);
    return request('/upload', {
      method: 'POST',
      body: formData,
    });
  },

  // Banners de Publicidade (Admin)
  getAdminAds: () => request('/ads/admin/list'),
  
  createAd: (data: any) => request('/ads', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  updateAd: (id: number, data: any) => request(`/ads/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  toggleAd: (id: number) => request(`/ads/${id}/toggle`, {
    method: 'PATCH',
  }),

  deleteAd: (id: number) => request(`/ads/${id}`, {
    method: 'DELETE',
  }),

  // Usuários (Admin apenas)
  getUsers: () => request('/users'),
  createUser: (data: any) => request('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateUser: (id: number, data: any) => request(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deactivateUser: (id: number) => request(`/users/${id}`, {
    method: 'DELETE',
  }),

  // Analytics
  registerHit: () => request('/analytics/hit', { method: 'POST' }),
  clickAd: (id: number) => request(`/ads/${id}/click`, { method: 'PATCH' }),
  getStats: () => request('/analytics/stats'),
};
