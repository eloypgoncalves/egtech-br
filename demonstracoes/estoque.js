/* EG Inventory: estoque simulado. O que for alterado fica salvo neste navegador. */
(() => {
  'use strict';
  const { h, brl, num, dec, pct, vezes, data, dataCurta, diaDaSemana, somaDias,
    memoria, avisar, linhas, barras, tabela, painel, dupla, duplaIgual, estado, janela, campo, lista, iniciar } = EG;

  const CHAVE = 'eg-inventory-v9';

  /* ---------- dados iniciais ---------- */

  const CATALOGO = [
    ['Elétrica', 'Sensor indutivo', 'Relé industrial', 'Contator', 'Fusível 10A', 'Cabo de conexão', 'Disjuntor', 'Fonte 24V', 'Conector M12'],
    ['Mecânica', 'Rolamento', 'Correia', 'Acoplamento', 'Engrenagem', 'Bucha', 'Retentor', 'Parafuso', 'Polia'],
    ['Pneumática', 'Válvula', 'Cilindro', 'Mangueira', 'Filtro de ar', 'Regulador', 'Conexão', 'Silenciador', 'Manômetro']
  ];
  function inicial() {
    let semente = 913;
    const entre = (a, b) => { semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0; return a + semente % (b - a + 1); };
    const dois = n => String(n).padStart(2, '0');
    const products = [], moves = [];
    CATALOGO.forEach(([cat, ...nomes], g) => nomes.forEach((name, i) => {
      const id = String(1001 + g * 8 + i), min = entre(5, 18), qty = i % 4 === 0 ? entre(1, min) : entre(20, 85), cost = entre(12, 650) + entre(0, 99) / 100;
      products.push({ id, name, cat, qty, min, cost, barcode: '789000000' + id });
      let saldo = qty;
      for (let d = 14; d >= 1; d--) {
        if (entre(0, 3) === 0 || i === 7) continue;
        const type = entre(0, 2) === 0 ? 'Entrada' : 'Saída', q = entre(1, 9);
        if (type === 'Entrada' && q > saldo) continue;
        moves.push({ id, date: `2026-12-${dois(d)}T${dois(entre(8, 17))}:00`, type, q, cost, balance: saldo });
        saldo += type === 'Entrada' ? -q : q;
      }
    }));
    return { products, moves: moves.sort((a, b) => b.date.localeCompare(a.date)) };
  }

  let base;
  try { base = JSON.parse(memoria.ler(CHAVE)) || inicial(); } catch { base = inicial(); }
  function salvar() { if (!memoria.gravar(CHAVE, JSON.stringify(base))) avisar('Este navegador não deixou salvar. A alteração vale só até fechar a página.'); }

  /* ---------- contas ---------- */

  const f = {};
  const soma = (l, conta) => l.reduce((s, x) => s + conta(x), 0);
  const critico = p => p.qty <= p.min;
  const valorDe = p => p.qty * p.cost;
  const repor = p => Math.max(0, p.min * 2 - p.qty);
  const material = id => base.products.find(p => p.id === id);
  function atuais() {
    const termo = f.busca.value.trim().toLowerCase();
    return base.products.filter(p => `${p.id} ${p.name} ${p.barcode}`.toLowerCase().includes(termo) &&
      (f.categoria.value === 'Todas' || p.cat === f.categoria.value) && (f.situacao.value === 'Todas' || f.situacao.value === (critico(p) ? 'Crítico' : 'Normal')));
  }
  function movimentos(itens = atuais()) { const ids = new Set(itens.map(p => p.id)); return base.moves.filter(m => ids.has(m.id)); }
  function agrupar(l, chave, conta) { const m = new Map(); for (const x of l) m.set(chave(x), (m.get(chave(x)) || 0) + conta(x)); return [...m].map(([nome, v]) => ({ nome, v })).sort((a, b) => b.v - a.v); }
  const unidades = n => vezes(n, 'unidade', 'unidades');
  const quando = iso => `${data(iso.slice(0, 10))} ${iso.slice(11, 16)}`;

  /* ---------- tabelas ---------- */

  const COLUNAS = [{ t: 'Código' }, { t: 'Material' }, { t: 'Categoria' }, { t: 'Saldo', n: 1, f: num }, { t: 'Mínimo', n: 1, f: num }, { t: 'Custo', n: 1, f: brl }, { t: 'Valor', n: 1, f: brl }, { t: 'Situação' }];
  const ficha = p => [p.id, { v: p.name, el: () => h('button', { classe: 'ligacao', type: 'button', onclick: () => editar(p) }, p.name) }, p.cat, p.qty, p.min, p.cost, valorDe(p), critico(p) ? estado('Crítico', 'critico') : estado('Normal', 'ok')];
  const deMateriais = (l, mais) => tabela({ colunas: COLUNAS, linhas: l.map(ficha), ordem: [0, 1], descreve: 'material', plural: 'materiais', ...mais });

  /* ---------- cadastro ---------- */

  const entrada = (rotulo, id, valor, extra) => h('label', {}, rotulo, h('input', { classe: 'entrada', id, value: valor, required: true, ...extra }));
  function editar(p) {
    const recado = h('p', { classe: 'recado erro inteiro', role: 'alert' });
    const v = id => document.getElementById(id).value.trim();
    janela({ titulo: p ? p.name : 'Novo material', sub: p ? `Código ${p.id}, ${unidades(p.qty)} em estoque.` : 'O saldo começa em zero e muda pelas movimentações.',
      corpo: fechar => h('form', { classe: 'formulario', novalidate: true, onsubmit: ev => {
        ev.preventDefault();
        const novo = { id: v('m-codigo'), name: v('m-nome'), cat: v('m-categoria'), barcode: v('m-barras'), min: Number(v('m-minimo')), cost: Number(v('m-custo').replace(',', '.')) };
        if (!novo.id || !novo.name || !novo.cat || !novo.barcode) { recado.textContent = 'Preencha código, descrição, categoria e código de barras.'; return; }
        if (!Number.isInteger(novo.min) || novo.min < 0 || !Number.isFinite(novo.cost) || novo.cost < 0) { recado.textContent = 'O mínimo deve ser um número inteiro e o custo, um valor positivo.'; return; }
        if (base.products.some(x => x !== p && (x.id === novo.id || x.barcode === novo.barcode))) { recado.textContent = 'Já existe um material com esse código ou código de barras.'; return; }
        if (p) Object.assign(p, novo); else base.products.push({ ...novo, qty: 0 });
        salvar(); categorias(); fechar(); sistema.desenhar();
        avisar(p ? 'Material atualizado.' : 'Material cadastrado.');
      } },
        entrada('Código', 'm-codigo', p?.id ?? '', { readonly: !!p }), entrada('Descrição', 'm-nome', p?.name ?? ''), entrada('Categoria', 'm-categoria', p?.cat ?? ''),
        entrada('Código de barras', 'm-barras', p?.barcode ?? '', { inputmode: 'numeric' }), entrada('Estoque mínimo', 'm-minimo', p?.min ?? 0, { inputmode: 'numeric' }),
        entrada('Custo unitário em reais', 'm-custo', String(p?.cost ?? 0).replace('.', ','), { inputmode: 'decimal' }), recado,
        h('button', { classe: 'botao forte', type: 'submit' }, 'Salvar material')) });
  }

  /* ---------- movimentação ---------- */

  function movimentar() {
    const recado = h('p', { classe: 'recado inteiro', role: 'status' });
    const dizer = (texto, erro) => { recado.textContent = texto; recado.classList.toggle('erro', !!erro); };
    const item = h('select', { classe: 'entrada', id: 'mov-material', onchange: () => mostrar() }, base.products.map(p => h('option', { value: p.id }, `${p.id}, ${p.name}`)));
    const tipo = h('select', { classe: 'entrada', id: 'mov-tipo' }, h('option', {}, 'Entrada'), h('option', {}, 'Saída'));
    const qtd = h('input', { classe: 'entrada', id: 'mov-qtd', inputmode: 'numeric', value: 1 });
    const saldo = h('p', { classe: 'saldo' });
    const mostrar = () => { const p = material(item.value); saldo.replaceChildren(h('b', {}, p.name), ` tem ${unidades(p.qty)} em estoque. O mínimo é ${num(p.min)}. Código de barras ${p.barcode}.`); };
    const codigo = h('input', { classe: 'entrada', id: 'mov-codigo', inputmode: 'numeric', placeholder: 'Ex.: 1009 ou 7890000001009', onkeydown: ev => { if (ev.key === 'Enter') { ev.preventDefault(); localizar(); } } });
    function localizar() {
      const p = base.products.find(x => x.barcode === codigo.value.trim() || x.id === codigo.value.trim());
      if (!p) return dizer('Nenhum material com esse código. Confira os números ou cadastre o material.', true);
      item.value = p.id; mostrar(); dizer(`${p.name} localizado.`); qtd.focus(); qtd.select();
    }
    mostrar();
    return [painel({ titulo: 'Registrar movimentação', sub: 'O campo de código aceita digitação ou leitor de código de barras que funcione como teclado.', corpo: h('div', {},
      h('div', { classe: 'formulario' }, h('label', {}, 'Código de barras ou SKU', codigo), h('button', { classe: 'botao', type: 'button', onclick: localizar }, 'Localizar')),
      h('form', { classe: 'formulario', estilo: 'margin-top:22px', novalidate: true, onsubmit: ev => {
        ev.preventDefault();
        const p = material(item.value), q = Number(qtd.value);
        if (!Number.isInteger(q) || q < 1) return dizer('A quantidade deve ser um número inteiro, a partir de 1.', true);
        if (tipo.value === 'Saída' && q > p.qty) return dizer(`Saldo insuficiente: há ${unidades(p.qty)} de ${p.name}.`, true);
        p.qty += tipo.value === 'Entrada' ? q : -q;
        const agora = new Date(), local = new Date(agora - agora.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
        base.moves.unshift({ id: p.id, date: local, type: tipo.value, q, cost: p.cost, balance: p.qty });
        salvar();
        avisar(`${tipo.value} registrada: ${unidades(q)} de ${p.name}. Saldo atual: ${num(p.qty)}.`);
        sistema.desenhar();
      } },
        h('label', {}, 'Material', item), h('label', {}, 'Operação', tipo), h('label', {}, 'Quantidade', qtd),
        h('div', { classe: 'inteiro' }, saldo), recado, h('button', { classe: 'botao forte', type: 'submit' }, 'Registrar movimentação'))) }),
    painel({ titulo: 'Últimas movimentações', corpo: historico(base.moves.slice(0, 8)) })];
  }
  const historico = (l, mais) => tabela({ colunas: [{ t: 'Data', f: quando }, { t: 'Código' }, { t: 'Material' }, { t: 'Tipo' }, { t: 'Quantidade', n: 1 }, { t: 'Saldo após', n: 1 }, { t: 'Valor', n: 1, f: brl }],
    linhas: l.map(m => [m.date, m.id, material(m.id)?.name || m.id, m.type, m.q, m.balance, m.q * m.cost]), descreve: 'movimentação', plural: 'movimentações', ...mais });

  /* ---------- telas ---------- */

  function curvaABC(l) {
    const total = soma(l, valorDe); let acumulado = 0;
    return [...l].sort((a, b) => valorDe(b) - valorDe(a)).map(p => { const classe = acumulado < .8 * total ? 'A' : acumulado < .95 * total ? 'B' : 'C'; acumulado += valorDe(p); return { p, classe, parte: total ? acumulado / total * 100 : 0 }; });
  }
  const nada = 'Nenhum material com esses filtros.';

  const abas = [
    { id: 'geral', nome: 'Visão geral',
      indicadores() {
        const a = atuais(), c = a.filter(critico);
        return [{ nome: 'Valor em estoque', valor: brl(soma(a, valorDe)), nota: 'Custo cadastrado vezes saldo' }, { nome: 'Materiais', valor: num(a.length), nota: 'Códigos com os filtros atuais' },
          { nome: 'Estoque crítico', valor: num(c.length), nota: 'No mínimo ou abaixo dele' }, { nome: 'Unidades', valor: num(soma(a, p => p.qty)), nota: 'Saldo atual somado' }];
      },
      leitura() {
        const a = atuais(); if (!a.length) return nada;
        const c = a.filter(critico).sort((x, y) => x.qty / x.min - y.qty / y.min);
        if (!c.length) return `Todos os ${a.length} materiais estão acima do mínimo.`;
        return `${c.length} de ${vezes(a.length, 'material', 'materiais')} ${c.length === 1 ? 'está' : 'estão'} no mínimo ou abaixo dele. O caso mais apertado é ${c[0].name}: ${unidades(c[0].qty)} para um mínimo de ${c[0].min}.`;
      },
      ver() {
        const a = atuais(), m = movimentos(a), c = a.filter(critico).sort((x, y) => x.qty / x.min - y.qty / y.min);
        const dias = [...new Set(m.map(x => x.date.slice(0, 10)))].sort().filter(d => d >= '2026-12-01' && d <= '2026-12-14');
        const todos = []; if (dias.length) for (let d = dias[0]; d <= dias[dias.length - 1]; d = somaDias(d, 1)) todos.push(d);
        const doDia = (d, tipo) => soma(m.filter(x => x.date.startsWith(d) && x.type === tipo), x => x.q);
        const fluxo = todos.map(d => ({ curto: dataCurta(d), titulo: `${diaDaSemana(d)}, ${data(d)}`, v: [doDia(d, 'Saída'), doDia(d, 'Entrada')] }));
        return [dupla(
          h('div', {},
            painel({ titulo: 'Entradas e saídas por dia', sub: 'Unidades movimentadas de 1 a 14 de dezembro.', corpo: linhas({ rotulo: 'Entradas e saídas por dia', itens: fluxo, series: [{ nome: 'Saídas', cor: 'var(--serie)' }, { nome: 'Entradas', cor: 'var(--serie-2)' }], eixo: num, valor: unidades }),
              dados: { colunas: [{ t: 'Dia' }, { t: 'Saídas', n: 1 }, { t: 'Entradas', n: 1 }], linhas: fluxo.map(i => [i.titulo, ...i.v]), descreve: 'dia', plural: 'dias' } })),
          h('div', {},
            painel({ titulo: 'Saldo contra o mínimo', sub: 'A barra cheia seria o mínimo cadastrado.', corpo: c.length ? barras({ itens: c.map(p => ({ nome: p.name, v: p.qty / p.min, texto: `${p.qty} de ${p.min}` })), maximo: 1, abrir: i => editar(c[i]) }) : EG.vazio('Nada abaixo do mínimo.') }))),
        duplaIgual(painel({ titulo: 'Valor por categoria', sub: 'Quanto dinheiro está parado em cada grupo.', corpo: barras({ itens: agrupar(a, p => p.cat, valorDe), valor: brl, parte: true }) }),
          painel({ titulo: 'Fluxo do período', sub: 'Soma das unidades movimentadas.', corpo: barras({ itens: [{ nome: 'Saídas', v: soma(m.filter(x => x.type === 'Saída'), x => x.q) }, { nome: 'Entradas', v: soma(m.filter(x => x.type === 'Entrada'), x => x.q) }], valor: unidades }) })),
        painel({ titulo: 'Materiais que precisam de atenção', corpo: c.length ? deMateriais(c) : EG.vazio('Nenhum material crítico com esses filtros.') })];
      } },

    { id: 'materiais', nome: 'Materiais',
      leitura: () => { const a = atuais(); return a.length ? `${vezes(a.length, 'material cadastrado', 'materiais cadastrados')} em ${vezes(new Set(a.map(p => p.cat)).size, 'categoria', 'categorias')}. Clique no nome para editar.` : nada; },
      ver: () => [h('p', { estilo: 'margin-bottom:26px' }, h('button', { classe: 'botao forte', type: 'button', onclick: () => editar() }, 'Cadastrar material')), painel({ titulo: 'Cadastro de materiais', corpo: deMateriais(atuais(), { busca: true }) })] },

    { id: 'movimentar', nome: 'Movimentar estoque',
      leitura: () => 'Bipe o código de barras ou escolha o material. Uma saída só é aceita quando há saldo.',
      ver: movimentar },

    { id: 'historico', nome: 'Histórico',
      indicadores() {
        const m = movimentos(), e = m.filter(x => x.type === 'Entrada'), s = m.filter(x => x.type === 'Saída');
        return [{ nome: 'Entradas', valor: num(soma(e, x => x.q)), nota: 'Unidades' }, { nome: 'Saídas', valor: num(soma(s, x => x.q)), nota: 'Unidades' }, { nome: 'Registros', valor: num(m.length), nota: 'Entradas e saídas' }, { nome: 'Valor das saídas', valor: brl(soma(s, x => x.q * x.cost)), nota: 'Pelo custo no dia da saída' }];
      },
      leitura() {
        const m = movimentos(); if (!m.length) return 'Nenhuma movimentação com esses filtros.';
        const g = agrupar(m.filter(x => x.type === 'Saída'), x => x.id, x => x.q)[0];
        return g ? `O material que mais saiu foi ${material(g.nome)?.name}: ${unidades(g.v)}.` : 'Só houve entradas com esses filtros.';
      },
      ver: () => painel({ titulo: 'Todas as movimentações', corpo: historico(movimentos(), { busca: true, ordem: [0, -1] }) }) },

    { id: 'abc', nome: 'Análise ABC',
      leitura() {
        const l = curvaABC(atuais()); if (!l.length) return nada;
        const a = l.filter(x => x.classe === 'A');
        return `${vezes(a.length, 'material concentra', 'materiais concentram')} ${pct(a[a.length - 1].parte, 0)} do valor em estoque. São os itens da classe A, os que merecem contagem mais frequente.`;
      },
      ver() {
        const l = curvaABC(atuais()), total = soma(l, x => valorDe(x.p));
        const classes = ['A', 'B', 'C'].map(c => { const g = l.filter(x => x.classe === c); return { nome: `Classe ${c}, ${vezes(g.length, 'material', 'materiais')}`, v: soma(g, x => valorDe(x.p)) }; });
        return [painel({ titulo: 'Valor por classe', sub: 'A classe A vai até cruzar 80% do valor, a B até 95%, e a C fica com o restante.', corpo: total ? barras({ itens: classes, valor: brl, parte: true }) : EG.vazio() }),
          painel({ titulo: 'Classificação dos materiais', corpo: tabela({ colunas: [{ t: 'Código' }, { t: 'Material' }, { t: 'Classe' }, { t: 'Valor', n: 1, f: brl }, { t: 'Acumulado', n: 1, f: pct }], linhas: l.map(x => [x.p.id, x.p.name, x.classe, valorDe(x.p), x.parte]), busca: true, descreve: 'material', plural: 'materiais' }) })];
      } },

    { id: 'reposicao', nome: 'Reposição',
      indicadores() {
        const c = atuais().filter(critico);
        return [{ nome: 'Itens críticos', valor: num(c.length), nota: 'No mínimo ou abaixo dele' }, { nome: 'Reposição sugerida', valor: num(soma(c, repor)), nota: 'Unidades a comprar' }, { nome: 'Investimento estimado', valor: brl(soma(c, p => repor(p) * p.cost)), nota: 'Pelo custo cadastrado' }];
      },
      leitura() {
        const c = atuais().filter(critico); if (!c.length) return 'Nenhuma compra sugerida com esses filtros.';
        const caro = [...c].sort((x, y) => repor(y) * y.cost - repor(x) * x.cost)[0];
        return `Repor ${vezes(c.length, 'item crítico', 'itens críticos')} até o dobro do mínimo custa ${brl(soma(c, p => repor(p) * p.cost))}. A maior fatia é ${caro.name}, com ${brl(repor(caro) * caro.cost)}.`;
      },
      ver: () => painel({ titulo: 'Sugestão de compra', sub: 'Estoque alvo desta demonstração: duas vezes o mínimo cadastrado.', corpo: tabela({ colunas: [{ t: 'Código' }, { t: 'Material' }, { t: 'Saldo', n: 1 }, { t: 'Mínimo', n: 1 }, { t: 'Comprar', n: 1 }, { t: 'Investimento', n: 1, f: brl }], linhas: atuais().filter(critico).map(p => [p.id, p.name, p.qty, p.min, repor(p), repor(p) * p.cost]), ordem: [5, -1] }) }) },

    { id: 'giro', nome: 'Giro e inatividade',
      leitura() {
        const l = giro(); if (!l.length) return nada;
        const g = [...l].filter(x => x.giro !== null).sort((a, b) => b.giro - a.giro)[0], parados = l.filter(x => !x.ultima).length;
        return (g ? `${g.p.name} tem o maior giro: ${dec(g.giro)} vezes o estoque médio no período. ` : '') + (parados ? `${vezes(parados, 'material não teve', 'materiais não tiveram')} nenhuma movimentação.` : 'Todos os materiais tiveram movimento.');
      },
      ver: () => painel({ titulo: 'Giro e tempo parado', sub: 'Giro é a saída dividida pela média entre o saldo inicial e o final. O tempo parado conta desde a última movimentação.',
        corpo: tabela({ colunas: [{ t: 'Código' }, { t: 'Material' }, { t: 'Saídas', n: 1 }, { t: 'Giro', n: 1, f: n => n < 0 ? 'Sem base' : dec(n) }, { t: 'Última movimentação', f: x => x ? quando(x) : 'Sem registro' }, { t: 'Dias parado', n: 1, f: n => n < 0 ? 'Sem registro' : num(n) }],
          linhas: giro().map(x => [x.p.id, x.p.name, x.saidas, x.giro ?? -1, x.ultima || '', x.dias]), busca: true, ordem: [3, -1], descreve: 'material', plural: 'materiais' }) }) }
  ];

  function giro() {
    const m = movimentos();
    return atuais().map(p => {
      const meus = m.filter(x => x.id === p.id), saidas = soma(meus.filter(x => x.type === 'Saída'), x => x.q), entradas = soma(meus.filter(x => x.type === 'Entrada'), x => x.q);
      const media = (p.qty - entradas + saidas + p.qty) / 2, ultima = meus.map(x => x.date).sort().pop();
      return { p, saidas, giro: media > 0 ? saidas / media : null, ultima, dias: ultima ? Math.max(0, Math.floor((Date.now() - new Date(ultima)) / 864e5)) : -1 };
    });
  }

  /* ---------- filtros ---------- */

  function categorias() {
    const antes = f.categoria.value;
    f.categoria.replaceChildren(h('option', {}, 'Todas'), ...[...new Set(base.products.map(p => p.cat))].map(c => h('option', {}, c)));
    if ([...f.categoria.options].some(o => o.value === antes)) f.categoria.value = antes;
  }
  function filtros(redesenhar) {
    f.busca = h('input', { id: 'busca', type: 'search', placeholder: 'Código, descrição ou código de barras', oninput: redesenhar });
    f.categoria = lista('categoria', ['Todas'], redesenhar);
    f.situacao = lista('situacao', ['Todas', 'Crítico', 'Normal'], redesenhar);
    categorias();
    return h('div', { classe: 'filtros', role: 'group', 'aria-label': 'Filtros' }, campo('Material', f.busca, true), campo('Categoria', f.categoria), campo('Situação', f.situacao));
  }

  const sistema = iniciar({
    id: 'estoque', nome: 'EG Inventory', abas, filtros,
    rodape: 'Dados fictícios. O que você cadastrar ou movimentar fica salvo só neste navegador.',
    textoRestaurar: 'Materiais, saldos e movimentações voltam ao estado inicial. O que você cadastrou neste navegador será apagado.',
    avisos() {
      const c = atuais().filter(critico).length;
      return c ? [['Estoque crítico', `${vezes(c, 'material', 'materiais')} no mínimo ou abaixo dele.`, 5]] : [];
    },
    exportar(i) {
      const id = abas[i].id, v = n => n.toFixed(2).replace('.', ',');
      if (id === 'historico') return { nome: 'EG-Inventory-movimentacoes', linhas: [['Data', 'Código', 'Material', 'Tipo', 'Quantidade', 'Saldo após', 'Valor'], ...movimentos().map(m => [quando(m.date), m.id, material(m.id)?.name || m.id, m.type, m.q, m.balance, v(m.q * m.cost)])] };
      if (id === 'reposicao') return { nome: 'EG-Inventory-compras', linhas: [['Código', 'Material', 'Saldo', 'Mínimo', 'Comprar', 'Investimento'], ...atuais().filter(critico).map(p => [p.id, p.name, p.qty, p.min, repor(p), v(repor(p) * p.cost)])] };
      if (id === 'abc') return { nome: 'EG-Inventory-curva-abc', linhas: [['Código', 'Material', 'Classe', 'Valor', 'Acumulado (%)'], ...curvaABC(atuais()).map(x => [x.p.id, x.p.name, x.classe, v(valorDe(x.p)), v(x.parte)])] };
      return { nome: 'EG-Inventory-materiais', linhas: [['Código', 'Material', 'Categoria', 'Código de barras', 'Saldo', 'Mínimo', 'Custo', 'Valor', 'Situação'], ...atuais().map(p => [p.id, p.name, p.cat, p.barcode, p.qty, p.min, v(p.cost), v(valorDe(p)), critico(p) ? 'Crítico' : 'Normal'])] };
    },
    restaurar: () => memoria.apagar(CHAVE),
    passeio: ['Um sistema para controlar materiais, do cadastro à compra. Tudo aqui é simulado, pode mexer à vontade.', 'Valor parado, itens críticos e unidades em estoque.', 'Busque por código, nome ou código de barras e filtre por categoria ou situação.', 'Cadastro, movimentação, histórico, curva ABC, reposição e giro.']
  });
})();
