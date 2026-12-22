'use strict';
const cases = {
  clash: {
    kicker: 'PROJETO PÚBLICO · STREAMING DE DADOS',
    title: 'Clash Royale ao vivo: streaming com Kafka',
    intro: 'Pipeline de streaming com a API oficial do Clash Royale. Acompanha os 200 melhores jogadores do Path of Legends, publica cada partida nova como evento no Kafka e mostra num dashboard quais cartas e decks estão sendo mais usados, quais vencem mais e quem sobe no ranking.',
    metrics: [['1.449', 'partidas em 24 h'], ['304', 'decks diferentes no período'], ['9', 'testes no GitHub Actions']],
    sections: [
      ['O problema', 'A API não tem endpoint de partidas ao vivo: cada jogador tem só as últimas 25 partidas, e a mesma partida aparece no histórico dos dois jogadores. Para medir uso e vitória sem contar nada duas vezes, era preciso coletar em rodadas, identificar cada partida e garantir que a carga nunca duplique.'],
      ['Como funciona', 'Um produtor em Python lê o ranking a cada 10 minutos e o histórico de cada jogador em rodadas contínuas, respeitando o limite de requisições da API. As partidas novas viram eventos JSON nos tópicos do Kafka. Um consumidor grava em lotes no PostgreSQL, onde funções SQL calculam as métricas por janela de tempo. O dashboard em Streamlit atualiza a cada 30 segundos. Tudo sobe com Docker Compose.'],
      ['Decisões de engenharia', ['O id da partida é um hash do horário com as duas tags ordenadas, então os dois lados geram o mesmo id e a partida conta uma vez.', 'O id do deck é um hash das 8 cartas ordenadas, então o mesmo deck em outra ordem conta como um só.', 'O consumidor só confirma a leitura no Kafka depois de gravar no banco, e a carga com ON CONFLICT DO NOTHING pode ser repetida sem duplicar.', 'Taxa de vitória só para decks com um mínimo de partidas, para um deck com 2 jogos não aparecer com 100%.', 'Limpeza automática das partidas antigas, para caber no plano grátis do banco.']],
      ['O que os dados mostraram', 'O deck mais usado no período, com 181 partidas, foi o que menos venceu: 44,8%. Decks bem menos populares passaram de 59% de vitória.'],
      ['Limitações', 'A chave da API só funciona a partir de um IP cadastrado, então a coleta roda numa máquina local. Os próximos passos são um tópico para mensagens com erro e a execução numa VM com IP fixo.']
    ],
    path: 'API Clash Royale → produtor Python → Kafka → consumidor → PostgreSQL → Streamlit',
    images: [['assets/clash/cartas.webp', 'Cartas mais usadas'], ['assets/clash/dispersao.webp', 'Uso × taxa de vitória por carta'], ['assets/clash/decks.webp', 'Decks mais usados'], ['assets/clash/ranking.webp', 'Ranking dos top players']],
    note: 'Dados da API oficial do Clash Royale. Projeto pessoal, sem vínculo com a Supercell.',
    links: [{ label: 'Ver código no GitHub', url: 'https://github.com/gabrielassisp/clash-royale-streaming' }]
  },
  brazil: {
    kicker: 'PROJETO PÚBLICO · OPERAÇÃO E CONFIABILIDADE',
    title: 'Pipeline de indicadores econômicos do Brasil',
    intro: 'Enquanto o pipeline da Transparência mostra a engenharia completa, este mostra a operação: um pipeline pequeno que roda todo dia sem ninguém olhar, recusa dados ruins antes de gravar e não deixa o custo escapar. Três fontes públicas (IBGE, Banco Central e World Bank), carga no BigQuery e dbt.',
    metrics: [['75', 'observações reais por execução'], ['16', 'testes dbt aprovados'], ['61', 'testes Python']],
    sections: [
      ['O problema', 'Indicadores econômicos vêm de APIs com formatos, frequências e regras de revisão diferentes. O objetivo era reuni-los numa base confiável, sem dados sintéticos escondidos e sem custo descontrolado.'],
      ['O que eu fiz', ['Extração estrita das três APIs, com validação de cobertura, unicidade e valores finitos antes da carga.', 'Carga em lote no BigQuery, em tabela bronze particionada e com clustering.', 'Modelos dbt em camadas (staging, intermediate, marts) e testes de qualidade.', 'Execução diária no GitHub Actions com autenticação OIDC (sem chave de service account) e limite de bytes por consulta.']],
      ['Evidências', 'Execução real em 29/10/2026 e execução automática por push em 02/11/2026, ambas com 75 registros e 16 testes dbt aprovados. Os JSON das execuções estão na pasta evidence do repositório.'],
      ['O que aprendi', 'Separar o modo de teste (fixture) do modo real evita que dados falsos cheguem à base sem ninguém perceber, e travas de custo precisam existir desde o primeiro dia.']
    ],
    path: 'APIs públicas → validação → NDJSON → BigQuery (bronze) → dbt (silver/gold) → consulta com limite de bytes',
    links: [{ label: 'Ver código no GitHub', url: 'https://github.com/gabrielassisp/Brazil-Pipeline-Project' }]
  },
  transparencia: {
    kicker: 'PROJETO PÚBLICO · EXECUTADO NO GCP',
    title: 'Pipeline de dados do Portal da Transparência',
    intro: 'Pipeline com dados públicos do governo federal. A arquitetura segue a plataforma de dados que construí no trabalho com Airflow, dbt e PostgreSQL, reescrita do zero com uma API pública e levada para o GCP.',
    metrics: [['29,9 mil', 'linhas na fato mensal do Bolsa Família (MG)'], ['12 de 12', 'modelos e testes dbt aprovados no BigQuery'], ['836 s → 321 s', 'na carga, cortando páginas desnecessárias']],
    sections: [
      ['O problema', 'A API do Portal da Transparência pagina os resultados e limita as requisições: 700 por minuto entre 00h e 06h, 400 no resto do dia e 180 nos endpoints restritos. Uma ingestão ingênua estoura o limite, perde páginas ou duplica dados quando é reprocessada.'],
      ['Como funciona', 'Um cliente em Python percorre as páginas, espaça as chamadas e repete as que falham por 429 ou 5xx. Cada execução grava o JSON bruto em Parquet numa partição ano/mês no GCS. No BigQuery, o dbt tipa os dados (silver) e monta o modelo estrela (gold). O Airflow orquestra tudo e o Terraform cria a infraestrutura.'],
      ['Decisões de engenharia', ['Ingestão idempotente: reprocessar um mês sobrescreve só aquela partição.', 'A mesma DAG faz a carga mensal e o histórico (catchup).', 'A bronze guarda o JSON bruto, então mudanças na API não quebram a ingestão.', 'Modelos incrementais com merge, particionados por mês e clusterizados por município.', 'Trava de custo de 5 GB por consulta no perfil do dbt.']],
      ['Status', 'O pipeline roda de ponta a ponta no GCP pelo GitHub Actions: o Terraform gerencia bucket, datasets e tabelas externas, a carga grava o Parquet no Cloud Storage e o dbt build roda sozinho ao fim de cada carga, com merge incremental e testes. As despesas por órgão guardam o histórico de mudanças com SCD tipo 2.'],
      ['Dashboard', 'O Power BI lê direto as tabelas gold do BigQuery, com conta de serviço só de leitura. São três páginas: um resumo das duas fontes, o Bolsa Família em MG (valor e beneficiados do último mês, variação mensal, ranking de municípios) e as despesas federais (empenhado, pago, a pagar, taxa de execução e variação anual por órgão superior). As medidas ficam numa tabela própria em DAX.']
    ],
    path: 'API / arquivos mensais → Python → GCS (bronze) → BigQuery + dbt (silver, gold) → Power BI',
    images: [['assets/dashboard/resumo.webp', 'Resumo'], ['assets/dashboard/bolsa-familia.webp', 'Bolsa Família em MG'], ['assets/dashboard/despesas.webp', 'Despesas federais']],
    note: 'Dados públicos da CGU, acessados com chave gratuita. O código está aberto no GitHub.',
    links: [{ label: 'Ver código no GitHub', url: 'https://github.com/gabrielassisp/transparencia-data-pipeline' }]
  },
  lakehouse: {
    kicker: 'LABORATÓRIO CLOUD · VALIDADO EM NOVEMBRO DE 2026',
    title: 'Lakehouse de vendas na nuvem',
    intro: 'Laboratório de processamento de vendas que mantém os indicadores corretos quando eventos são corrigidos ou chegam fora de ordem. Usa oito eventos fictícios.',
    metrics: [['38', 'testes automatizados'], ['8 eventos', 'dados fictícios'], ['R$ 250,00', 'receita final conferida']],
    images: [['assets/lakehouse-historico.webp', 'DESCRIBE HISTORY e time travel da Silver no Databricks Free Edition: a versão 2 (OPTIMIZE) é a compactação automática do Databricks']],
    sections: [
      ['O problema', 'Uma venda pode ser corrigida ou excluída depois da primeira carga. Reinserir tudo duplica a receita, e aplicar um evento antigo desfaz a correção. A pipeline precisa saber qual estado vale.'],
      ['Arquitetura', 'Os eventos foram carregados no BigQuery Sandbox, exportados em JSON e copiados manualmente para um Volume no Databricks Free Edition. PySpark e Delta Lake processam as camadas bronze, silver e gold.'],
      ['Decisões de engenharia', ['A silver tem uma linha por venda e só aceita versões mais novas.', 'Exclusões viram tombstones, então um evento antigo não ressuscita a venda.', 'Valores monetários são guardados em centavos inteiros.', 'Eventos inválidos vão para quarentena e bloqueiam a atualização da silver.', 'A gold é uma view das vendas ativas.']],
      ['O que foi verificado', 'A receita foi de R$ 350,00 para R$ 250,00 depois de uma correção, uma exclusão e uma inclusão, e continuou em R$ 250,00 com eventos atrasados e com o replay. Um lote inválido não alterou a silver. O job no Databricks terminou com sucesso em 2min56s.'],
      ['Testes', 'O GitHub Actions roda os 38 testes, o build do pacote e a demonstração com replay em Python 3.11 e 3.13. A execução em PySpark foi validada à parte, no workspace.'],
      ['Limitações', 'A cópia do GCP para o Databricks é manual, e a bronze é relida inteira a cada execução, sem checkpoint incremental. Os dados são sintéticos e não há teste de escala. Os próximos passos são automatizar a transferência e guardar métricas de execução.']
    ],
    path: 'BigQuery Sandbox → exportação JSON → Volume → Bronze → Silver → Gold',
    note: 'O GCP rodou sem faturamento ativo. O código está aberto no GitHub.',
    links: [{ label: 'Ver código no GitHub', url: 'https://github.com/gabrielassisp/lakehouse-vendas' }]
  },
  sql: {
    kicker: 'PROJETO PÚBLICO · SQL E REGRAS DE NEGÓCIO',
    title: 'Classificação de matrículas e recuperação de alunos',
    intro: 'Numa rede de academias fictícia, contar matrículas por consultor exige separar o que é venda nova, o que é aluno voltando e o que a retenção recuperou. O sistema registra isso em texto livre. A consulta lê esse log e devolve uma linha por matrícula, já classificada.',
    sections: [
      ['O problema', 'Uma matrícula cancelada em poucos dias não deve contar como venda. Um aluno que volta aparece como matrícula nova. E a recuperação feita pela retenção só se vê juntando dois eventos do log, dentro de um prazo. Contar só matrículas novas erra a comissão e esconde o trabalho da retenção.'],
      ['Como a consulta resolve', ['Regex classifica cada linha do log e extrai os números de matrícula citados.', 'LAG sobre os eventos de cada aluno para saber o que aconteceu imediatamente antes, e dois eventos antes para descartar transferência de unidade.', 'Uma CTE por regra, com janela de tempo própria (10 dias para troca de plano, 2 dias para renovação).', 'ROW_NUMBER por matrícula com prioridade explícita, no lugar de cadeias de NOT IN entre as regras.']],
      ['Validação', 'Um cenário escrito à mão para cada regra e para cada exceção: cancelamento em 5 dias, erro de cadastro, matrícula pelo app, transferência de unidade, troca de plano fora da janela e matrícula que cai em duas regras. São 15 testes com pytest, e a CI roda tudo a cada push.']
    ],
    path: 'Log em texto livre → regex + LAG → regras com janela de tempo → uma linha por matrícula',
    images: [['assets/sql-antes-depois-completo.webp', 'Antes e depois no PostgreSQL (DBeaver)']],
    metrics: [['15', 'testes passando'], ['4', 'classificações'], ['629', 'matrículas fictícias']],
    links: [{ label: 'Ver código no GitHub', url: 'https://github.com/gabrielassisp/sql-academia-matriculas' }]
  }
};
const EN = document.documentElement.lang.startsWith('en');
const BASE = EN ? '../' : '';
const T = EN
  ? { evidence: 'See architecture and technical evidence', copied: 'Email copied.', copyFail: 'Use the email link above to open your mail app.', fill: 'Please fill in name, email and message.', opening: 'Opening your email app…', subject: 'Contact from portfolio' }
  : { evidence: 'Consultar arquitetura e evidências técnicas', copied: 'E-mail copiado.', copyFail: 'Use o link de e-mail acima para abrir seu aplicativo de mensagens.', fill: 'Preencha nome, e-mail e mensagem.', opening: 'Abrindo o seu programa de e-mail…', subject: 'Contato pelo portfólio' };
