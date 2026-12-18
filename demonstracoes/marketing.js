/* EG Marketing: campanhas simuladas de 2026, até 14 de dezembro */
(() => {
  'use strict';
  const { h, brl, brlCurto, num, dec, pct, vezes, data, dataCurta, diaDaSemana, somaDias, diasEntre, MES, partes,
    memoria, avisar, linhas, barras, tabela, painel, dupla, duplaIgual, janela, campo, lista, dia, iniciar } = EG;

  const FIM = '2026-12-14';

  /* ---------- dados ---------- */

  const CAMPANHAS = [
    ['Pesquisa | Serviços', 'Google Ads', 'Pesquisa', 'serviços personalizados'],
    ['Pesquisa | Marca', 'Google Ads', 'Pesquisa', 'eg tech'],
    ['Pesquisa | Soluções', 'Google Ads', 'Pesquisa', 'sistemas empresariais'],
    ['Prospecção | Empresas', 'Meta Ads', 'Instagram Feed', 'Empresas locais'],
    ['Remarketing', 'Meta Ads', 'Instagram Stories', 'Visitantes do site'],
    ['Captação | Serviços', 'Meta Ads', 'Facebook Feed', 'Interesses profissionais']
  ];
  let semente = 8123;
  const sorteio = () => (semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0) / 4294967296;
  const centavos = n => Math.round(n * 100) / 100;

  const registros = [];
  for (const d = new Date('2026-01-01T12:00Z'); d <= new Date(FIM + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + 1)) {
    for (const [campanha, plataforma, posicao, publico] of CAMPANHAS) {
      const impressoes = Math.round((500 + sorteio() * 2400) * (d.getUTCDay() === 0 ? .65 : 1));
      const cliques = Math.round(impressoes * (.018 + sorteio() * .055));
      const leads = Math.round(cliques * (.07 + sorteio() * .15));
      const vendas = Math.round(leads * (.12 + sorteio() * .3));
      const investido = centavos(cliques * (.65 + sorteio() * 1.5));
      const receita = centavos(vendas * (90 + sorteio() * 220));
      registros.push({ dia: d.toISOString().slice(0, 10), campanha, plataforma, posicao, publico, impressoes, cliques, leads, vendas, investido, receita });
    }
  }

  /* ---------- contas ---------- */

  const MEDIDAS = ['impressoes', 'cliques', 'leads', 'vendas', 'investido', 'receita'];
  const somar = l => Object.fromEntries(MEDIDAS.map(m => [m, l.reduce((s, r) => s + r[m], 0)]));
  const agrupar = (l, chave) => [...new Set(l.map(r => r[chave]))].map(nome => { const g = l.filter(r => r[chave] === nome); return { nome, registros: g, ...somar(g) }; });
  const razao = (a, b) => b ? a / b : 0;
  const custo = (a, b) => b ? brl(a / b) : 'Sem base';
  const taxa = (a, b) => b ? pct(100 * a / b, 2) : 'Sem base';
  const retorno = t => t.investido ? dec(t.receita / t.investido) + ' x' : 'Sem base';

  let orcamento = Number(memoria.ler('eg-marketing-budget')) || 18000;
  const f = {};
  const recorte = (de, ate) => registros.filter(r => r.dia >= de && r.dia <= ate && (f.plataforma.value === 'Todas' || r.plataforma === f.plataforma.value) && (f.campanha.value === 'Todas' || r.campanha === f.campanha.value));
  const atuais = () => recorte(f.de.value, f.ate.value);
  const duracao = () => f.de.value && f.ate.value && f.de.value <= f.ate.value ? diasEntre(f.de.value, f.ate.value) : 0;
  const gastoDoMes = () => { const mes = f.ate.value.slice(0, 7); return mes ? somar(registros.filter(r => r.dia.startsWith(mes))).investido : 0; };

  /* ---------- tabelas ---------- */

  const COLUNAS = primeira => [{ t: primeira }, { t: 'Investido', n: 1, f: brl }, { t: 'Impressões', n: 1, f: num }, { t: 'Cliques', n: 1, f: num }, { t: 'Leads', n: 1, f: num }, { t: 'Vendas', n: 1, f: num }, { t: 'Receita', n: 1, f: brl }, { t: 'ROAS', n: 1, f: n => dec(n) + ' x' }, { t: 'Custo por venda', n: 1, f: n => n ? brl(n) : 'Sem venda' }];
  const linha = (nome, r) => [nome, r.investido, r.impressoes, r.cliques, r.leads, r.vendas, r.receita, razao(r.receita, r.investido), razao(r.investido, r.vendas)];
  const porDia = l => tabela({ colunas: [{ t: 'Data', f: data }, ...COLUNAS('Campanha')], linhas: l.map(r => [r.dia, ...linha(r.campanha, r)]), ordem: [0, -1], descreve: 'registro', plural: 'registros' });
  const abrir = (titulo, l) => { const t = somar(l); janela({ titulo, sub: `${brl(t.investido)} investidos, ${brl(t.receita)} de receita atribuída, ROAS de ${retorno(t)}`, corpo: porDia(l) }); };
  const porCampanha = (l, ordem = [1, -1]) => tabela({ colunas: COLUNAS('Campanha'), linhas: agrupar(l, 'campanha').map(g => linha({ v: g.nome, el: () => h('button', { classe: 'ligacao', type: 'button', onclick: () => abrir(g.nome, g.registros) }, g.nome) }, g)), ordem, descreve: 'campanha', plural: 'campanhas' });
  const ranking = (grupos, medida, valor) => { const g = [...grupos].sort((a, b) => b[medida] - a[medida]); return barras({ itens: g.map(x => ({ nome: x.nome, v: x[medida] })), valor, parte: true, abrir: i => abrir(g[i].nome, g[i].registros) }); };

  /* ---------- gráficos ---------- */

  function evolucao(l) {
    const porMes = duracao() > 45, chaves = [];
    if (duracao()) for (let d = f.de.value; d <= f.ate.value; d = somaDias(d, 1)) { const k = porMes ? d.slice(0, 7) : d; if (chaves[chaves.length - 1] !== k) chaves.push(k); }
    const itens = chaves.map(k => { const g = l.filter(r => r.dia.startsWith(k)), t = somar(g); return { curto: dataCurta(k), titulo: porMes ? `${MES[partes(k)[1] - 1]} de 2026` : `${diaDaSemana(k)}, ${data(k)}`, v: [t.receita, t.investido], registros: g }; }).filter(i => i.registros.length);
    return painel({ titulo: 'Receita atribuída e investimento', sub: 'Clique em um ponto para abrir os registros daquele período.',
      corpo: itens.length ? linhas({ rotulo: 'Receita atribuída e investimento', itens, series: [{ nome: 'Receita atribuída', cor: 'var(--serie)' }, { nome: 'Investimento', cor: 'var(--serie-2)' }], eixo: brlCurto, valor: brl, abrir: i => abrir(itens[i].titulo, itens[i].registros) }) : EG.vazio(),
      dados: { colunas: [{ t: 'Período' }, { t: 'Receita', n: 1, f: brl }, { t: 'Investimento', n: 1, f: brl }], linhas: itens.map(i => [i.titulo, ...i.v]), descreve: 'linha', plural: 'linhas' } });
  }
  /* Funil em escala: cada barra é proporcional às impressões */
  function funil(t) {
    const etapas = [['Impressões', t.impressoes, ''], ['Cliques', t.cliques, `${taxa(t.cliques, t.impressoes)} das impressões`], ['Leads', t.leads, `${taxa(t.leads, t.cliques)} dos cliques`], ['Vendas', t.vendas, `${taxa(t.vendas, t.leads)} dos leads`]];
    return t.impressoes ? barras({ itens: etapas.map(([nome, v, nota]) => ({ nome, v, nota })), valor: num }) : EG.vazio();
  }

  /* ---------- telas ---------- */

  function indicadores() {
    const t = somar(atuais());
    return [
      { nome: 'Investimento', valor: brl(t.investido), nota: 'Verba de mídia' }, { nome: 'Receita atribuída', valor: brl(t.receita), nota: 'Vendas simuladas' },
      { nome: 'ROAS', valor: retorno(t), nota: 'Receita por real investido' }, { nome: 'Vendas', valor: num(t.vendas), nota: 'Leads convertidos' },
      { nome: 'Custo por venda', valor: custo(t.investido, t.vendas), nota: 'CPA' }, { nome: 'CTR', valor: taxa(t.cliques, t.impressoes), nota: 'Cliques por impressão' }
    ];
  }
  const nada = 'Nenhum registro com esses filtros.';
  const daPlataforma = p => atuais().filter(r => r.plataforma === p);

  const abas = [
    { id: 'geral', nome: 'Visão geral', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return nada;
        const t = somar(a), g = agrupar(a, 'plataforma').sort((x, y) => y.investido - x.investido);
        return `${brl(t.investido)} investidos trouxeram ${vezes(t.vendas, 'venda', 'vendas')} e ${brl(t.receita)} em receita atribuída.` + (g.length > 1 ? ` ${g[0].nome} levou ${pct(100 * g[0].investido / t.investido, 0)} da verba e ${pct(100 * g[0].vendas / t.vendas, 0)} das vendas.` : '');
      },
      ver() {
        const a = atuais(), t = somar(a);
        return dupla(
          h('div', {}, evolucao(a), painel({ titulo: 'Campanhas', sub: 'Receita atribuída a cada uma.', corpo: ranking(agrupar(a, 'campanha'), 'receita', brl) })),
          h('div', {}, painel({ titulo: 'Investimento por plataforma', sub: 'Para onde foi a verba.', corpo: ranking(agrupar(a, 'plataforma'), 'investido', brl) }), painel({ titulo: 'Funil em escala', sub: 'Cada barra é proporcional às impressões.', corpo: funil(t) })));
      } },

    { id: 'campanhas', nome: 'Campanhas',
      leitura() {
        const g = agrupar(atuais(), 'campanha').sort((x, y) => razao(y.receita, y.investido) - razao(x.receita, x.investido)); if (!g.length) return nada;
        return `${g[0].nome} tem o melhor retorno: ${retorno(g[0])}.` + (g.length > 1 ? ` ${g[g.length - 1].nome} tem o menor: ${retorno(g[g.length - 1])}.` : '');
      },
      ver: () => painel({ titulo: 'Desempenho por campanha', sub: 'Clique na campanha para ver o dia a dia.', corpo: porCampanha(atuais()) }) },

    ...[['google', 'Google Ads', 'publico', 'Palavras-chave', 'Termos simulados, por investimento.'], ['meta', 'Meta Ads', 'posicao', 'Posicionamentos', 'Onde os anúncios apareceram, por investimento.']].map(([id, nome, chave, titulo, sub]) => ({
      id, nome,
      leitura() {
        const l = daPlataforma(nome); if (!l.length) return `Nenhum registro de ${nome} com esses filtros.`;
        const t = somar(l);
        return `${brl(t.investido)} em ${nome} geraram ${vezes(t.leads, 'lead', 'leads')} e ${vezes(t.vendas, 'venda', 'vendas')}, a ${custo(t.investido, t.vendas)} cada.`;
      },
      ver() { const l = daPlataforma(nome); return l.length ? [painel({ titulo: 'Campanhas', corpo: porCampanha(l) }), painel({ titulo, sub, corpo: ranking(agrupar(l, chave), 'investido', brl) })] : EG.vazio(); }
    })),

    { id: 'funil', nome: 'Funil de conversão',
      indicadores() { const t = somar(atuais()); return [{ nome: 'Impressão para clique', valor: taxa(t.cliques, t.impressoes), nota: 'CTR' }, { nome: 'Clique para lead', valor: taxa(t.leads, t.cliques), nota: 'Taxa de captação' }, { nome: 'Lead para venda', valor: taxa(t.vendas, t.leads), nota: 'Taxa de fechamento' }]; },
      leitura() { const t = somar(atuais()); return t.vendas ? `Para cada venda foram ${num(Math.round(t.impressoes / t.vendas))} impressões, ${num(Math.round(t.cliques / t.vendas))} cliques e ${num(Math.round(t.leads / t.vendas))} leads.` : nada; },
      ver: () => painel({ titulo: 'Funil em escala', sub: 'Cada barra é proporcional às impressões. Impressões não equivalem a pessoas únicas.', corpo: funil(somar(atuais())) }) },

    { id: 'orcamento', nome: 'Orçamento',
      leitura() { const g = gastoDoMes(), s = orcamento - g; return s >= 0 ? `Restam ${brl(s)} do orçamento do mês.` : `O investimento passou ${brl(-s)} do orçamento do mês.`; },
      ver() {
        const g = gastoDoMes(), recado = h('p', { classe: 'recado erro', role: 'alert' });
        const valor = h('input', { classe: 'entrada', id: 'limite', inputmode: 'decimal', value: String(orcamento).replace('.', ',') });
        const mes = f.ate.value ? MES[partes(f.ate.value)[1] - 1] : 'mês';
        return painel({ titulo: `Orçamento de ${mes}`, sub: 'Soma todas as campanhas do mês da data final, sem considerar os outros filtros.', corpo: h('div', { classe: 'medidor' },
          h('form', { classe: 'formulario', novalidate: true, onsubmit: ev => { ev.preventDefault(); const n = Number(valor.value.replace(/\./g, '').replace(',', '.')); if (!(n > 0)) { recado.textContent = 'Informe um valor maior que zero.'; return; } orcamento = n; memoria.gravar('eg-marketing-budget', n); sistema.desenhar(); avisar('Orçamento salvo.'); } },
            h('label', {}, 'Limite de investimento em reais', valor), h('button', { classe: 'botao forte', type: 'submit' }, 'Salvar orçamento')), recado,
          h('span', { classe: 'trilho' }, h('span', { classe: 'cheio', estilo: `width:${Math.min(100, 100 * g / orcamento)}%` })),
          h('p', {}, h('b', {}, pct(100 * g / orcamento)), ` usado: ${brl(g)} de ${brl(orcamento)}.`)) });
      } },

    { id: 'rentabilidade', nome: 'Rentabilidade',
      indicadores() { const t = somar(atuais()); return [{ nome: 'ROAS', valor: retorno(t), nota: 'Receita por real investido' }, { nome: 'CPC', valor: custo(t.investido, t.cliques), nota: 'Custo por clique' }, { nome: 'CPM', valor: custo(t.investido * 1000, t.impressoes), nota: 'Custo por mil impressões' }, { nome: 'CPL', valor: custo(t.investido, t.leads), nota: 'Custo por lead' }]; },
      leitura: () => { const t = somar(atuais()); return t.investido ? `Cada lead custou ${custo(t.investido, t.leads)} e cada venda, ${custo(t.investido, t.vendas)}. ROAS não é lucro: falta descontar os custos da operação.` : nada; },
      ver: () => painel({ titulo: 'Retorno por campanha', corpo: porCampanha(atuais(), [7, -1]) }) },

    { id: 'relatorios', nome: 'Relatórios', indicadores,
      leitura: () => duracao() ? `Consolidado de ${data(f.de.value)} a ${data(f.ate.value)}, pronto para exportar.` : nada,
      ver: () => [painel({ titulo: 'Relatório consolidado', corpo: porCampanha(atuais()) }), evolucao(atuais())] }
  ];

  /* ---------- filtros ---------- */

  function campanhas() {
    const antes = f.campanha.value;
    f.campanha.replaceChildren(h('option', {}, 'Todas'), ...CAMPANHAS.filter(c => f.plataforma.value === 'Todas' || c[1] === f.plataforma.value).map(c => h('option', {}, c[0])));
    if ([...f.campanha.options].some(o => o.value === antes)) f.campanha.value = antes;
  }
  function filtros(redesenhar) {
    const manual = () => { f.periodo.value = 'livre'; redesenhar(); };
    f.periodo = lista('periodo', [['12', 'Dezembro'], ['semana', 'Últimos 7 dias'], ['11', 'Novembro'], ['ano', 'Ano de 2026'], ['livre', 'Personalizado']], () => {
      const faixa = { 12: ['2026-12-01', FIM], 11: ['2026-11-01', '2026-11-30'], ano: ['2026-01-01', FIM], semana: ['2026-12-08', FIM] }[f.periodo.value];
      if (faixa) [f.de.value, f.ate.value] = faixa;
      redesenhar();
    });
    f.de = dia('de', '2026-12-01', manual);
    f.ate = dia('ate', FIM, manual);
    f.plataforma = lista('plataforma', ['Todas', 'Google Ads', 'Meta Ads'], () => { campanhas(); redesenhar(); });
    f.campanha = lista('campanha', ['Todas'], redesenhar);
    campanhas();
    return h('div', { classe: 'filtros', role: 'group', 'aria-label': 'Filtros' }, campo('Período', f.periodo, true), campo('De', f.de), campo('Até', f.ate), campo('Plataforma', f.plataforma), campo('Campanha', f.campanha));
  }

  const sistema = iniciar({
    id: 'marketing', nome: 'EG Marketing', abas, filtros,
    rodape: 'Dados fictícios de 2026, até 14 de dezembro. Os resultados são simulados e não representam promessa de desempenho.',
    avisos() {
      const l = [], t = somar(atuais()), g = gastoDoMes();
      if (g >= orcamento) l.push(['Orçamento estourado', `${brl(g)} investidos para um limite de ${brl(orcamento)}.`, 5]);
      else if (g >= orcamento * .8) l.push(['Orçamento perto do limite', `${brl(g)} de ${brl(orcamento)} já foram usados.`, 5]);
      if (t.investido) l.push(['Retorno das campanhas', `ROAS de ${retorno(t)} com os filtros atuais.`, 6]);
      return l;
    },
    exportar() {
      const v = n => n.toFixed(2).replace('.', ',');
      return { nome: 'EG-Marketing-campanhas', linhas: [['Data', 'Campanha', 'Plataforma', 'Impressões', 'Cliques', 'Leads', 'Vendas', 'Investido', 'Receita'], ...atuais().map(r => [data(r.dia), r.campanha, r.plataforma, r.impressoes, r.cliques, r.leads, r.vendas, v(r.investido), v(r.receita)])] };
    },
    restaurar: () => memoria.apagar('eg-marketing-budget'),
    passeio: ['Um sistema para acompanhar campanhas do investimento até a venda. Tudo aqui é simulado, pode mexer à vontade.', 'Investimento, receita atribuída, ROAS, vendas, custo por venda e CTR.', 'Período, plataforma e campanha mudam a tela inteira.', 'Campanhas, Google Ads, Meta Ads, funil, orçamento, rentabilidade e relatórios.']
  });
})();
