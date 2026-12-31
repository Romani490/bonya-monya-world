/* Рівні 2–10 за сценарієм «Bonya & Monya World». Кожен рівень: світ + послідовність завдань.
   L — помічник із levels.js: L.ask (питання), L.touch (добігти), L.gather (зібрати), L.sequence (повторити), L.team (разом) */
{
const A = BM.app, P = BM.part, tone = A.tone, shuffle = BM.shuffle, rnd = BM.rnd, PI = Math.PI, em = e => `<span class="em">${e}</span>`;
const GRASS = ['#7ed957', '#8fe268', '#70cc4b'], RIM = ['#c98bdc', '#9a62c4', '#ffffff', '#ff8cc6'];
const at = (a, r) => ({ x: Math.cos(a) * r, z: Math.sin(a) * r });
const house = (x, z, wall, roof, s = 1) => [P('box', wall, [x, 1.3 * s, z], [3 * s, 2.6 * s, 2.6 * s]), ...[0, 1, 2, 3].map(i => P('box', roof, [x, (2.85 + i * 0.5) * s, z], [(3.7 - i * 0.95) * s, 0.52 * s, (3.3 - i * 0.8) * s])), P('box', '#7a4a2a', [x, 0.8 * s, z + 1.32 * s], [0.8 * s, 1.6 * s, 0.1]), P('box', '#bfe9ff', [x + 0.95 * s, 1.6 * s, z + 1.32 * s], [0.6 * s, 0.6 * s, 0.1])];

/* ============ 2. Детективи чарівного лісу ============ */
const TRACKS = {
  hare: { who: 'Зайчик', e: '🐰', say: 'Так! Довгі задні лапи зайчик ставить поперед передніх.', d: [[-14, -26, 7, 17], [14, -26, 7, 17], [0, 10, 6, 7], [4, 32, 6, 7]] },
  squirrel: { who: 'Білочка', e: '🐿️', say: 'Так! Білочка стрибає, тому лапки стоять парами, а пальчики розчепірені.', d: [[-18, -16, 8, 9], [18, -16, 8, 9], [-9, 14, 5, 6], [9, 14, 5, 6]], toes: 1 },
  hedgehog: { who: 'Їжачок', e: '🦔', say: 'Так! Їжачок дріботить: сліди маленькі, рядочком, з довгими кігтиками.', d: [[-11, -34, 5, 6], [9, -18, 5, 6], [-11, -2, 5, 6], [9, 14, 5, 6], [-11, 30, 5, 6]], toes: 2 }
};
const drawTrack = (c, k, s) => { const t = TRACKS[k]; c.save(); c.translate(64 * s, 64 * s); c.scale(s, s); c.fillStyle = '#5a3a1c'; for (const [x, y, rx, ry] of t.d) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); if (t.toes) for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(x + i * rx * 0.55, y - ry - (t.toes === 2 ? 5 : 2) + Math.abs(i) * 2, t.toes === 2 ? 1 : 2.2, t.toes === 2 ? 4 : 3, i * 0.2, 0, 7); c.fill(); } } c.restore(); };
const mapPic = () => { const c = document.createElement('canvas'); c.width = c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#f6e2b3'; x.fillRect(0, 0, 300, 300); x.fillStyle = '#8fd46a'; x.beginPath(); x.ellipse(90, 80, 80, 60, 0.3, 0, 7); x.fill(); x.fillStyle = '#6fc3ef'; x.beginPath(); x.ellipse(225, 215, 62, 48, -0.4, 0, 7); x.fill(); x.strokeStyle = '#d9483b'; x.lineWidth = 7; x.setLineDash([16, 12]); x.beginPath(); x.moveTo(40, 270); x.bezierCurveTo(60, 170, 180, 190, 160, 110); x.quadraticCurveTo(160, 50, 250, 50); x.stroke(); x.font = '52px "Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [e, a, b] of [['🌲', 60, 60], ['🌳', 120, 95], ['🏠', 45, 235], ['🦆', 230, 215], ['💎', 253, 50], ['🍄', 125, 250], ['⛰️', 205, 125]]) x.fillText(e, a, b); return c.toDataURL(); };
const scene5 = b => `<svg viewBox="0 0 300 170" width="100%"><rect width="300" height="170" fill="#bfe9ff"/><circle cx="262" cy="32" r="19" fill="${b ? '#ff8a3d' : '#ffd02e'}"/><path fill="#7ed957" d="M0 118q80-26 160 0t140-4v56H0z"/><path fill="#fff" d="M40 38a13 13 0 0 1 24-7 11 11 0 0 1 20 9 9 9 0 0 1-3 17H46a10 10 0 0 1-6-19z"/><rect x="118" y="74" width="62" height="54" fill="#ffe3b8"/><path fill="#e3237b" d="M108 78l41-36 41 36z"/><rect x="138" y="96" width="21" height="32" fill="${b ? '#2f86e8' : '#8a5a34'}"/><rect x="230" y="92" width="11" height="44" fill="#8a5a34"/><circle cx="236" cy="82" r="28" fill="#3fae4c"/>${b ? '' : '<circle cx="226" cy="74" r="5" fill="#ff3b3b"/><circle cx="246" cy="88" r="5" fill="#ff3b3b"/>'}<g transform="translate(46 126)"><path d="M0 26V8" stroke="#2f8a3a" stroke-width="4"/><circle r="10" fill="${b ? '#8d4bff' : '#ff5fa8'}"/><circle r="4" fill="#ffe14d"/></g>${b ? '<path d="M176 30q8-10 14 0 6-10 14 0" fill="none" stroke="#33197a" stroke-width="4" stroke-linecap="round"/>' : ''}</svg>`;

BM.LEVELS.push({
  name: 'Forest Detectives', sub: 'Детективи чарівного лісу', gem: 'Кристал Мудрості', color: '#1f9d55', pic: '🔎', skills: ['Розум', 'Майстерність'],
  story: 'У лісі переплуталися стежки. Білочка, зайчик та їжачок загубили домівки й просять допомоги.',
  tasks: ['Розгадай сліди', 'Відведи звірят додому', 'Збери яблука, які забув їжачок', 'Повтори танець грибочків', 'Впізнай тінь, знайди відмінності, склади карту'], end: 'Усі звірята вдома, а карту лісу складено!',
  async run(L) {
    const R = 19; L.sky('#d9ffd0', '#bdebb0'); L.arena(R, ['#5fb84a', '#6cc655', '#54a842'], ['#8a6242', '#6b4a30', '#4f9e3d', '#7ccf5f']);
    const d = []; for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2 + 0.2; if (Math.sin(a) > 0.75) continue; const q = at(a, R - 1.2); d.push(...L.tree(q.x, q.z, i % 2 ? '#2f9e4a' : '#3fb35a', 1.15)); }
    const H = { squirrel: { x: -11, z: -9, n: 'Дупло' }, hare: { x: 11, z: -9, n: 'Нірка' }, hedgehog: { x: 0, z: -13, n: 'Купа листя' } };
    d.push(P('cyl', '#8a5a34', [-11, 2.4, -11], [1.5, 4.8, 1.5]), P('low', '#2f9e4a', [-11, 6, -11], [3.4, 2.6, 3]), P('ball', '#2b1a10', [-11, 2.2, -9.6], [0.7, 0.9, 0.25]),
      P('ball', '#8a6242', [11, 0, -11], [2.8, 2.2, 2.2]), P('ball', '#2b1a10', [11, 0.7, -9], [0.85, 0.8, 0.4]),
      ...[...Array(16)].map((_, i) => P('low', ['#e8862e', '#d9512c', '#f2b52b'][i % 3], [(i % 5 - 2) * 0.75, 0.3 + (i % 3) * 0.45, -15 + (i % 4) * 0.5], [0.8, 0.4, 0.7])));
    L.add(d); L.obs.push({ x: -11, z: -11, r: 1.6 }, { x: 11, z: -11, r: 2.2 }, { x: 0, z: -15, r: 1.9 });
    for (const k in H) L.label(H[k].n, H[k].x, k === 'hedgehog' ? 3 : 4.4, H[k].z + 0.6, 0.72, '#6b3d1a');

    L.parkour(0, 15.5); L.goal('Знайди сліди й визнач, чиї вони', 3); L.say('Шукай сліди!');
    const spots = [[-8, 5, 'hare'], [9, 4, 'squirrel'], [1, -5, 'hedgehog']].map(([x, z, k]) => {
      const t = A.canvasTex(256, 256, c => drawTrack(c, k, 2)); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x + i * 0.5, 0.05 + i * 0.01, z - i * 2.7); L.g.add(m); } return { x, z, k };
    });
    let left = L.part(0) ? [...spots] : [], n = 0;
    while (left.length) {
      const s = await L.touch(left, { r: 2 }); left = left.filter(q => q !== s); const c = document.createElement('canvas'); c.width = 256; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#f2dfb8'; x.fillRect(0, 0, 256, 200); x.translate(0, -30); drawTrack(x, s.k, 2);
      await L.ask({ title: 'Чий це слід?', text: 'Придивися до лапок і до того, як вони стоять.', pic: `<img src="${c.toDataURL()}" width="220" alt="Сліди на землі">`, cols: 3, options: Object.keys(TRACKS).map(k => ({ h: TRACKS[k].e, t: TRACKS[k].who, ok: k === s.k, say: k === s.k ? TRACKS[k].say : '' })) }); L.step(++n);
    }

    const z = { squirrel: L.npc('squirrel', 13, 3), hare: L.npc('hare', -13, 4), hedgehog: L.npc('hedgehog', 5, 9) }; for (const k in z) z[k].k = k;
    L.goal('Підбіжи до звірятка й відведи його додому', 3); let wait = L.part(1) ? Object.values(z) : []; n = 0; if (!wait.length) for (const q of Object.values(z)) { q.x = H[q.k].x + 1.8; q.z = H[q.k].z + 1.6; }
    while (wait.length) {
      const a = await L.touch(wait, { r: 2.2 }); a.follow = a.by; A.sfx.candy(4); L.say(`${TRACKS[a.k].who} іде за тобою. Де ${a.k === 'squirrel' ? 'її' : 'його'} домівка?`);
      const doors = Object.keys(H).map(k => Object.assign(H[k], { k }));
      for (;;) { const h = await L.touch(doors, { r: 2.6, edge: true, ok: H[a.k] }); if (h.k === a.k) break; L.oops('Це не мій дім!'); }
      a.follow = null; a.goal = { x: H[a.k].x + 1.8, z: H[a.k].z + 1.6 }; a.mood = null; wait = wait.filter(q => q !== a); L.step(++n); L.yes('Дім, рідний дім!', H[a.k]); await L.wait(0.6);
    }
    Object.values(z).forEach(q => { q.mood = 'cheer'; });

    L.goal('Їжачок забув, де лишив яблука. Знайди п’ять', 5); L.say('Ой! А де ж мої яблука?');
    const gags = ['О, точно! Під кущем!', 'Хто його сюди поклав? Я?', 'Яблуко! А я думав, це шапка', 'Згадав! Ні, знову забув', 'Усі тут! А що ми шукали?'];
    if (L.part(2)) await L.gather([[-14, -3], [14, -4], [-5, 12], [8, 13], [-4, -9]].map(([x, z]) => ({ x, z, m: L.bob(L.add([P('ball', '#ff3b3b', [0, 0, 0], [0.55, 0.5, 0.55]), P('cyl', '#6b3d1a', [0, 0.6, 0], [0.06, 0.35, 0.06]), P('ball', '#4fc24a', [0.2, 0.62, 0], [0.24, 0.07, 0.13])], x, 0.8, z)) })), (_, k) => L.say(gags[k - 1]));

    L.goal('Грибочки танцюють. Повтори: ставай на них у тому самому порядку', 2);
    const cols = ['#ff4b4b', '#ffb52e', '#28b4ff', '#8d4bff', '#ff6fb0'], pads = cols.map((c, i) => { const q = at(-PI / 2 + i * PI * 2 / 5, 5.6); L.add([P('cyl', '#fff3e0', [0, 0.7, 0], [0.35, 1.4, 0.35]), P('ball', c, [0, 1.5, 0], [0.95, 0.6, 0.95]), P('ball', '#ffffff', [0.3, 1.95, 0.4], 0.15), P('ball', '#ffffff', [-0.4, 1.85, 0.3], 0.18)], q.x * 1.25, 0, q.z * 1.25); return L.pad(q.x, q.z, c, 1.5, [392, 440, 523, 587, 659][i]); });
    if (L.part(3)) { await L.touch([{ x: 0, z: 0 }], { r: 2 }); await L.sequence(pads, [3, 4]); }

    const beasts = [['🦊', 'Лисичка'], ['🐿️', 'Білочка'], ['🦉', 'Сова'], ['🐸', 'Жабка'], ['🦌', 'Олень'], ['🐻', 'Ведмідь']]; L.goal('Впізнай звірят за тінню', 2);
    if (L.part(4)) for (let i = 0; i < 2; i++) { const set = shuffle(beasts).slice(0, 4); await L.ask({ title: 'Чия це тінь?', pic: `<span class="em shadow">${set[0][0]}</span>`, options: set.map((b, k) => ({ h: b[0], t: b[1], ok: !k })) }); L.step(i + 1); }

    L.goal('Знайди п’ять відмінностей', 5);
    if (L.part(5)) await L.panel('Знайди 5 відмінностей', 'Торкайся відмінностей на нижньому малюнку.', `<div class="tpic">${scene5(0)}</div><div class="tpic" style="position:relative" id="diff">${scene5(1)}</div>`, (b, close, msg) => {
      const box = b.querySelector('#diff'); let k = 0; [[262, 32], [148, 112], [236, 82], [46, 128], [190, 28]].forEach(([x, y]) => { const q = document.createElement('button'); q.dataset.ok = ''; q.setAttribute('aria-label', 'Місце на малюнку'); q.style.cssText = `position:absolute;left:${x / 3 - 8.5}%;top:${y / 1.7 - 15}%;width:17%;height:30%;border-radius:50%`; box.append(q); q.onclick = e => { e.stopPropagation(); if (q.disabled) return; q.disabled = true; q.removeAttribute('data-ok'); q.style.border = '4px solid #e3237b'; A.sfx.candy(++k * 2); L.step(k); msg(`Знайдено ${k} з 5`); if (k === 5) setTimeout(close, 900); }; }); box.onclick = () => msg('Тут однаково. Шукай далі!');
    });

    L.part(6); L.goal('Склади карту лісу');
    await L.panel('Склади карту', 'Торкнися двох шматочків, щоб поміняти їх місцями.', '<div class="grid" style="grid-template-columns:repeat(3,1fr)"></div>', (b, close, msg) => {
      const src = mapPic(), g = b.firstElementChild; let t; do t = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); while (t.filter((v, i) => v === i).length > 3); let sel = -1, end = false;
      const paint = () => { const bad = t.findIndex((v, i) => v !== i); g.innerHTML = t.map((v, i) => `<button data-i="${i}" ${bad >= 0 && i === (sel < 0 ? bad : sel === bad ? t.indexOf(bad) : bad) ? 'data-ok' : ''} class="${i === sel ? 'sel' : ''}" aria-label="Шматочок ${i + 1}" style="background:url(${src}) ${v % 3 * 50}% ${Math.floor(v / 3) * 50}%/300%"></button>`).join(''); };
      g.onclick = e => { const q = e.target.closest('button'); if (!q || end) return; const i = +q.dataset.i; if (sel < 0) sel = i; else { [t[sel], t[i]] = [t[i], t[sel]]; sel = -1; A.sfx.candy(3); } paint(); if (sel < 0 && t.every((v, k) => v === k)) { end = true; A.sfx.level(); msg('Карта готова!'); setTimeout(close, 1100); } }; paint();
    });
  }
});

