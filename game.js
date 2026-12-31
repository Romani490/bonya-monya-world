/* Гра: сцена, меню, керування, боти, раунд, результати */
{
const $ = id => document.getElementById(id), C = BM.CFG, P = BM.part, V3 = THREE.Vector3;
const store = { get() { try { return JSON.parse(localStorage.getItem('bm-world') || '{}'); } catch { return {}; } }, set(v) { try { localStorage.setItem('bm-world', JSON.stringify(v)); } catch {} } };
const saved = store.get();
const opt = { play: saved.play || ['bonya'], bots: saved.bots !== false, back: !!saved.back, mute: !!saved.mute, crystals: saved.crystals || {}, xp: saved.xp || {}, all: !!saved.all, part: saved.part || {}, coins: saved.coins || 0, own: saved.own || [], wear: saved.wear || {}, ach: saved.ach || [], stat: saved.stat || {} };
const save = () => store.set(opt);

/* ---------- Сцена ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.1, 260);
scene.fog = new THREE.Fog('#a9e2ff', 60, 170);
scene.add(new THREE.HemisphereLight('#ffffff', '#b7a6e8', 2.1));
const sun = new THREE.DirectionalLight('#fff1d6', 2.4);
sun.position.set(-14, 34, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 5, far: 80 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const candyWorld = new THREE.Group(); scene.add(candyWorld);   // усе, що належить лише рівню 1
let sky;

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

{ // небо
  const t = canvasTex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f9df0'); g.addColorStop(0.5, '#8fdcff'); g.addColorStop(0.62, '#ffe3f3'); g.addColorStop(1, '#ffc7e6'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  scene.add(sky = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })));
}
{ // земля: трава, рожеві доріжки, квіти
  const S = 1024, k = S / (2 * (C.arenaR + 1.2)), X = v => S / 2 + v * k;
  const t = canvasTex(S, S, x => {
    x.fillStyle = '#7ed957'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? '#8fe268' : '#70cc4b'; x.beginPath(); x.ellipse(Math.random() * S, Math.random() * S, 14 + Math.random() * 34, 10 + Math.random() * 20, Math.random() * 3, 0, 7); x.fill(); }
    x.lineCap = 'round';
    for (const [w, c] of [[78, '#f78fc0'], [62, '#ffd3e8']]) {
      x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(S / 2, S / 2, 9.5 * k, 0, 7); x.stroke();
      for (const p of BM.TRAMPOLINES) { const d = Math.hypot(p.x, p.z); x.beginPath(); x.moveTo(X(p.x / d * 9.5), X(p.z / d * 9.5)); x.lineTo(X(p.x), X(p.z)); x.stroke(); }
      x.beginPath(); x.moveTo(X(0), X(-9.5)); x.lineTo(X(0), X(-16)); x.stroke();
    }
    x.fillStyle = '#ffd3e8'; x.beginPath(); x.arc(S / 2, S / 2, 9.5 * k, 0, 7); x.lineWidth = 60; x.strokeStyle = '#ffd3e8'; x.stroke();
    x.fillStyle = '#6fd0f5'; x.beginPath(); x.ellipse(X(0), X(-18.2), 5 * k, 2 * k, 0, 0, 7); x.fill();
    for (let i = 0; i < 150; i++) {
      const a = Math.random() * 7, d = Math.random() * 23, px = Math.cos(a) * d, pz = Math.sin(a) * d;
      if (Math.abs(d - 9.5) < 2.4 || !BM.isFree(px, pz, 0.6)) continue;
      const c = ['#ffffff', '#ff8cc6', '#ffe14d', '#b48cff'][i % 4];
      for (let j = 0; j < 5; j++) { x.fillStyle = c; x.beginPath(); x.arc(X(px) + Math.cos(j * 1.257) * 4.5, X(pz) + Math.sin(j * 1.257) * 4.5, 3.6, 0, 7); x.fill(); }
      x.fillStyle = '#ff9d00'; x.beginPath(); x.arc(X(px), X(pz), 3, 0, 7); x.fill();
    }
  });
  { const small = document.createElement('canvas'); small.width = small.height = 150; const q = small.getContext('2d'); q.drawImage(t.image, 0, 0, 150, 150); t.image = small; t.magFilter = THREE.NearestFilter; t.needsUpdate = true; }
  const R = C.arenaR + 1.2, g = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; candyWorld.add(g);
}

{ // декорації однією сіткою
  const d = [], R = C.arenaR + 1.2;
  d.push(P('cyl', '#c98bdc', [0, -1.55, 0], [R, 3, R]), P('cone', '#9a62c4', [0, -12, 0], [R * 0.98, 18, R * 0.98], [Math.PI, 0, 0]));
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; d.push(P('low', i % 2 ? '#ffffff' : '#ff8cc6', [Math.cos(a) * R, 0, Math.sin(a) * R], [1.25, 0.75, 1.25])); }
  const lolly = ['#ff3f8e', '#8d4bff', '#28b4ff', '#ff7a1a', '#ff4b4b', '#19c37d'];
  BM.OBSTACLES.forEach((o, i) => {
    if (o.kind === 'lolly') {
      const c = lolly[i % 6];
      d.push(P('cyl', '#ffffff', [o.x, 1.7, o.z], [0.17, 3.4, 0.17]), P('cyl', c, [o.x, 4.1, o.z], [1.35, 0.42, 1.35], [1.2, 0, 0]));
      for (const [r, y] of [[0.95, 0.1], [0.52, 0.1]]) d.push(P('ring', '#ffffff', [o.x, 4.1 + y, o.z + 0.2], [r, r, 1], [-0.37, 0, 0]));
      d.push(P('low', '#5cbf3a', [o.x - 0.5, 0.15, o.z + 0.2], [0.6, 0.35, 0.5]), P('low', '#6fd04a', [o.x + 0.45, 0.12, o.z], [0.55, 0.32, 0.5]));
    }
    if (o.kind === 'gum') d.push(P('ball', ['#ffb13d', '#b67bff', '#ff6fa8', '#45c9f0'][i % 4], [o.x, 0.15, o.z], [o.r, 1.75, o.r]), P('ball', '#ffffff', [o.x - 0.5, 1.45, o.z + 0.5], [0.28, 0.16, 0.2]));
    if (o.kind === 'rock') { const h = Math.abs(o.x) < 6 ? 1 : 0.72; d.push(P('ico', '#a98bd0', [o.x, 1.4 * h, o.z], [2.5, 3.4 * h, 2.3], [0, i, 0]), P('ico', '#c2a6e2', [o.x * 0.95, 4 * h, o.z - 0.5], [2.1, 2.4 * h, 2], [0.4, i * 2, 0]), P('low', '#7ed957', [o.x, 6 * h, o.z - 0.4], [1.9, 0.7, 1.7])); }
    if (o.kind === 'crystal') d.push(P('cyl', '#d9c7f5', [0, 0.25, 0], [1.9, 0.5, 1.9]), P('cyl', '#ffffff', [0, 0.6, 0], [1.4, 0.3, 1.4]));
  });
  d.push(P('ico', '#a98bd0', [0, 6.4, -21], [3.6, 1.9, 2.2], [0, 1, 0]), P('low', '#7ed957', [0, 7.7, -21], [3.2, 0.8, 1.9]), P('ico', '#8f70ba', [0, 2.6, -24.6], [4.6, 4.4, 1.6], [0, 0.5, 0]));
  for (const t of BM.TRAMPOLINES) {
    d.push(P('ring', '#7a35e0', [t.x, 0.42, t.z], [t.r, t.r, 1.5], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 6; i++) d.push(P('cyl', '#ffd02e', [t.x + Math.cos(i * 1.047) * t.r, 0.2, t.z + Math.sin(i * 1.047) * t.r], [0.13, 0.5, 0.13]));
  }
  // замок удалині
  const T = (x, z, r, h, c) => d.push(P('box', '#f3e4ff', [x, h / 2 - 3, z], [r * 1.8, h, r * 1.8]), ...[0, 1, 2, 3].map(i => P('box', c, [x, h - 2.6 + i * r * 0.62, z], [r * (2.3 - i * 0.6), r * 0.64, r * (2.3 - i * 0.6)])), P('ball', '#7a5fc0', [x, h - 6, z + r], [r * 0.25, r * 0.4, 0.1]));
  T(0, -66, 4.5, 24, '#a24be8'); T(-8, -62, 3, 16, '#ff6fb0'); T(8, -62, 3, 16, '#ff6fb0'); T(-15, -60, 2.4, 11, '#7f6bff'); T(15, -60, 2.4, 11, '#7f6bff');
  d.push(P('box', '#e9d5fb', [0, 1, -60], [30, 8, 4]), P('cyl', '#7ed957', [0, -4, -62], [26, 2, 14]), P('cone', '#9a62c4', [0, -14, -62], [25, 18, 13], [Math.PI, 0, 0]));
  // літаючі острівці та хмари
  for (const [x, y, z, r] of [[-38, 4, -30, 6], [40, 8, -34, 7], [-46, -6, 6, 7], [48, -5, 4, 6]]) d.push(P('cyl', '#7ed957', [x, y, z], [r, 1, r]), P('cone', '#b67bd6', [x, y - r * 0.8, z], [r * 0.95, r * 1.5, r * 0.95], [Math.PI, 0, 0]), P('low', '#ff8cc6', [x - 1, y + 3, z], 2.2), P('low', '#ffb0d8', [x + 1.6, y + 2.2, z + 0.5], 1.6), P('cyl', '#a8693a', [x, y + 1, z], [0.4, 2, 0.4]));
  const m = BM.mesh(d); m.material = BM.vox; m.receiveShadow = true; candyWorld.add(m);
}
const clouds = new THREE.Mesh(BM.merge([[-30, 17, -48], [28, 21, -55], [-52, 12, -20], [54, 14, -18], [-24, -14, 24], [30, -16, 18], [0, -22, 34], [-44, -18, -6], [46, -20, -8]].flatMap(([x, y, z]) => [[0, 0, 0, 5], [5, -0.8, 0.5, 3.6], [-5, -1, 0, 3.8], [2, 1.8, -1, 3.4]].map(q => P('low', '#ffffff', [x + q[0], y + q[1], z + q[2]], [q[3], q[3] * 0.68, q[3] * 0.8])))), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }));
scene.add(clouds);
{ const s = new THREE.Mesh(BM.geo.box, new THREE.MeshBasicMaterial({ color: '#fff3a8', fog: false })); s.scale.setScalar(16); s.position.set(-70, 62, -130); s.lookAt(0, 0, 0); scene.add(s); }

const beds = BM.TRAMPOLINES.map(t => { const m = new THREE.Mesh(BM.geo.cyl, new THREE.MeshStandardMaterial({ color: '#ffd02e', roughness: 0.5 })); m.position.set(t.x, 0.4, t.z); m.scale.set(t.r * 0.93, 0.08, t.r * 0.93); m.receiveShadow = true; candyWorld.add(m); return m; });
const crystal = new THREE.Mesh(BM.geo.oct, new THREE.MeshStandardMaterial({ color: '#c08bff', emissive: '#a13cff', emissiveIntensity: 0.45, roughness: 0.15, flatShading: true }));
crystal.scale.set(0.9, 1.6, 0.9); crystal.castShadow = true; candyWorld.add(crystal);
const fallTex = canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#6fd3ff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = ['#ffffffb0', '#b8ecff', '#4fbdf2'][i % 3]; const X = Math.random() * w, y = Math.random() * h, l = 30 + Math.random() * 80; for (const o of [0, -h]) x.fillRect(X, y + o, 3 + Math.random() * 5, l); } });
fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping;
const fall = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 6.6, 1, 1), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
fall.position.set(BM.WATERFALL.x, 3.2, BM.WATERFALL.z); candyWorld.add(fall);

const candies = new BM.Candies(candyWorld);

/* ---------- Іскорки ---------- */
const N = 160, sparkMesh = new THREE.InstancedMesh(BM.geo.low, new THREE.MeshBasicMaterial(), N), sparks = Array.from({ length: N }, () => ({ life: 0 }));
sparkMesh.frustumCulled = false; scene.add(sparkMesh); let sparkI = 0;
const dummy = new THREE.Object3D(), tint = new THREE.Color();
for (let i = 0; i < N; i++) sparkMesh.setColorAt(i, tint.set('#fff'));
const burst = (x, y, z, color, n, force) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, f = force * (0.5 + Math.random() * 0.5); Object.assign(sparks[sparkI], { x, y, z, vx: Math.cos(a) * f, vy: f * (0.5 + Math.random()), vz: Math.sin(a) * f, life: 0.7 }); sparkMesh.setColorAt(sparkI, tint.set(Array.isArray(color) ? color[i % color.length] : color)); sparkI = (sparkI + 1) % N; } sparkMesh.instanceColor.needsUpdate = true; };
const updateSparks = dt => { sparks.forEach((s, i) => { if (s.life > 0) { s.life -= dt; s.vy -= 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; dummy.position.set(s.x, s.y, s.z); } dummy.scale.setScalar(Math.max(0.0001, s.life * 0.24)); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); sparkMesh.setMatrixAt(i, dummy.matrix); }); sparkMesh.instanceMatrix.needsUpdate = true; };
const CONFETTI = ['#ff3f8e', '#ffd02e', '#28b4ff', '#8d4bff', '#19c37d'];

