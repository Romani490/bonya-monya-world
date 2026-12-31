/* Каркас рівнів 2–10: карта світу, нагороди, рух по платформах, завдання, панелі-головоломки.
   Самі рівні описано в adventures.js */
{
const A = BM.app, $ = A.$, P = BM.part, opt = A.opt, hyp = Math.hypot, rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
BM.shuffle = shuffle; BM.rnd = rnd;
BM.LEVELS = [{
  name: 'Candy Battle', sub: 'Цукеркова битва', gem: 'Кристал Сміливості', color: '#ff5fa8', pic: '🍬', skills: ['Спритність', 'Майстерність'],
  story: 'Цукерки розлетілися по всій арені. Збирай їх, рости й наздоганяй менших.', tasks: ['Збери найбільше цукерок за 90 секунд', 'Стрибай на батутах по золоті цукерки', 'Знайди секретну цукерку за водоспадом']
}];
const SKILLS = { 'Розум': '#2f86e8', 'Спритність': '#d05f00', 'Дружба': '#f0459a', 'Творчість': '#12814c', 'Майстерність': '#8d4bff' };
const gemSvg = (c, s) => `<svg viewBox="0 0 60 60" width="${s}" height="${s}" aria-hidden="true"><path fill="${c}" d="M30 3 52 22 30 57 8 22z"/><path fill="#fff" opacity=".38" d="M30 3 20 22 30 57 8 22z"/><path fill="#fff" opacity=".62" d="M30 3 20 22H40z"/></svg>`;

/* ================= Карта ================= */
const isOpen = i => opt.all || i === 0 || i === 1 || opt.crystals[i - 1] > 0;
let chosen = 0;
const toHub = () => { start(-1); };
const paintMap = () => {
  const got = BM.LEVELS.filter((_, i) => opt.crystals[i]).length;
  $('hero').textContent = 'Герой: ' + opt.play.map(id => BM.HEROES.find(h => h.id === id).name).join(', ');
  $('nodes').innerHTML = BM.LEVELS.map((l, i) => { const o = isOpen(i), n = opt.crystals[i] || 0; return `<button class="node" data-i="${i}" style="--c:${l.color}" ${o ? '' : 'disabled'}><span class="em">${o ? l.pic : '🔒'}</span><span><b>${i + 1}. ${l.name}</b><small>${l.sub}</small></span>${n ? `<i class="got">${gemSvg(l.color, 34)}<em>${'★'.repeat(n)}</em></i>` : ''}</button>`; }).join('');
  $('skills').innerHTML = `<b>Кристали: ${got} з ${BM.LEVELS.length}</b>` + Object.entries(SKILLS).map(([k, c]) => `<div><span>${k}</span><i style="--w:${Math.min(100, (opt.xp[k] || 0) / 12 * 100)}%;--c:${c}"></i></div>`).join('');
  $('all').checked = opt.all; $('badges').innerHTML = BM.badgeList();
};
$('nodes').onclick = e => { const b = e.target.closest('.node'); if (b && !b.disabled) { A.wake(); A.sfx.tick(); intro(+b.dataset.i); } };
$('all').onchange = e => { opt.all = e.target.checked; A.save(); paintMap(); if (L && L.i < 0) { start(-1); openMap(); } };
$('hero').onclick = () => { stop(); A.toMenu(); };
const openMap = () => { if (!L) return; paintMap(); $('map').hidden = false; $('map').scrollTop = 0; L.busy = true; };
$('tomap').onclick = () => { A.sfx.tick(); openMap(); };
$('mapx').onclick = () => { $('map').hidden = true; if (L) L.busy = false; };
const intro = i => {
  chosen = i; const l = BM.LEVELS[i];
  $('inum').textContent = 'Рівень ' + (i + 1); $('inum').style.background = l.color; $('iname').textContent = l.sub; $('istory').textContent = l.story;
  $('itasks').innerHTML = l.tasks.map(t => `<li>${t}</li>`).join('');
  const more = opt.part[i] > 0; $('go').textContent = more ? 'Продовжити' : 'Почати'; $('fresh').hidden = !more;
  document.querySelector('#intro .opts').hidden = i !== 0; $('intro').hidden = false; if (L) L.busy = true; $('intro').scrollTop = 0;
};
$('go').onclick = () => { A.wake(); play(chosen); };
$('fresh').onclick = () => { delete opt.part[chosen]; A.save(); A.wake(); play(chosen); };
$('iback').onclick = () => { $('intro').hidden = true; if (L) L.busy = !$('map').hidden; };
$('start').onclick = $('change').onclick = $('quit').onclick = $('wmap').onclick = () => { A.wake(); if (L && L.i < 0 && !$('paused').hidden) { stop(); A.toMenu(); } else toHub(); };
BM.openIntro = i => intro(i); BM.isOpen = isOpen;
$('next').onclick = () => { const i = chosen + 1; toHub(); if (i < BM.LEVELS.length) intro(i); };
const play = i => { chosen = i; if (i === 0) { stop(); A.startRound(); } else start(i); };

/* Нагорода: найкращий результат зберігається, досвід росте лише за покращення */
BM.reward = (i, stars) => {
  const was = opt.crystals[i] || 0; if (stars > was) { opt.crystals[i] = stars; for (const k of BM.LEVELS[i].skills) opt.xp[k] = (opt.xp[k] || 0) + stars - was; } A.save();
};

/* ================= Рівень ================= */
let L = null, camBase = 0;
const never = () => new Promise(() => {});
const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe14d', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
const beamGeo = new THREE.CylinderGeometry(1, 1, 14, 4, 1, true);

function start(i) {
  stop(); A.clearInput(); A.hideAll();
  const def = i < 0 ? BM.HUB : BM.LEVELS[i], g = new THREE.Group();
  A.candyWorld.visible = false; A.scene.add(g);
  const humans = [];
  for (const h of A.heroes) {
    const on = opt.play.includes(h.h.id);
    Object.assign(h, { active: on, alive: on, bot: !on, x: 0, y: 0, z: 0, gy: 0, vx: 0, vy: 0, vz: 0, ix: 0, iz: 0, n: 0, scale: 1, shown: 1, yaw: Math.PI, safe: 0, gone: 0, air: false, mood: null, boost: 0, on: null, follow: null, goal: null });
    h.g.visible = on; h.bubble.visible = h.ring.visible = false; h.tag.hidden = true;
    BM.setCostume(h.g, 0); if (on) BM.dress(h.g, opt.wear);
    if (on) humans.push(h);
  }
  humans.forEach((p, k) => { p.x = (k - (humans.length - 1) / 2) * 1.8; });
  A.players = humans; A.state = 'adv'; camBase = 0; A.clearInput();
  $('hud').hidden = $('goal').hidden = $('jump').hidden = $('dance').hidden = $('purse').hidden = false; $('timer').hidden = $('chips').hidden = $('mute').hidden = true; $('tomap').hidden = i >= 0; $('quit').textContent = i < 0 ? 'Змінити героя' : 'Вийти до хабу'; BM.paintCoins(); Object.assign(A.look, { yaw: 0, pitch: 0.42, idle: 9 }); $('gtext').textContent = ''; $('gdots').innerHTML = '';
  L = makeLevel(i, def, g, humans);
  const me = L; def.run(L).then(() => { if (L === me) finish(); }).catch(e => { console.error('Рівень ' + (i + 1), e); if (L === me) { A.toast('Ой, щось зламалося'); if (i >= 0) toHub(); } });
}
function stop() {
  if (!L) return; L.dead = true; A.scene.remove(L.g);
  L.g.traverse(o => { if (o.isInstancedMesh) { o.dispose(); o.material.dispose(); } if (o.isMesh && !Object.values(BM.geo).includes(o.geometry) && o.geometry !== beamGeo) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); });
  for (const h of A.heroes) BM.dress(h.g, {});
  A.sky.material.color.set('#ffffff'); A.scene.fog.color.set('#a9e2ff'); A.sun.position.set(-14, 34, 16); A.sun.target.position.set(0, 0, 0); A.candyWorld.visible = true;
  for (const id of ['task', 'jump', 'goal', 'dance', 'purse', 'tomap', 'way', 'closet']) $(id).hidden = true; L = null; A.clearInput();
}
function finish() {
  delete opt.part[chosen];
  const l = BM.LEVELS[chosen], stars = L.miss <= 3 ? 3 : L.miss <= 8 ? 2 : 1; BM.reward(chosen, stars); A.sfx.win(); $('toast').classList.remove('show'); BM.earn(stars * 10); BM.stat('stars3', stars === 3 ? 1 : 0); if (chosen === 3 && !L.falls) BM.badge('fly');
  for (const id of ['hud', 'goal', 'jump', 'dance', 'way', 'stick']) $(id).hidden = true; L.frozen = true; L.humans.forEach(p => { p.mood = 'cheer'; A.burst(p.x, p.y + 2, p.z, A.CONFETTI, 40, 8); });
  $('wgem').innerHTML = gemSvg(l.color, 110); $('wname').textContent = l.gem + '!'; $('wtext').textContent = l.end || 'Рівень пройдено.';
  $('wxp').innerHTML = `<span class="stars">${'★'.repeat(stars)}<s>${'★'.repeat(3 - stars)}</s></span>` + `<span class="tag coin">+${stars * 10} монет</span>` + l.skills.map(k => `<span class="tag" style="--c:${SKILLS[k]}">${k}</span>`).join('');
  $('next').textContent = chosen + 1 < BM.LEVELS.length ? 'Наступний рівень' : 'Подивитися на карту';
  const me = L; setTimeout(() => { if (L === me && A.state === 'adv') { $('won').hidden = false; $('won').scrollTop = 0; } }, 1500);
}