/* ============ 3. Божевільні мости ============ */
BM.LEVELS.push({
  name: 'Crazy Bridges', sub: 'Божевільні мости', gem: 'Кристал Винахідливості', color: '#e07a1f', pic: '🌉', skills: ['Творчість', 'Розум'],
  story: 'Між островами зникли мости. Щоб пройти далі, треба побудувати переправи.',
  tasks: ['Обери довжину моста', 'Склади міст із блоків', 'Перестрибай рухомі платформи', 'Знайди дошку, що тебе витримає', 'Увімкни міст важелями'], end: 'П’ять переправ збудовано. Справжня інженерка!',
  async run(L) {
    L.sky('#d6f0ff'); L.humans.forEach(p => { p.z = 3.4; }); L.goal('Перейди п’ять проваль', 5);
    const Z = [0, -19, -38, -64, -83, -102], top = ['#7ed957', '#ffd36b', '#ff9fc7', '#9fe0ff', '#c3a4ff', '#7ed957'];
    const sea = new THREE.Mesh(new THREE.CircleGeometry(150, 48), new THREE.MeshStandardMaterial({ color: '#35a9ea', roughness: 0.3 })); sea.rotation.x = -PI / 2; sea.position.set(0, -7.2, -50); L.g.add(sea);
    const d = []; Z.forEach((z, i) => { L.island(0, z, 6, 0, top[i], '#b0764a'); d.push(...L.tree(-4.2, z + 1.5, i % 2 ? '#ff8cc6' : '#3fb35a', 0.8), P('low', '#8a7aa8', [4.4, 0.2, z + 2.4], [0.9, 0.6, 0.7]), P('ball', ['#ffffff', '#ffe14d', '#ff5fa8'][i % 3], [3.2, 0.15, z + 3.6], 0.25)); L.coins([[-2.5, 0, z - 1], [2.5, 0, z + 1]]); if (i === 1 || i === 2) { L.block(-3.2, z - 2.2, 1.8, 1.6, '#ff7eb6'); L.coins([[-3.2, 1.6, z - 2.2]]); } }); L.add(d);
    const plank = (z, hd, hw = 1.4, x = 0, c = '#c98a4b') => { const q = { x, z, hw, hd, y: 0 }, p = []; for (let k = -hd + 0.4; k < hd; k += 0.8) p.push(P('box', Math.round(k / 0.8) % 2 ? c : '#b5753a', [0, -0.15, k], [hw * 2, 0.3, 0.72])); q.m = L.add(p, x, 0, z); L.plats.push(q); return q; };
    const splash = (z) => { const p = L.p; L.say('Міст став гіркою! Ю-ху-у!'); A.sfx.bounce(); p.x = 0; p.z = z; p.vy = 9; p.air = true; p.y = 0.2; };
    const sign = (x, z, t) => { L.add([P('cyl', '#8a5a34', [0, 0.8, 0], [0.12, 1.6, 0.12]), P('box', '#ffe9c4', [0, 1.8, 0], [1.9, 1, 0.15])], x, 0, z); L.label(t, x, 1.85, z + 0.2, 0.42, '#8a5a34'); L.obs.push({ x, z, r: 0.5 }); };

    // 1. довжина
    sign(2.2, -3.6, 'Міст 1'); L.say('Перше провалля. Виміряй його!'); await L.touch([{ x: 0.4, z: -3.2 }], { r: 1.7 });
    for (;;) {
      const a = await L.choose({ title: 'Який міст підійде?', text: 'Кожна клітинка дорівнює одному метру. Порахуй ширину провалля.', cols: 3, keep: true, pic: `<div style="display:flex">${[...Array(9)].map((_, i) => `<i style="flex:1;height:44px;border:2px solid #fff;background:${i === 0 || i === 8 ? '#7ed957' : '#6fd0f5'}"></i>`).join('')}</div>`, options: [{ t: '5 метрів' }, { t: '7 метрів', ok: true }, { t: '9 метрів' }], pick: (q, c, close) => close(q) });
      if (a.ok) break; L.miss++; splash(-9); await L.wait(1.8); L.say(a.t === '5 метрів' ? 'Закороткий. Порахуй сині клітинки' : 'Задовгий, перекинувся! Порахуй ще'); await L.wait(1); await L.touch([{ x: 0.4, z: -3.2 }], { r: 1.7 });
    }
    plank(-9.5, 3.9); L.step(1); L.yes('Міст стоїть!', { x: 0, z: -9 }); await L.touch([{ x: 0, z: -19 }], { r: 3 }); L.check = { x: 0, y: 0, z: -19 };

    // 2. блоки
    sign(2.2, -22.6, 'Міст 2'); await L.touch([{ x: 0.4, z: -22.2 }], { r: 1.7 });
    await L.panel('Склади міст із блоків', 'Треба рівно 7 метрів і рівно три блоки.', `<div class="bar"></div><div class="opts2 c3">${[1, 2, 3, 4, 6].map(v => `<button data-v="${v}">${v} м</button>`).join('')}</div>`, (b, close, msg) => {
      let end = false; const bt = [...b.querySelectorAll('button')], paint = () => { const s = bt.filter(q => q.classList.contains('sel')); b.querySelector('.bar').innerHTML = s.map(q => `<i style="flex:0 0 ${q.dataset.v / 14 * 200}%">${q.dataset.v}</i>`).join(''); const wrong = s.find(q => !['1', '2', '4'].includes(q.dataset.v)); bt.forEach(q => q.toggleAttribute('data-ok', wrong ? q === wrong : ['1', '2', '4'].includes(q.dataset.v) && !q.classList.contains('sel'))); return s; };
      b.querySelector('.opts2').onclick = e => { const q = e.target.closest('button'); if (!q || end) return; q.classList.toggle('sel'); const s = paint(), sum = s.reduce((a, x) => a + +x.dataset.v, 0); A.sfx.candy(sum); if (s.length === 3 && sum === 7) { end = true; msg('1 + 2 + 4 = 7. Ідеально!'); A.sfx.gold(); setTimeout(close, 1200); } else if (s.length >= 3) { L.oops(); msg(`Разом ${sum} м, блоків ${s.length}. Прибери зайвий.`); } else msg(`Разом ${sum} м`); }; paint();
    });
    plank(-28.5, 3.9, 1.4, 0, '#e8a45e'); L.step(2); L.yes('Міцно!', { x: 0, z: -28 }); await L.touch([{ x: 0, z: -38 }], { r: 3 }); L.check = { x: 0, y: 0, z: -38 };

    // 3. рухомі платформи
    L.goal('Стрибай платформами. Кнопка «Стриб!» або пробіл', 5); L.step(2);
    [[-47.4, 1.1, 0], [-51, 1.4, 2], [-54.6, 1.2, 4]].forEach(([z, w, f]) => { const q = { x: 0, z, r: 1.75, y: 0, dx: 0 }; q.m = L.add([P('cyl', '#8d4bff', [0, -0.25, 0], [1.75, 0.5, 1.75]), P('cyl', '#ffd02e', [0, 0.01, 0], [1.3, 0.04, 1.3])], 0, 0, z); L.plats.push(q); L.tick(() => { const x = Math.sin(L.t * w + f) * 2.3; q.dx = x - q.x; q.x = x; q.m.position.x = x; }); });
    await L.touch([{ x: 0, z: -61 }], { r: 2.6 }); L.check = { x: 0, y: 0, z: -64 }; L.step(3); L.yes('Оце стрибки!', L.p);

    // 4. яка дошка витримає
    L.goal('Ти важиш 28 кг, рюкзак 7 кг. Яка дошка витримає?', 5); L.step(3);
    const boards = [[-3.4, 20], [0, 30], [3.4, 40]].map(([x, kg]) => { const q = plank(-73.5, 5.7, 1.15, x, kg === 40 ? '#c98a4b' : kg === 30 ? '#d9a566' : '#ecc78f'); q.kg = kg; L.label(`до ${kg} кг`, x, 1.7, -68.6, 0.5); q.stand = (p, dt) => { if (kg >= 35 || p.z > -69.6) return; q.w = (q.w || 0) + dt; q.m.position.x = x + Math.sin(L.t * 60) * 0.06; if (q.w > 0.3) { q.off = true; q.w = 0; q.down = 2.6; L.miss++; L.quietFall = true; L.say('Хрусь! 28 + 7 = ?'); A.tone(180, 0, 0.3, 'square', 0.14, 60); } }; L.tick(dt => { if (q.off) { q.down -= dt; q.m.position.y = Math.max(-8, q.m.position.y - dt * 12); if (q.down <= 0) { q.off = false; q.m.position.set(x, 0, -73.5); } } }); return q; });
    await L.touch([{ x: 0, z: -83 }], { r: 3.4, ok: { x: 3.4, z: -83, via: [[3.4, -66.5], [3.4, -80]] } }); L.check = { x: 0, y: 0, z: -83 }; L.step(4); L.yes('28 + 7 = 35. Дошка на 40 кг тримає!', L.p);

    // 5. важелі
    L.goal('Наступай на кнопки: кожна рухає частини моста. Збери міст повністю', 5); L.step(4);
    const parts = [-90.2, -92.5, -94.8].map(z => { const q = plank(z, 1.2); q.off = true; q.m.position.y = -4; L.tick(dt => { q.m.position.y += ((q.off ? -4 : 0) - q.m.position.y) * Math.min(1, dt * 6); }); return q; });
    const sw = [[-3.2, -85.2, '#ff4b4b', [0, 1]], [0, -80, '#28b4ff', [1, 2]], [3.2, -85.2, '#19c37d', [1]]].map(([x, z, c, t], i) => Object.assign(L.pad(x, z, c, 1.25, 330 + i * 90), { t }));
    let turn = 0; while (parts.some(q => q.off)) { const want = sw.filter(s => !s.used)[0] || sw[turn++ % 3]; const s = await L.touch(sw, { edge: true, r: 1.3, ok: want }); s.used = !s.used; L.hit(s); s.t.forEach(k => { parts[k].off = !parts[k].off; }); }
    L.step(5); L.yes('Міст цілий! Біжи до кристала!', L.p); await L.touch([{ x: 0, z: -102 }], { r: 2.5 });
  }
});

