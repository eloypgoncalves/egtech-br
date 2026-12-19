/* EG Tech: peças comuns aos quatro sistemas de demonstração.
   Cada sistema tem o próprio arquivo com dados, filtros e telas; aqui ficam
   a moldura, os gráficos, as tabelas e as ferramentas. */

const EG = (() => {
  'use strict';

  const q = (seletor, raiz = document) => raiz.querySelector(seletor);

  /* ---------- elementos ---------- */

  const SVG = new Set(['svg', 'g', 'path', 'line', 'rect', 'circle', 'text', 'polyline', 'polygon', 'defs', 'linearGradient', 'stop']);

  function h(tag, atributos, ...filhos) {
    const el = SVG.has(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [nome, valor] of Object.entries(atributos || {})) {
      if (valor === null || valor === undefined || valor === false) continue;
      if (nome.startsWith('on')) el.addEventListener(nome.slice(2), valor);
      else if (nome === 'classe') el.setAttribute('class', valor);
      else if (nome === 'estilo') el.style.cssText = valor;
      else if (nome in el && typeof valor === 'boolean') el[nome] = valor;
      else el.setAttribute(nome, valor === true ? '' : valor);
    }
    for (const f of filhos.flat(Infinity)) if (f !== null && f !== undefined && f !== false) el.append(f);
    return el;
  }

  /* ---------- números e datas ---------- */

  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const num = n => n.toLocaleString('pt-BR');
  const dec = (n, casas = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  const pct = (n, casas = 1) => dec(n, casas) + '%';
  const vezes = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
  const brlCurto = n => n >= 1e6 ? `R$ ${dec(n / 1e6, 1)} mi` : n >= 1e3 ? `R$ ${dec(n / 1e3, 1)} mil` : `R$ ${dec(n, 0)}`;

  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const partes = iso => iso.split('-').map(Number);
  const data = iso => iso.split('-').reverse().join('/');
  const dataCurta = iso => { const [, m, d] = partes(iso); return d ? `${d} ${MESES[m - 1]}` : MESES[m - 1]; };
  const diaDaSemana = iso => SEMANA[new Date(iso + 'T12:00:00Z').getUTCDay()];
  const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const diasEntre = (de, ate) => Math.round((Date.parse(ate) - Date.parse(de)) / 864e5) + 1;

  /* ---------- memória do navegador ---------- */

  const memoria = {
    ler(chave) { try { return localStorage.getItem(chave); } catch { return null; } },
    gravar(chave, valor) { try { localStorage.setItem(chave, valor); return true; } catch { return false; } },
    apagar(chave) { try { localStorage.removeItem(chave); } catch { /* sem armazenamento */ } }
  };

  /* Dentro de outra página o navegador costuma bloquear impressão e download:
     nesse caso a exportação vira "copiar tabela". */
  const emQuadro = window.self !== window.top;
  const embutido = window.name === 'eg-embutido';

  /* ---------- recados e dicas ---------- */

  const bilhete = h('div', { classe: 'bilhete', role: 'status' });
  let prazo;
  function avisar(texto) {
    bilhete.textContent = texto;
    bilhete.classList.add('visivel');
    clearTimeout(prazo);
    prazo = setTimeout(() => bilhete.classList.remove('visivel'), 3600);
  }

  const dica = h('div', { classe: 'dica', 'aria-hidden': 'true' });
  function mostrarDica(x, y, titulo, linhas) {
    dica.replaceChildren(h('span', {}, titulo), ...linhas.map(l => linhas.length > 1
      ? h('div', {}, h('i', { estilo: `background:${l.cor}` }), h('b', {}, l.valor), h('span', {}, l.nome))
      : h('strong', {}, l.valor)));
    const l = dica.offsetWidth, a = dica.offsetHeight;
    const px = Math.min(innerWidth - l - 10, Math.max(10, x - l / 2));
    const py = y - a - 14 < 8 ? y + 20 : y - a - 14;
    dica.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`;
    dica.classList.add('visivel');
  }
  const esconderDica = () => dica.classList.remove('visivel');

  /* ---------- gráficos ---------- */

  function degraus(maximo, quantos = 4) {
    if (!(maximo > 0)) return [0, 1];
    const bruto = maximo / quantos, base = 10 ** Math.floor(Math.log10(bruto));
    const passo = [1, 2, 2.5, 5, 10].map(m => m * base).find(p => p >= bruto);
    const lista = [];
    for (let v = 0; v < maximo + passo * .999; v += passo) lista.push(+v.toFixed(6));
    return lista;
  }

  const observador = new ResizeObserver(entradas => {
    for (const e of entradas) if (e.contentRect.width && e.target._largura !== Math.round(e.contentRect.width)) {
      e.target._largura = Math.round(e.contentRect.width);
      e.target._desenhar(e.target._largura);
    }
  });
  function quadro(rotulo, desenhar) {
    const el = h('div', { classe: 'grafico', role: 'group', 'aria-label': rotulo });
    el._desenhar = largura => el.replaceChildren(desenhar(largura));
    observador.observe(el);
    return el;
  }

  function moldura(largura, altura, maximo, eixo) {
    const marcas = degraus(maximo);
    const topo = marcas[marcas.length - 1];
    const maior = Math.max(...marcas.map(v => eixo(v).length));
    const esq = Math.max(34, maior * 7.2 + 12), dir = 10, cima = 22, baixo = 30;
    const y = v => altura - baixo - v / topo * (altura - baixo - cima);
    const svg = h('svg', { viewBox: `0 0 ${largura} ${altura}`, height: altura, 'aria-hidden': 'true' },
      marcas.map(v => [
        h('line', { classe: v ? 'grade' : 'eixo', x1: esq, x2: largura - dir, y1: y(v), y2: y(v) }),
        h('text', { x: esq - 10, y: y(v) + 4.5, 'text-anchor': 'end' }, eixo(v))
      ]));
    return { svg, y, esq, dir, cima, baixo, largo: largura - esq - dir };
  }

  /* Linha do tempo com uma ou mais séries no mesmo eixo */
  function linhas({ rotulo, itens, series, eixo, valor, abrir, altura = 290 }) {
    if (!itens.length) return vazio();
    const caixa = h('div');
    if (series.length > 1) caixa.append(h('div', { classe: 'legenda' }, series.map(s => h('span', {}, h('i', { estilo: `background:${s.cor}` }), s.nome))));
    caixa.append(quadro(rotulo, largura => {
      const m = moldura(largura, altura, Math.max(...itens.flatMap(i => i.v)) * 1.04, eixo);
      const x = i => m.esq + (itens.length === 1 ? m.largo / 2 : 14 + i * (m.largo - 28) / (itens.length - 1));
      const salto = Math.ceil(itens.length * 56 / m.largo);
      itens.forEach((it, i) => {
        if (i % salto === 0) m.svg.append(h('text', { x: x(i), y: altura - 8, 'text-anchor': 'middle' }, it.curto));
      });
      series.forEach((s, k) => {
        const pts = itens.map((it, i) => `${x(i).toFixed(1)},${m.y(it.v[k]).toFixed(1)}`);
        if (series.length === 1) m.svg.append(h('polygon', { points: `${x(0)},${m.y(0)} ${pts.join(' ')} ${x(itens.length - 1)},${m.y(0)}`, fill: s.cor, 'fill-opacity': .1 }));
        m.svg.append(h('polyline', { classe: 'traco', points: pts.join(' '), stroke: s.cor }));
        if (itens.length <= 45) itens.forEach((it, i) => m.svg.append(h('circle', { classe: 'ponto', cx: x(i), cy: m.y(it.v[k]), r: 4.5, fill: s.cor })));
      });
      if (series.length === 1 && itens.length > 2) {
        const vs = itens.map(i => i.v[0]), alto = vs.indexOf(Math.max(...vs));
        const ancora = x(alto) > largura - 90 ? 'end' : x(alto) < m.esq + 60 ? 'start' : 'middle';
        m.svg.append(h('text', { classe: 'rotulo', x: x(alto), y: m.y(vs[alto]) - 12, 'text-anchor': ancora }, valor(vs[alto])));
      }
      const mira = h('line', { classe: 'mira', y1: m.cima - 8, y2: altura - m.baixo });
      m.svg.append(mira);
      let atual = -1;
      const focar = (i, ev) => {
        atual = i;
        mira.setAttribute('x1', x(i)); mira.setAttribute('x2', x(i)); mira.style.opacity = .5;
        const r = m.svg.getBoundingClientRect();
        mostrarDica(r.left + x(i), ev ? ev.clientY : r.top + m.y(itens[i].v[0]), itens[i].titulo, series.map((s, k) => ({ nome: s.nome, cor: s.cor, valor: valor(itens[i].v[k]) })));
      };
      const sair = () => { atual = -1; mira.style.opacity = 0; esconderDica(); };
      const perto = ev => {
        const r = m.svg.getBoundingClientRect();
        return Math.min(itens.length - 1, Math.max(0, Math.round((ev.clientX - r.left - m.esq - 14) / Math.max(1, (m.largo - 28) / Math.max(1, itens.length - 1)))));
      };
      m.svg.append(h('rect', {
        classe: 'alvo' + (abrir ? ' clica' : ''), x: m.esq, y: 0, width: m.largo, height: altura,
        tabindex: 0, role: 'button', 'aria-label': rotulo + '. Use as setas para percorrer e Enter para abrir os registros.',
        onpointermove: ev => focar(perto(ev), ev), onpointerleave: sair, onblur: sair,
        onclick: ev => abrir && (sair(), abrir(perto(ev))),
        onkeydown: ev => {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); focar(Math.min(itens.length - 1, Math.max(0, atual + (ev.key === 'ArrowRight' ? 1 : -1)))); }
          if (ev.key === 'Enter' && atual >= 0 && abrir) { const i = atual; sair(); abrir(i); }
        }
      }));
      m.svg.removeAttribute('aria-hidden');
      return m.svg;
    }));
    return caixa;
  }

  /* Colunas verticais; a maior fica destacada e rotulada */
  function colunas({ rotulo, itens, eixo, valor, abrir, altura = 290 }) {
    if (!itens.length) return vazio();
    return quadro(rotulo, largura => {
      const vs = itens.map(i => i.v), maior = Math.max(...vs), alto = vs.indexOf(maior);
      const m = moldura(largura, altura, maior * 1.04, eixo);
      const casa = m.largo / itens.length, larg = Math.min(24, casa - 2), raio = Math.min(4, larg / 3);
      const salto = Math.ceil(Math.max(...itens.map(i => i.curto.length)) * 9.4 / casa);
      itens.forEach((it, i) => {
        const cx = m.esq + casa * (i + .5), y0 = m.y(0), y1 = m.y(it.v), alt = y0 - y1;
        if (i % salto === 0) m.svg.append(h('text', { x: cx, y: altura - 8, 'text-anchor': 'middle' }, it.curto));
        if (it.v > 0) {
          const r = Math.min(raio, alt);
          m.svg.append(h('path', { classe: 'coluna' + (i === alto ? ' alta' : ''), d: `M${cx - larg / 2} ${y0}V${y1 + r}q0 ${-r} ${r} ${-r}h${larg - 2 * r}q${r} 0 ${r} ${r}V${y0}z` }));
        }
        const mostrar = ev => { const b = m.svg.getBoundingClientRect(); mostrarDica(ev && ev.clientX ? ev.clientX : b.left + cx, ev && ev.clientY ? ev.clientY : b.top + y1, it.titulo, [{ valor: valor(it.v) }]); };
        if (it.v > 0) m.svg.append(h('rect', {
          classe: 'alvo' + (abrir ? ' clica' : ''), x: cx - casa / 2, y: m.cima, width: casa, height: altura - m.cima - m.baixo,
          tabindex: 0, role: 'button', 'aria-label': `${it.titulo}: ${valor(it.v)}`,
          onpointermove: mostrar, onpointerleave: esconderDica, onfocus: () => mostrar(), onblur: esconderDica,
          onclick: () => abrir && (esconderDica(), abrir(i)), onkeydown: ev => { if (ev.key === 'Enter' && abrir) { esconderDica(); abrir(i); } }
        }));
      });
      const cx = m.esq + casa * (alto + .5);
      m.svg.append(h('text', { classe: 'rotulo', x: cx, y: m.y(maior) - 9, 'text-anchor': cx > largura - 60 ? 'end' : cx < m.esq + 40 ? 'start' : 'middle' }, valor(maior)));
      m.svg.removeAttribute('aria-hidden');
      return m.svg;
    });
  }

  /* Barras horizontais em ordem */
  function barras({ itens, valor, abrir, parte = false, maximo, total }) {
    if (!itens.length) return vazio();
    const topo = maximo || Math.max(1e-9, ...itens.map(i => i.v));
    const inteiro = total || itens.reduce((s, i) => s + i.v, 0);
    return h('div', { classe: 'barras' }, itens.map((it, i) => h(abrir ? 'button' : 'div', { classe: 'barra', type: abrir ? 'button' : null, onclick: abrir ? () => abrir(i) : null },
      h('span', { classe: 'nome' }, it.nome),
      h('b', {}, it.texto || valor(it.v), parte && inteiro ? h('small', {}, pct(100 * it.v / inteiro)) : null, it.nota ? h('small', {}, it.nota) : null),
      h('span', { classe: 'trilho' }, h('span', { classe: 'cheio', estilo: `width:${Math.max(0, 100 * it.v / topo).toFixed(2)}%` }))
    )));
  }

  const vazio = texto => h('p', { classe: 'vazio' }, texto || 'Nenhum registro com os filtros escolhidos. Amplie o período ou limpe um dos filtros.');

  /* ---------- tabelas ---------- */

  /* colunas: [{ t: título, n: numérica, f: formato }]; linhas: listas de valores.
     Um valor pode ser { v: para ordenar e buscar, el: elemento a exibir }. */
  function tabela({ colunas: cols, linhas: todas, busca = false, porPagina = 12, ordem = null, descreve = 'registro', plural = 'registros' }) {
    if (!todas.length) return vazio();
    let pagina = 0, col = ordem ? ordem[0] : -1, sentido = ordem ? ordem[1] : 1, termo = '';
    const cru = c => c !== null && typeof c === 'object' ? c.v : c;
    const mostra = (c, k) => c !== null && typeof c === 'object' ? c.el() : cols[k].f ? cols[k].f(c) : String(c);
    const corpo = h('tbody');
    const contagem = h('span', { classe: 'contagem', role: 'status' });
    const antes = h('button', { classe: 'botao', type: 'button', onclick: () => { pagina--; desenhar(); } }, 'Anterior');
    const depois = h('button', { classe: 'botao', type: 'button', onclick: () => { pagina++; desenhar(); } }, 'Próxima');
    const titulos = cols.map((c, i) => h('th', { classe: c.n ? 'n' : null, scope: 'col' },
      h('button', { type: 'button', title: 'Ordenar', onclick: () => { sentido = col === i ? -sentido : c.n ? -1 : 1; col = i; pagina = 0; desenhar(); } }, c.t)));
    function desenhar() {
      let linhas = termo ? todas.filter(l => l.some((c, k) => `${cru(c)} ${cols[k].f ? cols[k].f(cru(c)) : ''}`.toLowerCase().includes(termo))) : todas;
      if (col >= 0) linhas = [...linhas].sort((a, b) => { const x = cru(a[col]), y = cru(b[col]); return sentido * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'pt-BR', { numeric: true })); });
      titulos.forEach((t, i) => i === col ? t.setAttribute('aria-sort', sentido > 0 ? 'ascending' : 'descending') : t.removeAttribute('aria-sort'));
      const paginas = Math.max(1, Math.ceil(linhas.length / porPagina));
      pagina = Math.min(pagina, paginas - 1);
      corpo.replaceChildren(...linhas.slice(pagina * porPagina, (pagina + 1) * porPagina).map(l => h('tr', {}, l.map((c, k) => h('td', { classe: cols[k].n ? 'n' : null }, mostra(c, k))))));
      if (!linhas.length) corpo.append(h('tr', {}, h('td', { colspan: cols.length }, 'Nada encontrado para essa busca.')));
      contagem.textContent = vezes(linhas.length, descreve, plural) + (paginas > 1 ? `, página ${pagina + 1} de ${paginas}` : '');
      antes.disabled = !pagina; depois.disabled = pagina >= paginas - 1;
      antes.hidden = depois.hidden = paginas < 2;
    }
    const campo = busca && h('input', { classe: 'entrada busca', type: 'search', placeholder: 'Buscar nesta tabela', 'aria-label': 'Buscar nesta tabela', oninput: ev => { termo = ev.target.value.trim().toLowerCase(); pagina = 0; desenhar(); } });
    const alca = h('div', {},
      (busca || todas.length > porPagina) && h('div', { classe: 'ferramentas' }, campo, contagem, antes, depois),
      h('div', { classe: 'rolagem', tabindex: 0, role: 'region', 'aria-label': 'Tabela' }, h('table', {}, h('thead', {}, h('tr', {}, titulos)), corpo)));
    desenhar();
    return alca;
  }

  /* ---------- painéis ---------- */

  function painel({ titulo, sub, corpo, dados }) {
    const area = h('div', {}, corpo);
    let troca = null;
    if (dados && dados.linhas.length) {
      let emTabela = false;
      troca = h('button', { classe: 'ligacao', type: 'button', onclick: () => {
        emTabela = !emTabela;
        area.replaceChildren(emTabela ? tabela({ ...dados, porPagina: 15 }) : corpo);
        troca.textContent = emTabela ? 'Ver em gráfico' : 'Ver em tabela';
      } }, 'Ver em tabela');
    }
    return h('section', { classe: 'painel' }, h('header', {}, h('h2', {}, titulo), troca, sub && h('p', {}, sub)), area);
  }
  const dupla = (...paineis) => h('div', { classe: 'dupla' }, paineis);
  const duplaIgual = (...paineis) => h('div', { classe: 'dupla igual' }, paineis);
  const estado = (texto, tipo) => ({ v: texto, el: () => h('span', { classe: `estado ${tipo}` }, texto) });

  /* ---------- janelas ---------- */

  function janela({ titulo, sub, corpo, acoes, pequena, pergunta }) {
    const d = h('dialog', { classe: pequena ? 'pequena' : null, 'aria-label': titulo });
    const fechar = () => d.close();
    d.append(h('div', {},
      h('div', { classe: 'cabeca' }, h('div', {}, h('h2', {}, titulo), sub && h('p', {}, sub)), !pergunta && h('button', { classe: 'botao', type: 'button', onclick: fechar }, 'Fechar')),
      typeof corpo === 'function' ? corpo(fechar) : corpo,
      acoes && h('div', { classe: 'acoes' }, acoes(fechar))));
    d.addEventListener('click', ev => { if (ev.target === d) fechar(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  }
  function confirmar({ titulo, texto, sim, feito }) {
    janela({ titulo, sub: texto, pequena: true, pergunta: true, corpo: '', acoes: fechar => [
      h('button', { classe: 'botao forte', type: 'button', onclick: () => { fechar(); feito(); } }, sim),
      h('button', { classe: 'botao', type: 'button', onclick: fechar }, 'Cancelar')] });
  }

  /* ---------- moldura do sistema ---------- */

  const TODOS = [
    ['comercial', 'EG Commerce'], ['estoque', 'EG Inventory'],
    ['manutencao', 'EG Maintenance'], ['marketing', 'EG Marketing']
  ];

  function iniciar(cfg) {
    const tema = `eg-tema-${cfg.id}`, lidos = `eg-tour-v1-${cfg.id}-read`, gosto = `eg-dashboard-v1-${cfg.id}.html`;
    if (memoria.ler(tema) === 'escuro') document.documentElement.dataset.tema = 'escuro';
    document.body.classList.toggle('embutido', embutido);

    let aba = 0;
    let escolha = { hidden: [], layout: 'auto' };
    try { const p = JSON.parse(memoria.ler(gosto) || 'null'); if (p && Array.isArray(p.hidden)) escolha = p; } catch { /* preferência antiga ilegível */ }

    /* lateral */
    const menu = h('nav', { 'aria-label': 'Telas do sistema' }, cfg.abas.map((a, i) => h('button', { type: 'button', onclick: () => ir(i) }, a.nome)));
    const troca = h('details', { classe: 'troca' }, h('summary', {}, cfg.nome),
      h('ul', {}, TODOS.filter(t => t[0] !== cfg.id).map(([id, nome]) => h('li', {}, h('a', { href: `${id}.html` }, nome)))));
    const lateral = h('aside', { classe: 'lateral' },
      h(embutido ? 'span' : 'a', { classe: 'logo', href: embutido ? null : '../index.html' }, h('img', { src: '../assets/img/logo-claro.svg', alt: embutido ? 'EG Tech' : 'EG Tech, página inicial', width: 158, height: 30 })),
      troca, menu,
      !embutido && h('a', { classe: 'voltar', href: '../index.html#projetos' }, 'Voltar ao site'));

    /* topo */
    const conta = h('span', { classe: 'conta' });
    const sino = h('button', { classe: 'botao', type: 'button', onclick: abrirAvisos }, 'Avisos', conta);
    const rotuloExportar = emQuadro ? 'Copiar tabela' : 'Exportar CSV';
    const exportarBtn = h('button', { classe: 'botao forte exportar', type: 'button', onclick: exportar }, rotuloExportar);
    const item = (texto, acao, extra) => h('li', {}, h('button', { type: 'button', ...extra, onclick: () => { mais.open = false; acao(); } }, texto));
    const opPersonalizar = item('Personalizar indicadores', personalizar);
    const mais = h('details', { classe: 'mais' }, h('summary', { classe: 'botao' }, 'Opções'), h('ul', {},
      item(rotuloExportar, exportar, { classe: 'so-celular' }),
      opPersonalizar,
      item('Alternar tema claro e escuro', () => {
        const escuro = document.documentElement.dataset.tema !== 'escuro';
        if (escuro) document.documentElement.dataset.tema = 'escuro'; else delete document.documentElement.dataset.tema;
        memoria.gravar(tema, escuro ? 'escuro' : 'claro');
      }),
      item('Tela cheia', telaCheia),
      !emQuadro && item('Imprimir ou salvar em PDF', () => window.print()),
      item('Conhecer o sistema', passeio),
      item('Restaurar a demonstração', () => confirmar({
        titulo: 'Restaurar a demonstração?', texto: cfg.textoRestaurar || 'Metas, temas e preferências deste navegador voltam ao padrão.', sim: 'Restaurar',
        feito: () => { [tema, lidos, gosto].forEach(memoria.apagar); cfg.restaurar(); location.reload(); }
      }))));
    const topo = h('div', { classe: 'topo' },
      h('button', { classe: 'botao menu', type: 'button', 'aria-label': 'Mostrar ou esconder o menu', onclick: () => document.body.classList.toggle(innerWidth <= 860 ? 'com-lateral' : 'sem-lateral') }, h('i')),
      h('p', { classe: 'sobre' }, h('b', {}, cfg.nome), h('span', {}, ', demonstração com dados fictícios')),
      sino, exportarBtn, mais);

    const titulo = h('h1'), leitura = h('p');
    const indicadores = h('dl', { classe: 'indicadores' });
    const conteudo = h('div', { id: 'conteudo' });
    const filtros = cfg.filtros(() => desenhar());
    const palco = h('main', { classe: 'palco' }, topo,
      h('div', { classe: 'titulo' }, titulo, leitura), filtros, indicadores, conteudo,
      h('p', { classe: 'rodape' }, cfg.rodape));
    document.body.prepend(lateral, palco);
    document.body.append(dica, bilhete);

    function desenhar() {
      const a = cfg.abas[aba];
      esconderDica();
      titulo.textContent = a.nome;
      document.title = `${a.nome} | ${cfg.nome}`;
      [...menu.children].forEach((b, i) => i === aba ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
      leitura.textContent = a.leitura();
      let lista = a.indicadores ? a.indicadores() : [];
      const geral = aba === 0;
      if (geral) lista = lista.filter(k => !escolha.hidden.includes(k.nome));
      q('button', opPersonalizar).disabled = !geral;
      const n = geral && escolha.layout !== 'auto' ? +escolha.layout : lista.length > 4 && palco.clientWidth < 1080 ? 3 : lista.length;
      indicadores.hidden = !lista.length;
      indicadores.style.setProperty('--colunas', n);
      indicadores.classList.toggle('seis', n > 4);
      indicadores.replaceChildren(...lista.map((k, i) => h('div', { classe: 'indicador' + (i % n ? '' : ' primeiro') + (i >= n ? ' outra-linha' : '') },
        h('dt', {}, k.nome), h('dd', { classe: 'valor' }, k.valor),
        h('dd', { classe: 'nota' }, k.sentido && h('i', { classe: `seta ${k.sentido} ${k.bom ? 'bom' : 'ruim'}` }), k.nota))));
      caber();
      conteudo.replaceChildren(...[a.ver()].flat());
      contarAvisos();
    }
    /* Número comprido não invade o vizinho: a letra estreita até caber e, se ainda faltar espaço, diminui */
    function caber() {
      for (const v of indicadores.querySelectorAll('.valor')) {
        v.style.fontStretch = v.style.fontSize = '';
        for (let e = 95; e >= 70 && v.scrollWidth > v.clientWidth; e -= 5) v.style.fontStretch = e + '%';
        if (v.scrollWidth > v.clientWidth) v.style.fontSize = Math.floor(parseFloat(getComputedStyle(v).fontSize) * v.clientWidth / v.scrollWidth) + 'px';
      }
    }
    let largura = 0;
    new ResizeObserver(() => { if (indicadores.clientWidth !== largura) { largura = indicadores.clientWidth; caber(); } }).observe(indicadores);
    if (document.fonts) document.fonts.ready.then(caber);
    function ir(i) {
      aba = i;
      document.body.classList.remove('com-lateral');
      desenhar();
      scrollTo(0, 0);
    }

    /* avisos */
    function contarAvisos() {
      const lista = cfg.avisos();
      const novos = lista.length && memoria.ler(lidos) !== JSON.stringify(lista);
      conta.hidden = !novos;
      conta.textContent = lista.length;
    }
    function abrirAvisos() {
      const lista = cfg.avisos();
      memoria.gravar(lidos, JSON.stringify(lista));
      contarAvisos();
      janela({ titulo: 'Avisos', sub: 'Calculados com os filtros que estão na tela.', pequena: true,
        corpo: fechar => lista.length
          ? h('div', {}, lista.map(([t, d, i]) => h('button', { classe: 'aviso', type: 'button', onclick: () => { fechar(); ir(i); } }, h('b', {}, t), h('span', {}, d))))
          : h('p', { classe: 'vazio' }, 'Nada pede atenção com os filtros atuais.') });
    }

    /* exportação */
    async function exportar() {
      const { nome, linhas } = cfg.exportar(aba);
      if (emQuadro) {
        const texto = linhas.map(l => l.join('\t')).join('\n');
        try { await navigator.clipboard.writeText(texto); avisar(`${vezes(linhas.length - 1, 'linha copiada', 'linhas copiadas')}. Cole no Excel ou no Google Planilhas.`); }
        catch { avisar('O navegador não deixou copiar. Abra o sistema em tela cheia e tente de novo.'); }
        return;
      }
      const celula = c => { const t = String(c).replace(/^[=+@-](?=\D)/, "'$&"); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
      const url = URL.createObjectURL(new Blob(['\ufeff' + linhas.map(l => l.map(celula).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' }));
      h('a', { href: url, download: nome + '.csv' }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      avisar(`${vezes(linhas.length - 1, 'linha exportada', 'linhas exportadas')} em ${nome}.csv.`);
    }

    /* preferências */
    function personalizar() {
      const todos = cfg.abas[0].indicadores();
      const caixas = todos.map(k => h('input', { type: 'checkbox', value: k.nome, checked: !escolha.hidden.includes(k.nome) }));
      const layout = h('select', { classe: 'entrada', id: 'colunas-indicadores' }, [['auto', 'Automático'], ['2', '2 colunas'], ['3', '3 colunas'], ['4', '4 colunas']].map(([v, t]) => h('option', { value: v, selected: v === escolha.layout }, t)));
      const recado = h('p', { classe: 'recado erro', role: 'alert' });
      janela({ titulo: 'Personalizar indicadores', sub: 'Escolha o que aparece na visão geral. Os dados não mudam.', pequena: true,
        corpo: h('div', {}, h('div', { classe: 'opcoes' }, caixas.map((c, i) => h('label', {}, c, todos[i].nome))), h('div', { classe: 'formulario' }, h('label', {}, 'Colunas', layout)), recado),
        acoes: fechar => [
          h('button', { classe: 'botao forte', type: 'button', onclick: () => {
            if (!caixas.some(c => c.checked)) { recado.textContent = 'Deixe pelo menos um indicador marcado.'; return; }
            escolha = { hidden: caixas.filter(c => !c.checked).map(c => c.value), layout: layout.value };
            memoria.gravar(gosto, JSON.stringify(escolha)); fechar(); desenhar();
          } }, 'Salvar'),
          h('button', { classe: 'botao', type: 'button', onclick: () => { escolha = { hidden: [], layout: 'auto' }; memoria.apagar(gosto); fechar(); desenhar(); } }, 'Voltar ao padrão')] });
    }

    async function telaCheia() {
      if (document.fullscreenElement) return document.exitFullscreen();
      try { await document.documentElement.requestFullscreen(); }
      catch { document.body.classList.toggle('sem-lateral'); }
    }

    /* passeio pelo sistema */
    function passeio() {
      const passos = [
        [cfg.nome, cfg.passeio[0], null], ['Indicadores', cfg.passeio[1], indicadores], ['Filtros', cfg.passeio[2], filtros],
        ['Telas', cfg.passeio[3], menu], ['Avisos', 'Alertas que mudam conforme os dados e os filtros.', sino]
      ];
      ir(0);
      let n = 0, alvo;
      const andamento = h('small'), t = h('h2'), p = h('p');
      const volta = h('button', { classe: 'botao', type: 'button', onclick: () => { n--; passo(); } }, 'Anterior');
      const segue = h('button', { classe: 'botao forte', type: 'button', onclick: () => { if (n === passos.length - 1) return sair(); n++; passo(); } });
      const cartao = h('div', { classe: 'passeio', role: 'dialog', 'aria-label': 'Conhecer o sistema' }, andamento, t, p, h('div', { classe: 'acoes' }, segue, volta, h('button', { classe: 'botao', type: 'button', onclick: () => sair() }, 'Sair')));
      const tecla = ev => { if (ev.key === 'Escape') sair(); };
      function sair() { alvo?.classList.remove('em-foco'); cartao.remove(); document.body.classList.remove('com-lateral'); removeEventListener('keydown', tecla); }
      function passo() {
        alvo?.classList.remove('em-foco');
        [t.textContent, p.textContent, alvo] = passos[n];
        andamento.textContent = `Passo ${n + 1} de ${passos.length}`;
        segue.textContent = n === passos.length - 1 ? 'Concluir' : 'Próximo';
        volta.disabled = !n;
        document.body.classList.toggle('com-lateral', alvo === menu && innerWidth <= 860);
        alvo?.classList.add('em-foco');
        alvo?.scrollIntoView({ block: 'nearest' });
      }
      q('.passeio')?.remove();
      document.body.append(cartao);
      addEventListener('keydown', tecla);
      passo();
      segue.focus();
    }

    document.addEventListener('click', ev => {
      for (const d of [mais, troca]) if (d.open && !d.contains(ev.target)) d.open = false;
      if (document.body.classList.contains('com-lateral') && !lateral.contains(ev.target) && !topo.contains(ev.target) && !ev.target.closest('.passeio')) document.body.classList.remove('com-lateral');
    });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { mais.open = troca.open = false; document.body.classList.remove('com-lateral'); } });

    const peloEndereco = () => cfg.abas.findIndex(a => a.id === location.hash.slice(1));
    addEventListener('hashchange', () => { const i = peloEndereco(); if (i >= 0) ir(i); });
    aba = Math.max(0, peloEndereco());
    desenhar();
    return { ir, desenhar };
  }

  /* campos dos filtros */
  const campo = (rotulo, controle, largo) => h('label', { classe: largo ? 'largo' : null }, rotulo, controle);
  const lista = (id, opcoes, ao) => h('select', { id, onchange: ao }, opcoes.map(o => Array.isArray(o) ? h('option', { value: o[0] }, o[1]) : h('option', {}, o)));
  const dia = (id, valor, ao) => h('input', { id, type: 'date', value: valor, min: '2026-01-01', max: '2026-12-14', onchange: ao });

  return {
    q, h, brl, brlCurto, num, dec, pct, vezes, data, dataCurta, diaDaSemana, somaDias, diasEntre, MES, MESES, SEMANA, partes,
    memoria, avisar, linhas, colunas, barras, tabela, painel, dupla, duplaIgual, estado, janela, confirmar, vazio, iniciar, campo, lista, dia
  };
})();
