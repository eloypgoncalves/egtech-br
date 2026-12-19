/* EG Tech: página inicial. Liga os textos às cenas e cuida do que se clica. */
(() => {
  'use strict';
  const q = (seletor, raiz = document) => raiz.querySelector(seletor);
  const todos = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
  const raiz = document.documentElement, parado = matchMedia('(prefers-reduced-motion: reduce)'), estreita = matchMedia('(max-width: 980px)');
  const depois = (ms, fazer) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fazer(...a), ms); }; };
  const guardar = (chave, valor) => { try { if (valor) sessionStorage.setItem(chave, valor); else sessionStorage.removeItem(chave); } catch { /* sem armazenamento, vale só nesta página */ } };
  const lembrar = chave => { try { return sessionStorage.getItem(chave) || ''; } catch { return ''; } };

  q('#ano').textContent = new Date().getFullYear();

  /* ---------- menu e topo ---------- */

  const topo = q('.topo'), abreMenu = q('.abre-menu');
  function menu(aberto) {
    raiz.classList.toggle('menu-aberto', aberto);
    abreMenu.setAttribute('aria-expanded', aberto);
    abreMenu.textContent = aberto ? 'Fechar' : 'Menu';
  }
  abreMenu.addEventListener('click', () => menu(abreMenu.getAttribute('aria-expanded') !== 'true'));
  q('#menu').addEventListener('click', ev => { if (ev.target.closest('a')) menu(false); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && abreMenu.getAttribute('aria-expanded') === 'true') { menu(false); abreMenu.focus(); } });
  estreita.addEventListener('change', () => menu(false));

  let ultimoY = scrollY;
  const ligacoes = todos('#menu a:not(.botao)');
  function aoRolar() {
    const y = scrollY;
    topo.classList.toggle('rolou', y > innerHeight * .5);
    if (Math.abs(y - ultimoY) > 6) { topo.classList.toggle('recolhe', y > ultimoY && y > 120); ultimoY = y; }
    let atual = null;
    for (const a of ligacoes) { const r = q(a.hash).getBoundingClientRect(); if (r.top < innerHeight * .45 && r.bottom > innerHeight * .2) atual = a; }
    ligacoes.forEach(a => a === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  addEventListener('scroll', aoRolar, { passive: true });

  /* ---------- qual cena cada seção pede ---------- */

  /* palco é quem está mostrando agora: o 3D ao vivo ou os filmes das mesmas cenas. Os dois aceitam os mesmos pedidos */
  let palco = null, vivo = null, cinema = null, X = null, secaoAtual = null, visao = 'hora', emPe = false, reposto = false, icone = 'sistema', etapa = 0;
  const secoes = todos('[data-cena]').map(el => ({ el, lugar: q('.palco', el), y: 0 }));
  const nome = q('#nome-empresa'), empresa = q('#m-empresa'), SUA = 'sua empresa';
  const temPlaca = raiz.dataset.placa !== 'nenhuma';

  function cenaDa(el) {
    const id = el.dataset.cena, v = nome.value.trim();
    if (id === 'abertura') return v && temPlaca ? ['nome', { texto: v }] : [raiz.classList.contains('com-arvore') ? 'natal' : 'marca', {}];
    if (id === 'comercial') return [id, { visao }];
    if (id === 'estoque') return [id, { emPe, reposto }];
    if (id === 'encaixe') return [id, { etapa: +(el.dataset.passo || 0) }];
    if (id === 'solucoes') return [id, { icone }];
    if (id === 'integracao') return [id, { etapa, cenario, dados: CENARIOS[cenario] }];
    if (id === 'contato') return [id, { texto: empresa.value.trim() || SUA }];
    return [id, {}];
  }
  /* quando a seção não reserva lugar (no celular), a cena já espera no lugar da próxima */
  const lugarDe = s => s.lugar.offsetWidth ? s.lugar : lugarDe(secoes[secoes.indexOf(s) + 1]);
  const mostrar = (s, modo) => {
    const [id, props] = cenaDa(s.el), vez = secoes.indexOf(s);
    secoes.forEach((x, i) => x.el.classList.toggle('passou', i < vez));   // o texto que ficou para trás dá lugar à cena nova
    const filme = peloFilme(id, props); if (palco && filme === (palco === cinema)) { passagem++; palco.ir(filme ? semNome(id) : id, lugarDe(s), props, modo); } else passarPara(filme, id, lugarDe(s), props);
  };
  /* Refaz a cena se a seção dela estiver em cartaz */
  const atualizar = (id, modo) => { if (secaoAtual && secaoAtual.el.dataset.cena === id) mostrar(secaoAtual, modo); };

  function medirSecoes() {
    for (const s of secoes) s.y = s.el.getBoundingClientRect().top + scrollY;
    const r = secoes.find(s => s.el.id === 'estoque').lugar, alta = r.clientWidth <= r.clientHeight * 1.05; if (alta !== emPe) { emPe = alta; atualizar('estoque'); }   // a estante acompanha o formato do lugar
  }
  let candidata = null, desde = 0, yAntes = scrollY, vel = 0;
  function vigiar(agora) {
    requestAnimationFrame(vigiar);
    const y = scrollY; vel = vel * .8 + Math.abs(y - yAntes) * .2; yAntes = y;
    let c = secoes[0];
    for (const s of secoes) if (s.y - y < innerHeight * .56) c = s;
    if (c !== candidata) { candidata = c; desde = agora; }
    /* numa rolagem longa, só troca quando a página vai parar ali */
    if (c !== secaoAtual && (vel < innerHeight * .04 || agora - desde > 260)) { secaoAtual = c; mostrar(c); }
    if (palco) palco.cobrir(tampas.some(t => { const r = t.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; }) || janela.open);
  }
  const tampas = todos('[data-tampa]');

  /* ---------- abertura: o título que recebe o nome da empresa ---------- */

  /* a régua fica num estojo fechado: um nome comprido, nela, não alarga a página no celular */
  const regua = document.createElement('span'), estojo = document.createElement('span');
  estojo.setAttribute('aria-hidden', 'true');
  estojo.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none';
  regua.style.cssText = 'position:absolute;left:0;top:0;white-space:pre';
  estojo.append(regua); q('.nome').append(estojo);
  /* Nome comprido não quebra: a letra estreita até caber */
  function caber() {
    const cabe = nome.clientWidth - 6; let e = 103;
    regua.textContent = nome.value || nome.placeholder;
    const mede = () => { regua.style.fontStretch = e + '%'; return regua.offsetWidth; };
    while (mede() > cabe && e > 50) e -= 5;
    const l = regua.offsetWidth;
    nome.style.fontStretch = e + '%';
    nome.style.fontSize = l > cabe && cabe > 40 ? (cabe / l).toFixed(3) + 'em' : '';
  }
  const montarNome = depois(380, () => atualizar('abertura'));
  let copiado = '';
  nome.addEventListener('input', () => {
    caber(); montarNome();
    const v = nome.value.trim();
    if (!empresa.value || empresa.value === copiado) { empresa.value = v; copiado = v; }
    guardar('eg-nome-empresa', v);
    dizerArvore();
  });
  nome.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); nome.blur(); atualizar('abertura'); } });
  nome.value = copiado = lembrar('eg-nome-empresa');
  if (nome.value && !empresa.value) empresa.value = nome.value;
  addEventListener('resize', depois(120, caber));
  if (document.fonts) document.fonts.ready.then(caber);
  caber();

  const arvore = q('#arvore');
  const arvoreEmPe = () => raiz.classList.contains('com-arvore') && !nome.value.trim();
  const dizerArvore = () => { arvore.textContent = arvoreEmPe() ? 'Desmontar a árvore' : 'Montar a árvore de Natal'; };
  arvore.addEventListener('click', () => {
    const monta = !arvoreEmPe();
    raiz.classList.toggle('com-arvore', monta);
    guardar('egtech-festas-2026-dismissed', monta ? '' : '1');
    if (nome.value) { nome.value = ''; caber(); guardar('eg-nome-empresa', ''); if (empresa.value === copiado) empresa.value = copiado = ''; }
    dizerArvore(); atualizar('abertura');
  });
  dizerArvore();

  /* ---------- EG Commerce: as mesmas vendas, três perguntas ---------- */

  const RESPOSTAS = {
    hora: 'Às 18h saem 1.321 vendas, quase o dobro de qualquer outra hora.',
    dia: 'O sábado soma 1.696 vendas no ano. O domingo fica em 635.',
    pagamento: 'O Pix paga 3.701 das 8.600 vendas, 43% do total.'
  };
  todos('[data-visao]').forEach(b => b.addEventListener('click', () => {
    todos('[data-visao]').forEach(x => x.setAttribute('aria-pressed', x === b));
    q('#r-comercial').textContent = RESPOSTAS[b.dataset.visao];
    visao = b.dataset.visao; atualizar('comercial', 'mesmos');
  }));

  /* ---------- EG Inventory: repor o que falta ---------- */

  const repor = q('#repor'), rEstoque = q('#r-estoque'), faltando = rEstoque.textContent;
  function dizerEstoque(cheio) {
    rEstoque.textContent = cheio ? 'As 99 unidades do palete foram para a prateleira. Agora nenhum material está abaixo do mínimo.' : faltando;
    repor.textContent = cheio ? 'Desfazer a reposição' : 'Repor os seis materiais';
  }
  function alternarEstoque() { reposto = !reposto; atualizar('estoque'); dizerEstoque(reposto); }
  repor.addEventListener('click', alternarEstoque);

  /* ---------- EG Maintenance: dezembro, parada por parada ---------- */

  const agora = q('#diario-agora'), somasNaTela = todos('[data-linha]'), TOTAIS = [267, 235, 442], LINHAS = ['Linha A', 'Linha B', 'Linha C'], MAQUINAS = ['Robô de solda', 'Transportador', 'Prensa', 'Unidade hidráulica'];
  function contarParada(p, somas) {
    if (!somas) { somas = TOTAIS; agora.textContent = 'As 22 paradas do período.'; }
    somasNaTela.forEach((dd, l) => { dd.textContent = somas[l] + ' min'; dd.parentElement.classList.toggle('parou', !!p && p !== 'fim' && p.linha === l); });
    if (p === 'fim') agora.textContent = 'Fim do período: 22 paradas, 944 minutos. Recomeçando.';
    else if (p) agora.textContent = `${+p.dia.slice(8)} de dezembro, ${LINHAS[p.linha]}: ${MAQUINAS[p.maquina].toLowerCase()} parado${p.maquina > 1 ? 'a' : ''} por ${p.min} min. Causa: ${p.causa.toLowerCase()}.`;
  }

  /* ---------- soluções: cada situação monta uma forma ---------- */

  const apertos = q('#apertos'), itens = todos('li', apertos);
  const trocarForma = depois(70, () => atualizar('solucoes'));
  function escolher(li) {
    if (li.classList.contains('ativa')) return;
    itens.forEach(x => { const s = x === li; x.classList.toggle('ativa', s); const b = q('button', x); if (b) b.setAttribute('aria-pressed', s); });
    icone = li.dataset.icone; trocarForma();
  }
  function prepararSolucoes() {
    itens.forEach((li, i) => {
      const p = q('.aperto', li), b = document.createElement('button');
      b.type = 'button'; b.className = 'aperto'; b.textContent = p.textContent; b.setAttribute('aria-pressed', i === 0);
      p.replaceWith(b);
      b.addEventListener('click', () => escolher(li));
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) escolher(li); });
      const espera = depois(90, () => { if (li.matches(':hover') && !estreita.matches) escolher(li); });
      li.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') espera(); });
    });
    /* no celular as situações passam de lado: do começo ao fim da fila, uma forma para cada cartão */
    apertos.addEventListener('scroll', () => {
      const fim = apertos.scrollWidth - apertos.clientWidth;
      if (estreita.matches && fim > 10) escolher(itens[Math.round(apertos.scrollLeft / fim * (itens.length - 1))]);
    }, { passive: true });
  }

  /* ---------- integração: de três fontes a uma informação ---------- */

  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const CENARIOS = [
    {
      titulo: 'A mesma venda, escrita de três jeitos',
      colunas: ['Fonte', 'Data', 'Produto', 'Qtd.', 'Valor', 'Pagamento'],
      registros: [
        { bruto: ['Caixa', '12/12/26 18:04', 'RACAO PREMIUM 15KG', '2', '259,80', 'PIX'], limpo: ['12/12/2026', 'Ração premium', '2', 'R$ 259,80', 'Pix'] },
        { bruto: ['ERP', '2026-12-12', 'Ração Premium', '2.000', '259.80', '01-PIX'], limpo: ['12/12/2026', 'Ração premium', '2', 'R$ 259,80', 'Pix'], repetida: true },
        { bruto: ['Planilha', '12 dez', 'ração prem.', '2 un', 'R$ 259,8', 'pix'], limpo: ['12/12/2026', 'Ração premium', '2', 'R$ 259,80', 'Pix'], repetida: true },
        { bruto: ['Caixa', '12/12/26 18:21', 'COLEIRA M', '1', '49,90', 'CRED'], limpo: ['12/12/2026', 'Coleira', '1', 'R$ 49,90', 'Crédito'] },
        { bruto: ['Planilha', '13/12', 'shampoo', '3', '97,50', 'debito'], limpo: ['13/12/2026', 'Shampoo', '3', 'R$ 97,50', 'Débito'] },
        { bruto: ['ERP', '2026-12-13', 'Tapete Higiênico', '1.000', '69.90', '03-DINH'], limpo: ['13/12/2026', 'Tapete higiênico', '1', 'R$ 69,90', 'Dinheiro'] },
        { bruto: ['Planilha', '31/02', 'petisco', '4', '99,60', 'pix'], limpo: ['31/02/2026', 'Petisco', '4', 'R$ 99,60', 'Pix'], conferir: true }
      ],
      textos: [
        'Sete linhas, três fontes e nenhum padrão. Três delas são a mesma venda.',
        'Datas, nomes, valores e formas de pagamento passam a seguir um formato só.',
        'As repetições são unidas à venda original. O dia 31 de fevereiro não existe, então a linha volta para conferência.',
        'Restam quatro vendas confiáveis. O painel já pode comparar formas de pagamento.'
      ],
      resultado: { nome: 'Dashboard de vendas', formato: brl, itens: [['Pix', 259.8], ['Débito', 97.5], ['Dinheiro', 69.9], ['Crédito', 49.9]] }
    },
    {
      titulo: 'A mesma saída, anotada de três jeitos',
      colunas: ['Fonte', 'Data', 'Material', 'Movimento', 'Qtd.', 'Código'],
      registros: [
        { bruto: ['Coletor', '14/12/26 14:00', 'ROLAMENTO', 'S', '8', '7890000001009'], limpo: ['14/12/2026', 'Rolamento', 'Saída', '8', '1009'] },
        { bruto: ['ERP', '2026-12-14', 'Rolamento', 'SAIDA', '-8', '1009'], limpo: ['14/12/2026', 'Rolamento', 'Saída', '8', '1009'], repetida: true },
        { bruto: ['Planilha', '14 dez', 'rolam.', 'saiu', '8 pç', '1009'], limpo: ['14/12/2026', 'Rolamento', 'Saída', '8', '1009'], repetida: true },
        { bruto: ['Coletor', '14/12/26 16:00', 'MANGUEIRA', 'E', '5', '7890000001019'], limpo: ['14/12/2026', 'Mangueira', 'Entrada', '5', '1019'] },
        { bruto: ['ERP', '2026-12-14', 'Regulador', 'SAIDA', '-4', '1021'], limpo: ['14/12/2026', 'Regulador', 'Saída', '4', '1021'] },
        { bruto: ['Planilha', '14/12', 'valvula', 'saiu', '7 pç', '1017'], limpo: ['14/12/2026', 'Válvula', 'Saída', '7', '1017'] },
        { bruto: ['Planilha', '14/12', 'valvula', 'entrou', '20', '10l7'], limpo: ['14/12/2026', 'Válvula', 'Entrada', '20', '10l7'], conferir: true }
      ],
      textos: [
        'Coletor, ERP e planilha registraram o mesmo dia. A saída do rolamento aparece três vezes.',
        'Código de barras vira código do material, e todo movimento passa a ser entrada ou saída.',
        'As repetições são unidas. O código 10l7 tem uma letra no lugar do número, então a linha volta para conferência.',
        'Com o saldo certo, o alerta aparece: três dos quatro itens estão abaixo do mínimo.'
      ],
      resultado: { nome: 'Controle de estoque', formato: n => n, itens: [['Rolamento, mínimo 8', 1, 1 / 8], ['Válvula, mínimo 8', 1, 1 / 8], ['Regulador, mínimo 10', 7, 7 / 10], ['Mangueira, mínimo 6', 52, 1]] }
    },
    {
      titulo: 'A mesma parada, contada de três jeitos',
      colunas: ['Fonte', 'Data', 'Ativo', 'Causa', 'Minutos'],
      registros: [
        { bruto: ['Ordem', '10/12/2026', 'EQ-304', 'SENSOR', '60'], limpo: ['10/12/2026', 'EQ-304 Unidade hidráulica', 'Sensor', '60'] },
        { bruto: ['Apontamento', '2026-12-10 09:12', 'EQ304', 'sens. indutivo', '1h00'], limpo: ['10/12/2026', 'EQ-304 Unidade hidráulica', 'Sensor', '60'], repetida: true },
        { bruto: ['Planilha', '10/12', 'hidráulica da linha C', 'sensor', '1 hora'], limpo: ['10/12/2026', 'EQ-304 Unidade hidráulica', 'Sensor', '60'], repetida: true },
        { bruto: ['Ordem', '14/12/2026', 'EQ-301', 'MECANICA', '44'], limpo: ['14/12/2026', 'EQ-301 Robô de solda', 'Mecânica', '44'] },
        { bruto: ['Apontamento', '2026-12-14 15:40', 'EQ102', 'mec.', '0h41'], limpo: ['14/12/2026', 'EQ-102 Transportador', 'Mecânica', '41'] },
        { bruto: ['Planilha', '14/12', 'robô da linha A', 'sensor', '52 min'], limpo: ['14/12/2026', 'EQ-101 Robô de solda', 'Sensor', '52'] },
        { bruto: ['Planilha', '14/12', 'robô ?', 'parou', ''], limpo: ['14/12/2026', 'Ativo não informado', 'Sem causa', ''], conferir: true }
      ],
      textos: [
        'A ordem, o apontamento do operador e a planilha falam da mesma parada com palavras diferentes.',
        'Cada equipamento ganha o código certo, e todo tempo passa a ser contado em minutos.',
        'As repetições são unidas. Sem ativo e sem tempo, a última linha volta para quem registrou.',
        'Quatro paradas e 197 minutos. Agora dá para ver qual causa pesa mais.'
      ],
      resultado: { nome: 'Gestão industrial', formato: n => n + ' min', itens: [['Sensor', 112], ['Mecânica', 85]] }
    }
  ];
  const ETAPAS = ['Como chega', 'Organizar', 'Validar', 'Processar'];
  const NOMES = ['Como chega', 'Tudo no mesmo formato', 'O que repete e o que não fecha', null];

  const tabela = q('#registros'), seguir = q('#int-seguir');
  let cenario = 0;
  const celula = (texto, papel) => { const s = document.createElement('span'); s.setAttribute('role', papel); s.textContent = texto; return s; };

  function montarCenario() {
    const c = CENARIOS[cenario];
    tabela.dataset.cenario = cenario;
    tabela.className = 'registros';
    const cab = document.createElement('div');
    cab.className = 'cab'; cab.setAttribute('role', 'row');
    cab.append(...c.colunas.map(t => celula(t, 'columnheader')));
    tabela.replaceChildren(cab, ...c.registros.map(r => {
      const l = document.createElement('div');
      l.className = 'reg' + (r.repetida ? ' repetida' : '') + (r.conferir ? ' conferir' : '');
      l.setAttribute('role', 'row');
      l.dataset.fonte = r.bruto[0];
      l.append(...r.bruto.map(t => celula(t, 'cell')));
      return l;
    }));
    q('#int-titulo').textContent = c.titulo;
  }
  function irParaEtapa(nova) {
    const c = CENARIOS[cenario], trocaTexto = (etapa === 0) !== (nova === 0);
    etapa = nova;
    tabela.classList.toggle('ordenado', etapa >= 1);
    tabela.classList.toggle('validado', etapa >= 2);
    tabela.classList.toggle('processado', etapa >= 3);
    if (trocaTexto) todos('.reg', tabela).forEach((l, i) => {
      const textos = etapa ? [c.registros[i].bruto[0], ...c.registros[i].limpo] : c.registros[i].bruto;
      const escrever = () => { [...l.children].forEach((s, k) => { s.textContent = textos[k]; }); l.classList.remove('trocando'); };
      if (parado.matches) return escrever();
      setTimeout(() => { l.classList.add('trocando'); setTimeout(escrever, 130); }, i * 45);
    });
    todos('[data-etapa]').forEach((b, i) => {
      b.classList.toggle('feita', i < etapa);
      if (i === etapa) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    q('#int-nome').textContent = NOMES[etapa] || c.resultado.nome;
    q('#int-texto').textContent = c.textos[etapa];
    const saida = q('#int-resultado');
    saida.hidden = etapa < 3;
    if (etapa === 3) {
      const maior = Math.max(...c.resultado.itens.map(i => i[1]));
      const dl = document.createElement('dl');
      c.resultado.itens.forEach(([nome, valor, parte]) => {
        const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'), barra = document.createElement('i');
        dt.textContent = nome; dd.textContent = c.resultado.formato(valor); barra.style.width = 100 * (parte ?? valor / maior) + '%';
        d.append(dt, dd, barra); dl.append(d);
      });
      saida.replaceChildren(dl);
    }
    atualizar('integracao', 'mesmos');
    seguir.textContent = etapa < 3 ? ETAPAS[etapa + 1] : 'Ver como chega';
  }
  seguir.addEventListener('click', () => irParaEtapa((etapa + 1) % 4));
  todos('[data-etapa]').forEach(b => b.addEventListener('click', () => irParaEtapa(+b.dataset.etapa)));
  todos('button[data-cenario]').forEach(b => b.addEventListener('click', () => {
    cenario = +b.dataset.cenario;
    todos('button[data-cenario]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const antes = etapa;
    etapa = 0;
    montarCenario();
    irParaEtapa(antes);
  }));
  montarCenario();
  irParaEtapa(0);

  /* ---------- pedido de orçamento: vai por e-mail ou pelo Direct do Instagram ----------
     O e-mail que recebe está no action do formulário e o endereço do Direct no botão, os dois no index.html. */

  const form = q('#orcamento'), campo = nome => form.elements[nome], enviar = q('#m-enviar'), recado = q('#m-recado'), erro = q('#m-erro'), ROTULO = enviar.textContent;
  const v = c => campo(c).value.trim(), dizer = frase => { recado.classList.remove('inteiro'); recado.textContent = frase; };
  form.noValidate = true;
  todos('[data-servico]').forEach(a => a.addEventListener('click', () => { campo('servico').value = a.dataset.servico; }));

  const FALTA = { nome: 'o seu nome', projeto: 'o que você precisa', email: 'o seu e-mail' };
  const emFrase = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0];
  const marcar = (c, errado) => { campo(c).classList.toggle('falta', errado); if (errado) campo(c).setAttribute('aria-invalid', 'true'); else campo(c).removeAttribute('aria-invalid'); };
  function conferir() {
    const vazios = Object.keys(FALTA).filter(c => !v(c)), torto = !vazios.includes('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'));
    for (const c in FALTA) marcar(c, vazios.includes(c) || (torto && c === 'email'));
    erro.textContent = [vazios.length && `Falta escrever ${emFrase(vazios.map(c => FALTA[c]))}.`, torto && 'Confira o seu e-mail, ele parece incompleto.'].filter(Boolean).join(' ');
    if (vazios.length || torto) campo(vazios[0] || 'email').focus();
    return !vazios.length && !torto;
  }
  form.addEventListener('input', ev => { if (ev.target.name in FALTA) marcar(ev.target.name, false); erro.textContent = ''; });

  /* A mensagem por extenso, com o que já foi preenchido */
  function porExtenso() {
    const quem = v('nome'), firma = v('empresa');
    return ['Olá, EG Tech! Gostaria de solicitar um orçamento.', [quem ? `Meu nome é ${quem}${firma ? `, da ${firma}` : ''}.` : firma && `Sou da empresa ${firma}.`, `Tenho interesse em: ${v('servico')}.`].filter(Boolean).join('\n'),
      v('projeto') && `O que eu preciso: ${v('projeto')}`, v('email') && `Podem me responder em ${v('email')}.`].filter(Boolean).join('\n\n');
  }
  function copiar(texto) {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:-200vw';
    document.body.append(area);
    area.select();
    let copiou = false;
    try { copiou = document.execCommand('copy'); } catch { /* tenta pelo caminho novo */ }
    area.remove();
    if (copiou) return Promise.resolve();
    return navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject();
  }
  /* O Instagram não recebe texto pronto por link: a mensagem vai copiada, e o link abre a conversa em outra aba */
  q('#m-direct').addEventListener('click', () => {
    for (const c in FALTA) marcar(c, false);
    erro.textContent = '';
    if (!['nome', 'empresa', 'projeto'].some(v)) return dizer('O Direct abriu em outra aba. É só escrever por lá.');
    copiar(porExtenso()).then(() => dizer('Mensagem copiada. No Direct, é só colar e enviar.'), () => dizer('O navegador não deixou copiar. O Direct abriu em outra aba, escreva por lá.'));
  });
  /* Se o e-mail não sair daqui: a mesma mensagem, pronta para sair do e-mail de quem escreveu */
  function oferecerSaida(assunto, texto) {
    const para = form.action.split('/').pop(), p = document.createElement('p'), abre = document.createElement('a'), copia = document.createElement('button');
    p.textContent = 'Não foi possível enviar daqui. A mensagem está pronta: mande do seu e-\u2060mail para ' + para + ' ou use o Direct.';
    abre.className = 'botao leve'; abre.textContent = 'Abrir no meu e-mail'; abre.href = `mailto:${para}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(texto)}`;
    copia.type = 'button'; copia.className = 'ligacao'; copia.textContent = 'Copiar a mensagem';
    copia.addEventListener('click', () => copiar(texto).then(() => { copia.textContent = 'Mensagem copiada'; }, () => { copia.textContent = 'O navegador não deixou copiar'; }));
    recado.replaceChildren(p, abre, copia); recado.classList.add('inteiro');
  }
  let enviando = false;
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (enviando || !conferir()) return;
    const quem = v('nome'), firma = v('empresa'), assunto = `Pedido de orçamento: ${quem}${firma ? `, da ${firma}` : ''}`;
    const corta = new AbortController(), prazo = setTimeout(() => corta.abort(), 15000); let foi = false;
    enviando = true; enviar.setAttribute('aria-disabled', 'true'); enviar.textContent = 'Enviando...'; dizer('');
    try {
      const r = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', signal: corta.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: assunto, _replyto: v('email'), _template: 'table', _captcha: 'false', _honey: v('_honey'), nome: quem, email: v('email'), empresa: firma || 'não informada', interesse: v('servico'), mensagem: v('projeto') })
      });
      foi = r.ok && String((await r.json()).success) === 'true';
    } catch { /* sem internet, página aberta direto do arquivo ou serviço fora do ar */ }
    clearTimeout(prazo); enviando = false; enviar.removeAttribute('aria-disabled'); enviar.textContent = ROTULO;
    if (!foi) return oferecerSaida(assunto, porExtenso());
    dizer(`Mensagem enviada. A resposta vai para ${v('email')}.`); campo('projeto').value = '';
    if (palco && palco === vivo && palco.id === 'contato' && !palco.parado) X.cenas.contato.comemorar();
  });
  empresa.addEventListener('input', depois(320, () => atualizar('contato')));

  /* ---------- abrir um sistema por cima da página ---------- */

  const janela = q('#janela');
  let origem = null;
  todos('[data-abrir]').forEach(a => a.addEventListener('click', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || !janela.showModal) return;
    ev.preventDefault(); origem = a;
    q('#janela-nome').textContent = a.dataset.nome;
    q('#janela-fora').href = a.href;
    const quadro = document.createElement('iframe');
    quadro.name = 'eg-embutido'; quadro.title = a.dataset.nome + ', sistema de demonstração'; quadro.src = a.getAttribute('href');
    janela.append(quadro);
    const de = q('img', a).getBoundingClientRect();
    janela.showModal(); raiz.classList.add('janela-aberta');
    /* cresce a partir da miniatura */
    if (!parado.matches && janela.animate) {
      const x = de.left + de.width / 2 - innerWidth / 2, y = de.top + de.height / 2 - innerHeight / 2, s = Math.max(.08, de.width / innerWidth);
      janela.animate([{ transform: `translate(${x}px, ${y}px) scale(${s})`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
  }));
  q('#janela-fechar').addEventListener('click', () => janela.close());
  janela.addEventListener('click', ev => { if (ev.target === janela) janela.close(); });
  janela.addEventListener('close', () => { const f = q('iframe', janela); if (f) f.remove(); raiz.classList.remove('janela-aberta'); if (origem) origem.focus({ preventScroll: true }); });

  /* ---------- quem mostra as cenas ----------
     Com placa de vídeo, o 3D é desenhado na hora. Sem ela, ou enquanto ela não dá conta, entram os filmes das mesmas cenas.
     De um jeito ou de outro, a página não fica parada. */

  const MODO = (/[?&]3d=(\w+)/.exec(location.search) || [])[1] || '', tela = q('#tela'), pausa = q('#pausa');
  let podeFilme = (() => { try { return !!document.createElement('video').canPlayType('video/webm; codecs="vp9"'); } catch { return false; } })();
  /* lento: a máquina não sustenta o 3D. emprestado: o filme só cobre uma espera, e o 3D volta na próxima cena */
  let lento = podeFilme && (MODO === 'filme' || ((!!raiz.dataset.placa || lembrar('eg-filme') === '1') && MODO !== 'forcar' && MODO !== 'ver')), emprestado = false, aquecido = false, passagem = 0;

  pausa.addEventListener('click', () => {
    const v = pausa.getAttribute('aria-pressed') !== 'true';
    pausa.setAttribute('aria-pressed', v); q('span', pausa).textContent = v ? 'Retomar animação' : 'Pausar animação'; pausa.setAttribute('aria-label', q('span', pausa).textContent);
    for (const quem of [vivo, cinema]) if (quem) quem.pausar(v);
  });
  const pausado = () => pausa.getAttribute('aria-pressed') === 'true';

  /* O letreiro com o nome da empresa não cabe num filme: é sempre desenhado na hora */
  const letreiro = (id, props) => id === 'nome' || (id === 'contato' && props.texto !== SUA);
  const semNome = id => id === 'nome' ? raiz.classList.contains('com-arvore') ? 'natal' : 'marca' : id;
  function peloFilme(id, props) {
    if (!podeFilme) return false;
    if (!temPlaca || (vivo && vivo.perdida)) return true;
    if (letreiro(id, props)) return false;
    return lento || (emprestado && (!vivo || vivo.chegando));
  }
  /* Espera uma condição sem passar do prazo */
  const ate = (teste, ms) => new Promise(ok => { const fim = performance.now() + ms, ver = () => teste() ? ok(true) : performance.now() > fim ? ok(false) : setTimeout(ver, 30); ver(); });
  async function passarPara(filme, id, onde, props, ja) {
    const vez = ++passagem;
    const novo = filme ? await abrirCinema() : await abrir3D(); if (vez !== passagem) return;
    if (filme) { novo.comecar(); novo.ir(semNome(id), onde, props, ja); await ate(() => novo.visivel || vez !== passagem || !podeFilme, palco ? 120000 : 15000); }
    else { novo.retomar(lento); novo.ja(id, onde, props); await ate(() => novo.desenhou || vez !== passagem, 15000); }
    if (vez !== passagem || (filme && !podeFilme)) return;
    const antigo = palco; palco = novo; raiz.classList.add('palco-pronto'); raiz.classList.toggle('em-filme', filme);
    if (!filme) { emprestado = false; aquecer(); }
    const outro = filme ? vivo : cinema; if (outro && outro.vivo) setTimeout(() => { if (palco === novo) outro.largar(); }, antigo ? 450 : 0);
  }
  /* Prepara as próximas cenas em 3D enquanto a pessoa lê a atual */
  function aquecer() { if (aquecido || lento) return; aquecido = true; vivo.aquecer(['comercial', 'estoque', 'manutencao', 'marketing', 'solucoes', ...X.ORDEM.map(i => 'solucoes:' + i), 'integracao', 'trafego', 'encaixe', 'contato', 'nome', 'marca', 'natal'].filter(i => i !== vivo.id)); }
  /* Um vídeo não carregou: daqui em diante é o 3D, do jeito que der, ou as imagens */
  function semFilme() { if (!podeFilme) return; podeFilme = lento = emprestado = false; if (!temPlaca) return semPalco(); const [id, props] = cenaDa(secaoAtual.el); passarPara(false, id, lugarDe(secaoAtual), props).catch(semPalco); }
  /* O 3D pediu socorro: o filme da mesma cena assume do ponto em que ela está */
  function socorrer(sempre) { if (!podeFilme || !secaoAtual || palco === cinema) return; if (sempre) { lento = true; guardar('eg-filme', '1'); } else emprestado = true; const [id, props] = cenaDa(secaoAtual.el); if (sempre && letreiro(id, props)) return vivo.retomar(true); passarPara(true, id, lugarDe(secaoAtual), props, !!palco).catch(() => {}); }

  /* No primeiro acesso, a placa pode levar alguns segundos para preparar os materiais. Se o filme ficar pronto antes, ele entra primeiro */
  async function cobrirEspera() {
    if (palco) return; const c = await abrirCinema(); if (palco) return;
    const [id, props] = cenaDa(secaoAtual.el); c.comecar(); c.ir(semNome(id), lugarDe(secaoAtual), props); await ate(() => palco || c.pronto || !podeFilme, 15000);
    if (palco || !c.pronto) { if (palco !== c) c.largar(); return; }
    emprestado = true; passagem++; palco = c; raiz.classList.add('palco-pronto', 'em-filme'); if (vivo) vivo.largar(); mostrar(secaoAtual);
  }

  /* As peças só são baixadas por quem vai usar, depois que a página já apareceu */
  const trazer = nome => new Promise((certo, errado) => { const s = document.createElement('script'); s.src = 'assets/js/' + nome; s.async = false; s.onload = certo; s.onerror = () => errado(new Error('não carregou ' + nome)); document.head.append(s); });
  const umaVez = fazer => { let p = null; return () => p || (p = fazer()); }, rotulos = q('#rotulos');
  const abrir3D = umaVez(async () => {
    const letras = document.fonts ? Promise.race([Promise.all(['700 40px "EG Titulos"', '600 30px "EG Texto"'].map(f => document.fonts.load(f, 'EG Tech'))), new Promise(r => setTimeout(r, 2500))]) : 0;
    await Promise.all(['three.js', 'letras.js', 'estudio.js', 'pecas.js', 'cenas.js', 'sistemas.js', 'servicos.js', 'palco.js'].map(trazer)); await letras;
    const E = criarEstudio(tela, { guardar: MODO === 'forcar' }); X = criarCenas(E, criarPecas(E));
    X.cenas.manutencao.aoMudar = contarParada;
    X.cenas.estoque.clicar = m => { if (m === 99 && !reposto) { alternarEstoque(); return true; } return false; };
    vivo = criarPalco(tela, E, X, { rotulos, dica: q('#dica'), aoCeder: () => socorrer(true), aoPerder: () => setTimeout(() => { if (vivo.perdida) socorrer(false); }, 600) });
    if (pausado()) vivo.pausar(true);
    if (MODO === 'forcar' || MODO === 'ver') Object.assign(window, { egPalco: vivo, egCenas: X, egEstudio: E });
    return vivo;
  });
  const abrirCinema = umaVez(async () => {
    await Promise.all(['filmes.js', 'cinema.js'].map(trazer));
    const onde = document.createElement('div'); onde.id = 'cinema'; onde.setAttribute('aria-hidden', 'true'); tela.after(onde);
    cinema = criarCinema(onde, { rotulos, aoParar: contarParada, aoFalhar: semFilme, seguintes: () => { if (!lento && temPlaca) return []; const i = secoes.indexOf(secaoAtual); return secoes.slice(i + 1, i + 3).map(s => cenaDa(s.el)); } });
    if (pausado()) cinema.pausar(true);
    if (MODO === 'filme') window.egCinema = cinema;
    return cinema;
  });

  /* Nem 3D nem filme: cada seção fica com o próprio fundo e uma imagem da cena */
  const semPalco = () => { raiz.classList.remove('com-3d', 'palco-pronto', 'em-filme'); raiz.dataset.tema = raiz.classList.contains('com-arvore') ? 'escuro' : 'claro'; contarParada(null); };

  async function ligar() {
    if (!raiz.classList.contains('com-3d')) { raiz.dataset.tema = raiz.classList.contains('com-arvore') ? 'escuro' : 'claro'; return; }
    prepararSolucoes(); if (parado.matches) pausa.hidden = true;
    new ResizeObserver(depois(60, medirSecoes)).observe(q('main')); medirSecoes();
    let c = secoes[0]; for (const s of secoes) if (s.y - scrollY < innerHeight * .56) c = s;
    secaoAtual = candidata = c; requestAnimationFrame(vigiar);
    const [id, props] = cenaDa(c.el), filme = peloFilme(id, props);
    if (!filme && podeFilme) abrir3D().then(() => setTimeout(cobrirEspera, 1800), () => {});
    try { await passarPara(filme, id, lugarDe(c), props); }
    catch (e) { if (window.console) console.warn('EG Tech: cena indisponível.', e && e.message); if (!filme && podeFilme) { lento = true; await passarPara(true, id, lugarDe(secaoAtual), props).catch(semPalco); } else semPalco(); return; }
  }
  aoRolar();
  if (document.readyState === 'complete') ligar(); else addEventListener('load', ligar);
})();