/* ============ 4. Небесний батутний світ ============ */
BM.LEVELS.push({
  name: 'Sky Bounce', sub: 'Небесний батутний світ', gem: 'Кристал Руху', color: '#1c9be0', pic: '☁️', skills: ['Спритність', 'Майстерність'],
  story: 'Хмари перестали літати, а батутні платформи втратили магію. Повернути їм рух може лише той, хто дострибає до кінця.',
  tasks: ['Стрибай з хмари на хмару', 'Лови зірочки', 'Обережно: є хмари, що чхають і тануть', 'Пролети повітряним тунелем'], end: 'Небо знову рухається!',
  async run(L) {
    L.sky('#cfe6ff'); L.say('Хмари самі підкидають. Керуй польотом!');
    const cloud = (r, c) => [P('low', c, [0, -0.45, 0], [r, 0.55, r]), P('low', c, [r * 0.55, -0.5, r * 0.3], [r * 0.6, 0.55, r * 0.6]), P('low', c, [-r * 0.6, -0.5, -r * 0.2], [r * 0.6, 0.55, r * 0.6]), P('low', c, [0, -0.7, r * 0.5], [r * 0.7, 0.6, r * 0.5])];
    const pts = []; let z = 0, y = 0, t0 = 0, got = 0; L.route = pts;
    const put = (kind, x, r) => { const q = { x, z, y, r, kind, home: x }; pts.push(q); L.plats.push(q); q.m = L.add(cloud(r, { base: '#ffffff', spring: '#ffc7e6', sneeze: '#bff0c8', melt: '#d8d2ea', move: '#ffe9a8', wind: '#9fe0ff' }[kind]), x, y, z); return q; };
    const boing = (q, v) => { q.land = p => { p.vy = v; p.air = true; p.on = null; q.sq = 1; A.sfx.bounce(); if (q.kind === 'sneeze') { p.vx += (q.home > 0 ? -1 : 1) * 10; L.say('Апчхи!'); } if (q.kind === 'wind') { p.boost = 1.05; p.boostV = -9; L.say('Повітряний тунель!'); } if (q.kind === 'melt') q.melt = 0.5; }; L.tick(dt => { q.sq = Math.max(0, (q.sq || 0) - dt * 2); q.m.scale.y = 1 - Math.sin(q.sq * 7) * q.sq * 0.4; if (q.melt > 0 && (q.melt -= dt) <= 0) { q.off = true; q.back = 2.5; } if (q.off) { q.m.scale.setScalar(Math.max(0.01, q.m.scale.x - dt * 3)); if ((q.back -= dt) <= 0) { q.off = false; q.m.scale.setScalar(1); } } }); return q; };
    const plan = ['base', 'spring', 'spring', 'move', 'spring', 'base', 'melt', 'spring', 'sneeze', 'move', 'base', 'wind', 'spring', 'melt', 'move', 'sneeze', 'base'], stars = [];
    plan.forEach((k, i) => {
      if (i) { z -= plan[i - 1] === 'wind' ? 14 : plan[i - 1] === 'base' ? 5.4 : 4.9; y += k === 'base' ? 0.2 : 0.45; }
      const x = k === 'base' ? 0 : Math.sin(i * 1.35) * 2.6, q = put(k, x, k === 'base' ? 3.4 : k === 'move' ? 2.1 : 2);
      if (k === 'base') { q.land = () => { if (L.check.z > q.z + 0.1 || !i) { L.check = { x: 0, y: q.y, z: q.z }; if (i) A.sfx.level(); } }; }
      else { boing(q, k === 'wind' ? 16 : 14.8); if (k === 'move') { L.tick(() => { q.x = q.home + Math.sin(L.t * 1.1 + i) * 1.5; q.m.position.x = q.x; }); }
        const s = L.add([0, 1, 2, 3, 4].map(j => P('cone', '#ffc400', [Math.sin(j * 1.257) * 0.34, Math.cos(j * 1.257) * 0.34, 0], [0.24, 0.55, 0.14], [0, 0, -j * 1.257])).concat(P('ball', '#ffc400', [0, 0, 0], [0.36, 0.36, 0.16])), x, y + 3.4, z); stars.push({ m: s, q }); }
      if (k === 'wind') for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(BM.geo.ring, new THREE.MeshStandardMaterial({ color: ['#ff5fa8', '#ffd02e', '#8d4bff'][j], roughness: 0.4 })); m.scale.set(3.4, 3.4, 2); m.position.set(0, y + 4, z - 4 - j * 3.2); L.g.add(m); L.tick(() => { m.rotation.z = L.t; }); }
    });
    L.goal('Зірочки: 0. Біжи й стрибай до великої хмари'); 
    L.tick(dt => { t0 += dt; for (const s of stars) { s.m.rotation.y = L.t * 2; s.m.position.x = s.q.x; if (s.m.visible && L.humans.some(p => Math.hypot(p.x - s.m.position.x, p.z - s.m.position.z) < 1.9 && Math.abs(p.y + 1 - s.m.position.y) < 1.9)) { s.m.visible = false; got++; BM.earn(1); A.sfx.gold(); A.burst(s.m.position.x, s.m.position.y, s.m.position.z, '#ffd02e', 10, 4); A.$('gtext').textContent = `Зірочки: ${got} з ${stars.length}`; } } });
    const last = pts[pts.length - 1]; L.add([P('cyl', '#ffffff', [-2.2, 2, 0], [0.14, 4, 0.14]), P('cyl', '#ffffff', [2.2, 2, 0], [0.14, 4, 0.14]), P('box', '#ff5fa8', [0, 3.8, 0], [4.6, 0.9, 0.12])], 0, last.y, last.z - 1); L.label('Фініш', 0, last.y + 3.8, last.z - 0.8, 0.6, '#e3237b');
    const goalPt = { x: 0, z: last.z, y: last.y }; await L.touch([goalPt], { r: 2.4 });
    this.end = `Зірочок: ${got} з ${stars.length}. Час: ${Math.round(t0)} с. ${L.falls ? `Падінь: ${L.falls}.` : 'Без жодного падіння!'}`; L.miss = Math.floor(L.falls * 0.7);
  }
});

