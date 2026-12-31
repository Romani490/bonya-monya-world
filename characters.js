/* Герої: опис, керування, 3D-моделі з простих форм, костюми за кожні 10 цукерок */
window.BM = window.BM || {};

BM.HEROES = [
  { id: 'bonya', name: 'Боня', gen: 'Боню', color: '#f0459a', keysText: 'W A S D', keys: ['KeyW', 'KeyS', 'KeyA', 'KeyD'],
    fur: '#ffffff', ear: '#f1ebe6', belly: '#ffffff', eye: '#2f86d6' },
  { id: 'monya', name: 'Моня', gen: 'Моню', color: '#1f86e8', keysText: '← ↑ ↓ →', keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
    fur: '#a55f2c', ear: '#74390f', belly: '#ffe9cf', eye: '#5b2f12' },
  { id: 'tina', name: 'Тіна', gen: 'Тіну', color: '#f2a900', keysText: 'I J K L', keys: ['KeyI', 'KeyK', 'KeyJ', 'KeyL'],
    fur: '#f3bd6c', ear: '#d8923c', belly: '#fff0d2', eye: '#5b3a12' },
  { id: 'pandusya', name: 'Пандуся', gen: 'Пандусю', color: '#28a745', keysText: 'T F G H', keys: ['KeyT', 'KeyG', 'KeyF', 'KeyH'],
    fur: '#ffffff', ear: '#26222e', belly: '#ffffff', eye: '#15121c', panda: true }
];

/* ---------- Злиття геометрії: багато форм в одну сітку з кольорами вершин ---------- */
BM.geo = {
  ball: new THREE.SphereGeometry(1, 22, 16), low: new THREE.BoxGeometry(1.7, 1.7, 1.7),
  cone: new THREE.ConeGeometry(1, 1, 18), cyl: new THREE.CylinderGeometry(1, 1, 1, 22),
  box: new THREE.BoxGeometry(1, 1, 1), ico: new THREE.IcosahedronGeometry(1, 0),
  ring: new THREE.TorusGeometry(1, 0.16, 10, 36), oct: new THREE.OctahedronGeometry(1, 0)
};
/* part(форма, колір, [x,y,z], [sx,sy,sz] | число, [rx,ry,rz]) */
BM.part = (g, c, p, s, r) => ({ g: BM.geo[g], c, p, s: typeof s === 'number' ? [s, s, s] : s, r: r || [0, 0, 0] });
BM.merge = function (parts) {
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), c = new THREE.Color();
  for (const q of parts) {
    m.compose(new THREE.Vector3(...q.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.r)), new THREE.Vector3(...q.s));
    const g = (q.g.index ? q.g.toNonIndexed() : q.g.clone()).applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    c.set(q.c);
    for (let i = 0; i < P.length; i += 3) { pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
};
BM.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
/* матеріал блокового світу: дрібні пікселі, як на кубиках */
BM.vox = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
BM.pixelate = m => { m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 pxq = vec4(transformed - objectNormal * 0.03, 1.0);\n#ifdef USE_INSTANCING\npxq = instanceMatrix * pxq;\n#endif\nvPx = pxq.xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPx;').replace('#include <color_fragment>', '#include <color_fragment>\nvec3 pxc = mod(floor(vPx * 3.0), 61.0);\nfloat pxh = fract(sin(dot(pxc, vec3(12.99, 78.23, 37.72))) * 4375.85);\ndiffuseColor.rgb *= 0.88 + 0.2 * pxh;');
}; return m; };
BM.pixelate(BM.vox);
BM.mesh = function (parts, shadow) {
  const m = new THREE.Mesh(BM.merge(parts), BM.mat);
  m.castShadow = shadow !== false; return m;
};

