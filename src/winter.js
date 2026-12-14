import * as THREE from 'three';

function createFlakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(16, 16, 1, 16, 16, 15);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.65, 'rgba(255,255,255,0.95)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

export class Snowfall {
  constructor(scene) {
    this.count = 700;
    this.positions = new Float32Array(this.count * 3);
    this.fallSpeeds = new Float32Array(this.count);
    for (let i = 0; i < this.count; i += 1) this.reset(i, true);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.16,
      map: createFlakeTexture(),
      transparent: true,
      opacity: 0.9,
      alphaTest: 0.08,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(geometry, material);
    this.points.frustumCulled = false;
    this.points.visible = false;
    scene.add(this.points);
  }

  reset(index, initial = false) {
    const offset = index * 3;
    this.positions[offset] = (Math.random() - 0.5) * 42;
    this.positions[offset + 1] = initial ? Math.random() * 16 : 14 + Math.random() * 3;
    this.positions[offset + 2] = 15 - Math.random() * 110;
    this.fallSpeeds[index] = 1.1 + Math.random() * 1.8;
  }

  setVisible(visible) {
    this.points.visible = visible;
  }

  update(delta, speed) {
    if (!this.points.visible) return;
    for (let i = 0; i < this.count; i += 1) {
      const offset = i * 3;
      this.positions[offset] += delta * 0.32;
      this.positions[offset + 1] -= this.fallSpeeds[i] * delta;
      this.positions[offset + 2] += speed * delta * 0.16;
      if (this.positions[offset] > 21) this.positions[offset] = -21;
      if (this.positions[offset + 2] > 16) this.positions[offset + 2] = -95;
      if (this.positions[offset + 1] < 0) this.reset(i);
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