/* ============ 5. Місто розумних покупок ============ */
BM.LEVELS.push({
  name: 'Money Town', sub: 'Місто розумних покупок', gem: 'Кристал Розумних Рішень', color: '#d43f3f', pic: '🛒', skills: ['Розум', 'Майстерність'],
  story: 'На ярмарку переплутали ціни, а покупці не можуть порахувати гроші. Заробляй монетки й купуй розумно!',
  tasks: ['Зароби 20 монет, розносячи посилки', 'Купи яблуко, банан і морозиво', 'Порахуй решту', 'Не дай пінгвіну себе перехитрити', 'Знайди найвигідніше'], end: 'Ярмарок врятовано, а гаманець у порядку!',
  async run(L) {
    const R = 17; L.arena(R, ['#f3d9b0', '#ecd0a2', '#f8e4c4'], ['#d98b5f', '#b0643c', '#ffffff', '#ff6b6b']); let coins = 0; const money = t => L.say(t);
    const hs = [[-13, -6, 7], [-6, -13, 12], [6, -13, 15], [13, -6, 9]], d = []; hs.forEach(([x, z, n], i) => { d.push(...house(x, z, ['#ffd9e8', '#d9f0ff', '#e6ffd9', '#fff1c4'][i], ['#e3237b', '#1f86e8', '#28a745', '#f2a900'][i], 1.1)); L.obs.push({ x, z, r: 2.1 }); L.label('№ ' + n, x, 5.4, z + 1.4, 0.6); });
    d.push(P('cyl', '#8a5a34', [0, 0.35, 5], [1.7, 0.7, 1.7]), ...[[-0.5, 1, 4.8], [0.5, 1, 5.2], [0, 1.6, 5]].map(q => P('box', '#d9a566', q, 0.8))); L.obs.push({ x: 0, z: 5, r: 1.7, h: 1.6 }); L.label('Посилки', 0, 3.4, 5, 0.6, '#8a5a34');
    const stall = (x, z, c, e) => { d.push(P('box', '#a86b3c', [x, 0.7, z], [3.2, 1.4, 1.4]), P('cyl', '#ffffff', [x - 1.5, 1.8, z], [0.09, 3.6, 0.09]), P('cyl', '#ffffff', [x + 1.5, 1.8, z], [0.09, 3.6, 0.09]), ...[0, 1, 2, 3, 4].map(i => P('box', i % 2 ? '#ffffff' : c, [x - 1.44 + i * 0.72, 3.6, z + 0.3], [0.72, 0.16, 2.4], [0.25, 0, 0]))); L.obs.push({ x, z, r: 1.7 }); L.pic(e, x, 2.1, z + 0.3, 1.5); };
    stall(-12.5, 4, '#ff4b4b', '🍎'); stall(12.5, 4, '#ffb52e', '🍌'); stall(-8, 12, '#28b4ff', '🍦'); stall(8, 12, '#19c37d', '🍉'); L.add(d);

    L.parkour(0, -14.4); L.humans.forEach(p => { p.z = 10; }); L.goal('Рознеси посилки. Номер будинку треба порахувати', 4); const jobs = shuffle([['3 + 4', 7], ['20 − 8', 12], ['3 × 5', 15], ['18 : 2', 9]]); let k = 0;
    if (!L.part(0)) coins = 20; else for (const [q, n] of jobs) {
      await L.touch([{ x: 0, z: 7.6 }], { r: 1.8 }); const box = L.carry(L.add([P('box', '#e8b877', [0, 0, 0], [0.9, 0.8, 0.9]), P('box', '#e3237b', [0, 0, 0], [0.95, 0.84, 0.18])]), L.p); A.sfx.candy(3); A.$('gtext').textContent = `Посилка в будинок № ${q}`;
      const doors = hs.map(([x, z, n]) => ({ x: x * 0.78, z: z * 0.78 + 1, n })); for (;;) { const h = await L.touch(doors, { edge: true, r: 2, ok: doors.find(h => h.n === n) }); if (h.n === n) break; L.oops(`Це № ${h.n}. А скільки буде ${q}?`); }
      L.drop(box); box.visible = false; coins += 5; L.step(++k); L.yes(`${q} = ${n}. +5 монет, разом ${coins}!`, L.p); await L.wait(0.5);
    }

    L.goal('Купи: яблуко за 5, банан за 7, морозиво за 6', 3); let buy = [{ x: -11, z: 6.4, e: '🍎', t: 'Яблуко', c: 5 }, { x: 11, z: 6.4, e: '🍌', t: 'Банан', c: 7 }, { x: -6.6, z: 9.6, e: '🍦', t: 'Морозиво', c: 6 }]; k = 0;
    if (!L.part(1)) { buy = []; coins = 2; }
    while (buy.length) { const s = await L.touch(buy, { r: 1.9 }); buy = buy.filter(q => q !== s); const r = coins - s.c; await L.ask({ title: `${s.t}: ${s.c} монет`, text: `У тебе ${coins} монет. Скільки лишиться?`, pic: em(s.e), cols: 3, options: [r, r + 2, r > 2 ? r - 2 : r + 1].map((v, i) => ({ t: String(v), ok: !i, say: i ? `Порахуй: ${coins} − ${s.c}` : `${coins} − ${s.c} = ${r}` })) }); coins = r; L.step(++k); }

    L.goal('Підійди до продавця-пінгвіна'); const pen = L.npc('penguin', 5.4, 8.6); pen.yaw = -0.4; const trick = L.part(2); if (trick) await L.touch([pen], { r: 2.3 });
    if (trick) await L.ask({ title: 'Пінгвін хитрує', text: `«Величезний кавун за ціною яблука! Лише 5 монет!» А в тебе ${coins} монети. Що робити?`, pic: em('🐧') + em('🍉'), cols: 1, options: [{ t: 'Подякувати й відмовитися: грошей не вистачає', ok: true, say: 'Мудро! Пінгвін поважно вклонився.' }, { t: 'Узяти кавун і втекти', say: 'Е ні, це вже крадіжка!' }, { t: 'Пообіцяти заплатити колись', say: 'Борг псує дружбу. Подумай ще.' }] }); pen.mood = 'cheer';
    L.goal('Обери найвигідніше', 3); const deals = [
      ['Де одне яблуко дешевше?', [['🍎', '1 яблуко за 5 монет', 0, 'Тут одне коштує 5.'], ['🍎🍎🍎', '3 яблука за 12 монет', 1, '12 : 3 = 4 монети за одне. Дешевше!']]],
      ['Де один олівець дешевший?', [['✏️✏️', '2 олівці за 6 монет', 1, '6 : 2 = 3 монети. Найвигідніше!'], ['✏️✏️✏️✏️', '4 олівці за 16 монет', 0, '16 : 4 = 4 монети за один. А в іншому наборі?']]],
      ['Потрібен один м’ячик. Що розумніше?', [['⚽', '1 м’ячик за 8 монет', 1, 'Саме так! Навіщо платити за зайве?'], ['⚽⚽⚽', '3 м’ячики за 21 монету', 0, 'За штуку дешевше, але тобі потрібен лише один.']]]
    ]; k = 0; if (L.part(3)) for (const [t, o] of deals) { await L.ask({ title: t, cols: 1, options: o.map(([h, t, ok, say]) => ({ h, t, ok: !!ok, say })), hint: false }); L.step(++k); }

    L.part(4); L.goal('Купи три товари на 12 монет');
    await L.panel('Три товари на 12 монет', 'Обери рівно три товари так, щоб вистачило грошей.', `<div class="opts2 c3">${[['📘', 5], ['🧸', 9], ['🍪', 3], ['🎈', 4], ['🎁', 8], ['🧃', 6]].map(([e, c]) => `<button data-c="${c}"><span class="em">${e}</span>${c}</button>`).join('')}</div><button class="big" style="margin-top:12px">Купити</button>`, (b, close, msg) => {
      let end = false; const bt = [...b.querySelectorAll('.opts2 button')], go = b.querySelector('.big'), sum = () => bt.filter(q => q.classList.contains('sel')).reduce((a, q) => a + +q.dataset.c, 0), paint = () => { const s = bt.filter(q => q.classList.contains('sel')), w = s.find(q => ![3, 4, 5].includes(+q.dataset.c)); bt.forEach(q => q.toggleAttribute('data-ok', w ? q === w : [3, 4, 5].includes(+q.dataset.c) && !q.classList.contains('sel'))); go.toggleAttribute('data-ok', !w && s.length === 3); msg(`Обрано ${s.length}, разом ${sum()} монет`); };
      b.querySelector('.opts2').onclick = e => { const q = e.target.closest('button'); if (q && !end) { q.classList.toggle('sel'); A.sfx.candy(2); paint(); } }; go.onclick = () => { if (end) return; const n = bt.filter(q => q.classList.contains('sel')).length, s = sum(); if (n === 3 && s <= 12) { end = true; A.sfx.gold(); msg('Вистачило! Чудовий план.'); setTimeout(close, 1100); } else { L.oops(); msg(n !== 3 ? 'Потрібно рівно три товари.' : `Разом ${s}, а в тебе 12. Знайди дешевші.`); } }; paint();
    });
  }
});

