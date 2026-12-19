/* EG Tech: o estúdio.
   Câmera, luzes, fundo e piso. Recebe um objeto por vez e desenha com sombra e reflexo. */

function criarEstudio(tela, opcoes) {
  'use strict';
  const T = THREE, guardar = !!(opcoes && opcoes.guardar);

  /* ---------- sombra sem grão ----------
     A biblioteca sorteia pontos para suavizar a sombra, e isso aparece como chiado.
     Aqui a suavização usa sempre os mesmos 16 pontos, com pesos que formam uma curva lisa. */
  const CH = T.ShaderChunk, a0 = 'vec2 texelSize = vec2( 1.0 ) / shadowMapSize;', a1 = ') * 0.2;';
  if (!CH.shadowmap_pars_fragment.includes('sombraLisa')) {
    let s = CH.shadowmap_pars_fragment;
    const i = s.indexOf(a0), f = s.indexOf(a1, i) + a1.length, g = s.indexOf('float getShadow( sampler2DShadow');
    s = s.slice(0, i) + 'shadow = sombraLisa( shadowMap, shadowCoord.xyz, shadowMapSize, shadowRadius );' + s.slice(f);
    s = s.slice(0, g) + `
      vec4 pesoLiso( vec4 x ) { vec4 k = max( vec4( 0. ), 1. - x * x / 13.7 ); return k * k; }
      float sombraLisa( sampler2DShadow m, vec3 p, vec2 tam, float raio ) {
        /* acompanha a inclinação da superfície, para ela não fazer sombra em si mesma */
        vec3 dx = dFdx( p ), dy = dFdy( p ); float det = dx.x * dy.y - dx.y * dy.x;
        vec2 cai = abs( det ) > 1e-13 ? clamp( vec2( dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z ) / det, -1.3, 1.3 ) : vec2( 0. );
        if ( raio < 0. ) { vec2 d = -raio / tam; float t = 0.; for ( int i = 0; i < 4; i ++ ) { vec2 q = d * vec2( i < 2 ? -1. : 1., i == 0 || i == 3 ? -1. : 1. ); t += texture( m, vec3( p.xy + q, p.z + min( 0., dot( q, cai ) ) ) ); } return t * .25; }   // raio negativo: versão curta, para máquinas lentas
        vec2 c = p.xy * tam - .5, b = floor( c ), s = c - b; const vec4 o = vec4( -3., -1., 1., 3. );
        vec4 xa = pesoLiso( o - s.x ), xb = pesoLiso( o + 1. - s.x ), ya = pesoLiso( o - s.y ), yb = pesoLiso( o + 1. - s.y );
        vec4 wx = xa + xb, wy = ya + yb, px = o + xb / max( wx, 1e-4 ), py = o + yb / max( wy, 1e-4 );
        vec2 base = ( b + .5 ) / tam, d = raio / tam; float t = 0.;
        for ( int j = 0; j < 4; j ++ ) for ( int i = 0; i < 4; i ++ ) { vec2 q = base + vec2( px[ i ], py[ j ] ) * d; t += wx[ i ] * wy[ j ] * texture( m, vec3( q, p.z + min( 0., dot( q - p.xy, cai ) ) ) ); }
        return t / ( dot( wx, vec4( 1. ) ) * dot( wy, vec4( 1. ) ) );
      }
    ` + s.slice(g);
    CH.shadowmap_pars_fragment = s;
    /* verniz que reflete menos de raspão: evita contorno cinza em volta dos objetos */
    CH.lights_physical_fragment = CH.lights_physical_fragment.replace('material.clearcoatF90 = 1.0;', 'material.clearcoatF90 = .32;');
  }

  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: guardar });
  r.toneMapping = T.NeutralToneMapping;
  r.toneMappingExposure = 1;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.shadowMap.autoUpdate = false;
  r.autoClear = false;
  r.localClippingEnabled = true;

  /* Camadas: 0 objetos, 1 piso que recebe a sombra, 2 brilhos e neve, 3 piso que aparece */
  const cena = new T.Scene(), raiz = new T.Group(), camera = new T.PerspectiveCamera(27, 1, .1, 400);
  cena.add(raiz);
  camera.layers.enable(2); camera.layers.enable(3);
  camera.matrixAutoUpdate = true;

  /* ---------- luz de estúdio ---------- */

  const chave = new T.DirectionalLight(0xffffff, 2), contra = new T.DirectionalLight(0xffffff, 1), ceu = new T.HemisphereLight(0xffffff, 0x8899aa, .4);
  chave.castShadow = true;
  chave.shadow.mapSize.set(2048, 2048); chave.shadow.bias = -.0005; chave.shadow.normalBias = .02; chave.shadow.radius = 1.25;
  for (const l of [chave, contra, ceu]) { l.layers.enableAll(); cena.add(l); if (l.target) cena.add(l.target); }

  /* Caixas de luz em volta, como num estúdio de fotografia: é o que o metal e o vidro refletem.
     Atrás e embaixo fica a mesma cor da página, para o contorno dos objetos se fundir com ela. */
  let gerador = null;
  function ambiente({ parede, teto, fundo, chao, caixas }) {
    const s = new T.Scene(), placa = (cor, f, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 1, 0); s.add(m); }, c = h => ({ value: new T.Color(h) });
    s.add(new T.Mesh(new T.SphereGeometry(40, 48, 24), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: c(teto), b: c(parede), f: c(fundo), g: c(chao) }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a,b,f,g; void main(){ vec3 d=normalize(p); vec3 c=mix(b,a,smoothstep(-.1,.9,d.y)); c=mix(c,f*1.5,smoothstep(.1,-.55,d.z)*(1.-smoothstep(.35,.8,d.y))); gl_FragColor=vec4(mix(c,g,smoothstep(.06,-.35,d.y)),1.); }' })));
    caixas.forEach(c => placa(...c));
    const t = (gerador = gerador || new T.PMREMGenerator(r)).fromScene(s, .018, .1, 100).texture;   // o mesmo gerador serve aos quatro ambientes, para compilar uma vez só
    s.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
    return t;
  }
  const prontos = {}, AMBIENTES = {
    claro: () => ambiente({ parede: '#93a5b0', teto: '#e3ebf0', fundo: '#eef4f8', chao: '#cddbe3', caixas: [['#ffffff', 5.5, 22, 16, 0, 22, 4], ['#fff6ea', 3.2, 9, 20, -22, 8, 10], ['#eaf6ff', 2.4, 7, 22, 22, 9, 6], ['#ffffff', 1.1, 20, 6, 0, 5, 26]] }),
    ciano: () => ambiente({ parede: '#cfdde4', teto: '#eef6fa', fundo: '#0aa9e8', chao: '#0a94cf', caixas: [['#ffffff', 5.5, 22, 16, 0, 22, 4], ['#fff6ea', 3.2, 9, 20, -22, 8, 10], ['#eaf6ff', 2.4, 7, 22, 22, 9, 6], ['#ffffff', 1.1, 20, 6, 0, 5, 26]] }),
    escuro: () => ambiente({ parede: '#0a1c26', teto: '#16313f', fundo: '#07303f', chao: '#051f2b', caixas: [['#ffffff', 7, 16, 10, -4, 22, 6], ['#fff1dc', 6, 5, 22, -22, 8, 8], ['#8fdcff', 6.5, 4, 24, 22, 8, 2], ['#bfeaff', 2.2, 28, 2.6, 0, 15, -24], ['#ffffff', 1.6, 18, 3, 0, 7, 26]] }),
    oficina: () => ambiente({ parede: '#0c222e', teto: '#3c6274', fundo: '#0a3344', chao: '#051f2b', caixas: [['#e8f6ff', 1.5, 34, 13, -6, 25, -20], ['#ffffff', 6, 12, 7, -10, 20, 14], ['#fff1dc', 5, 5, 22, -24, 8, 6], ['#8fdcff', 5, 4, 24, 24, 8, 2], ['#ffffff', 1.4, 18, 3, 0, 7, 26]] })
  };

  /* ---------- tela inteira, para fundo e borrões ---------- */

  const plano = new T.PlaneGeometry(2, 2), camTela = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), soTela = new T.Scene(), folha = new T.Mesh(plano); folha.frustumCulled = false; soTela.add(folha);
  const VT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const FUNDO = `uniform vec3 uFundoA,uFundoB,uHalo; uniform vec4 uHaloPos; uniform vec2 uTela; uniform float uVinheta;
    vec3 fundo(vec2 uv){ float a=uTela.x/uTela.y; vec2 d=(uv-uHaloPos.xy)*vec2(a,1.); vec3 c=mix(uFundoB,uFundoA,smoothstep(0.,1.,uv.y))+uHalo*exp(-dot(d,d)*uHaloPos.z); vec2 e=uv-.5; return c*(1.-dot(e,e)*uVinheta); }
    float granulo(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
  const comum = { uFundoA: { value: new T.Vector3() }, uFundoB: { value: new T.Vector3() }, uHalo: { value: new T.Vector3() }, uHaloPos: { value: new T.Vector4(.5, .5, 3, 0) }, uTela: { value: new T.Vector2(1, 1) }, uVinheta: { value: .1 } };
  const matFundo = new T.ShaderMaterial({ uniforms: comum, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VT, fragmentShader: FUNDO + `
    void main(){ gl_FragColor=vec4(fundo(gl_FragCoord.xy/uTela),1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(granulo(gl_FragCoord.xy)-.5)/255.; }` });
  const matBorrao = new T.ShaderMaterial({ uniforms: { t: { value: null }, passo: { value: new T.Vector2() } }, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, vertexShader: VT, fragmentShader: `
    varying vec2 vUv; uniform sampler2D t; uniform vec2 passo;
    void main(){ vec4 s=texture2D(t,vUv); float w=1.; for(int i=0;i<4;i++){ float a=float(i)*2.+1., b=a+1., p=exp(-a*a/26.), q=exp(-b*b/26.), k=p+q; vec2 d=passo*(a*p+b*q)/k; s+=(texture2D(t,vUv+d)+texture2D(t,vUv-d))*k; w+=2.*k; } gl_FragColor=s/w; }` });
  function passar(mat, alvo) { folha.material = mat; r.setRenderTarget(alvo); r.render(soTela, camTela); }
  function borrar(a, b, dx, dy) { matBorrao.uniforms.t.value = a.texture; matBorrao.uniforms.passo.value.set(dx, 0); passar(matBorrao, b); matBorrao.uniforms.t.value = b.texture; matBorrao.uniforms.passo.value.set(0, dy); passar(matBorrao, a); }
  const alvo = (w, h, tipo, profundo) => new T.WebGLRenderTarget(w, h, { type: tipo, depthBuffer: !!profundo, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, samples: 0 });

  /* ---------- piso ---------- */

  let R = 512;
  const solA = alvo(R, R, T.UnsignedByteType), solB = alvo(R, R, T.UnsignedByteType), tocaA = alvo(R / 2, R / 2, T.UnsignedByteType, true), tocaB = alvo(R / 2, R / 2, T.UnsignedByteType);
  const espA = alvo(4, 4, T.UnsignedByteType, true), espB = alvo(4, 4, T.UnsignedByteType);
  /* O reflexo sai já nas cores da tela. Assim ele usa os mesmos programas do desenho principal, e a placa compila a metade */
  espA.isXRRenderTarget = true; espA.texture.colorSpace = T.SRGBColorSpace; espA.texture.internalFormat = 'RGBA8';
  const quadrado = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const sombreado = new T.Mesh(quadrado, new T.ShadowMaterial({ color: 0x000000, opacity: 1 })); sombreado.receiveShadow = true; sombreado.layers.set(1); cena.add(sombreado);
  const camTopo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 50); camTopo.layers.set(1); camTopo.up.set(0, 0, -1);
  const camBaixo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1.6); camBaixo.layers.set(0); camBaixo.up.set(0, 0, 1);
  /* Quanto mais perto do chão, mais escuro. Peças com forma feita na placa de vídeo trazem a própria versão em userData.toca */
  const pertoDoChao = s => { s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'float perto = clamp( 1. - fragCoordZ, 0., 1. ); gl_FragColor = vec4( vec3( 0. ), perto * perto );'); };
  const matToca = () => { const m = new T.MeshDepthMaterial({ depthPacking: T.BasicDepthPacking, side: T.DoubleSide }); m.onBeforeCompile = pertoDoChao; return m; }, tocaComum = matToca(), uAltura = { value: 1 }, trocadas = [];
  function comToca(fazer) {
    raiz.traverseVisible(o => { if (!o.isMesh || !o.layers.isEnabled(0)) return; trocadas.push(o, o.material, o.visible); if (o.castShadow && !o.userData.alto) o.material = o.userData.toca || tocaComum; else o.visible = false; });
    fazer();
    for (let i = 0; i < trocadas.length; i += 3) { trocadas[i].material = trocadas[i + 1]; trocadas[i].visible = trocadas[i + 2]; }
    trocadas.length = 0;
  }
  const matPiso = new T.ShaderMaterial({
    uniforms: { ...comum, uSol: { value: solA.texture }, uToca: { value: tocaA.texture }, uEspelho: { value: null }, uEspelhoVP: { value: new T.Matrix4() }, uMapa: { value: new T.Vector3(0, 0, 9) }, uTinta: { value: new T.Vector3(.5, .6, .7) }, uForca: { value: new T.Vector3(.5, .6, .2) }, uPoca: { value: new T.Vector3() }, uPocaPos: { value: new T.Vector3(0, 0, 5) }, uOlho: { value: new T.Vector3() } },
    toneMapped: false,
    vertexShader: 'varying vec3 vMundo; void main(){ vec4 p=modelMatrix*vec4(position,1.); vMundo=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: FUNDO + `
    varying vec3 vMundo; uniform sampler2D uSol,uToca,uEspelho; uniform mat4 uEspelhoVP; uniform vec3 uMapa,uTinta,uForca,uPoca,uPocaPos,uOlho;
    void main(){
      vec3 c=fundo(gl_FragCoord.xy/uTela); vec2 q=(vMundo.xz-uMapa.xy)/(2.*uMapa.z)+.5, w=vMundo.xz-uPocaPos.xy;
      c+=uPoca*exp(-dot(w,w)/(uPocaPos.z*uPocaPos.z));
      float borda=1.-smoothstep(uMapa.z*.72,uMapa.z*.98,length(vMundo.xz-uMapa.xy));
      float s=texture2D(uSol,vec2(q.x,1.-q.y)).a*uForca.x*borda, t=texture2D(uToca,vec2(q.x,q.y)).a; t=min(1.,t*1.9)*uForca.y*borda;
      c*=mix(vec3(1.),uTinta,1.-(1.-s)*(1.-t));
      if(uForca.z>0.){ vec4 e=uEspelhoVP*vec4(vMundo,1.); vec4 m=texture2D(uEspelho,e.xy/e.w*.5+.5); vec3 v=normalize(uOlho-vMundo); float f=uForca.z*(.4+.6*pow(1.-max(v.y,0.),2.))*(1.-smoothstep(uMapa.z*.42,uMapa.z*1.02,length(vMundo.xz-uMapa.xy))); c=c*(1.-m.a*f)+sRGBTransferEOTF(vec4(m.rgb/max(m.a,.004),1.)).rgb*m.a*f; }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(granulo(gl_FragCoord.xy)-.5)/255.;
    }`
  });
  const piso = new T.Mesh(quadrado, matPiso); piso.scale.setScalar(600); piso.layers.set(3); piso.frustumCulled = false; piso.renderOrder = -5; cena.add(piso);

  /* ---------- câmera ---------- */

  const FOCO = 1 / Math.tan(27 * Math.PI / 360), espelho = new T.PerspectiveCamera(); espelho.layers.enable(2); espelho.matrixAutoUpdate = false;
  const olho = new T.Vector3(), alvoV = new T.Vector3(), VX = new T.Vector3(), VY = new T.Vector3(), VZ = new T.Vector3(), PL = new T.Vector4();
  let dist = 20, prop = 1, sx = 0, sy = 0;
  const lente = (c, dx) => { const n = Math.max(.4, dist * .1), f = dist * 8 + 80; c.projectionMatrix.set(FOCO / prop, 0, dx, 0, 0, FOCO, -sy, 0, 0, 0, (f + n) / (n - f), 2 * f * n / (n - f), 0, 0, -1, 0); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); };

  /* vista: { giro, queda, alvo, caixa: [largura, altura] }; área: { x, y, l, a } em fração da tela */
  function apontar(vista, area) {
    prop = L / A;
    dist = Math.max(vista.caixa[1] * FOCO / (2 * Math.max(area.a, .05)), vista.caixa[0] * FOCO / (prop * 2 * Math.max(area.l, .05)));
    const cq = Math.cos(vista.queda);
    alvoV.fromArray(vista.alvo); olho.set(Math.sin(vista.giro) * cq * dist, Math.sin(vista.queda) * dist, Math.cos(vista.giro) * cq * dist).add(alvoV);
    camera.position.copy(olho); camera.up.set(0, 1, 0); camera.lookAt(alvoV); camera.updateMatrixWorld();
    sx = (area.x + area.l / 2) * 2 - 1; sy = 1 - (area.y + area.a / 2) * 2;
    lente(camera, -sx); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    /* a mesma câmera, embaixo do piso, para o reflexo */
    camera.matrixWorld.extractBasis(VX, VY, VZ); VY.y *= -1; VZ.y *= -1; VX.crossVectors(VY, VZ);
    espelho.matrixWorld.makeBasis(VX, VY, VZ).setPosition(olho.x, -olho.y, olho.z); espelho.matrixWorldInverse.copy(espelho.matrixWorld).invert(); lente(espelho, sx);
    /* o piso vira o plano de corte da câmera: nada do que está embaixo dele entra no reflexo */
    const p = espelho.projectionMatrix.elements, v = espelho.matrixWorldInverse.elements, c = PL.set(v[4], v[5], v[6], -(v[4] * v[12] + v[5] * v[13] + v[6] * v[14]) - .002), k = 2 / (c.x * (Math.sign(c.x) + p[8]) / p[0] + c.y * (Math.sign(c.y) + p[9]) / p[5] - c.z + c.w * (1 + p[10]) / p[14]);
    p[2] = c.x * k; p[6] = c.y * k; p[10] = c.z * k + 1; p[14] = c.w * k;
    matPiso.uniforms.uEspelhoVP.value.multiplyMatrices(espelho.projectionMatrix, espelho.matrixWorldInverse); matPiso.uniforms.uOlho.value.copy(olho);
  }
  const raio = new T.Raycaster(), V2 = new T.Vector2(), V3 = new T.Vector3();
  function mirar(px, py) { V2.set(px * 2 - 1, 1 - py * 2); raio.setFromCamera(V2, camera); return raio; }
  /* lado: quanto andar para a direita de quem olha */
  function projetar(x, y, z, lado = 0) { V3.set(x, y, z); if (lado) V3.addScaledVector(VX.setFromMatrixColumn(camera.matrixWorld, 0), lado); V3.project(camera); return [V3.x * .5 + .5, .5 - V3.y * .5]; }

  /* ---------- luz da cena ---------- */

  const linear = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  let luzAtual = null;
  function iluminar(l) {
    luzAtual = l;
    cena.environment = prontos[l.ambiente] || (prontos[l.ambiente] = AMBIENTES[l.ambiente]()); cena.environmentIntensity = l.env;
    chave.color.set(l.corChave); chave.intensity = l.chave; chave.target.position.set(l.centro[0], 0, l.centro[1]); chave.position.set(...l.sol).normalize().multiplyScalar(40).add(chave.target.position);
    const k = chave.shadow.camera, al = l.alcance; k.left = k.bottom = -al; k.right = k.top = al; k.near = 5; k.far = 80; k.updateProjectionMatrix();
    contra.color.set(l.corContra); contra.intensity = l.contra; contra.position.set(...l.atras).multiplyScalar(20); contra.target.position.set(0, 2, 0);
    ceu.color.set(l.ceu[0]); ceu.groundColor.set(l.ceu[1]); ceu.intensity = l.ceu[2];
    for (const o of [chave, contra]) o.target.updateMatrixWorld();
    sombreado.scale.setScalar(al * 2); sombreado.position.set(l.centro[0], 0, l.centro[1]); sombreado.updateMatrixWorld();
    for (const c of [camTopo, camBaixo]) { c.left = c.bottom = -al; c.right = c.top = al; c.updateProjectionMatrix(); }
    camTopo.position.set(l.centro[0], 20, l.centro[1]); camTopo.lookAt(l.centro[0], 0, l.centro[1]); camBaixo.position.set(l.centro[0], -.01, l.centro[1]); camBaixo.lookAt(l.centro[0], 5, l.centro[1]);
    const u = matPiso.uniforms; u.uMapa.value.set(l.centro[0], l.centro[1], al); u.uForca.value.set(l.sombra, l.contato, l.reflexo);
    u.uPocaPos.value.set(l.centro[0], l.centro[1], l.pocaRaio);
  }
  /* O que muda aos poucos, de uma cena para outra */
  function colorir(f) { comum.uFundoA.value.fromArray(f.fundoA); comum.uFundoB.value.fromArray(f.fundoB); comum.uHalo.value.fromArray(f.halo); comum.uHaloPos.value.fromArray(f.haloPos); comum.uVinheta.value = f.vinheta; matPiso.uniforms.uTinta.value.fromArray(f.tinta); matPiso.uniforms.uPoca.value.fromArray(f.poca); }

  /* ---------- tamanho e qualidade ---------- */

  const NIVEIS = [{ escala: .75, mapa: 1024, piso: 256, espelho: false }, { escala: 1, mapa: 1024, piso: 256, espelho: false }, { escala: 1.35, mapa: 2048, piso: 512, espelho: true }, { escala: 2, mapa: 2048, piso: 512, espelho: true }, { escala: 3, mapa: 4096, piso: 512, espelho: true }];
  let L = 1, A = 1, nivel = 2;
  function medir() {
    const q = NIVEIS[nivel], d = window.devicePixelRatio || 1, w = tela.clientWidth || 1, h = tela.clientHeight || 1;
    /* em tela comum, o nível alto desenha maior que a tela e reduz: bordas ainda mais lisas */
    const razao = Math.min(q.escala, nivel >= 3 ? Math.max(d, 1.5) : d, Math.sqrt(5.4e6 / (w * h)));
    const lw = Math.max(2, Math.round(w * razao)), la = Math.max(2, Math.round(h * razao));
    if (lw === L && la === A) return;
    L = lw; A = la; r.setPixelRatio(1); r.setSize(L, A, false); comum.uTela.value.set(L, A);
    const e = Math.min(.5, 720 / A); espA.setSize(Math.max(2, Math.round(L * e)), Math.max(2, Math.round(A * e))); espB.setSize(espA.width, espA.height);
  }
  function soltarSombra() { if (chave.shadow.map) { chave.shadow.map.dispose(); chave.shadow.map = null; } }
  function ajustarNivel(n) {
    if (n === nivel) return; nivel = n; const m = NIVEIS[n].mapa; chave.shadow.radius = n > 1 ? 1.25 : -1.1;
    if (chave.shadow.mapSize.x !== m) { chave.shadow.mapSize.set(m, m); soltarSombra(); }
    if (R !== NIVEIS[n].piso) { R = NIVEIS[n].piso; for (const a of [solA, solB]) a.setSize(R, R); for (const a of [tocaA, tocaB]) a.setSize(R / 2, R / 2); }
    L = 0; medir();
  }

  /* ---------- um quadro ---------- */

  let vez = 0;
  const limpo = new T.Color(0, 0, 0), escondidas = [];
  const pintar = sombra => { r.setRenderTarget(null); r.clear(); folha.material = matFundo; r.render(soTela, camTela); uAltura.value = A / 2; piso.visible = true; r.shadowMap.needsUpdate = sombra; r.render(cena, camera); piso.visible = false; };
  /* O contato, o reflexo e a sombra no piso usam a sombra do quadro anterior; o desenho principal atualiza.
     Quando a imagem vai ficar parada (sempre), o principal roda antes e depois, e tudo sai no mesmo instante.
     Com imovel, só a câmera mudou: as sombras do quadro anterior continuam valendo. */
  function desenhar(sempre, imovel) {
    if (r.getContext().isContextLost()) return;
    r.setClearColor(limpo, 0); sombreado.visible = piso.visible = false; r.shadowMap.needsUpdate = false;
    if (sempre || !chave.shadow.map) pintar(true);
    /* contato com o piso: visto de baixo, borrado */
    if (sempre || (vez % 2 === 0 && !imovel)) { r.setRenderTarget(tocaA); r.clear(); comToca(() => r.render(cena, camBaixo)); borrar(tocaA, tocaB, 1.9 / 256, 1.9 / 256); borrar(tocaA, tocaB, .8 / 256, .8 / 256); }
    if (!imovel) sombrearPiso();
    const u = matPiso.uniforms, forca = u.uForca.value.z, temEspelho = NIVEIS[nivel].espelho && forca > .01;
    if (temEspelho) {
      raiz.traverseVisible(o => { if (o.userData.semReflexo) escondidas.push(o); }); for (const o of escondidas) o.visible = false;
      uAltura.value = espA.height / 2; r.setRenderTarget(espA); r.clear(); r.render(cena, espelho); borrar(espA, espB, 1.15 / espA.width, 1.15 / espA.height); for (const o of escondidas) o.visible = true; escondidas.length = 0;
      u.uEspelho.value = espA.texture;
    } else u.uForca.value.z = 0;
    pintar(!imovel);
    u.uForca.value.z = forca; if (!imovel) vez++;
  }
  function sombrearPiso() { sombreado.visible = true; r.setRenderTarget(solA); r.clear(); r.render(cena, camTopo); sombreado.visible = false; borrar(solA, solB, 1.1 / R, 1.1 / R); }

  /* Compila os materiais de uma cena sem travar a página. Devolve uma promessa, cumprida quando dá para desenhar */
  const paralelo = r.extensions.has('KHR_parallel_shader_compile'), prazo = ms => new Promise(ok => setTimeout(ok, ms)), feitas = new WeakSet();
  r.compile(raiz, camera, cena);   // conta as luzes antes do primeiro desenho; sem isso, a sombra seria compilada duas vezes
  function compilar(grupo) { let tem = 0; grupo.traverse(o => { if (o.material) tem++; }); if (!paralelo || !tem || feitas.has(grupo)) return null; feitas.add(grupo); r.setRenderTarget(null); return Promise.race([r.compileAsync(grupo, camera, cena).catch(() => {}), prazo(4000)]); }
  function aquecerLuz() { for (const a in AMBIENTES) if (!prontos[a]) { prontos[a] = AMBIENTES[a](); return true; } if (gerador) { gerador.dispose(); gerador = null; } return false; }

  /* Quanto tempo um quadro leva de verdade, do processador à placa. Ler um ponto da tela obriga a placa a terminar */
  function custo() { const gl = r.getContext(), p = new Uint8Array(4), ler = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); ler(); const a = performance.now(); desenhar(false); ler(); return (performance.now() - a) / 1000; }

  /* A placa de vídeo reiniciou: o que estava guardado nela se perdeu e é refeito. O resto a biblioteca envia de novo */
  function renascer() { gerador = null; for (const a in prontos) delete prontos[a]; chave.shadow.map = null; L = 0; medir(); if (luzAtual) iluminar(luzAtual); r.compile(raiz, camera, cena); }

  return { T, r, cena, raiz, chave, contra, compilar, custo, renascer, aquecerLuz, camera, raio, linear, NIVEIS, matToca, uAltura, apontar, mirar, projetar, iluminar, colorir, medir, ajustarNivel, desenhar, get nivel() { return nivel; }, get dist() { return dist; }, olho };
}
