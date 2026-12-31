/* Хаб із порталами, монети, гардероб, досягнення, музика */
{
const A = BM.app, $ = A.$, P = BM.part, opt = A.opt, PI = Math.PI;

/* ---------- Монети й досягнення ---------- */
BM.paintCoins = () => { $('purse').lastElementChild.textContent = opt.coins; };
BM.earn = n => { opt.coins += n; BM.stat('coins', n); A.save(); BM.paintCoins(); const p = $('purse'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); };
const BADGES = {
  first: ['💎', 'Перший кристал'], three: ['🔥', 'Три кристали'], all: ['🌟', 'Рятівниця світу: десять кристалів'], rich: ['🪙', 'Скарбничка: 100 монет'], style: ['🎩', 'Перша обновка'],
  dance: ['💃', 'Зірка танцполу: п’ять танців'], stars: ['⭐', 'Три зірки за рівень'], fly: ['🕊️', 'Небесний світ без падінь']
};
BM.badge = id => {
  if (opt.ach.includes(id)) return; opt.ach.push(id); A.save(); const b = $('badge'); b.querySelector('.em').textContent = BADGES[id][0]; b.querySelector('b').textContent = BADGES[id][1];
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); [659, 784, 988, 1319].forEach((f, i) => A.tone(f, i * 0.09, 0.2, 'square', 0.06));
};
BM.stat = (k, n) => { const s = opt.stat; s[k] = (s[k] || 0) + n; if (s.coins >= 100) BM.badge('rich'); if (s.dance >= 5) BM.badge('dance'); if (s.stars3 >= 1) BM.badge('stars'); };
const oldReward = BM.reward; BM.reward = (i, s) => { oldReward(i, s); const n = Object.keys(opt.crystals).length; if (n >= 1) BM.badge('first'); if (n >= 3) BM.badge('three'); if (n >= 10) BM.badge('all'); };
BM.badgeList = () => `<b>Досягнення: ${opt.ach.length} з ${Object.keys(BADGES).length}</b><div>` + Object.entries(BADGES).map(([k, v]) => `<span class="em ${opt.ach.includes(k) ? '' : 'dim'}" title="${v[1]}">${v[0]}</span>`).join('') + '</div>';

