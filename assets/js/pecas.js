/* EG Tech: a oficina.
   Ferramentas para fabricar as peças das cenas: letras e logo com chanfro, peças torneadas,
   caixas de canto arredondado, tubos, texturas desenhadas e pontos de luz. */

function criarPecas(E) {
  'use strict';
  const T = THREE, PI2 = Math.PI * 2;
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = (a, b, x) => { const t = entre((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const semente = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;

  /* ---------- tempo: como uma peça chega ---------- */

  const sai = x => 1 - Math.pow(1 - entre(x, 0, 1), 3);
  /* passa um pouco do ponto e volta, como um objeto que assenta */
  const salta = (x, f = 1.5) => { const t = entre(x, 0, 1) - 1; return 1 + (f + 1) * t * t * t + f * t * t; };
  /* mola amortecida: guarda posição e velocidade em o */
  function mola(o, alvo, forca, freio, dt) { const n = Math.ceil(dt / .012); for (let i = 0; i < n; i++) { o.v += ((alvo - o.x) * forca - o.v * freio) * dt / n; o.x += o.v * dt / n; } return o.x; }

  /* ---------- movimento de espera ----------
     Depois que a peça chega, ela continua viva. Todo movimento de espera cabe inteiro em 8 segundos e emenda
     em si mesmo, sem tranco. onda: vai e volta k vezes nesse tempo. passa: um pulso que corre de x = 0 a x = 1 e descansa. */
  const CICLO = 8, onda = (t, k = 1, fase = 0) => Math.sin(t / CICLO * PI2 * k + fase);
  const passa = (t, x, largo = .14, parte = .5) => { const d = ((t / CICLO % 1) / parte * (1 + largo * 6) - largo * 3 - x) / largo; return Math.exp(-d * d); };

  /* ---------- materiais ---------- */

  const cor = c => c instanceof T.Color ? c : new T.Color(c);
  const laca = (c, o) => new T.MeshPhysicalMaterial({ color: cor(c), roughness: .46, clearcoat: 1, clearcoatRoughness: .1, ...o });
  const fosco = (c, o) => new T.MeshStandardMaterial({ color: cor(c), roughness: .78, ...o });
  const metal = (c, o) => new T.MeshStandardMaterial({ color: cor(c), metalness: 1, roughness: .26, ...o });
  const aceso = (c, f = 1, o) => new T.MeshBasicMaterial({ color: cor(c).clone().multiplyScalar(f), ...o });
  /* Vidro: quase invisível de frente, refletindo mais nas bordas */
  function vidro(c, { meio: a = .07, borda: b = .62, ...o } = {}) {
    const m = new T.MeshPhysicalMaterial({ color: cor(c), roughness: .04, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, transparent: true, opacity: 1, depthWrite: false, side: T.FrontSide, ...o });
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float rasante = 1. - abs( dot( normalize( vViewPosition ), normal ) ), brilhoV = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
      diffuseColor.a = clamp( mix( ${a.toFixed(3)}, ${b.toFixed(3)}, rasante * rasante * rasante ) + smoothstep( .75, 1.6, brilhoV ) * .75, 0., 1. ) * opacity;
      #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => `vidro ${a} ${b}`;
    return m;
  }

  /* ---------- do desenho ao contorno ---------- */

  /* Lê um caminho de SVG (M L Q C Z) e devolve linhas fechadas, com mais pontos onde a curva aperta */
  function contornos(caminho, f) {
    const t = caminho.match(/[MLQCZ]|-?[\d.]+/g) || [], saida = []; let i = 0, l = null, x = 0, y = 0;
    const n = () => +t[i++], ponto = (a, b) => { const p = f ? f(a, b) : [a, b], u = l[l.length - 1]; if (!u || Math.hypot(u[0] - p[0], u[1] - p[1]) > 1e-5) l.push(p); };
    const giro = (...p) => { let g = 0; for (let k = 2; k < p.length; k++) { const a = [p[k - 1][0] - p[k - 2][0], p[k - 1][1] - p[k - 2][1]], b = [p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]]; if (Math.hypot(...a) > 1e-6 && Math.hypot(...b) > 1e-6) g += Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])); } return g; };
    while (i < t.length) {
      const c = t[i++];
      if (c === 'M') { l = []; saida.push(l); x = n(); y = n(); ponto(x, y); }
      else if (c === 'L') { x = n(); y = n(); ponto(x, y); }
      else if (c === 'Q') { const a = n(), b = n(), e = n(), g = n(), q = Math.max(1, Math.ceil(giro([x, y], [a, b], [e, g]) / .11)); for (let k = 1; k <= q; k++) { const u = k / q, v = 1 - u; ponto(v * v * x + 2 * v * u * a + u * u * e, v * v * y + 2 * v * u * b + u * u * g); } x = e; y = g; }
      else if (c === 'C') { const a = n(), b = n(), d = n(), h = n(), e = n(), g = n(), q = Math.max(1, Math.ceil(giro([x, y], [a, b], [d, h], [e, g]) / .09)); for (let k = 1; k <= q; k++) { const u = k / q, v = 1 - u; ponto(v * v * v * x + 3 * v * v * u * a + 3 * v * u * u * d + u * u * u * e, v * v * v * y + 3 * v * v * u * b + 3 * v * u * u * h + u * u * u * g); } x = e; y = g; }
    }
    return saida.map(p => { const a = p[0], b = p[p.length - 1]; if (p.length > 1 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) p.pop(); return p; }).filter(p => p.length > 2);
  }
  const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
  const contem = (p, [x, y]) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };

  /* Troca cada quina viva por um arco curto: é o que dá o brilho fino nas bordas */
  function arredondar(p, raio) {
    const n = p.length, s = [];
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
      const g = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]), q = Math.abs(g);
      if (q < .3 || !raio) { s.push(b); continue; }
      const d = Math.min(raio * Math.tan(Math.min(q, 2.7) / 2), lu * .46, lv * .46), e = [b[0] - u[0] / lu * d, b[1] - u[1] / lu * d], f = [b[0] + v[0] / lv * d, b[1] + v[1] / lv * d], k = Math.max(3, Math.ceil(q / .16)), w = Math.cos(q / 2);
      for (let j = 0; j <= k; j++) { const t = j / k, o = 1 - t, z = o * o + 2 * o * t * w + t * t; s.push([(o * o * e[0] + 2 * o * t * w * b[0] + t * t * f[0]) / z, (o * o * e[1] + 2 * o * t * w * b[1] + t * t * f[1]) / z]); }
    }
    return s.filter((a, i) => { const b = s[(i + s.length - 1) % s.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-5; });
  }

  /* Contornos viram sólido, com chanfro redondo na frente e atrás.
     Grupo 0: face e chanfro da frente. Grupo 1: laterais e fundo. */
  function solido(linhas, { prof = 1, chanfro = .05, canto = chanfro * 1.3, passos = 5, atras = true }) {
    const aneis = linhas.map(p => arredondar(p, canto)), fora = aneis.filter(p => aneis.filter(o => o !== p && contem(o, p[0])).length % 2 === 0);
    const P = [], N = [], U = [], frente = [], resto = [];
    const ponto = (x, y, z, a, b, c) => { P.push(x, y, z); N.push(a, b, c); U.push(x, y); return P.length / 3 - 1; };
    const perfil = [];
    for (let i = 0; i <= passos; i++) { const a = i / passos * Math.PI / 2; perfil.push({ d: chanfro * (1 - Math.sin(a)), z: prof / 2 - chanfro * (1 - Math.cos(a)), r: Math.sin(a), n: Math.cos(a) }); }
    if (atras) for (let i = passos; i >= 0; i--) { const a = i / passos * Math.PI / 2; perfil.push({ d: chanfro * (1 - Math.sin(a)), z: -prof / 2 + chanfro * (1 - Math.cos(a)), r: Math.sin(a), n: -Math.cos(a) }); } else perfil.push({ d: 0, z: -prof / 2, r: 1, n: 0 });
    function anel(p, furo) {
      if ((area(p) > 0) === furo) p = p.slice().reverse();
      const n = p.length, seg = p.map((a, i) => { const b = p[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l, l]; });
      const normal = p.map((_, i) => { const a = seg[(i + n - 1) % n], b = seg[i], x = a[0] * a[2] + b[0] * b[2], y = a[1] * a[2] + b[1] * b[2], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
      const quina = p.map((_, i) => { const a = seg[(i + n - 1) % n], b = seg[i], k = Math.max(.35, 1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]; });
      /* Até onde cada ponto pode andar para dentro sem cruzar com o outro lado: o raio do maior círculo que cabe ali */
      const folga = p.map((a, i) => { let r = Infinity; for (let j = 0; j < n; j++) { if (j === i) continue; const x = p[j][0] - a[0], y = p[j][1] - a[1], k = -(x * normal[i][0] + y * normal[i][1]); if (k > 1e-7) r = Math.min(r, (x * x + y * y) / (2 * k)); } return r * .97; });
      const recuo = d => p.map((a, i) => { const e = Math.min(d, folga[i]); return [a[0] - quina[i][0] * e, a[1] - quina[i][1] * e]; });
      const voltas = perfil.map(f => { const q = recuo(f.d); return q.map((a, i) => ponto(a[0], a[1], f.z, normal[i][0] * f.r, normal[i][1] * f.r, f.n)); });
      for (let k = 0; k < voltas.length - 1; k++) { const onde = k < passos ? frente : resto; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = voltas[k][i], b = voltas[k][j], c = voltas[k + 1][i], d = voltas[k + 1][j]; onde.push(a, c, b, b, c, d); } }
      return { frente: recuo(chanfro), atras: recuo(atras ? chanfro : 0) };
    }
    for (const f of fora) {
      const furos = aneis.filter(o => o !== f && !fora.includes(o) && contem(f, o[0])), a = anel(f, false), b = furos.map(o => anel(o, true));
      const v2 = l => l.map(p => new T.Vector2(p[0], p[1]));
      for (const [lado, z, onde] of [['frente', prof / 2, frente], ['atras', -prof / 2, resto]]) {
        const c = v2(a[lado]), h = b.map(o => v2(o[lado])), todos = [...c, ...h.flat()], tri = T.ShapeUtils.triangulateShape(c, h), i0 = P.length / 3, s = z > 0 ? 1 : -1;
        todos.forEach(p => ponto(p.x, p.y, z, 0, 0, s));
        tri.forEach(([p, q, r]) => s > 0 ? onde.push(i0 + p, i0 + q, i0 + r) : onde.push(i0 + p, i0 + r, i0 + q));
      }
    }
    const g = geometria(P, N, [...frente, ...resto], U);
    g.addGroup(0, frente.length, 0); g.addGroup(frente.length, resto.length, 1);
    return g;
  }
  function geometria(p, n, i, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (i) g.setIndex(i);
    return g;
  }

  /* ---------- torno: gira um perfil [raio, altura] em volta do eixo ---------- */

  function torno(perfil, lados = 64, quina = .6) {
    const seg = []; for (let i = 0; i < perfil.length - 1; i++) { const [a, b] = perfil[i], [c, d] = perfil[i + 1], l = Math.hypot(c - a, d - b) || 1; seg.push([(d - b) / l, (a - c) / l, l]); }   // normal de cada trecho, para fora
    const P = [], N = [], U = [], I = [], volta = (r, y, nx, ny, v) => { const k = P.length / 3; for (let j = 0; j <= lados; j++) { const a = j / lados * PI2, s = Math.sin(a), c = Math.cos(a); P.push(r * s, y, r * c); N.push(nx * s, ny, nx * c); U.push(j / lados, v); } return k; };
    const liga = (a, b) => { for (let j = 0; j < lados; j++) I.push(a + j, a + j + 1, b + j, b + j, a + j + 1, b + j + 1); };
    const mistura = (a, b) => { const x = a[0] * a[2] + b[0] * b[2], y = a[1] * a[2] + b[1] * b[2], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    let antes = null;
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i], a = seg[i - 1], b = seg[i + 1], viva = (p, q) => p[0] * q[0] + p[1] * q[1] < Math.cos(quina);
      const n0 = a && !viva(a, s) ? mistura(a, s) : s, n1 = b && !viva(s, b) ? mistura(s, b) : s;
      const ini = antes !== null && a && !viva(a, s) ? antes : volta(perfil[i][0], perfil[i][1], n0[0], n0[1], i / seg.length), fim = volta(perfil[i + 1][0], perfil[i + 1][1], n1[0], n1[1], (i + 1) / seg.length);
      liga(ini, fim); antes = fim;
    }
    return geometria(P, N, I, U);
  }
  /* Trecho de arco para usar num perfil */
  const arco = (cx, cy, r, de, ate, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = de + (ate - de) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

  /* ---------- caixa de canto redondo ---------- */

  /* Vértices de um cubo em que cada canto é um pedaço de esfera. A caixa nasce ao afastar os cantos,
     por isso o arredondado não deforma, qualquer que seja o tamanho. */
  function cantos(k) {
    const P = [], S = [], I = [], e = []; for (let i = 0; i <= k; i++) e.push([-Math.tan((1 - i / k) * Math.PI / 4), -1]); for (let i = 0; i <= k; i++) e.push([Math.tan(i / k * Math.PI / 4), 1]);
    const m = e.length;
    for (const [a, b, c, s] of [[0, 1, 2, 1], [0, 2, 1, -1], [1, 2, 0, 1], [1, 0, 2, -1], [2, 0, 1, 1], [2, 1, 0, -1]]) {
      const i0 = P.length / 3;
      for (let v = 0; v < m; v++) for (let u = 0; u < m; u++) { const p = [0, 0, 0], g = [0, 0, 0]; p[a] = s; p[b] = e[u][0]; p[c] = e[v][0]; g[a] = s; g[b] = e[u][1]; g[c] = e[v][1]; const l = Math.hypot(...p); P.push(p[0] / l, p[1] / l, p[2] / l); S.push(...g); }
      for (let v = 0; v < m - 1; v++) for (let u = 0; u < m - 1; u++) { const q = i0 + v * m + u; I.push(q, q + 1, q + m, q + m, q + 1, q + m + 1); }
    }
    return { P, S, I };
  }
  /* O mesmo recurso para cilindros de borda arredondada */
  function bordas(lados, k) {
    const P = [], S = [], I = [], anel = (f, s) => { const i = P.length / 3; for (let j = 0; j <= lados; j++) { const a = j / lados * PI2, x = Math.sin(a), z = Math.cos(a); P.push(x * Math.cos(f), Math.sin(f), z * Math.cos(f)); S.push(x, s, z); } return i; }, liga = (a, b) => { for (let j = 0; j < lados; j++) I.push(a + j, a + j + 1, b + j, b + j, a + j + 1, b + j + 1); };
    let antes = null; for (const s of [-1, 1]) for (let i = 0; i <= k; i++) { const f = (s < 0 ? i / k - 1 : i / k) * Math.PI / 2, v = anel(f, s); if (antes !== null) liga(antes, v); antes = v; }
    for (const s of [-1, 1]) { const c = P.length / 3; P.push(0, s, 0); S.push(0, s, 0); const v = c + 1; for (let j = 0; j <= lados; j++) { const a = j / lados * PI2; P.push(0, s, 0); S.push(Math.sin(a), s, Math.cos(a)); } for (let j = 0; j < lados; j++) s > 0 ? I.push(c, v + j, v + j + 1) : I.push(c, v + j + 1, v + j); }
    return { P, S, I };
  }
  function caixa(w, h, d, r = .05, k = 3) {
    const { P, S, I } = cantos(k), p = [], n = [], uv = [], m = [w / 2, h / 2, d / 2]; r = Math.min(r, ...m);
    for (let i = 0; i < P.length; i++) { p.push(P[i] * r + S[i] * (m[i % 3] - r)); n.push(P[i]); }
    for (let i = 0; i < p.length; i += 3) uv.push(p[i] / w + .5, p[i + 1] / h + .5);
    return geometria(p, n, I, uv);
  }

  /* Muitas caixas num desenho só. Cada uma tem lugar, giro, tamanho, raio de canto e cor */
  /* extra: ajuste no desenho do material. redonda: em vez de caixas, cilindros com esse número de lados */
  const ESTICA = { pars: 'attribute vec3 canto; attribute vec4 aMeia; varying vec3 vPeca, vMeia;\n', corpo: 'vec3 transformed = position * aMeia.w + canto * max( aMeia.xyz - aMeia.w, 0. ); vPeca = transformed; vMeia = aMeia.xyz;' };
  function esticar(m, extra) {
    const antes = Object.hasOwn(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
    m.onBeforeCompile = s => { if (antes) antes(s); s.vertexShader = ESTICA.pars + s.vertexShader.replace('#include <begin_vertex>', ESTICA.corpo); if (extra) extra(s); };
    m.customProgramCacheKey = () => 'estica' + (antes ? antes.toString() : '') + (extra ? extra.toString() : '');
    return m;
  }
  const tocaEstica = esticar(E.matToca()), fundoEstica = esticar(new T.MeshDepthMaterial());
  class Caixas extends T.InstancedMesh {
    constructor(n, material, k = 2, extra, redonda) {
      const { P, S, I } = redonda ? bordas(redonda, k) : cantos(k), g = geometria(P, P, I); g.setAttribute('canto', new T.Float32BufferAttribute(S, 3));
      super(g, esticar(material, extra), n);
      this.meia = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aMeia', this.meia);
      this.setColorAt(0, new T.Color(1, 1, 1));
      this.castShadow = this.receiveShadow = true; this.frustumCulled = false; this.customDepthMaterial = fundoEstica; this.userData.toca = tocaEstica;
      this.lista = Array.from({ length: n }, () => ({ p: new T.Vector3(), q: new T.Quaternion(), m: new T.Vector3(), r: .03, v: true }));
    }
    /* lugar e tamanho de uma caixa; s encolhe a caixa inteira */
    por(i, x, y, z, w, h, d, r, s = 1) { const o = this.lista[i]; o.p.set(x, y, z); o.m.set(w / 2 * s, h / 2 * s, d / 2 * s); o.r = r * s; o.v = s > .002; this.gravar(i); }
    gravar(i) { const o = this.lista[i]; M4.compose(o.p, o.q, UM); this.setMatrixAt(i, M4); this.meia.setXYZW(i, o.v ? o.m.x : 0, o.v ? o.m.y : 0, o.v ? o.m.z : 0, o.v ? Math.min(o.r, o.m.x, o.m.y, o.m.z) : 0); this.instanceMatrix.needsUpdate = this.meia.needsUpdate = true; }
    pintar(i, c) { this.setColorAt(i, c); this.instanceColor.needsUpdate = true; }
    /* qual caixa o raio acerta primeiro */
    acertar(raio) {
      let melhor = -1, perto = Infinity;
      this.lista.forEach((o, i) => { if (!o.v) return; V1.copy(raio.origin).sub(o.p); V2.copy(raio.direction); Q1.copy(o.q).invert(); V1.applyQuaternion(Q1); V2.applyQuaternion(Q1); let a = 0, b = Infinity; for (const e of ['x', 'y', 'z']) { const k = 1 / (V2[e] || 1e-9), u = (-o.m[e] - V1[e]) * k, w = (o.m[e] - V1[e]) * k; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); } if (a < b && a < perto) { perto = a; melhor = i; } });
      return { i: melhor, d: perto };
    }
  }
  const M4 = new T.Matrix4(), UM = new T.Vector3(1, 1, 1), V1 = new T.Vector3(), V2 = new T.Vector3(), Q1 = new T.Quaternion();

  /* ---------- tubos ---------- */

  function tubo(pontos, raio, { passos = 64, lados = 14, fechado = false, pontas = true } = {}) {
    const c = pontos instanceof T.Curve ? pontos : new T.CatmullRomCurve3(pontos.map(p => new T.Vector3(...p)), fechado, 'centripetal'), g = new T.TubeGeometry(c, passos, raio, lados, fechado);
    if (fechado || !pontas) return g;
    const a = c.getPointAt(0), b = c.getPointAt(1), e = new T.SphereGeometry(raio, lados, 8);
    return juntar([[g], [e, pos(a.x, a.y, a.z)], [e, pos(b.x, b.y, b.z)]]);
  }
  const pos = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
  /* Junta várias geometrias numa só: [geometria, matriz, cor] */
  function juntar(lista) {
    let n = 0, m = 0; const colorida = lista.some(l => l[2]), N3 = new T.Matrix3();
    for (const [g] of lista) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = colorida ? new Float32Array(n * 3).fill(1) : null, I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let a = 0, b = 0;
    for (const [g, mat, c] of lista) {
      const p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv, x = mat && mat.determinant() < 0; if (mat) N3.getNormalMatrix(mat);
      for (let i = 0; i < p.count; i++) { V1.fromBufferAttribute(p, i); V2.fromBufferAttribute(q, i); if (mat) { V1.applyMatrix4(mat); V2.applyMatrix3(N3).normalize(); } V1.toArray(P, (a + i) * 3); V2.toArray(N, (a + i) * 3); if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); } if (c) c.toArray(C, (a + i) * 3); }
      const k = g.index ? g.index.count : p.count; for (let i = 0; i < k; i++) { const e = x ? i - i % 3 + [0, 2, 1][i % 3] : i; I[b + i] = a + (g.index ? g.index.getX(e) : e); }
      a += p.count; b += k;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); if (C) g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
    return g;
  }
  /* Peça pronta, que faz e recebe sombra */
  function peca(g, m, onde, sombra = true) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = sombra; if (onde) onde.add(o); return o; }
  const grupo = onde => { const g = new T.Group(); if (onde) onde.add(g); return g; };

  /* ---------- texturas desenhadas ---------- */

  function pintura(w, h, desenhar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); desenhar(x, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, E.r.capabilities.getMaxAnisotropy()); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.redesenhar = f => { x.clearRect(0, 0, w, h); f(x, w, h); t.needsUpdate = true; };
    return t;
  }

  /* ---------- pontos de luz e neve ---------- */

  /* Cada ponto: lugar, cor, tamanho e força. Clareiam o que está atrás (brilho) ou cobrem (neve) */
  function pontos(n, { soma = true, nucleo = 2.6, neblina = 0 } = {}) {
    const g = new T.BufferGeometry(), A = { p: new Float32Array(n * 3), c: new Float32Array(n * 3).fill(1), t: new Float32Array(n * 2) };
    const ap = new T.BufferAttribute(A.p, 3), ac = new T.BufferAttribute(A.c, 3), at = new T.BufferAttribute(A.t, 2); for (const a of [ap, ac, at]) a.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position', ap); g.setAttribute('cor', ac); g.setAttribute('tam', at);
    const m = new T.ShaderMaterial({
      uniforms: { altura: E.uAltura }, transparent: true, depthWrite: false, toneMapped: false, ...(soma ? { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor } : {}),
      vertexShader: `attribute vec3 cor; attribute vec2 tam; uniform float altura; varying vec4 vCor; varying float vPx;
        void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float s=tam.x*projectionMatrix[1][1]*altura/gl_Position.w; vPx=max(s,1.5); gl_PointSize=vPx; vCor=vec4(cor,tam.y*min(1.,s*s/(vPx*vPx))); }`,
      fragmentShader: `varying vec4 vCor; varying float vPx;
        void main(){ float d=length(gl_PointCoord-.5)*2.; ${soma ? `float j=max(0.,1.-d*d), a=exp(-d*d*${nucleo.toFixed(2)})*j*j*vCor.a; if(a<=.002) discard; gl_FragColor=sRGBTransferOETF(vec4(vCor.rgb,1.))*a;` : `float a=(1.-smoothstep(${Math.max(0, 1 - nucleo).toFixed(2)}-1.5/vPx,1.,d))*vCor.a; if(a<=.002) discard; gl_FragColor=sRGBTransferOETF(vec4(vCor.rgb,a));`}
        }`
    });
    const o = new T.Points(g, m); o.frustumCulled = false; o.layers.set(2); o.renderOrder = 5;
    o.por = (i, x, y, z) => { A.p[i * 3] = x; A.p[i * 3 + 1] = y; A.p[i * 3 + 2] = z; ap.needsUpdate = true; };
    o.cor = (i, c) => { A.c[i * 3] = c.r; A.c[i * 3 + 1] = c.g; A.c[i * 3 + 2] = c.b; ac.needsUpdate = true; };
    o.tam = (i, t, f) => { A.t[i * 2] = t; A.t[i * 2 + 1] = f; at.needsUpdate = true; };
    o.A = A;
    return o;
  }

  return { T, PI2, CICLO, entre, suave, semente, sai, salta, mola, onda, passa, cor, laca, fosco, metal, aceso, vidro, contornos, area, contem, arredondar, solido, geometria, torno, arco, cantos, caixa, Caixas, esticar, tubo, pos, juntar, peca, grupo, pintura, pontos };
}
