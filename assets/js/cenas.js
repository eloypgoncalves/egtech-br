/* EG Tech: as cenas.
   Cada cena é um objeto inteiro, com material de verdade: pinheiro, logo, letras, gráfico, estante...
   Os números saem dos mesmos sorteios dos sistemas em demonstracoes/, então batem com as telas. */

function criarCenas(E, K) {
  'use strict';
  const { T, PI2, CICLO, entre, suave, semente, sai, salta, mola, onda, passa, cor, laca, fosco, metal, aceso, contornos, solido, torno, caixa, pos, juntar, peca, grupo, pontos, geometria } = K;

  const COR = {
    ciano: cor('#00afef'), claro: cor('#8fdcf8'), petroleo: cor('#05344a'), fundo: cor('#04293a'), azul: cor('#0d6288'), branco: cor('#ffffff'), gelo: cor('#e6eff4'), nevoa: cor('#c3d5df'),
    vermelho: cor('#e0202b'), ouro: cor('#ffb52e'), aco: cor('#c9d5dc'), chumbo: cor('#5d7482'), laranja: cor('#f47b20'), madeira: cor('#c99a63'), papelao: cor('#cf9f68')
  };

  /* ---------- as luzes ---------- */

  const L = E.linear, luzes = (a, b, resto) => ({
    fundoA: L(a), fundoB: L(b), halo: [0, 0, 0], haloPos: [.5, .5, 3, 0], vinheta: .1, tinta: [.42, .56, .68], poca: [0, 0, 0], pocaRaio: 5,
    ambiente: 'claro', env: .62, chave: 2.1, corChave: '#fff6ea', sol: [-.62, 1, .78], contra: .7, corContra: '#dcefff', atras: [.7, .5, -.9], ceu: ['#ffffff', '#b9c9d2', .25], centro: [0, 0], alcance: 9, sombra: .62, contato: .8, reflexo: .1, ...resto
  });
  const LUZ = {
    claro: luzes('#f6fafc', '#dbe8ef', {}),
    ciano: luzes('#12b4f0', '#00a3e2', { ambiente: 'ciano', tinta: [.06, .42, .62], ceu: ['#e9f8ff', '#35b4e6', .5], sombra: .6, reflexo: .12, vinheta: .2 }),
    escuro: luzes('#031c29', '#073a51', { ambiente: 'escuro', env: .85, chave: 2.2, corChave: '#fff1e0', contra: 2.2, corContra: '#7fd4ff', ceu: ['#9fd8f2', '#0a2f40', .35], tinta: [.16, .22, .28], halo: [0, .035, .055], haloPos: [.66, .42, 5, 0], poca: [.012, .055, .08], reflexo: .55, vinheta: .5 })
  };
  LUZ.noite = { ...LUZ.escuro, chave: 2.5, poca: [.075, .07, .055], pocaRaio: 5.2, halo: [.012, .05, .07], env: .8 };

  const cenas = {}, cena = (id, c) => { cenas[id] = c; c.id = id; c.desde = 0; c.grupo = new T.Group(); };

  /* ==================================================================
     A marca, a partir dos caminhos do próprio logo
     ================================================================== */

  const LOGO = { petroleo: 'M436.6 40L222 40C199.58 40 172.44 54.9 155.5 70C136.96 86.53 127.92 105.52 118.6 127L40 308L165 308C193.81 301.66 221.95 277.66 245.5 256L126.2 256L150.6 202L270.6 202L313.6 153L171.4 153L177.6 138C185.79 119.14 197.55 95 224 95L377.5 94L405 76Z', ciano: 'M605.4 84L442 84C410.89 84 371.32 110.14 352 133L267 233.4C249.92 253.61 197.84 303.4 165 308L222 308C273.84 308 308.64 262.33 305.6 266L392.6 161C401.8 149.89 424.5 136.91 440 136.6L580 134ZM583.6 185L430 185C424.16 185 414.51 187.89 411.6 191.2L370 239L505.6 238L494.6 265C487.12 285.46 471.78 297 449 297L299.6 297L255 352L451 352C483.26 352 509.86 338.57 530 314.4C538.73 303.93 545.03 290.5 549.6 278Z' };
  cena('marca', {
    tema: 'claro', luz: { ...LUZ.claro, alcance: 9.5 },
    vista: { giro: -.42, queda: .15, alvo: [0, 3.05, 0], caixa: [13.4, 8], balanco: .3 },
    fazer() {
      const e = 11.2 / 568, f = (x, y) => [(x - 322.7) * e, (352 - y) * e + .02], op = { prof: 1.5, chanfro: .085, canto: .11, passos: 6 };
      this.a = peca(solido(contornos(LOGO.petroleo, f), op), laca(COR.petroleo, { roughness: .4 }), grupo(this.grupo));
      this.b = peca(solido(contornos(LOGO.ciano, f), op), laca(COR.ciano, { roughness: .4 }), grupo(this.grupo));
      this.m = { x: 0, v: 0 };
    },
    montar() { this.m.x = 0; this.m.v = 0; },
    /* As duas metades vêm de lados opostos e se encaixam. De tempos em tempos, afastam e encaixam de novo */
    quadro(t, dt) {
      const k = salta((this.desde - .05) / 1.15, 1.1), q = 1 - k, s = mola(this.m, 0, 70, 9, dt) + .55 * Math.pow(Math.max(0, onda(t)), 5) * suave(1.4, 3, this.desde);
      this.a.position.set(-5.5 * q - s * .6, 0, 2.2 * q - s * .25); this.a.rotation.y = -.9 * q; this.b.position.set(5.5 * q + s * .6, 0, -2.2 * q + s * .25); this.b.rotation.y = -.9 * q;
      const z = .001 + .999 * suave(0, .45, this.desde); this.a.scale.setScalar(z); this.b.scale.setScalar(z);
    },
    tocar() { this.m.v += 16; return true; }
  });

  /* ==================================================================
     Natal: pinheiro, luzes, presentes e neve
     ================================================================== */

  /* Um raminho: haste e agulhas em volta, apontando para a frente */
  function raminho(n, sorte) {
    const P = [], N = [], C = [], v = new T.Vector3(), d = new T.Vector3(), l = new T.Vector3(), base = cor('#0d3326'), ponta = cor('#4d9d6b'), casca = cor('#3a2a1f');
    const tri = (a, b, c, n, ca, cb, cc) => { P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); for (let i = 0; i < 3; i++) N.push(n.x, n.y, n.z); C.push(...ca.toArray(), ...cb.toArray(), ...cc.toArray()); };
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI2, b = (i + 1) / 3 * PI2, r = .016; tri(new T.Vector3(Math.sin(a) * r, Math.cos(a) * r, 0), new T.Vector3(Math.sin(b) * r, Math.cos(b) * r, 0), new T.Vector3(0, 0, .5), new T.Vector3(Math.sin((a + b) / 2), Math.cos((a + b) / 2), 0), casca, casca, casca); }
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, a = i * 2.39996 + sorte() * .9, z = u * .5, c = .2 * (1 - .35 * u * u) * (.8 + sorte() * .4), ab = 1.02 - u * .62 + (sorte() - .5) * .3;
      v.set(Math.sin(a), Math.cos(a) * .85, 0); d.copy(v).multiplyScalar(Math.sin(ab)); d.z = Math.cos(ab);
      l.set(-v.y, v.x, 0).normalize().multiplyScalar(.0155);
      const p = new T.Vector3(0, 0, z), q = p.clone().addScaledVector(d, c), nn = v.clone().multiplyScalar(.8).add(new T.Vector3(0, .8, .35)).normalize();
      tri(p.clone().add(l), p.clone().sub(l), q, nn, base, base, ponta.clone().lerp(base, sorte() * .5));
    }
    const g = geometria(P, N); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
  }
  /* Folhagem. São mais de cem mil agulhas, finas demais para luz pixel a pixel: a conta é feita por vértice,
     e o que sobra para cada pixel é só a cor pronta. Perto de uma lâmpada acesa, a agulha esquenta.
     aLuz traz, de cada raminho: calor da lâmpada, ordem em que ela acende e quanto do sol chega até ali. */
  function folhagem(uAcesa, luz) {
    const para = (v, c, f) => [{ value: new T.Vector3(...v).normalize() }, { value: cor(c).clone().multiplyScalar(f / Math.PI) }], [uSol, uCorSol] = para(luz.sol, luz.corChave, luz.chave), [uAtras, uCorAtras] = para(luz.atras, luz.corContra, luz.contra);
    return new T.ShaderMaterial({
      uniforms: { uAcesa, uSol, uCorSol, uAtras, uCorAtras, uCeu: { value: cor('#5d8494') }, uChao: { value: cor('#173340') } }, vertexColors: true, side: T.DoubleSide,
      vertexShader: `attribute vec3 aLuz; uniform float uAcesa; uniform vec3 uSol, uAtras, uCorSol, uCorAtras, uCeu, uChao; varying vec3 vCor;
        void main() {
          mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4( position, 1. ); vec3 n = normalize( mat3( m ) * normal ), base = color * instanceColor;
          vec3 luz = uCorSol * max( 0., dot( n, uSol ) ) * aLuz.z + uCorAtras * max( 0., dot( n, uAtras ) ) * ( 1.2 - aLuz.z ) + mix( uChao, uCeu, n.y * .5 + .5 );
          vCor = base * ( luz + vec3( 1., .62, .26 ) * aLuz.x * smoothstep( 0., .06, uAcesa - aLuz.y ) ); gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: 'varying vec3 vCor; void main() { gl_FragColor = vec4( vCor, 1. );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
  }
  function estrela(raio, dentro, prof) {
    const P = [], N = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), p = i => { const r = i % 2 ? dentro : raio, g = i / 10 * PI2; return [Math.sin(g) * r, Math.cos(g) * r, 0]; };
    for (const s of [1, -1]) for (let i = 0; i < 10; i++) { a.set(0, 0, prof * s); b.set(...p(s > 0 ? i + 1 : i)); c.set(...p(s > 0 ? i : i + 1)); n.copy(b).sub(a).cross(c.clone().sub(a)).normalize(); for (const v of [a, b, c]) { P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); } }
    return geometria(P, N);
  }
  const bola = (r, n = 40) => new T.SphereGeometry(r, n, Math.round(n * .6));
  /* Caixa de presente com fita e laço */
  function presente(onde, w, h, d, c, f) {
    const g = grupo(onde), papel = laca(c, { roughness: .5, clearcoat: .55, clearcoatRoughness: .25 }), fita = laca(f, { roughness: .42, clearcoat: .4, clearcoatRoughness: .3, side: T.DoubleSide }), lf = .17, x = .012;
    peca(juntar([[caixa(w, h * .8, d, .035), pos(0, h * .4, 0)], [caixa(w + .07, h * .22, d + .07, .035), pos(0, h * .89, 0)]]), papel, g);
    const F = [[caixa(lf, h * .8 + x, d + x * 2, .012, 2), pos(0, h * .4, 0)], [caixa(w + x * 2, h * .8 + x, lf, .012, 2), pos(0, h * .4, 0)], [caixa(lf, h * .22 + x * 2, d + .07 + x * 2, .012, 2), pos(0, h * .89, 0)], [caixa(w + .07 + x * 2, h * .22 + x * 2, lf, .012, 2), pos(0, h * .89, 0)]];
    /* cada alça do laço sai do nó, abre e volta */
    const alca = (giro, r, tomba) => { const P = [], N = [], I = [], k = 30; for (let i = 0; i <= k; i++) { const u = i / k * Math.PI, x = r * Math.sin(u), y = r * .4 * Math.sin(u * 2) * Math.sin(u), dx = r * Math.cos(u), dy = r * .4 * (2 * Math.cos(u * 2) * Math.sin(u) + Math.sin(u * 2) * Math.cos(u)), l = Math.hypot(dx, dy) || 1, m = lf * (.2 + .5 * Math.sin(u)); for (const s of [-1, 1]) { P.push(x, y, s * m); N.push(-dy / l, dx / l, 0); } if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } } return [geometria(P, N, I), pos(0, h + .05, 0, 0, giro, tomba)]; };
    const t = Math.min(w, d) * .5;
    for (const [g, r, e] of [[.5, 1, .5], [.5 + Math.PI, 1, .5], [2.1, .8, .72], [2.1 + Math.PI, .8, .72]]) F.push(alca(g, t * r, e));
    F.push([bola(.085, 18), pos(0, h + .08, 0, 0, 0, 0, [1.1, .8, 1.1])]);
    peca(juntar(F), fita, g);
    return g;
  }

  /* Monte de neve: almofada redonda, de borda grossa e irregular */
  function neveNoChao(raio, alto) {
    const P = [], I = [], n = 120, m = 22, f = (u, a) => { const b = raio * (1 + .035 * Math.sin(a * 3 + .6) + .018 * Math.sin(a * 5 + 2)), r = b * Math.sin(u * Math.PI / 2); return [Math.sin(a) * r, alto * Math.pow(Math.cos(u * Math.PI / 2), .55) * (1 + .22 * Math.sin(r * 1.7 + a * 2) * Math.sin(a * 3 + r)), Math.cos(a) * r]; };
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) P.push(...f(j / m, i / n * PI2));
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = geometria(P, P.map(() => 0), I); g.computeVertexNormals();
    const q = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j * (n + 1), b = a + n, x = q.getX(a) + q.getX(b), y = q.getY(a) + q.getY(b), z = q.getZ(a) + q.getZ(b), l = Math.hypot(x, y, z); for (const k of [a, b]) q.setXYZ(k, x / l, y / l, z / l); }
    for (let i = 0; i <= n; i++) q.setXYZ(i, 0, 1, 0);
    return g;
  }

  cena('natal', {
    tema: 'escuro', luz: { ...LUZ.noite, alcance: 7.5 },
    vista: { giro: -.16, queda: .13, alvo: [0, 4.3, 0], caixa: [9.8, 11.3], balanco: .34 },
    fazer() {
      const s = semente(77), G = this.grupo, H = 6.95, y0 = .85, R = 2.8, q = new T.Quaternion(), v = new T.Vector3(), M = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0);
      this.arv = grupo(G); this.acesa = { value: 0 }; this.morna = cor('#ffd596');
      let ramos = []; const pontas = [], andares = 26;
      /* põe um raminho em p apontando para d, com as costas para cima */
      const por = (p, d, t, h, fora) => { Z.copy(d).normalize(); X.crossVectors(CIMA, Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); q.setFromRotationMatrix(M.makeBasis(X, Y, Z)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), (s() - .5) * .9)); ramos.push({ p: p.clone(), q: q.clone(), t: t * (.86 + s() * .28), h, fora, luz: 0, ordem: 0 }); };
      const largura = h => R * Math.pow(1 - h, .9) + .16;
      /* galhos: em cada andar saem do tronco, descem um pouco e levantam a ponta */
      for (let i = 0; i < andares; i++) {
        const h = i / (andares - 1), raio = largura(h), n = Math.max(4, Math.round(4 + raio * 3.5)), gira = i * 2.4;
        for (let k = 0; k < n; k++) {
          const a = gira + (k + (s() - .5) * .6) / n * PI2, C = raio * (.86 + s() * .26), y = y0 + h * H + (s() - .5) * .2, sobe = .75 * h * h + .12, cai = .24 * (1 - h);
          const onde = u => { const r = C * u; return v.set(Math.sin(a) * r, y + r * (sobe - cai * (1 - u * u * .9)), Math.cos(a) * r).clone(); };
          const passo = .37 / C;
          for (let u = Math.max(.3, 1 - 1.9 / C); u < 1; u += passo) {
            const p = onde(u), d = onde(u + .06).sub(onde(u - .06)).normalize(), fora = entre((u - .3) / .7, 0, 1);
            por(p, d.clone().add(v.set((s() - .5) * .3, (s() - .5) * .3, (s() - .5) * .3)), 1.06, h, fora);
            for (const lado of [-1, 1]) { const g = lado * (.6 + s() * .5), w = d.clone().applyAxisAngle(CIMA, g); w.y += -.1 - s() * .28 + (s() < .22 ? .75 : 0); por(onde(Math.min(1, u + s() * passo * .6)), w, 1.18 - u * .26, h, fora); }
          }
          pontas.push({ p: onde(1).add(v.set(Math.sin(a) * .34, .03, Math.cos(a) * .34)), m: onde(.74), h, a });
        }
      }
      /* raminhos de dentro, que fecham a copa */
      for (let i = 0, n = 720; i < n; i++) { const h = 1 - Math.sqrt((i + .5) / n), a = i * 2.39996, r = largura(h) * (.42 + s() * .22), e = -.35 + s() * 1.1 + h * .4, b = a + (s() - .5) * 1.3; por(v.set(Math.sin(a) * r, y0 + h * H + (s() - .5) * .2, Math.cos(a) * r), new T.Vector3(Math.sin(b) * Math.cos(e), Math.sin(e), Math.cos(b) * Math.cos(e)), 1.35, h, .12); }
      for (let i = 0; i < 9; i++) { const a = i * 2.4; por(v.set(0, y0 + H - .12 + i * .03, 0), new T.Vector3(Math.sin(a) * .5, 1, Math.cos(a) * .5), .9, 1, .9); }

      /* pisca-pisca: uma lâmpada em cada galho, e outra no meio dos galhos compridos */
      const lampadas = []; pontas.forEach((p, i) => { if (i % 5 !== 2) lampadas.push(p.p.clone().lerp(p.m, .25 + s() * .3).add(v.set(0, .07, 0))); if (p.h < .62 && i % 3 === 0) lampadas.push(p.m.clone().add(v.set(0, .12, 0))); });
      this.lampadas = lampadas.map(p => ({ p, ordem: entre(1 - (p.y - y0) / (H + .4) + Math.atan2(p.x, p.z) / PI2 * .07, 0, 1), fase: s() * 9 }));
      for (const r of ramos) { let f = 0, o = 1; for (const l of this.lampadas) { const d = l.p.distanceToSquared(r.p); if (d < .5) { const k = Math.exp(-d * 9); f += k; if (k > .12) o = Math.min(o, l.ordem); } } r.luz = Math.min(1.3, f * 1.05); r.ordem = o; }
      this.bulbos = new T.InstancedMesh(bola(1, 8), aceso('#ffd596', 1.9), lampadas.length); this.bulbos.frustumCulled = false; this.arv.add(this.bulbos);
      this.brilhos = pontos(lampadas.length, { nucleo: 4.5 }); this.arv.add(this.brilhos); const quente = cor('#ff9a3c'); this.lampadas.forEach((l, i) => { this.brilhos.por(i, l.p.x, l.p.y, l.p.z); this.brilhos.cor(i, quente); });

      /* miolo escuro e tronco */
      this.miolo = peca(torno([[0, y0 + .1], [R * .42, y0 + .05], [R * .24, y0 + H * .42], [.1, y0 + H * .9], [0, y0 + H]], 28), fosco('#05211a', { roughness: 1 }), this.arv);
      this.tronco = peca(torno([[.38, .1], [.28, .42], [.22, 1.7]], 24), fosco('#4b3325'), this.arv);

      /* bolas de vidro, penduradas nas pontas, longe dos presentes */
      const CAIXAS = [[-2.55, 1.75, 1.5, 1.15, 1.3, .35, '#d5202b', '#ffffff'], [-1.2, 2.75, 1.05, .66, 1.05, -.3, '#0aa7e6', '#ffffff'], [2.35, 1.95, 1.25, 1.5, 1.25, -.42, '#f3f7f9', '#d5202b'], [.95, 2.9, 1.3, .62, .95, .2, '#f2b233', '#d5202b'], [3.2, .45, .95, .95, .95, .6, '#0aa7e6', '#f6c451']];
      const cores = [COR.vermelho, cor('#ffbe45'), COR.ciano, cor('#f4f7f9'), COR.vermelho], lista = [];
      for (const p of pontas.filter(p => p.h < .9).sort((a, b) => a.h - b.h)) {
        const r = .155 + .085 * (1 - p.h) + (s() - .5) * .03, o = p.p.clone().add(v.set(Math.sin(p.a) * .04, -.05, Math.cos(p.a) * .04)), y = o.y - r * 1.45;
        if (y < .62 || CAIXAS.some(([x, z, w, h, d]) => Math.hypot(o.x - x, o.z - z) < Math.max(w, d) * .78 + r && y < h + 1.15 + r) || lista.some(b => b.o.distanceTo(o) < .8 - p.h * .25)) continue;
        lista.push({ o, r, h: p.h, x: { x: 0, v: 0 }, z: { x: 0, v: 0 } });
      }
      /* nenhum raminho atravessa as bolas nem os presentes */
      const meio = lista.map(b => ({ c: b.o.clone().setY(b.o.y - b.r * 1.45), r: b.r }));
      const ponta = new T.Vector3(); this.ramos = ramos = ramos.filter(r => {
        ponta.set(0, 0, .62 * r.t).applyQuaternion(r.q).add(r.p);
        if (CAIXAS.some(([x, z, w, h, d, g]) => [r.p, ponta].some(p => { const a = p.x - x, b = p.z - z, u = a * Math.cos(g) - b * Math.sin(g), k = a * Math.sin(g) + b * Math.cos(g); return Math.abs(u) < w / 2 + .12 && Math.abs(k) < d / 2 + .12 && p.y < h + .62; }))) return false;
        return meio.every(m => { const ab = ponta.clone().sub(r.p), k = entre(m.c.clone().sub(r.p).dot(ab) / ab.lengthSq(), 0, 1); return r.p.clone().addScaledVector(ab, k).distanceTo(m.c) > m.r + .07; });
      });
      this.bolas = lista; this.vidros = new T.InstancedMesh(bola(1, 30), new T.MeshPhysicalMaterial({ metalness: .5, roughness: .2, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.25 }), lista.length); this.tampas = new T.InstancedMesh(juntar([[torno([[0, 0], [.3, 0], [.3, .26], [.1, .34], [0, .34]], 16), pos(0, .93, 0)], [new T.TorusGeometry(.13, .035, 8, 16), pos(0, 1.38, 0)]]), metal('#e9c26a', { roughness: .3 }), lista.length);
      for (const m of [this.vidros, this.tampas]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.arv.add(m); } lista.forEach((b, i) => this.vidros.setColorAt(i, cores[i % 5]));

      /* sombra da copa sobre ela mesma: quanto de folhagem o sol atravessa até chegar no raminho */
      const sol = new T.Vector3(...this.luz.sol).normalize(), sombra = p => { let d = 0; for (let k = 1; k <= 22; k++) { const a = k * .24, y = (p.y + sol.y * a - y0) / H; if (y > 1) break; if (Math.hypot(p.x + sol.x * a, p.z + sol.z * a) < largura(Math.max(0, y)) * .94) d += .24; } return .06 + .94 * Math.exp(-d * 1.05); };
      const nr = ramos.length, folha = raminho(38, s), al = new T.InstancedBufferAttribute(new Float32Array(nr * 3), 3); folha.setAttribute('aLuz', al);
      this.folhas = new T.InstancedMesh(folha, folhagem(this.acesa, this.luz), nr); this.folhas.castShadow = this.folhas.receiveShadow = true; this.folhas.frustumCulled = false; this.folhas.userData.alto = this.folhas.userData.semReflexo = true; this.arv.add(this.folhas);
      const c = new T.Color(); ramos.forEach((r, i) => { const b = .3 + .75 * Math.pow(r.fora, 1.2) + (s() - .5) * .2, m = s(); c.setRGB(b * (.86 + m * .3), b, b * (.96 + (1 - m) * .2)); this.folhas.setColorAt(i, c); al.setXYZ(i, r.luz, r.ordem, sombra(r.p)); });

      /* estrela */
      this.topo = grupo(G); this.alto = y0 + H + .72; peca(estrela(.66, .29, .2), metal('#ffd27a', { roughness: .24, emissive: cor('#ffa52a'), emissiveIntensity: .55 }), this.topo);
      this.halo = pontos(2, { nucleo: 4 }); this.halo.por(0, 0, 0, .1); this.halo.por(1, 0, 0, .1); this.halo.cor(0, cor('#ff9c3a')); this.halo.cor(1, cor('#ffd48a')); this.topo.add(this.halo);

      /* neve e presentes */
      this.chao = peca(neveNoChao(4.35, .34), fosco('#f2f8fc', { roughness: .92 }), G);
      this.caixas = CAIXAS.map(([x, z, w, h, d, g, c, f]) => { const o = presente(G, w, h, d, c, f); o.position.set(x, .27, z); o.rotation.y = g; return o; });
      this.neve = pontos(460, { soma: false, nucleo: .85 }); G.add(this.neve); this.flocos = Array.from({ length: 460 }, (_, i) => { const lado = i % 10 < 2, x = lado ? -17 + s() * 11 : -6.5 + s() * 16, y = s(), z = -10 + s() * 17, t = (.05 + .12 * s() * s()) * (lado ? .6 : 1), v = .42 + s() * .6, cai = v * CICLO; return { x, z, t, v, cai, topo: cai + s() * (12.6 - cai), ja: y * cai, f: lado ? .35 : .85, a: s() * 40 }; });
      this.flocos.forEach((f, i) => this.neve.cor(i, COR.branco));
    },
    montar() { this.crescida = false; this.acesa.value = 0; for (const b of this.bolas) b.x.x = b.x.v = b.z.x = b.z.v = 0; },
    /* A copa abre de baixo para cima, as bolas aparecem, a estrela desce e as luzes acendem */
    quadro(t, dt, mao) {
      const d = this.desde, M = this.M || (this.M = new T.Matrix4()), e = this.e || (this.e = new T.Vector3()), q = this.q || (this.q = new T.Quaternion()), eu = this.eu || (this.eu = new T.Euler()), p = this.p || (this.p = new T.Vector3());
      if (!this.crescida) {
        this.ramos.forEach((r, i) => { const k = Math.max(1e-4, r.t * salta((d - r.h * .62 - (1 - r.fora) * .1) / .62, 1.3)); M.compose(r.p, r.q, e.set(k, k, k)); this.folhas.setMatrixAt(i, M); }); this.folhas.instanceMatrix.needsUpdate = true;
        this.chao.scale.setScalar(sai(d / .5) + 1e-4); this.tronco.scale.setScalar(sai(d / .4) + 1e-4); this.miolo.scale.setScalar(entre((d - .42) / .75, 0, 1) + 1e-4); 
        if (d > 1.4) this.crescida = true;
      }
      this.acesa.value = Math.max(0, (d - 1.35) / 1.15);
      this.lampadas.forEach((l, i) => { const a = entre((this.acesa.value - l.ordem) / .06, 0, 1), k = salta((d - .5 - (1 - l.ordem) * .6) / .3) * .042, f = a * (.76 + .24 * onda(t, 3, l.fase)); M.makeScale(k + 1e-5, k * 1.25 + 1e-5, k + 1e-5).setPosition(l.p); this.bulbos.setMatrixAt(i, M); this.brilhos.tam(i, .5, f * .62); }); this.bulbos.instanceMatrix.needsUpdate = true;
      this.bulbos.material.color.copy(this.morna).multiplyScalar(.25 + 1.65 * entre(this.acesa.value * 3, 0, 1));
      this.bolas.forEach((b, i) => {
        if (mao && mao.sobre) { const k = mao.raio.distanceSqToPoint(p.copy(b.o).setY(b.o.y - b.r)); if (k < .22) { b.z.v += mao.vx * 26 * (1 - k / .22); b.x.v += mao.vy * 18 * (1 - k / .22); } }
        mola(b.x, onda(t, 1, i) * .03, 30, 1.1, dt); mola(b.z, onda(t, 1, i * 2) * .045, 30, 1.1, dt);
        const k = b.r * Math.max(1e-4, salta((d - .75 - b.h * .6) / .45, 2)); q.setFromEuler(eu.set(entre(b.x.x, -.9, .9), i, entre(b.z.x, -.9, .9), 'XZY')); p.set(0, -1.45 * k, 0).applyQuaternion(q).add(b.o); M.compose(p, q, e.set(k, k, k)); this.vidros.setMatrixAt(i, M); this.tampas.setMatrixAt(i, M);
      }); this.vidros.instanceMatrix.needsUpdate = this.tampas.instanceMatrix.needsUpdate = true;
      const c = entre((d - 1.05) / .75, 0, 1), z = 1 - c; this.topo.position.y = this.alto + 3.4 * z * z - .12 * Math.sin(c * Math.PI) * c; this.topo.rotation.y = onda(t) * .6 + 7 * z * z; this.topo.scale.setScalar(Math.max(1e-4, sai((d - 1.02) / .3)));
      const b = suave(1.6, 2.1, d) * (1 + .5 * Math.exp(-Math.pow((d - 2) * 4, 2))); this.halo.tam(0, 4.4, b * .42); this.halo.tam(1, 1.9, b * .55);
      this.caixas.forEach((g, i) => { const k = entre((d - .35 - i * .12) / .5, 0, 1), u = 1 - k; g.position.y = .27 + 4 * u * u * (k < 1 ? 1 : 0) + (k >= 1 ? 0 : 0); g.scale.setScalar(Math.max(1e-4, sai(k * 2.4))); });
      const nevando = suave(.2, 1.2, d); this.flocos.forEach((f, i) => { const p = (t * f.v + f.ja) % f.cai, y = f.topo - p; this.neve.por(i, f.x + onda(t, 1, f.a) * .3, y, f.z + onda(t, 1, f.a + 1.3) * .25); this.neve.tam(i, f.t, f.f * nevando * suave(0, .7, p) * suave(0, .7, f.cai - p) * suave(0, .8, y)); });
    },
    /* Um toque sacode a árvore */
    tocar() { this.bolas.forEach((b, i) => { b.z.v += 5 * Math.sin(i * 3.1); b.x.v += 5 * Math.cos(i * 2.3); }); return true; }
  });

  /* ==================================================================
     Letreiros: letras maciças, uma a uma, com o contorno da própria fonte
     ================================================================== */

  const CAIXA = LETRAS.maiuscula, formas = {};
  /* Sólido de uma letra, com a altura da maiúscula valendo 1 */
  function forma(c, prof) { const k = c + prof; if (!(k in formas)) { const f = LETRAS.formas[c], l = f ? contornos(f[1], (x, y) => [x / CAIXA, y / CAIXA]) : []; formas[k] = l.length ? solido(l, { prof, chanfro: .036, canto: .046, passos: 5 }) : null; } return formas[k]; }
  /* quanto a letra desce abaixo da linha */
  const baixo = c => { const f = LETRAS.formas[c], n = f ? (f[1].match(/-?[\d.]+/g) || []).filter((_, i) => i % 2) : []; return n.length ? Math.min(...n) / CAIXA : 0; };
  function emLinhas(texto) {
    const t = texto.replace(/\s+/g, ' ').trim().slice(0, 40), p = t.split(' ');
    if (t.length <= 9 || p.length === 1) return [t];
    let melhor = [t], nota = Infinity;
    const testar = l => { const maior = Math.max(...l.map(x => x.length)), n = maior + l.length * 2.4; if (n < nota) { nota = n; melhor = l; } };
    testar([t]);
    for (let i = 1; i < p.length; i++) { testar([p.slice(0, i).join(' '), p.slice(i).join(' ')]); for (let j = i + 1; j < p.length; j++) testar([p.slice(0, i).join(' '), p.slice(i, j).join(' '), p.slice(j).join(' ')]); }
    return melhor;
  }
  /* Onde fica cada letra, para o texto caber em largura x altura */
  function compor(texto, largura, altura) {
    const linhas = emLinhas(texto), entrelinha = 1.5, saida = [], espaco = .045; let maior = 0;
    const larguras = linhas.map(l => { let x = 0; for (const c of l) x += (LETRAS.formas[c] || LETRAS.formas['?'])[0] / CAIXA + espaco; x -= espaco; maior = Math.max(maior, x); return x; });
    const fundo = .01 - Math.min(0, ...[...linhas[linhas.length - 1]].map(baixo)), alto = 1 + (linhas.length - 1) * entrelinha + fundo + (/[ÁÀÂÃÉÊÍÓÔÕÚÜ]/.test(linhas[0]) ? .3 : 0), s = Math.min(largura / maior, altura / alto, 3);
    linhas.forEach((l, i) => { let x = -larguras[i] / 2; for (const c of l) { const g = LETRAS.formas[c] ? c : '?', w = LETRAS.formas[g][0] / CAIXA; if (c !== ' ') saida.push({ c: g, x: (x + w / 2) * s, w, y: ((linhas.length - 1 - i) * entrelinha + fundo) * s }); x += w + espaco; } });
    return { letras: saida, s, alto: alto * s, largo: maior * s };
  }
  class Letreiro {
    constructor(onde, materiais, prof, vida = .16) { this.g = grupo(onde); this.materiais = materiais; this.prof = prof; this.vida = vida; this.letras = []; this.saindo = []; }
    /* Quem já estava lá só muda de lugar; letra nova cai do alto */
    escrever(texto, largura, altura, doZero) {
      let r = compor(texto, largura, altura); if (!r.letras.some(l => forma(l.c, this.prof))) r = compor('EG Tech', largura, altura);
      if (doZero) { for (const l of [...this.letras, ...this.saindo]) this.g.remove(l.o); this.letras = []; this.saindo = []; }
      const antes = this.letras; let novas = 0;
      this.letras = r.letras.filter(l => forma(l.c, this.prof)).map((l, i) => {
        let a = antes[i]; if (a && a.c === l.c) antes[i] = null; else { a = { c: l.c, o: grupo(this.g), x: l.x, y: l.y, s: r.s, nasce: -(doZero ? .1 + i * .075 : novas++ * .06), p: { x: 0, v: 0 } }; const m = peca(forma(l.c, this.prof), this.materiais(i), a.o); m.position.x = -l.w / 2; a.m = m; }
        a.ax = l.x; a.ay = l.y; a.as = r.s; return a;
      });
      for (const a of antes) if (a) { a.sai = 0; this.saindo.push(a); }
      this.largo = r.largo || 1; return r;
    }
    quadro(t, dt) {
      const k = 1 - Math.exp(-dt * 11);
      for (const a of this.letras) {
        a.nasce += dt; a.x += (a.ax - a.x) * k; a.y += (a.ay - a.y) * k; a.s += (a.as - a.s) * k; const e = entre(a.nasce / .55, 0, 1), q = 1 - salta(e, 1.2);
        /* um pulinho que corre a palavra, da primeira à última letra */
        a.pulso = passa(t, a.x / this.largo + .5, .11, .4) * suave(1, 1.8, a.nasce); const pula = a.pulso * this.vida;
        mola(a.p, 0, 120, 8, dt); a.o.position.set(a.x, a.y + a.as * (1.25 * q + pula) + Math.max(0, a.p.x), 0); a.o.rotation.set(-.9 * q - pula * .9, .5 * q, 0); a.o.scale.setScalar(Math.max(1e-4, a.s * sai(e * 2.2)));
      }
      this.saindo = this.saindo.filter(a => { a.sai += dt; const e = a.sai / .22; a.o.scale.setScalar(Math.max(1e-4, a.s * (1 - e * e))); if (e < 1) return true; this.g.remove(a.o); return false; });
    }
    /* Uma onda que sai da letra tocada */
    onda(x) { for (const a of this.letras) { const d = Math.abs(a.x - x); a.espera = d * .05; a.p.v += 7.5 * Math.exp(-d * .22); } }
  }
  const tocarLetra = c => (raio, ponto) => { c.l.onda(ponto ? ponto.x : 0); return true; };

  cena('nome', {
    texto: '', tema: 'ciano', luz: { ...LUZ.ciano, alcance: 9 },
    vista: { giro: -.3, queda: .12, alvo: [0, 2.2, 0], caixa: [12.4, 6], balanco: .24 },
    fazer() { const m = [laca(COR.branco, { roughness: .38 }), laca(COR.petroleo, { roughness: .42 })]; this.l = new Letreiro(this.grupo, () => m, .46); },
    montar(mesma) { const r = this.l.escrever(this.texto || 'EG Tech', 11, 6.4, !mesma); this.vista = { ...this.vista, alvo: [0, r.alto * .5, 0], caixa: [13.4, Math.max(r.alto * 1.2, 3.2)] }; },
    quadro(t, dt) { this.l.quadro(t, dt); },
    tocar(raio, ponto) { return tocarLetra(this)(raio, ponto); }
  });

  /* Contato: o mesmo letreiro, aceso */
  cena('contato', {
    texto: '', tema: 'escuro', luz: { ...LUZ.escuro, alcance: 9, chave: 1.1, env: .6, halo: [0, .035, .075], haloPos: [.5, .45, 3.4, 0], reflexo: .7, poca: [0, .065, .13], pocaRaio: 5.5 },
    vista: { giro: .34, queda: .1, alvo: [0, 2.2, 0], caixa: [12.4, 6], balanco: .3 },
    fazer() { const lado = metal('#2b5264', { roughness: .4 }); this.l = new Letreiro(this.grupo, () => [new T.MeshPhysicalMaterial({ color: cor('#0b6f96'), emissive: cor('#7fdcff'), emissiveIntensity: 0, roughness: .35, clearcoat: 1, clearcoatRoughness: .08 }), lado], .5, .07); this.clarao = pontos(40, { nucleo: 3.2 }); this.grupo.add(this.clarao); for (let i = 0; i < 40; i++) this.clarao.cor(i, cor('#0b8fe6')); },
    montar(mesma) { const r = this.l.escrever(this.texto || 'sua empresa', 11, 6.4, !mesma); this.vista = { ...this.vista, alvo: [0, r.alto * .46, 0], caixa: [12.8, Math.max(r.alto * 1.3, 3.4)] }; },
    quadro(t, dt) {
      this.l.quadro(t, dt);
      for (let i = 0; i < 40; i++) {
        const a = this.l.letras[i]; if (!a) { this.clarao.tam(i, .01, 0); continue; }
        /* acende piscando, como luz de néon */
        const d = a.nasce - .5, pisca = d < 0 ? 0 : d < .5 ? (Math.sin(d * 46 + i) > -.1 ? .4 + d : .05) : 1, f = pisca * (.95 + .04 * onda(t, 2, i) + .5 * (a.pulso || 0));
        a.m.material[0].emissiveIntensity = 1.05 * f; this.clarao.por(i, a.o.position.x, a.o.position.y + a.s * .42, .1); this.clarao.tam(i, a.s * 3, .3 * f);
      }
    },
    tocar(raio, ponto) { for (const a of this.l.letras) if (ponto && Math.abs(a.x - ponto.x) < a.s * .6) a.nasce = .5; return tocarLetra(this)(raio, ponto); },
    /* mensagem pronta no WhatsApp: o letreiro pisca inteiro e as letras pulam */
    comemorar() { this.l.letras.forEach((a, i) => { a.nasce = .5 - i * .05; a.p.v += 5; }); }
  });

  function mostrar(id) { const c = cenas[id]; if (!c.pronta) { c.fazer(); c.pronta = true; } return c; }
  const X = { E, K, cenas, cena, COR, LUZ, luzes, mostrar, bola, forma, Letreiro };
  cenasDosSistemas(X);
  cenasDosServicos(X);
  return X;
}
