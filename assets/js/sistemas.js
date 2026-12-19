/* EG Tech: as cenas dos quatro sistemas.
   Vendas, estoque, paradas e anúncios usam os mesmos sorteios das telas em demonstracoes/. */

function cenasDosSistemas(X) {
  'use strict';
  const { K, COR, LUZ, cena, bola } = X;
  const { T, PI2, entre, suave, semente, sai, salta, mola, onda, passa, cor, laca, fosco, metal, contornos, solido, torno, arco, caixa, Caixas, pos, juntar, peca, grupo } = K;
  const num = n => n.toLocaleString('pt-BR'), liso = x => { const t = entre(x, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

  /* Qual volume o raio do mouse acerta primeiro: lista de { a: canto menor, b: canto maior, meta } */
  function acertarVolume(raio, lista) {
    let melhor = -1, perto = Infinity; const o = raio.origin, d = raio.direction;
    for (const v of lista) { let a = 0, b = Infinity; for (const [i, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const k = 1 / (d[e] || 1e-9), u = (v.a[i] - o[e]) * k, w = (v.b[i] - o[e]) * k; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); } if (a < b && a < perto) { perto = a; melhor = v.meta; } }
    return melhor;
  }

  /* ==================================================================
     EG Commerce: o gráfico das 8.600 vendas de 2026
     ================================================================== */

  const vendas = (() => {
    const sorteio = semente(4217), entre = (a, b) => a + Math.floor(sorteio() * (b - a + 1)), um = o => o[entre(0, o.length - 1)], l = [];
    for (let m = 1; m <= 12; m++) for (let d = 1, dias = m === 12 ? 14 : new Date(2026, m, 0).getDate(); d <= dias; d++) {
      const semana = new Date(2026, m - 1, d).getDay(), n = Math.round(entre(15, 34) * (semana === 6 ? 1.35 : semana === 0 ? .55 : 1) * (m === 12 ? 1.12 : 1));
      for (let i = 0; i < n; i++) { entre(0, 9); entre(0, 6); const hora = um([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 18, 19]), pago = um([0, 0, 0, 1, 1, 2, 3]); l.push({ m: m - 1, semana: (semana + 6) % 7, hora: hora - 8, pago }); }
    }
    return l;
  })();
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'], PAGO = ['Pix', 'Crédito', 'Débito', 'Dinheiro'];
  const VISOES = {
    hora: { colunas: 12, filas: 12, passo: .82, lado: .64, alto: .043, coluna: v => v.hora, fila: v => v.m, forte: 10, nomes: Array.from({ length: 12 }, (_, i) => `${i + 8}h`), dica: (c, f, n) => `${c + 8}h em ${MESES[f]}: ${num(n)} vendas`, vista: { giro: .62, queda: .42, alvo: [-.1, 1.45, 0], caixa: [14.3, 10.4] } },
    dia: { colunas: 7, filas: 1, passo: 1.95, lado: 1.5, alto: .00265, coluna: v => v.semana, fila: () => 0, forte: 5, nomes: DIAS, dica: (c, f, n) => `${DIAS[c]}: ${num(n)} vendas no ano`, vista: { giro: .34, queda: .22, alvo: [0, 2.3, 0], caixa: [15.6, 7.8] } },
    pagamento: { colunas: 4, filas: 1, passo: 2.85, lado: 2.15, alto: .00152, coluna: v => v.pago, fila: () => 0, forte: 0, nomes: PAGO, dica: (c, f, n) => `${PAGO[c]}: ${num(n)} vendas no ano`, vista: { giro: .4, queda: .22, alvo: [0, 3, 0], caixa: [13, 9.4] } }
  };
  for (const v of Object.values(VISOES)) { v.contas = new Array(v.colunas * v.filas).fill(0); for (const x of vendas) v.contas[v.coluna(x) + v.fila(x) * v.colunas]++; }

  cena('comercial', {
    visao: 'hora', tema: 'claro', luz: { ...LUZ.claro, alcance: 9 },
    vista: { ...VISOES.hora.vista, balanco: .22 },
    fazer() {
      this.barras = new Caixas(144, laca('#ffffff', { roughness: .42, clearcoat: .8, clearcoatRoughness: .16 }), 3, null, 34); this.grupo.add(this.barras);
      this.b = Array.from({ length: 144 }, (_, i) => ({ x: 0, z: 0, l: 0, a: 0, de: null, para: null, atraso: 0, cor: COR.nevoa.clone(), corDe: COR.nevoa.clone(), col: 11 - i % 12, fila: 11 - Math.floor(i / 12) }));   // da frente para o fundo: a placa descarta cedo o que fica escondido
      this.claro = cor('#dfe9ef'); this.forte = COR.ciano; this.aponta = cor('#7fd6f7'); this.tom = new T.Color(); this.quente = -1;
    },
    /* As 144 barras (12 horas por 12 meses) se juntam em 7 dias ou em 4 formas de pagamento */
    montar(mesma) {
      const v = VISOES[this.visao], uma = v.filas > 1; this.tempo = 0; this.dura = 0; this.parada = false;
      this.b.forEach((b, i) => {
        const ordem = b.col * 12 + b.fila, k = uma ? i : Math.floor(ordem * v.colunas / 144), c = uma ? b.col : k, f = uma ? b.fila : 0;
        b.de = mesma ? { x: b.x, z: b.z, l: b.l, a: b.a } : { x: (c - (v.colunas - 1) / 2) * v.passo, z: (f - (v.filas - 1) / 2) * v.passo, l: v.lado, a: 0 }; b.corDe.copy(b.cor);
        b.para = { x: (c - (v.colunas - 1) / 2) * v.passo, z: (f - (v.filas - 1) / 2) * v.passo, l: v.lado, a: v.contas[c + f * v.colunas] * v.alto }; b.meta = c + f * v.colunas; b.destaca = c === v.forte;
        b.repete = !uma && Math.floor((ordem - 1) * v.colunas / 144) === k && ordem > 0;
        b.atraso = mesma ? ((i * 37) % 144) / 144 * .35 : .02 + (uma ? (c + (11 - f)) * .026 : k * .06); b.dura = mesma ? .85 : .7; this.dura = Math.max(this.dura, b.atraso + b.dura);
        if (!mesma) b.cor.copy(b.destaca ? this.forte : this.claro), b.corDe.copy(b.cor);
      });
      const z = ((v.filas - 1) / 2) * v.passo + v.lado / 2 + .42;
      this.rotulos = v.nomes.map((texto, c) => ({ p: [(c - (v.colunas - 1) / 2) * v.passo, 0, z], texto, curto: this.visao === 'dia' ? texto.slice(0, 3) : texto, forte: c === v.forte, raro: this.visao === 'hora' && ![0, 4, 10].includes(c) }));
      if (!uma) v.contas.forEach((n, c) => this.rotulos.push({ p: [(c - (v.colunas - 1) / 2) * v.passo, n * v.alto + .42, 0], texto: num(n), forte: c === v.forte }));
      this.vista = { ...v.vista, balanco: .22 }; this.quente = -1;
    },
    quadro(t, dt) {
      this.tempo += dt; const fim = this.tempo >= this.dura + .05, v = VISOES[this.visao];
      if (this.parada && fim) {
        /* pronto o gráfico, uma luz percorre as colunas na ordem em que se lê */
        const vai = suave(this.dura + .3, this.dura + 1.3, this.tempo), fora = t / 8 % 1 > .62 && this.quente === this.antesQuente; if (fora && this.apagada) return; this.apagada = fora; this.antesQuente = this.quente;
        this.b.forEach((b, i) => { const c = b.meta % v.colunas; this.barras.pintar(i, b.meta === this.quente ? this.aponta : this.tom.copy(b.cor).lerp(this.aponta, vai * (b.destaca ? .65 : .85) * passa(t, c / (v.colunas - 1), .1, .55))); }); return;
      }
      this.parada = fim; this.apagada = false;
      this.b.forEach((b, i) => {
        const p = entre((this.tempo - b.atraso) / b.dura, 0, 1), k = liso(p), cresce = b.de.a ? k : salta(p, 1.1), d = b.de, q = b.para;
        b.x = d.x + (q.x - d.x) * k; b.z = d.z + (q.z - d.z) * k; b.l = d.l + (q.l - d.l) * k; b.a = (d.a + (q.a - d.a) * cresce) * (1 - (d.a ? .22 : 0) * Math.sin(Math.PI * p));
        b.cor.copy(b.corDe).lerp(b.destaca ? this.forte : this.claro, k); const some = fim && b.repete;
        const r = .04 + b.l * .05; this.barras.por(i, b.x, (b.a - r) / 2, b.z, b.l, b.a + r, b.l, r, some || b.a < .01 ? 0 : 1); this.barras.pintar(i, fim && b.meta === this.quente ? this.aponta : b.cor);
      });
    },
    acertar(raio) { const r = this.barras.acertar(raio); return r.i < 0 ? -1 : this.b[r.i].meta; },
    apontar(m) { this.quente = m; },
    dica(m) { const v = VISOES[this.visao]; return v.dica(m % v.colunas, Math.floor(m / v.colunas), v.contas[m]); }
  });

  /* ==================================================================
     EG Inventory: a estante com os 24 materiais. Uma caixa, uma unidade
     ================================================================== */

  const materiais = (() => {
    let s = 913; const entre = (a, b) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return a + s % (b - a + 1); };
    return [['Sensor indutivo', 'Relé industrial', 'Contator', 'Fusível 10A', 'Cabo de conexão', 'Disjuntor', 'Fonte 24V', 'Conector M12'], ['Rolamento', 'Correia', 'Acoplamento', 'Engrenagem', 'Bucha', 'Retentor', 'Parafuso', 'Polia'], ['Válvula', 'Cilindro', 'Mangueira', 'Filtro de ar', 'Regulador', 'Conexão', 'Silenciador', 'Manômetro']].flatMap(nomes => nomes.map((n, i) => {
      const min = entre(5, 18), qtd = i % 4 === 0 ? entre(1, min) : entre(20, 85); entre(12, 650); entre(0, 99);
      let saldo = qtd;
      for (let d = 14; d >= 1; d--) { if (entre(0, 3) === 0 || i === 7) continue; const ent = entre(0, 2) === 0, q = entre(1, 9); if (ent && q > saldo) continue; saldo += ent ? -q : q; entre(8, 17); }
      return { nome: n, min, qtd, saldo: qtd };
    }));
  })();

  /* Papelão: fita no meio da tampa, descendo um pouco na frente, e uma etiqueta */
  function papelao(s) {
    s.fragmentShader = 'varying vec3 vPeca, vMeia;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 u = vPeca / max( vMeia, vec3( 1e-4 ) ), au = abs( u ), fu = max( fwidth( u ), vec3( 1e-4 ) );
      float tampa = step( max( au.x, au.z ), au.y ) * step( 0., u.y ), frente = step( max( au.x, au.y ), au.z );
      float fita = ( 1. - smoothstep( .17 - fu.x, .17 + fu.x, au.x ) ) * max( tampa, frente * smoothstep( .42 - fu.y, .42 + fu.y, u.y ) );
      diffuseColor.rgb *= mix( .78, 1., smoothstep( -1., -.3, u.y ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .93, .8, .58 ), fita * .62 );
      vec2 e = abs( u.xy - vec2( -.42, -.3 ) ) - vec2( .34, .26 ); float et = frente * step( 0., u.z ) * ( 1. - smoothstep( -fu.x, fu.x, e.x ) ) * ( 1. - smoothstep( -fu.y, fu.y, e.y ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .95, .97, .98 ), et * .85 );`);
  }

  cena('estoque', {
    reposto: false, emPe: false, tema: 'ciano', luz: { ...LUZ.ciano, alcance: 11.5, centro: [0, 1], reflexo: .07 },
    vista: { giro: -.44, queda: .16, alvo: [.2, 3.3, .6], caixa: [18.6, 9.6], balanco: .2 },
    fazer() {
      const s = semente(31), G = this.grupo, total = materiais.reduce((a, m) => a + m.qtd, 0); this.total = total;
      this.pal = []; materiais.forEach((m, k) => { if (m.qtd <= m.min) for (let n = m.qtd; n < m.min * 2; n++) this.pal.push({ k, n }); });   // o que falta para chegar ao dobro do mínimo, a mesma conta do sistema
      this.caixas = new Caixas(total + this.pal.length, fosco('#ffffff', { roughness: .85 }), 1, papelao); this.ferro = new Caixas(150, laca('#ffffff', { roughness: .5, clearcoat: .6, clearcoatRoughness: .2 }), 2);
      this.madeira = new Caixas(20, fosco(COR.madeira, { roughness: .85 }), 2); this.fichas = new Caixas(24, laca('#ffffff', { roughness: .5 }), 3); this.alertas = new Caixas(24, laca('#ff2b36', { roughness: .4, emissive: cor('#ff1420'), emissiveIntensity: .5 }), 3); for (const m of [this.caixas, this.ferro, this.madeira, this.fichas, this.alertas]) G.add(m);
      this.jeito = Array.from({ length: total + this.pal.length }, () => [(s() - .5) * .07, (s() - .5) * .014, (s() - .5) * .014, .95 + s() * .05]);
      const c = this.tom = new T.Color(); this.tons = []; for (let i = 0; i < total + this.pal.length; i++) { const v = .88 + s() * .2; c.copy(COR.papelao).multiplyScalar(v); this.tons[i] = v; this.caixas.pintar(i, c); }
    },
    montar(mesma) {
      const cols = this.emPe ? 4 : 8, filas = 24 / cols, b = .335, W = 2.02, H = this.emPe ? 1.75 : 2.35, F = 1.62, x0 = this.x0 = -(cols * W) / 2, alto = filas * H - .2, fe = this.ferro; let f = 0;
      this.vista = { ...this.vista, ...(this.emPe ? { giro: -.34, queda: .1, alvo: [0, 4.75, .6], caixa: [10.6, 13.2] } : { giro: -.44, queda: .16, alvo: [.2, 3.3, .6], caixa: [18.6, 9.6] }) };
      const ordem = m => this.emPe ? [m % 4, 5 - Math.floor(m / 4)] : [m % 8, 2 - Math.floor(m / 8)];
      this.lugar = (m, n) => { const [c, l] = ordem(m), i = n % 5, j = Math.floor(n / 5) % 4, k = Math.floor(n / 20); return [x0 + (c + .5) * W + (i - 2) * (b + .022), .34 + l * H + b / 2 + k * (b - .012), (1.5 - j) * (b + .026)]; };
      this.canto = (m) => { const [c, l] = ordem(m); return [x0 + (c + .5) * W, .34 + l * H]; };
      /* estrutura: montantes, travessas, longarinas e prateleiras */
      const por = (x, y, z, w, h, d, r, c, rx) => { if (f >= 150) return; const o = fe.lista[f]; o.q.setFromEuler(new T.Euler(rx || 0, 0, 0)); fe.pintar(f, c); fe.por(f++, x, y, z, w, h, d, r); };
      for (let c = 0; c <= cols; c++) {
        const x = x0 + c * W; for (const z of [-F / 2, F / 2]) { por(x, alto / 2, z, .1, alto, .1, .018, COR.petroleo); por(x, .02, z, .2, .04, .2, .012, COR.petroleo); }
        for (let l = 0; l < filas; l++) { const y = .3 + l * H; por(x, y + H * .5, 0, .04, .05, F, .01, COR.petroleo); if (c === 0 || c === cols) { const d = Math.hypot(F, H * .5); por(x, y + H * .25, 0, .035, .045, d, .01, COR.petroleo, Math.atan2(H * .5, F) * (l % 2 ? 1 : -1)); } }
      }
      for (let l = 0; l < filas; l++) { const y = .235 + l * H; for (const z of [-1, 1]) por(0, y, z * (F / 2 + .03), cols * W + .1, .17, .06, .02, COR.gelo); por(0, y + .07, 0, cols * W, .035, F - .06, .01, cor('#b7c8d2')); }
      while (f < 150) fe.por(f++, 0, -5, 0, 0, 0, 0, 0, 0);
      /* etiquetas: em vermelho quando falta */
      materiais.forEach((m, k) => { const [x, y] = this.canto(k), falta = m.qtd <= m.min; this.alerta = null; m.onde = [x, y - .105, F / 2 + .085]; m.falta = falta; });
      /* palete de madeira */
      const px = this.px = this.emPe ? 0 : 5.4, pz = this.pz = 4; let w = 0; const tabua = (...a) => this.madeira.por(w++, ...a);
      for (let i = 0; i < 7; i++) tabua(px, .262, pz + (i - 3) * .31, 2.5, .05, .24, .012); for (const x of [-1.08, 0, 1.08]) { tabua(px + x, .215, pz, .24, .045, 2.1, .012); for (const z of [-.9, 0, .9]) tabua(px + x, .12, pz + z, .24, .15, .24, .015); } while (w < 20) tabua(0, -5, 0, 0, 0, 0, 0, 0);
      this.noPalete = e => { const i = e % 6, j = Math.floor(e / 6) % 5, y = Math.floor(e / 30); return [px + (i - 2.5) * (b + .02), .29 + b / 2 + y * (b - .012), pz + (j - 2) * (b + .03)]; };
      this.b = b; this.voo = !this.reposto ? -1 : mesma && !this.cheia ? 0 : 99; this.cheia = this.reposto;   // quando o pedido é repor, as caixas voam; senão já nascem no lugar
      /* volumes para o mouse */
      this.volumes = materiais.map((m, k) => { const [x, y] = this.canto(k); return { a: [x - W / 2, y - .2, -F / 2], b: [x + W / 2, y + H - .35, F / 2 + .1], meta: k }; }); this.volumes.push({ a: [px - 1.25, 0, pz - 1.05], b: [px + 1.25, 1.75, pz + 1.05], meta: 99 });
      let i = 0; this.quem = []; materiais.forEach((m, k) => { for (let n = 0; n < m.qtd; n++) this.quem[i++] = this.lugar(k, n); }); this.assentadas = false;
    },
    /* As caixas saem do palete e voam para a prateleira certa */
    quadro(t, dt) {
      const d = this.desde, C = this.caixas, b = this.b, e = this.e || (this.e = new T.Euler());
      if (this.voo >= 0) this.voo += dt;
      if (!this.assentadas) {
        for (let i = 0; i < this.total; i++) { const [x, y, z] = this.quem[i], j = this.jeito[i], k = sai((d - .15 - (x + 8) * .045 - (y * .05)) / .42), o = C.lista[i]; o.q.setFromEuler(e.set(0, j[0], 0)); C.por(i, x + j[1], y, z + j[2] + (1 - k) * 2.2, b * j[3], b * .955, b * j[3], .012, k < .02 ? 0 : Math.min(1, k * 1.5)); }
        this.pal.forEach((p, n) => {
          const i = this.total + n, j = this.jeito[i], a = this.noPalete(n), q = this.voo < 0 ? 0 : liso((this.voo - n * .015) / .95), c = this.lugar(p.k, p.n), o = C.lista[i], k = sai((d - .5 - n * .003) / .4), ar = Math.sin(Math.PI * q);
          o.q.setFromEuler(e.set(ar * .5 * Math.sin(n), j[0] + ar * 1.2 * Math.cos(n * 2), ar * .4)); C.por(i, a[0] + (c[0] - a[0]) * q + j[1], a[1] + (c[1] - a[1]) * q + ar * 1.7 + (1 - k) * 2.5, a[2] + (c[2] - a[2]) * suave(.0, 1, q) + ar * .9 + j[2], b * j[3], b * .955, b * j[3], .012, k < .02 ? 0 : 1);
        });
        if (d > 2.2 && (this.voo < 0 || this.voo > 3)) this.assentadas = true;
      }
      this.ferro.scale.y = Math.max(1e-3, salta(d / .5, .9)); this.madeira.scale.setScalar(1); this.madeira.position.y = 3 * Math.pow(1 - entre((d - .05) / .4, 0, 1), 2);
      const k = salta((d - .7) / .5), cheia = this.voo < 0 ? 0 : sai((this.voo - 1.5) / .5); materiais.forEach((m, i) => { const [x, y, z] = m.onde || [0, 0, 0], s = m.falta ? 1 - cheia : 0; this.alertas.por(i, x, y, z + .01, 1.5, .2, .05, .05, s * k); this.fichas.por(i, x, y, z, .92, .13, .04, .03, (m.falta ? cheia : 1) * k); });
      this.alertas.material.emissiveIntensity = .55 + .45 * onda(t, 4);
      /* uma luz passa pela estante, como quem confere as caixas */
      const acha = t / 8 % 1 < .7; if (this.assentadas && (acha || this.acesa)) { this.acesa = acha; const larga = 2 * Math.abs(this.x0), vai = suave(2.6, 3.6, d); for (let i = 0; i < this.total + this.pal.length; i++) { const x = C.lista[i].p.x, f = C.lista[i].p.z < 2 ? passa(t, (x - this.x0) / larga, .1, .6) * vai : 0; C.pintar(i, this.tom.copy(COR.papelao).multiplyScalar(this.tons[i] * (1 + .55 * f))); } }
    },
    acertar(raio) { return acertarVolume(raio, this.reposto ? this.volumes.slice(0, 24) : this.volumes); },
    dica(m) { if (m === 99) return this.reposto ? '' : `Palete com ${this.pal.length} unidades para repor`; const x = materiais[m], q = this.reposto && x.qtd <= x.min ? x.min * 2 : x.qtd; return `${x.nome}: ${q === 1 ? '1 unidade' : num(q) + ' unidades'}, mínimo ${x.min}`; }
  });

  /* ==================================================================
     EG Maintenance: doze máquinas, três linhas. Uma para, a linha para
     ================================================================== */

  const paradas = (() => {
    const sorteio = semente(8271), entre = (a, b) => a + Math.floor(sorteio() * (b - a + 1)), um = o => o[entre(0, o.length - 1)], l = [], iso = d => d.toISOString().slice(0, 10);
    for (const d = new Date('2026-01-01T00:00:00Z'); iso(d) <= '2026-12-14'; d.setUTCDate(d.getUTCDate() + 1)) {
      if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
      for (let i = 0; i < 12; i++) {
        if (sorteio() < .13) { const causa = um(['Sensor', 'Sensor', 'Motor', 'Comunicação', 'Mecânica', 'Pneumática']); l.push({ ativo: i, linha: i % 3, maquina: Math.floor(i / 3), dia: iso(d), causa, min: entre(8, causa === 'Motor' ? 115 : 65) }); }
        if (d.getUTCDate() % 7 === i % 7) { um([0, 1, 2, 3]); sorteio(); }
      }
    }
    return l.filter(p => p.dia >= '2026-12-01');
  })();
  const MAQUINAS = ['Robô de solda', 'Transportador', 'Prensa', 'Unidade hidráulica'], LINHAS = ['Linha A', 'Linha B', 'Linha C'];

  /* Contorno de engrenagem com dentes de evolvente: n dentes, raio primitivo r */
  function dentes(n, r) {
    const m = 2 * r / n, f = 20 * Math.PI / 180, rb = r * Math.cos(f), ra = r + m * .92, rf = r - m * 1.15, inv = a => Math.tan(a) - a, meio = Math.PI / (2 * n) - .012 / r, p = [];
    const meia = R => meio + inv(f) - inv(Math.acos(Math.min(1, rb / Math.max(R, rb))));
    for (let d = 0; d < n; d++) {
      const c = d / n * PI2, lado = [], R0 = Math.max(rb, rf + m * .2);
      for (let i = 0; i <= 5; i++) { const R = R0 + (ra - R0) * i / 5; lado.push([R, meia(R)]); }
      const ponto = (R, a) => p.push([Math.sin(c + a) * R, Math.cos(c + a) * R]);
      ponto(rf, -meia(R0) - .25 * m / r); for (const [R, a] of lado) ponto(R, -a); for (const [R, a] of lado.reverse()) ponto(R, a); ponto(rf, meia(R0) + .25 * m / r);
    }
    return p;
  }
  const roda = (r, n = 48, cx = 0, cz = 0) => Array.from({ length: n }, (_, i) => [cx + Math.sin(i / n * PI2) * r, cz + Math.cos(i / n * PI2) * r]);
  /* Janela entre dois raios da roda */
  const janela = (r0, r1, a, folga, n) => { const p = [], g0 = folga / r0, g1 = folga / r1, w = PI2 / n; for (let i = 0; i <= 10; i++) { const q = a + g1 + (w - 2 * g1) * i / 10; p.push([Math.sin(q) * r1, Math.cos(q) * r1]); } for (let i = 10; i >= 0; i--) { const q = a + g0 + (w - 2 * g0) * i / 10; p.push([Math.sin(q) * r0, Math.cos(q) * r0]); } return p; };

  cena('manutencao', {
    tema: 'escuro', luz: { ...LUZ.escuro, ambiente: 'oficina', alcance: 9.6, chave: 2.4, contra: 2.2, env: 1, haloPos: [.6, .62, 3.4, 0], reflexo: .22 },
    vista: { giro: .42, queda: .74, alvo: [-.1, .2, 0], caixa: [16.2, 12], balanco: .2 },
    paradas, vez: -1, espera: 1.6, somas: [0, 0, 0], roda: [1, 1, 1], angulo: [0, 0, 0],
    fazer() {
      /* todas têm o mesmo módulo: o número de dentes manda no raio, e elas encaixam de verdade */
      const DENTES = [[18, 12, 22, 14], [14, 22, 12, 18], [20, 12, 24, 16]], raio = n => n * .0835, G = this.grupo, deitar = new T.Matrix4().makeRotationX(-Math.PI / 2), feitas = {};
      const fabricar = n => feitas[n] || (feitas[n] = (() => {
        const r = raio(n), aro = r - .42, cubo = Math.min(.36, r * .34), raios = n >= 18 ? (n >= 22 ? 6 : 5) : 0, lista = [];
        lista.push([solido([dentes(n, r), roda(aro, 72)], { prof: .56, chanfro: .022, canto: .03, passos: 3, atras: false }), deitar]);
        const furos = raios ? Array.from({ length: raios }, (_, i) => janela(cubo + .14, aro - .1, i / raios * PI2, .11, raios)) : n >= 14 ? Array.from({ length: 5 }, (_, i) => roda(.12, 24, Math.sin(i / 5 * PI2) * (cubo + aro) / 2, Math.cos(i / 5 * PI2) * (cubo + aro) / 2)) : [];
        lista.push([solido([roda(aro + .09, 72), ...furos], { prof: .3, chanfro: .025, canto: .06, passos: 3, atras: false }), deitar]);
        lista.push([torno([[cubo, -.3], [cubo, .31], ...arco(cubo - .04, .31, .04, 0, Math.PI / 2, 4), [.17, .35], [.17, .2]], 40)]);
        return juntar(lista);
      })());
      this.rodas = []; const eixo = metal('#e9eef1', { roughness: .22 }), chapa = laca('#0b3a50', { roughness: .5, clearcoat: .7, clearcoatRoughness: .2 }), parafuso = metal('#b9c6ce', { roughness: .3 });
      DENTES.forEach((linha, l) => {
        let x = 0, fase = 0; const p = [];
        linha.forEach((n, i) => { const r = raio(n); if (i) { const d = raio(linha[i - 1]) + r, dz = (i % 2 ? 1 : -1) * .5; x += Math.sqrt(d * d - dz * dz); } p.push({ x, z: i % 2 ? .5 : 0, r, n }); });
        const meio = (p[0].x - p[0].r + p[3].x + p[3].r) / 2, largo = p[3].x + p[3].r - p[0].x + p[0].r, z0 = (l - 1) * 4.15;
        peca(caixa(largo + .5, .16, 2.9, .07, 4), chapa, G).position.set(0, .08, z0);
        const px = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) px.push([torno([[.13, 0], [.13, .05], [.1, .08], [0, .08]], 6), pos(sx * (largo / 2 + .02), .16, z0 + sz * 1.22)]); peca(juntar(px), parafuso, G);
        p.forEach((w, i) => {
          if (i) { const a = p[i - 1], dir = Math.atan2(w.x - a.x, w.z - a.z), q = (dir - fase) * a.n; fase = dir + Math.PI + (q + Math.PI) / w.n; }
          const g = grupo(G), m = metal('#d3dde3', { roughness: .36, emissive: cor('#ff1a22'), emissiveIntensity: 0 }), x = w.x - meio, z = z0 + w.z - .25; g.position.set(x, .5, z); const o = peca(fabricar(w.n), m, g);
          peca(torno([[.16, -.4], [.16, .36], [.13, .39], [0, .39]], 28), eixo, g); const tampa = peca(torno([[.1, .385], [.1, .43], ...arco(.07, .43, .03, 0, Math.PI / 2, 3), [0, .46]], 28), new T.MeshStandardMaterial({ color: COR.ciano, emissive: COR.ciano, emissiveIntensity: .35, roughness: .4 }), g);
          this.rodas.push({ l, i, x, z, r: w.r, n: w.n, sentido: i % 2 ? -1 : 1, fase, g, o, m, tampa, calor: 0, aviso: 0 });
        });
      });
      this.frio = cor('#d3dde3'); this.quente = cor('#d01822'); this.amarelo = cor('#ffb52e');
      this.volumes = this.rodas.map(w => ({ a: [w.x - w.r, .1, w.z - w.r], b: [w.x + w.r, .9, w.z + w.r], meta: w.l * 4 + w.i }));
    },
    montar() {
      this.vez = -1; this.espera = 1.6; this.somas = [0, 0, 0]; this.roda = [1, 1, 1]; this.atual = null; this.giro = [0, 0, 0];
      this.rotulos = LINHAS.map((texto, l) => ({ p: [this.rodas[l * 4].x, 0, (l - 1) * 4.15 + 2.05], texto, linha: l }));
    },
    /* Repete, em ordem, as 22 paradas registradas de 1 a 14 de dezembro */
    quadro(t, dt) {
      this.espera -= dt;
      if (this.espera <= 0) {
        if (this.atual) { this.atual = null; this.espera = .55; if (this.aoMudar) this.aoMudar(null, this.somas); }
        else {
          this.vez++; if (this.vez >= paradas.length) { this.vez = -1; this.espera = 3; this.somas = [0, 0, 0]; if (this.aoMudar) this.aoMudar('fim', this.somas); return; }
          this.atual = paradas[this.vez]; this.somas[this.atual.linha] += this.atual.min; this.espera = .7 + this.atual.min * .022; if (this.aoMudar) this.aoMudar(this.atual, this.somas);
        }
      }
      for (let l = 0; l < 3; l++) { const para = this.atual && this.atual.linha === l; this.roda[l] += ((para ? 0 : 1) - this.roda[l]) * (1 - Math.exp(-dt * (para ? 9 : 2.4))); this.giro[l] *= Math.exp(-dt * 1.1); this.angulo[l] += (this.roda[l] * 1.15 + this.giro[l] * this.roda[l]) * dt; }
      for (const w of this.rodas) {
        const k = entre((this.desde - .1 - w.l * .12 - w.i * .09) / .6, 0, 1), para = this.atual && this.atual.linha === w.l, dela = para && this.atual.maquina === w.i, f = 1 - Math.exp(-dt * 9);
        w.g.position.y = .5 + 3.2 * Math.pow(1 - sai(k), 1.4); w.g.scale.setScalar(Math.max(1e-4, sai(k * 2.2))); w.o.rotation.y = w.fase + this.angulo[w.l] * w.sentido * (20 / w.n) + (1 - sai(k)) * 3 * w.sentido;
        w.calor += ((dela ? 1 : 0) - w.calor) * f; w.aviso += ((para ? 1 : 0) - w.aviso) * f; w.m.color.copy(this.frio).lerp(this.quente, w.calor); w.m.metalness = 1 - .7 * w.calor; w.m.roughness = .36 + .1 * w.calor; w.m.emissiveIntensity = w.calor * (.2 + .12 * onda(t, 6));
        const c = dela ? this.quente : this.amarelo; w.tampa.material.color.copy(COR.ciano).lerp(c, w.aviso); w.tampa.material.emissive.copy(w.tampa.material.color);
      }
    },
    acertar(raio) { return acertarVolume(raio, this.volumes); },
    /* Um toque dá embalo na linha */
    tocar(raio, ponto, m) { if (m >= 0) this.giro[Math.floor(m / 4)] += 5; return m >= 0; },
    dica(m) { const l = Math.floor(m / 4), maq = m % 4, s = paradas.filter(p => p.linha === l && p.maquina === maq), min = s.reduce((a, p) => a + p.min, 0); return `${MAQUINAS[maq]} da ${LINHAS[l]}: ${s.length ? `${num(min)} min em ${s.length === 1 ? '1 parada' : s.length + ' paradas'}` : 'nenhuma parada em dezembro'}`; }
  });

  /* ==================================================================
     EG Marketing: a balança. Uma moeda vale R$ 100
     ================================================================== */

  const INVESTIDO = 9604.06, RECEITA = 47465.03;
  cena('marketing', {
    tema: 'claro', luz: { ...LUZ.claro, alcance: 9.8 },
    vista: { giro: -.3, queda: .16, alvo: [.25, 4, 0], caixa: [15.8, 10.2], balanco: .24 },
    fazer() {
      const G = this.grupo, s = semente(12), L = this.L = 4.6, Y = this.Y = 7.75, pintado = laca(COR.petroleo, { roughness: .36 }), aco = metal('#dde6eb', { roughness: .2 }), latao = metal('#f5b95a', { roughness: .24, emissive: cor('#d07400'), emissiveIntensity: .12 });
      /* pé e coluna torneados */
      peca(torno([[0, 0], [1.75, 0], ...arco(1.75, .1, .1, -Math.PI / 2, Math.PI / 2, 8), [1.5, .24], ...arco(1.36, .36, .12, -Math.PI / 3, Math.PI / 2, 8), [.95, .52], [.5, .78], [.3, 1.2], [.24, 1.7], [.2, 3.6], [.17, 6.4], [.17, 7.1], [0, 7.1]], 72), pintado, G);
      peca(juntar([[torno([[.2, 1.62], ...arco(.25, 1.72, .1, -Math.PI / 2, Math.PI / 2, 8), [.2, 1.82]], 48)], [torno([[.16, 6.35], ...arco(.2, 6.44, .09, -Math.PI / 2, Math.PI / 2, 8), [.16, 6.53]], 48)], [torno([[0, 7.05], [.3, 7.05], ...arco(.3, 7.12, .07, -Math.PI / 2, Math.PI / 2, 8), [.16, 7.2], [.1, 7.5], [0, 7.5]], 48)]]), latao, G);
      /* travessão: grosso no meio, fino nas pontas */
      const v = this.trave = grupo(G); v.position.y = Y; const meia = 'M-4.72 .02C-3.2 .04 -1.5 .16 -.62 .3C-.4 .34 -.28 .42 0 .42C.28 .42 .4 .34 .62 .3C1.5 .16 3.2 .04 4.72 .02L4.72 -.1C3.2 -.1 1.5 -.16 .7 -.2C.4 -.22 .25 -.3 0 -.3C-.25 -.3 -.4 -.22 -.7 -.2C-1.5 -.16 -3.2 -.1 -4.72 -.1Z';
      peca(solido(contornos(meia), { prof: .2, chanfro: .035, canto: .05, passos: 4 }), pintado, v); peca(juntar([[torno([[0, -.17], [.2, -.17], ...arco(.2, -.14, .03, -Math.PI / 2, 0, 4), ...arco(.2, .14, .03, 0, Math.PI / 2, 4), [0, .17]], 40), pos(0, .06, 0, Math.PI / 2)], ...[-1, 1].map(l => [new T.TorusGeometry(.13, .035, 10, 24), pos(l * L, -.08, 0, 0, Math.PI / 2, 0)])]), latao, v);
      /* pratos, correntes e moedas */
      const R = [1.95, 2.75], moeda = torno([[.38, -.05], [.405, -.034], [.405, .034], [.388, .05], [.335, .05], [.32, .036], [0, .036]], 24), ouro = metal('#ffc65c', { roughness: .27, emissive: cor('#ff8c12'), emissiveIntensity: .09 });
      this.pratos = [-1, 1].map((lado, q) => {
        const g = grupo(G), r = R[q], alto = 5.25; peca(torno([[0, 0], [r * .55, .03], [r * .86, .15], [r, .36], ...arco(r + .02, .37, .035, -Math.PI / 4, Math.PI * .8, 6), [r * .84, .2], [r * .54, .08], [0, .05]], 80), aco, g);
        const elos = [], elo = new T.TorusGeometry(.052, .015, 6, 12), p0 = new T.Vector3(), p1 = new T.Vector3(0, alto, 0), d = new T.Vector3(), qt = new T.Quaternion(), tor = new T.Quaternion();
        for (let f = 0; f < 3; f++) { const a = f / 3 * PI2 + .5; p0.set(Math.sin(a) * r, .4, Math.cos(a) * r); d.copy(p1).sub(p0); const n = Math.round(d.length() / .125); qt.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); for (let i = 0; i < n; i++) { tor.setFromAxisAngle(new T.Vector3(0, 1, 0), i % 2 ? Math.PI / 2 : 0); elos.push(new T.Matrix4().compose(p0.clone().addScaledVector(d, (i + .5) / n), qt.clone().multiply(tor), new T.Vector3(1, 1.75, 1))); } }
        const c = new T.InstancedMesh(elo, aco, elos.length); elos.forEach((m, i) => c.setMatrixAt(i, m)); c.castShadow = true; c.frustumCulled = false; g.add(c); peca(juntar([[new T.TorusGeometry(.1, .03, 8, 20), pos(0, alto + .06, 0)], [bola(.09, 16), pos(0, alto - .06, 0)]]), latao, g);
        /* pilhas de moedas em volta de uma pilha central, mais altas no meio */
        const total = Math.round((q ? RECEITA : INVESTIDO) / 100), lugares = []; for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) { const x = (i + k * .5) * .86, z = k * .745, dd = Math.hypot(x, z); if (dd < (q ? 2.2 : 1.3)) lugares.push({ x: x + (s() - .5) * .05, z: z + (s() - .5) * .05, d: dd, n: 0 }); }
        /* pilha nenhuma encosta nas correntes */
        for (const l of lugares) { l.max = 40; for (let f = 0; f < 3; f++) { const a = f / 3 * PI2 + .5; for (let y = .4; y < 4; y += .1) { const rc = r * (1 - (y - .4) / (alto - .4)); if (Math.hypot(Math.sin(a) * rc - l.x, Math.cos(a) * rc - l.z) < .5) l.max = Math.min(l.max, Math.floor((y - .3) * 10)); } } }
        const peso = lugares.map(l => Math.max(.05, (q ? 1.35 : 1.5) - l.d * (q ? .3 : .55) + (s() - .5) * .34)), soma = peso.reduce((a, b) => a + b, 0); let resta = total; lugares.forEach((l, i) => { l.n = entre(Math.round(total * peso[i] / soma), 0, l.max); resta -= l.n; });
        for (let i = 0, v = 0; resta && v < 4000; i = (i + 7) % lugares.length, v++) { const l = lugares[i], u = Math.sign(resta); if (u > 0 ? l.n < l.max : l.n > 0) { l.n += u; resta -= u; } }
        const moedas = []; lugares.forEach(l => { for (let n = 0; n < l.n; n++) moedas.push({ x: l.x + (s() - .5) * .035, y: .13 + l.d * l.d * .012 + n * .1, z: l.z + (s() - .5) * .035, g: s() * PI2, n }); }); moedas.sort((a, b) => a.n - b.n || a.g - b.g);
        const m = new T.InstancedMesh(moeda, ouro, total); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); const base = new T.Color(); moedas.forEach((_, i) => { const k = .86 + s() * .2; m.setColorAt(i, base.setRGB(k, k * (.96 + s() * .06), k)); });
        return { g, m, moedas, lado, r };
      });
      this.p = { x: 0, v: 0 };
    },
    montar() {
      this.p.x = this.p.v = 0; this.caiu = false;
      this.rotulos = [{ p: [-4.6, 0, 2.3], texto: `Investido R$ ${num(Math.round(INVESTIDO))}` }, { p: [4.6, 0, 3.1], texto: `Voltou R$ ${num(Math.round(RECEITA))}`, forte: true }];
    },
    /* As moedas caem nos dois pratos; a balança tomba para o lado que pesa mais */
    quadro(t, dt) {
      const d = this.desde, M = this.M || (this.M = new T.Matrix4()), q = this.q || (this.q = new T.Quaternion()), e = this.e || (this.e = new T.Euler()), v = this.v || (this.v = new T.Vector3()), u = this.u || (this.u = new T.Vector3()), peso = [0, 0];
      if (!this.caiu) {
        this.pratos.forEach((p, k) => { p.moedas.forEach((c, i) => { const a = (d - .35 - i / 475 * 1.75) / .34, f = entre(a, 0, 1); if (f >= 1) peso[k]++; const z = 1 - f * f, s = a < 0 ? 1e-4 : 1; q.setFromEuler(e.set(z * 2.2 * Math.sin(c.g), c.g, z * 1.8 * Math.cos(c.g))); M.compose(v.set(c.x, c.y + z * 3.2, c.z), q, u.set(s, s, s)); p.m.setMatrixAt(i, M); }); p.m.instanceMatrix.needsUpdate = true; });
        this.peso = (peso[1] - peso[0]) / 379; if (d > 3) this.caiu = true;
      }
      const pende = mola(this.p, .165 * entre(this.peso, -1, 1) + onda(t) * .024 * this.peso, 8, 1.9, dt), se = Math.sin(pende), co = Math.cos(pende);
      this.trave.rotation.z = -pende; this.pratos.forEach(p => { p.g.position.set(p.lado * this.L * co - .08 * se, this.Y - p.lado * this.L * se - 5.48, 0); p.g.rotation.z = entre(-this.p.v * .12, -.12, .12); });
      const c = sai(d / .5); this.grupo.scale.setScalar(Math.max(1e-4, c));
    },
    acertar(raio) { return acertarVolume(raio, this.pratos.map((p, i) => ({ a: [p.g.position.x - p.r, p.g.position.y, -p.r], b: [p.g.position.x + p.r, p.g.position.y + 3, p.r], meta: i }))); },
    /* Um toque empurra o prato para baixo */
    tocar(raio, ponto, m) { if (m >= 0) this.p.v += m ? .75 : -.75; return m >= 0; },
    dica: m => m ? 'Receita atribuída aos anúncios, de 1 a 14 de dezembro. Cada moeda vale R$ 100' : 'Investimento em anúncios, de 1 a 14 de dezembro. Cada moeda vale R$ 100'
  });

  Object.assign(X, { vendas, materiais, paradas, MAQUINAS, LINHAS, acertarVolume, num, liso, roda, papelao });
}
