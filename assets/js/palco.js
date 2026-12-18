/* EG Tech: o palco.
   Escolhe a cena conforme a página rola, põe a câmera no lugar reservado a ela
   e responde ao mouse, ao arraste e ao toque. A rolagem nunca é alterada. */

function criarPalco(tela, E, X, opcoes) {
  'use strict';

  const { rotulos: camada, dica, aoTrocar, aoDesistir } = opcoes, { T, raio } = E;
  const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)'), dedo = matchMedia('(pointer: coarse)');
  const entre = (v, a, b) => Math.min(b, Math.max(a, v)), liso = t => t * t * t * (t * (t * 6 - 15) + 10);
  const mistura = (a, b, k) => typeof b === 'number' ? a + (b - a) * k : b.map((v, i) => a[i] + (v - a[i]) * k);
  const combina = (a, b, k) => { const r = {}; for (const c in b) r[c] = mistura(a[c] === undefined ? b[c] : a[c], b[c], k); return r; };
  const parado = () => pausado || menos.matches;

  let cena = null, lugar = null, t = 0, pausado = false, coberto = false, vivo = true, refazer = true, avanco = 0;
  let saida = null;                                   // pedido de troca, enquanto o objeto atual vai embora
  let vista = null, vistaDe = null, area = null, desvio = null, mix = 1;
  let luz = null, luzDe = null, luzPara = null, tema = '', tinge = 1;
  let LW = 1, LH = 1;

  /* ---------- troca de cena ---------- */

  const CORES = ['fundoA', 'fundoB', 'halo', 'haloPos', 'tinta', 'poca', 'vinheta'];
  const cores = c => { const r = {}; for (const k of CORES) r[k] = c.luz[k]; return r; };
  const camera = c => ({ giro: c.vista.giro, queda: c.vista.queda, alvo: c.vista.alvo, caixa: c.vista.caixa, balanco: c.vista.balanco || 0 });
  const foraDaTela = () => !area || Math.min(1, area.y + area.a) - Math.max(0, area.y) < area.a * .2;

  function aparece(c) { for (let i = 0; i < 90; i++) { c.desde += .05; if (c.quadro) c.quadro(t + i * .05, .05); } }   // chega pronta, sem mostrar o caminho
  function ir(id, onde, props, modo, forcar) {
    const c = X.cenas[id];
    if (c === cena) {
      if (saida) { saida = null; E.raiz.scale.setScalar(1); E.raiz.rotation.y = 0; tingir(c); }
      const igual = !props || Object.keys(props).every(k => c[k] === props[k]);
      if (onde) lugar = onde;
      if (!igual || forcar) { Object.assign(c, props || {}); c.montar(true); if (parado()) aparece(c); escreverRotulos(); if (aoTrocar) aoTrocar(id, c); }
      vistaDe = vista && { ...vista }; mix = parado() || !vista ? 1 : 0;
      if (area && lugar) { const a = medida(); desvio = { x: area.x - a.x, y: area.y - a.y, l: area.l - a.l, a: area.a - a.a }; } else desvio = null;
      refazer = true; return;
    }
    const pedido = { id, onde, props, t: saida ? saida.t : 0 };
    tingir(c);
    /* o objeto atual encolhe antes de o novo chegar; se já saiu da tela, o novo entra direto */
    if (!cena || parado() || foraDaTela()) { saida = null; entrar(pedido); } else saida = pedido;
  }
  function entrar({ id, onde, props }) {
    const c = X.mostrar(id);
    if (cena) E.raiz.remove(cena.grupo);
    E.raiz.scale.setScalar(1); E.raiz.rotation.y = 0; E.raiz.add(c.grupo);
    cena = c; if (onde) lugar = onde; Object.assign(c, props || {}); c.desde = 0; c.rotulos = null; c.montar(false); E.iluminar(c.luz);
    if (parado()) aparece(c);
    vista = camera(c); mix = 1; desvio = null; mao.quente = -1; ritmo.espera = 40; ritmo.vistos = ritmo.seguidas = 0;
    escreverRotulos(); if (aoTrocar) aoTrocar(id, c); refazer = true;
  }
  /* o fundo muda de cor aos poucos, e o texto da página troca de cor junto */
  function tingir(c) { luzPara = cores(c); tema = c.tema; if (!luz || parado()) { luz = luzPara; tinge = 1; raiz.dataset.tema = tema; } else { luzDe = luz; tinge = 0; } refazer = true; }

  /* ---------- onde a cena fica na tela ---------- */

  function medida() {
    const r = lugar.getBoundingClientRect(), a = r.height / LH, y = Math.min(r.top / LH, Math.max(0, 1 - a));
    avanco = entre(.5 - (r.top + r.height / 2 - LH / 2) / (LH * 1.4), 0, 1);
    return { x: r.left / LW, y, l: r.width / LW, a };
  }

  /* ---------- rótulos presos a pontos da cena ---------- */

  let marcas = [];
  function escreverRotulos() {
    marcas = (cena.rotulos || []).map(r => { const s = document.createElement('span'); s.textContent = LW < 700 && r.curto || r.texto; s.className = (r.forte ? 'forte ' : '') + (r.raro ? 'raro' : ''); return { s, p: r.p, lado: r.lado || 0 }; });
    camada.classList.add('some');
    camada.replaceChildren(...marcas.map(m => m.s));
    for (const m of marcas) m.meia = m.s.offsetWidth / 2 + 6;
  }
  function moverRotulos() {
    const some = !!saida || (cena.desde < .9 && !parado());
    camada.classList.toggle('some', some);
    if (some) return;
    for (const m of marcas) { const [x, y] = E.projetar(...m.p, m.lado); m.s.style.transform = `translate(${entre(x * LW, m.meia, LW - m.meia).toFixed(1)}px, ${(y * LH).toFixed(1)}px) translate(-50%, -50%)`; }
  }

  /* ---------- mouse, arraste e toque ---------- */

  const mao = { x: .5, y: .5, sx: .5, sy: .5, ax: .5, ay: .5, vx: 0, vy: 0, sobre: false, mexeu: 0, aperta: null, giro: 0, solto: 0, quente: -1, raio: raio.ray };
  function leva(ev) { mao.x = ev.clientX / LW; mao.y = ev.clientY / LH; mao.sobre = ev.target === tela; mao.mexeu = performance.now(); }
  addEventListener('pointermove', ev => {
    leva(ev);
    if (!mao.aperta || mao.aperta.id !== ev.pointerId) return;
    const dx = ev.clientX - mao.aperta.x;
    if (Math.abs(ev.clientX - mao.aperta.x0) > 6) { mao.aperta.arrasta = true; raiz.classList.add('arrastando'); }
    if (mao.aperta.arrasta) { mao.giro += dx * .0065; mao.solto = dx * .0065 * 60; }
    mao.aperta.x = ev.clientX; refazer = true;
  }, { passive: true });
  tela.addEventListener('pointerdown', ev => { if (ev.button) return; leva(ev); mao.solto = 0; mao.aperta = { id: ev.pointerId, x: ev.clientX, x0: ev.clientX, y0: ev.clientY }; if (ev.pointerType === 'mouse') tela.setPointerCapture(ev.pointerId); });
  const solta = ev => {
    const a = mao.aperta; if (!a || a.id !== ev.pointerId) return;
    mao.aperta = null; raiz.classList.remove('arrastando');
    if (ev.type === 'pointerup' && !a.arrasta && Math.abs(ev.clientY - a.y0) < 8) tocar();
    if (ev.pointerType !== 'mouse') mao.sobre = false;
  };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  raiz.addEventListener('pointerleave', () => { mao.sobre = false; });

  const apontado = () => { E.mirar(mao.x, mao.y); return cena.acertar ? cena.acertar(raio.ray) : -1; };
  const PLANO = new T.Plane(new T.Vector3(0, 0, 1), -.2), PONTO = new T.Vector3();
  function tocar() {
    if (!cena || saida) return;
    const m = apontado();
    if (cena.dica && m >= 0) { mostrarDica(m); if (cena.clicar && cena.clicar(m)) return; }
    if (parado()) return;
    /* cada objeto tem a própria reação; quem não tem dá uma volta */
    if (!(cena.tocar && cena.tocar(raio.ray, raio.ray.intersectPlane(PLANO, PONTO), m))) mao.solto += 3.4;
  }
  function mostrarDica(m) {
    const texto = m >= 0 && cena.dica ? cena.dica(m) : '';
    dica.hidden = !texto;
    if (!texto) return;
    if (dica.textContent !== texto) dica.textContent = texto;
    const l = dica.offsetWidth, x = entre(mao.x * LW + 18, 10, LW - l - 10), y = mao.y * LH - 14;
    dica.style.transform = `translate(${x}px, ${y}px) translateY(-100%)`;
  }
  let vezDica = 0;
  const destacar = m => { if (m === mao.quente) return; mao.quente = m; if (cena.apontar) { cena.apontar(m); refazer = true; } tela.style.cursor = m >= 0 ? 'pointer' : ''; };
  function observar() {
    if (!cena.dica || saida) { if (!dica.hidden) dica.hidden = true; if (mao.quente >= 0) destacar(-1); return; }
    if (dedo.matches) { if (!mao.sobre && performance.now() - mao.mexeu > 2600) dica.hidden = true; return; }
    if (!mao.sobre || mao.aperta || cena.desde < .9) { if (!dica.hidden) dica.hidden = true; if (!mao.sobre) destacar(-1); return; }
    if ((vezDica = (vezDica + 1) % 3)) return;
    const m = apontado(); mostrarDica(m); destacar(m);
  }

  /* ---------- ritmo: a qualidade se ajusta à máquina ---------- */

  const forcado = /[?&]3d=forcar/.test(location.search), teto = (devicePixelRatio || 1) > 1.3 ? 4 : 3;
  const ritmo = { tempos: [], desceu: false, lentas: 0, espera: 60, vistos: 0, seguidas: 0 };
  function medirRitmo(d) {
    if (forcado) return;
    /* três quadros seguidos muito demorados: nem espera a média. No nível mais leve, troca o 3D pelas imagens */
    if (d > .2 && ++ritmo.vistos > 3) { if (++ritmo.seguidas > 2) { ritmo.seguidas = ritmo.vistos = 0; ritmo.desceu = true; if (E.nivel > 0) E.ajustarNivel(Math.max(0, E.nivel - 2)); else desistir(); } return; }
    if (d <= .2) ritmo.seguidas = 0;
    if (d > .4) return;
    if (ritmo.espera > 0) { ritmo.espera--; return; }   // os primeiros quadros de uma cena ainda estão preparando materiais
    ritmo.tempos.push(d); if (ritmo.tempos.length < 45) return;
    const m = ritmo.tempos.sort((a, b) => a - b)[26]; ritmo.tempos = [];
    if (m > 1 / 38) {
      if (E.nivel > 0) { E.ajustarNivel(E.nivel - 1); ritmo.desceu = true; ritmo.espera = 20; }
      else if (m > 1 / 13 && ++ritmo.lentas > 2) desistir();
    } else if (m < 1 / 54 && !ritmo.desceu && E.nivel < teto) { E.ajustarNivel(E.nivel + 1); ritmo.espera = 20; }
  }
  function desistir() { vivo = false; dica.hidden = true; camada.replaceChildren(); if (aoDesistir) aoDesistir(); }

  /* ---------- cada quadro ---------- */

  let antes = 0, pulou = 0, ultimaY = -1;
  function quadro(agora) {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    if (!cena || document.hidden || coberto || !lugar) { antes = agora; return; }
    const passou = (agora - antes) / 1000;
    const quieto = agora - mao.mexeu > 6000 && mix === 1 && tinge === 1 && !saida && scrollY === ultimaY && cena.desde > 5;
    if (quieto && !pulou) { pulou = 1; return; }   // sem ninguém mexendo, desenha a metade dos quadros
    antes = agora;
    if (!quieto && !pulou) medirRitmo(passou);
    pulou = 0;
    passar(Math.min(passou, 1 / 18), parado());
  }
  function passar(dt, imovel) {
    const rolou = scrollY !== ultimaY; ultimaY = scrollY;
    if (imovel && !rolou && mix === 1 && tinge === 1 && !saida && !refazer) { observar(); return; }
    refazer = false;

    if (saida) {
      saida.t += dt; const e = Math.min(1, saida.t / .24);
      E.raiz.scale.setScalar(Math.max(1e-4, 1 - e * e * e)); E.raiz.rotation.y = e * e * .7;
      if (e >= 1) { const p = saida; saida = null; entrar(p); }
    }
    if (tinge < 1) { tinge = Math.min(1, tinge + dt / .7); luz = tinge < 1 ? combina(luzDe, luzPara, liso(tinge)) : luzPara; if (tinge > .42 && raiz.dataset.tema !== tema) raiz.dataset.tema = tema; }
    if (mix < 1) mix = Math.min(1, mix + dt / .95);
    const k = liso(mix), v = camera(cena), a = medida(), s1 = Math.pow(1 - mix, 2.4);
    vista = mix < 1 ? combina(vistaDe, v, k) : v;
    area = desvio && mix < 1 ? { x: a.x + desvio.x * s1, y: a.y + desvio.y * s1, l: a.l + desvio.l * s1, a: a.a + desvio.a * s1 } : a;

    if (!mao.aperta) { mao.giro += mao.solto * dt; mao.solto *= Math.exp(-dt * 3); mao.giro *= Math.exp(-dt * .55); }
    const puxa = imovel || dedo.matches ? 0 : 1, s = 1 - Math.exp(-dt * 4);
    mao.sx += (mao.x - mao.sx) * s; mao.sy += (mao.y - mao.sy) * s; mao.vx = mao.x - mao.ax; mao.vy = mao.y - mao.ay; mao.ax = mao.x; mao.ay = mao.y;
    E.apontar({ ...vista, giro: vista.giro + (avanco - .5) * vista.balanco + (imovel ? 0 : Math.sin(t * .31) * .035) + (mao.sx - .5) * .16 * puxa + mao.giro, queda: entre(vista.queda + (mao.sy - .5) * .07 * puxa, .03, 1.2) }, area);
    E.colorir({ ...luz, haloPos: [area.x + area.l / 2, 1 - (area.y + area.a * .42), luz.haloPos[2], 0] });

    if (!imovel) { t += dt; cena.desde += dt; E.mirar(mao.x, mao.y); if (cena.quadro && !saida) cena.quadro(t, dt, mao); }
    else if (cena.apontar && cena.quadro) cena.quadro(t, 0, mao);
    observar();
    E.desenhar(imovel);
    moverRotulos();
  }

  function medirTela() { LW = tela.clientWidth || innerWidth; LH = tela.clientHeight || innerHeight; E.medir(); refazer = true; }
  new ResizeObserver(medirTela).observe(tela);
  medirTela();
  tela.addEventListener('webglcontextlost', ev => { ev.preventDefault(); desistir(); });

  /* Fabrica as outras cenas nas folgas do navegador, para nenhuma troca engasgar */
  function aquecer(lista) {
    const folga = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 180);
    const proxima = () => { if (!vivo) return; if (E.aquecerLuz()) return void folga(proxima); const id = lista.shift(); if (!id) return; if (!X.cenas[id].pronta) { X.mostrar(id); E.compilar(X.cenas[id].grupo); } folga(proxima); };
    folga(proxima);
  }
  /* Adianta o tempo sem desenhar o caminho. Serve para fotografar as cenas */
  function adiantar(seg) {
    if (saida) { const p = saida; saida = null; entrar(p); }
    for (let s = 0; s < seg; s += 1 / 30) { t += 1 / 30; cena.desde += 1 / 30; if (cena.quadro) cena.quadro(t, 1 / 30, mao); }
    if (tinge < 1) { tinge = 1; luz = luzPara; raiz.dataset.tema = tema; }
    mix = 1; refazer = true; passar(1 / 120, false);
  }

  return {
    adiantar, aquecer, ir, quadro, passar, medirTela, aparece, tocar, mao,
    comecar() { antes = performance.now(); requestAnimationFrame(quadro); },
    pausar(v) { pausado = v; if (v && saida) { const p = saida; saida = null; entrar(p); } if (v && cena) { mix = 1; if (tinge < 1) { tinge = 1; luz = luzPara; raiz.dataset.tema = tema; } if (cena.desde < 4) aparece(cena); } refazer = true; },
    cobrir(v) { coberto = v; },
    get cena() { return saida ? X.cenas[saida.id] : cena; }, get naTela() { return cena; }, get pausado() { return pausado; }, get parado() { return parado(); }, get vivo() { return vivo; }, refazer() { refazer = true; }
  };
}