/* ---------- Звук ---------- */
let ac;
const tone = (f, t = 0, d = 0.12, type = 'triangle', v = 0.13, to) => {
  if (opt.mute || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
};
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} };
const sfx = {
  candy: n => tone(520 + (n % 10) * 45, 0, 0.09), gold: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.06, 0.14)),
  bounce: () => tone(180, 0, 0.32, 'sine', 0.25, 760), eat: () => { tone(330, 0, 0.12, 'square', 0.07, 660); tone(880, 0.12, 0.18); },
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.16)), tick: () => tone(660, 0, 0.1), go: () => tone(1047, 0, 0.35),
  win: () => [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, i * 0.13, 0.22))
};

/* ---------- Герої ---------- */
const heroes = BM.HEROES.map((h, i) => {
  const g = BM.buildHero(h); scene.add(g);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.9, 36), new THREE.MeshBasicMaterial({ color: h.color, transparent: true, opacity: 0.95 }));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 16), new THREE.MeshStandardMaterial({ color: '#d5f4ff', transparent: true, opacity: 0.4, roughness: 0.05, depthWrite: false }));
  bubble.position.y = 1; bubble.visible = false; g.add(bubble);
  const tag = document.createElement('div'); tag.hidden = true; $('tags').append(tag);
  return { h, i, g, ring, bubble, tag, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ix: 0, iz: 0, n: 0, scale: 1, shown: 1, yaw: 0, active: false, alive: false, bot: false };
});