/* ---------- Гардероб ---------- */
const star5 = (c, r, y, z) => [0, 1, 2, 3, 4].map(i => P('cone', c, [Math.sin(i * 1.257) * r, y + Math.cos(i * 1.257) * r, z], [r * 0.6, r * 1.4, 0.05], [0, 0, -i * 1.257]));
const ITEMS = [
  { id: 'cap', slot: 'hat', e: '🧢', n: 'Кепка', c: 20, on: 'head', f: h => [P('ball', h, [-0.06, 0.92, 0], [0.5, 0.3, 0.5]), P('box', h, [-0.06, 0.88, 0.52], [0.62, 0.07, 0.42]), P('ball', '#ffffff', [-0.06, 1.2, 0], 0.07)] },
  { id: 'cat', slot: 'hat', e: '🐱', n: 'Котячі вушка', c: 30, on: 'head', f: () => [-1, 1].flatMap(s => [P('cone', '#2b1f3d', [s * 0.34, 1.12, 0], [0.2, 0.42, 0.13], [0, 0, s * -0.2]), P('cone', '#ff8cc6', [s * 0.34, 1.1, 0.07], [0.12, 0.27, 0.1], [0, 0, s * -0.2])]) },
  { id: 'phones', slot: 'hat', e: '🎧', n: 'Навушники', c: 45, on: 'head', f: () => [P('ring', '#2b1f3d', [0, 0.5, 0], [0.66, 0.66, 0.6]), P('cyl', '#28e0ff', [-0.66, 0.42, 0], [0.24, 0.16, 0.24], [0, 0, PI / 2]), P('cyl', '#28e0ff', [0.66, 0.42, 0], [0.24, 0.16, 0.24], [0, 0, PI / 2])] },
  { id: 'wizard', slot: 'hat', e: '🧙', n: 'Капелюх чарівниці', c: 60, on: 'head', f: () => [P('cyl', '#5a2fd6', [-0.05, 0.94, 0], [0.75, 0.07, 0.75]), P('cone', '#5a2fd6', [-0.05, 1.5, -0.04], [0.44, 1.15, 0.44], [-0.12, 0, 0.08]), P('cyl', '#ffd02e', [-0.05, 1.04, 0], [0.45, 0.13, 0.45])] },
  { id: 'crown', slot: 'hat', e: '👑', n: 'Корона', c: 120, part: 3 },
  { id: 'shades', slot: 'face', e: '😎', n: 'Окуляри', c: 25, part: 1 },
  { id: 'cape', slot: 'back', e: '🦸', n: 'Плащ', c: 35, part: 0 },
  { id: 'wings', slot: 'back', e: '🪽', n: 'Крильця', c: 80, part: 2 },
  { id: 'rocket', slot: 'back', e: '🚀', n: 'Ракетний ранець', c: 100, on: 'body', f: () => [-1, 1].flatMap(s => [P('cyl', '#dfe4f2', [s * 0.24, 0.85, -0.72], [0.18, 0.7, 0.18]), P('cone', '#ff3f5e', [s * 0.24, 1.34, -0.72], [0.19, 0.3, 0.19]), P('cone', '#ffb52e', [s * 0.24, 0.36, -0.72], [0.14, 0.36, 0.14], [PI, 0, 0])]) },
  { id: 'gold', slot: 'trail', e: '✨', n: 'Золотий слід', c: 40, cols: ['#ffd02e', '#fff3a8'] },
  { id: 'love', slot: 'trail', e: '💗', n: 'Рожевий слід', c: 40, cols: ['#ff5fa8', '#ffb0d8'] },
  { id: 'rainbow', slot: 'trail', e: '🌈', n: 'Веселковий слід', c: 90, cols: ['#ff4b4b', '#ff9d2e', '#ffe14d', '#3ccf6a', '#2fa4ff', '#8d4bff'] }
], item = id => ITEMS.find(i => i.id === id);
BM.dress = (g, wear) => {
  const u = g.userData; (u.extra || []).forEach(m => { m.parent.remove(m); m.geometry.dispose(); }); u.extra = []; u.costume.forEach(c => { c.visible = false; });
  for (const id of Object.values(wear)) { const t = item(id); if (!t) continue; if (t.part !== undefined) u.costume[t.part].visible = true; else if (t.f) { const m = BM.mesh(t.f(A.heroes.find(h => h.g === g).h.color)); u[t.on].add(m); u.extra.push(m); } }
};
BM.wearParts = g => { for (const id of Object.values(opt.wear)) { const t = item(id); if (t && t.part !== undefined) g.userData.costume[t.part].visible = true; } };
let trailT = 0; BM.trail = (dt, L) => { const t = item(opt.wear.trail); trailT -= dt; if (!t || trailT > 0) return; trailT = 0.07; for (const p of L.humans) if (Math.hypot(p.vx, p.vz) > 2) A.burst(p.x, p.y + 0.35, p.z, t.cols[Math.floor(L.t * 14) % t.cols.length], 2, 1.4); };
const paintItems = () => { $('items').innerHTML = ITEMS.map(t => { const own = opt.own.includes(t.id), on = opt.wear[t.slot] === t.id; return `<button data-id="${t.id}" class="${on ? 'on' : own ? 'own' : opt.coins >= t.c ? '' : 'poor'}"><span class="em">${t.e}</span><b>${t.n}</b><small>${on ? 'Одягнено' : own ? 'Одягнути' : `<i class="c"></i>${t.c}`}</small></button>`; }).join(''); };
const dressAll = () => { const L = BM.adv.L; if (L) L.humans.forEach(p => BM.dress(p.g, opt.wear)); };
const openCloset = () => { paintItems(); $('cmsg').textContent = `У тебе ${opt.coins} монет`; $('closet').hidden = false; $('closet').scrollTop = 0; const L = BM.adv.L; L.busy = true; A.look.yaw = L.p.yaw; A.look.pitch = 0.12; L.closeup = true; };
$('items').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const t = item(b.dataset.id), own = opt.own.includes(t.id);
  if (!own) { if (opt.coins < t.c) { $('cmsg').textContent = `Ще ${t.c - opt.coins} монет. Їх багато на рівнях!`; A.tone(160, 0, 0.16, 'square', 0.1, 90); return; } opt.coins -= t.c; opt.own.push(t.id); BM.badge('style'); BM.paintCoins(); }
  if (opt.wear[t.slot] === t.id) delete opt.wear[t.slot]; else opt.wear[t.slot] = t.id;
  A.sfx.gold(); A.save(); dressAll(); paintItems(); const p = BM.adv.L.p; A.burst(p.x, p.y + 2, p.z, A.CONFETTI, 16, 4); $('cmsg').textContent = `У тебе ${opt.coins} монет`;
};
$('closetx').onclick = () => { $('closet').hidden = true; const L = BM.adv.L; if (L) { L.busy = false; L.closeup = false; A.look.pitch = 0.42; A.look.yaw += PI; } };