const CASES = EN && window.CASES_EN ? window.CASES_EN : cases;
const dialog = document.querySelector('#case-dialog');
const content = document.querySelector('#case-content');
let previousFocus = null;
function element(tag, text, className) { const item = document.createElement(tag); if (text) item.textContent = text; if (className) item.className = className; return item; }
function openCase(key) {
  const data = CASES[key]; if (!data) return;
  previousFocus = document.activeElement;
  content.replaceChildren(element('p', data.kicker, 'case-kicker'));
  const title = element('h2', data.title, 'case-title'); title.id = 'case-title'; content.append(title, element('p', data.intro, 'case-intro'));
  if (data.metrics) { const metrics = element('div', '', 'case-metrics'); data.metrics.forEach(([value, label]) => { const metric = element('div'); metric.append(element('strong', value), element('span', label)); metrics.append(metric); }); content.append(metrics); }
  content.append(element('p', data.path, 'case-path'));
  if (key === 'lakehouse') {
    const evidence = element('a', T.evidence, 'button outline');
    evidence.href = BASE + 'evidencias/index.html#lakehouse'; content.append(evidence);
  }
  data.sections.forEach(([heading, text]) => { const section = element('section', '', 'case-section'); section.append(element('h3', heading)); if (Array.isArray(text)) { const list = element('ul'); text.forEach(line => list.append(element('li', line))); section.append(list); } else section.append(element('p', text)); content.append(section); });
  if (data.images) data.images.forEach(([src, caption]) => { const fig = element('figure', '', 'case-print'); const img = element('img'); img.src = BASE + src; img.alt = caption; img.loading = 'lazy'; fig.append(img, element('figcaption', caption)); content.append(fig); });
  content.append(element('p', data.note, 'case-note'));
  if (data.links) { const links = element('div', '', 'case-links'); data.links.forEach(item => { const link = element('a', item.label, 'button outline'); link.href = item.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; links.append(link); }); content.append(links); }
  dialog.showModal(); document.body.classList.add('modal-open'); dialog.scrollTop = 0;
}
document.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => openCase(button.dataset.case)));
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); previousFocus?.focus(); });
document.querySelector('#copy-email').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try { await navigator.clipboard.writeText('gabriel.pereiramoc1@gmail.com'); status.textContent = T.copied; }
  catch { status.textContent = T.copyFail; }
});