/* портрети героїв для карток і лічильників */
{
  const S = 160, s2 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 20), rt = new THREE.WebGLRenderTarget(S, S, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  s2.add(new THREE.HemisphereLight('#fff', '#d8c8ff', 2.6)); const l = new THREE.DirectionalLight('#fff', 2); l.position.set(-2, 4, 5); s2.add(l);
  cam.position.set(0.25, 1.85, 4.2); cam.lookAt(0, 1.62, 0);
  const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  for (const p of heroes) {
    s2.add(p.g); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s2, cam);
    const b = new Uint8Array(S * S * 4); renderer.readRenderTargetPixels(rt, 0, 0, S, S, b);
    const im = x.createImageData(S, S); for (let y = 0; y < S; y++) im.data.set(b.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
    x.putImageData(im, 0, 0); p.pic = c.toDataURL(); scene.add(p.g);
  }
  renderer.setRenderTarget(null); rt.dispose();
}

/* ---------- Меню ---------- */
const MENU_Z = 19.5;
let state = 'menu', time = 0, left = 0, elapsed = 0, countdown = 0, endWait = 0, paused = false, players = [];
$('cards').innerHTML = heroes.map(p => `<button class="card" data-id="${p.h.id}" style="--c:${p.h.color}"><img src="${p.pic}" alt=""><strong>${p.h.name}</strong><small>${p.h.keysText}</small></button>`).join('');
const paintMenu = () => {
  document.querySelectorAll('.card').forEach(c => c.setAttribute('aria-pressed', opt.play.includes(c.dataset.id)));
  $('bots').checked = opt.bots; $('back').checked = opt.back; $('mute').classList.toggle('off', opt.mute);
  $('start').disabled = false;
};
$('cards').onclick = e => {
  const c = e.target.closest('.card'); if (!c) return; wake(); sfx.tick();
  const id = c.dataset.id;
  opt.play = opt.play.includes(id) ? opt.play.filter(x => x !== id) : [...opt.play, id];
  if (!opt.play.length) { opt.play = [id]; $('ask').textContent = 'Потрібен хоча б один гравець'; } else $('ask').textContent = 'Хто грає? Обери від 1 до 4 героїв';
  save(); paintMenu();
};
$('bots').onchange = e => { opt.bots = e.target.checked; save(); };
$('back').onchange = e => { opt.back = e.target.checked; save(); };
$('mute').onclick = () => { opt.mute = !opt.mute; wake(); save(); paintMenu(); };