/* ---------- Кнопки ---------- */
$('dance').addEventListener('pointerdown', e => { e.preventDefault(); A.wake(); const L = BM.adv.L, team = L ? (L.frozen || L.busy ? [] : [...L.humans, ...L.friends]) : A.state === 'play' ? A.players.filter(p => !p.bot && p.alive) : []; if (!team.length) return; team.forEach(p => { p.dance = 2.6; }); BM.stat('dance', 1); A.save(); [523, 659, 784, 659, 880, 784].forEach((f, i) => A.tone(f, i * 0.14, 0.16, 'square', 0.05)); });
const paintSound = () => { $('snd').textContent = opt.mute ? 'Звук: вимкнено' : 'Звук: увімкнено'; };
$('snd').onclick = () => { $('mute').click(); paintSound(); }; paintSound();

/* ---------- Музика: тиха мелодія, своя для кожного світу ---------- */
const KEYS = [262, 294, 330, 262, 349, 294, 0, 220, 277, 330, 247], SCALE = [1, 1.125, 1.26, 1.5, 1.682, 2], RIFF = [0, 2, 3, 5, 4, 3, 2, 3, 0, 2, 4, 3, 1, 2, 0, -1];
BM.music = (dt, L) => { const root = KEYS[L.i + 1] === undefined ? 262 : KEYS[L.i + 1]; if (!root || opt.mute || L.frozen) return; L.mt = (L.mt || 0) + dt; const s = 0.27; if (L.mt < s) return; L.mt -= s; const k = L.mk = (L.mk || 0) + 1, n = RIFF[k % 16], bar = [1, 0.75, 0.84, 1.122][Math.floor(k / 16) % 4]; if (n >= 0 && (k * 7 + (k >> 4)) % 5) A.tone(root * SCALE[n] * bar * 2, 0, 0.22, 'triangle', 0.03); if (k % 4 === 0) A.tone(root * bar / 2, 0, 0.5, 'sine', 0.07); };

