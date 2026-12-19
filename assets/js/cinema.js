/* EG Tech: o cinema.
   As mesmas cenas do 3D, gravadas em vídeo com fundo transparente, para computador sem placa de vídeo
   ou com a placa ocupada. Atende aos mesmos pedidos do palco (ir, pausar, cobrir), então a página não
   precisa saber quem está mostrando. Cada filme tem a chegada da cena e um trecho de 8 s que se repete sem emenda. */

function criarCinema(tela, opcoes) {
  'use strict';

  const { rotulos: camada, aoParar, aoFalhar } = opcoes, { pasta, lista, paradas } = FILMES;
  const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)');
  const entre = (v, a, b) => Math.min(b, Math.max(a, v)), parado = () => pausado || menos.matches;

  let destino = '', pedido = 0, naTela = null, lugar = null, pausado = false, coberto = false, vivo = false, semToque = false, LW = innerWidth, LH = innerHeight, ultimaY = -1;

  /* ---------- os arquivos ---------- */

  /* O vídeo inteiro vem para a memória antes de tocar: assim dá para voltar ao começo do trecho na hora.
     Com a página aberta direto do disco, o navegador já lê o arquivo do jeito que precisa.
     O das máquinas é longo e corre do começo ao fim: esse toca enquanto baixa. */
  const fontes = {}, baixados = new Set(), caminho = chave => pasta + chave + '.webm', corrido = chave => !!lista[chave].unico && !parado();
  const fonte = chave => fontes[chave] || (fontes[chave] = (location.protocol === 'file:' ? Promise.resolve(caminho(chave)) : fetch(caminho(chave)).then(r => { if (!r.ok) throw new Error('filme ' + r.status); return r.blob(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'video/webm' }))).catch(() => caminho(chave))).then(u => { baixados.add(chave); return u; }));
  const esperar = (v, nome) => new Promise((certo, errado) => {
    const fim = f => () => { clearTimeout(t); v.removeEventListener(nome, ok); v.removeEventListener('error', nao); f(); }, ok = fim(certo), nao = fim(() => errado(new Error('vídeo'))), t = setTimeout(nao, 12000);
    v.addEventListener(nome, ok); v.addEventListener('error', nao);
  });

  /* ---------- os rolos: três vídeos que se revezam ---------- */

  const rolos = [0, 1, 2].map(() => {
    const c = document.createElement('div'), v = document.createElement('video');
    v.muted = v.defaultMuted = v.playsInline = true; v.preload = 'auto'; v.disableRemotePlayback = true; v.disablePictureInPicture = true; v.tabIndex = -1;
    c.append(v); tela.append(c); return { c, v, chave: '', vez: 0 };
  });
  const esconder = r => { r.v.pause(); r.c.style.visibility = 'hidden'; r.c.style.opacity = 1; };
  rolos.forEach(esconder);
  /* um rolo que não está na tela nem saindo dela; de preferência um que já tenha esse filme */
  function pegar(chave, saindo) { const livres = rolos.filter(r => r !== saindo && (!naTela || (r !== naTela.r && !(naTela.gemeo && naTela.gemeo.r === r && naTela.chave === chave)))).sort((a, b) => a.vez - b.vez), r = livres.find(r => r.chave === chave) || livres[0]; r.vez = performance.now(); r.v.getAnimations().forEach(a => a.cancel()); r.c.getAnimations().forEach(a => a.cancel()); return r; }
  async function por(r, chave, seg) {
    const v = r.v, corre = corrido(chave); v.pause();
    if (r.chave !== chave || v.error || (corre && v.currentTime > 0)) { r.chave = chave; const u = corre ? caminho(chave) : await fonte(chave); if (r.chave !== chave) throw new Error('trocado'); v.src = u; await esperar(v, 'loadeddata'); }
    if (!corre && Math.abs(v.currentTime - seg) > .02) { v.currentTime = seg + .004; await esperar(v, 'seeked'); }
  }
  /* Há navegador (Safari) que toca o vídeo mas ignora a transparência. Um ponto do canto, que deveria ser vazio, conta; aí as bordas são esfumadas */
  let provado = false;
  function provarTransparencia(v) {
    if (provado) return; provado = true;
    try { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(v, 0, 0, 6, 6, 0, 0, 1, 1); tela.classList.toggle('opaco', x.getImageData(0, 0, 1, 1).data[3] > 250); } catch { /* página aberta do disco: o navegador não deixa olhar */ }
  }
  /* Há navegador que só deixa tocar depois de um toque na página: até lá, a cena aparece montada */
  const tocar = v => { const p = v.play(); if (p) p.catch(e => {
    if (e.name !== 'NotAllowedError') return;
    const n = naTela; if (n && n.r.v === v && v.currentTime < (n.f.laco || 3)) v.currentTime = n.f.laco || 3;
    if (semToque) return; semToque = true;
    const tentar = () => { semToque = false; removeEventListener('pointerdown', tentar); removeEventListener('keydown', tentar); if (naTela && !parado()) tocar(naTela.r.v); };
    addEventListener('pointerdown', tentar); addEventListener('keydown', tentar);
  }); };

  /* ---------- a foto que espera ---------- */

  /* Conexão lenta: se o filme não chega logo, uma foto da mesma cena fica no lugar dele, e ele entra por cima dela já montado */
  const COM_FOTO = new Set(['natal', 'marca', 'comercial-hora', 'estoque', 'marketing', 'trafego', 'contato']);
  const foto = (() => { const c = document.createElement('div'), v = document.createElement('img'); v.alt = ''; c.style.visibility = 'hidden'; c.append(v); tela.append(c); return { c, v, f: null }; })();
  function revelarFoto(f, vez) { const i = foto.v; i.onload = () => { if (vez !== pedido || naTela) return; foto.f = f; assentar(foto, f); foto.c.style.visibility = 'visible'; foto.c.animate([{ opacity: 0 }, { opacity: 1 }], 260); }; i.src = `assets/img/cenas/${f.cena}.webp`; }
  function guardarFoto() { foto.f = null; foto.v.onload = null; foto.c.style.visibility = 'hidden'; }

  /* ---------- luz ambiente das cenas escuras ---------- */

  /* O halo atrás do objeto e a mancha de luz no piso não fazem parte do filme: passam do quadro dele. São uma imagem só, que a página estica */
  const luzes = {}; let luzNaTela = '';
  function iluminar(f) {
    const id = f && f.luz ? f.cena : ''; if (id && !luzes[id]) { const i = luzes[id] = document.createElement('img'); i.alt = ''; i.className = 'luz'; i.decoding = 'async'; i.src = `${pasta}luz-${id}.webp`; i.ref = f; tela.prepend(i); void i.offsetWidth; }
    luzNaTela = id; for (const k in luzes) luzes[k].classList.toggle('acesa', k === id);
  }
  function assentarLuz() { const i = luzes[luzNaTela]; if (!i || !lugar) return; const f = i.ref, c = caixa(f), [x, y, l, a] = f.luz; i.style.width = (c.l * l).toFixed(1) + 'px'; i.style.height = (c.a * a).toFixed(1) + 'px'; i.style.transform = `translate(${(c.x + x * c.l).toFixed(1)}px, ${(c.y + y * c.a).toFixed(1)}px)`; }

  /* ---------- onde o filme fica ---------- */

  /* A caixa do objeto, dentro do quadro do filme, encosta no lugar que a página reservou */
  function medida() { const r = lugar.getBoundingClientRect(), y = Math.min(r.top, Math.max(0, LH - r.height)); return { x: r.left, y, l: r.width, a: r.height }; }
  function caixa(f) { const m = medida(), l = Math.min(m.l, m.a * f.prop), a = l / f.prop; return { x: m.x + (m.l - l) / 2, y: m.y + (m.a - a) / 2, l, a }; }
  function posicionar() {
    assentarLuz(); if (lugar && foto.f) assentar(foto, foto.f); if (!lugar || !naTela) return; const usados = [naTela.r]; if (naTela.gemeo) usados.push(naTela.gemeo.r);
    for (const r of usados) assentar(r, naTela.f);
  }
  function assentar(r, f) { const c = caixa(f), s = c.l / f.ref[2] / f.w; r.c.style.width = f.w + 'px'; r.c.style.height = f.h + 'px'; r.c.style.transform = `translate(${(c.x - f.ref[0] * f.w * s).toFixed(1)}px, ${(c.y - f.ref[1] * f.h * s).toFixed(1)}px) scale(${s.toFixed(4)})`; r.v.style.transformOrigin = `${((f.ref[0] + f.ref[2] / 2) * 100).toFixed(1)}% ${((f.ref[1] + f.ref[3] * .86) * 100).toFixed(1)}%`; }

  /* ---------- troca de filme ---------- */

  const nomear = (id, p = {}) => ({ comercial: () => 'comercial-' + p.visao, estoque: () => 'estoque' + (p.reposto ? '-cheio' : '') + (p.emPe ? '-pe' : ''), solucoes: () => 'solucoes-' + p.icone, integracao: () => `integracao-${p.cenario}-${p.etapa}`, encaixe: () => 'encaixe-' + p.etapa }[id] || (() => id))();

  /* ja: assume no lugar do 3D, com a cena já montada */
  function ir(id, onde, props, ja) {
    const chave = nomear(id, props), f = lista[chave]; if (onde) lugar = onde; if (!f) return false;
    if (chave === destino) { posicionar(); return true; }
    const antes = destino, de = lista[antes]; destino = chave; tingir(f.tema); LW = innerWidth; LH = innerHeight; iluminar(f); assentarLuz();
    /* troca: outro objeto. segue: o filme novo começa de onde o atual parou. corta: mesmo objeto, sem filme da passagem */
    passar(chave, ja ? 'corta' : !de || de.grupo !== f.grupo ? 'troca' : f.vem === antes ? 'segue' : 'corta'); return true;
  }
  async function passar(chave, modo) {
    const vez = ++pedido, f = lista[chave], quieto = parado(), pose = f.laco || 3, inicio = quieto ? pose : modo === 'segue' || (modo === 'troca' && !f.vem) ? 0 : f.laco;
    if (naTela && naTela.gemeo) { esconder(naTela.gemeo.r); naTela.gemeo = null; }
    camada.classList.add('some');
    const velho = naTela, saiu = velho && modo === 'troca' ? sair(velho, quieto) : null; if (saiu) naTela = null;
    guardarFoto(); const r = pegar(chave, saiu && velho.r), demora = !inicio && !naTela && COM_FOTO.has(chave) && !baixados.has(chave) ? setTimeout(revelarFoto, 450, f, vez) : 0;
    try { await Promise.all([por(r, chave, inicio), saiu]); if (vez === pedido && foto.f) await por(r, chave, f.laco); } catch { if (vez === pedido && aoFalhar) aoFalhar(); return; } finally { clearTimeout(demora); }
    if (vez !== pedido) return;
    if (foto.f) { const p = foto.f; setTimeout(() => { if (foto.f === p) guardarFoto(); }, 340); r.c.animate([{ opacity: 0 }, { opacity: 1 }], 320); } else foto.v.onload = null;
    provarTransparencia(r.v); const antigo = naTela; naTela = { r, f, chave, gemeo: null, evento: -1 }; LW = innerWidth; LH = innerHeight; assentar(r, f); r.c.style.visibility = 'visible'; r.c.style.opacity = 1; r.c.style.zIndex = 2;
    if (antigo) { antigo.r.c.style.zIndex = 1; const d = quieto ? 1 : modo === 'segue' ? 200 : 320; r.c.animate([{ opacity: 0 }, { opacity: 1 }], d); setTimeout(() => { if (!naTela || naTela.r !== antigo.r) esconder(antigo.r); }, d); }
    else if (modo === 'troca' && inicio && !quieto) r.v.animate([{ transform: 'scale(.05)' }, { transform: 'scale(1.04)', offset: .7 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
    if (!quieto && !coberto) tocar(r.v);
    escreverRotulos(f); if (aoParar && f.eventos && quieto) aoParar(null); quadroUnico();
    if (opcoes.seguintes) for (const s of opcoes.seguintes()) { const k = nomear(...s); if (lista[k] && !corrido(k)) await fonte(k); }
  }
  /* O objeto encolhe antes de o próximo chegar */
  function sair(n, quieto) {
    if (quieto) { esconder(n.r); return null; }
    return n.r.v.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.82)', opacity: .9, offset: .55 }, { transform: 'scale(.1)', opacity: 0 }], { duration: 250, easing: 'ease-in', fill: 'forwards' }).finished.then(a => { esconder(n.r); a.cancel(); }, () => esconder(n.r));
  }
  let relogioTema = 0;
  function tingir(tema) { tela.dataset.ceu = tema; clearTimeout(relogioTema); if (parado()) raiz.dataset.tema = tema; else relogioTema = setTimeout(() => { raiz.dataset.tema = tema; }, 290); }

  /* ---------- rótulos: cada um guarda o próprio caminho durante os 8 segundos ---------- */

  let marcas = [];
  function escreverRotulos(f) {
    marcas = (f.rotulos || []).map(r => { const s = document.createElement('span'); s.textContent = LW < 700 && r.curto || r.texto; s.className = (r.forte ? 'forte ' : '') + (r.raro ? 'raro' : ''); return { s, p: r.p }; });
    camada.replaceChildren(...marcas.map(m => m.s)); for (const m of marcas) m.meia = m.s.offsetWidth / 2 + 6;
  }
  function rotular(t) {
    const f = naTela.f, some = !marcas.length || (t < 1 && !parado()); camada.classList.toggle('some', some); if (some) return;
    const c = caixa(f), n = 16, x = (t + 6) % 8 / 8 * n, i = Math.floor(x) % n, j = (i + 1) % n, u = x - Math.floor(x);
    for (const m of marcas) { const a = m.p, px = a[i * 2] + (a[j * 2] - a[i * 2]) * u, py = a[i * 2 + 1] + (a[j * 2 + 1] - a[i * 2 + 1]) * u; m.s.style.transform = `translate(${entre(c.x + px * c.l, m.meia, LW - m.meia).toFixed(1)}px, ${(c.y + py * c.a).toFixed(1)}px) translate(-50%, -50%)`; }
  }
  /* As paradas das máquinas, na mesma hora em que acontecem no filme */
  function contar(t) {
    const e = naTela.f.eventos; if (!e || !aoParar) return; let i = -1; while (i + 1 < e.length && e[i + 1][0] <= t) i++; if (i === naTela.evento) return; naTela.evento = i;
    const somas = [0, 0, 0]; let p = null; for (let k = 0; k <= i; k++) { p = e[k][1]; if (typeof p === 'number') somas[paradas[p].linha] += paradas[p].min; }
    aoParar(typeof p === 'number' ? paradas[p] : p, p === 'fim' ? [0, 0, 0] : somas);
  }

  /* ---------- cada quadro ---------- */

  function quadro() {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    if (coberto || document.hidden) return;
    if (scrollY !== ultimaY) { ultimaY = scrollY; posicionar(); quadroUnico(); }
    if (!naTela || parado()) return;
    const n = naTela, f = n.f, v = n.r.v, t = v.currentTime; rotular(t); contar(t);
    /* se o navegador parou o vídeo por conta própria, ele volta a andar */
    if (v.paused && !v.ended && !semToque) { if (!n.parou) n.parou = performance.now(); else if (performance.now() - n.parou > 800) { n.parou = 0; tocar(v); } } else n.parou = 0;
    if (f.unico) { if (v.ended) { const c = n.chave; destino = ''; destino = c; passar(c, 'troca'); } return; }
    /* perto do fim, o rolo gêmeo já espera no começo do trecho; quando ele anda, assume a tela */
    const falta = f.fim - t;
    if (falta < 1.6 && !n.gemeo) { const g = { r: rolos.find(r => r !== n.r && r.chave === n.chave) || pegar(n.chave), pronto: false, foi: false }; n.gemeo = g; assentar(g.r, f); g.r.c.style.zIndex = 1; g.r.c.style.opacity = .001; g.r.c.style.visibility = 'visible'; por(g.r, n.chave, f.laco).then(() => { g.pronto = true; }, () => { if (n.gemeo === g) n.gemeo = null; }); }
    const g = n.gemeo; if (!g || !g.pronto) return;
    if (!g.foi && (falta < .075 || v.ended)) { g.foi = true; tocar(g.r.v); }
    if (g.foi && (g.r.v.currentTime > f.laco + .025 || v.ended)) { g.r.c.style.opacity = 1; g.r.c.style.zIndex = 2; const velho = n.r; n.r = g.r; n.gemeo = null; requestAnimationFrame(() => { if (naTela !== n || n.r !== velho) esconder(velho); }); }
  }
  const quadroUnico = () => { if (naTela && lugar) rotular(naTela.r.v.currentTime); };
  new ResizeObserver(() => { LW = innerWidth; LH = innerHeight; posicionar(); if (naTela) escreverRotulos(naTela.f); quadroUnico(); }).observe(tela);
  const andar = () => { const n = naTela; if (!n) return; if (parado() || coberto || document.hidden) return rolos.forEach(r => r.v.pause()); if (!n.r.v.ended) tocar(n.r.v); if (n.gemeo && n.gemeo.foi) tocar(n.gemeo.r.v); };
  document.addEventListener('visibilitychange', () => { if (vivo) andar(); });

  return {
    ir, nomear,
    comecar() { if (vivo) return; vivo = true; ultimaY = -1; requestAnimationFrame(quadro); },
    /* sai de cartaz: para os vídeos e esquece o que mostrava */
    largar() { vivo = false; pedido++; destino = ''; naTela = null; rolos.forEach(esconder); guardarFoto(); iluminar(null); marcas = []; },
    pausar(v) { pausado = v; andar(); },
    cobrir(v) { if (v !== coberto) { coberto = v; if (vivo) andar(); } },
    refazer() {}, get id() { return destino ? lista[destino].cena : ''; }, get chave() { return destino; }, get pronto() { return !!naTela; }, get visivel() { return !!naTela || !!foto.f; }, get vivo() { return vivo; }, get parado() { return parado(); }, get naTela() { return naTela; }, rolos
  };
}