const toast = t => { const e = $('toast'); e.textContent = t; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); };

const hideAll = () => { for (const id of ['menu', 'map', 'intro', 'won', 'hud', 'goal', 'jump', 'dance', 'purse', 'tomap', 'way', 'stick', 'closet', 'radar', 'task', 'results', 'paused']) $(id).hidden = true; $('mute').hidden = false; $('toast').classList.remove('show'); };
const toMenu = () => {
  state = 'menu'; paused = false; players = []; hideAll(); $('menu').hidden = false; $('count').textContent = ''; candyWorld.visible = true;
  heroes.forEach((p, i) => { Object.assign(p, { active: false, alive: false, x: (i - 1.5) * 2.1, y: 0, z: MENU_Z, n: 0, scale: 1, shown: 1, yaw: (1.5 - i) * 0.12 }); p.g.visible = true; p.bubble.visible = p.ring.visible = false; p.tag.hidden = true; BM.setCostume(p.g, 0); });
};

const START = [[-6, 6], [6, 6], [-6, -5], [6, -5]];
const startRound = () => {
  wake(); if (document.activeElement) document.activeElement.blur();
  players = [];
  heroes.forEach((p, i) => {
    const human = opt.play.includes(p.h.id), on = human || opt.bots;
    Object.assign(p, { active: on, alive: on, bot: !human, x: START[i][0], z: START[i][1], y: 0, vx: 0, vy: 0, vz: 0, ix: 0, iz: 0, n: 0, scale: 1, shown: 1, yaw: 0, safe: 0, gone: 0, level: 0, eaten: 0, think: Math.random() * 0.4, goal: null, mood: null, dance: 0, air: false, jumpReq: 0 });
    p.g.visible = on; p.bubble.visible = false; p.tag.hidden = !on; BM.setCostume(p.g, 0);
    if (on) players.push(p); if (human) BM.dress(p.g, opt.wear);
  });
  candies.reset();
  left = C.roundTime; elapsed = 0; countdown = 3; state = 'count'; paused = false; endWait = 0;
  $('chips').innerHTML = players.map(p => `<div class="chip" id="chip-${p.h.id}" style="--c:${p.h.color}"><img src="${p.pic}" alt="${p.h.name}"><div><span>${p.h.name}</span> <b>0</b></div></div>`).join('');
  hideAll(); $('hud').hidden = false; $('timer').hidden = $('chips').hidden = false; $('timer').textContent = C.roundTime; $('timer').classList.remove('hurry');
  $('count').textContent = 3; sfx.tick(); Object.assign(look, { yaw: 0, pitch: 0.42, idle: 9 }); tpD = 0; sticks.clear(); drawStick();
  const one = !!soloMan(); $('jump').hidden = $('dance').hidden = $('radar').hidden = !one; document.body.classList.remove('inpanel', 'busy'); if (one) toast('Стрибай, щоб утекти!');
};
const chip = p => { const e = $('chip-' + p.h.id); if (e) { e.querySelector('b').textContent = p.n; e.classList.toggle('out', !p.alive); } };

const addCandies = (p, n) => {
  p.n += n; p.scale = BM.scaleFor(p.n); chip(p);
  const lv = Math.min(4, Math.floor(p.n / 10));
  if (lv > p.level) {
    p.level = lv; BM.setCostume(p.g, lv); if (!p.bot) BM.wearParts(p.g); burst(p.x, p.y + 2 * p.scale, p.z, CONFETTI, 22, 6);
    if (!p.bot) { sfx.level(); toast(`${p.h.name}: ${BM.COSTUME_NAMES[lv - 1]}!`); }
  }
};
const catchHero = (big, small) => {
  small.alive = false; small.vx = small.vz = small.vy = 0; small.gone = 0.001; small.back = opt.back ? C.comeBack : 0; small.bubble.visible = true;
  big.eaten++; addCandies(big, C.eatBonus); chip(small); sfx.eat(); burst(small.x, 1.5, small.z, '#ffffff', 18, 6);
  toast(`${big.h.name} спіймала ${small.h.gen}!`);
};

const finish = why => {
  state = 'end'; endWait = 1.6; BM.reward(0, players.some(p => !p.bot && BM.rank(players)[0].n === p.n) ? 3 : 2); sfx.win(); for (const id of ['stick', 'jump', 'dance', 'radar']) $(id).hidden = true;
  { const me = BM.rank(players).filter(r => !r.p.bot)[0], pay = me ? [30, 20, 15, 10][me.place - 1] : 0; if (pay) BM.earn(pay); $('pay').textContent = `+${pay} монет`; }
  const rows = BM.rank(players), first = rows.filter(r => r.place === 1).map(r => r.p);
  first.forEach(p => burst(p.x, 3, p.z, CONFETTI, 40, 9));
  toast('Кінець раунду!');
  $('winner').textContent = first.length > 1 ? `Нічия! Перше місце: ${first.map(p => p.h.name).join(', ')}` : `Перемогла ${first[0].h.name}!`;
  $('why').textContent = why;
  $('table').innerHTML = rows.map(({ p, place }) => `<li class="${place === 1 ? 'first' : ''}"><b>${place}</b><img src="${p.pic}" alt=""><span>${p.h.name}<small>${p.bot ? 'комп’ютер' : 'гравець'}${p.eaten ? `, спіймала: ${p.eaten}` : ''}</small></span><b>${p.n}</b></li>`).join('');
  players.forEach(p => { p.ix = p.iz = 0; });
};

