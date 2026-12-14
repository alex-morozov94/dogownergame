import * as THREE from 'three';

export class NeonAtmosphere {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);

    const sun = new THREE.Group();
    sun.position.set(0, 14, -82);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(8, 48),
      new THREE.MeshBasicMaterial({ color: 0xff8b65, fog: false }),
    );
    sun.add(disc);
    const stripeMaterial = new THREE.MeshBasicMaterial({ color: 0x18122e, fog: false });
    for (let index = 0; index < 6; index += 1) {
      const y = -0.8 - index * 1.1;
      const width = 2 * Math.sqrt(Math.max(0, 64 - y * y));
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.24 + index * 0.09), stripeMaterial);
      stripe.position.set(0, y, 0.02);
      sun.add(stripe);
    }
    this.group.add(sun);

    const starPositions = new Float32Array(140 * 3);
    for (let i = 0; i < 140; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 140;
      starPositions[i * 3 + 1] = 8 + Math.random() * 45;
      starPositions[i * 3 + 2] = -45 - Math.random() * 80;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    this.group.add(new THREE.Points(geometry, new THREE.PointsMaterial({
      color: 0xb9b5ff,
      size: 0.5,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      fog: false,
    })));
  }

  setVisible(visible) {
    this.group.visible = visible;
  }
}
