// Gigant yuruvchi robot — Robot Creator extension
// 8 ta servo: 2 × (son, tizza, toʻpiq) + 2 ta yelka
(() => {
  const L1 = 4, L2 = 4, FOOT = 0.6, rad = d => d * Math.PI / 180;
  const NEUTRAL = { chSon: 90, chTizza: 0, chTopiq: 90, onSon: 90, onTizza: 0, onTopiq: 90, chQol: 90, onQol: 90 };
  const BONE = '#e8e2cf', JOINT = '#e0662b', METAL = '#566173', DARK = '#2b2f36';

  const box = (p, s, c, rx, e) => ({ m: 'box', p, s, c, r: rx ? [rx, 0, 0] : null, e });
  // boʻgʻim: X oʻqi boʻylab yotgan silindr
  const joint = (p, d, w, c = JOINT) => ({ m: 'cyl', p, s: [d, w, d], c, r: [0, 0, Math.PI / 2] });
  // (x,y,z) nuqtadan a burchak ostida pastga tushuvchi suyak
  function bone(out, x, y, z, len, a, thick) {
    const dy = -Math.cos(a), dz = Math.sin(a), mid = [x, y + dy * len / 2, z + dz * len / 2];
    out.push(box(mid, [thick * .6, len, thick * .6], BONE, -a));
    for (const k of [0.12, 0.88]) out.push(box([x, y + dy * len * k, z + dz * len * k], [thick, len * .14, thick], BONE, -a));
    out.push(box([x + thick * .5, mid[1], mid[2]], [.14, len * .7, .14], METAL, -a)); // gidravlik tayoq
    return [x, y + dy * len, z + dz * len];
  }
  // a nuqtadan b nuqtagacha sim
  function wire(out, a, b, c) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
    if (len < .01) return;
    out.push({ m: 'box', p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], s: [.09, .09, len], c, r: [-Math.asin(dy / len), Math.atan2(dx, dz), 0], e: .35 });
  }
  const WIRES = ['#ff4d4d', '#ffd21f', '#35d06a', '#4aa8ff', '#ff8c1a', '#c06bff', '#ffffff', '#ff6fb5'];
  // koʻkrakdagi Arduino UNO (tik oʻrnatilgan)
  function arduino(out, y, led, on) {
    const z = 1.15;
    out.push(box([0, y, z], [3, 2.2, .18], '#00878f'));                          // plata
    out.push(box([-1.2, y + .65, z + .3], [.75, .65, .42], '#cfd4dc'));           // USB
    out.push(box([-1.2, y - .6, z + .27], [.7, .6, .36], '#15171c'));             // quvvat uyasi
    out.push(box([.35, y - .15, z + .2], [1.35, .5, .22], '#101114'));            // mikrokontroller
    for (let i = 0; i < 6; i++) out.push(box([-.2 + i * .22, y - .47, z + .13], [.09, .14, .08], '#cfd4dc'), box([-.2 + i * .22, y + .17, z + .13], [.09, .14, .08], '#cfd4dc'));
    out.push(box([.2, y + .9, z + .2], [2.1, .22, .26], '#111111'), box([.45, y - .9, z + .2], [1.7, .22, .26], '#111111')); // pin qatorlari
    for (let i = 0; i < 10; i++) out.push(box([-.7 + i * .2, y + .9, z + .36], [.08, .08, .08], '#e8c14a'));
    out.push(box([1.2, y + .35, z + .14], [.2, .2, .1], on ? '#39ff6a' : '#1d5a30', 0, on ? 1 : 0)); // quvvat chirogʻi
    out.push(box([.75, y + .45, z + .14], [.2, .2, .1], led ? '#ffd21f' : '#6a5a20', 0, led ? 1 : 0)); // 13-pin chirogʻi
  }

  // oyoq geometriyasi: toʻpiqning songa nisbatan holati
  function leg(j, side) {
    const h = rad(j[side + 'Son'] - 90), k = rad(j[side + 'Tizza']), a = rad(j[side + 'Topiq'] - 90);
    return { h, k, a, z: L1 * Math.sin(h) + L2 * Math.sin(h - k), down: L1 * Math.cos(h) + L2 * Math.cos(h - k) };
  }

  function shapes(s, color) {
    const j = s.now || NEUTRAL, out = [];
    const L = leg(j, 'ch'), R = leg(j, 'on'), hy = Math.max(L.down, R.down) + FOOT;
    const servo = [];   // simlar ulanadigan nuqtalar: pinlar tartibida
    for (const [side, g, x] of [['ch', L, 1.8], ['on', R, -1.8]]) {
      out.push(joint([x, hy, 0], 1.5, 1.5));
      const knee = bone(out, x, hy, 0, L1, g.h, 1.1);
      out.push(joint(knee, 1.3, 1.5));
      const ankle = bone(out, ...knee, L2, g.h - g.k, .95);
      out.push(joint(ankle, 1, 1.4));
      const out2 = Math.sign(x) * .85;   // sim oyoqning tashqi tomonidan oʻtadi
      servo.push([x + out2, hy, 0], [knee[0] + out2, knee[1], knee[2]], [ankle[0] + out2, ankle[1], ankle[2]]);
      const pitch = g.h - g.k + g.a;   // tavon burchagi
      out.push(box([ankle[0], ankle[1] - .3, ankle[2] + .6], [1.8, .55, 3], DARK, -pitch));
      out.push(box([ankle[0], ankle[1] - .25, ankle[2] + 2], [1.8, .35, .4], JOINT, -pitch));
    }
    // tos, umurtqa va qovurgʻalar
    out.push(box([0, hy + .2, 0], [2.6, 1, 1.4], METAL), joint([0, hy, 0], .5, 3.6, METAL));
    for (let i = 0; i < 4; i++) out.push(box([0, hy + .95 + i * .55, -.2], [.8, .4, .8], BONE));
    for (let i = 0; i < 3; i++) {
      const y = hy + 1.8 + i * .65;
      out.push(box([0, y, .85], [3.2, .28, .28], BONE), box([1.5, y, .3], [.28, .28, 1.3], BONE), box([-1.5, y, .3], [.28, .28, 1.3], BONE));
    }
    out.push(box([0, hy + 2.45, -.55], [3, 2.4, .5], color));                 // orqa zirh
    out.push(box([0, hy + 2.45, -1.15], [2.2, 1.5, .7], DARK), box([0, hy + 2.45, -1.52], [2.24, .5, .08], '#e0a92b')); // orqadagi batareya
    arduino(out, hy + 2.35, s.led, s.on);
    out.push(box([0, hy + 3.85, 0], [4.6, .55, 1.3], color));                 // yelka
    // qoʻllar
    for (const [key, x] of [['chQol', 2.75], ['onQol', -2.75]]) {
      const a = rad(j[key] - 90);
      out.push(joint([x, hy + 3.7, 0], 1.2, .9));
      const elbow = bone(out, x, hy + 3.7, 0, 2.6, a, .7);
      out.push(joint(elbow, .8, .9));
      const hand = bone(out, ...elbow, 2.3, a + .35, .6);
      out.push(joint(hand, .65, .7, METAL), box([hand[0], hand[1] - .45, hand[2] + .18], [.2, .8, .2], DARK), box([hand[0], hand[1] - .45, hand[2] - .18], [.2, .8, .2], DARK));
    }
    // simlar: Arduino pinlari D2–D9 dan har bir servoga
    servo.push([2.75, hy + 3.7, .6], [-2.75, hy + 3.7, .6]);
    servo.forEach((end, i) => {
      const top = i > 5, start = [-.7 + i * .2, hy + (top ? 3.25 : 1.45), 1.52], c = WIRES[i];
      if (top) { wire(out, start, [start[0], end[1], end[2] + .3], c); wire(out, [start[0], end[1], end[2] + .3], end, c); return; }
      const hip = [end[0], hy + .7, .95];
      wire(out, start, hip, c);
      const leg0 = servo[i - i % 3];
      if (i % 3 === 0) wire(out, hip, end, c);
      else { wire(out, hip, leg0, c); wire(out, leg0, servo[i - i % 3 + 1], c); if (i % 3 === 2) wire(out, servo[i - 1], end, c); }
    });
    // boʻyin va bosh
    out.push({ m: 'cyl', p: [0, hy + 4.4, 0], s: [.7, .6, .7], c: METAL });
    out.push(box([0, hy + 5.4, 0], [2.2, 1.6, 1.9], color), box([0, hy + 4.7, .35], [1.6, .35, 1.4], BONE));
    for (const x of [-.5, .5]) out.push(box([x, hy + 5.55, .98], [.5, .35, .08], s.on ? '#ff3b3b' : '#401515', 0, s.on ? 1 : 0));
    out.push({ m: 'cyl', p: [0, hy + 6.55, 0], s: [.12, .8, .12], c: METAL }, { m: 'cyl', p: [0, hy + 7, 0], s: [.35, .2, .35], c: JOINT });
    return out;
  }

  // kodda Servo boʻlmasa, savol bermasdan yurish kodini yuklab ishga tushiradi
  function help(lab) {
    if (!lab.running || /Servo/.test(lab.code) || !lab.parts.some(q => q.t === 'gigant')) return;
    lab.stop(); lab.code = WALK; lab.start();
    lab.toast(lab.blocked ? 'Gigant robot uchun yurish kodi yuklandi' : 'RobotCreator.html eski versiya: yangisini oching');
  }

  function tick(dt, t, lab) {
    help(lab);
    for (const p of lab.parts) {
      if (p.t !== 'gigant') continue;
      const s = p.s;
      s.on = lab.running;
      s.led = lab.running && lab.getPin(13) > 0;
      if (!lab.running) continue;
      const now = s.now || (s.now = { ...NEUTRAL }), want = s.joint || {};
      const before = [leg(now, 'ch'), leg(now, 'on')];
      for (const k in NEUTRAL) {   // servolar silliq va cheklangan tezlikda buriladi
        const d = (want[k] ?? NEUTRAL[k]) - now[k];
        now[k] += Math.sign(d) * Math.min(Math.abs(d) * (1 - Math.exp(-14 * dt)), 220 * dt);
      }
      const after = [leg(now, 'ch'), leg(now, 'on')];
      // yerda turgan (pastroq) oyoq tanani itaradi
      const diff = rad(now.onTizza - now.chTizza) + (after[0].down - after[1].down) * .05;
      const wL = Math.max(0, Math.min(1, .5 + diff * 5)), w = [wL, 1 - wL];
      let step = 0, turn = 0;
      for (let i = 0; i < 2; i++) {
        const push = -(after[i].z - before[i].z) * w[i];
        step += push;
        turn += (i === 0 ? -push : push) * .045;
      }
      if (!step && !turn) continue;
      const m = p.m, old = { ...m.pose }, was = lab.blocked(m);
      m.pose.a += turn;
      const dir = m.pose.a + p.r * Math.PI / 2;
      m.pose.x += Math.sin(dir) * step;
      m.pose.z += Math.cos(dir) * step;
      if (lab.blocked(m) > was) {   // devorga yetdi: markaz tomonga chekinib buriladi
        const x = m.cx + old.x, z = m.cz + old.z, r = Math.hypot(x, z) || 1;
        m.pose.x = old.x - x / r * dt; m.pose.z = old.z - z / r * dt; m.pose.a = old.a + .6 * dt;
      }
    }
  }

  const HEAD = `#include <Servo.h>
Servo chSon, chTizza, chTopiq;   // chap oyoq
Servo onSon, onTizza, onTopiq;   // oʻng oyoq
Servo chQol, onQol;              // qoʻllar

void ulash() {
  chSon.attach(2);  chTizza.attach(3);  chTopiq.attach(4);
  onSon.attach(5);  onTizza.attach(6);  onTopiq.attach(7);
  chQol.attach(8);  onQol.attach(9);
}
`;
  const WALK = HEAD + `
// Serial monitorga yozing: f = toʻgʻri, l = chapga, r = oʻngga, s = toʻxtash
float faza = 0;
char buyruq = 'f';

void oyoq(Servo &son, Servo &tizza, Servo &topiq, float f, int qadam) {
  float s = qadam * sin(f);
  float c = cos(f);
  float t = 0;
  if (c > 0) t = 60 * sqrt(c);   // oyoq oldinga ketayotganda tizza bukiladi
  son.write(90 + s);
  tizza.write(t);
  topiq.write(90 + t - s);       // tavon yerga parallel
}

void setup() {
  ulash();
  pinMode(13, OUTPUT);
  Serial.begin(9600);
  Serial.println("Buyruq: f, l, r, s");
}

void loop() {
  if (Serial.available()) {
    char k = Serial.read();
    if (k == 'f' || k == 'l' || k == 'r' || k == 's') buyruq = k;
  }
  digitalWrite(13, sin(faza) > 0);    // koʻkrakdagi Arduino chirogʻi
  if (buyruq != 's') {
    int chap = 20, ong = 20;
    if (buyruq == 'l') chap = 8;
    if (buyruq == 'r') ong = 8;
    oyoq(chSon, chTizza, chTopiq, faza, chap);
    oyoq(onSon, onTizza, onTopiq, faza + PI, ong);
    chQol.write(90 - 25 * sin(faza));
    onQol.write(90 + 25 * sin(faza));
    faza += 0.07;
  }
  delay(20);
}
`;
  const DANCE = HEAD + `
void setup() {
  ulash();
}

void loop() {
  for (int i = 0; i <= 360; i += 4) {
    float x = i * PI / 180;
    int egil = 22 - 22 * cos(x);          // oʻtirib turish
    chSon.write(90 + egil);   onSon.write(90 + egil);
    chTizza.write(2 * egil);  onTizza.write(2 * egil);
    chTopiq.write(90 + egil); onTopiq.write(90 + egil);
    chQol.write(90 + 70 - 70 * cos(x));   // qoʻl koʻtarish
    onQol.write(90 + 40 * sin(2 * x));
    delay(25);
  }
}
`;

  const parts = [['gigant', -4, -12, 0, 0, '#2456c9']], view = { r: 46, y: 7 };
  KL.extension({
    id: 'gigant-robot',
    name: 'Gigant yuruvchi robot',
    parts: {
      gigant: {
        n: 'Gigant robot (Arduino bilan)', w: 8, d: 6, h: 40, color: '#2456c9', paint: 1, board: 1, joints: 1,
        pins: Object.keys(NEUTRAL).map((k, i) => [k, 'D', i + 2]),
        shapes
      }
    },
    examples: [
      { name: '🦿 Gigant robot: yurish', desc: '8 ta servo, Serial orqali boshqariladi', parts, view, code: WALK },
      { name: '🕺 Gigant robot: mashq', desc: 'Oʻtirib turadi va qoʻl koʻtaradi', parts: [['gigant', -4, -3, 0, 0, '#d92b2b']], view, code: DANCE }
    ],
    actions: [{
      name: '🚶 Gigant robot yursin',
      run: lab => { lab.stop(); lab.load(parts); lab.code = WALK; Object.assign(lab.cam, { x: 0, z: 0, y: view.y, r: view.r }); lab.start(); }
    }],
    on: { tick }
  });
})();
