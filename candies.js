/* Цукерки: звичайні, золоті (на землі й над батутами) та секретна за водоспадом */
window.BM = window.BM || {};

BM.Candies = function (scene) {
  const P = BM.part, C = BM.CFG;
  const wrap = BM.merge([
    P('ball', '#ffffff', [0, 0, 0], 0.34),
    P('ring', '#fff7a8', [0, 0, 0], [0.33, 0.33, 0.4], [0, 0.6, 0]),
    P('cone', '#ffffff', [-0.45, 0, 0], [0.22, 0.32, 0.22], [0, 0, -Math.PI / 2]),
    P('cone', '#ffffff', [0.45, 0, 0], [0.22, 0.32, 0.22], [0, 0, Math.PI / 2])
  ]);
  const colors = ['#ff3f8e', '#28b4ff', '#8d4bff', '#ff7a1a', '#19c37d', '#ff4b4b'].map(c => new THREE.Color(c));
  const gold = new THREE.Color('#ffc21a');
  this.list = [];
  const add = (kind, home) => this.list.push({ kind, home, x: 0, y: 0, z: 0, wait: 0, grow: 0, color: kind === 'normal' ? colors[this.list.length % colors.length] : gold });
  for (let i = 0; i < C.candies; i++) add('normal');
  for (let i = 0; i < C.goldGround; i++) add('gold');
  for (const t of BM.TRAMPOLINES) add('gold', { x: t.x, y: 4.6, z: t.z });
  add('secret', { x: BM.WATERFALL.secret.x, y: 0.7, z: BM.WATERFALL.secret.z });

  const mesh = this.mesh = new THREE.InstancedMesh(wrap, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }), this.list.length);
  mesh.castShadow = true; mesh.frustumCulled = false;
  this.list.forEach((c, i) => mesh.setColorAt(i, c.color));
  scene.add(mesh);

  this.place = c => {
    const s = c.home || Object.assign({ y: 0.55 }, BM.randomSpot(0.8));
    c.x = s.x; c.y = s.y; c.z = s.z; c.wait = 0; c.grow = 0;
  };
  this.reset = () => this.list.forEach(this.place);

  /* Повертає список зібраних цукерок для героя p */
  this.collect = p => {
    const got = [], r = BM.radius(p);
    for (const c of this.list) {
      if (c.wait > 0 || c.grow < 0.5) continue;
      const mid = p.y + 0.9 * p.scale;
      if (Math.hypot(p.x - c.x, p.z - c.z) < r + 0.45 && Math.abs(mid - c.y) < 0.95 * p.scale + 0.5) {
        c.wait = c.kind === 'secret' ? 1e9 : c.home ? 9 : c.kind === 'gold' ? 7 : 1.5 + Math.random() * 2.5;
        got.push(c);
      }
    }
    return got;
  };
  this.value = c => c.kind === 'gold' ? C.goldValue : c.kind === 'secret' ? C.secretValue : 1;

  const o = new THREE.Object3D(); let time = 0;
  this.update = dt => {
    time += dt;
    for (const c of this.list) {
      if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0) this.place(c); }
      else c.grow = Math.min(1, c.grow + dt * 3);
    }
  };
  /* maxZ: у меню ховаємо цукерки, які затуляли б героїв */
  this.draw = maxZ => {
    this.list.forEach((c, i) => {
      const big = c.kind === 'normal' ? 1 : c.kind === 'gold' ? 1.45 : 2;
      o.position.set(c.x, c.y + Math.sin(time * 2.5 + i) * 0.1 + (big - 1) * 0.3, c.z);
      o.rotation.set(0, time * 1.4 + i, 0.35);
      o.scale.setScalar(c.wait > 0 || c.z > maxZ ? 0.0001 : c.grow * big);
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  this.reset();
};
