/* EG Maintenance: paradas e preventivas simuladas de 2026, até 14 de dezembro */
(() => {
  'use strict';
  const { h, num, dec, pct, vezes, data, dataCurta, diaDaSemana, somaDias, diasEntre, MES, partes,
    memoria, avisar, colunas, barras, tabela, painel, dupla, duplaIgual, estado, janela, campo, lista, dia, iniciar } = EG;

  const CHAVE = 'eg-maint-plans', FIM = '2026-12-14', TURNO = 480; // minutos previstos por ativo em cada dia útil

  /* ---------- dados ---------- */

  let semente = 8271;
  const sorteio = () => (semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0) / 4294967296;
  const entre = (a, b) => a + Math.floor(sorteio() * (b - a + 1));
  const um = opcoes => opcoes[entre(0, opcoes.length - 1)];
  const iso = d => d.toISOString().slice(0, 10);

  const ativos = ['Robô de solda', 'Transportador', 'Prensa', 'Unidade hidráulica']
    .flatMap((nome, i) => ['A', 'B', 'C'].map((l, j) => ({ id: `EQ-${j + 1}0${i + 1}`, nome, linha: 'Linha ' + l })));
  const paradas = [], originais = [];
  for (const d = new Date('2026-01-01T00:00:00Z'); iso(d) <= FIM; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
    ativos.forEach((a, i) => {
      if (sorteio() < .13) {
        const causa = um(['Sensor', 'Sensor', 'Motor', 'Comunicação', 'Mecânica', 'Pneumática']);
        paradas.push({ ...a, dia: iso(d), causa, min: entre(8, causa === 'Motor' ? 115 : 65), ordem: 'BD-' + String(paradas.length + 1).padStart(4, '0') });
      }
      if (d.getUTCDate() % 7 === i % 7) {
        originais.push({ ...a, dia: iso(d), tarefa: um(['Inspeção funcional', 'Lubrificação', 'Verificação elétrica', 'Inspeção mecânica']), ordem: 'PM-' + String(originais.length + 1).padStart(4, '0'), feita: sorteio() < .87 });
      }
    });
  }
  const planos = originais.map(p => ({ ...p }));
  try { const salvo = JSON.parse(memoria.ler(CHAVE)); if (salvo) planos.forEach(p => { if (typeof salvo[p.ordem] === 'boolean') p.feita = salvo[p.ordem]; }); } catch { /* começa do original */ }

  /* ---------- contas ---------- */

  const f = {};
  const passa = r => r.dia >= f.de.value && r.dia <= f.ate.value && (f.linha.value === 'Todas' || r.linha === f.linha.value) && (f.ativo.value === 'Todos' || r.id === f.ativo.value);
  const atuais = () => paradas.filter(passa);
  const preventivas = () => planos.filter(passa);
  const noFiltro = () => ativos.filter(a => (f.linha.value === 'Todas' || a.linha === f.linha.value) && (f.ativo.value === 'Todos' || a.id === f.ativo.value));
  const soma = l => l.reduce((s, r) => s + r.min, 0);
  const validos = () => f.de.value && f.ate.value && f.de.value <= f.ate.value;
  const util = d => { const s = new Date(d + 'T12:00:00Z').getUTCDay(); return s !== 0 && s !== 6; };
  function dias() { const l = []; if (validos()) for (let d = f.de.value; d <= f.ate.value && d <= FIM; d = somaDias(d, 1)) l.push(d); return l; }
  const previsto = () => dias().filter(util).length * TURNO * noFiltro().length;
  function agrupar(l, chave) {
    const m = new Map();
    for (const r of l) { if (!m.has(r[chave])) m.set(r[chave], { nome: r[chave], v: 0, paradas: [] }); const g = m.get(r[chave]); g.v += r.min; g.paradas.push(r); }
    return [...m.values()].sort((a, b) => b.v - a.v);
  }
  const minutos = n => `${num(n)} min`;
  const falhas = n => vezes(n, 'parada', 'paradas');
  const comNome = id => { const a = ativos.find(x => x.id === id); return `${a.id}, ${a.nome.toLowerCase()} da ${a.linha}`; };

  /* ---------- tabelas ---------- */

  const COLUNAS = [{ t: 'Ordem' }, { t: 'Data', f: data }, { t: 'Linha' }, { t: 'Ativo' }, { t: 'Equipamento' }, { t: 'Causa' }, { t: 'Minutos', n: 1, f: num }];
  const registro = r => [r.ordem, r.dia, r.linha, r.id, r.nome, r.causa, r.min];
  const registros = (l, mais) => tabela({ colunas: COLUNAS, linhas: l.map(registro), ordem: [1, -1], descreve: 'parada', plural: 'paradas', ...mais });
  const abrir = (titulo, l) => l.length && janela({ titulo, sub: `${falhas(l.length)}, ${minutos(soma(l))}`, corpo: registros(l) });
  const ranking = (grupos, nome = g => g.nome, total) => barras({ itens: grupos.map(g => ({ ...g, nome: nome(g) })), valor: minutos, parte: true, total, abrir: i => abrir(nome(grupos[i]), grupos[i].paradas) });

  function salvar() { memoria.gravar(CHAVE, JSON.stringify(Object.fromEntries(planos.map(p => [p.ordem, p.feita])))); }
  function alternar(p) {
    p.feita = !p.feita; salvar();
    document.querySelector('dialog[open]')?.close();
    sistema.desenhar();
    avisar(p.feita ? `${p.ordem} concluída.` : `${p.ordem} reaberta.`);
  }
  const agenda = (l, mais) => tabela({
    colunas: [{ t: 'Ordem' }, { t: 'Data', f: data }, { t: 'Ativo' }, { t: 'Equipamento' }, { t: 'Atividade' }, { t: 'Situação' }, { t: 'Ação' }],
    linhas: l.map(p => [p.ordem, p.dia, p.id, p.nome, p.tarefa, p.feita ? estado('Concluída', 'ok') : estado('Pendente', 'critico'),
      { v: '', el: () => h('button', { classe: 'botao', type: 'button', onclick: () => alternar(p) }, p.feita ? 'Reabrir' : 'Concluir') }]),
    ordem: [1, -1], descreve: 'preventiva', plural: 'preventivas', ...mais });

  /* ---------- mapa de paradas: equipamento na linha, dia na coluna ---------- */

  function mapa(l) {
    const porMes = dias().length > 45;
    const cols = [...new Set(dias().filter(d => porMes || util(d)).map(d => porMes ? d.slice(0, 7) : d))];
    const itens = [...noFiltro()].sort((a, b) => a.linha.localeCompare(b.linha) || a.id.localeCompare(b.id));
    const celula = (a, c) => l.filter(r => r.id === a.id && r.dia.startsWith(c));
    const maior = Math.max(1, ...itens.flatMap(a => cols.map(c => soma(celula(a, c)))));
    const tom = v => v ? `color-mix(in oklab, var(--serie) ${Math.round(22 + 78 * v / maior)}%, var(--fundo))` : 'var(--campo)';
    const grade = h('table', { classe: 'mapa' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Equipamento'), cols.map(c => h('th', { scope: 'col' }, porMes ? dataCurta(c) : String(partes(c)[2]))), h('th', { scope: 'col', classe: 'n' }, 'Total'))),
      h('tbody', {}, itens.map(a => h('tr', {}, h('th', { scope: 'row' }, `${a.id} ${a.nome}`),
        cols.map(c => { const g = celula(a, c), v = soma(g); return h('td', {}, v
          ? h('button', { type: 'button', estilo: `background:${tom(v)}`, title: `${a.id}, ${porMes ? dataCurta(c) : data(c)}: ${minutos(v)}`, 'aria-label': `${a.id}, ${porMes ? dataCurta(c) : data(c)}: ${minutos(v)}`, onclick: () => abrir(`${a.id}, ${porMes ? MES[partes(c)[1] - 1] : data(c)}`, g) })
          : h('span', { estilo: `background:${tom(0)}` })); }),
        h('td', { classe: 'n' }, num(soma(l.filter(r => r.id === a.id))))))));
    return h('div', { classe: 'rolagem' }, grade);
  }

  function evolucao(l, altura) {
    const porMes = dias().length > 45;
    const chaves = [...new Set(dias().map(d => porMes ? d.slice(0, 7) : d))];
    const itens = chaves.map(c => { const g = l.filter(r => r.dia.startsWith(c)); return { curto: porMes ? dataCurta(c) : String(partes(c)[2]), titulo: porMes ? `${MES[partes(c)[1] - 1]} de 2026` : `${diaDaSemana(c)}, ${data(c)}`, v: soma(g), paradas: g }; });
    return painel({ titulo: 'Minutos parados', sub: porMes ? 'Soma de cada mês.' : 'Soma de cada dia. Fins de semana não têm operação prevista.',
      corpo: l.length ? colunas({ rotulo: 'Minutos parados', itens, altura, eixo: num, valor: minutos, abrir: i => abrir(itens[i].titulo, itens[i].paradas) }) : EG.vazio(),
      dados: { colunas: [{ t: 'Período' }, { t: 'Minutos', n: 1, f: num }], linhas: itens.map(i => [i.titulo, i.v]), descreve: 'linha', plural: 'linhas' } });
  }

  /* ---------- telas ---------- */

  function indicadores() {
    const a = atuais(), b = preventivas(), t = soma(a), s = previsto(), feitas = b.filter(p => p.feita).length;
    return [
      { nome: 'Disponibilidade', valor: s ? pct(100 * (s - t) / s, 2) : 'Sem base', nota: 'Tempo operando' },
      { nome: 'Tempo parado', valor: minutos(t), nota: falhas(a.length) },
      { nome: 'MTBF', valor: a.length ? dec((s - t) / a.length / 60) + ' h' : 'Sem falha', nota: 'Entre falhas' },
      { nome: 'MTTR', valor: a.length ? dec(t / a.length) + ' min' : 'Sem falha', nota: 'Para reparar' },
      { nome: 'Preventivas', valor: b.length ? pct(100 * feitas / b.length, 0) : 'Nenhuma', nota: `${feitas} de ${b.length} feitas` },
      { nome: 'Ativos', valor: num(noFiltro().length), nota: 'Nos filtros' }
    ];
  }
  const nada = 'Nenhuma parada com esses filtros.';
  const parte = (g, l) => pct(100 * g.v / soma(l), 0);

  const abas = [
    { id: 'geral', nome: 'Visão geral', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return nada;
        const l = agrupar(a, 'linha')[0], c = agrupar(a, 'causa')[0];
        return `${minutos(soma(a))} parados em ${vezes(a.length, 'ocorrência', 'ocorrências')}. ` + (f.linha.value === 'Todas' && f.ativo.value === 'Todos' ? `A ${l.nome} responde por ${parte(l, a)} desse tempo` : `A causa principal é ${c.nome.toLowerCase()}, com ${parte(c, a)} do tempo`) + (f.linha.value === 'Todas' && f.ativo.value === 'Todos' ? `, e a causa que mais para é ${c.nome.toLowerCase()}.` : '.');
      },
      ver() {
        const a = atuais();
        return dupla(
          h('div', {}, painel({ titulo: 'Quando cada máquina parou', sub: 'Quanto mais escuro, mais minutos. Clique para abrir as ordens.', corpo: a.length ? mapa(a) : EG.vazio() }), evolucao(a, 270)),
          h('div', {}, painel({ titulo: 'Tempo parado por linha', sub: 'Clique para ver as ordens.', corpo: ranking(agrupar(a, 'linha')) }), painel({ titulo: 'Principais causas', corpo: ranking(agrupar(a, 'causa')) }),
            painel({ titulo: 'Ativos que mais param', corpo: ranking(agrupar(a, 'id').slice(0, 4), g => `${g.nome} ${g.paradas[0].nome}`, soma(a)) })));
      } },

    { id: 'paradas', nome: 'Paradas e falhas', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return nada;
        const g = agrupar(a, 'causa'); let ac = 0, n = 0; while (ac < .7 * soma(a)) ac += g[n++].v;
        return `${g[0].nome} é a causa que mais para: ${minutos(g[0].v)}, ${parte(g[0], a)} do total. ` + (n < g.length ? `${n === 1 ? 'Sozinha, ela explica' : `As ${n} primeiras causas explicam`} ${pct(100 * ac / soma(a), 0)} do tempo perdido.` : '');
      },
      ver() {
        const a = atuais(), t = soma(a); let ac = 0;
        return [evolucao(a), duplaIgual(painel({ titulo: 'Causas em ordem de impacto', corpo: ranking(agrupar(a, 'causa')) }),
          painel({ titulo: 'Pareto de falhas', corpo: tabela({ colunas: [{ t: 'Causa' }, { t: 'Minutos', n: 1, f: num }, { t: 'Participação', n: 1, f: pct }, { t: 'Acumulado', n: 1, f: pct }], linhas: agrupar(a, 'causa').map(g => [g.nome, g.v, 100 * g.v / t, 100 * (ac += g.v) / t]), ordem: [1, -1] }) }))];
      } },

    { id: 'criticos', nome: 'Equipamentos críticos', indicadores,
      leitura() {
        const a = atuais(); if (!a.length) return nada;
        const g = agrupar(a, 'id')[0];
        return `${comNome(g.nome)}, lidera com ${minutos(g.v)} em ${falhas(g.paradas.length)}.`;
      },
      ver() {
        const a = atuais();
        return [painel({ titulo: 'Ranking de ativos', sub: 'Reincidência é a repetição da mesma causa no mesmo ativo, dentro do período.', corpo: tabela({
          colunas: [{ t: 'Ativo' }, { t: 'Equipamento' }, { t: 'Linha' }, { t: 'Falhas', n: 1 }, { t: 'Tempo parado', n: 1, f: minutos }, { t: 'MTTR', n: 1, f: n => n ? dec(n) + ' min' : 'Sem falha' }, { t: 'Reincidências', n: 1 }],
          linhas: noFiltro().map(x => { const l = a.filter(r => r.id === x.id); return [x.id, x.nome, x.linha, l.length, soma(l), l.length ? soma(l) / l.length : 0, l.length - new Set(l.map(r => r.causa)).size]; }), ordem: [4, -1], descreve: 'ativo', plural: 'ativos' }) }),
        painel({ titulo: 'Detalhar por ativo', sub: 'Clique para abrir as ordens de cada equipamento.', corpo: ranking(agrupar(a, 'id'), g => `${g.nome} ${g.paradas[0].nome}`) })];
      } },

    { id: 'preventivas', nome: 'Preventivas', indicadores,
      leitura() {
        const b = preventivas(); if (!b.length) return 'Nenhuma preventiva programada com esses filtros.';
        const falta = b.filter(p => !p.feita).length;
        return falta ? `${b.length - falta} de ${b.length} preventivas concluídas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.` : `Todas as ${b.length} preventivas do período foram concluídas.`;
      },
      ver: () => painel({ titulo: 'Plano preventivo', sub: 'Conclua ou reabra uma ordem para ver os indicadores mudarem.', corpo: agenda(preventivas(), { busca: true }) }) },

    { id: 'ordens', nome: 'Ordens de manutenção', indicadores,
      leitura: () => `${vezes(atuais().length, 'ordem corretiva', 'ordens corretivas')} e ${vezes(preventivas().length, 'preventiva', 'preventivas')} no período.`,
      ver: () => [painel({ titulo: 'Corretivas', corpo: registros(atuais(), { porPagina: 8 }) }), painel({ titulo: 'Preventivas', corpo: agenda(preventivas(), { porPagina: 8 }) })] },

    { id: 'calendario', nome: 'Calendário',
      leitura: () => validos() ? `Preventivas de ${MES[partes(f.de.value)[1] - 1]} de 2026. Em amarelo, os dias com pendência.` : 'Escolha um período válido.',
      ver() {
        if (!validos()) return EG.vazio();
        const mes = f.de.value.slice(0, 7), [ano, m] = partes(mes), b = preventivas();
        const casas = Array.from({ length: new Date(Date.UTC(ano, m - 1, 1)).getUTCDay() }, () => h('div', { classe: 'dia fora' }));
        for (let d = 1; d <= new Date(ano, m, 0).getDate(); d++) {
          const k = `${mes}-${String(d).padStart(2, '0')}`, l = b.filter(p => p.dia === k), falta = l.some(p => !p.feita);
          casas.push(h('div', { classe: 'dia' + (l.length ? '' : ' livre') }, String(d), l.length ? h('button', { type: 'button', classe: falta ? 'pendente' : null, onclick: () => janela({ titulo: data(k), sub: vezes(l.length, 'preventiva', 'preventivas'), corpo: agenda(l) }) }, String(l.length), h('span', {}, l.length === 1 ? ' ordem' : ' ordens')) : null));
        }
        while (casas.length % 7) casas.push(h('div', { classe: 'dia fora' }));
        return painel({ titulo: `${MES[m - 1][0].toUpperCase()}${MES[m - 1].slice(1)} de ${ano}`, sub: 'O calendário segue o mês da data inicial do filtro.', corpo: h('div', { classe: 'calendario' }, ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(s => h('div', { classe: 'semana' }, s)), casas) });
      } },

    { id: 'historico', nome: 'Histórico', indicadores,
      leitura: () => { const a = atuais(); return a.length ? `${falhas(a.length)} no período. Busque por ordem, ativo, linha ou causa.` : nada; },
      ver: () => painel({ titulo: 'Histórico de paradas', corpo: registros(atuais(), { busca: true }) }) }
  ];

  /* ---------- filtros ---------- */

  function filtros(redesenhar) {
    f.de = dia('de', '2026-12-01', redesenhar);
    f.ate = dia('ate', FIM, redesenhar);
    f.linha = lista('linha', ['Todas', 'Linha A', 'Linha B', 'Linha C'], redesenhar);
    f.ativo = lista('ativo', ['Todos', ...[...ativos].sort((a, b) => a.id.localeCompare(b.id)).map(a => [a.id, `${a.id} ${a.nome}`])], redesenhar);
    return h('div', { classe: 'filtros', role: 'group', 'aria-label': 'Filtros' }, campo('De', f.de), campo('Até', f.ate), campo('Linha', f.linha), campo('Ativo', f.ativo));
  }

  const sistema = iniciar({
    id: 'manutencao', nome: 'EG Maintenance', abas, filtros,
    rodape: 'Dados fictícios de 2026, até 14 de dezembro. Preventivas concluídas ou reabertas ficam salvas só neste navegador.',
    textoRestaurar: 'As preventivas concluídas ou reabertas neste navegador voltam ao estado inicial.',
    avisos() {
      const l = [], falta = preventivas().filter(p => !p.feita).length, a = atuais();
      if (falta) l.push(['Preventivas pendentes', `${vezes(falta, 'ordem aguarda', 'ordens aguardam')} conclusão.`, 3]);
      if (a.length) l.push(['Paradas registradas', `${falhas(a.length)}, ${minutos(soma(a))} no total.`, 1]);
      return l;
    },
    exportar(i) {
      if (['preventivas', 'calendario'].includes(abas[i].id)) return { nome: 'EG-Maintenance-preventivas', linhas: [['Ordem', 'Data', 'Ativo', 'Equipamento', 'Atividade', 'Situação'], ...preventivas().map(p => [p.ordem, data(p.dia), p.id, p.nome, p.tarefa, p.feita ? 'Concluída' : 'Pendente'])] };
      return { nome: 'EG-Maintenance-paradas', linhas: [['Ordem', 'Data', 'Linha', 'Ativo', 'Equipamento', 'Causa', 'Minutos'], ...atuais().map(r => [r.ordem, data(r.dia), r.linha, r.id, r.nome, r.causa, r.min])] };
    },
    restaurar: () => memoria.apagar(CHAVE),
    passeio: ['Um sistema para enxergar onde a linha para e por quê. Tudo aqui é simulado, pode mexer à vontade.', 'Disponibilidade, tempo parado, MTBF, MTTR e preventivas.', 'Escolha período, linha e equipamento.', 'Paradas, equipamentos críticos, preventivas, ordens, calendário e histórico.']
  });
})();
