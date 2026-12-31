/* Фізика: арена, перешкоди, рух, батути, поглинання. Без графіки. */
window.BM = window.BM || {};

/* ---------- Налаштування балансу: міняти тут ---------- */
BM.CFG = {
  roundTime: 90,        // тривалість раунду, с
  arenaR: 24,           // радіус арени
  speed: 8.6,           // швидкість маленького героя
  botSpeed: 0.8,        // частка швидкості для ботів
  growth: 0.16,         // розмір = 1 + growth * √цукерок
  maxScale: 2.7,
  eatRatio: 1.18,       // у скільки разів треба бути більшим, щоб спіймати
  eatBonus: 5,          // бонус цукерок за спійманого
  safeStart: 10,        // перші секунди ніхто нікого не ловить
  comeBack: 5,          // через скільки секунд повертається (якщо ввімкнено)
  gravity: 27,
  bounce: 17.5,         // сила батута
  candies: 46, goldGround: 2, goldValue: 3, secretValue: 5
};

BM.TRAMPOLINES = [{ x: -12, z: 5, r: 2.1 }, { x: 12, z: 3, r: 2.1 }, { x: 0, z: 15, r: 2.1 }];
BM.WATERFALL = { x: 0, z: -19.2, secret: { x: 0, z: -21.7 } };

/* Круглі перешкоди. kind використовує game.js для малювання */
BM.OBSTACLES = [
  { x: -4.8, z: -20.6, r: 2.3, kind: 'rock' }, { x: 4.8, z: -20.6, r: 2.3, kind: 'rock' },
  { x: -8.6, z: -21, r: 2.2, kind: 'rock' }, { x: 8.6, z: -21, r: 2.2, kind: 'rock' },
  { x: 0, z: 0, r: 1.9, kind: 'crystal' },
  { x: -7, z: -8, r: 0.7, kind: 'lolly' }, { x: 8, z: -9, r: 0.7, kind: 'lolly' },
  { x: 16, z: -7, r: 0.7, kind: 'lolly' }, { x: -17, z: -5, r: 0.7, kind: 'lolly' },
  { x: 8, z: 11, r: 0.7, kind: 'lolly' }, { x: -7, z: 13, r: 0.7, kind: 'lolly' },
  { x: 18, z: 9, r: 1.5, kind: 'gum' }, { x: -18.5, z: 8, r: 1.5, kind: 'gum' },
  { x: -13, z: -12.5, r: 1.5, kind: 'gum' }, { x: 13.5, z: -14, r: 1.5, kind: 'gum' }
];

BM.scaleFor = n => Math.min(BM.CFG.maxScale, 1 + BM.CFG.growth * Math.sqrt(n));
BM.radius = p => 0.62 * p.scale;

BM.isFree = function (x, z, pad) {
  if (Math.hypot(x, z) > BM.CFG.arenaR - pad) return false;
  if (z < -17.5 && Math.abs(x) < 12) return false;               // печера за водоспадом лишається таємницею
  return BM.OBSTACLES.every(o => Math.hypot(x - o.x, z - o.z) > o.r + pad) &&
         BM.TRAMPOLINES.every(t => Math.hypot(x - t.x, z - t.z) > t.r + pad);
};
BM.randomSpot = function (pad) {
  for (let i = 0; i < 200; i++) {
    const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * BM.CFG.arenaR;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (BM.isFree(x, z, pad)) return { x, z };
  }
  return { x: 5, z: 5 };
};

/* Один крок руху героя. p.ix, p.iz: бажаний напрямок, довжина ≤ 1. Повертає 'bounce' | 'land' | null */
BM.movePlayer = function (p, dt) {
  const C = BM.CFG;
  const max = C.speed * (p.bot ? C.botSpeed : 1) / Math.pow(p.scale, 0.4);
  const k = 1 - Math.exp(-dt * (p.y > 0.05 ? 5 : 12));
  p.vx += (p.ix * max - p.vx) * k;
  p.vz += (p.iz * max - p.vz) * k;
  p.x += p.vx * dt; p.z += p.vz * dt;

  const r = BM.radius(p);
  for (const o of BM.OBSTACLES) {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 0.001, m = o.r + r * 0.8;
    if (d < m) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; }
  }
  const d = Math.hypot(p.x, p.z), lim = C.arenaR - r * 0.7;
  if (d > lim) { p.x *= lim / d; p.z *= lim / d; }

  let ev = null;
  if (p.y > 0 || p.vy > 0) {
    p.vy -= C.gravity * dt; p.y += p.vy * dt;
    if (p.y <= 0) { p.y = 0; p.vy = 0; ev = 'land'; }
  }
  if (p.y === 0 && p.jumpReq > 0) { p.vy = 9.8; p.y = 0.01; p.jumpReq = 0; return 'jump'; }
  if (p.y === 0) {
    const t = BM.TRAMPOLINES.find(t => Math.hypot(p.x - t.x, p.z - t.z) < t.r);
    if (t) { p.vy = C.bounce; p.y = 0.01; t.hit = 1; ev = 'bounce'; }
  }
  return ev;
};

/* Хто кого ловить. Повертає [більший, менший] або null; рівних м'яко розштовхує */
BM.meet = function (a, b, canEat) {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.001;
  const touch = (BM.radius(a) + BM.radius(b)) * 0.92;
  if (d > touch || Math.abs(a.y - b.y) > 1.3) return null;
  if (canEat && !(a.safe > 0) && !(b.safe > 0)) {
    if (a.scale >= b.scale * BM.CFG.eatRatio) return [a, b];
    if (b.scale >= a.scale * BM.CFG.eatRatio) return [b, a];
  }
  const push = (touch - d) / 2;
  a.x -= dx / d * push; a.z -= dz / d * push; b.x += dx / d * push; b.z += dz / d * push;
  return null;
};

/* Місця з урахуванням нічиєї: 1, 1, 3, 4 */
BM.rank = function (players) {
  const s = [...players].sort((a, b) => b.n - a.n);
  return s.map(p => ({ p, place: 1 + s.filter(q => q.n > p.n).length }));
};