function makeLevel(i, def, g, humans) {
  const me = {
    i, g, humans, plats: [], obs: [], ticks: new Set(), t: 0, miss: 0, clampR: 0, check: { x: 0, y: 0, z: 0 }, frozen: false, targets: [], beams: [], friends: [], falls: 0,
    get p() { return humans[0]; },
    /* частини рівня: якщо вийти, наступного разу гра продовжиться з останньої частини */
    from: opt.part[i] || 0, part(k) { if (k < me.from) return false; opt.part[i] = k; A.save(); return true; },
    guard(p) { return p.then(v => me.dead ? never() : v); },
    tick(f) { me.ticks.add(f); return () => me.ticks.delete(f); },
    until(f) { return me.guard(new Promise(res => { const off = me.tick(dt => { const v = f(dt); if (v) { off(); res(v); } }); })); },
    wait(s) { let t = 0; return me.until(dt => (t += dt) >= s); },
    goal(text, n) { $('gtext').textContent = text; me.n = n || 0; me.step(0); },
    step(k) { $('gdots').innerHTML = me.n > 1 ? Array.from({ length: me.n }, (_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('') : ''; },
    say: A.toast,

    /* --- світ --- */
    sky(c, fog) { A.sky.material.color.set(c); A.scene.fog.color.set(fog || c); },
    arena(R, cols, rim) {
      me.clampR = R; me.plats.push({ x: 0, z: 0, r: R + 2, y: 0 });
      const S = 2, top = [], low = [], o = new THREE.Object3D(), c = new THREE.Color(), n = Math.ceil((R + 2) / S);
      for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const d = hyp(a * S, b * S); if (d > R + 1.6) continue; top.push([a * S, b * S, d]); for (let k = 1; k < 6; k++) if (d < R + 1.4 - k * k * 0.75 - (a * 7 + b * 13 & 3)) low.push([a * S, -0.6 - k * S + 0.2, b * S, k]); }
      const inst = (list, h, col) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(S, h, S), BM.pixelate(new THREE.MeshStandardMaterial({ roughness: 0.95 })), list.length); list.forEach((q, k) => { col(q, k, o, c); o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, c); }); m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
      me.floor = inst(top, 1.2, (q, k, o, c) => { o.position.set(q[0], -0.6, q[1]); c.set(q[2] > R - 0.4 ? rim[2 + (k & 1)] : cols[Math.floor(Math.abs(Math.sin(q[0] * 1.7 + q[1] * 2.3)) * 2.99) % cols.length]); });
      inst(low, S, (q, k, o, c) => { o.position.set(q[0], q[1], q[2]); c.set(rim[q[3] > 2 ? 1 : 0]); });
    },
    island(x, z, r, y, top, side) { const p = { x, z, r, y }; me.plats.push(p); const d = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const q = hyp(a, b); if (q > r) continue; if ((a + b) % 2 === 0 || r < 3) d.push(P('box', top, [x + a, y - 0.5, z + b], [1, 1, 1])); else d.push(P('box', '#' + new THREE.Color(top).multiplyScalar(0.93).getHexString(), [x + a, y - 0.5, z + b], [1, 1, 1])); }
      for (let k = 1; k * 1.3 < r; k++) { const w = r - k * 1.3; d.push(P('box', side, [x, y - 0.6 - k * 1.1, z], [w * 1.9, 1.2, w * 1.2]), P('box', side, [x, y - 0.6 - k * 1.1, z], [w * 1.2, 1.2, w * 1.9])); } me.add(d); return p; },
    add(parts, x, y, z, shadow) { const m = BM.mesh(parts, shadow); m.material = BM.vox; m.receiveShadow = true; m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; },
    tree(x, z, c, s = 1) { me.obs.push({ x, z, r: 0.75 * s }); const k = '#' + new THREE.Color(c).multiplyScalar(0.86).getHexString(); return [P('box', '#8a5230', [x, 1.2 * s, z], [0.8 * s, 2.4 * s, 0.8 * s]), P('box', k, [x, 2.7 * s, z], [3.2 * s, 1.1 * s, 3.2 * s]), P('box', c, [x, 3.7 * s, z], [2.4 * s, 1.1 * s, 2.4 * s]), P('box', c, [x, 4.6 * s, z], [1.3 * s, 0.8 * s, 1.3 * s])]; },
    /* плоска картинка (емодзі або напис), завжди повернута до камери */
    pic(e, x, y, z, s) {
      const t = A.canvasTex(128, 128, c => { c.font = '100px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 64, 70); });
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false })); m.scale.setScalar(s); m.position.set(x, y, z); g.add(m); return m;
    },
    label(text, x, y, z, s = 1, bg = '#33197a') {
      const t = A.canvasTex(512, 128, c => { c.font = '800 62px Rubik,sans-serif'; const w = Math.min(500, c.measureText(text).width + 60); c.fillStyle = bg; c.beginPath(); c.roundRect(256 - w / 2, 14, w, 100, 50); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, 67, 470); });
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthTest: false })); m.renderOrder = 5; m.scale.set(6 * s, 1.5 * s, 1); m.position.set(x, y, z); g.add(m); return m;
    },
    /* кругла кнопка на землі */
    pad(x, z, color, r = 1.5, f = 440, y = 0) {
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.05, roughness: 0.4 }), m = new THREE.Mesh(BM.geo.cyl, mat);
      m.scale.set(r, 0.22, r); m.position.set(x, y + 0.11, z); m.receiveShadow = true; g.add(m);
      const p = { x, z, y, r, f, m, lit: 0 }; me.tick(dt => { p.lit = Math.max(0, p.lit - dt * 2.4); mat.emissiveIntensity = 0.05 + (p.on ? 0.7 : 0) + p.lit * 0.9; m.position.y = y + 0.11 - p.lit * 0.05; }); return p;
    },
    hit(p, type) { p.lit = 1; A.tone(p.f, 0, 0.45, type || 'triangle', 0.2); A.burst(p.x, (p.y || 0) + 0.5, p.z, '#ffffff', 5, 3); },

    /* монети: [x, y, z] */
    coins(list) { for (const [x, y, z] of list) { const m = me.add([P('cyl', '#ffc400', [0, 0, 0], [0.42, 0.14, 0.42], [Math.PI / 2, 0, 0]), P('box', '#ffe98a', [0, 0, 0], [0.2, 0.42, 0.17])], x, y + 1, z); const off = me.tick(() => { m.rotation.y = me.t * 3 + x; const p = humans.find(p => hyp(p.x - m.position.x, p.z - m.position.z) < 1.25 && Math.abs(p.y + 1 - m.position.y) < 1.5); if (p) { off(); m.visible = false; BM.earn(1); A.tone(988, 0, 0.07, 'square', 0.05); A.tone(1319, 0.07, 0.16, 'square', 0.05); A.burst(m.position.x, m.position.y, m.position.z, '#ffd02e', 6, 3); } }); } },
    /* блок, на який можна застрибнути */
    block(x, z, w, h, c = '#c98a4b', y = 0) { me.plats.push({ x, z, hw: w / 2, hd: w / 2, y: y + h, solid: true, bot: y }); return me.add([P('box', c, [0, h / 2, 0], [w, h, w]), P('box', '#ffffff', [0, h - 0.06, 0], [w * 1.02, 0.14, w * 1.02])], x, y, z); },
    /* сходинки з монетами */
    parkour(x, z, cols = ['#ff7eb6', '#ffd02e', '#5cc8ff', '#a77bff'], dx = 2.3) { cols.forEach((c, k) => { const h = 1.2 * (k + 1); me.block(x + (k - (cols.length - 1) / 2) * dx, z, 1.9, h, c); me.coins([[x + (k - (cols.length - 1) / 2) * dx, h, z]]); }); },
    /* --- взаємодія --- */
    near(o, r) { return humans.find(p => hyp(p.x - o.x, p.z - o.z) < (r || o.r || 1.8) && Math.abs(p.y - (o.y || 0)) < 2.6); },
    /* промені над цілями; ok: правильна ціль, для автотесту */
    mark(list, ok) { me.targets = list; me.ok = ok || list[0]; while (me.beams.length < list.length) { const b = new THREE.Mesh(beamGeo, beamMat); g.add(b); me.beams.push(b); } me.beams.forEach((b, k) => { b.visible = !!list[k] && !me.noBeam; }); },
    /* чекає, поки герой торкнеться однієї з цілей. edge: спершу треба вийти з кола */
    touch(list, o = {}) {
      me.noArrow = !!o.edge; if (!o.quiet) me.mark(list, o.ok); else me.ok = o.ok || list[0];
      list.forEach(t => { t._in = o.edge ? !!me.near(t, o.r) : false; });
      return me.until(() => { for (const t of list) { const n = me.near(t, o.r); if (n && !t._in) { t.by = n; me.mark([]); return t; } t._in = !!n; } });
    },
    carry(obj, p) { obj.carried = tickCarry(obj, p || me.p); return obj; },
    drop(obj) { if (obj.carried) { obj.carried(); obj.carried = null; } },
    bob(m, h = 0.18) { const y = m.position.y, k = Math.random() * 6; m.stopBob = me.tick(() => { m.position.y = y + Math.sin(me.t * 2.6 + k) * h; }); return m; },
    oops(t) { me.miss++; A.tone(150, 0, 0.14, 'square', 0.12, 90); A.tone(110, 0.16, 0.2, 'square', 0.12, 60); if (t) A.toast(t); },
    yes(t, at) { A.sfx.gold(); if (at) A.burst(at.x, (at.y || 0) + 1.2, at.z, A.CONFETTI, 16, 5); if (t) A.toast(t); },

    /* --- жителі: a — модель з BM.animal або герой --- */
    npc(kind, x, z, y = 0) {
      const m = BM.animal(kind); m.scale.setScalar(0.85); g.add(m); const n = { m, x, z, y, yaw: 0, follow: null, goal: null, mood: null, r: 1.9 };
      me.tick(dt => { const sp = walk(n, dt); BM.animateHero(m, dt, n.mood || (sp > 0.6 ? 'run' : 'idle'), sp); m.position.set(n.x, n.y, n.z); m.rotation.y = n.yaw; }); return n;
    },
    /* друзі, за яких ніхто не грає, стають помічниками */
    buddies(spots) {
      const f = A.heroes.filter(h => h.bot); f.forEach((h, k) => {
        Object.assign(h, { active: true, alive: true, x: spots[k][0], z: spots[k][1], y: 0, gy: 0, yaw: 0, follow: null, goal: null, mood: null }); h.g.visible = true;
        me.tick(dt => { const x = h.x, z = h.z; walk(h, dt); h.vx = (h.x - x) / dt; h.vz = (h.z - z) / dt; });
      }); return me.friends = f;
    },
    /* зібрати предмети, підбігаючи до них */
    async gather(list, onOne) { let left = [...list], k = 0; while (left.length) { const t = await me.touch(left, { r: 1.7 }); left = left.filter(q => q !== t); if (t.m) t.m.visible = false; me.step(++k); A.sfx.gold(); A.burst(t.x, (t.y || 0) + 1, t.z, '#ffd02e', 10, 4); if (onOne) onOne(t, k); } },
    /* пам'ять: кнопки спалахують по черзі, треба повторити ногами */
    async sequence(pads, lens, type) {
      const cx = pads.reduce((a, q) => a + q.x, 0) / pads.length, cz = pads.reduce((a, q) => a + q.z, 0) / pads.length; me.viewSet = { pitch: 0.95, at: { x: cx, z: cz } }; let k = 0;
      for (const len of lens) {
        const seq = []; while (seq.length < len) { const p = rnd(pads); if (p !== seq[seq.length - 1]) seq.push(p); }
        for (;;) {
          me.say('Дивись і запам’ятовуй'); me.frozen = true; humans.forEach((p, j) => { Object.assign(p, { x: cx + (j - (humans.length - 1) / 2) * 1.2, z: cz, vx: 0, vz: 0 }); A.burst(p.x, p.y + 1, p.z, '#ffffff', 8, 3); }); await me.wait(1.1); for (const p of seq) { me.hit(p, type); await me.wait(0.72); } me.frozen = false; me.say('Тепер ти!');
          let good = true; for (const want of seq) { const t = await me.touch(pads, { quiet: true, edge: true, ok: want }); if (t !== want) { good = false; me.oops('Бум! Послухай ще раз'); break; } me.hit(t, type); }
          await me.wait(0.6); if (good) break;
        }
        me.step(++k); me.yes('Правильно!', me.p);
      }
      me.viewSet = null;
    },
    /* чотири кнопки одночасно: підбіжи до друга, відведи його на кнопку, сам стань на останню */
    async team(btns, extra) {
      const all = A.heroes.filter(h => h.alive); let done = 0;
      const free = () => btns.filter(b => !all.some(h => h !== me.p && h.goal === b));
      me.tick(() => { for (const b of btns) b.on = all.some(h => hyp(h.x - b.x, h.z - b.z) < b.r + 0.2); });
      for (;;) {
        const idle = me.friends.filter(f => !f.goal && !f.follow), lead = me.friends.find(f => f.follow);
        if (lead) { const b = await me.touch(free().concat(extra ? [extra] : []), { r: 1.6, ok: free()[0] }); if (b === extra) { extra.gag(); await me.until(() => !me.near(extra, 3)); continue; } lead.follow = null; lead.goal = b; me.step(++done); me.yes(`${lead.h.name} тримає кнопку`, b); await me.wait(0.4); }
        else if (idle.length) { const f = await me.touch(idle.concat(extra ? [extra] : []), { r: 2, ok: idle[0] }); if (f === extra) { extra.gag(); await me.until(() => !me.near(extra, 3)); continue; } f.follow = f.by; A.sfx.candy(3); me.say(`${f.h.name} біжить за тобою`); }
        else { me.mark(free()); await me.until(() => btns.every(b => b.on)); me.mark([]); me.step(btns.length); break; }
      }
      me.friends.forEach(f => { f.goal = null; }); me.yes('Разом! Вийшло!', me.p);
    },

    /* --- панелі --- */
    panel(title, text, html, setup) {
      return me.guard(new Promise(res => {
        me.frozen = true; A.clearInput(); $('ttitle').textContent = title; $('ttext').textContent = text || ''; $('tbody').innerHTML = html; $('tmsg').textContent = ''; $('task').hidden = false; $('task').scrollTop = 0;
        setup($('tbody'), v => { if (me.dead) return; $('task').hidden = true; me.frozen = false; res(v); }, t => { $('tmsg').textContent = t; });
      }));
    },
    /* один вибір без повтору: повертає обраний варіант */
    choose(o) {
      const list = o.keep ? o.options : shuffle(o.options);
      return me.panel(o.title, o.text, `${o.pic ? `<div class="tpic">${o.pic}</div>` : ''}<div class="opts2 c${o.cols || 2}">${list.map((q, k) => `<button data-k="${k}" ${q.ok ? 'data-ok' : ''}>${q.h ? `<span class="em">${q.h}</span>` : ''}${q.t ? `<span>${q.t}</span>` : ''}</button>`).join('')}</div>`, (b, close, msg) => {
        const box = b.querySelector('.opts2'); if (o.setup) o.setup(b); box.onclick = e => { const c = e.target.closest('button'); if (c) o.pick(list[+c.dataset.k], c, close, msg); };
      });
    },
    /* питання: можна помилятися, поки не знайдеш правильну відповідь */
    ask(o) {
      let done = false, bad = 0;
      return me.choose(Object.assign({ pick(q, c, close, msg) {
        if (done || c.disabled) return;
        if (q.ok) { done = true; c.classList.add('yes'); A.sfx.gold(); msg(q.say || rnd(['Так!', 'Правильно!', 'Чудово!'])); setTimeout(() => close(q), q.say ? 1700 : 800); }
        else { me.oops(); c.disabled = true; c.classList.add('no'); msg(q.say || rnd(['Майже! Спробуй інше.', 'Не зовсім. Подумай ще.', 'Ні, але ти близько.'])); if (++bad >= 2 && o.hint !== false) { const y = c.parentNode.querySelector('[data-ok]'); if (y) y.classList.add('hint'); } }
      } }, o));
    }
  };
  const tickCarry = (o, p) => me.tick(() => { o.position.set(p.x, p.y + 3.1 + Math.sin(me.t * 5) * 0.08, p.z); });
  const walk = (n, dt) => {
    const f = n.follow, t = f ? f : n.goal; if (!t) return 0; let dx = t.x - n.x, dz = t.z - n.z; const d = hyp(dx, dz), stopAt = f ? 1.7 : 0.15; if (d < stopAt) return 0;
    const v = Math.min(f ? 9.5 : 7, (d - stopAt) * 7), k = Math.min(1, v * dt / d); n.x += dx * k; n.z += dz * k; n.yaw = Math.atan2(dx, dz); if (f && f.y !== undefined && !n.h) n.y = f.gy || 0; return v;
  };
  return me;
}