/* ============ 6. Музичний безлад ============ */
const INSTR = {
  drum: { t: 'Барабан', e: '🥁', f: () => { for (const s of [0, 0.25, 0.4]) tone(150, s, 0.2, 'sine', 0.4, 45); } }, bell: { t: 'Дзвіночок', e: '🔔', f: () => { for (const s of [0, 0.4]) { tone(1568, s, 0.9, 'sine', 0.14); tone(3140, s, 0.5, 'sine', 0.06); } } },
  trumpet: { t: 'Труба', e: '🎺', f: () => { [392, 392, 523, 659].forEach((f, i) => tone(f, i * 0.2, i === 3 ? 0.6 : 0.18, 'square', 0.09)); } }, guitar: { t: 'Гітара', e: '🎸', f: () => { [196, 247, 294, 392].forEach((f, i) => tone(f, i * 0.09, 0.8, 'sawtooth', 0.09)); } }
};
const playTune = n => n.forEach((f, i) => tone(f, i * 0.3, 0.28, 'triangle', 0.2));
BM.LEVELS.push({
  name: 'Music Madness', sub: 'Музичний безлад', gem: 'Кристал Гармонії', color: '#9b3fd6', pic: '🎵', skills: ['Творчість', 'Розум'],
  story: 'Музичний світ втратив мелодії, ноти розлетілися. Для цього рівня потрібен звук!',
  tasks: ['Збери ноти', 'Повтори мелодію ногами', 'Знайди однакові мелодії та зайвий звук', 'Вгадай інструмент', 'Створи власну мелодію з п’яти нот'], end: 'Музика повернулася, і в ній є твоя мелодія!',
  async run(L) {
    if (A.opt.mute) A.$('mute').click(); const R = 16; L.sky('#e3c9ff', '#d9bdf5'); L.arena(R, ['#5b3a9e', '#6644ac', '#523392'], ['#3d2478', '#2b1758', '#ffd02e', '#ff5fa8']);
    const d = []; for (let i = 0; i < 26; i++) { const a = PI + i / 25 * PI, q = at(a, R + 0.2); d.push(P('box', i % 2 ? '#ffffff' : '#241348', [q.x, 1.2, q.z], [1.5, 2.6, 0.7], [0, -a + PI / 2, 0])); } L.add(d);
    L.parkour(0, 13); L.goal('Збери ноти, що розлетілися', 6); L.say('Увімкни звук на телефоні!'); let i = 0;
    if (L.part(0)) await L.gather([[-10, 2], [10, 1], [-6, -9], [6, -9], [0, -12], [0, 9]].map(([x, z], k) => ({ x, z, m: L.bob(L.add([P('ball', ['#ffd02e', '#ff5fa8', '#28e0ff'][k % 3], [0, 0, 0], [0.5, 0.38, 0.4], [0, 0, 0.4]), P('box', '#ffffff', [0.42, 0.95, 0], [0.12, 1.8, 0.12]), P('box', '#ffffff', [0.72, 1.65, 0], [0.7, 0.28, 0.12], [0, 0, -0.4])], x, 0.9, z)) })), () => tone([523, 587, 659, 784, 880, 1047][i++], 0, 0.4, 'triangle', 0.2));
    const pads = [['#ff4b4b', 523], ['#ffb52e', 587], ['#19c37d', 659], ['#28b4ff', 784], ['#ff6fd0', 880]].map(([c, f], i) => { const q = at(-PI / 2 + i * PI * 2 / 5, 6); return L.pad(q.x, q.z, c, 1.8, f); });
    L.goal('Повтори мелодію: ставай на кнопки в тому самому порядку', 3); if (L.part(1)) { L.say('Стань у центр'); await L.touch([{ x: 0, z: 0 }], { r: 2 }); await L.sequence(pads, [3, 4, 5]); }

    const N = [523, 587, 659, 784, 880], tune = () => Array.from({ length: 4 }, () => rnd(N)), listen = (list, label) => b => { const r = document.createElement('div'); r.className = 'opts2 c' + list.length; r.style.marginBottom = '14px'; r.innerHTML = list.map((_, i) => `<button class="chipb"><span class="em">🔊</span>${label(i)}</button>`).join(''); b.prepend(r); [...r.children].forEach((q, i) => { q.onclick = e => { e.stopPropagation(); A.wake(); list[i](); }; }); };
    L.goal('Знайди однакові мелодії', 2);
    if (L.part(2)) for (let k = 0; k < 2; k++) { const a = tune(), other = () => { let b; do { b = [...a]; b[1 + Math.floor(Math.random() * 3)] = rnd(N); if (k === 0) b = tune(); } while (b.join() === a.join()); return b; }, set = shuffle([[a, true], [other(), false], [other(), false]]); if (new Set(set.map(s => s[0].join())).size < 3) { k--; continue; } await L.ask({ title: 'Яка мелодія така сама?', text: 'Послухай зразок, потім номери 1, 2 і 3.', cols: 3, keep: true, setup: listen([() => playTune(a), ...set.map(s => () => playTune(s[0]))], i => i ? String(i) : 'Зразок'), options: set.map(([, ok], i) => ({ t: 'Номер ' + (i + 1), ok, say: ok ? '' : 'Послухай ще раз, де нота змінилася' })) }); L.step(k + 1); }
    L.goal('Вгадай інструмент за звуком', 3); let k = 0;
    if (L.part(3)) for (const key of shuffle(Object.keys(INSTR)).slice(0, 3)) { await L.ask({ title: 'Що це звучить?', setup: listen([INSTR[key].f], () => 'Слухати'), options: Object.keys(INSTR).map(q => ({ h: INSTR[q].e, t: INSTR[q].t, ok: q === key })) }); L.step(++k); }
    L.goal('Знайди зайвий звук'); if (L.part(4)) { const set = shuffle([['trumpet', 0], ['trumpet', 0], ['drum', 1]]); await L.ask({ title: 'Який звук зайвий?', cols: 3, keep: true, setup: listen(set.map(s => INSTR[s[0]].f), i => String(i + 1)), options: set.map(([, ok], i) => ({ t: 'Номер ' + (i + 1), ok: !!ok })) }); }

    L.part(5); L.goal('Створи свою мелодію: стань на п’ять будь-яких кнопок', 5); L.say('Тепер ти композиторка!'); const mine = [];
    while (mine.length < 5) { const p = await L.touch(pads, { quiet: true, edge: true, ok: pads[mine.length] }); L.hit(p); mine.push(p); L.step(mine.length); }
    await L.wait(0.7); L.goal('Слухай: це твоя мелодія!'); const fr = L.buddies([[-3, -2], [3, -2], [0, -4]]); [...fr, ...L.humans].forEach(p => { p.mood = 'cheer'; }); for (let r = 0; r < 2; r++) for (const p of mine) { L.hit(p); await L.wait(0.38); } await L.wait(0.6);
  }
});

/* ============ 7. Вулкан командної роботи ============ */
BM.LEVELS.push({
  name: 'Volcano Team', sub: 'Вулкан командної роботи', gem: 'Кристал Дружби', color: '#e04a1c', pic: '🌋', skills: ['Дружба', 'Спритність'],
  story: 'Вулкан прокинувся! Щоб урятувати острів, треба запустити систему охолодження. Самотужки не впоратися.',
  tasks: ['Знайди чотири важелі', 'Перенеси крижинки в машину', 'Розподіли ролі', 'Натисніть чотири кнопки одночасно'], end: 'Вулкан охолов і тепер стріляє лише попкорном!',
  async run(L) {
    const R = 19; L.sky('#ffc9a8', '#f7b08c'); L.arena(R, ['#6d4a55', '#7a5460', '#61414c'], ['#4a2c38', '#331c26', '#8a5a66', '#ff7a3d']);
    L.add([...[0, 1, 2, 3, 4].map(i => P('box', i % 2 ? '#63394a' : '#543040', [0, 0.8 + i * 1.6, -13], [12.6 - i * 2.1, 1.7, 11.4 - i * 1.9])), P('cyl', '#ff6a1f', [0, 7.6, -13], [2.1, 0.5, 2]), P('ball', '#ffb52e', [0, 7.8, -13], [1.6, 0.5, 1.5]), ...[0, 1, 2, 3, 4].flatMap(i => [P('box', '#ff6a1f', [1.2, 0.9 + i * 1.6, -7.25 - i * 0.95], [1, 1.7, 0.2]), P('box', '#ffb52e', [-1.8, 0.9 + i * 1.6, -7.24 - i * 0.95], [0.6, 1.7, 0.2])])]); L.obs.push({ x: 0, z: -13, r: 6.4 });
    L.add([P('box', '#5fb6d9', [0, 1.2, 0], [2.6, 2.4, 2]), P('cyl', '#d9f3ff', [-0.7, 2.9, 0], [0.5, 1.2, 0.5]), P('cyl', '#d9f3ff', [0.7, 2.9, 0], [0.5, 1.2, 0.5]), P('ball', '#ffd02e', [0, 1.4, 1.05], 0.35)]); L.obs.push({ x: 0, z: 0, r: 1.8 }); L.label('Охолоджувач', 0, 4.4, 0, 0.62, '#1c7fb0');
    L.humans.forEach(p => { p.z = 5; });
    let calm = 0; const corn = []; L.tick(dt => { if (Math.random() < dt * (1.4 - calm)) A.burst((Math.random() - 0.5) * 2, 8, -13, ['#ff6a1f', '#ffb52e'], 7, 7); for (const c of corn) { c.v -= 20 * dt; c.m.position.y += c.v * dt; c.m.position.x += c.x * dt; c.m.position.z += c.z * dt; if (c.m.position.y < 0.7) { c.m.position.y = 0.7; c.v = Math.abs(c.v) * 0.4; c.x *= 0.6; c.z *= 0.6; } } });
    const popcorn = n => { for (let i = 0; i < n; i++) corn.push({ m: L.pic('🍿', 0, 8, -13, 2.2), v: 9 + Math.random() * 7, x: (Math.random() - 0.5) * 11, z: 8 + Math.random() * 9 }); tone(200, 0, 0.3, 'square', 0.15, 700); };
    const lava = [[-6, 5], [6.5, -2], [-7, -5], [4, 9]]; for (const [x, z] of lava) { L.add([P('cyl', '#ff6a1f', [0, 0.04, 0], [1.6, 0.08, 1.4]), P('cyl', '#ffc23d', [0.2, 0.07, 0], [0.9, 0.08, 0.8])], x, 0, z); }
    L.tick(() => { for (const p of L.humans) if (!p.air) for (const [x, z] of lava) if (Math.hypot(p.x - x, p.z - z) < 1.5) { p.vy = 9; p.air = true; const d = Math.hypot(p.x - x, p.z - z) || 1; p.vx = (p.x - x) / d * 11; p.vz = (p.z - z) / d * 11; L.say('Ай, гаряче!'); A.tone(700, 0, 0.2, 'sawtooth', 0.08, 300); } });

    L.parkour(11.5, -10.5, ['#ff9d3d', '#ffd02e', '#ff6a1f']); L.goal('Знайди чотири важелі. Обходь гарячі калюжі', 4);
    if (L.part(0)) await L.gather([[-15, 3], [15, 2], [-10, 13], [11, 12]].map(([x, z]) => { const m = L.add([P('box', '#8a8fa8', [0, 0.3, 0], [1.4, 0.6, 1])], x, 0, z), h = L.add([P('cyl', '#d9dced', [0, 0.8, 0], [0.12, 1.6, 0.12]), P('ball', '#ff3b3b', [0, 1.7, 0], 0.32)], x, 0.4, z); h.rotation.z = 0.7; return { x, z, h }; }), t => { t.h.rotation.z = -0.7; A.tone(300, 0, 0.15, 'square', 0.1, 500); L.say('Клац!'); });

    L.goal('Віднеси три крижинки в охолоджувач', 3); let k = 0;
    if (L.part(1)) for (const [x, z] of [[-14, -5], [14, -6], [1, 15]]) { const ice = L.add([P('oct', '#bff0ff', [0, 0, 0], [0.7, 0.95, 0.7])], x, 1.1, z); await L.touch([{ x, z }], { r: 1.8 }); L.carry(ice, L.p); A.sfx.candy(6); await L.touch([{ x: 0, z: 2.7 }], { r: 1.7 }); L.drop(ice); ice.visible = false; calm += 0.3; L.step(++k); L.yes('Пшшш! Прохолодніше', { x: 0, z: 1.5, y: 1.5 }); }

    L.goal('Розподіли ролі в команді', 3); const roles = [['Боня', 'смілива, допитлива й турботлива', 'Хто перевірить темну печеру?', '#f0459a'], ['Моня', 'енергійна, весела й кмітлива', 'Хто швидко побіжить із повідомленням?', '#1f86e8'], ['Пандуся', 'розумна, спокійна й дуже дружня', 'Хто спокійно порахує час до пуску?', '#28a745']], pic = n => A.heroes.find(h => h.h.name === n).pic; k = 0;
    if (L.part(2)) for (const [n, why, q] of roles) { await L.ask({ title: q, text: 'Подумай, хто яка за характером.', cols: 3, keep: true, setup: b => b.querySelectorAll('.opts2 button').forEach((c, i) => c.insertAdjacentHTML('afterbegin', `<img src="${pic(roles[i][0])}" width="64" alt="" style="display:block;margin:auto">`)), options: roles.map(r => ({ t: r[0], ok: r[0] === n, say: r[0] === n ? `${n}: ${why}.` : `${r[0]}: ${r[1]}. Може, хтось інший?` })) }); L.step(++k); }

    L.part(3); L.goal('Клич друзів по одному й став кожну на кнопку. Останню кнопку тримай ти', 4); L.buddies([[-4, 6], [0, 7], [4, 6]]);
    const btns = [['#f0459a', -11, 0], ['#1f86e8', 11, 0], ['#f2a900', -8, 9], ['#28a745', 8, 6]].map(([c, x, z], i) => L.pad(x, z, c, 1.5, 392 + i * 80));
    const lever = { x: 0, z: 2.7, gag() { L.miss += 0.5; popcorn(5); L.say('Ще не всі на місцях! Лови попкорн!'); } }; L.label('Пуск', 0, 2.6, 1.6, 0.4, '#e3237b');
    await L.team(btns, lever); popcorn(16); calm = 1.4; L.sky('#ffffff', '#a9e2ff'); [...L.friends, ...L.humans].forEach(p => { p.mood = 'cheer'; }); L.goal('Система охолодження працює!'); await L.wait(2.6);
  }
});