$('again').onclick = startRound;
const setPause = v => { if (state !== 'play' && state !== 'count' && state !== 'adv') return; paused = v; $('paused').hidden = !v; if (v) { paintQ(); sticks.clear(); drawStick(); } if (!v && document.activeElement) document.activeElement.blur(); };
$('pause').onclick = () => setPause(true); $('resume').onclick = () => { wake(); setPause(false); };
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });

/* ---------- Керування ---------- */
const down = new Set(), used = new Set(BM.HEROES.flatMap(h => h.keys));
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) setPause(!paused); return; }
  if (used.has(e.code) && state !== 'menu' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); down.add(e.code); }
});
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => down.clear());

/* палець або миша: джойстик з'являється там, де торкнулися; двоє гравців ділять екран навпіл */
const sticks = new Map(), view = $('view'), look = { yaw: 0, pitch: 0.42, idle: 9 };
view.addEventListener('pointerdown', e => {
  if (state !== 'play' && state !== 'count' && state !== 'adv') return; wake();
  const humans = players.filter(p => !p.bot), who = humans.length > 1 && e.clientX > innerWidth / 2 ? 1 : 0;
  if (humans.length === 1 && e.clientX > innerWidth * 0.5) { try { view.setPointerCapture(e.pointerId); } catch {} for (const [k, s] of sticks) if (s.look) sticks.delete(k); sticks.set(e.pointerId, { look: true, lx: e.clientX, ly: e.clientY, x: 0, y: 0 }); return; }
  try { view.setPointerCapture(e.pointerId); } catch {}
  for (const [k, s] of sticks) if (!s.look && s.who === humans[who]) sticks.delete(k); // старий дотик, який система загубила
  sticks.set(e.pointerId, { who: humans[who], x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); drawStick();
});
view.addEventListener('pointermove', e => {
  const s = sticks.get(e.pointerId); if (!s) return;
  if (s.look) { look.yaw -= (e.clientX - s.lx) * 0.0085; look.pitch = Math.max(0.12, Math.min(1.15, look.pitch + (e.clientY - s.ly) * 0.005)); s.lx = e.clientX; s.ly = e.clientY; look.idle = 0; return; }
  let dx = e.clientX - s.x0, dy = e.clientY - s.y0; const d = Math.hypot(dx, dy), m = 54;
  if (d > m) { s.x0 += dx * (1 - m / d); s.y0 += dy * (1 - m / d); dx *= m / d; dy *= m / d; }
  s.x = dx / m; s.y = dy / m; drawStick();
});
for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, e => { if (!e.touches.length && sticks.size) { sticks.clear(); drawStick(); } });
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(ev, e => { sticks.delete(e.pointerId); drawStick(); });
const drawStick = () => { const s = [...sticks.values()].find(q => !q.look), e = $('stick'); e.classList.toggle('ghost', !s); e.hidden = !s && !(state !== 'end' && soloMan()); if (!s) { e.style.left = e.style.top = ''; e.firstElementChild.style.transform = ''; } if (s) { e.style.left = s.x0 + 'px'; e.style.top = s.y0 + 'px'; e.firstElementChild.style.transform = `translate(${s.x * 40}px,${s.y * 40}px)`; } };

const readHuman = p => {
  let sets = [p.h.keys]; if (opt.play.length === 1) sets = [p.h.keys, BM.HEROES[0].keys, BM.HEROES[1].keys]; // сам гравець може грати і WASD, і стрілками
  let x = 0, z = 0;
  for (const [u, d, l, r] of sets) { z += down.has(d) - down.has(u); x += down.has(r) - down.has(l); }
  for (const s of sticks.values()) if (s.who === p && Math.hypot(s.x, s.y) > 0.15) { x += s.x; z += s.y; }
  const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; } p.ix = x; p.iz = z;
};

/* ---------- Боти ---------- */
const thinkBot = (p, dt) => {
  p.think -= dt;
  if (p.think <= 0) {
    p.think = 0.25 + Math.random() * 0.3; let flee = null, prey = null, fd = 6, pd = 7;
    if (elapsed > C.safeStart - 1) for (const q of players) if (q !== p && q.alive) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (q.scale >= p.scale * C.eatRatio && d < fd) { fd = d; flee = q; }
      if (p.scale >= q.scale * C.eatRatio && !(q.safe > 0) && d < pd) { pd = d; prey = q; }
    }
    if (flee) { const d = fd || 1, cx = -p.x / 24, cz = -p.z / 24; p.goal = { x: p.x + (p.x - flee.x) / d * 6 + cx * 5, z: p.z + (p.z - flee.z) / d * 6 + cz * 5 }; }
    else if (prey && Math.random() < 0.7) p.goal = { x: prey.x, z: prey.z };
    else { let best = null, bd = 1e9; for (const c of candies.list) { if (c.wait > 0 || c.kind === 'secret' || c.y > 2) continue; const d = Math.hypot(c.x - p.x, c.z - p.z) * (0.75 + Math.random() * 0.5); if (d < bd) { bd = d; best = c; } } p.goal = best && { x: best.x, z: best.z }; }
  }
  if (!p.goal) { p.ix = p.iz = 0; return; }
  let x = p.goal.x - p.x, z = p.goal.z - p.z; const d = Math.hypot(x, z); if (d < 0.3) { p.ix = p.iz = 0; p.think = 0; return; } x /= d; z /= d;
  for (const o of BM.OBSTACLES) { // обходить перешкоди збоку
    const ox = o.x - p.x, oz = o.z - p.z, od = Math.hypot(ox, oz), near = o.r + BM.radius(p) + 1;
    if (od < near && od < d + o.r && (ox * x + oz * z) / od > 0.3) { const s = ox * z - oz * x > 0 ? 1 : -1; x = x * 0.4 + s * oz / od * 1; z = z * 0.4 - s * ox / od * 1; const m = Math.hypot(x, z) || 1; x /= m; z /= m; break; }
  }
  p.ix = x; p.iz = z;
};