BM.buildHero = function (h) {
  const P = BM.part, g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  const limb = h.panda ? h.ear : h.fur;
  g.add(body); body.add(head); head.position.y = 1.18;

  const add = (parent, parts, x, y, z) => { const m = BM.mesh(parts); m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m; };

  // тулуб, живіт, нашийник, рюкзак
  add(body, [
    P('ball', h.fur, [0, 0.72, 0], [0.5, 0.52, 0.45]),
    P('ball', h.belly, [0, 0.68, 0.12], [0.37, 0.42, 0.37]),
    ...(h.panda ? [P('ball', h.ear, [0, 0.95, 0], [0.49, 0.25, 0.44])] : []),
    P('ring', h.color, [0, 1.08, 0.02], [0.33, 0.33, 0.5], [Math.PI / 2, 0, 0]),
    ...(h.animal ? [] : [P('ball', h.color, [0, 0.78, -0.46], [0.34, 0.37, 0.22]), P('ball', h.color, [0, 0.64, -0.64], [0.22, 0.17, 0.12]), P('ball', '#ffffff', [0, 0.72, -0.755], 0.04)])
  ]);

  // голова й обличчя
  const face = [
    P('ball', h.fur, [0, 0.42, 0], [0.62, 0.57, 0.55]),
    P('ball', h.fur, [-0.3, 0.27, 0.2], [0.3, 0.27, 0.3]), P('ball', h.fur, [0.3, 0.27, 0.2], [0.3, 0.27, 0.3]),
    P('ball', h.belly, [0, 0.25, 0.42], [0.27, 0.2, 0.22]),
    P('ball', '#231a26', [0, 0.36, 0.63], [0.095, 0.07, 0.06]),
    P('ball', '#8e1f3c', [0, 0.15, 0.545], [0.13, 0.1, 0.08]), P('ball', '#ff7f9f', [0, 0.115, 0.6], [0.085, 0.06, 0.05]),
    P('ball', '#ff9fbd', [-0.42, 0.24, 0.42], [0.1, 0.06, 0.05]), P('ball', '#ff9fbd', [0.42, 0.24, 0.42], [0.1, 0.06, 0.05])
  ];
  for (const s of [-1, 1]) {
    if (h.panda) face.push(P('ball', h.ear, [s * 0.255, 0.45, 0.42], [0.19, 0.21, 0.13], [0, 0, s * -0.5]));
    face.push(
      P('ball', '#ffffff', [s * 0.235, 0.47, 0.465], [0.145, 0.165, 0.09]),
      P('ball', h.eye, [s * 0.228, 0.465, 0.5], [0.115, 0.14, 0.075]),
      P('ball', '#120d18', [s * 0.226, 0.465, 0.532], [0.075, 0.1, 0.055]),
      P('ball', '#ffffff', [s * 0.226 + 0.035, 0.52, 0.578], 0.032)
    );
  }
  if (h.panda) face.push(P('ball', h.ear, [-0.46, 0.88, -0.05], [0.21, 0.21, 0.13]), P('ball', h.ear, [0.46, 0.88, -0.05], [0.21, 0.21, 0.13]));
  else face.push(P('ball', h.fur, [0, 0.98, 0.06], [0.2, 0.13, 0.18]), P('ball', h.fur, [-0.13, 0.93, 0.14], 0.13), P('ball', h.fur, [0.14, 0.94, 0.1], 0.13));
  // бантик
  const bx = 0.4, by = h.panda ? 1.02 : 0.95;
  if (!h.animal) face.push(
    P('ball', h.color, [bx - 0.21, by + 0.05, 0.12], [0.21, 0.17, 0.09], [0, 0, -0.35]),
    P('ball', h.color, [bx + 0.21, by - 0.02, 0.12], [0.21, 0.17, 0.09], [0, 0, 0.25]),
    P('ball', '#ffffff', [bx, by, 0.17], [0.075, 0.085, 0.07])
  );
  add(head, face);

  const ears = [];
  if (!h.panda && !h.noEars) for (const s of [-1, 1]) ears.push(add(head, [
    P('ball', h.ear, [s * 0.1, -0.3, 0], [0.17, 0.4, 0.22], [0, 0, s * 0.16]),
    P('ball', h.ear, [s * 0.15, -0.55, 0.02], [0.17, 0.19, 0.2])
  ], s * 0.56, 0.68, -0.02));

  const arms = [-1, 1].map(s => add(body, [P('ball', limb, [s * 0.09, -0.17, 0.05], [0.14, 0.25, 0.15], [0, 0, s * 0.35])], s * 0.42, 0.95, 0.03));
  const feet = [-1, 1].map(s => add(g, [P('ball', limb, [0, 0.14, 0.07], [0.2, 0.16, 0.27])], s * 0.23, 0, 0.02));
  const tail = add(body, h.panda ? [P('ball', h.fur, [0, 0, -0.05], 0.13)] : [P('ball', h.fur, [0, 0.14, -0.09], [0.1, 0.24, 0.11], [-0.5, 0, 0])], 0, 0.42, -0.42);

  // костюми: 10, 20, 30, 40 цукерок
  const costume = [
    add(body, [P('cone', h.color, [0, 0.62, -0.1], [0.72, 0.85, 0.66])]),
    add(head, [P('cyl', '#1b1430', [-0.235, 0.47, 0.57], [0.18, 0.05, 0.16], [Math.PI / 2, 0, 0]), P('cyl', '#1b1430', [0.235, 0.47, 0.57], [0.18, 0.05, 0.16], [Math.PI / 2, 0, 0]),
      P('box', '#ffd02e', [0, 0.52, 0.59], [0.18, 0.05, 0.05]), P('ball', '#ffffff', [-0.29, 0.53, 0.6], [0.05, 0.03, 0.02]), P('ball', '#ffffff', [0.18, 0.53, 0.6], [0.05, 0.03, 0.02])]),
    add(body, [-1, 1].flatMap(s => [P('ball', '#ffffff', [s * 0.72, 1.12, -0.5], [0.44, 0.24, 0.07], [0, 0, s * 0.6]), P('ball', '#d9f3ff', [s * 0.62, 0.84, -0.5], [0.32, 0.17, 0.06], [0, 0, s * 0.1])])),
    add(head, [P('cyl', '#ffc400', [-0.08, 1.06, 0], [0.27, 0.16, 0.27]), ...[0, 1, 2, 3, 4].map(i => P('cone', '#ffc400', [-0.08 + Math.sin(i * 1.257) * 0.23, 1.22, Math.cos(i * 1.257) * 0.23], [0.09, 0.2, 0.09])), P('ball', '#ff3f7f', [-0.08, 1.07, 0.27], 0.06)])
  ];
  costume.forEach(c => c.visible = false);

  g.userData = { body, head, ears, arms, feet, tail, costume, phase: Math.random() * 6 };
  return g;
};
BM.COSTUME_NAMES = ['плащ', 'круті окуляри', 'крильця', 'корона'];
BM.setCostume = (g, level) => {
  const c = g.userData.costume;
  c[0].visible = level === 1 || level === 2;   // плащ змінюється на крильця
  c[1].visible = level >= 2;
  c[2].visible = level >= 3;
  c[3].visible = level >= 4;
};

