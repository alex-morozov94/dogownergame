import * as THREE from 'three';

function createHaloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 8, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,239,184,0.55)');
  gradient.addColorStop(0.35, 'rgba(255,239,184,0.18)');
  gradient.addColorStop(1, 'rgba(255,239,184,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export class NightAtmosphere {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);

    const starPositions = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 150;
      starPositions[i * 3 + 1] = 7 + Math.random() * 48;
      starPositions[i * 3 + 2] = -35 - Math.random() * 100;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
      color: 0xfff3c4,
      size: 0.62,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
      depthWrite: false,
      fog: false,
    }));
    this.group.add(stars);

    const moon = new THREE.Group();
    moon.position.set(-17, 18, -72);
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xffefbd, fog: false }),
    );
    moon.add(sphere);
    const craterMaterial = new THREE.MeshBasicMaterial({ color: 0xe3dcb5, fog: false });
    for (const [x, y, size] of [[-0.7, 0.6, 0.42], [0.75, 0.2, 0.3], [-0.15, -0.75, 0.34]]) {
      const crater = new THREE.Mesh(new THREE.SphereGeometry(size, 10, 7), craterMaterial);
      crater.position.set(x, y, 2.15);
      crater.scale.z = 0.18;
      moon.add(crater);
    }
    this.group.add(moon);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createHaloTexture(),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }));
    halo.position.copy(moon.position);
    halo.scale.set(13, 13, 1);
    this.group.add(halo);
  }

  setVisible(visible) {
    this.group.visible = visible;
  }
}