/* ---------- Хаб ---------- */
BM.HUB = {
  async run(L) {
    const R = 21, got = BM.LEVELS.map((_, i) => opt.crystals[i] || 0), count = got.filter(Boolean).length, life = count / 10;
    L.arena(R, ['#79d957', '#86e164', '#6dcc4c'], ['#a8744a', '#8a5a3a', '#ffffff', '#ff8cc6']); L.humans.forEach((p, k) => { p.z = 8; }); L.check = { x: 0, y: 0, z: 8 };
    L.noBeam = true; const path = []; for (let a = 0; a < 26; a++) { const q = a / 26 * PI * 2; path.push(P('box', a % 2 ? '#ffd3e8' : '#f7b3d3', [Math.cos(q) * 6.4, 0.03, Math.sin(q) * 6.4], [1.7, 0.08, 1.7], [0, -q, 0])); }
    // вежа кристалів
    path.push(...[[4.4, 0.7], [3.4, 1.3], [2.2, 1.9]].map(([w, y], i) => P('box', ['#d9c7f5', '#efe6ff', '#ffffff'][i], [0, y - 0.35, 0], [w, 0.7, w]))); L.obs.push({ x: 0, z: 0, r: 2.5, h: 2 });
    const main = L.add([P('oct', count >= 10 ? '#ff5fd0' : '#b9a6e8', [0, 0, 0], [1.1, 1.9, 1.1])], 0, 4.3, 0); L.tick(() => { main.rotation.y = L.t * 0.7; main.position.y = 4.3 + Math.sin(L.t * 1.6) * 0.15; });
    BM.LEVELS.forEach((l, i) => { const m = L.add([P('oct', got[i] ? l.color : '#8d86a8', [0, 0, 0], got[i] ? [0.42, 0.7, 0.42] : [0.25, 0.42, 0.25])]); L.tick(() => { const a = i / 10 * PI * 2 + L.t * 0.35; m.position.set(Math.cos(a) * 2.6, 4.1 + Math.sin(L.t * 2 + i) * 0.2, Math.sin(a) * 2.6); m.rotation.y = L.t * 2; }); });
    // портали
    const next = got.findIndex((g, i) => !g && BM.isOpen(i)), doors = BM.LEVELS.map((l, i) => {
      const a = PI + (i + 0.5) / 10 * PI, x = Math.cos(a) * 16, z = Math.sin(a) * 16, open = BM.isOpen(i), c = open ? l.color : '#8d86a8', yaw = Math.atan2(-x, -z);
      const f = L.add([P('box', c, [-1.45, 1.8, 0], [0.7, 3.6, 0.9]), P('box', c, [1.45, 1.8, 0], [0.7, 3.6, 0.9]), P('box', c, [0, 3.9, 0], [3.6, 0.7, 0.9]), P('box', '#ffffff', [0, 0.1, 0.5], [3.6, 0.22, 1.7]), P('box', '#ffffff', [-1.45, 4.5, 0], [0.7, 0.5, 0.9]), P('box', '#ffffff', [1.45, 4.5, 0], [0.7, 0.5, 0.9])], x, 0, z); f.rotation.y = yaw;
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.4), new THREE.MeshBasicMaterial({ map: swirl(l.color, open), side: THREE.DoubleSide })); s.position.set(x, 1.9, z); s.rotation.y = yaw; L.g.add(s); s.material.map.magFilter = THREE.NearestFilter;
      if (open) { s.material.map.wrapT = THREE.RepeatWrapping; L.tick(() => { s.material.map.offset.y = Math.floor(L.t * 9) / 32 % 1; }); if (Math.random() < 2) L.tick(dt => { if (Math.random() < dt * 0.7) A.burst(x, 1.5, z, l.color, 2, 2); }); }
      L.pic(open ? l.pic : '🔒', x, 6.7, z, 1.8); L.label(`${i + 1}. ${l.name}`, x, 5.3, z, 0.62, open ? l.color : '#6b638a'); if (got[i]) L.label('★'.repeat(got[i]), x, 8.1, z, 0.5, '#c77f00');
      return { x: x * 0.93, z: z * 0.93, i, r: 1.7 };
    });
    // гардероб
    path.push(P('box', '#ff7eb6', [-12, 1.6, 8], [4, 3.2, 3]), P('box', '#ffffff', [-12, 3.4, 8], [4.6, 0.4, 3.6]), P('box', '#ff7eb6', [-12, 3.9, 8], [3.4, 0.6, 2.6]), P('box', '#5a2fd6', [-10.4, 1.2, 9.52], [0.1, 0.1, 0.1]), P('box', '#33197a', [-11.4, 1.15, 9.52], [1.3, 2.3, 0.1]), P('box', '#bfe9ff', [-13, 1.8, 9.52], [1.1, 1.1, 0.1])); L.obs.push({ x: -12, z: 8, r: 2.4, h: 4 }); L.label('Гардероб', -12, 5.4, 8, 0.8, '#e3237b'); L.pic('👗', -12, 6.9, 8, 1.8);
    const closet = { x: -11, z: 11.4, closet: true, r: 1.7 };
    // батут і паркур
    path.push(P('box', '#7a35e0', [12, 0.25, 8], [4.6, 0.5, 4.6]), P('box', '#ffd02e', [12, 0.42, 8], [3.8, 0.3, 3.8])); L.plats.push({ x: 12, z: 8, hw: 2.3, hd: 2.3, y: 0.55, land: p => { p.vy = 16; p.air = true; p.on = null; A.sfx.bounce(); } }); L.coins([[12, 3.6, 8], [12, 1.8, 6.6], [12, 1.8, 9.4]]);
    L.parkour(9.2, 14.6, ['#ff7eb6', '#ffd02e', '#5cc8ff', '#a77bff', '#5fd97a']);
    for (const a of [0.08, 1.6, 2.85, 3.05]) { const q = { x: Math.cos(a) * 18.6, z: Math.sin(a) * 18.6 }; path.push(...L.tree(q.x, q.z, a > 1.5 ? '#ff9fc7' : '#3fb35a', 1)); }
    for (let i = 0; i < 26 * (0.35 + life); i++) { const a = i * 2.4, r = 8.6 + (i * 1.7) % 6; path.push(P('box', ['#ffffff', '#ffe14d', '#ff5fa8', '#b48cff'][i % 4], [Math.cos(a) * r, 0.28, Math.sin(a) * r], [0.3, 0.3, 0.3]), P('box', '#2f8a3a', [Math.cos(a) * r, 0.08, Math.sin(a) * r], [0.1, 0.3, 0.1])); }
    L.add(path);
    // хаб оживає: за рівні з'являються мешканці
    [[1, 'squirrel', 6, 11], [1, 'hedgehog', 4, 12.5], [4, 'penguin', -6, 12], [6, 'puppy', 8, 4], [7, 'hare', -7, 4.5], [9, 'chaos', -4, 7]].forEach(([i, k, x, z]) => { if (got[i]) { const n = L.npc(k, x, z); n.yaw = Math.atan2(-x, 8 - z); L.tick(dt => { n.mood = L.near(n, 3) ? 'cheer' : null; }); } });
    L.goal(count >= 10 ? 'Світ врятовано! Збирай монети й наряджайся' : `Кристали: ${count} з 10. Зайди в портал ${next + 1 || 1}`);
    if (!opt.stat.seen) { opt.stat.seen = 1; A.save(); L.say('Лівий палець: рух. Правий: камера'); }
    L.busy = L.busy || false; const all = [...doors, closet];
    for (;;) {
      if (next >= 0) L.mark([doors[next]]);
      const wait = L.touch(all, { edge: true, quiet: true, ok: doors[Math.max(0, next)] }); L.noArrow = false; const t = await wait;
      if (t.closet) { L.p.yaw = 0.3; openCloset(); await L.until(() => !L.busy); }
      else if (!BM.isOpen(t.i)) { A.toast(`Спершу пройди рівень ${t.i}`); A.tone(170, 0, 0.18, 'square', 0.1, 100); }
      else { A.sfx.level(); BM.openIntro(t.i); await L.until(() => !L.busy); }
      if (!t.closet) for (const p of L.humans) { p.x *= 0.78; p.z *= 0.78; p.vx = p.vz = 0; } // відступити від порталу, щоб він міг відкритися знову
    }
  }
};
const swirl = (c, open) => A.canvasTex(24, 32, x => { const base = new THREE.Color(open ? c : '#5d5678'); for (let a = 0; a < 24; a++) for (let b = 0; b < 32; b++) { const v = 0.75 + 0.5 * Math.sin(a * 0.55 + Math.sin(b * PI / 16) * 2.2 + b * PI / 8) * 0.5 + Math.random() * 0.14; x.fillStyle = '#' + base.clone().lerp(new THREE.Color('#ffffff'), open ? Math.max(0, v - 0.7) * 0.9 : 0.05 * v).getHexString(); x.fillRect(a, b, 1, 1); } });
}