/* ============ 8. Острів емоцій ============ */
BM.LEVELS.push({
  name: 'Emotion Island', sub: 'Острів емоцій', gem: 'Кристал Серця', color: '#e8408c', pic: '💗', skills: ['Дружба', 'Творчість'],
  story: 'Погода на острові залежить від настрою мешканців. Зараз тут дощ. Допоможи друзям, і вийде веселка!',
  tasks: ['Підтримай зайчика, який програв', 'Допоможи панді заспокоїтися', 'Помири друзів через іграшку', 'Проведи песика крізь темряву'], end: 'Веселка сяє, а хмари танцюють!',
  async run(L) {
    const R = 18; L.arena(R, ['#7fc98a', '#8fd69a', '#72bd7e'], ['#8a78b8', '#6a5a98', '#ffb0d8', '#ffffff']);
    const N = 460, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 44; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = (Math.random() - 0.5) * 44; } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const rain = new THREE.Points(rg, new THREE.PointsMaterial({ color: '#3d7fd6', size: 0.28, transparent: true, opacity: 0.85 })); L.g.add(rain);
    let mood = 0, shown = 0; const sad = new THREE.Color('#8494b5'), glad = new THREE.Color('#ffffff'), col = new THREE.Color();
    const clouds = [[-9, -11], [0, -13], [9, -11]].map(([x, z]) => L.add([P('low', '#ffffff', [0, 0, 0], [2.6, 1.5, 1.6]), P('low', '#ffffff', [2, -0.3, 0], [1.6, 1.1, 1.2]), P('low', '#ffffff', [-2, -0.3, 0], [1.7, 1.1, 1.2]), P('ball', '#33197a', [-0.6, 0.1, 1.5], [0.16, 0.25, 0.1]), P('ball', '#33197a', [0.6, 0.1, 1.5], [0.16, 0.25, 0.1]), P('ball', '#ff9fbd', [-1.2, -0.3, 1.4], [0.3, 0.17, 0.1]), P('ball', '#ff9fbd', [1.2, -0.3, 1.4], [0.3, 0.17, 0.1])], x, 8, z));
    const bow = new THREE.Group(); ['#ff4b4b', '#ff9d2e', '#ffe14d', '#3ccf6a', '#2fa4ff', '#8d4bff'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(15 - i * 0.75, 0.4, 8, 48, PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 })); bow.add(m); }); bow.position.set(0, -1, -19); L.g.add(bow);
    L.tick(dt => { shown += (mood - shown) * Math.min(1, dt * 1.5); col.copy(sad).lerp(glad, shown); A.sky.material.color.copy(col); A.scene.fog.color.set('#7f8fb0').lerp(new THREE.Color('#a9e2ff'), shown); rain.material.opacity = 0.85 * Math.max(0, 1 - shown * 1.15); for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= dt * 20; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 18; } rg.attributes.position.needsUpdate = true; bow.children.forEach(m => { m.material.opacity = Math.max(0, shown - 0.55) * 1.9; }); clouds.forEach((c, i) => { c.position.y = 8 + Math.sin(L.t * (1 + shown * 4) + i) * (0.2 + shown * 0.7); c.rotation.z = Math.sin(L.t * 3 + i) * 0.16 * shown; }); });
    L.add([...L.tree(-15, -8, '#ff9fc7'), ...L.tree(15, -8, '#ffb0d8'), ...L.tree(-16, 6, '#b48cff'), ...L.tree(16, 7, '#ff9fc7')]);
    const hare = L.npc('hare', -10, 3), panda = L.npc('panda', 10, 3), f1 = L.npc('squirrel', -6.5, -7), f2 = L.npc('hedgehog', -3.5, -7), pup = L.npc('puppy', 6, -8); f1.yaw = 1.2; f2.yaw = -1.2; pup.yaw = 0.3; const ball = L.pic('🧸', -5, 1.4, -6.8, 1.5); L.bob(ball);
    const FEEL = [['😢', 'Сум'], ['😠', 'Злість'], ['😨', 'Страх'], ['😊', 'Радість'], ['😳', 'Сором'], ['😲', 'Подив']], feel = async (who, story, ok) => L.ask({ title: `Що відчуває ${who}?`, text: story, options: shuffle([FEEL.find(f => f[1] === ok), ...shuffle(FEEL.filter(f => f[1] !== ok)).slice(0, 3)]).map(([h, t]) => ({ h, t, ok: t === ok, say: t === ok ? `Так, це ${t.toLowerCase()}. Назвати почуття — вже півділа.` : 'Прочитай ще раз, що сталося.' })) });
    const help = (title, text, opts) => L.ask({ title, text, cols: 1, options: opts.map(([t, ok, say]) => ({ t, ok: !!ok, say })) }), better = (n, k, t) => { mood = k / 4; n.forEach(q => { q.mood = 'cheer'; }); L.step(k); L.yes(t, n[0]); };

    L.parkour(-10.5, 11, ['#ffb0d8', '#b48cff', '#8fdcff']); L.goal('Підійди до мешканців острова й допоможи', 4); const ppl = [{ x: -10, z: 3, id: 0 }, { x: 10, z: 3, id: 1 }, { x: -5, z: -5.6, id: 2 }]; let left = ppl, k = 0;
    while (left.length) {
      const s = await L.touch(left, { r: 2.6 }); left = left.filter(q => q !== s);
      if (s.id === 0) { await feel('зайчик', 'Він програв перегони. Вушка опустилися, на очах сльози.', 'Сум'); await help('Як підтримати зайчика?', '', [['Сісти поруч і сказати: «Прикро, коли так. Я з тобою»', 1, 'Зайчик усміхнувся: його почули.'], ['Сказати: «Не плач, це дрібниця!»', 0, 'Для нього це не дрібниця. Спробуй інакше.'], ['Засміятися: «Ти повільний!»', 0, 'Ой, від цього дощ посилився.']]); better([hare], ++k, 'Дощ слабшає!'); }
      if (s.id === 1) {
        await feel('панда', 'Хтось зламав її вежу з кубиків. Вона тупоче й стискає лапи.', 'Злість');
        await L.panel('Подихай разом із пандою', 'Торкнися кола, коли воно найбільше. Три рази.', '<div style="height:210px;display:grid;place-items:center"><button id="br" style="width:190px;height:190px;border-radius:50%;background:#9fe0ff;font-weight:800;font-size:22px">Вдих</button></div>', (b, close, msg) => { let t = 0, n = 0, end = false, was = 0; const q = b.querySelector('#br'); const off = L.tick(dt => { t += dt; const v = (1 - Math.cos(t * 1.5)) / 2; q.style.transform = `scale(${0.45 + v * 0.55})`; q.textContent = Math.sin(t * 1.5) > 0 ? 'Вдих' : 'Видих'; q.toggleAttribute('data-ok', v > 0.86 && !end && t - was > 1.5); q.style.background = v > 0.8 ? '#7de0a6' : '#9fe0ff'; }); q.onclick = () => { if (end || t - was < 1) return; const v = (1 - Math.cos(t * 1.5)) / 2; if (v > 0.68) { was = t; n++; tone(392 + n * 60, 0, 0.7, 'sine', 0.15); msg(['', 'Раз. Лапи розтискаються', 'Два. Плечі опускаються', 'Три. Спокійно'][n]); if (n === 3) { end = true; off(); setTimeout(close, 1100); } } else msg('Дочекайся, поки коло виросте й позеленіє'); }; });
        await help('Панда заспокоїлася. Що далі?', '', [['Сказати: «Мені не подобається, коли ламають мою вежу»', 1, 'Чесно й без образ!'], ['Зламати чужу вежу у відповідь', 0, 'Тоді злитимуться вже двоє.'], ['Мовчати й дутися весь день', 0, 'Ніхто не здогадається, що сталося.']]); better([panda], ++k, 'Хмари розходяться!');
      }
      if (s.id === 2) { await help('Білочка та їжачок не поділили ведмедика', 'Обоє тягнуть його до себе. Що запропонуєш?', [['Гратися по черзі або придумати гру на двох', 1, 'Вони вже грають у лікарню для ведмедиків!'], ['Забрати іграшку собі', 0, 'Тоді засмутяться обоє.'], ['Хай виграє сильніший', 0, 'Так програє дружба.']]); better([f1, f2], ++k, 'Друзі помирилися!'); }
    }
    await L.touch([pup], { r: 2.4 }); await feel('песик', 'Йому треба додому крізь темну печеру. Він тремтить і ховає хвостик.', 'Страх'); await help('Як допомогти песику?', '', [['«Боятися нормально. Ходімо разом, я світитиму»', 1, 'Песик узяв тебе за лапу.'], ['«Не будь боягузом!»', 0, 'Від цього страх лише росте.'], ['Лишити його тут самого', 0, 'Йому стане ще страшніше.']]);
    L.goal('Проведи песика за ліхтариками. Кущі рухаються!'); pup.follow = L.p; const dark = [[2, -3], [-3, 1], [4, 5], [-2, 9], [0, 14]], lamps = dark.map(([x, z], i) => { const m = L.add([P('cyl', '#5a4a80', [0, 0.9, 0], [0.12, 1.8, 0.12]), P('ball', '#fff2a8', [0, 2.1, 0], 0.42)], x, 0, z); return { x, z, m }; });
    const bushes = [[-1, 3], [3, 1.5], [1, 7.2], [-5, 5.5], [6.5, 8]].map(([x, z], i) => { const o = { x, z, r: 1.1 }, m = L.add([P('low', '#2f6b4a', [0, 0.7, 0], [1.3, 1.1, 1.2]), P('low', '#3a7d58', [0.6, 0.5, 0.4], 0.8)], x, 0, z); L.obs.push(o); L.tick(() => { o.x = x + Math.sin(L.t * 0.9 + i * 2) * 1.5; m.position.x = o.x; }); return o; }); const was = mood; mood = 0.35;
    for (const [i, l] of lamps.entries()) { await L.touch([l], { r: 1.8 }); L.yes('', l); L.say(['Не страшно, коли ти поруч!', 'Дивись, я виляю хвостиком', 'Це просто кущ!', 'Майже вдома', 'Дякую!'][i]); }
    pup.follow = null; mood = 1; bushes.length = 0; [hare, panda, f1, f2, pup].forEach(q => { q.mood = 'cheer'; }); L.step(4); L.goal('Веселка! Хмари танцюють!'); L.humans.forEach(p => { p.mood = 'cheer'; }); await L.wait(3);
  }
});