/* ================= Рух по платформах ================= */
let jump = 0; const wv = new THREE.Vector3();
const wantJump = e => { if (A.state === 'play' && A.soloMan()) { e.preventDefault(); A.wake(); A.soloMan().jumpReq = 0.18; } if (A.state === 'adv' && !$('jump').hidden) { e.preventDefault(); A.wake(); jump = 0.18; } };
$('jump').addEventListener('pointerdown', wantJump);
addEventListener('keydown', e => { if (e.code === 'Space' && (L || A.state === 'play') && !$('jump').hidden && $('task').hidden) wantJump(e); });
const inside = (q, x, z, m) => q.r ? hyp(x - q.x, z - q.z) < q.r + m : Math.abs(x - q.x) < q.hw + m && Math.abs(z - q.z) < q.hd + m;
function move(p, dt) {
  const max = 8.2, k = 1 - Math.exp(-dt * (p.air ? 7 : 13)), r = 0.55;
  p.vx += (p.ix * max - p.vx) * k; p.vz += (p.iz * max - p.vz) * k;
  let bz = 0; if (p.boost > 0) { p.boost -= dt; bz = p.boostV; }
  p.x += p.vx * dt; p.z += (p.vz + bz) * dt;
  for (const o of L.obs) { if (Math.abs(p.y - (o.y || 0)) > 2.4) continue; const dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz) || 0.001, m = o.r + r; if (d < m) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; } }
  for (const q of L.plats) if (q.solid && p.y < q.y - 0.5 && p.y + 1.6 > q.bot && inside(q, p.x, p.z, 0.45)) { const dx = p.x - q.x, dz = p.z - q.z, ox = q.hw + 0.45 - Math.abs(dx), oz = q.hd + 0.45 - Math.abs(dz); if (ox < oz) p.x += (dx < 0 ? -ox : ox); else p.z += (dz < 0 ? -oz : oz); }
  if (L.clampR) { const d = hyp(p.x, p.z), m = L.clampR - 0.4; if (d > m) { p.x *= m / d; p.z *= m / d; } }
  if (p.on && p.on.dx !== undefined) { p.x += p.on.dx; p.z += p.on.dz || 0; }
  let top = null; for (const q of L.plats) if (q.off !== true && inside(q, p.x, p.z, 0.3) && p.y >= q.y - 0.5 && (!top || q.y > top.y)) top = q;
  if (jump > 0 && !p.air && !p.bot && !L.frozen && !L.busy) { p.vy = 11.8; p.air = true; A.sfx.bounce(); }
  if (p.air || !top || p.y > top.y + 0.05) {
    p.air = true; p.on = null; p.vy -= BM.CFG.gravity * dt; p.y += p.vy * dt;
    if (top && p.vy <= 0 && p.y <= top.y) { p.y = top.y; p.vy = 0; p.air = false; p.on = top; if (top.land) top.land(p); }
  } else { const step = p.on !== top; p.y = top.y; p.on = top; p.vy = 0; if (step && top.land) top.land(p); if (top.stand) top.stand(p, dt); }
  p.gy = top ? top.y : -50; if (p.on) p.base = p.on.y;
  if (p.y < (p.base || 0) - 9) {
    L.falls++; A.burst(p.x, p.y + 2, p.z, ['#ffffff', '#6fd0f5'], 26, 8); A.tone(500, 0, 0.35, 'sine', 0.2, 120); if (!L.quietFall) L.say(rnd(['Плюх!', 'Буль-буль!', 'Шубовсть!']));
    Object.assign(p, L.check, { vx: 0, vy: 0, vz: 0, boost: 0, air: false, base: L.check.y, safe: 1.2 }); L.quietFall = false;
  }
  if (p.safe > 0) p.safe -= dt;
}
BM.adv = {
  get L() { return L; }, start, stop, toHub, play,
  /* камера за спиною, як у пригодницьких іграх; ближчає, якщо позаду дерево */
  view(pos, at, asp) {
    const p = L.p, v = L.viewSet, lk = A.look, tall = asp < 0.8, pitch = v ? v.pitch : lk.pitch, full = L.closeup ? (tall ? 12 : 8) : v ? (tall ? 27 : 18) : tall ? 12.5 : 10.5; let d = full; const sx = Math.sin(lk.yaw), sz = Math.cos(lk.yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    if (!v && !L.closeup) for (const o of L.obs.concat(L.plats.filter(q => q.solid).map(q => ({ x: q.x, z: q.z, r: q.hw, h: q.y })))) { const dx = o.x - p.x, dz = o.z - p.z, t = dx * sx + dz * sz; if (t < 1 || t > full * cp) continue; if (Math.abs(dx * sz - dz * sx) < o.r + 0.9 && t * sp / cp + 2 < (o.h || 5)) d = Math.min(d, Math.max(4.5, (t - o.r - 0.6) / cp)); }
    L.camD = L.camD ? L.camD + (d - L.camD) * 0.12 : d; const x = v ? v.at.x : p.x, z = v ? v.at.z : p.z, y = camBase + 1.9 + Math.max(0, p.y - camBase) * 0.6;
    at.set(x + (L.closeup && !tall ? sz * 2.4 : 0), y - (L.closeup ? tall ? 2.4 : 0.5 : 0), z - (L.closeup && !tall ? sx * 2.4 : 0)); pos.set(x + sx * cp * L.camD, y + sp * L.camD, z + sz * cp * L.camD);
  },
  /* позначка з відстанню до цілі, видна й тоді, коли ціль за краєм екрана */
  overlay(cam) {
    if (L) L.beams.forEach((b, k) => { b.visible = !!L.targets[k] && !L.noBeam && hyp(cam.position.x - b.position.x, cam.position.z - b.position.z) > 5; });
    const w = $('way'), p = L && L.p; document.body.classList.toggle('inpanel', !!L && (!$('task').hidden || !!L.busy)); document.body.classList.toggle('busy', !!L && !!L.busy); let t = null, best = 1e9; if (p && !L.noArrow && !L.frozen && !L.busy) for (const q of L.targets) { const d = hyp(q.x - p.x, q.z - p.z); if (d < best) { best = d; t = q; } }
    if (!t || best < 3) { w.hidden = true; return; } w.hidden = false; wv.set(t.x, (t.y || 0) + 3, t.z).project(cam); const back = wv.z > 1; let x = back ? -wv.x : wv.x, y = back ? -1 : wv.y; const m = Math.max(Math.abs(x) / 0.84, Math.abs(y) / 0.62, back ? 1.001 : 0), out = m > 1; if (out) { const k = Math.max(Math.abs(x) / 0.84, Math.abs(y) / 0.62) || 1; x /= k; y = Math.max(-0.22, y / k); }
    w.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px) translate(-50%,-50%)`; w.classList.toggle('out', out); w.firstElementChild.style.transform = `rotate(${out ? Math.atan2(x * innerWidth, y * innerHeight) : Math.PI}rad)`; w.lastElementChild.textContent = Math.round(best) + ' м';
  },
  camY() { return camBase; },
  step(dt) {
    if (!L) return; L.t += dt; BM.music(dt, L); BM.trail(dt, L);
    for (const f of [...L.ticks]) { try { f(dt); } catch (e) { console.error(e); L.ticks.delete(f); } if (!L) return; }
    for (const p of L.humans) { if (L.frozen || L.busy) p.ix = p.iz = 0; else { A.readHuman(p); if (L.humans.length === 1) { const lk = A.look, s = Math.sin(lk.yaw), c = Math.cos(lk.yaw), x = p.ix, z = p.iz; lk.idle += dt; if (lk.idle > 0.8 && !L.viewSet) lk.yaw -= x * 1.15 * dt; p.ix = x * c + z * s; p.iz = -x * s + z * c; } }
      if (p.dance > 0) { p.dance -= dt; p.mood = 'cheer'; if (p.dance <= 0 || Math.hypot(p.ix, p.iz) > 0.2) { p.dance = 0; p.mood = null; } } if (L.auto) L.auto(p); move(p, dt); }
    if (jump > 0) jump -= dt;
    const p = L.p, want = p.on ? p.on.y : Math.min(p.y, (p.base || 0) + 6); camBase += (want - camBase) * Math.min(1, dt * 3);
    A.sun.target.position.set(p.x, camBase, p.z); A.sun.position.set(p.x - 14, camBase + 34, p.z + 16);
    L.beams.forEach((b, k) => { const t = L.targets[k]; if (t) { b.position.set(t.x, (t.y || 0) + 6.9, t.z); b.rotation.y = L.t; b.scale.set(1 + Math.sin(L.t * 4) * 0.08, 1, 1 + Math.sin(L.t * 4) * 0.08); } });
  }
};

/* ================= Звірята й Хаосик ================= */
BM.animal = kind => {
  const K = {
    hare: { fur: '#cfd3dc', ear: '#cfd3dc', belly: '#ffffff', eye: '#6b3d2a', noEars: 1 }, squirrel: { fur: '#e2752f', ear: '#e2752f', belly: '#ffeeda', eye: '#3a1d0c', noEars: 1 },
    hedgehog: { fur: '#e8c9a0', ear: '#8a6242', belly: '#fff1dc', eye: '#2a1a12', noEars: 1 }, penguin: { fur: '#2c3550', ear: '#2c3550', belly: '#ffffff', eye: '#1c2236', noEars: 1 },
    puppy: { fur: '#d9b48a', ear: '#a87848', belly: '#fff3e2', eye: '#4a2c14' }, panda: { fur: '#ffffff', ear: '#26222e', belly: '#ffffff', eye: '#15121c', panda: true }, chaos: { fur: '#7a3fe0', ear: '#4d1fae', belly: '#b48cff', eye: '#12b886', noEars: 1 }
  }[kind];
  const m = BM.buildHero(Object.assign({ color: '#ffd02e', animal: true }, K)), u = m.userData, on = (to, parts) => to.add(BM.mesh(parts));
  if (kind === 'hare') on(u.head, [-1, 1].flatMap(s => [P('ball', K.fur, [s * 0.24, 1.45, -0.05], [0.15, 0.62, 0.1], [0, 0, s * -0.14]), P('ball', '#ffb3c8', [s * 0.24, 1.45, 0.04], [0.08, 0.46, 0.05], [0, 0, s * -0.14])]));
  if (kind === 'squirrel') { on(u.head, [-1, 1].map(s => P('cone', K.fur, [s * 0.38, 1.05, 0], [0.17, 0.5, 0.12], [0, 0, s * -0.2]))); on(u.body, [P('ball', K.fur, [0, 0.95, -0.75], [0.3, 0.75, 0.32], [0.25, 0, 0]), P('ball', '#ffb27a', [0, 1.6, -0.7], [0.27, 0.32, 0.27])]); }
  if (kind === 'hedgehog') { const sp = []; for (let a = -2; a <= 2; a++) for (let b = 0; b < 4; b++) sp.push(P('cone', b % 2 ? '#6b4a30' : '#8a6242', [a * 0.2, 0.55 + b * 0.24, -0.42 - (b === 1 || b === 2 ? 0.1 : 0)], [0.13, 0.42, 0.13], [-1.5 + b * 0.18, 0, a * -0.2])); on(u.body, sp); const hs = []; for (let a = -3; a <= 3; a++) for (let b = 0; b < 3; b++) hs.push(P('cone', b % 2 ? '#8a6242' : '#6b4a30', [a * 0.19, 0.98 - Math.abs(a) * 0.09 - b * 0.16, -0.1 - b * 0.22], [0.13, 0.4, 0.13], [-0.5 - b * 0.4, 0, a * -0.25])); on(u.head, hs); }
  if (kind === 'penguin') on(u.head, [P('cone', '#ff9d1e', [0, 0.3, 0.72], [0.14, 0.32, 0.1], [Math.PI / 2, 0, 0]), P('ball', '#ffffff', [0, 0.28, 0.32], [0.42, 0.3, 0.28])]);
  if (kind === 'chaos') { on(u.head, [P('cone', '#ffd02e', [-0.4, 1.05, 0], [0.13, 0.5, 0.13], [0, 0, 0.5]), P('cone', '#ff5fa8', [0.42, 1.1, 0], [0.16, 0.62, 0.16], [0, 0, -0.4]), ...[0, 1, 2, 3, 4, 5, 6].map(i => P('cone', i % 2 ? '#9a63ff' : '#5b28c4', [Math.sin(i * 0.9) * 0.55, 0.45 + Math.cos(i * 0.9) * 0.5, -0.25], [0.16, 0.45, 0.16], [-0.6, 0, -i * 0.9])), P('ball', '#ffffff', [0.24, 0.52, 0.5], [0.2, 0.22, 0.1]), P('ball', '#ff5fa8', [0.24, 0.52, 0.56], 0.12), P('ball', '#120d18', [0.24, 0.52, 0.65], 0.06)]); }
  return m;
};
}