/* ---------- Крок гри ---------- */
const A_jump = () => tone(300, 0, 0.16, 'sine', 0.16, 620);
const step = dt => {
  if (state === 'adv') return BM.adv.step(dt);
  candies.update(dt);
  if (state === 'count') {
    const b = Math.ceil(countdown); countdown -= dt; const n = Math.ceil(countdown);
    if (countdown <= 0) { state = 'play'; $('count').textContent = ''; toast('Збирай цукерки!'); sfx.go(); } else if (n !== b) { $('count').textContent = n; sfx.tick(); }
    return;
  }
  if (state === 'end') { if (endWait > 0 && (endWait -= dt) <= 0) { $('results').hidden = false; $('hud').hidden = true; $('again').focus({ preventScroll: true }); } return; }
  if (state !== 'play') return;

  elapsed += dt; const was = Math.ceil(left); left = Math.max(0, left - dt); const now = Math.ceil(left);
  if (now !== was) { $('timer').textContent = now; $('timer').classList.toggle('hurry', now <= 10); if (now <= 5 && now > 0) sfx.tick(); }

  const man = soloMan();
  for (const p of players) {
    if (!p.alive) {
      p.gone += dt; p.y = Math.min(16, p.gone * p.gone * 2.2 + p.gone * 1.5);
      if (p.back && p.gone >= p.back) { const s = BM.randomSpot(2); Object.assign(p, { alive: true, x: s.x, z: s.z, y: 0, vy: 0, safe: 3, gone: 0 }); p.bubble.visible = false; p.g.visible = true; chip(p); }
      continue;
    }
    if (p.safe > 0) p.safe -= dt;
    if (p.bot) thinkBot(p, dt); else { readHuman(p); if (p === man) steer(p, dt); }
    if (p.jumpReq > 0) p.jumpReq -= dt;
    if (p.dance > 0) { p.dance -= dt; p.mood = 'cheer'; if (p.dance <= 0 || Math.hypot(p.ix, p.iz) > 0.2) { p.dance = 0; p.mood = null; } }
    const ev = BM.movePlayer(p, dt); if (ev === 'jump') A_jump();
    if (ev === 'bounce') { if (!p.bot) sfx.bounce(); burst(p.x, 0.6, p.z, '#ffd02e', 8, 4); }
    for (const c of candies.collect(p)) {
      addCandies(p, candies.value(c)); burst(c.x, c.y, c.z, '#' + c.color.getHexString(), c.kind === 'normal' ? 5 : 16, c.kind === 'normal' ? 3 : 6);
      if (!p.bot) c.kind === 'normal' ? sfx.candy(p.n) : sfx.gold();
      if (c.kind === 'secret') toast(`${p.h.name}: секретна цукерка, +${C.secretValue}!`);
    }
  }
  for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) {
    const a = players[i], b = players[j]; if (!a.alive || !b.alive) continue;
    const r = BM.meet(a, b, elapsed > C.safeStart); if (r) catchHero(r[0], r[1]);
  }
  const alive = players.filter(p => p.alive);
  if (left <= 0) finish('Час вийшов.');
  else if (!opt.back && players.length > 1 && alive.length === 1) finish(`${alive[0].h.name} спіймала всіх, хто лишався.`);
  else if (!opt.back && !alive.some(p => !p.bot)) finish(players.filter(p => !p.bot).length > 1 ? 'Усіх гравців спіймали. Спробуйте ще!' : 'Тебе спіймали. Спробуй ще раз!');
};