// Tema claro/escuro
document.querySelector('#tema')?.addEventListener('click', () => {
 const claro = document.documentElement.dataset.tema !== 'claro';
 if (claro) document.documentElement.dataset.tema = 'claro'; else delete document.documentElement.dataset.tema;
 try { localStorage.setItem('tema', claro ? 'claro' : 'escuro'); } catch {}
});

// Abas de ferramentas
const abas = [...document.querySelectorAll('.abas [data-filtro]')];
function filtrar(cat) {
 abas.forEach(a => a.setAttribute('aria-selected', String(a.dataset.filtro === cat)));
 document.querySelectorAll('.ferramentas li').forEach(li => { li.hidden = cat !== 'todas' && li.dataset.cat !== cat; });
}
abas.forEach(a => a.addEventListener('click', () => filtrar(a.dataset.filtro)));
if (abas.length) filtrar('eng');

const sectionLinks = [...document.querySelectorAll('.nav-links a')];
const sectionObserver = new IntersectionObserver(entries => {
 for (const entry of entries) {
  if (!entry.isIntersecting) continue;
  for (const link of sectionLinks) {
   if (link.hash === '#'+entry.target.id) link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  }
 }
}, {rootMargin:'-20% 0px -60% 0px',threshold:0});
document.querySelectorAll('main > section[id]').forEach(section=>sectionObserver.observe(section));

// Formulário de contato: monta o e-mail e abre o programa de e-mail do visitante.
const formContato = document.getElementById('form-contato');
if (formContato) {
  formContato.addEventListener('submit', evento => {
    evento.preventDefault();
    const dados = new FormData(formContato);
    const status = document.getElementById('form-status');
    if (!formContato.checkValidity()) {
      status.textContent = T.fill;
      formContato.reportValidity();
      return;
    }
    const assunto = dados.get('assunto') || `${T.subject}: ${dados.get('nome')}`;
    const corpo = `${dados.get('mensagem')}\n\n${dados.get('nome')}\n${dados.get('email')}`;
    window.location.href = `mailto:gabriel.pereiramoc1@gmail.com?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    status.textContent = T.opening;
  });
}