/* ============ 9. Планета рятівників ============ */
BM.LEVELS.push({
  name: 'Eco Planet', sub: 'Планета рятівників', gem: 'Кристал Життя', color: '#2c9c3f', pic: '🌱', skills: ['Майстерність', 'Дружба'],
  story: 'На планеті з’явилося сміття, річка забруднилася, звірята втратили домівки. Поверни їй кольори!',
  tasks: ['Розсортуй сміття', 'Очисти річку', 'Посади дерева', 'Дай речам друге життя', 'Збережи воду й світло'], end: 'Планета знову зелена, звірята святкують!',
  async run(L) {
    const R = 18; L.arena(R, ['#ffffff', '#ececec', '#dcdcdc'], ['#8a6242', '#6b4a30', '#a5b58a', '#c2cfa8']); let life = 0, shown = 0; const c0 = new THREE.Color('#a39a78'), c1 = new THREE.Color('#79d957'), s0 = new THREE.Color('#b9b09a'), s1 = new THREE.Color('#ffffff');
    L.tick(dt => { shown += (life - shown) * Math.min(1, dt * 1.5); L.floor.material.color.copy(c0).lerp(c1, shown); A.sky.material.color.copy(s0).lerp(s1, shown); }); const brighter = (k, t) => { life = k / 5; L.yes(t, L.p); };
    L.add([P('box', '#5aa7c9', [0, 0.03, -10], [34, 0.06, 4.4]), P('box', '#c98a4b', [0, 0.12, -10], [2.8, 0.2, 5])]); const bins = [['Папір', '#1f86e8', -6, 'paper'], ['Пластик', '#f2b200', 0, 'plastic'], ['Скло', '#28a745', 6, 'glass']].map(([n, c, x, k]) => { L.add([P('box', c, [0, 1, 0], [1.8, 2, 1.6]), P('box', '#ffffff', [0, 2.1, 0], [2, 0.25, 1.8])], x, 0, -5.4); L.obs.push({ x, z: -5.4, r: 1.3 }); L.label(n, x, 3.5, -5.2, 0.52, c); return { x, z: -3.4, k, n }; });

    L.parkour(0, -14.6); L.goal('Підніми сміття й віднеси у правильний бак', 6); const kinds = shuffle([['📰', 'paper', 'Газета'], ['📦', 'paper', 'Коробка'], ['🧴', 'plastic', 'Пляшка від шампуню'], ['🥤', 'plastic', 'Пластиковий стакан'], ['🍯', 'glass', 'Скляна банка'], ['🍾', 'glass', 'Скляна пляшка']]), spots = [[-10, 3], [9, 2], [-4, 8], [5, 9], [-13, 8], [13, 8]]; let left = kinds.map(([e, k, n], i) => ({ x: spots[i][0], z: spots[i][1], k, n, m: L.bob(L.pic(e, spots[i][0], 1, spots[i][1], 1.7)) })), k = 0;
    if (!L.part(0)) { left.forEach(q => { q.m.visible = false; }); left = []; }
    while (left.length) { const t = await L.touch(left, { r: 1.7 }); left = left.filter(q => q !== t); t.m.stopBob(); L.carry(t.m, t.by); A.sfx.candy(4); L.say(`${t.n}. Куди?`); for (;;) { const b = await L.touch(bins, { r: 1.7, edge: true, ok: bins.find(b => b.k === t.k) }); if (b.k === t.k) break; L.oops(`${t.n}: це не «${b.n}»`); } L.drop(t.m); t.m.visible = false; L.step(++k); L.yes('Хрум! Смачного, баку!', { x: 0, z: -4 }); } brighter(1, 'Чисто!');

    L.goal('Підійди до річки'); const river = L.part(1); if (river) await L.touch([{ x: 0, z: -7 }], { r: 2.4 });
    if (river) await L.panel('Очисти річку', 'Витягуй сміття. Мешканців річки не чіпай!', '<div class="river"></div>', (b, close, msg) => {
      const r = b.firstElementChild, list = shuffle([['🥫', 1], ['👟', 1], ['🧢', 1], ['🥤', 1], ['🛍️', 1], ['🧦', 1], ['🦆', 0], ['🐟', 0], ['🐸', 0]]); let n = 0, end = false, t = 0; const it = list.map(([e, bad], i) => { const q = document.createElement('button'); q.className = 'em'; q.textContent = e; q.setAttribute('aria-label', bad ? 'Сміття' : 'Мешканець річки'); if (bad) q.dataset.ok = ''; r.append(q); q.onclick = () => { if (q.off || end) return; if (!bad) { L.miss += 0.5; msg('Кря! Я тут живу!'); return; } q.off = true; q.style.visibility = 'hidden'; q.removeAttribute('data-ok'); n++; A.sfx.candy(n * 2); msg(`Витягнуто ${n} з 6`); r.style.background = ['', '#7f9668', '#739d7c', '#67a493', '#5babab', '#4fb3c4', '#43baf0'][n]; if (n === 6) { end = true; off(); msg('Річка чиста!'); setTimeout(close, 1100); } }; return { q, x: i * 11 % 84, y: (i % 3) * 32, v: 3 + (i % 3) * 1.6 }; });
      const off = L.tick(dt => { t += dt; for (const o of it) { o.x = (o.x + o.v * dt) % 100; o.q.style.left = o.x - 10 + '%'; o.q.style.top = o.y + Math.sin(t * 2 + o.x) * 2 + '%'; } });
    }); brighter(2, 'Риби повернулися!');

    L.goal('Посади п’ять дерев: постій на лунці, поки росте', 5); left = [[-9, 2], [-4, 6.5], [3, 7.5], [9, 3], [0, 13]].map(([x, z]) => { L.add([P('ball', '#7a5230', [0, 0, 0], [1.1, 0.3, 1.1])], x, 0, z); return { x, z }; }); k = 0;
    if (!L.part(2)) { for (const s of left) L.add(L.tree(s.x, s.z - 1.6, '#3fb35a', 0.9)); left = []; }
    while (left.length) { const s = await L.touch(left, { r: 1.3 }), t = L.add(L.tree(0, 0, ['#3fb35a', '#ff9fc7', '#58c94f'][k % 3], 0.9), s.x, 0, s.z - 1.6); L.obs.pop(); let h = 0; t.scale.setScalar(0.01); L.ok = s; await L.until(dt => { if (L.near(s, 1.6)) { h += dt; if (Math.random() < 0.2) A.burst(s.x, 0.4, s.z, '#8fe268', 2, 3); } t.scale.setScalar(Math.max(0.01, h / 1.3)); return h > 1.3; }); L.obs.push({ x: s.x, z: s.z - 1.6, r: 0.6 }); left = left.filter(q => q !== s); L.step(++k); A.sfx.level(); } brighter(3, 'Ліс росте!'); [['squirrel', -11, 5], ['hare', 11, 6], ['hedgehog', -3, 10]].forEach(([a, x, z]) => { L.npc(a, x, z).mood = 'cheer'; });

    L.goal('Дай речам друге життя', 3); k = 0; if (L.part(3)) for (const [e, t, ok, a, b2] of [['🥫', 'Порожня бляшанка', ['🖍️', 'Стаканчик для олівців'], ['🎩', 'Капелюх'], ['🍲', 'Каструля для супу']], ['👕', 'Стара футболка', ['🛍️', 'Торбинка для покупок'], ['🪟', 'Вікно'], ['🔑', 'Ключ']], ['📦', 'Велика коробка', ['🏠', 'Будиночок для кота'], ['☂️', 'Парасолька'], ['🥄', 'Ложка']]]) { await L.ask({ title: `${t}: що з неї вийде?`, pic: em(e), cols: 3, options: [ok, a, b2].map(([h, t], i) => ({ h, t, ok: !i })) }); L.step(++k); } brighter(4, 'Нічого зайвого!');
    L.goal('Обери, як зберегти воду й світло', 3); k = 0; if (L.part(4)) for (const [q, ok, no] of [['Чистиш зуби. Що з краном?', 'Закрити, поки чищу', 'Хай тече, так веселіше'], ['Виходиш із кімнати. А лампа?', 'Вимкнути світло', 'Лишити, раптом повернуся'], ['Надворі сонячно. Як читати?', 'Відсунути штори', 'Увімкнути всі лампи']]) { await L.ask({ title: q, cols: 1, options: [{ t: ok, ok: true }, { t: no, say: 'А планеті це сподобається?' }] }); L.step(++k); } brighter(5, 'Планета сяє!');
    L.goal('Звірята влаштували свято!'); L.humans.forEach(p => { p.mood = 'cheer'; }); for (let i = 0; i < 5; i++) { A.burst((Math.random() - 0.5) * 12, 5, 2 + Math.random() * 6, A.CONFETTI, 22, 7); await L.wait(0.5); }
  }
});

