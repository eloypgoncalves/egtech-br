/* EG Commerce: vendas simuladas de 2026, até 14 de dezembro */
(() => {
  'use strict';
  const { q, h, brl, brlCurto, num, dec, pct, vezes, data, dataCurta, diaDaSemana, somaDias, diasEntre, MES, SEMANA, partes,
    memoria, linhas, colunas, barras, tabela, painel, dupla, duplaIgual, janela, campo, lista, dia, iniciar } = EG;

  /* ---------- dados ----------
     Saem sempre iguais porque o sorteio parte de uma semente fixa. */
  const PRODUTOS = [
    ['Ração premium', 'Alimentação', 129.9], ['Petisco', 'Alimentação', 24.9], ['Coleira', 'Acessórios', 49.9],
    ['Brinquedo', 'Acessórios', 35], ['Shampoo', 'Higiene', 32.5], ['Tapete higiênico', 'Higiene', 69.9]
  ];
  const CUSTO = { 'Alimentação': .72, 'Higiene': .58, 'Acessórios': .51 };
  const FIM = '2026-12-14';

  let semente = 4217;
  const sorteio = () => (semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0) / 4294967296;
  const entre = (a, b) => a + Math.floor(sorteio() * (b - a + 1));
  const um = opcoes => opcoes[entre(0, opcoes.length - 1)];
  const centavos = n => Math.round(n * 100) / 100;
  const dois = n => String(n).padStart(2, '0');

  const vendas = [];
  for (let m = 1; m <= 12; m++) {
    const dias = m === 12 ? 14 : new Date(2026, m, 0).getDate();
    for (let d = 1; d <= dias; d++) {
      const semana = new Date(2026, m - 1, d).getDay();
      const quantas = Math.round(entre(15, 34) * (semana === 6 ? 1.35 : semana === 0 ? .55 : 1) * (m === 12 ? 1.12 : 1));
      for (let i = 0; i < quantas; i++) {
        const [produto, setor, preco] = um([PRODUTOS[0], PRODUTOS[0], PRODUTOS[1], PRODUTOS[1], ...PRODUTOS]);
        const qtd = um([1, 1, 1, 2, 2, 3, 4]);
        const hora = um([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 18, 19]);
        const pagamento = um(['Pix', 'Pix', 'Pix', 'Crédito', 'Crédito', 'Débito', 'Dinheiro']);
        vendas.push({ dia: `2026-${dois(m)}-${dois(d)}`, hora, produto, setor, pagamento, qtd, valor: centavos(preco * qtd), custo: centavos(preco * qtd * CUSTO[setor]) });
      }
    }
  }

  /* ---------- contas ---------- */

  const soma = (l, campo) => l.reduce((s, v) => s + (typeof campo === 'function' ? campo(v) : v[campo]), 0);
  function agrupar(l, chave, medida = 'valor') {
    const grupos = new Map();
    for (const v of l) {
      const k = typeof chave === 'function' ? chave(v) : v[chave];
      if (!grupos.has(k)) grupos.set(k, { nome: k, v: 0, vendas: [] });
      const g = grupos.get(k);
      g.v += medida === 'conta' ? 1 : medida === 'lucro' ? v.valor - v.custo : v[medida];
      g.vendas.push(v);
    }
    return [...grupos.values()].sort((a, b) => b.v - a.v);
  }

  let meta = Number(memoria.ler('eg-commerce-goal')) || 90000;
  const f = {};
  const passa = v => (f.setor.value === 'Todos' || v.setor === f.setor.value) && (f.pagamento.value === 'Todos' || v.pagamento === f.pagamento.value);
  const recorte = (de, ate) => vendas.filter(v => v.dia >= de && v.dia <= ate && passa(v));
  const atuais = () => recorte(f.de.value, f.ate.value);
  function anteriores() {
    const de = f.de.value, ate = f.ate.value;
    if (!de || !ate || de > ate) return [];
    const n = diasEntre(de, ate);
    return recorte(somaDias(de, -n), somaDias(de, -1));
  }
  const duracao = () => f.de.value && f.ate.value && f.de.value <= f.ate.value ? diasEntre(f.de.value, f.ate.value) : 0;

  /* Um item por dia; acima de 45 dias, um por mês */
  function noTempo(l, medida) {
    const porMes = duracao() > 45, mapa = new Map(agrupar(l, v => porMes ? v.dia.slice(0, 7) : v.dia, medida).map(g => [g.nome, g]));
    const chaves = [];
    for (let d = f.de.value; d <= f.ate.value && duracao(); d = somaDias(d, 1)) { const k = porMes ? d.slice(0, 7) : d; if (chaves[chaves.length - 1] !== k) chaves.push(k); }
    return chaves.map(k => {
      const g = mapa.get(k) || { v: 0, vendas: [] };
      const titulo = porMes ? `${MES[partes(k)[1] - 1]} de 2026` : `${diaDaSemana(k)}, ${data(k)}`;
      return { curto: dataCurta(k), titulo, v: g.v, vendas: g.vendas };
    });
  }

  /* ---------- telas ---------- */

  const COLUNAS = [{ t: 'Data', f: data }, { t: 'Hora', f: n => n + 'h' }, { t: 'Produto' }, { t: 'Setor' }, { t: 'Pagamento' }, { t: 'Qtd.', n: 1 }, { t: 'Valor', n: 1, f: brl }, { t: 'Lucro bruto', n: 1, f: brl }];
  const registro = v => [v.dia, v.hora, v.produto, v.setor, v.pagamento, v.qtd, v.valor, v.valor - v.custo];
  const registros = l => tabela({ colunas: COLUNAS, linhas: l.map(registro), busca: true, ordem: [0, -1], descreve: 'venda', plural: 'vendas' });
  const abrir = (titulo, l) => l.length && janela({ titulo, sub: `${vezes(l.length, 'venda', 'vendas')}, ${brl(soma(l, 'valor'))}`, corpo: registros(l) });

  const ranking = (grupos, valor, extra) => barras({ itens: grupos, valor, parte: extra !== false, abrir: i => abrir(String(grupos[i].nome), grupos[i].vendas) });
  const emTabela = (nome, medida, grupos, formato = brl) => ({ colunas: [{ t: nome }, { t: medida, n: 1, f: formato }], linhas: grupos.map(g => [g.titulo || g.nome, g.v]), plural: 'linhas', descreve: 'linha' });

  function evolucao(l) {
    const itens = noTempo(l);
    return painel({ titulo: 'Evolução do faturamento', sub: 'Clique em um ponto para abrir as vendas daquele período.',
      corpo: l.length ? linhas({ rotulo: 'Evolução do faturamento', itens: itens.map(i => ({ ...i, v: [i.v] })), series: [{ nome: 'Faturamento', cor: 'var(--serie)' }], eixo: brlCurto, valor: brl, abrir: i => abrir(itens[i].titulo, itens[i].vendas) }) : EG.vazio(),
      dados: emTabela('Período', 'Faturamento', itens) });
  }

  /* Das 8h às 20h, uma coluna por hora */
  function porHora(l, medida) {
    const mapa = new Map(agrupar(l, 'hora', medida).map(g => [g.nome, g]));
    return Array.from({ length: 12 }, (_, i) => {
      const k = i + 8, g = mapa.get(k) || { v: 0, vendas: [] };
      return { nome: k + 'h', curto: k + 'h', titulo: `Das ${k}h às ${k + 1}h`, v: g.v, vendas: g.vendas };
    });
  }
  const graficoPorHora = (itens, medida, altura) => itens.some(i => i.v)
    ? colunas({ rotulo: medida === 'conta' ? 'Vendas por hora' : 'Receita por hora', itens, altura, eixo: medida === 'conta' ? num : brlCurto, valor: medida === 'conta' ? n => vezes(n, 'venda', 'vendas') : brl, abrir: i => abrir(itens[i].titulo, itens[i].vendas) })
    : EG.vazio();

  function resumo() {
    const a = atuais(), b = anteriores(), v = soma(a, 'valor'), bv = soma(b, 'valor'), lucro = v - soma(a, 'custo');
    const ticket = a.length ? v / a.length : 0, bt = b.length ? bv / b.length : 0;
    return { a, b, v, bv, lucro, ticket, bt };
  }
  function contra(nome, valor, agora, antes) {
    if (!antes) return { nome, valor, nota: 'Sem período anterior para comparar' };
    const sobe = agora >= antes;
    return { nome, valor, sentido: sobe ? 'sobe' : 'desce', bom: sobe, nota: `${pct(Math.abs(agora / antes - 1) * 100)} ${sobe ? 'acima' : 'abaixo'} do período anterior` };
  }
  function indicadores() {
    const r = resumo();
    return [
      contra('Faturamento', brl(r.v), r.v, r.bv), contra('Vendas', num(r.a.length), r.a.length, r.b.length), contra('Ticket médio', brl(r.ticket), r.ticket, r.bt),
      { nome: 'Margem bruta', valor: pct(r.v ? 100 * r.lucro / r.v : 0), nota: `${brl(r.lucro)} de lucro bruto` }
    ];
  }
  const semVendas = 'Nenhuma venda com esses filtros.';
  const lider = (l, chave, medida) => agrupar(l, chave, medida)[0];
  const parteDe = (g, l, medida = 'valor') => pct(100 * g.v / (medida === 'conta' ? l.length : soma(l, medida)), 0);

  const abas = [
    { id: 'geral', nome: 'Visão geral', indicadores,
      leitura() {
        const r = resumo(); if (!r.a.length) return semVendas;
        const melhor = lider(r.a, 'dia'), dif = r.bv ? (r.v / r.bv - 1) * 100 : null;
        return `${brl(r.v)} em ${vezes(r.a.length, 'venda', 'vendas')}` + (dif === null ? '. ' : `, ${pct(Math.abs(dif))} ${dif >= 0 ? 'acima' : 'abaixo'} dos ${duracao()} dias anteriores. `) +
          `O melhor dia foi ${diaDaSemana(melhor.nome)}, ${data(melhor.nome).slice(0, 5)}, com ${brl(melhor.v)}.`;
      },
      ver() {
        const a = atuais(), horas = porHora(a, 'conta');
        return dupla(
          h('div', {}, evolucao(a), painel({ titulo: 'Produtos', sub: 'Do que mais fatura ao que menos fatura.', corpo: ranking(agrupar(a, 'produto'), brl) })),
          h('div', {},
            painel({ titulo: 'Faturamento por setor', sub: 'Clique para ver as vendas de cada setor.', corpo: ranking(agrupar(a, 'setor'), brl) }),
            painel({ titulo: 'Vendas por hora', sub: 'Quando a operação mais precisa de gente.', corpo: graficoPorHora(horas, 'conta', 210), dados: emTabela('Horário', 'Vendas', horas, num) }),
            painel({ titulo: 'Formas de pagamento', sub: 'Participação no valor vendido.', corpo: ranking(agrupar(a, 'pagamento'), brl) })));
      } },

    { id: 'vendas', nome: 'Vendas e evolução', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return semVendas;
        const n = duracao(), porDia = agrupar(a, v => diaDaSemana(v.dia)).map(g => ({ ...g, media: g.v / new Set(g.vendas.map(v => v.dia)).size })).sort((x, y) => y.media - x.media);
        return `Média de ${brl(soma(a, 'valor') / n)} por dia.` + (n >= 7 ? ` O dia mais forte da semana é ${porDia[0].nome}, com ${brl(porDia[0].media)} em média.` : '');
      },
      ver() {
        const a = atuais(), itens = noTempo(a, 'conta');
        const semana = SEMANA.map((nome, i) => { const l = a.filter(v => new Date(v.dia + 'T12:00:00Z').getUTCDay() === i), dias = new Set(l.map(v => v.dia)).size; return { nome, titulo: nome, curto: nome.slice(0, 3), v: dias ? soma(l, 'valor') / dias : 0, vendas: l }; });
        return [evolucao(a), duplaIgual(
          painel({ titulo: 'Quantidade de vendas', sub: duracao() > 45 ? 'Registros por mês.' : 'Registros por dia.', corpo: colunas({ rotulo: 'Quantidade de vendas', itens, eixo: num, valor: n => vezes(n, 'venda', 'vendas'), abrir: i => abrir(itens[i].titulo, itens[i].vendas) }), dados: emTabela('Período', 'Vendas', itens, num) }),
          painel({ titulo: 'Média por dia da semana', sub: 'Faturamento médio de cada dia no período.', corpo: colunas({ rotulo: 'Faturamento médio por dia da semana', itens: semana, eixo: brlCurto, valor: brl, abrir: i => abrir(semana[i].nome, semana[i].vendas) }), dados: emTabela('Dia', 'Média', semana) }))];
      } },

    { id: 'produtos', nome: 'Setores e produtos', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return semVendas;
        const p = lider(a, 'produto'), s = lider(a, 'setor');
        return `${p.nome} responde por ${parteDe(p, a)} do faturamento. O setor ${s.nome} soma ${parteDe(s, a)}.`;
      },
      ver() {
        const a = atuais(), qtd = agrupar(a, 'produto', 'qtd').reverse();
        return [duplaIgual(painel({ titulo: 'Ranking por faturamento', sub: 'Maior receita primeiro.', corpo: ranking(agrupar(a, 'produto'), brl) }),
          painel({ titulo: 'Menor volume vendido', sub: 'Unidades, do que menos sai ao que mais sai.', corpo: ranking(qtd, n => vezes(n, 'unidade', 'unidades'), false) })),
        painel({ titulo: 'Desempenho por setor', sub: 'Receita de cada categoria.', corpo: ranking(agrupar(a, 'setor'), brl) })];
      } },

    { id: 'pagamentos', nome: 'Formas de pagamento', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return semVendas;
        const g = lider(a, 'pagamento'), n = lider(a, 'pagamento', 'conta');
        return g.nome === n.nome ? `${g.nome} é a forma mais usada: ${parteDe(n, a, 'conta')} das vendas e ${parteDe(g, a)} do valor.` : `${n.nome} aparece em mais vendas (${parteDe(n, a, 'conta')}), mas ${g.nome} soma o maior valor (${parteDe(g, a)}).`;
      },
      ver() {
        const a = atuais();
        return duplaIgual(painel({ titulo: 'Valor por forma de pagamento', sub: 'Receita no período.', corpo: ranking(agrupar(a, 'pagamento'), brl) }),
          painel({ titulo: 'Quantidade por forma de pagamento', sub: 'Número de vendas.', corpo: ranking(agrupar(a, 'pagamento', 'conta'), n => vezes(n, 'venda', 'vendas')) }));
      } },

    { id: 'horarios', nome: 'Horários de movimento', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return semVendas;
        const g = agrupar(a, 'hora', 'conta'), fraco = g[g.length - 1];
        return `O pico é às ${g[0].nome}h: ${vezes(g[0].v, 'venda', 'vendas')}, ${parteDe(g[0], a, 'conta')} do total.` + (g.length > 1 ? ` O movimento mais fraco é às ${fraco.nome}h, com ${num(fraco.v)}.` : '');
      },
      ver() {
        const a = atuais(), n = porHora(a, 'conta'), v = porHora(a, 'valor');
        return [painel({ titulo: 'Vendas por hora', sub: 'Quantas vendas saem em cada horário.', corpo: graficoPorHora(n, 'conta'), dados: emTabela('Horário', 'Vendas', n, num) }),
          painel({ titulo: 'Receita por hora', sub: 'Quanto entra em cada horário.', corpo: graficoPorHora(v, 'valor'), dados: emTabela('Horário', 'Receita', v) })];
      } },

    { id: 'metas', nome: 'Rentabilidade e metas', indicadores,
      leitura() {
        const v = soma(atuais(), 'valor'), alvo = meta * duracao() / 30;
        if (!alvo) return 'Escolha um período válido para calcular a meta.';
        return v >= alvo ? `Meta proporcional batida, com folga de ${brl(v - alvo)}.` : `Faltam ${brl(alvo - v)} para a meta proporcional aos ${duracao()} dias do período.`;
      },
      ver() {
        const a = atuais(), v = soma(a, 'valor'), alvo = meta * duracao() / 30, lucros = agrupar(a, 'produto', 'lucro');
        const campoMeta = h('input', { classe: 'entrada', id: 'meta', type: 'number', min: 1, step: 100, value: meta, onchange: ev => { const n = Number(ev.target.value); if (n > 0) { meta = n; memoria.gravar('eg-commerce-goal', n); sistema.desenhar(); } else ev.target.value = meta; } });
        return duplaIgual(
          painel({ titulo: 'Meta do período', sub: 'A meta mensal é dividida por 30 e multiplicada pelos dias escolhidos.', corpo: h('div', { classe: 'medidor' },
            h('div', { classe: 'formulario' }, h('label', {}, 'Meta mensal em reais', campoMeta)),
            h('span', { classe: 'trilho' }, h('span', { classe: 'cheio', estilo: `width:${Math.min(100, alvo ? 100 * v / alvo : 0)}%` })),
            h('p', {}, h('b', {}, pct(alvo ? 100 * v / alvo : 0)), ` da meta: ${brl(v)} de ${brl(alvo)}.`)) }),
          painel({ titulo: 'Lucro bruto por produto', sub: 'Receita menos custo simulado. Não inclui despesas da operação.', corpo: ranking(lucros, brl) }));
      } },

    { id: 'historico', nome: 'Histórico de vendas', indicadores,
      leitura: () => { const a = atuais(); return a.length ? `${vezes(a.length, 'venda registrada', 'vendas registradas')} no período. Busque por produto, setor ou forma de pagamento.` : semVendas; },
      ver: () => painel({ titulo: 'Todas as vendas', corpo: registros(atuais()) }) }
  ];

  /* ---------- filtros ---------- */

  function filtros(redesenhar) {
    const meses = Array.from({ length: 10 }, (_, i) => [String(10 - i), MES[9 - i][0].toUpperCase() + MES[9 - i].slice(1)]);
    const manual = () => { f.periodo.value = 'livre'; redesenhar(); };
    f.periodo = lista('periodo', [['12', 'Dezembro'], ['semana', 'Últimos 7 dias'], ['11', 'Novembro'], ...meses, ['ano', 'Ano de 2026'], ['livre', 'Personalizado']], () => {
      const p = f.periodo.value;
      if (p === 'ano') [f.de.value, f.ate.value] = ['2026-01-01', FIM];
      else if (p === 'semana') [f.de.value, f.ate.value] = ['2026-12-08', FIM];
      else if (p !== 'livre') [f.de.value, f.ate.value] = [`2026-${p.padStart(2, '0')}-01`, p === '12' ? FIM : `2026-${p.padStart(2, '0')}-${new Date(2026, +p, 0).getDate()}`];
      redesenhar();
    });
    f.de = dia('de', '2026-12-01', manual);
    f.ate = dia('ate', FIM, manual);
    f.setor = lista('setor', ['Todos', 'Alimentação', 'Acessórios', 'Higiene'], redesenhar);
    f.pagamento = lista('pagamento', ['Todos', 'Pix', 'Crédito', 'Débito', 'Dinheiro'], redesenhar);
    return h('div', { classe: 'filtros', role: 'group', 'aria-label': 'Filtros' }, campo('Período', f.periodo, true), campo('De', f.de), campo('Até', f.ate), campo('Setor', f.setor), campo('Pagamento', f.pagamento));
  }

  const sistema = iniciar({
    id: 'comercial', nome: 'EG Commerce', abas, filtros,
    rodape: 'Dados fictícios de 2026, até 14 de dezembro. Nenhuma venda real aparece aqui.',
    avisos() {
      const r = resumo(), l = [];
      if (r.bv) l.push(['Faturamento comparado', `${pct(Math.abs(r.v / r.bv - 1) * 100)} ${r.v >= r.bv ? 'acima' : 'abaixo'} do período anterior.`, 1]);
      const alvo = meta * duracao() / 30;
      if (alvo && r.v < alvo) l.push(['Meta em aberto', `Faltam ${brl(alvo - r.v)} para a meta proporcional do período.`, 5]);
      return l;
    },
    exportar: () => ({ nome: 'EG-Commerce-vendas', linhas: [['Data', 'Hora', 'Produto', 'Setor', 'Pagamento', 'Quantidade', 'Valor', 'Custo'], ...atuais().map(v => [data(v.dia), v.hora, v.produto, v.setor, v.pagamento, v.qtd, v.valor.toFixed(2).replace('.', ','), v.custo.toFixed(2).replace('.', ',')])] }),
    restaurar: () => memoria.apagar('eg-commerce-goal'),
    passeio: ['Um sistema para acompanhar vendas. Tudo aqui é simulado, pode mexer à vontade.', 'Faturamento, vendas, ticket médio e margem, sempre comparados com o período anterior.', 'Período, setor e forma de pagamento mudam a tela inteira.', 'Produtos, horários, pagamentos, metas e o histórico completo.']
  });
})();
