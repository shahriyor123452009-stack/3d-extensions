/* Kimyo Laboratoriyasi — "Ajoyib namoyishlar" extension
 * 1) Fil tish pastasi (Elephant Toothpaste)  2) Quruq muz tuman favvorasi
 * 3) Yod soati (Iodine Clock)  4) Luminol nuri  5) Tebranuvchi reaksiya (Briggs–Rauscher)
 * Oʻrnatish: Extension oynasi → .js fayl → Oʻrnatish.  Keyin ➕ → "🎆 Namoyish" boʻlimi. */
(function () {
  const T = lab.THREE, now = () => performance.now();
  const addTo = lab.addTo || lab.add;
  const paused = () => { try { return run === false } catch (e) { return false } };
  const fresh = (v, k) => paused() || now() - (v[k] || 0) < 300;
  const hex = c => '#' + c.getHexString();
  const say = (v, m) => { if (!v.log.includes(m)) { v.log.push(m); lab.toast(m) } };

  // ---------- ko‘pik (fil tish pastasi, sovunli pufaklar) ----------
  const DY = { dye_r: '#ff3040', dye_b: '#2f6bff', dye_g: '#30d36e' };
  function foamCol(v) {
    const c = v.c; let r = 0, g = 0, b = 0, w = 0;
    for (const k in DY) if (c[k] > 0) { const C = new T.Color(DY[k]); r += C.r * c[k]; g += C.g * c[k]; b += C.b * c[k]; w += c[k] }
    const col = new T.Color(1, 1, 1);
    if (w > 0) { col.setRGB(r / w, g / w, b / w); col.lerp(new T.Color(1, 1, 1), Math.max(.2, .7 - w * .12)) }
    else if (c.quruqmuz > 0) col.set('#eaf6ff');
    return col;
  }
  function fm(v) {
    if (v._fm) return v._fm;
    const mat = new T.MeshPhongMaterial({ color: 0xffffff, shininess: 30, transparent: true, opacity: .96 });
    const g = new T.Group(), lo = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 24), mat), up = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 24), mat),
      cap = new T.Mesh(new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat), bub = [];
    for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), mat); m.userData = { a: Math.random() * 6.28, k: .3 + Math.random() * .6, s: .12 + Math.random() * .14, ph: Math.random() * 6 }; bub.push(m); g.add(m) }
    g.add(lo, up, cap); v.g.add(g);
    return v._fm = { g, lo, up, cap, bub, mat };
  }
  const fTop = v => v.h * (.3 + 1.9 * (v.fo || 0));
  function foamUpd(v, t) {
    const f = v.fo || 0; if (!v._fm && f < .015) return;
    const m = fm(v), vis = f > .015; m.g.visible = vis; m.g.children.forEach(c => c.visible = vis); if (!vis) return;
    const rb = Math.max(.1, v.rb * .93), ru = Math.max(.1, v.rt * .93) * (1 + .04 * f * Math.sin(t * 9)), top = fTop(v),
      hl = Math.min(top, v.h * .5), h1 = Math.max(.01, hl - .08), h2 = Math.max(.01, top - hl);
    m.lo.scale.set(rb, h1, rb); m.lo.position.y = .08 + h1 / 2;
    m.up.scale.set(ru, h2, ru); m.up.position.y = hl + h2 / 2;
    m.cap.scale.set(ru, ru * (.5 + .5 * f), ru); m.cap.position.y = top;
    m.bub.forEach(b => { const u = b.userData, a = u.a + t * .4 * u.k, k = u.k;
      b.position.set(Math.cos(a) * ru * k, top + ru * .55 * Math.sqrt(Math.max(0, 1 - k * k)) * (.6 + .4 * Math.sin(t * 3 + u.ph)), Math.sin(a) * ru * k);
      const s = u.s * (.5 + f) * (ru > .5 ? 1 : .7); b.scale.set(s, s, s) });
    m.mat.color.copy(foamCol(v));
  }

  // ---------- tuman ----------
  function fog(v, dt, k) {
    k = k == null ? 1 : k; const fy = .1 - v.g.position.y;
    for (let i = lab.cnt(80 * k, dt); i--;) lab.emit(v, { color: '#e6f0f7', vy: .6, spread: 1.5, g: .9, life: 1.9, y: v.h + .05, r: v.rt * .9 });
    for (let i = lab.cnt(60 * k, dt); i--;) lab.emit(v, { color: '#dce9f2', vy: .05, spread: .9, g: 0, life: 2.6, y: fy, r: 2.3 });
  }

  // ---------- Briggs–Rauscher rangi ----------
  const C0 = new T.Color('#f2efe3'), C1 = new T.Color('#e9a82a'), C2 = new T.Color('#14195c'), tmp = new T.Color();
  function brCol(v) {
    if (v.brEnd) return '#1d1f5e';
    const p = (v.brP || 0) % 1;
    if (p < .5) tmp.copy(C0).lerp(C1, Math.pow(p / .5, 1.6));
    else if (p < .6) tmp.copy(C1).lerp(C2, (p - .5) / .1);
    else if (p < .78) tmp.copy(C2);
    else tmp.copy(C2).lerp(C0, (p - .78) / .22);
    return hex(tmp);
  }

  // ---------- qorongʻilashtirish (luminol) ----------
  let lights = [], glowL = null, dk = 0, wasDim = false;
  function initL() {
    lights = lab.scene.children.filter(o => o.isLight);
    lights.forEach(l => { if (l.userData.kl0 == null) l.userData.kl0 = l.intensity });
    glowL = new T.PointLight(0x3da5ff, 0, 9); lab.scene.add(glowL);
  }

  // ---------- yumaloq, yumshoq, yarim shaffof zarrachalar ----------
  let pts = null, pm = null;
  function initP() {
    pts = lab.scene.children.find(o => o.isPoints); if (!pts) return;
    if (!pts.userData.klOrig) pts.userData.klOrig = pts.material;
    const g = pts.geometry, n = g.attributes.position.count;
    if (!g.attributes.aSize) {
      const s = new Float32Array(n), a = new Float32Array(n);
      for (let i = 0; i < n; i++) { s[i] = .2 + Math.random() * .26; a[i] = .4 + Math.random() * .4 }
      g.setAttribute('aSize', new T.BufferAttribute(s, 1)); g.setAttribute('aAlpha', new T.BufferAttribute(a, 1));
    }
    pm = new T.ShaderMaterial({
      uniforms: { uScale: { value: 600 } }, vertexColors: true, transparent: true, depthWrite: false,
      vertexShader: 'attribute float aSize;attribute float aAlpha;uniform float uScale;varying vec3 vC;varying float vA;varying float vD;' +
        'void main(){vC=color;vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_PointSize=max(2.,aSize*uScale/-mv.z);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying vec3 vC;varying float vA;varying float vD;' +
        'void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;if(d>1.)discard;' +
        'float soft=smoothstep(1.,.3,d);float fade=clamp(1.-(vD-9.)/40.,.3,1.);' +
        'vec3 c=vC*(.82+.3*(1.-d));gl_FragColor=vec4(c,soft*vA*fade);}'
    });
    pts.material = pm;
  }
  function pScale() {
    if (!pm) return; const r = lab.renderer.domElement.height, f = lab.camera.fov;
    pm.uniforms.uScale.value = r / (2 * Math.tan(f * Math.PI / 360));
  }

  // ---------- yangi 3D asboblar (plita kabi: stolga qoʻyiladi, suriladi, idish ustiga qoʻyiladi) ----------
  const nz2 = v => v ? v.T.toFixed(0) + '°' : '—';
  const mph = (c, o) => new T.MeshPhongMaterial(Object.assign({ color: c }, o || {}));
  const mbs = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  const P3 = (x, y, z) => new T.Vector3(x, y, z);
  function rod(a, b, r, m) {
    const d = b.clone().sub(a), L = d.length(), s = new T.Mesh(new T.CylinderGeometry(r, r, L, 8), m);
    s.position.copy(a).add(b).multiplyScalar(.5); s.quaternion.setFromUnitVectors(P3(0, 1, 0), d.normalize()); return s;
  }
  // boshqaruv paneli: pastdagi old tasma (ekran + tugma)
  function strip(e) {
    const g = e.g, body = g.children[0], st = g.children[1];
    const dp = g.children.find(c => c.geometry && c.geometry.type === 'PlaneGeometry'), kn = g.children.find(c => c.userData && c.userData.kn);
    body.geometry.dispose(); body.geometry = new T.BoxGeometry(2.2, .6, .34); body.position.set(0, .3, .62);
    st.geometry.dispose(); st.geometry = new T.BoxGeometry(2.22, .05, .36); st.position.set(0, .04, .62);
    if (dp) dp.position.set(dp.position.x, .3, .795);
    if (kn) kn.position.set(.7, .3, .795);
  }

  // 🔥 Gaz gorelka: shtativ-uchoyoq, setka, Bunzen gorelkasi va alanga
  function dBurner(e) {
    const g = e.g, steel = mph(0x8d96a0, { shininess: 70 }); strip(e);
    const tp = e.top; tp.geometry.dispose(); tp.geometry = new T.CylinderGeometry(1.02, 1.02, .03, 40);
    tp.material.transparent = true; tp.material.opacity = .5; tp.material.color.set(0xc4ccd4);
    const ring = new T.Mesh(new T.TorusGeometry(1.02, .04, 8, 40), steel); ring.rotation.x = Math.PI / 2; ring.position.y = .72; g.add(ring);
    [0, 120, 240].forEach(a => { const r = a * Math.PI / 180; g.add(rod(P3(Math.cos(r) * 1.02, .72, Math.sin(r) * 1.02), P3(Math.cos(r) * 1.32, 0, Math.sin(r) * 1.32), .035, steel)) });
    const base = new T.Mesh(new T.CylinderGeometry(.45, .5, .06, 28), mph(0x2e3138)); base.position.y = .03;
    const tube = new T.Mesh(new T.CylinderGeometry(.09, .1, .42, 16), mph(0xb9bfc7, { shininess: 80 })); tube.position.y = .27;
    const col = new T.Mesh(new T.CylinderGeometry(.13, .13, .08, 16), mph(0x555a66)); col.position.y = .24;
    const hose = new T.Mesh(new T.CylinderGeometry(.035, .035, .45, 8), mph(0x2d6a4f)); hose.rotation.z = Math.PI / 2; hose.position.set(-.28, .1, 0);
    const g1 = new T.ConeGeometry(.17, .22, 14); g1.translate(0, .11, 0);
    const g2 = new T.ConeGeometry(.09, .14, 12); g2.translate(0, .07, 0);
    const f = new T.Mesh(g1, mbs(0xff8a2b, { transparent: true, opacity: .8, depthWrite: false })); f.position.y = .48;
    const i = new T.Mesh(g2, mbs(0x4aa8ff, { transparent: true, opacity: .9, depthWrite: false })); i.position.y = .48;
    f.visible = i.visible = false; g.add(base, tube, col, hose, f, i); e.fl = { f, i };
  }

  // 🌊 Ultratovush vannasi: po‘lat korpus, suvli havzacha, halqa toʻlqinlar
  function dUltra(e) {
    const g = e.g, steel = mph(0xaab3bd, { shininess: 80 }), tp = e.top;
    tp.material.transparent = true; tp.material.opacity = .78; tp.material.color.set(0x6cc4ff);
    const rim = new T.Mesh(new T.TorusGeometry(.96, .05, 8, 48), steel); rim.rotation.x = Math.PI / 2; rim.position.y = .745; g.add(rim);
    [-1, 1].forEach(k => { const h = new T.Mesh(new T.CylinderGeometry(.05, .05, .5, 8), steel); h.rotation.x = Math.PI / 2; h.position.set(k * 1.14, .38, -.25); g.add(h) });
    for (let k = 0; k < 4; k++) { const v = new T.Mesh(new T.BoxGeometry(.5, .03, .02), mph(0x20242c)); v.position.set(-.45 + (k % 2) * .9, .2 + Math.floor(k / 2) * .12, -.66); g.add(v) }
    e.rp = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(.9, 1, 48), mbs(0xffffff, { transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .75; m.visible = false; g.add(m); return m });
  }

  // 🧊 Muz vannasi: devorli idish, ichida suv va muz boʻlaklari
  function dIce(e) {
    const g = e.g, wall = mph(0xeaf6ff, { transparent: true, opacity: .9 });
    e.top.geometry.dispose(); e.top.geometry = new T.BoxGeometry(2.0, .04, 1.1);
    e.top.material.transparent = true; e.top.material.opacity = .8; e.top.material.color.set(0x8fd6ff);
    [[2.2, .1, .07, 0, .75, .62], [2.2, .1, .07, 0, .75, -.62], [.07, .1, 1.3, 1.07, .75, 0], [.07, .1, 1.3, -1.07, .75, 0]].forEach(w => { const m = new T.Mesh(new T.BoxGeometry(w[0], w[1], w[2]), wall); m.position.set(w[3], w[4], w[5]); g.add(m) });
    e.cb = [];
    for (let i = 0; i < 12; i++) {
      const c = new T.Mesh(new T.BoxGeometry(.24 + Math.random() * .08, .2, .24 + Math.random() * .08), mph(0xd8f2ff, { transparent: true, opacity: .62, shininess: 100 }));
      c.position.set(-.9 + (i % 6) * .36 + Math.random() * .1, .78, (i < 6 ? -.38 : .38) + Math.random() * .1); c.rotation.y = Math.random() * 3; c.visible = false; g.add(c); e.cb.push(c);
    }
  }

  // 💚 Lazer: shtativdagi lazer, nur izi va qabul plastinkasi (Tindal effekti)
  function dLaser(e) {
    const g = e.g, dark = mph(0x2b2f38, { shininess: 60 }), steel = mph(0x9aa4ad); strip(e);
    e.top.geometry.dispose(); e.top.geometry = new T.CylinderGeometry(.8, .8, .05, 32); e.top.material.color.set(0x20242c);
    const bs = new T.Mesh(new T.CylinderGeometry(.2, .22, .05, 20), dark); bs.position.set(-.95, .025, 0);
    const rd = new T.Mesh(new T.CylinderGeometry(.03, .03, 1.7, 8), steel); rd.position.set(-.95, .85, 0);
    g.add(bs, rd);
    const ar = new T.Group(), rot = m => { m.rotation.z = Math.PI / 2; return m };
    const mod = rot(new T.Mesh(new T.CylinderGeometry(.09, .09, .5, 16), dark)); mod.position.x = -.78;
    const lens = rot(new T.Mesh(new T.CylinderGeometry(.06, .06, .02, 16), mbs(0x39ff6a))); lens.position.x = -.52;
    const plate = new T.Mesh(new T.BoxGeometry(.04, .5, .5), dark); plate.position.x = 1.2;
    const core = rot(new T.Mesh(new T.CylinderGeometry(.012, .012, 1.7, 8), mbs(0x9dffb5, { transparent: true, opacity: .95, depthWrite: false })));
    const halo = rot(new T.Mesh(new T.CylinderGeometry(.04, .04, 1.7, 10), mbs(0x39ff6a, { transparent: true, opacity: .25, blending: T.AdditiveBlending, depthWrite: false })));
    core.position.x = halo.position.x = .33;
    const inner = rot(new T.Mesh(new T.CylinderGeometry(.08, .08, 1, 12), mbs(0x39ff6a, { transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })));
    core.visible = halo.visible = inner.visible = false;
    ar.add(mod, lens, plate, core, halo, inner); ar.position.y = 1.05; g.add(ar);
    e.by = 1.05; e.lz = { ar, core, halo, inner, lens };
  }

  const D_EQ = {
    kl_burner: { name: 'Gaz gorelka (Bunzen)', color: '#ff8a2b', lab: 'Alanga kuchi', min: 0, max: 100, step: 5, def: 0, body: 0x33363f, decor: dBurner,
      lines: e => ['GORELKA', e.val > 0 ? e.val + '% alanga' : 'OFF', e.vessel ? 'Idish ' + nz2(e.vessel) : 'Idish qoʻying'] },
    kl_ultra: { name: 'Ultratovush vannasi', color: '#6cc4ff', lab: 'Ultratovush quvvati', min: 0, max: 100, step: 5, def: 0, body: 0x56606c, decor: dUltra,
      lines: e => ['ULTRATOVUSH', e.val > 0 ? e.val + '%' : 'OFF', e.vessel ? 'Reaksiya ' + (1 + e.val / 100 * 1.4).toFixed(1) + '× tez' : 'Idish qoʻying'] },
    kl_ice: { name: 'Muz vannasi', color: '#9fe4ff', lab: 'Sovutish harorati', min: -20, max: 20, step: 1, def: 20, body: 0xdce8f0, decor: dIce,
      lines: e => ['MUZ VANNASI', e.val < 20 ? e.val + '°C' : 'OFF', e.vessel ? 'Idish ' + nz2(e.vessel) : 'Idish qoʻying'] },
    kl_laser: { name: 'Lazer (Tindal effekti)', color: '#39ff6a', lab: 'Lazer quvvati', min: 0, max: 100, step: 5, def: 0, body: 0x2f3440, decor: dLaser,
      lines: e => ['LAZER', e.val > 0 ? e.val + '%' : 'OFF', e.lzs || (e.vessel ? 'Nur oʻtib ketmoqda' : 'Idish qoʻying')] }
  };

  function klStep(dt, rd) {
    const tt = now() / 1000;
    for (const e of EQ) {
      const t = e.type; if (!t || String(t).indexOf('kl_') !== 0) continue;
      const v = e.vessel, k = e.val / 100, px = { g: e.g, rb: .3, hl: 0 };
      if (t === 'kl_burner') {
        const f = e.fl, on = e.val > 0; if (!f) continue; f.f.visible = f.i.visible = on;
        if (on) {
          const fl = 1 + .1 * Math.sin(tt * 25) + .07 * Math.sin(tt * 41), s = .45 + .55 * k, h = (.35 + .65 * k) * fl;
          f.f.scale.set(s, h, s); f.i.scale.set(s, h, s);
          for (let i = lab.cnt(26 * k, rd); i--;) lab.emit(px, { color: Math.random() < .5 ? '#ff8a2b' : '#ffd36b', vy: 1.3, spread: .45, life: .35, y: .52, r: .14 });
          for (let i = lab.cnt(8 * k, rd); i--;) lab.emit(px, { color: '#5aa9ff', vy: .7, spread: .2, life: .25, y: .5, r: .07 });
        }
        if (v && on) { const Tt = 22 + k * 260; if (Tt > v.T) v.T += (Tt - v.T) * .12 * dt; v.glow = '#ff8a2b' }
      } else if (t === 'kl_ultra') {
        if (!e.rp) continue;
        e.rp.forEach((m, i) => { const ph = (tt * .9 + i / 3) % 1, s = .25 + .75 * ph; m.visible = k > 0; m.scale.set(s, s, 1); m.material.opacity = (1 - ph) * .6 * k });
        if (v && k > 0) {
          v.mix *= 1 + k * 1.4; v.glow = '#6cc4ff'; if (v.T < 45) v.T += .5 * k * dt;
          if (v.hl > .05) {
            for (let i = lab.cnt(40 * k, rd); i--;) lab.emit(v, { color: '#e4f4ff', vy: .5, spread: .3, g: -.1, life: .8, y: v.hl * (.15 + Math.random() * .8) });
            for (let i = lab.cnt(14 * k, rd); i--;) lab.emit(v, { color: '#ffffff', vy: 1.2, spread: .6, g: 2.5, life: .5, y: v.hl + .05, r: v.rb * .7 });
          }
        } else if (k > 0) for (let i = lab.cnt(12 * k, rd); i--;) lab.emit(px, { color: '#d9efff', vy: .5, spread: .3, g: 1.5, life: .6, y: .76, r: .7 });
      } else if (t === 'kl_ice') {
        if (!e.cb) continue;
        const on = e.val < 20;
        e.cb.forEach((c, i) => { c.visible = on; c.position.y = .78 + .015 * Math.sin(tt * 1.6 + i); c.rotation.y += rd * .1 });
        if (on) {
          const q = (20 - e.val) / 40;
          for (let i = lab.cnt(5 + 16 * q, rd); i--;) lab.emit(px, { color: '#e6f4ff', vy: -.1, spread: .7, life: 1.8, y: .8, r: 1 });
          if (v && v.T > e.val) { v.T += (e.val - v.T) * .15 * dt; v.glow = '#7fd6ff' }
        }
      } else if (t === 'kl_laser') {
        const z = e.lz; if (!z) continue; const on = e.val > 0;
        const tgt = v ? 0.74 + Math.max(.18, v.hl * .55) : 1.05;
        e.by += (tgt - e.by) * Math.min(1, rd * 5); z.ar.position.y = e.by;
        z.core.visible = z.halo.visible = on; z.inner.visible = false; e.lzs = null;
        if (v && on) {
          const inside = v.hl > .08 && e.by < .74 + v.hl - .04, c = v.c;
          const col = (c.sovun > .02 || c.ic_a > .02 || c.ic_k > .02 || c.krax > .02 || c.br_b > .02 || c.br_mix > .02 || c.quruqmuz > .02) ? 1 : .18;
          v.mix *= 1 + .35 * k; v.glow = '#39ff6a';
          if (inside) {
            z.inner.visible = true; z.inner.position.x = v.g.position.x - e.g.position.x; z.inner.scale.set(1, 2 * v.rb * .95, 1); z.inner.material.opacity = .5 * col * k;
            e.lzs = col > .5 ? 'Tindal: nur izi koʻrinmoqda!' : 'Toza suyuqlik: nur oʻtib ketdi';
            if (col > .5) for (let i = lab.cnt(50 * k, rd); i--;) lab.emit({ g: { position: { x: v.g.position.x + (Math.random() - .5) * 2 * v.rb * .9, y: 0, z: v.g.position.z } }, rb: .02, hl: 0 }, { color: '#b6ffc8', vy: .03, spread: .15, life: .45, y: e.by, r: .02 });
          }
        }
      }
    }
  }

  function hook() {
    if (typeof addEq === 'function' && !addEq.__kl) {
      const o = addEq, w = function (type) { const e = o(type); const D = EQT[type]; if (e && D && D.decor) { try { D.decor(e) } catch (x) { lab.toast('Asbob xatosi: ' + x.message) } } return e };
      w.__kl = o; addEq = w;
    }
    if (typeof eqStep === 'function' && !eqStep.__kl) {
      const o = eqStep, w = function (dt, rd) { o(dt, rd); try { klStep(dt, rd) } catch (x) { } };
      w.__kl = o; eqStep = w;
    }
  }
  function regEq() {
    if (typeof EQT === 'undefined' || typeof EQ === 'undefined' || typeof addEq !== 'function') { lab.toast('Bu versiyada 3D asboblar API yoʻq'); return }
    Object.keys(D_EQ).forEach(k => { EQT[k] = D_EQ[k] }); hook();
  }
  function delEq() {
    try {
      if (typeof EQ === 'undefined') return;
      if (typeof selE !== 'undefined' && selE && String(selE.type).indexOf('kl_') === 0) lab.select(null);
      [...EQ].forEach(e => {
        if (String(e.type).indexOf('kl_') !== 0) return;
        if (e.vessel) { e.vessel.on = null; e.vessel.g.position.y = 0; e.vessel = null }
        lab.scene.remove(e.g); EQ.splice(EQ.indexOf(e), 1);
      });
      Object.keys(D_EQ).forEach(k => { delete EQT[k] });
      if (typeof addEq === 'function' && addEq.__kl) addEq = addEq.__kl;
      if (typeof eqStep === 'function' && eqStep.__kl) eqStep = eqStep.__kl;
    } catch (x) { }
  }

  // ---------- 🎆 Namoyish paneli ----------
  let S = null;
  const ok = v => lab.items.includes(v);
  const wipe = () => [...lab.items].forEach(v => lab.remove(v));
  function setup(k, at, as, bt, bs, T0) {
    wipe(); const a = lab.make(at), b = lab.make(bt);
    for (const id in as) addTo(a, id, as[id]); for (const id in bs) addTo(b, id, bs[id]);
    lab.place(a); lab.place(b); if (T0) a.T = T0; lab.select(a); S = { k, a, b };
    lab.toast('Tayyor! “▶ Boshlash” tugmasini bosing');
  }
  function moveLiquid(from, to, id) { if (!ok(from) || !ok(to)) return; const q = from.c[id] || 0; if (q <= 0) return; delete from.c[id]; addTo(to, id, q) }
  function go(k, fn) { if (!S || S.k !== k || !ok(S.a) || !ok(S.b)) return lab.toast('Avval “Tayyorlash” tugmasini bosing'); fn(S) }
  const EXPS = [
    { id: 'fil', t: '🐘 Fil tish pastasi', d: 'H₂O₂ → H₂O + O₂ (KI katalizator). Sovun kislorodni rangli koʻpikka aylantiradi. Xavfsiz variant: 3% peroksid, koʻzoynak taqing.',
      prep: () => setup('fil', 'flask', { h2o2: 60, sovun: 12, dye_r: 3 }, 'small', { ki: 25 }),
      go: () => go('fil', s => { lab.select(s.a); lab.play('kl_quy'); lab.tone(300, .3); setTimeout(() => moveLiquid(s.b, s.a, 'ki'), 700) }) },
    { id: 'muz', t: '🧊 Quruq muz tuman favvorasi', d: 'CO₂(q) → CO₂(g): suv issiq boʻlsa tuman tez chiqadi, sovun esa tumanli pufaklar hosil qiladi. Quruq muzga yalang qoʻl bilan tegmang!',
      prep: () => setup('muz', 'big', { h2o: 180, sovun: 5 }, 'small', {}, 55),
      go: () => go('muz', s => { addTo(s.a, 'quruqmuz', 25); lab.select(s.a); lab.tone(200, .4, 'sawtooth') }) },
    { id: 'yod', t: '⏱ Yod soati (Iodine Clock)', d: 'Eritma bir necha soniya oʻzgarmaydi, soʻng birdan toʻq koʻk-qora boʻladi. Isitish yoki aralashtirish soatni tezlashtiradi.',
      prep: () => setup('yod', 'big', { ic_a: 60 }, 'small', { ic_b: 60 }),
      go: () => go('yod', s => { lab.select(s.a); lab.play('kl_quy'); setTimeout(() => moveLiquid(s.b, s.a, 'ic_b'), 700) }) },
    { id: 'lyum', t: '💙 Luminol nuri', d: 'Luminol + H₂O₂ + K₃[Fe(CN)₆] (ishqoriy muhit): xemilyuminessensiya. Xona avtomatik qorongʻilashadi.',
      prep: () => setup('lyum', 'flask', { luminol: 40, h2o2: 15 }, 'small', { k3fe: 25 }),
      go: () => go('lyum', s => { lab.select(s.a); lab.play('kl_quy'); setTimeout(() => moveLiquid(s.b, s.a, 'k3fe'), 700) }) },
    { id: 'tebr', t: '🌈 Tebranuvchi reaksiya (Briggs–Rauscher)', d: 'Rangsiz → sariq → koʻk-qora, qayta-qayta. Peroksid tugagach, rang koʻk-qora boʻlib qoladi. Aralashtirgich bilan tezlashadi.',
      prep: () => setup('tebr', 'big', { br_a: 35, br_b: 35 }, 'small', { h2o2: 35 }),
      go: () => go('tebr', s => { lab.select(s.a); lab.play('kl_quy'); setTimeout(() => moveLiquid(s.b, s.a, 'h2o2'), 700) }) }
  ];

  KL.extension({
    id: 'namoyish', name: 'Ajoyib namoyishlar (koʻpik, tuman, yod soati, luminol, tebranish)',
    substances: [
      { id: 'sovun', name: 'Idish yuvish vositasi', formula: 'sovun', type: 'l', color: '#a8e6a1' },
      { id: 'dye_r', name: 'Qizil boʻyoq', formula: 'oziq-ovqat', type: 'l', color: '#ff3040' },
      { id: 'dye_b', name: 'Koʻk boʻyoq', formula: 'oziq-ovqat', type: 'l', color: '#2f6bff' },
      { id: 'dye_g', name: 'Yashil boʻyoq', formula: 'oziq-ovqat', type: 'l', color: '#30d36e' },
      { id: 'quruqmuz', name: 'Quruq muz', formula: 'CO₂(q)', type: 's', color: '#eaf4f8' },
      { id: 'ic_a', name: 'Yod soati: A (yodat + kraxmal)', formula: 'KIO₃ + kraxmal', type: 'l', color: '#f3f5ef' },
      { id: 'ic_b', name: 'Yod soati: B (vitamin C / bisulfit)', formula: 'C₆H₈O₆', type: 'l', color: '#f7f3e6' },
      { id: 'ic_k', name: 'Yod–kraxmal kompleksi', formula: 'I₂·kraxmal', type: 'l', color: '#0b0b3d', hide: true },
      { id: 'luminol', name: 'Luminol eritmasi', formula: 'C₈H₇N₃O₂', type: 'l', color: '#e9e4cf', acid: -1 },
      { id: 'k3fe', name: 'Kaliy ferrisianid', formula: 'K₃[Fe(CN)₆]', type: 'l', color: '#e0c030' },
      { id: 'br_a', name: 'B–R: A (KIO₃ + H₂SO₄)', formula: 'KIO₃', type: 'l', color: '#f4f4ee', acid: 1 },
      { id: 'br_b', name: 'B–R: B (malon kislota + MnSO₄ + kraxmal)', formula: 'CH₂(COOH)₂', type: 'l', color: '#f4f2ea' },
      { id: 'br_mix', name: 'Tebranuvchi aralashma', formula: 'I₂/I⁻', type: 'l', color: '#f2efe3', hide: true }
    ],
    reactions: [
      // 1) Fil tish pastasi
      { when: v => v.c.h2o2 > .3 && v.c.sovun > .02 && ((v.c.ki || 0) > .02 || (v.c.mno2 || 0) > .2),
        run: (v, dt) => {
          const c = v.c, cat = (c.ki || 0) + (c.mno2 || 0) * 2;
          const d = Math.min(c.h2o2, dt * (v.mix || 1) * (1.2 + Math.min(cat, 40) * .5) * Math.pow(2, (v.T - 22) / 20)); if (d <= 0) return;
          if (!v._eb) { v._eb = 1; lab.tone(120, .7, 'sawtooth') }
          c.h2o2 -= d; c.h2o = (c.h2o || 0) + d * .9; c.sovun = Math.max(0, c.sovun - d * .01); v.T += d * .35;
          v.foT = now(); v.fo = Math.min(1, (v.fo || 0) + d * .032 * Math.min(1, c.sovun / 6));
          const col = hex(foamCol(v)), top = fTop(v), ru = Math.max(.1, v.rt * .7), k = Math.min(1, d / dt / 6);
          for (let i = lab.cnt(45 * k, dt); i--;) lab.emit(v, { color: col, vy: 2.4, spread: 1.2, g: 4, life: 1.1, y: top + .15, r: ru });
          if (v.fo > .25) for (let i = lab.cnt(18, dt); i--;) lab.emit(v, { color: '#ffffff', vy: .8, spread: .6, life: 1.6, y: top + .4, r: ru });
          say(v, 'Fil tish pastasi: kislorod koʻpikka aylanmoqda!');
        } },
      // 2) Quruq muz
      { a: 'quruqmuz', b: 'h2o', cat: true, make: {}, rate: 1.1, heat: -6, fx: 'tuman,gas', note: 'Quruq muz suvda: CO₂ tumani oqib tushmoqda!' },
      { a: 'quruqmuz', rate: .35, heat: -.1, fx: 'tuman' },
      { when: v => v.c.quruqmuz > .3 && v.c.sovun > .02 && v.c.h2o > 2,
        run: (v, dt) => { v.foT = now(); v.fo = Math.min(.7, (v.fo || 0) + dt * .2 * (1 + Math.max(0, v.T - 22) / 40)); say(v, 'Tumanli sovun pufaklari paydo boʻlmoqda') } },
      // 3) Yod soati
      { when: v => true,
        run: (v, dt) => {
          const c = v.c;
          if (!(c.ic_a > .3 && c.ic_b > .3)) { v.icT = 0; v.icF = 0; v.icN = 0; return }
          if (!v.icF) {
            if (!v.icN) { v.icN = 1; lab.toast('⏱ Sekundomer ishga tushdi… eritma rangsiz turadi') }
            v.icT = (v.icT || 0) + dt * (v.mix || 1) * Math.pow(2, (v.T - 22) / 10);
            if (v.icT < 6.5) return;
            v.icF = 1; lab.toast('💥 Birdan koʻk-qora!'); lab.tone(880, .25); setTimeout(() => lab.tone(1320, .3), 120);
          }
          const m = Math.min(c.ic_a, c.ic_b), d = Math.min(m, dt * 45);
          c.ic_a -= d; c.ic_b -= d; c.ic_k = (c.ic_k || 0) + d * 2;
          for (let i = lab.cnt(160, dt); i--;) lab.emit(v, { color: Math.random() < .5 ? '#1b1b8a' : '#0a0a2a', vy: 1.8, spread: 2.6, g: 3, life: .9, y: v.hl + .1 });
        } },
      // 4) Luminol
      { when: v => v.c.luminol > .4 && v.c.k3fe > .2 && v.c.h2o2 > .2,
        run: (v, dt) => {
          const c = v.c, d = Math.min(c.luminol, dt * .8 * (v.mix || 1) * Math.pow(2, (v.T - 22) / 20));
          c.luminol -= d; c.k3fe = Math.max(0, c.k3fe - d * .1); c.h2o2 = Math.max(0, c.h2o2 - d * .3);
          v.lgA = now(); v.lgT = Math.min(1, Math.sqrt(c.luminol / 25)) * (.88 + .12 * Math.sin(now() * .013)); v.glow = '#3da5ff';
          for (let i = lab.cnt(14, dt); i--;) lab.emit(v, { color: '#6cc4ff', vy: .8, spread: .5, life: 1.3, y: v.hl + .1 });
          say(v, 'Luminol yonmoqda: koʻk nur! (xona qorongʻilashdi)');
        } },
      // 5) Tebranuvchi reaksiya
      { when: v => true,
        run: (v, dt) => {
          const c = v.c, f = (v.mix || 1) * Math.pow(2, (v.T - 22) / 10);
          if (!(c.br_a > .3 && c.br_b > .3 && c.h2o2 > .3)) { if (c.br_mix > .1 && (v.brP || 0) > 0) v.brEnd = 1; v.brN = 0; return }
          if (!v.brN) { v.brN = 1; v.brEnd = 0; v.brP = v.brP || 0; lab.toast('🌈 Tebranish boshlandi: rang qayta-qayta oʻzgaradi') }
          const p0 = v.brP || 0; v.brP = p0 + dt * f / 6.5;
          const d = Math.min(c.br_a, c.br_b, c.h2o2, dt * .35 * f);
          c.br_a -= d; c.br_b -= d; c.h2o2 -= d; c.br_mix = (c.br_mix || 0) + d * 3; v.T += d * .2;
          for (let i = lab.cnt(9, dt); i--;) lab.emit(v, { color: '#fff7dc', vy: 1, spread: .4, life: 1.3, y: v.hl * .9 });
          if (Math.floor(v.brP - .5) > Math.floor(p0 - .5)) {
            lab.emit(v, { n: 26, color: '#1c2a8a', vy: 2.2, spread: 2, g: 2, life: 1, y: v.hl });
            lab.tone(500 + Math.random() * 60, .07);
          }
        } }
    ],
    effects: { tuman: (v, dt, k) => fog(v, dt, k) },
    animations: [
      { id: 'kl_quy', name: 'Quyish tomchilari', dur: .9, play: (v, dt) => { for (let i = lab.cnt(70, dt); i--;) lab.emit(v, { color: '#d8ecff', vy: -2.6, spread: .25, g: 0, life: .55, y: v.hl + 1.6, r: .2 }) } },
      { id: 'kl_fil', name: 'Fil tish pastasi', dur: 4, play: (v, dt, t) => {
        v.foT = now(); v.fo = Math.min(1, (v.fo || 0) + dt * .9); if (t < .1) lab.tone(130, .7, 'sawtooth');
        const c = hex(foamCol(v)); for (let i = lab.cnt(60, dt); i--;) lab.emit(v, { color: c, vy: 3, spread: 1.4, g: 4, life: 1.1, y: fTop(v), r: Math.max(.1, v.rt * .7) }) } },
      { id: 'kl_tuman', name: 'Tuman favvorasi', dur: 6, play: (v, dt, t) => fog(v, dt, Math.min(1, t * 2) * (1 - Math.max(0, t - 5))) },
      { id: 'kl_klok', name: 'Birdan koʻk-qora', dur: 1.6, play: (v, dt, t) => {
        if (t < .15) lab.tone(880, .2);
        for (let i = lab.cnt(120, dt); i--;) lab.emit(v, { color: Math.random() < .5 ? '#1b1b8a' : '#0a0a2a', vy: 1.5, spread: 3.5, g: 3, life: .9, y: v.hl + .1 }) } },
      { id: 'kl_lyum', name: 'Luminol nuri', dur: 7, play: (v, dt, t) => {
        v.lgB = Math.max(v.lgB || 0, Math.sqrt(Math.max(0, 1 - t / 7)));
        for (let i = lab.cnt(25, dt); i--;) lab.emit(v, { color: '#6cc4ff', vy: .9, spread: .6, life: 1.4, y: v.hl + .1 }) } },
      { id: 'kl_tebr', name: 'Tebranish toʻlqini', dur: 6, play: (v, dt, t) => {
        const ph = (t % 2) / 2, col = ph < .6 ? '#f2c24a' : '#1c2a8a';
        for (let i = lab.cnt(50, dt); i--;) lab.emit(v, { color: col, vy: 1.6, spread: 1.4, g: 1.5, life: 1.1, y: v.hl + .2 }) } }
    ],
    presets: [
      { id: 'p_fil', name: 'Fil tish pastasi', note: 'Kichik stakanni tanlang → Quyish → kolbani bosing', a: ['flask', { h2o2: 60, sovun: 12, dye_r: 3 }], b: ['small', { ki: 25 }] },
      { id: 'p_muz', name: 'Quruq muz tumani', note: 'Moddalar → Quruq muz (kolba emas, katta stakanga). Issiq suv tezroq', a: ['big', { h2o: 180, sovun: 5 }], b: ['small', {}] },
      { id: 'p_yod', name: 'Yod soati', note: 'Kichik stakandagi B ni katta stakandagi A ga quying', a: ['big', { ic_a: 60 }], b: ['small', { ic_b: 60 }] },
      { id: 'p_lyum', name: 'Luminol nuri', note: 'Ferrisianidni kolbaga quying; xona qorongʻilashadi', a: ['flask', { luminol: 40, h2o2: 15 }], b: ['small', { k3fe: 25 }] },
      { id: 'p_tebr', name: 'Tebranuvchi reaksiya', note: 'Peroksidni A+B aralashmaga quying', a: ['big', { br_a: 35, br_b: 35 }], b: ['small', { h2o2: 35 }] }
    ],
    tabs: [{ id: 'namoyish', name: '🎆 Namoyish', render: (el, lab) => {
      EXPS.forEach(x => {
        const d = document.createElement('div'); d.className = 'card';
        d.innerHTML = '<b>' + x.t + '</b><p>' + x.d + '</p>';
        lab.ui.btn(d, 'Tayyorlash', x.prep); lab.ui.btn(d, '▶ Boshlash', x.go); el.appendChild(d);
      });
      lab.ui.text(el, 'Yangi 3D asboblar (Gorelka, Ultratovush, Muz vannasi, Lazer): <b>🔥 Asboblar</b> boʻlimida.<br>Animatsiyalar: <b>✨ Effekt</b> boʻlimida (Fil tish pastasi, Tuman favvorasi, Birdan koʻk-qora, Luminol nuri, Tebranish toʻlqini).');
    } }],
    on: {
      frame: dt => {
        pScale();
        const t = now() / 1000; let mx = 0, ref = null;
        for (const v of lab.items) {
          if (v.fo > 0) { if ((v.hl < .01 || !Object.keys(v.c).length) && now() - (v.foT || 0) > 300) v.fo = 0; else if (!fresh(v, 'foT')) v.fo = Math.max(0, v.fo - dt * .45) }
          foamUpd(v, t);
          if (v.lgT != null) { if (fresh(v, 'lgA')) v.lg = (v.lg || 0) + ((v.lgT || 0) - (v.lg || 0)) * Math.min(1, dt * 6); else v.lg = (v.lg || 0) * Math.exp(-dt * 1.6) }
          if (v.lgB) v.lgB *= Math.exp(-dt * 3);
          const g = Math.max(v.lg || 0, v.lgB || 0);
          if (g > .01) { v._lum = 1; const f = g * (.9 + .1 * Math.sin(t * 11)); v.lq.material.emissive.setRGB(.08 * f, .5 * f, f); if (g > mx) { mx = g; ref = v } }
          else if (v._lum) { v._lum = 0; v.lq.material.emissive.setRGB(0, 0, 0) }
        }
        dk += (mx - dk) * Math.min(1, dt * 3);
        lights.forEach(l => { l.intensity = l.userData.kl0 * (1 - .88 * dk) });
        if (dk > .01) { wasDim = true; lab.bg(hex(new T.Color('#12141c').lerp(new T.Color('#010208'), dk))) }
        else if (wasDim) { wasDim = false; lab.bg('#12141c') }
        if (glowL) { if (ref) { glowL.position.set(ref.g.position.x, ref.g.position.y + ref.hl + .6, ref.g.position.z + .5); glowL.intensity = 3.2 * mx } else glowL.intensity = 0 }
        const bs = lab.substances.br_mix;
        if (bs) { const r = lab.items.find(v => v.c.br_mix > .05 && v.brP > 0); if (r) bs.color = brCol(r) }
      }
    },
    setup: () => { initL(); initP(); regEq() },
    dispose: () => {
      delEq();
      if (pts && pts.userData.klOrig) pts.material = pts.userData.klOrig; pm = null;
      lab.items.forEach(v => { if (v._fm) { v.g.remove(v._fm.g); v._fm = null } v.fo = 0; if (v._lum) { v._lum = 0; v.lq.material.emissive.setRGB(0, 0, 0) } });
      if (glowL) lab.scene.remove(glowL);
      lights.forEach(l => { if (l.userData.kl0 != null) l.intensity = l.userData.kl0 });
      if (wasDim) lab.bg('#12141c');
    }
  });
})();