/* ---------- Малювання ---------- */
const camPos = new V3(0, 8, 20), camAt = new V3(0, 1, 0), wantPos = new V3(), wantAt = new V3(), tmp = new V3();
/* одна людина грає: камера за спиною, джойстик, стрибок. Однаково на всіх рівнях */
const soloMan = () => { if (state === 'menu') return null; const h = players.filter(p => !p.bot); return h.length === 1 ? h[0] : null; };
let tpD = 0;
const HIGH = { lolly: 5.6, rock: 8, gum: 1.8, crystal: 4.6 };
const candyView = (p, pos, at, asp) => {
  const tall = asp < 0.8, full = (tall ? 12.5 : 10.5) * (0.72 + p.shown * 0.3), sx = Math.sin(look.yaw), sz = Math.cos(look.yaw), cp = Math.cos(look.pitch), sp = Math.sin(look.pitch); let d = full;
  for (const o of BM.OBSTACLES) { const dx = o.x - p.x, dz = o.z - p.z, t = dx * sx + dz * sz; if (t < 1 || t > full * cp + 2.4) continue; if (Math.abs(dx * sz - dz * sx) < o.r + (o.kind === 'lolly' ? 1.9 : 0.9) && t * sp / cp + 1 < HIGH[o.kind]) d = Math.min(d, Math.max(4.5 * p.shown, (t - o.r - (o.kind === 'lolly' ? 1.7 : 0.6)) / cp)); }
  tpD = tpD ? tpD + (d - tpD) * 0.12 : d; const y = 1.2 + p.shown * 0.9 + p.y * 0.55; at.set(p.x, y, p.z); pos.set(p.x + sx * cp * tpD, y + sp * tpD, p.z + sz * cp * tpD);
};
/* рух відносно камери; камера м'яко довертається за героєм */
const steer = (p, dt) => { const s = Math.sin(look.yaw), c = Math.cos(look.yaw), x = p.ix, z = p.iz; look.idle += dt; if (look.idle > 0.8) look.yaw -= x * 1.15 * dt; p.ix = x * c + z * s; p.iz = -x * s + z * c; };
/* радар: хто де. Червоний небезпечний, зеленого можна ловити, жовте — золоті цукерки */
const radar = (me) => {
  const cv = $('radar'), S = 180, x = cv.getContext('2d'), k = 78 / C.arenaR, s = Math.sin(look.yaw), c = Math.cos(look.yaw), pt = (a, b) => [S / 2 + (a * c - b * s) * k, S / 2 + (a * s + b * c) * k]; if (cv.width !== S) cv.width = cv.height = S;
  x.clearRect(0, 0, S, S); x.fillStyle = '#7ed957d9'; x.strokeStyle = '#33197a'; x.lineWidth = 8; x.beginPath(); x.arc(S / 2, S / 2, 84, 0, 7); x.fill(); x.stroke();
  const dot = (a, b, r, f) => { const q = pt(a, b); x.fillStyle = f; x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.fill(); };
  for (const t of BM.TRAMPOLINES) dot(t.x, t.z, 8, '#8d4bff'); for (const q of candies.list) if (q.kind === 'gold' && q.wait <= 0) dot(q.x, q.z, 6, '#ffc400');
  x.lineWidth = 4; for (const p of players) if (p !== me && p.alive) { dot(p.x, p.z, 8 + p.scale * 3, p.scale >= me.scale * C.eatRatio ? '#ff1f3d' : me.scale >= p.scale * C.eatRatio ? '#0fae3d' : '#ffffff'); x.stroke(); }
  if (me.alive) { const q = pt(me.x, me.z), a = me.yaw - look.yaw; x.save(); x.translate(q[0], q[1]); x.rotate(-a + Math.PI); x.fillStyle = me.h.color; x.beginPath(); x.moveTo(0, -17); x.lineTo(12, 13); x.lineTo(-12, 13); x.closePath(); x.fill(); x.stroke(); x.restore(); }
};
const setFov = v => { if (camera.fov !== v) { camera.fov = v; camera.updateProjectionMatrix(); } };
const placeCamera = dt => {
  let quick = 4.5; const man = soloMan(); if (!man) setFov(45);
  const asp = camera.aspect, tan = Math.tan(camera.fov * Math.PI / 360);
  if (state === 'menu') {
    // герої стоять на краю острова, а зображення зсунуте так, щоб вони були між назвою та панеллю
    const side = innerHeight <= 560 && innerWidth > 640, m = $('menu'), W = innerWidth, Hh = innerHeight;
    const top = side ? 0 : m.firstElementChild.getBoundingClientRect().bottom, bot = side ? Hh : m.lastElementChild.getBoundingClientRect().top;
    const d = Math.max(9, (side ? 20 : 9) / (2 * tan * asp), 2.6 * Hh / (Math.max(60, bot - top) * 2 * tan));
    wantAt.set(0, 1.25, MENU_Z); wantPos.set(0, 1.25 + d * 0.16, MENU_Z + d);
    camera.setViewOffset(W, Hh, side ? W * 0.27 : 0, Hh / 2 - (top + bot) / 2, W, Hh);
  } else if (state === 'adv' && players.length === 1) {
    camera.clearViewOffset(); BM.adv.view(wantPos, wantAt, asp); quick = 14; setFov(58);
  } else if (man) {
    camera.clearViewOffset(); candyView(man, wantPos, wantAt, asp); quick = 14; setFov(58);
  } else {
    camera.clearViewOffset();
    const t = players.filter(p => !p.bot && (p.alive || p.gone < 1.2)), f = t.length ? t : players;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, s = 1;
    for (const p of f) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); s = Math.max(s, p.shown); }
    const pad = 9 + s * 2.6, d = Math.max((16 + s * 2.5) * (asp < 0.8 ? (state === 'adv' ? 1.5 : 1.3) : 1), (x1 - x0 + pad) / (2 * tan * asp), ((z1 - z0) * 0.85 + pad) / (2 * tan));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, up = state === 'adv' ? BM.adv.camY() : f.length === 1 ? Math.min(6, f[0].alive ? f[0].y : 0) * 0.45 : 0;
    wantAt.set(cx, 1 + up, cz); wantPos.set(cx, 1 + up + d * 0.76, cz + d * 0.65);
  }
  const k = dt ? 1 - Math.exp(-dt * quick) : 1; camPos.lerp(wantPos, k); camAt.lerp(wantAt, k); camera.position.copy(camPos); camera.lookAt(camAt);
};
const draw = dt => {
  time += dt; fallTex.offset.y = time * 0.7 % 1; clouds.position.x = Math.sin(time * 0.05) * 6;
  crystal.position.set(0, 2.9 + Math.sin(time * 1.5) * 0.18, 0); crystal.rotation.y = time * 0.8;
  BM.TRAMPOLINES.forEach((t, i) => { t.hit = Math.max(0, (t.hit || 0) - dt * 2.5); beds[i].position.y = 0.4 - Math.sin(t.hit * 9) * t.hit * 0.25; });
  candies.draw(state === 'menu' ? 14 : 99); updateSparks(dt);
  const solo = players.filter(p => !p.bot).length === 1 ? players.find(p => !p.bot) : null;
  const man3 = state === 'adv' ? null : soloMan(); if (man3 && (state === 'play' || state === 'count')) radar(man3);
  const best = state === 'end' ? Math.max(...players.map(p => p.n)) : -1;
  for (const p of heroes) {
    if (!p.g.visible) continue;
    p.shown += (p.scale - p.shown) * Math.min(1, dt * 6);
    const sp = Math.hypot(p.vx, p.vz);
    if (state !== 'menu') { const want = state === 'end' || state === 'count' ? (man3 === p ? look.yaw + (state === 'count' ? Math.PI : 0) : 0) : sp > 0.6 ? Math.atan2(p.vx, p.vz) : p.yaw; let dy = (want - p.yaw) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2; p.yaw += dy * Math.min(1, dt * 11); }
    const out = p.active && !p.alive, mood = p.mood || (out || (state === 'adv' ? p.air : p.y > 0.3) ? 'air' : state === 'end' ? (p.n === best ? 'cheer' : 'idle') : (state === 'play' || state === 'adv') && sp > 0.6 ? 'run' : 'idle');
    BM.animateHero(p.g, dt, mood, sp);
    if (out) p.g.rotation.set(0, p.yaw + p.gone * 2, Math.sin(p.gone * 2) * 0.3); else p.g.rotation.set(0, p.yaw, 0);
    p.g.position.set(p.x, p.y, p.z); p.g.scale.setScalar(p.shown * (p.safe > 0 && Math.sin(time * 18) > 0 ? 0.94 : 1));
    if (out && p.y >= 15.9) { p.g.visible = false; }
    // коло під ногами: у грі наодинці показує, хто небезпечний, а кого можна ловити
    const show = p.active && p.alive && state !== 'menu'; p.ring.visible = show;
    if (show) {
      let c = p.h.color; if (solo && p !== solo && solo.alive) c = p.scale >= solo.scale * C.eatRatio ? '#ff1f3d' : solo.scale >= p.scale * C.eatRatio ? '#17d34f' : '#ffffff';
      p.ring.material.color.set(c); p.ring.position.set(p.x, state === 'adv' ? p.gy + 0.05 : 0.04, p.z); p.ring.scale.setScalar(p.shown * 1.05);
    }
    p.tag.hidden = !show || p === soloMan();
    if (show) { tmp.set(p.x, p.y + 2.45 * p.shown, p.z).project(camera); p.tag.textContent = state === 'adv' ? p.h.name : p.h.name + ' ' + p.n; p.tag.style.transform = `translate(${(tmp.x + 1) / 2 * innerWidth}px,${(1 - tmp.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
  }
  placeCamera(dt); camera.updateMatrixWorld(); if (state === 'adv') BM.adv.overlay(camera); renderer.render(scene, camera);
};
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

/* ---------- Доступ для карти та рівнів 2–10 (levels.js, adventures.js) ---------- */
BM.app = {
  $, scene, sky, sun, candyWorld, heroes, opt, save, toast, burst, sfx, tone, wake, canvasTex, hideAll, toMenu, startRound, readHuman, CONFETTI,
  soloMan, look, down, clearInput() { sticks.clear(); down.clear(); drawStick(); },
  get players() { return players; }, set players(v) { players = v; },
  get state() { return state; }, set state(v) { state = v; paused = false; }
};

/* ---------- Цикл ---------- */
const H = 1 / 60; let last = 0, acc = 0;
/* якість графіки: 0 висока … 3 економна. Сама знижується, якщо телефон не встигає */
const Q = [[2, 2048, 1, 1], [1.5, 1024, 1, 2], [1.15, 512, 1, 3], [0.9, 512, 0, 1]], QN = ['висока', 'середня', 'легка', 'економна'];
let q = Math.min(3, saved.q !== undefined ? saved.q : matchMedia('(pointer:coarse)').matches ? 1 : 0), fps = 60, slow = 0, tick = 0;
const setQ = v => {
  q = opt.q = v; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q[q][0])); renderer.shadowMap.autoUpdate = Q[q][3] === 1; sun.castShadow = !!Q[q][2];
  if (sun.shadow.mapSize.x !== Q[q][1]) { sun.shadow.mapSize.set(Q[q][1], Q[q][1]); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } renderer.shadowMap.needsUpdate = true; resize();
};
const paintQ = () => { $('qual').textContent = `Графіка: ${QN[q]} (${Math.round(fps)} кадрів/с)`; };
$('qual').onclick = () => { setQ((q + 1) % 4); save(); paintQ(); };
const watch = ms => { // середній час кадру; 1,5 с повільніше за 28 мс — крок униз
  if (ms <= 0 || ms > 400) return; fps += (1000 / ms - fps) * 0.05; if (state === 'menu') return; slow = ms > 28 ? slow + Math.min(ms, 60) : Math.max(0, slow - ms * 2); if (slow > 1500 && q < 3) { slow = 0; setQ(q + 1); save(); }
};
let fails = 0;
const frame = t => {
  requestAnimationFrame(frame); const ms = t - last, dt = Math.min(0.1, ms / 1000 || 0); last = t; if (paused) return; watch(ms); acc = Math.min(acc + dt, 0.1);
  try { while (acc >= H) { acc -= H; step(H); } if (!renderer.shadowMap.autoUpdate && tick++ % Q[q][3] === 0) renderer.shadowMap.needsUpdate = true; draw(dt); if (fails > 0) fails -= 0.01; }
  catch (e) { console.error(e); acc = 0; if (++fails > 5) { fails = 0; toast('Ой! Повертаємося до хабу'); BM.adv.toHub(); } }
};
/* якщо iPhone забрав у гри графічну пам'ять, показуємо кнопку замість застиглої картинки */
$('view').addEventListener('webglcontextlost', e => { e.preventDefault(); $('lost').hidden = false; }); $('reload').onclick = () => location.reload();
setQ(q); paintMenu(); toMenu(); placeCamera(0); camPos.copy(wantPos); camAt.copy(wantAt); requestAnimationFrame(frame);

/* для перевірок: BM.debug.step(1/60), BM.debug.heroes */
BM.debug = { renderer, step, draw, heroes, candies, opt, get state() { return state; }, get left() { return left; } };
}