/* ============ 10. Велика битва за світ ============ */
BM.LEVELS.push({
  name: 'The Final Boss', sub: 'Велика битва за світ', gem: 'Великий Кристал Світу', color: '#5a2fd6', pic: '👑', skills: ['Розум', 'Спритність', 'Дружба', 'Творчість', 'Майстерність'],
  story: 'Кристали треба повернути на вежу. Їх охороняє Хаосик, монстр, який усе плутає. Але чи справді він злий?',
  tasks: ['Швидкість: смуга перешкод', 'Логіка: механічна загадка', 'Пам’ять: послідовність символів', 'Команда: чотири механізми', 'Творчість: допоможи Хаосику'], end: 'Хаосик більше не заплутаний: тепер у нього є друзі. Світ врятовано!',
  async run(L) {
    L.sky('#b9a4ff', '#8f7be0'); L.goal('Випробування 1. Швидкість: добіжи до вежі', 5); L.say('Хаосик чекає на вежі!');
    L.island(0, 0, 4.5, 0, '#c3a4ff', '#5b3a9e'); const T = -58, R = 17, plate = (x, z, r, y, c, mv) => { const q = { x, z, r, y, dx: 0 }, m = L.add([P('cyl', c, [0, -0.25, 0], [r, 0.5, r]), P('cyl', '#ffffff', [0, 0.01, 0], [r * 0.7, 0.03, r * 0.7])], x, y, z); L.plats.push(q); if (mv) L.tick(() => { const n = x + Math.sin(L.t * mv) * 2.4; q.dx = n - q.x; q.x = n; m.position.x = n; }); q.m = m; return q; };
    const course = [plate(0, -7.4, 1.9, 0.3, '#ff5fa8'), plate(1.8, -11.6, 1.8, 0.8, '#28b4ff'), plate(0, -15.8, 1.9, 1.2, '#ffd02e', 1.1), plate(-1.6, -20, 1.8, 1.6, '#19c37d'), plate(0, -24.6, 2.8, 1.8, '#ffffff'), plate(0, -29.4, 1.9, 1.8, '#ff5fa8', 1.3), plate(1.4, -33.6, 1.8, 1.4, '#28b4ff'), plate(0, -37.6, 1.9, 0.8, '#ffd02e', -1.2)]; L.route = course; course[4].land = () => { L.check = { x: 0, y: 1.8, z: -24.6 }; };
    L.island(0, T, R, 0, '#8f7be0', '#43288f'); const d = []; for (let i = 0; i < 12; i++) { const q = at(i / 12 * PI * 2 + 0.26, R - 0.8); if (q.z > R - 3) continue; d.push(P('cyl', '#e9dfff', [q.x, 1.6, T + q.z], [0.5, 3.2, 0.5]), P('oct', ['#ff5fa8', '#ffd02e', '#28e0ff', '#19c37d'][i % 4], [q.x, 3.9, T + q.z], [0.5, 0.8, 0.5])); L.obs.push({ x: q.x, z: T + q.z, r: 0.6 }); }
    d.push(P('cyl', '#d9c7f5', [0, 0.4, T - 8], [3, 0.8, 3]), P('cyl', '#ffffff', [0, 1, T - 8], [2.2, 0.5, 2.2])); L.add(d); L.obs.push({ x: 0, z: T - 8, r: 3 });
    const ch = L.npc('chaos', 0, T - 8, 1.25); ch.m.scale.setScalar(1.35); const gem = L.add([P('oct', '#b48cff', [0, 0, 0], [1, 1.7, 1])], 0, 6.6, T - 8); L.tick(() => { gem.rotation.y = L.t; });
    await L.touch([{ x: 0, z: T + 13 }], { r: 3 }); L.check = { x: 0, y: 0, z: T + 9 }; L.step(1); L.yes('Випробування 1 пройдено!', L.p);

    L.goal('Випробування 2. Логіка: увімкни всі ліхтарі', 5); L.step(1); L.say('Хаосик: «Ха! Я все переплутав!»'); await L.touch([{ x: -7, z: T + 3 }], { r: 2 });
    await L.panel('Механічна загадка', 'Кожна кнопка перемикає свій ліхтар і сусідні. Запали всі п’ять.', '<div class="opts2" style="grid-template-columns:repeat(5,1fr)"></div>', (b, close, msg) => {
      const g = b.firstElementChild; let s = [1, 1, 1, 1, 1], need = new Set(shuffle([0, 1, 2, 3, 4]).slice(0, 2)), end = false, n = 0; const flip = i => { for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < 5) s[j] ^= 1; }; need.forEach(flip); if (s.every(v => v)) { need = new Set([1, 3]); s = [1, 1, 1, 1, 1]; need.forEach(flip); }
      const paint = () => { g.innerHTML = s.map((v, i) => `<button data-i="${i}" ${need.has(i) && !end ? 'data-ok' : ''} aria-label="Ліхтар ${i + 1} ${v ? 'горить' : 'не горить'}" style="padding:4px;background:${v ? '#ffe14d' : '#4a3a78'}"><span class="em" style="${v ? '' : 'filter:grayscale(1) brightness(.6)'}">💡</span></button>`).join(''); }; paint();
      g.onclick = e => { const q = e.target.closest('button'); if (!q || end) return; const i = +q.dataset.i; flip(i); need.has(i) ? need.delete(i) : need.add(i); n++; A.sfx.candy(s.reduce((a, v) => a + v, 0) * 2); if (s.every(v => v)) { end = true; msg('Механізм працює!'); A.sfx.level(); setTimeout(close, 1100); } else msg(n > 6 ? 'Підказка: натисни ту саму кнопку двічі, і все повернеться, як було.' : ''); paint(); };
    }); L.step(2);

    L.goal('Випробування 3. Пам’ять: повтори символи', 5); L.step(2); const pads = [['⭐', '#ffc400', 523], ['💗', '#ff5fa8', 587], ['🌙', '#28b4ff', 659], ['🍀', '#19c37d', 784]].map(([e, c, f], i) => { const q = at(PI / 4 + i * PI / 2, 5.4), p = L.pad(q.x, T + 5 + q.z, c, 1.6, f); L.pic(e, q.x, 1.5, T + 5 + q.z - 1, 1.5); return p; });
    await L.touch([{ x: 0, z: T + 5 }], { r: 1.6 }); const st = L.step; L.step = () => {}; await L.sequence(pads, [4, 5]); L.step = st; L.step(3);

    L.goal('Випробування 4. Команда: чотири механізми разом', 4); L.buddies([[-3, T + 11], [0, T + 12], [3, T + 11]]); L.friends.forEach((f, i) => { f.z = T + 11; }); const btns = [[-11, 2], [11, 2], [-9, 10], [9, 10]].map(([x, z], i) => { L.add([P('cyl', '#5a4a80', [0, 1.4, 0], [0.3, 2.8, 0.3]), P('ring', '#ffd02e', [0, 3, 0], [0.8, 0.8, 1.4])], x, 0, T + z - 2); return L.pad(x, T + z, ['#f0459a', '#1f86e8', '#f2a900', '#28a745'][i], 1.5, 440 + i * 70); });
    await L.team(btns); L.goal('Випробування 5. Творчість: поговори з Хаосиком', 5); L.step(4); ch.mood = null; await L.touch([{ x: 0, z: T - 4 }], { r: 2 });

    await L.ask({ title: 'Хаосик', text: '«Я не хотів шкодити. Я просто заплутався й не знаю, як із вами дружити…» Що скажеш?', pic: em('👾'), cols: 1, options: [{ t: '«Ходімо з нами, навчимо!»', ok: true, say: 'У Хаосика засвітилися очі.' }, { t: '«Давай розплутаємо все разом»', ok: true, say: 'Хаосик уперше усміхнувся.' }, { t: '«Йди геть!»', say: 'Він заплаче й заплутає ще більше. Спробуй добром.' }] });
    const pick = async (title, list) => (await L.choose({ title, text: 'Тут немає неправильних відповідей.', cols: 3, keep: true, options: list.map(([h, t, v]) => ({ h, t, v, ok: true })), pick: (q, c, close) => { A.sfx.gold(); close(q); } })).v, head = ch.m.userData.head;
    const hat = await pick('Обери Хаосику шапку', [['👑', 'Корона', () => [P('cyl', '#ffc400', [0, 1.1, 0], [0.36, 0.2, 0.36]), ...[0, 1, 2, 3, 4].map(i => P('cone', '#ffc400', [Math.sin(i * 1.257) * 0.3, 1.32, Math.cos(i * 1.257) * 0.3], [0.1, 0.26, 0.1]))]], ['🎩', 'Циліндр', () => [P('cyl', '#241348', [0, 1.02, 0], [0.62, 0.06, 0.62]), P('cyl', '#241348', [0, 1.4, 0], [0.4, 0.75, 0.4]), P('cyl', '#ff5fa8', [0, 1.14, 0], [0.42, 0.14, 0.42])]], ['🎀', 'Бантик', () => [P('ball', '#ff5fa8', [-0.3, 1.12, 0.1], [0.32, 0.24, 0.13], [0, 0, -0.3]), P('ball', '#ff5fa8', [0.3, 1.12, 0.1], [0.32, 0.24, 0.13], [0, 0, 0.3]), P('ball', '#ffffff', [0, 1.1, 0.16], 0.12)]]]);
    head.add(BM.mesh(hat())); A.burst(0, 4, T - 8, A.CONFETTI, 24, 6);
    const job = await pick('Чим Хаосик займеться у вашій команді?', [['🎨', 'Малюватиме', 'художник'], ['🎪', 'Смішитиме', 'головний веселун'], ['🧩', 'Вигадуватиме ігри', 'винахідник ігор']]);
    ch.goal = { x: 0, z: T - 2 }; ch.y = 0; L.obs.forEach(o => { if (o.r === 3) o.r = 2.4; }); await L.wait(1.4); ch.mood = 'cheer'; L.step(5); L.goal(`Знайомтеся: Хаосик, ${job}!`); [...L.friends, ...L.humans].forEach(p => { p.mood = 'cheer'; });
    L.sky('#ffffff', '#a9e2ff'); for (let i = 0; i < 8; i++) { A.burst((Math.random() - 0.5) * 16, 6 + Math.random() * 3, T + Math.random() * 8, A.CONFETTI, 26, 8); await L.wait(0.45); }
  }
});

BM.adv.stop();
}