/* mood: 'run' | 'air' | 'cheer' | 'idle' */
BM.animateHero = function (g, dt, mood, speed) {
  const u = g.userData, t = (u.phase += dt * (mood === 'run' ? 6 + speed * 1.1 : 3)), s = Math.sin(t), run = mood === 'run';
  u.body.position.y = run ? Math.abs(s) * 0.12 : mood === 'cheer' ? Math.abs(Math.sin(t * 1.6)) * 0.35 : Math.sin(t) * 0.015;
  u.body.rotation.x = run ? 0.13 : 0;
  u.body.rotation.z = run ? Math.sin(t) * 0.06 : mood === 'cheer' ? Math.sin(t * 1.6) * 0.12 : 0;
  u.head.rotation.z = run ? -Math.sin(t) * 0.05 : Math.sin(t * 0.5) * 0.06;
  u.feet.forEach((f, i) => {
    const k = Math.sin(t + i * Math.PI);
    f.position.z = 0.02 + (run ? k * 0.27 : 0);
    f.position.y = run ? Math.max(0, Math.cos(t + i * Math.PI)) * 0.17 : mood === 'air' ? -0.05 : 0;
  });
  u.arms.forEach((a, i) => {
    const side = i ? 1 : -1;
    a.rotation.x = run ? Math.sin(t + (1 - i) * Math.PI) * 0.7 : 0;
    a.rotation.z = mood === 'air' || mood === 'cheer' ? side * 2.3 : side * 0.12;
  });
  const flap = mood === 'air' ? 1.1 : run ? 0.25 + s * 0.15 : 0.05;
  u.ears.forEach((e, i) => { e.rotation.z += ((i ? 1 : -1) * flap - e.rotation.z) * Math.min(1, dt * 12); });
  u.tail.rotation.y = Math.sin(t * 1.8) * 0.5;
};
