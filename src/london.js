import * as THREE from 'three';

export class Rainfall {
  constructor(scene) {
    this.count = 380;
    this.positions = new Float32Array(this.count * 6);
    for (let i = 0; i < this.count; i += 1) this.reset(i, true);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
      color: 0xb9dded,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }));
    this.lines.frustumCulled = false;
    this.lines.visible = false;
    scene.add(this.lines);
  }

  reset(index, initial = false) {
    const offset = index * 6;
    const x = (Math.random() - 0.5) * 36;
    const y = initial ? Math.random() * 16 : 14 + Math.random() * 3;
    const z = 14 - Math.random() * 105;
    this.positions[offset] = x;
    this.positions[offset + 1] = y;
    this.positions[offset + 2] = z;
    this.positions[offset + 3] = x - 0.04;
    this.positions[offset + 4] = y + 0.55;
    this.positions[offset + 5] = z;
  }

  setVisible(visible) {
    this.lines.visible = visible;
  }

  update(delta, speed) {
    if (!this.lines.visible) return;
    for (let i = 0; i < this.count; i += 1) {
      const offset = i * 6;
      this.positions[offset + 1] -= delta * 10;
      this.positions[offset + 4] -= delta * 10;
      this.positions[offset + 2] += speed * delta * 0.12;
      this.positions[offset + 5] += speed * delta * 0.12;
      if (this.positions[offset + 1] < 0 || this.positions[offset + 2] > 16) this.reset(i);
    }
    this.lines.geometry.attributes.position.needsUpdate = true;
  }
}
