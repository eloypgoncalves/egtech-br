/* EG Tech: as cenas dos serviços.
   Nove objetos para nove situações, as fichas da integração, o funil dos anúncios e a peça sob medida. */

function cenasDosServicos(X) {
  'use strict';
  const { E, K, COR, LUZ, cena, bola, vendas, num, liso } = X;
  const { T, PI2, CICLO, entre, suave, semente, sai, salta, mola, onda, passa, cor, laca, fosco, metal, aceso, vidro, contornos, solido, torno, arco, caixa, Caixas, tubo, pos, juntar, peca, grupo, pintura, pontos, geometria } = K;
  const placa = (w, h, r, cx = 0, cy = 0, n = 8) => { const p = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], a) => { for (let i = 0; i <= n; i++) { const g = (a + i / n) * Math.PI / 2; p.push([cx + sx * (w / 2 - r) + Math.cos(g) * r, cy + sy * (h / 2 - r) + Math.sin(g) * r]); } }); return p; };
  const chapa = (w, h, r, prof, chanfro = .03) => solido([placa(w, h, r)], { prof, chanfro, canto: 0, passos: 4 }), DEITA = pos(0, 0, 0, -Math.PI / 2);
  const T7 = '"EG Titulos", Arial, sans-serif', T5 = '"EG Texto", Arial, sans-serif', um = v => Math.max(1e-4, v);
  const conta = f => { const r = []; for (const v of vendas) { const k = f(v); r[k] = (r[k] || 0) + 1; } return r; };
  const POR_HORA = conta(v => v.hora), POR_PAGO = conta(v => v.pago), PAGO = ['Pix', 'Crédito', 'Débito', 'Dinheiro'];

  /* ==================================================================
     Soluções: um objeto para cada situação
     ================================================================== */

  /* A tela do computador: um painel de vendas com os números da demonstração */
  function telaDeVendas(c, w, h) {
    const q = (x, y, l, a, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, l, a, r); c.fill(); }, t = (s, x, y, f, cor, al) => { c.font = f; c.fillStyle = cor; c.textAlign = al || 'left'; c.fillText(s, x, y); };
    q(0, 0, w, h, 0, '#f3f8fb'); q(0, 0, 250, h, 0, '#04293a'); t('EG Commerce', 34, 74, `700 31px ${T7}`, '#ffffff');
    ['Painel', 'Vendas', 'Produtos', 'Clientes', 'Relatórios'].forEach((s, i) => { if (i === 0) q(20, 120, 210, 56, 12, '#00afef'); t(s, 44, 157 + i * 70, `600 25px ${T5}`, i ? '#9ec3d3' : '#04293a'); });
    t('Vendas de 2026', 300, 84, `700 44px ${T7}`, '#04293a');
    [['Vendas no ano', num(vendas.length)], ['Às 18 horas', num(POR_HORA[10])], ['Pagas no Pix', Math.round(POR_PAGO[0] / vendas.length * 100) + '%']].forEach(([a, b], i) => { const x = 300 + i * 358; q(x, 124, 334, 150, 18, '#ffffff'); t(a, x + 26, 172, `500 25px ${T5}`, '#4c6b7a'); t(b, x + 26, 240, `700 56px ${T7}`, i === 1 ? '#0088c2' : '#04293a'); });
    q(300, 302, 700, 520, 18, '#ffffff'); t('Vendas por hora', 330, 352, `600 27px ${T5}`, '#04293a'); const m = Math.max(...POR_HORA); POR_HORA.forEach((n, i) => { const a = n / m * 360, x = 334 + i * 53.5; q(x, 772 - a, 38, a, 8, i === 10 ? '#00afef' : '#bcd3de'); if (i % 2 === 0) t(i + 8 + 'h', x + 19, 804, `500 20px ${T5}`, '#4c6b7a', 'center'); });
    q(1028, 302, 322, 520, 18, '#ffffff'); t('Pagamento', 1056, 352, `600 27px ${T5}`, '#04293a'); PAGO.forEach((s, i) => { const y = 410 + i * 102; t(s, 1056, y, `500 24px ${T5}`, '#4c6b7a'); t(num(POR_PAGO[i]), 1322, y, `700 24px ${T5}`, '#04293a', 'right'); q(1056, y + 18, 266, 20, 10, '#e3edf2'); q(1056, y + 18, 266 * POR_PAGO[i] / POR_PAGO[0], 20, 10, i ? '#04293a' : '#00afef'); });
  }

  const SOLUCOES = {
    /* computador aberto com o sistema na tela */
    sistema(g) {
      const al = metal('#cfd9df', { roughness: .34, metalness: .85 }), preto = laca('#101c23', { roughness: .5, clearcoat: .4 }), s = 1.12; g.scale.setScalar(s);
      peca(juntar([[chapa(7.6, 5, .34, .22, .06), pos(0, .13, 0).multiply(DEITA)]]), al, g); peca(chapa(2.3, 1.35, .12, .012, .004), metal('#bccad2', { roughness: .4 }), g).applyMatrix4(pos(0, .246, 1.62).multiply(DEITA));
      const teclas = new Caixas(62, preto, 2); g.add(teclas); let n = 0; for (let l = 0; l < 5; l++) { const larg = l === 4 ? [.42, .42, .42, 2.6, .42, .42, .42, .42] : Array(13).fill(.42), livre = 6.5 - larg.reduce((a, b) => a + b, 0), v = livre / (larg.length - 1); let x = -3.25; for (const w of larg) { teclas.por(n++, x + w / 2, .262, -1.72 + l * .5, w, .06, .4, .025); x += w + v; } } while (n < 62) teclas.por(n++, 0, -3, 0, 0, 0, 0, 0, 0);
      const tampa = grupo(g); tampa.position.set(0, .24, -2.42); peca(chapa(7.6, 4.9, .34, .13, .05), al, tampa).position.set(0, 2.45, 0); peca(chapa(7.4, 4.7, .26, .02, .008), preto, tampa).position.set(0, 2.45, .066);
      const t = pintura(1400, 860, telaDeVendas), vis = peca(new T.PlaneGeometry(7.1, 4.36), new T.MeshBasicMaterial({ map: t, toneMapped: false }), tampa, false); vis.position.set(0, 2.45, .08); const eixo = peca(new T.CylinderGeometry(.09, .09, 5.6, 20), al, tampa); eixo.rotation.z = Math.PI / 2;
      /* alguém usando o sistema: o ponteiro vai de um número a outro, e o que ele aponta acende */
      const seta = pintura(96, 120, c => { c.beginPath(); [[12, 8], [12, 92], [33, 73], [47, 106], [63, 99], [49, 67], [78, 66]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 13; c.strokeStyle = '#ffffff'; c.stroke(); c.fillStyle = '#04141c'; c.fill(); });
      const plano = (w, h, m) => { const o = peca(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, ...m }), tampa, false); o.userData.semReflexo = true; return o; }, luz = plano(1, 1, { color: COR.ciano }), ponteiro = plano(.48, .6, { map: seta }); luz.renderOrder = 3; ponteiro.renderOrder = 4;
      const ALVOS = [[658, 124, 334, 150], [858, 400, 60, 380], [1040, 372, 298, 92], [20, 190, 210, 56]].map(([x, y, w, h]) => ({ x: ((x + w / 2) / 1400 - .5) * 7.1, y: 2.45 + (.5 - (y + h / 2) / 860) * 4.36, w: w / 1400 * 7.1, h: h / 860 * 4.36 }));
      return { vista: { alvo: [.1, 2.5, 0], caixa: [11.5, 7.8], giro: -.44, queda: .19 }, quadro(t, dt, d) {
        const a = sai((d - .25) / .9), liga = suave(.7, 1.15, d), n = ALVOS.length, p = t / CICLO % 1 * n, i = Math.floor(p), u = p - i, de = ALVOS[(i + n - 1) % n], para = ALVOS[i], k = liso(u / .55), vale = suave(.5, .62, u) * (1 - suave(.93, 1, u)) * suave(1.4, 2, d);
        tampa.rotation.x = Math.PI / 2 * (1 - a) - .3 * a; vis.material.color.setScalar(liga);
        ponteiro.position.set(de.x + (para.x - de.x) * k + .2, de.y + (para.y - de.y) * k - .24 + .12 * Math.sin(Math.PI * k), .1); ponteiro.material.opacity = suave(1.2, 1.6, d); luz.position.set(para.x, para.y, .088); luz.scale.set(para.w, para.h, 1); luz.material.opacity = .3 * vale; luz.visible = vale > .01;
      } };
    },
    /* painel com rosca, colunas e linha em relevo */
    painel(g) {
      const b = laca('#ffffff', { roughness: .5 }), p = grupo(g); p.position.set(0, .35, 0); p.rotation.x = -.16; peca(chapa(9, 6.1, .5, .36, .09), b, p).position.y = 3.05; peca(caixa(5, .3, 1.7, .1, 4), laca(COR.petroleo), g).position.set(0, .15, -.1);
      const pecas = [], por = (o, atraso) => { const z = o.position.z; pecas.push({ o, z, atraso }); return o; }, total = POR_PAGO.reduce((a, b) => a + b, 0), cores = [COR.ciano, COR.petroleo, cor('#7fa9bd'), cor('#c9d9e1')]; let a0 = .1;
      POR_PAGO.forEach((n, i) => { const w = n / total * PI2, f = .05, c = [], r0 = .82, r1 = 1.52, k = Math.ceil(w / .06); for (let j = 0; j <= k; j++) { const a = a0 + f / r1 + (w - 2 * f / r1) * j / k; c.push([Math.sin(a) * r1, Math.cos(a) * r1]); } for (let j = k; j >= 0; j--) { const a = a0 + f / r0 + (w - 2 * f / r0) * j / k; c.push([Math.sin(a) * r0, Math.cos(a) * r0]); } a0 += w; const o = peca(solido([c], { prof: .5 + (i ? 0 : .28), chanfro: .05, canto: .08, passos: 4 }), laca(cores[i], { roughness: .42 }), p); o.position.set(-2.55, 2.5, .38 + (i ? 0 : .14)); por(o, .35 + i * .09); });
      const alt = [1.15, 1.7, 1.45, 2.2, 2.0, 2.75, 3.5]; alt.forEach((h, i) => { const o = peca(chapa(.42, h, .2, .42, .06), laca(i === 6 ? COR.ciano : '#b9cfda', { roughness: .42 }), p); o.position.set(.12 + i * .58, .95 + h / 2, .36); por(o, .45 + i * .06); });
      const linha = alt.map((h, i) => [.12 + i * .58, 1.32 + h + (i === 6 ? -.05 : .05) + .12 * (i % 2), .78]); por(peca(tubo(linha, .055, { passos: 120, lados: 12 }), laca(COR.vermelho, { roughness: .35 }), p), .9); por(peca(juntar(linha.map(([x, y, z], i) => [bola(i === 6 ? .17 : .1, 24), pos(x, y, z)])), laca(COR.vermelho, { roughness: .35 }), p), .95);
      por(peca(juntar([[chapa(2.5, .26, .13, .12, .03), pos(-2.55, 5.2, .22)], [chapa(1.5, .16, .08, .1, .025), pos(-3.05, 4.78, .21)]]), laca(COR.petroleo), p), .3);
      return { vista: { alvo: [0, 3.2, 0], caixa: [11, 7.6], giro: -.42, queda: .12 }, quadro(t, dt, d) { const vai = suave(1.5, 2.5, d); pecas.forEach((k, i) => { const e = salta((d - k.atraso) / .5, 1.6); k.o.position.z = k.z - .9 * (1 - e) + .34 * vai * passa(t, i / (pecas.length - 1), .1, .55); }); } };
    },
    /* braço robótico que passa caixas de uma pilha para a outra */
    robo(g) {
      const b = laca('#f7fafb', { roughness: .4 }), e = laca(COR.petroleo, { roughness: .42 }), c = laca(COR.laranja, { roughness: .4 }), aco = metal('#cdd8de', { roughness: .28 }), A = 2.9, B = 2.5, Q = .98, R = 3.15, ANG = .95, OMBRO = 1.95;
      peca(juntar([[torno([[0, 0], [1.5, 0], ...arco(1.5, .08, .08, -Math.PI / 2, Math.PI / 2, 6), [1.35, .18], [1.3, .42], ...arco(1.18, .42, .1, 0, Math.PI / 2, 5), [0, .52]], 64)]]), e, g);
      const gira = grupo(g); peca(juntar([[torno([[0, .5], [1.02, .5], [1.02, .95], ...arco(.82, .95, .2, 0, Math.PI / 2, 6), [0, 1.15]], 56)], [caixa(1.0, 1.35, .34, .1, 4), pos(0, 1.55, -.52)], [caixa(1.0, 1.35, .34, .1, 4), pos(0, 1.55, .52)]]), b, gira);
      const osso = (l, r0, r1, p) => { const q = [], a = Math.asin((r0 - r1) / l); for (let i = 0; i <= 22; i++) { const u = Math.PI / 2 + a * -1 + (Math.PI + 2 * a) * i / 22; q.push([Math.cos(u) * r0, Math.sin(u) * r0]); } for (let i = 0; i <= 22; i++) { const u = -Math.PI / 2 + a + (Math.PI - 2 * a) * i / 22; q.push([l + Math.cos(u) * r1, Math.sin(u) * r1]); } return solido([q], { prof: p, chanfro: .07, canto: 0, passos: 4 }); };
      const eixo = (r, l, m, onde) => { const o = peca(torno([[0, -l / 2], [r - .04, -l / 2], ...arco(r - .04, -l / 2 + .04, .04, -Math.PI / 2, 0, 3), ...arco(r - .04, l / 2 - .04, .04, 0, Math.PI / 2, 3), [0, l / 2]], 40), m, onde); o.rotation.x = Math.PI / 2; return o; };
      const braco = grupo(gira); braco.position.y = OMBRO; peca(osso(A, .52, .4, .62), c, braco); eixo(.36, 1.5, e, braco); const ante = grupo(gira); peca(osso(B, .42, .3, .46), b, ante); eixo(.3, .86, e, ante);
      const punho = grupo(gira); eixo(.22, .72, e, punho); peca(juntar([[new T.CylinderGeometry(.17, .2, .5, 28), pos(0, -.35, 0)], [caixa(1.22, .14, .5, .04, 3), pos(0, -.62, 0)], [caixa(.09, .72, .42, .03, 3), pos(-.56, -.98, 0)], [caixa(.09, .72, .42, .03, 3), pos(.56, -.98, 0)]]), aco, punho);
      const caixas = new Caixas(3, fosco('#ffffff', { roughness: .85 }), 2, X.papelao); g.add(caixas); for (let i = 0; i < 3; i++) caixas.pintar(i, COR.papelao);
      /* lugar da n-ésima caixa na pilha da esquerda (1) ou da direita (-1) */
      const pilha = (lado, n) => [Math.cos(lado * ANG) * R, Q / 2 + n * Q * .985, -Math.sin(lado * ANG) * R, lado * ANG], N = 3, VOLTA = CICLO / 3, ALTO = 4.35, GARRA = .72, q = new T.Euler(); let relogio = 0;
      return {
        vista: { alvo: [1.15, 2.5, 0], caixa: [8.6, 6.4], giro: -.25, queda: .2 },
        quadro(t, dt) {
          relogio += dt; const volta = Math.floor(relogio / VOLTA), u = relogio / VOLTA - volta, j = volta % (2 * N), ida = j < N, k = ida ? j : j - N, de = ida ? 1 : -1;
          const pega = pilha(de, N - 1 - k), solta = pilha(-de, k), seguinte = k < N - 1 ? de : -de;
          /* desce, pega e sobe; gira; desce, solta e sobe; volta para a próxima */
          const mergulho = u < .5 ? Math.sin(suave(0, .4, u) * Math.PI) : Math.sin(suave(.58, .88, u) * Math.PI), topo = (u < .5 ? pega : solta)[1] + Q * .5 + GARRA, h = ALTO + (topo - ALTO) * mergulho;
          const giro = pega[3] + (solta[3] - pega[3]) * liso((u - .38) / .22) + (seguinte * ANG - solta[3]) * liso((u - .86) / .14), leva = u > .2 && u < .73;
          const dy = h - OMBRO, D = Math.min(Math.hypot(R, dy), A + B - .02), al = Math.atan2(dy, R) + Math.acos(entre((A * A + D * D - B * B) / (2 * A * D), -1, 1)), ex = Math.cos(al) * A, ey = Math.sin(al) * A;
          gira.rotation.y = giro; braco.rotation.z = al; ante.position.set(ex, OMBRO + ey, 0); ante.rotation.z = Math.atan2(dy - ey, R - ex); punho.position.set(R, h, 0);
          for (let i = 0; i < N; i++) { const n = ida ? i : N - 1 - i, p = n === k && leva ? [Math.cos(giro) * R, h - GARRA - Q * .5, -Math.sin(giro) * R, giro] : n < k || (n === k && u >= .73) ? pilha(-de, n) : pilha(de, N - 1 - n); caixas.lista[i].q.setFromEuler(q.set(0, p[3], 0)); caixas.por(i, p[0], p[1], p[2], Q, Q * .97, Q, .025); }
        }
      };
    },
    /* três elos de corrente, encaixados */
    elos(g) {
      const c = .8, R = .98, r = .37, passo = 2 * (c + R) - 2 * r * 1.02; class Elo extends T.Curve { getPoint(t, o = new T.Vector3()) { const m = Math.PI * R, L = 4 * c + 2 * m; let s = t * L; if (s < 2 * c) return o.set(-c + s, -R, 0); s -= 2 * c; if (s < m) { const a = s / R - Math.PI / 2; return o.set(c + Math.cos(a) * R, Math.sin(a) * R, 0); } s -= m; if (s < 2 * c) return o.set(c - s, R, 0); s -= 2 * c; const a = s / R + Math.PI / 2; return o.set(-c + Math.cos(a) * R, Math.sin(a) * R, 0); } }
      const forma = new T.TubeGeometry(new Elo(), 168, r, 26, true), eixo = grupo(g); eixo.position.y = 3.35; eixo.rotation.z = .3; const m = [laca('#ffffff', { roughness: .3 }), laca(COR.petroleo, { roughness: .3 }), laca('#ffffff', { roughness: .3 })];
      const l = [-1, 0, 1].map((k, i) => { const o = peca(forma, m[i], eixo); o.position.x = k * passo; return o; });
      return { vista: { alvo: [0, 3.2, 0], caixa: [11.2, 6.8], giro: -.3, queda: .14 }, quadro(t, dt, d) { const e = [0, .12, .24].map(a => 1 - salta((d - a) / .7, 1.2)), v = onda(t) * .07; l.forEach((o, i) => { o.position.x = (i - 1) * (passo + 5 * e[i] - Math.abs(v) * .6); o.rotation.x = (i % 2 ? Math.PI / 4 + Math.PI / 2 : Math.PI / 4) + onda(t, 1, i) * .18 + e[i] * 2; }); } };
    },
    /* caixa com código de barras sendo lida por um leitor a laser */
    codigo(g) {
      const W = 5.6, H = 4.3, D = 4.2, kraft = fosco(COR.papelao, { roughness: .86 }), fita = laca('#e9c893', { roughness: .4, clearcoat: .5 }); peca(caixa(W, H, D, .05, 3), kraft, g).position.set(-.9, H / 2, 0); peca(juntar([[caixa(W * .999, .012, .62, .005, 1), pos(-.9, H + .002, 0)], [caixa(.012, .9, .62, .005, 1), pos(-.9 + W / 2 + .002, H - .45, 0)], [caixa(.012, .9, .62, .005, 1), pos(-.9 - W / 2 - .002, H - .45, 0)]]), fita, g);
      const barras = [2, 1, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 4, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 1, 4, 2], et = pintura(1000, 640, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#04293a'; c.font = `700 62px ${T7}`; c.fillText('Rolamento', 70, 104); c.font = `500 36px ${T5}`; c.fillStyle = '#4c6b7a'; c.textAlign = 'right'; c.fillText('Código 1009', 930, 102); c.textAlign = 'left'; const tot = barras.reduce((a, b) => a + b, 0), u = 860 / tot; let x = 70; c.fillStyle = '#04141c'; barras.forEach((b, i) => { if (i % 2 === 0) c.fillRect(x, 150, b * u, 350); x += b * u; }); c.font = `600 62px ${T7}`; c.textAlign = 'center'; c.letterSpacing = '13px'; c.fillText('7890000001009', w / 2 + 6, 580); c.letterSpacing = '0px'; });
      const zf = D / 2; peca(caixa(4, 2.56, .03, .01, 2), laca('#ffffff', { roughness: .5 }), g).position.set(-.9, 2.15, zf + .012); const rot = peca(new T.PlaneGeometry(3.92, 2.5), new T.MeshStandardMaterial({ map: et, roughness: .55 }), g, false); rot.receiveShadow = true; rot.position.set(-.9, 2.15, zf + .03);
      const luz = new T.MeshBasicMaterial({ color: cor('#ff2a30'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), risco = peca(new T.PlaneGeometry(3.7, .05), aceso('#ff3038', 1.6, { toneMapped: false }), g, false), halo = peca(new T.PlaneGeometry(3.9, .42), luz, g, false); const gr = pintura(8, 64, (c, w, h) => { const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#000'); d.addColorStop(.5, '#fff'); d.addColorStop(1, '#000'); c.fillStyle = d; c.fillRect(0, 0, w, h); }); luz.map = gr; for (const o of [risco, halo]) { o.layers.set(2); o.renderOrder = 4; }
      const leque = new T.Mesh(geometria([0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]), new T.MeshBasicMaterial({ color: cor('#ff2a30'), transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, toneMapped: false })); leque.frustumCulled = false; leque.layers.set(2); leque.renderOrder = 3; g.add(leque);
      const mao = grupo(g), corpo = 'M-1.5 1.45C-1.5 1.7 -1.35 1.82 -1.1 1.82L.85 1.62C1.18 1.58 1.32 1.34 1.28 1.06C1.24 .8 1.04 .68 .8 .66L.36 .6C.3 .15 .42 -.8 .56 -1.6C.6 -1.86 .48 -2 .26 -2L-.5 -2C-.74 -2 -.84 -1.86 -.8 -1.6C-.7 -.9 -.76 .1 -.94 .52L-1.28 .56C-1.44 .58 -1.5 .7 -1.5 .86Z';
      peca(solido(contornos(corpo), { prof: .95, chanfro: .16, canto: .2, passos: 6 }), laca('#f6f9fa', { roughness: .4 }), mao); peca(juntar([[caixa(.12, .78, .72, .05, 3), pos(-1.5, 1.2, 0)], [caixa(1.9, .05, .5, .02, 2), pos(-.1, 1.76, 0, 0, 0, -.1)]]), laca('#07171f', { roughness: .25 }), mao); peca(solido(contornos('M-.86 .4C-1.1 .25 -1.12 -.1 -.98 -.4C-.94 -.5 -.8 -.5 -.78 -.38Z'), { prof: .34, chanfro: .05, canto: .06 }), laca(COR.laranja), mao); peca(torno([[0, 0], [.07, 0], [.07, .05], [0, .07]], 16), aceso('#35e07a', 1.2), mao).position.set(.5, 1.66, 0);
      mao.rotation.y = -.5; mao.scale.setScalar(.84); const bico = new T.Vector3(), q = leque.geometry.attributes.position;
      return { vista: { alvo: [.35, 2.3, 1], caixa: [10.2, 6.4], giro: -.3, queda: .14 }, quadro(t, dt, d) { const k = sai((d - .2) / .8), y = 2.2 + onda(t, 2) * .62; mao.position.set(3.35 + 4 * (1 - k), 2 + onda(t, 2) * .1, 4.1 + 2 * (1 - k)); mao.rotation.z = -.05 + onda(t, 2) * .06; const f = suave(.9, 1.2, d) * (.9 + .1 * onda(t, 51)); risco.position.set(-.9, y, zf + .045); halo.position.set(-.9, y, zf + .05); risco.visible = halo.visible = leque.visible = f > .02; luz.opacity = .5 * f; leque.material.opacity = .13 * f; mao.updateMatrix(); bico.set(-1.56, 1.2, 0).applyMatrix4(mao.matrix); q.setXYZ(0, bico.x, bico.y, bico.z); q.setXYZ(1, -.9 - 1.85, y, zf + .04); q.setXYZ(2, -.9 + 1.85, y, zf + .04); q.needsUpdate = true; } };
    },
    /* fábrica com telhado em dente de serra e chaminés */
    fabrica(g) {
      const b = laca('#f8fbfc', { roughness: .55, clearcoat: .4 }), e = laca(COR.petroleo, { roughness: .45 }), v = new T.MeshPhysicalMaterial({ color: cor('#0d4a66'), roughness: .12, clearcoat: 1, clearcoatRoughness: .05, emissive: cor('#0a6f9c'), emissiveIntensity: .25 }), ver = laca(COR.vermelho, { roughness: .4 });
      peca(caixa(9.4, .16, 5, .07, 3), e, g).position.set(0, .08, 0);
      const x0 = -4, w = 1.95; let p = `M${x0} .16L${x0} 2.9`; for (let i = 0; i < 3; i++) p += `L${x0 + i * w} 3.95L${x0 + (i + 1) * w} 2.9`; p += `L${x0 + 3 * w} .16Z`; const corpo = peca(solido(contornos(p), { prof: 3.4, chanfro: .04, canto: .05, passos: 3 }), b, g); corpo.position.z = -.2;
      peca(juntar([[caixa(2.2, 1.9, 2.9, .07, 3), pos(2.9, 1.1, -.2)], [caixa(2.36, .12, 3.06, .04, 3), pos(2.9, 2.1, -.2)]]), b, g);
      const j = []; for (let i = 0; i < 6; i++) j.push([caixa(.62, .72, .06, .03, 2), pos(x0 + .62 + i * .93, 1.98, 1.5)]); for (let i = 0; i < 2; i++) j.push([caixa(.62, .6, .06, .03, 2), pos(2.48 + i * .86, 1.42, 1.25)]); for (let i = 0; i < 3; i++) j.push([caixa(.05, .78, 2.9, .02, 2), pos(x0 + i * w - .015, 3.42, -.2)]); peca(juntar(j), v, g);
      const portas = []; for (const x of [-2.9, -.9]) for (let i = 0; i < 6; i++) portas.push([caixa(1.35, .185, .07, .03, 2), pos(x, .27 + i * .195, 1.51)]); portas.push([caixa(.62, 1.05, .06, .03, 2), pos(2.9, .68, 1.25)]); peca(juntar(portas.slice(0, 12)), e, g); peca(portas[12][0], e, g).applyMatrix4(portas[12][1]);
      const cham = h => torno([[0, 0], [.46, 0], [.34, h - .2], ...arco(.36, h - .08, .08, -Math.PI / 2, Math.PI / 2, 5), [.24, h], [.24, h - .5], [0, h - .5]], 40); const C = [[-1.2, -1.05, 6.3], [.75, -1.05, 5.5]]; peca(juntar(C.map(([x, z, h]) => [cham(h), pos(x, .1, z)])), b, g); peca(juntar(C.flatMap(([x, z, h]) => [.75, 1.35].map(q => [torno([[.385 - .0005, -.14], [.39, -.14], [.372, .14], [.36, .14]], 40), pos(x, .1 + h - q, z, 0, 0, 0, [1 + (q - .6) * .03, 1, 1 + (q - .6) * .03])]))), ver, g);
      const N = 60, f = pontos(N, { soma: false, nucleo: 1 }); g.add(f); for (let i = 0; i < N; i++) f.cor(i, cor('#f4fbff'));
      return { vista: { alvo: [0, 3.95, 0], caixa: [11.2, 9.5], giro: -.5, queda: .18 }, quadro(t, dt, d) { for (let i = 0; i < N; i++) { const [x, z, h] = C[i % 2], u = (t / CICLO + (i + (i * .618 % 1) * .6) / N) % 1, a = i * 2.4; f.por(i, x + Math.sin(a + u * 3) * (.08 + u * .5) + u * u * 1.5, h + .1 + u * 2.7, z + Math.cos(a + u * 3) * (.08 + u * .5)); f.tam(i, .55 + u * 1.7, .5 * Math.sin(Math.PI * Math.pow(u, .5)) * suave(.5, 1.2, d)); } } };
    },
    /* folhas de nota fiscal */
    nota(g) {
      const W = 4.7, H = 6.5, folha = (ny, vira) => { const P = [], N = [], U = [], I = [], nx = 12; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, z = Math.sin(v * 2.7 + .35) * .62 - .35 + .1 * Math.sin(u * Math.PI), dz = 2.7 * Math.cos(v * 2.7 + .35) * .62 / H, dx = .1 * Math.PI * Math.cos(u * Math.PI) / W, l = Math.hypot(dx, dz, 1), s = vira ? -1 : 1; P.push((u - .5) * W, H * (1 - v), z - (vira ? .02 : 0)); N.push(-dx / l * s, dz / l * s, s / l); U.push(u, 1 - v); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; vira ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } return geometria(P, N, I, U); };
      const itens = [['Ração premium', '2', '259,80'], ['Coleira', '1', '49,90'], ['Shampoo', '3', '97,50'], ['Tapete higiênico', '1', '69,90']], t = pintura(1000, 1383, (c, w, h) => {
        const x = (s, a, b, f, k, al) => { c.font = f; c.fillStyle = k; c.textAlign = al || 'left'; c.fillText(s, a, b); }; c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#00afef'; c.fillRect(0, 0, w, 26);
        x('NF-e', 80, 190, `800 148px ${T7}`, '#04293a'); x('Nota fiscal eletrônica', 82, 248, `500 38px ${T5}`, '#4c6b7a'); let a = 540; c.fillStyle = '#04141c'; for (let i = 0; i < 52 && a < 915; i++) { const b = 3 + (i * 7 % 4) * 2.4; if (i % 2 === 0) c.fillRect(a, 92, b, 120); a += b + .8; } c.strokeStyle = '#cfdde4'; c.lineWidth = 3; const r = y => { c.beginPath(); c.moveTo(80, y); c.lineTo(920, y); c.stroke(); };
        r(310); x('Produto', 80, 376, `600 34px ${T5}`, '#4c6b7a'); x('Qtd.', 660, 376, `600 34px ${T5}`, '#4c6b7a', 'right'); x('Valor', 920, 376, `600 34px ${T5}`, '#4c6b7a', 'right'); r(404); itens.forEach(([n, q, v], i) => { const y = 478 + i * 92; x(n, 80, y, `500 44px ${T5}`, '#04293a'); x(q, 660, y, `500 44px ${T5}`, '#04293a', 'right'); x(v, 920, y, `500 44px ${T5}`, '#04293a', 'right'); r(y + 32); });
        c.fillStyle = '#e8f7fd'; c.beginPath(); c.roundRect(80, 850, 840, 150, 20); c.fill(); x('Total', 120, 944, `700 56px ${T7}`, '#04293a'); x('R$ 477,10', 880, 944, `700 64px ${T7}`, '#04293a', 'right'); x('Impostos calculados e enviados', 80, 1090, `500 38px ${T5}`, '#4c6b7a'); x('Autorizada em 12/12/2026', 80, 1146, `500 38px ${T5}`, '#4c6b7a'); x('Modelo sem valor fiscal', 80, 1290, `600 34px ${T5}`, '#7d97a4');
      });
      const frente = folha(40, false), tras = folha(40, true), papel = new T.MeshStandardMaterial({ color: cor('#ffffff'), roughness: .8 }), m = new T.MeshStandardMaterial({ map: t, roughness: .7 }), pilha = [0, 1, 2].map(i => { const o = grupo(g); peca(frente, i ? papel : m, o); peca(tras, papel, o); return o; });
      const selo = grupo(g); peca(torno([[0, -.11], [.82, -.11], ...arco(.82, -.05, .06, -Math.PI / 2, 0, 4), ...arco(.82, .05, .06, 0, Math.PI / 2, 4), [0, .11]], 64), laca('#17a673', { roughness: .35 }), selo).rotation.x = Math.PI / 2;
      peca(solido(contornos('M-.42 .04L-.1 -.3L.44 .34L.32 .45L-.11 -.06L-.31 .15Z'), { prof: .1, chanfro: .03, canto: .03 }), laca('#ffffff'), selo).position.z = .14;
      return { vista: { alvo: [0, 3.35, 0], caixa: [8.6, 7.8], giro: -.4, queda: .1 }, quadro(t, dt, d) { pilha.forEach((o, i) => { const k = salta((d - .12 * (2 - i)) / .7, 1.1), v = onda(t, 1, i * .9) * .08; o.position.set(i * .42, .14 + v + 3 * (1 - k), -i * .5); o.rotation.set(onda(t, 1, i) * .02, i * .07 * k + onda(t, 1, i * .7) * .04, -i * .075 * k); }); const s = um(salta((d - .95) / .45, 2.2)); selo.scale.setScalar(s); selo.position.set(2.1, 1.25, .9); selo.rotation.z = -.12 + (1 - s) * .8; } };
    },
    /* megafone com ondas de som */
    megafone(g) {
      const b = laca('#f8fbfc', { roughness: .36 }), e = laca(COR.petroleo, { roughness: .4 }), ver = laca(COR.vermelho, { roughness: .35 }), eixo = grupo(g); eixo.position.set(-.9, 3.35, 0); eixo.rotation.z = -Math.PI / 2 + .3; const fora = [], dentro = [], R = y => .62 + 1.72 * Math.pow(entre((y + 1.1) / 3.7, 0, 1), 1.9); for (let i = 0; i <= 26; i++) { const y = -1.1 + 3.7 * i / 26; fora.push([R(y), y]); dentro.unshift([R(y) - .09, y + .02]); }
      peca(torno([...fora, ...dentro], 88), b, eixo); peca(torno([...arco(2.36, 2.62, .13, -Math.PI, Math.PI, 16)], 88), ver, eixo); peca(torno([[0, -2.85], [.62, -2.85], ...arco(.72, -2.72, .13, -Math.PI / 2, 0, 5), [.85, -1.2], ...arco(.75, -1.14, .1, 0, Math.PI / 2, 5), [.55, -1.02], [.3, -.6], [.2, .5], ...arco(0, .5, .2, 0, Math.PI / 2, 6)], 64), e, eixo);
      peca(solido(contornos('M-.34 0L.34 0L.5 -1.75C.52 -1.95 .4 -2.05 .22 -2.05L-.26 -2.05C-.44 -2.05 -.54 -1.95 -.5 -1.75Z'), { prof: .62, chanfro: .12, canto: .16, passos: 5 }), e, eixo).applyMatrix4(pos(.7, -2, 0, 0, 0, Math.PI / 2 - .12)); peca(caixa(.2, .55, .3, .07, 3), ver, eixo).applyMatrix4(pos(1.12, -1.5, 0));
      const ondas = [3.75, 4.45, 5.15].map((r, i) => { const a = .5 - i * .03, o = peca(tubo(Array.from({ length: 24 }, (_, k) => { const q = -a + 2 * a * k / 23; return [Math.sin(q) * r, Math.cos(q) * r, 0]; }), .12, { passos: 60, lados: 14 }), laca('#ffffff', { roughness: .35, emissive: cor('#ffffff'), emissiveIntensity: 0 }), eixo); return o; });
      return { vista: { alvo: [.5, 3.6, 0], caixa: [10.8, 7.8], giro: -.36, queda: .12 }, quadro(t, dt, d) { ondas.forEach((o, i) => { const u = (t / CICLO * 7 - i * .2) % 1, f = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 1.5), k = salta((d - .45 - i * .13) / .4, 1.6); o.scale.setScalar(um(k * (.96 + f * .07))); o.position.y = f * .12; }); eixo.rotation.z = -Math.PI / 2 + .3 + onda(t, 7) * .014 * (.6 + .4 * onda(t)); } };
    },
    /* balões de conversa */
    balao(g) {
      const fala = (w, h, r, lado) => { const p = placa(w, h, r, 0, 0, 12), y = -h / 2, i = p.findIndex(([, b]) => Math.abs(b - y) < 1e-6), x = lado * w * .2; return [...p.slice(0, i + 1), [x - .55, y], [x + lado * .75, y - 1.15], [x + .62, y], ...p.slice(i + 1)]; };
      const A = laca('#ffffff', { roughness: .34 }), B = laca(COR.petroleo, { roughness: .36 }), a = grupo(g), c = grupo(g), pts = [], forma = (w, h, r, lado, m, onde, prof) => peca(solido([fala(w, h, r, lado)], { prof, chanfro: .2, canto: .24, passos: 7 }), m, onde);
      forma(6.4, 3.9, 1.1, -1, A, a, 1.15); forma(4.4, 2.5, .85, 1, B, c, .95); const pb = laca(COR.ciano, { roughness: .3 }); for (let i = 0; i < 3; i++) { const o = peca(bola(.46, 40), pb, a); o.position.set((i - 1) * 1.45, 0, .62); pts.push(o); }
      peca(juntar([[chapa(2.7, .26, .13, .14, .04), pos(0, .42, .5)], [chapa(2.1, .26, .13, .14, .04), pos(-.3, -.06, .5)], [chapa(1.2, .26, .13, .14, .04), pos(-.75, -.54, .5)]]), laca('#ffffff'), c);
      return { vista: { alvo: [.2, 3.3, 0], caixa: [10.6, 7.4], giro: -.42, queda: .12 }, quadro(t, dt, d) { const k = salta(d / .7, 1.4), j = salta((d - .25) / .7, 1.4), v = onda(t) * .11; a.scale.setScalar(um(k)); a.position.set(-1, 4.15 + v, 0); c.scale.setScalar(um(j)); c.position.set(2.7, 1.95 - v * .8, 1.25); pts.forEach((o, i) => { o.position.y = Math.max(0, onda(t, 4, -i * .75)) * .42; }); } };
    }
  };
  const ORDEM = ['sistema', 'painel', 'robo', 'elos', 'codigo', 'fabrica', 'nota', 'megafone', 'balao'];

  cena('solucoes', {
    icone: 'sistema', tema: 'ciano', luz: { ...LUZ.ciano, alcance: 8.2 },
    vista: { giro: -.5, queda: .17, alvo: [0, 3.5, 0], caixa: [10.4, 8.6], balanco: .4 },
    fazer() { this.feitas = {}; this.saindo = []; this.m = { x: 0, v: 0 }; },
    /* só fabrica o objeto quando alguém pede */
    objeto(id) { if (!this.feitas[id]) { const fora = new T.Group(), g = grupo(fora); this.feitas[id] = { fora, ...SOLUCOES[id](g) }; } return this.feitas[id]; },
    montar(mesma) {
      const o = this.objeto(this.icone); if (!mesma) { for (const s of this.saindo) this.grupo.remove(s.o.fora); this.saindo = []; if (this.atual) this.grupo.remove(this.atual.fora); } else if (this.atual && this.atual !== o) this.saindo.push({ o: this.atual, t: 0 });
      this.saindo = this.saindo.filter(s => s.o !== o); if (o !== this.atual || !mesma) this.idade = mesma ? -.16 : 0; this.atual = o; this.grupo.add(o.fora); this.vista = { balanco: .4, ...o.vista };
    },
    quadro(t, dt) {
      this.idade += dt; const d = Math.max(0, this.idade), k = salta(d / .62, 1.15);
      this.saindo = this.saindo.filter(s => { s.t += dt; const e = entre(s.t / .2, 0, 1); s.o.fora.scale.setScalar(um(1 - e * e)); s.o.fora.rotation.y = e * .7; if (e < 1) return true; this.grupo.remove(s.o.fora); return false; });
      this.atual.fora.scale.setScalar(um(entre(k, 0, 2))); this.atual.fora.rotation.y = -1.1 * (1 - sai(d / .8)) + mola(this.m, 0, 14, 3, dt); this.atual.quadro(t, dt, d);
    },
    tocar() { this.m.v += 5; return true; }
  });

  /* ==================================================================
     Integração: fichas de três fontes viram uma informação só
     ================================================================== */

  const FONTE = ['#05344a', '#00afef', '#f2a72c'], LARGA = 7.4, ALTA = .82;
  cena('integracao', {
    etapa: 0, dados: null, tema: 'claro', luz: { ...LUZ.claro, alcance: 9.4 },
    vista: { giro: -.34, queda: .12, alvo: [0, 3.3, 0], caixa: [13, 8], balanco: .3 },
    fazer() {
      const s = semente(5), corpo = caixa(LARGA, ALTA, .2, .07, 4), plano = new T.PlaneGeometry(LARGA - .12, ALTA - .1); this.fichas = Array.from({ length: 7 }, (_, i) => {
        const g = grupo(this.grupo), m = laca('#ffffff', { roughness: .55, clearcoat: .35 }), frente = pintura(1240, 132, () => {}), tras = pintura(1240, 132, () => {}); peca(corpo, m, g); const a = peca(plano, new T.MeshStandardMaterial({ map: frente, transparent: true, roughness: .6 }), g, false), b = peca(plano, new T.MeshStandardMaterial({ map: tras, transparent: true, roughness: .6 }), g, false); a.position.z = .102; b.position.z = -.102; b.rotation.x = Math.PI; a.receiveShadow = b.receiveShadow = true;
        return { g, m, frente, tras, p: new T.Vector3(0, 3, 0), r: new T.Vector3(), s: 0, vermelho: 0, solta: [s(), s(), s(), s(), s()] };
      });
      /* painel do fim: uma barra para cada resultado */
      const q = this.quadroFinal = grupo(this.grupo); peca(chapa(8.4, 5.6, .42, .3, .07), laca('#ffffff', { roughness: .5 }), q); this.titulo = pintura(1500, 1000, () => {}); const pl = peca(new T.PlaneGeometry(8.1, 5.4), new T.MeshStandardMaterial({ map: this.titulo, transparent: true, roughness: .6 }), q, false); pl.position.z = .155; pl.receiveShadow = true; q.position.set(0, 3.2, -.2); this.barras = new Caixas(4, laca('#ffffff', { roughness: .4 }), 5); q.add(this.barras); this.tom = new T.Color(); this.s = 0;
    },
    /* escreve nas fichas os mesmos registros da tabela ao lado */
    escrever() {
      const d = this.dados; if (!d || d === this.escrito) return; this.escrito = d; const n = d.colunas.length, fontes = [...new Set(d.registros.map(r => r.bruto[0]))];
      const larg = d.colunas.map((c, k) => k ? Math.max(...d.registros.flatMap(r => [String(r.bruto[k]).length * .92, String(r.limpo[k - 1]).length]), 4) : 0), soma = larg.reduce((a, b) => a + b, 0), x = []; let a = 196; larg.forEach((l, k) => { if (k) { x[k] = a; a += l / soma * 1024; } });
      d.registros.forEach((r, i) => {
        const f = this.fichas[i], cf = FONTE[fontes.indexOf(r.bruto[0])], sorte = semente(i * 31 + 7); f.reg = r;
        const base = c => { c.fillStyle = cf; c.beginPath(); c.roundRect(10, 14, 160, 104, 20); c.fill(); c.fillStyle = cf === FONTE[0] ? '#ffffff' : '#04141c'; c.font = `600 ${r.bruto[0].length > 8 ? 23 : 31}px ${T5}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.bruto[0], 90, 68); c.textAlign = 'left'; };
        const linha = (c, textos, bagunca) => textos.forEach((s, k) => { if (!k) return; c.font = bagunca ? `${[500, 700, 400][(i + k) % 3]} ${30 + Math.round(sorte() * 9)}px ${T5}` : `600 34px ${T5}`; c.fillStyle = '#04293a'; c.fillText(s, x[k] + (bagunca ? (sorte() - .2) * 26 : 0), 68 + (bagunca ? (sorte() - .5) * 22 : 0), (k < n - 1 ? x[k + 1] : 1232) - x[k] - 12); });
        f.frente.redesenhar(c => { base(c); linha(c, r.bruto, true); }); f.tras.redesenhar(c => { base(c); linha(c, [r.bruto[0], ...r.limpo], false); });
      });
      const it = d.resultado.itens, m = Math.max(...it.map(i => i[1])); this.valores = it.map(([, v, parte]) => parte ?? v / m);
      this.titulo.redesenhar((c, w, h) => { c.fillStyle = '#04293a'; c.font = `700 74px ${T7}`; c.fillText(d.resultado.nome, 90, 158); it.forEach(([nome, v], i) => { const y = 296 + i * 172 + (4 - it.length) * 60; c.font = `500 46px ${T5}`; c.fillStyle = '#3d5b69'; c.textAlign = 'left'; c.fillText(nome, 92, y); c.font = `700 50px ${T7}`; c.fillStyle = '#04293a'; c.textAlign = 'right'; c.fillText(String(d.resultado.formato(v)), w - 92, y); c.textAlign = 'left'; c.fillStyle = '#e4eef3'; c.beginPath(); c.roundRect(90, y + 24, w - 180, 58, 29); c.fill(); }); });
    },
    montar(mesma) {
      this.escrever(); const e = this.etapa; if (!mesma) { for (const f of this.fichas) { f.s = 0; f.vermelho = e === 2 ? 1 : 0; } this.s = 0; this.novo = true; }
      this.vista = { ...this.vista, ...[{ alvo: [0, 3.4, 0], caixa: [12, 8.2], giro: -.3 }, { alvo: [0, 3.5, 0], caixa: [9, 7.6], giro: -.34 }, { alvo: [.5, 3.5, 0], caixa: [10.4, 7.8], giro: -.34 }, { alvo: [0, 3.2, 0], caixa: [10, 7.2], giro: -.34 }][e] };
    },
    /* confere: a leitura que desce pelas fichas, linha por linha */
    quadro(t, dt) {
      const e = this.etapa, k = 1 - Math.exp(-dt * 6.5), d = this.desde, confere = i => passa(t, i / 6, .13, .6); let fila = 0; const boas = this.fichas.filter(f => f.reg && !f.reg.repetida && !f.reg.conferir).length;
      this.fichas.forEach((f, i) => {
        const r = f.reg || {}, ruim = r.repetida || r.conferir, o = f.solta, linha = ruim ? -1 : fila++; let p, g, s = 1, v = 0;
        if (e === 0) { const c = [[-2.2, 6.35, -1.1], [2.3, 5.75, .3], [-1.8, 4.85, 1.1], [2.5, 4.05, -.5], [-2.5, 3.2, .4], [1.8, 2.3, 1.3], [-1.3, 1.1, 1.8]][i]; p = [c[0], c[1] + onda(t, 1, i * 1.7) * .24, c[2] + onda(t, 1, i * 2.3) * .2]; g = [(o[0] - .5) * .55 + onda(t, 1, i * 1.1) * .06, (o[1] - .5) * .9 + onda(t, 1, i * 2.1) * .09, (o[2] - .5) * .5 + onda(t, 1, i) * .06]; s = .8; }
        else if (e === 1) { const c = confere(i); p = [c * .16, 6.35 - i * .94, c * .5]; g = [Math.PI + c * .05, 0, 0]; }
        else if (e === 2) { if (ruim) { v = 1; p = [1.75 + onda(t, 1, i * 1.3) * .07, 6.35 - i * .94, 1.25]; g = [Math.PI, -.06, -.05 + .035 * onda(t, 3, i)]; } else { const c = confere(i); p = [-.35 + c * .16, 6.35 - i * .94, c * .5]; g = [Math.PI + c * .05, 0, 0]; } }
        else { if (ruim) { v = 1; p = r.conferir ? [7.5, .6, 2] : [0, 6.2, .6]; g = [Math.PI, 0, -.4]; s = 0; } else { p = [0, 4.2 - (linha - (boas - 1) / 2) * .93 - .4, .25]; g = [Math.PI, 0, 0]; s = 0; } }
        const w = this.novo && d < .1 ? 1 : k; f.p.x += (p[0] - f.p.x) * w; f.p.y += (p[1] - f.p.y) * w; f.p.z += (p[2] - f.p.z) * w; f.r.x += (g[0] - f.r.x) * w; f.r.y += (g[1] - f.r.y) * w; f.r.z += (g[2] - f.r.z) * w; const nasce = this.novo ? sai((d - .1 - i * .07) / .5) : 1; f.s += (s - f.s) * (e === 3 ? k * 1.4 : k); f.vermelho += (v - f.vermelho) * k;
        f.g.position.copy(f.p); f.g.rotation.set(f.r.x, f.r.y, f.r.z); f.g.scale.setScalar(um(f.s * nasce)); f.g.visible = f.s * nasce > .01; f.m.color.setRGB(1, 1 - f.vermelho * .62, 1 - f.vermelho * .6);
      });
      if (d > 1.5) this.novo = false;
      this.s += ((e === 3 ? 1 : 0) - this.s) * (1 - Math.exp(-dt * (e === 3 ? 5 : 9))); const z = this.s; this.quadroFinal.visible = z > .01; this.quadroFinal.scale.setScalar(um(.6 + .4 * z) * (z > .01 ? 1 : 0)); this.quadroFinal.position.y = 3.2 - (1 - z) * 1.6; this.quadroFinal.rotation.x = -.06;
      for (let i = (this.valores || []).length; i < 4; i++) this.barras.por(i, 0, 0, 0, 0, 0, 0, 0, 0);   // exemplo com menos resultados
      (this.valores || []).forEach((v, i) => { const l = 7.12 * v * sai((z - .25) / .72), n = this.valores.length, y = 2.7 - (296 + i * 172 + (4 - n) * 60 + 53) / 1000 * 5.4; this.barras.por(i, -4.05 + .486 + l / 2, y, .25, l, .31, .24, .12, l > .25 ? 1 : 0); this.barras.pintar(i, this.tom.copy(i ? COR.petroleo : COR.ciano).lerp(COR.claro, .6 * z * passa(t, n > 1 ? i / (n - 1) : 0, .16, .5))); });
    }
  });

  /* ==================================================================
     Tráfego pago: 8.600 impressões até virar venda
     ================================================================== */

  const FUNIL = [8600, 397, 58, 16];
  /* impressão, clique e lead: quanto do percurso anda por segundo, quanto gira por segundo e quantas contas seguem o mesmo trilho */
  const RITMO = [[1 / (6 * CICLO), PI2 * 2 / (6 * CICLO), 6], [3 / (5 * CICLO), PI2 * 5 / (5 * CICLO), 5], [3 / (4 * CICLO), PI2 * 4 / (4 * CICLO), 4]];
  /* Perfil do funil de vidro: raio em cada altura */
  const BOCA = 6.3, PESCOCO = 1.02, raioEm = y => PESCOCO + (BOCA - PESCOCO) * Math.pow(entre((y - 4.35) / 3.1, 0, 1), 1.75);
  cena('trafego', {
    tema: 'escuro', luz: { ...LUZ.escuro, alcance: 9.5, halo: [0, .05, .075], haloPos: [.62, .36, 4, 0], reflexo: .5 },
    vista: { giro: .3, queda: .34, alvo: [0, 4.3, 0], caixa: [14.3, 10.6], balanco: .3 },
    fazer() {
      const [i0, c, l, v] = FUNIL, s = semente(404), n = i0 - v, A = new Float32Array(n * 4), B = new Float32Array(n * 2); let j = 0;
      /* cada conta: posição no percurso, ângulo, folga e tipo (0 impressão, 1 clique, 2 lead); tamanho e tom */
      const conta = (tipo, q, f, tam, tom) => { const [anda, gira, irmas] = RITMO[tipo], fam = Math.ceil(q / irmas); for (let i = 0; i < fam; i++) { const x = (i + .5) / fam / irmas, a = s() * PI2, z = (s() + s() + s()) / 3, g = tam * (.85 + s() * .3), c = tom + (s() - .5) * .2; for (let m = 0; m < irmas && i * irmas + m < q; m++, j++) { A.set([(x + m * CICLO * anda) % 1, a + m * CICLO * gira, z, tipo], j * 4); B.set([g, c], j * 2); } } };
      conta(0, i0 - c, 0, .118, .8); conta(1, c - l, 0, .158, 1); conta(2, l - v, 0, .185, 1);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aA', new T.BufferAttribute(A, 4)); g.setAttribute('aB', new T.BufferAttribute(B, 2));
      this.tempo = { value: 0 }; this.entra = { value: 0 };
      /* Todo o movimento é calculado na placa de vídeo: as contas dão voltas no vidro e descem pelo pescoço */
      this.contas = new T.Points(g, new T.ShaderMaterial({
        uniforms: { uT: this.tempo, uE: this.entra, altura: E.uAltura, uSol: { value: new T.Vector3(-.5, .8, .6).normalize() } }, alphaToCoverage: true,
        vertexShader: `attribute vec4 aA; attribute vec2 aB; uniform float uT,uE,altura; varying vec3 vCor; varying float vPx;
          void main(){
            float tipo=aA.w, v=tipo<.5?${RITMO[0][0].toFixed(6)}:tipo<1.5?${RITMO[1][0].toFixed(6)}:${RITMO[2][0].toFixed(6)}, q=fract(aA.x+uT*v), r, y, giro;
            if(tipo<.5){ float k=pow(1.-q,1.15); y=4.4+3.0*k; float R=${PESCOCO.toFixed(2)}+${(BOCA - PESCOCO).toFixed(2)}*pow(clamp((y-4.35)/3.1,0.,1.),1.75); r=R*mix(.93,.45,pow(aA.z,1.6))-.12; y+=.12+aA.z*.55*(1.-k*.4); giro=q*9.+uT*${RITMO[0][1].toFixed(6)}; }
            else if(tipo<1.5){ y=4.25-1.9*q; r=mix(.78,.35,q)*sqrt(aA.z*1.4); giro=q*7.+uT*${RITMO[1][1].toFixed(6)}; }
            else { y=2.2-1.35*q; r=.3*sqrt(aA.z*1.3); giro=q*5.+uT*${RITMO[2][1].toFixed(6)}; }
            float a=aA.y+giro, e=min(1.,min(q/.04,(1.-q)/.035))*smoothstep(0.,.25,uE*1.3-aA.x*.3-(tipo*.2));
            vec4 p=modelViewMatrix*vec4(sin(a)*r,y,cos(a)*r,1.); gl_Position=projectionMatrix*p;
            vPx=max(1.2,aB.x*e*projectionMatrix[1][1]*altura/gl_Position.w); gl_PointSize=vPx; if(e<=0.) gl_Position=vec4(2.,2.,2.,1.);
            vCor=tipo<.5?vec3(.72,.84,.9)*aB.y:tipo<1.5?vec3(0.,.43,.86)*aB.y*1.1:vec3(.86,.93,.97)*aB.y; }`,
        fragmentShader: `varying vec3 vCor; varying float vPx; uniform vec3 uSol;
          void main(){ vec2 d=gl_PointCoord*2.-1.; d.y=-d.y; float r=dot(d,d); if(r>1.) discard; vec3 n=vec3(d,sqrt(1.-r)); float k=max(0.,dot(n,uSol)), b=pow(max(0.,dot(reflect(-uSol,n),vec3(0.,0.,1.))),26.), f=pow(1.-n.z,3.);
            vec3 c=vCor*(.3+.18*n.y+1.0*k)+vec3(1.)*b*.55+vec3(.25,.6,.8)*f*.45; gl_FragColor=vec4(c,1.-smoothstep(1.-2.2/vPx,1.,sqrt(r)));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      })); this.contas.frustumCulled = false; this.grupo.add(this.contas);
      /* funil de vidro, aro e pés de metal */
      const fora = [[.36, 1.0], [.4, 1.25], [.46, 2.1], [.6, 2.45], [.92, 2.75]]; for (let i = 0; i <= 5; i++) fora.push([.92 + (PESCOCO + .1 - .92) * i / 5, 2.75 + 1.5 * i / 5]); for (let i = 1; i <= 34; i++) { const y = 4.3 + 3.2 * i / 34; fora.push([raioEm(y) + .1, y]); }
      const casca = torno(fora, 120, 1.2); for (const [m, o] of [[vidro('#d9f3ff', { side: T.BackSide, meio: .03, borda: .34 }), 1], [vidro('#e8f8ff', { meio: .035, borda: .5 }), 6]]) { const v = peca(casca, m, this.grupo, false); v.renderOrder = o; }
      const aco = metal('#dbe6ec', { roughness: .18 }); const aro = new T.TorusGeometry(raioEm(7.5) + .1, .07, 14, 140); peca(juntar([[aro, pos(0, 7.5, 0, Math.PI / 2)], [new T.TorusGeometry(1.24, .07, 14, 72), pos(0, 4.28, 0, Math.PI / 2)], ...[0, 1, 2].map(i => { const a = i / 3 * PI2 + 1.35; return [tubo([[Math.sin(a) * 1.24, 4.28, Math.cos(a) * 1.24], [Math.sin(a) * 1.9, 3.2, Math.cos(a) * 1.9], [Math.sin(a) * 2.5, 1.5, Math.cos(a) * 2.5], [Math.sin(a) * 2.95, .07, Math.cos(a) * 2.95]], .065, { passos: 40, lados: 12 })]; })]), aco, this.grupo);
      /* a bandeja com as 16 vendas */
      peca(torno([[0, .02], [1.5, .02], ...arco(1.5, .1, .08, -Math.PI / 2, 0, 4), [1.62, .34], ...arco(1.585, .34, .035, 0, Math.PI, 5), [1.48, .14], [0, .12]], 80), laca(COR.petroleo, { roughness: .35 }), this.grupo);
      const lug = [[0, 0]]; for (let i = 0; i < 6; i++) lug.push([Math.sin(i / 6 * PI2) * .5, Math.cos(i / 6 * PI2) * .5]); for (let i = 0; i < 9; i++) lug.push([Math.sin(i / 9 * PI2 + .2) * 1.02, Math.cos(i / 9 * PI2 + .2) * 1.02]);
      this.ouro = new T.InstancedMesh(bola(.235, 32), metal('#ffcf6b', { roughness: .2, emissive: cor('#ff9a1c'), emissiveIntensity: .16 }), v); this.ouro.castShadow = this.ouro.receiveShadow = true; this.ouro.frustumCulled = false; this.grupo.add(this.ouro); this.lug = lug;
      this.rotulos = null;
    },
    montar() { this.entra.value = 0; const [i0, c, l, v] = FUNIL; this.rotulos = [{ p: [0, 9.75, 0], texto: `${num(i0)} impressões` }, { p: [0, 3.6, 0], lado: 2.75, texto: `${c} cliques` }, { p: [0, 1.95, 0], lado: 3.2, texto: `${l} leads` }, { p: [0, .3, 0], lado: 3.85, texto: `${v} vendas`, forte: true }]; },
    quadro(t, dt) {
      const d = this.desde, M = this.M || (this.M = new T.Matrix4()); this.impulso = (this.impulso || 0) * Math.exp(-dt * 1.2); this.tempo.value += dt * (1 + this.impulso); this.entra.value = entre((d - .2) / 1.3, 0, 1);
      this.lug.forEach(([x, z], i) => { const a = (d - 1 - i * .06) / .5, k = entre(a, 0, 1), y = .355 + (k < 1 ? 2.2 * Math.pow(1 - k, 2) : Math.abs(Math.sin((a - 1) * 8)) * .12 * Math.exp(-(a - 1) * 5)); M.makeScale(um(a > 0 ? 1 : 0), um(a > 0 ? 1 : 0), um(a > 0 ? 1 : 0)).setPosition(x, y, z); this.ouro.setMatrixAt(i, M); }); this.ouro.instanceMatrix.needsUpdate = true;
      this.grupo.scale.setScalar(um(sai(d / .55)));
    },
    tocar() { this.impulso = (this.impulso || 0) + 14; return true; }
  });

  /* ==================================================================
     Como trabalhamos: a peça que falta no quebra-cabeça
     ================================================================== */

  /* Uma borda de a até b com encaixe: pino = 1 sai, -1 entra, 0 reta. Vizinhas usam a mesma curva, por isso casam */
  function borda(a, b, pino) {
    const dx = b[0] - a[0], dy = b[1] - a[1], ponto = (u, v) => [a[0] + dx * u + dy * v * pino, a[1] + dy * u - dx * v * pino], s = [a.slice()];
    if (!pino) return s;
    const r = .135, c = .16, g = 50 * Math.PI / 180, n = [.5 - r * Math.cos(g), c - r * Math.sin(g)], ctrl = .5 - r * Math.cos(g) + n[1] * Math.sin(g) / Math.cos(g), meia = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, o = 1 - t; meia.push([o * o * .37 + 2 * o * t * ctrl + t * t * n[0], t * t * n[1]]); }
    for (let i = 1; i <= 34; i++) { const q = Math.PI + g - (Math.PI + 2 * g) * i / 34; meia.push([.5 + Math.cos(q) * r, c + Math.sin(q) * r]); }
    for (let i = 1; i <= 8; i++) { const t = 1 - i / 8, o = 1 - t; meia.push([1 - (o * o * .37 + 2 * o * t * ctrl + t * t * n[0]), t * t * n[1]]); }
    for (const [u, v] of meia) s.push(ponto(u, v)); return s;
  }
  const LADO = 2.55;
  /* pinos: baixo, direita, alto, esquerda */
  const pecaDe = pinos => { const S = LADO, q = [[0, 0], [S, 0], [S, S], [0, S]]; return q.flatMap((a, i) => borda(a, q[(i + 1) % 4], pinos[i])); };

  cena('encaixe', {
    etapa: 0, tema: 'ciano', luz: { ...LUZ.ciano, alcance: 9.2 },
    vista: { giro: -.34, queda: .13, alvo: [1.55, 2.65, 0], caixa: [11.8, 6.9], balanco: .24 },
    fazer() {
      const G = this.grupo, S = LADO, op = { prof: .95, chanfro: .075, canto: .13, passos: 5 }, branco = laca('#ffffff', { roughness: .36 }); this.u = { corte: { value: 0 }, luz: { value: 0 }, forca: { value: 0 } }; const u = this.u;
      /* três peças que a empresa já tem */
      this.casa = grupo(G); this.trio = [[[0, 1, -1, 0], 0, 0], [[0, 0, -1, -1], 1, 0], [[1, -1, 0, 0], 0, 1]].map(([pinos, c, l]) => { const o = peca(solido([pecaDe(pinos)], op), branco, this.casa); o.userData.p = [(c - 1) * S, l * S + .02, 0]; return o; });
      /* a que falta: cresce de baixo para cima */
      const forma = pecaDe([1, 0, 0, 1]), g = solido([forma], op), m = laca(COR.petroleo, { roughness: .34, side: T.DoubleSide }); this.nova = grupo(G);
      const corta = (s, v) => { s.uniforms.uCorte = u.corte; s.vertexShader = 'varying float vAlt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAlt = position.y;'); s.fragmentShader = 'varying float vAlt; uniform float uCorte;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if ( vAlt > uCorte ) discard;'); if (v) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3( 1. ) * smoothstep( uCorte - .12, uCorte, vAlt ) * step( uCorte, 2.6 ); if ( ! gl_FrontFacing ) { diffuseColor.rgb = vec3( 0. ); totalEmissiveRadiance = vec3( .75, .95, 1. ); }'); };
      m.onBeforeCompile = s => corta(s, true); m.customProgramCacheKey = () => 'cresce'; const o = this.cheia = peca(g, m, this.nova), fundo = new T.MeshDepthMaterial(); fundo.onBeforeCompile = s => corta(s); o.customDepthMaterial = fundo;
      this.molde = peca(g, vidro('#e6f7ff', { meio: .13, borda: .7 }), this.nova, false); this.molde.renderOrder = 4; for (const x of [o, this.molde]) x.position.set(-S / 2, -S / 2, 0);
      /* um fio de luz percorre o vão, medindo o encaixe */
      const linha = forma.flatMap((a, i) => { const b = forma[(i + 1) % forma.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .12)); return Array.from({ length: n }, (_, k) => new T.Vector3(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 0)); }), fio = new T.TubeGeometry(new T.CatmullRomCurve3(linha, true, 'centripetal'), 480, .04, 10, true);
      this.fio = new T.Mesh(fio, new T.ShaderMaterial({ uniforms: { uLuz: u.luz, uForca: u.forca }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying float v; void main(){ v=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float v; uniform float uLuz,uForca; void main(){ float d=fract(uLuz-v), a=.28+.72*exp(-d*7.); gl_FragColor=vec4(1.,1.,1.,a*uForca); }' })); this.fio.layers.set(2); this.fio.renderOrder = 6; this.fio.position.set(0, S + .02, .5); this.casa.add(this.fio);
      this.ponta = pontos(1, { nucleo: 3 }); this.ponta.cor(0, COR.branco); this.casa.add(this.ponta); this.curva = fio.parameters.path; this.p = { x: 0, v: 0 }; this.lugar = new T.Vector3();
    },
    montar(mesma) { if (!mesma) { this.corteX = this.etapa > 0 ? 2.9 : -.5; this.f = this.etapa ? 0 : 1; this.k = this.etapa === 2 ? 1 : 0; this.bateu = this.etapa === 2; } else if (this.etapa !== 2) this.bateu = false; this.vista = { ...this.vista, ...(this.etapa === 2 ? { alvo: [0, 2.65, 0], caixa: [8.6, 6.9] } : { alvo: [1.55, 2.65, 0], caixa: [11.8, 6.9] }) }; },
    quadro(t, dt) {
      const e = this.etapa, d = this.desde, S = LADO, u = this.u, alvo = e ? 2.95 : -.5; this.corteX += entre(alvo - this.corteX, -dt * 7, dt * 1.9); const pronta = this.corteX >= 2.9;
      u.corte.value = pronta ? 9 : this.corteX; this.cheia.visible = this.corteX > -.45;
      /* a peça pronta vai até a frente do vão e entra */
      this.k += entre((e === 2 && pronta ? 1 : 0) - this.k, -dt * 1.6, dt * .95); const k = this.k, ida = suave(0, .68, k), entra = suave(.7, 1, k); if (k >= 1 && !this.bateu) { this.bateu = true; this.p.v = 1.6; }
      const v = onda(t) * .15 * (1 - ida), x = 4.6 + (S / 2 - 4.6) * ida, y = 2.2 + v + (S * 1.5 + .02 - 2.2) * ida, z = .5 + Math.sin(ida * Math.PI) * 1.1 + ida * .95 * 1.15 - entra * (.5 + .95 * 1.15); this.nova.position.set(x, y, z); this.nova.rotation.set(0, (1 - ida) * (-.22 + onda(t, 1, .9) * .16), (1 - ida) * (-.12 + onda(t, 1, 2) * .03));
      this.f += ((e === 0 ? 1 : e === 2 && this.bateu ? .7 : 0) - this.f) * (1 - Math.exp(-dt * 6)); u.forca.value = this.f * suave(.7, 1.2, d); u.luz.value = (t / CICLO * 2) % 1; this.molde.visible = !pronta; this.fio.visible = this.f > .02;
      this.curva.getPointAt(u.luz.value, this.lugar); this.ponta.por(0, this.lugar.x, this.lugar.y + S + .02, .56); this.ponta.tam(0, 1.15, .85 * u.forca.value);
      const b = mola(this.p, 0, 90, 9, dt); this.trio.forEach((o, i) => { const q = 1 - salta((d - i * .1) / .7, 1.1), [a, c] = o.userData.p; o.position.set(a + (i === 1 ? 4 : -4) * q, c + (i === 2 ? 3 : 0) * q, 0); o.rotation.z = q * .6; o.scale.setScalar(um(sai(d / .35))); });
      this.nova.scale.setScalar(um(salta((d - .3) / .6, 1.2))); this.grupo.scale.set(1 + b * .06, 1 - b * .06, 1 + b * .06);
    },
    tocar() { this.p.v += 1.4; return true; }
  });

  Object.assign(X, { ORDEM });
}
