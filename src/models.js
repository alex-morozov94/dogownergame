import * as THREE from 'three';

const palette = {
  ink: 0x263542,
  skin: 0xffc79d,
  skinShade: 0xeaa67f,
  orange: 0xf36b3f,
  orangeLight: 0xff8a50,
  blue: 0x277c93,
  denim: 0x355c79,
  white: 0xfff9e9,
  brown: 0x75402b,
  brownLight: 0x9a5838,
  brownDark: 0x4d2b25,
  tan: 0xd9914e,
  tanLight: 0xf4bc74,
  grayDog: 0x596572,
  grayDogDark: 0x37434e,
  red: 0xd94b4b,
  purple: 0x8b67a5,
  purpleDark: 0x634a80,
  hair: 0xe5e2d8,
  gold: 0xffd54a,
  green: 0x83ba68,
  snow: 0xf4fbff,
  snowShade: 0xcfe4ec,
  pine: 0x427d72,
  carrot: 0xf07b3f,
  brick: 0xa94f46,
  brickDark: 0x743b3b,
  kremlinGreen: 0x397568,
  luxury: 0x652f55,
  fur: 0xe8d6bc,
  pearl: 0xfff4d6,
};

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.82, flatShading: true, ...options });
}

const materials = Object.fromEntries(Object.entries(palette).map(([name, color]) => [name, material(color)]));
const cloudMaterial = new THREE.MeshBasicMaterial({ color: 0xf8ffff });
const glassMaterial = material(0x9edce4, { roughness: 0.25 });
const warmGlassMaterial = material(0xffd78a, { emissive: 0xffba55, emissiveIntensity: 0.22, roughness: 0.4 });

export function setModelTheme(level) {
  const night = level === 'night';
  glassMaterial.color.setHex(night ? 0xffcf75 : 0x9edce4);
  glassMaterial.emissive.setHex(night ? 0xffa33f : 0x000000);
  glassMaterial.emissiveIntensity = night ? 1.15 : 0;
  cloudMaterial.color.setHex(night ? 0x65738e : 0xf8ffff);
}

function addMesh(parent, geometry, mat, position = [0, 0, 0], scale = [1, 1, 1]) {
  const object = new THREE.Mesh(geometry, mat);
  object.position.set(...position);
  object.scale.set(...scale);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function sphere(parent, mat, position, scale, detail = 10) {
  return addMesh(parent, new THREE.SphereGeometry(1, detail, 7), mat, position, scale);
}

function box(parent, mat, position, scale) {
  return addMesh(parent, new THREE.BoxGeometry(1, 1, 1), mat, position, scale);
}

function cylinder(parent, mat, position, radii, rotation = null) {
  const [top, bottom, height, segments = 8] = radii;
  const object = addMesh(parent, new THREE.CylinderGeometry(top, bottom, height, segments), mat, position);
  if (rotation) object.rotation.set(...rotation);
  return object;
}

function makeLimb(parent, mat, position, length, radius) {
  const pivot = new THREE.Group();
  pivot.position.set(...position);
  parent.add(pivot);
  cylinder(pivot, mat, [0, -length / 2, 0], [radius, radius * 0.9, length]);
  return pivot;
}

export function createHero() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const leftLeg = makeLimb(body, materials.denim, [-0.2, 0.92, 0], 0.66, 0.14);
  const rightLeg = makeLimb(body, materials.denim, [0.2, 0.92, 0], 0.66, 0.14);
  for (const leg of [leftLeg, rightLeg]) {
    box(leg, materials.white, [0, -0.69, -0.12], [0.31, 0.18, 0.5]);
    box(leg, materials.ink, [0, -0.78, -0.12], [0.32, 0.06, 0.51]);
  }

  const torso = addMesh(body, new THREE.CapsuleGeometry(0.38, 0.54, 4, 8), materials.orange, [0, 1.35, 0]);
  box(body, materials.orangeLight, [0, 1.46, -0.365], [0.06, 0.64, 0.035]);
  box(body, materials.blue, [0, 1.39, 0.37], [0.56, 0.65, 0.25]);
  box(body, materials.ink, [0, 1.51, 0.505], [0.34, 0.1, 0.025]);

  const leftArm = makeLimb(body, materials.orange, [-0.46, 1.66, 0], 0.57, 0.13);
  const rightArm = makeLimb(body, materials.orange, [0.46, 1.66, 0], 0.57, 0.13);
  sphere(leftArm, materials.skin, [0, -0.65, 0], [0.14, 0.14, 0.14], 8);
  sphere(rightArm, materials.skin, [0, -0.65, 0], [0.14, 0.14, 0.14], 8);

  const head = new THREE.Group();
  head.position.set(0, 2.03, -0.015);
  body.add(head);
  sphere(head, materials.skin, [0, 0, 0], [0.38, 0.4, 0.36], 12);
  sphere(head, materials.skinShade, [0, -0.03, -0.35], [0.095, 0.085, 0.1], 8);
  for (const side of [-1, 1]) {
    sphere(head, materials.ink, [side * 0.14, 0.07, -0.335], [0.038, 0.052, 0.025], 8);
    sphere(head, materials.skinShade, [side * 0.38, 0, 0], [0.075, 0.1, 0.07], 8);
  }
  const cap = sphere(head, materials.blue, [0, 0.25, 0.015], [0.4, 0.22, 0.38], 10);
  cap.rotation.x = -0.08;
  box(head, materials.blue, [0, 0.19, -0.36], [0.48, 0.07, 0.27]);
  cylinder(head, materials.gold, [0, 0.46, 0.015], [0.09, 0.09, 0.08]);

  root.scale.setScalar(0.9);
  root.userData = { body, torso, head, leftLeg, rightLeg, leftArm, rightArm };
  return root;
}

export function createDog({ enemy = false, luxury = false } = {}) {
  const root = new THREE.Group();
  const fur = enemy ? materials.grayDog : materials.tan;
  const lightFur = enemy ? materials.grayDogDark : materials.tanLight;
  const body = new THREE.Group();
  root.add(body);

  const torso = addMesh(body, new THREE.CapsuleGeometry(0.3, 0.55, 4, 8), fur, [0, 0.62, 0]);
  torso.rotation.x = Math.PI / 2;
  sphere(body, materials.white, [0, 0.58, enemy ? 0.29 : -0.29], [0.25, 0.3, 0.22], 8);

  const head = new THREE.Group();
  head.position.set(0, 0.88, enemy ? 0.43 : -0.43);
  if (!enemy) head.rotation.y = Math.PI;
  body.add(head);
  sphere(head, fur, [0, 0, 0], [0.37, 0.34, 0.34], 10);
  sphere(head, lightFur, [0, -0.11, 0.31], [0.25, 0.18, 0.22], 8);
  sphere(head, materials.ink, [0, -0.045, 0.5], [0.105, 0.075, 0.07], 8);
  for (const side of [-1, 1]) {
    sphere(head, materials.white, [side * 0.14, 0.075, 0.295], [0.09, 0.1, 0.045], 8);
    sphere(head, enemy ? materials.red : materials.ink, [side * 0.14, 0.07, 0.337], [0.04, 0.055, 0.025], 8);
    const brow = box(head, materials.ink, [side * 0.14, 0.18, 0.302], [0.19, 0.045, 0.04]);
    brow.rotation.z = enemy ? side * 0.35 : side * -0.08;
    if (enemy) {
      const ear = sphere(head, fur, [side * 0.29, 0.17, -0.035], [0.15, 0.29, 0.13], 8);
      ear.rotation.z = side * -0.45;
      cylinder(head, materials.white, [side * 0.11, -0.23, 0.41], [0, 0.045, 0.13, 5], [Math.PI, 0, 0]);
    } else {
      const ear = cylinder(head, lightFur, [side * 0.22, 0.34, -0.015], [0, 0.16, 0.38, 5]);
      ear.rotation.z = side * -0.15;
    }
  }
  if (enemy) {
    box(head, materials.ink, [0, -0.235, 0.365], [0.25, 0.055, 0.06]);
  } else {
    sphere(head, materials.red, [0, -0.25, 0.36], [0.075, 0.12, 0.035], 8);
  }
  if (enemy && luxury) {
    for (const side of [-1, 1]) {
      const frame = addMesh(head, new THREE.TorusGeometry(0.105, 0.022, 6, 14), materials.gold, [side * 0.14, 0.07, 0.365]);
      frame.scale.y = 0.72;
      box(head, materials.ink, [side * 0.14, 0.07, 0.37], [0.17, 0.12, 0.035]);
    }
    box(head, materials.gold, [0, 0.075, 0.375], [0.08, 0.025, 0.025]);
  }

  const legs = [];
  for (const x of [-0.21, 0.21]) {
    for (const z of [-0.29, 0.29]) {
      const leg = makeLimb(body, fur, [x, 0.48, z], 0.36, 0.085);
      sphere(leg, lightFur, [0, -0.38, 0.035], [0.11, 0.08, 0.15], 8);
      legs.push(leg);
    }
  }

  cylinder(body, enemy ? (luxury ? materials.gold : materials.red) : materials.blue, [0, 0.76, enemy ? 0.27 : -0.27], [0.315, 0.315, 0.12], [Math.PI / 2, 0, 0]);
  if (enemy && !luxury) {
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2;
      cylinder(body, materials.white, [Math.sin(angle) * 0.29, 0.76 + Math.cos(angle) * 0.29, 0.28], [0, 0.04, 0.12, 5], [0, 0, -angle]);
    }
  }
  if (enemy && luxury) {
    cylinder(body, materials.luxury, [0, 0.63, -0.04], [0.33, 0.33, 0.62, 10], [Math.PI / 2, 0, 0]);
    box(body, materials.gold, [0, 0.91, -0.04], [0.46, 0.045, 0.55]);
    const chain = addMesh(body, new THREE.TorusGeometry(0.27, 0.035, 7, 18), materials.gold, [0, 0.74, 0.37]);
    chain.scale.y = 0.85;
    addMesh(body, new THREE.OctahedronGeometry(0.1), materials.gold, [0, 0.48, 0.48]);
    box(body, materials.pearl, [-0.19, 0.67, 0.315], [0.12, 0.42, 0.035]);
    box(body, materials.pearl, [0.19, 0.67, 0.315], [0.12, 0.42, 0.035]);
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0.72, enemy ? -0.48 : 0.48);
  body.add(tail);
  const tailMesh = cylinder(tail, fur, [0, 0.22, 0], [0.045, 0.09, 0.48]);
  tailMesh.rotation.x = enemy ? -0.5 : 0.5;

  root.userData = { body, head, legs, tail, enemy };
  return root;
}

export function createPoop() {
  const root = new THREE.Group();
  sphere(root, materials.brownDark, [0, 0.11, 0], [0.56, 0.15, 0.48], 10);
  sphere(root, materials.brown, [-0.06, 0.26, 0], [0.44, 0.18, 0.38], 10);
  sphere(root, materials.brownLight, [0.07, 0.42, -0.01], [0.31, 0.16, 0.28], 10);
  sphere(root, materials.brown, [-0.025, 0.55, -0.015], [0.2, 0.13, 0.19], 10);
  const tip = cylinder(root, materials.brownLight, [0.035, 0.68, -0.015], [0, 0.14, 0.25, 8]);
  tip.rotation.z = -0.3;
  for (const side of [-1, 1]) {
    sphere(root, materials.white, [side * 0.1, 0.45, 0.245], [0.085, 0.095, 0.045], 8);
    sphere(root, materials.ink, [side * 0.1, 0.45, 0.285], [0.035, 0.05, 0.02], 8);
  }
  const stinkMaterial = material(0x8cbf65, { transparent: true, opacity: 0.7 });
  for (const x of [-0.28, 0.27]) {
    const stink = addMesh(root, new THREE.TorusGeometry(0.13, 0.018, 5, 12, Math.PI * 1.25), stinkMaterial, [x, 0.86, 0]);
    stink.rotation.z = x < 0 ? 0.4 : -2.2;
    stink.castShadow = false;
  }
  root.userData.stinkMaterial = stinkMaterial;
  return root;
}

export function createGranny({ luxury = false } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const coat = luxury ? materials.luxury : materials.purple;
  const coatDark = luxury ? materials.brickDark : materials.purpleDark;
  root.add(body);

  const leftLeg = makeLimb(body, materials.ink, [-0.19, 0.28, 0], 0.24, 0.09);
  const rightLeg = makeLimb(body, materials.ink, [0.19, 0.28, 0], 0.24, 0.09);
  for (const leg of [leftLeg, rightLeg]) {
    box(leg, materials.brownDark, [0, -0.27, 0.08], [0.25, 0.12, 0.38]);
  }
  cylinder(body, coat, [0, 0.81, 0], [0.32, 0.54, 1.1, 10]);
  sphere(body, coatDark, [0, 1.14, 0], [0.42, 0.38, 0.32], 10);
  if (!luxury) box(body, materials.white, [0, 0.78, 0.37], [0.43, 0.58, 0.035]);
  for (let i = 0; i < 3; i += 1) sphere(body, materials.gold, [0, 1.13 - i * 0.17, 0.345], [0.035, 0.035, 0.025], 6);

  const leftArm = makeLimb(body, coatDark, [-0.4, 1.25, 0], 0.52, 0.12);
  const rightArm = makeLimb(body, coatDark, [0.4, 1.25, 0], 0.52, 0.12);
  sphere(leftArm, materials.skin, [0, -0.57, 0], [0.12, 0.12, 0.12], 8);
  sphere(rightArm, materials.skin, [0, -0.57, 0], [0.12, 0.12, 0.12], 8);
  leftArm.rotation.z = -0.4;
  rightArm.rotation.z = 0.25;
  if (luxury) {
    const collar = addMesh(body, new THREE.TorusGeometry(0.3, 0.1, 7, 16), materials.fur, [0, 1.29, 0]);
    collar.rotation.x = Math.PI / 2;
    for (const arm of [leftArm, rightArm]) {
      const cuff = addMesh(arm, new THREE.TorusGeometry(0.12, 0.045, 6, 12), materials.fur, [0, -0.47, 0]);
      cuff.rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 8) * Math.PI;
      sphere(body, materials.pearl, [Math.cos(angle) * 0.25, 1.26 - Math.sin(angle) * 0.17, 0.34], [0.038, 0.038, 0.03], 7);
    }
  }

  const bag = new THREE.Group();
  bag.position.set(0.57, 0.55, 0.08);
  body.add(bag);
  box(bag, luxury ? materials.gold : materials.red, [0, 0, 0], [0.5, 0.42, 0.25]);
  const handle = addMesh(bag, new THREE.TorusGeometry(0.17, 0.035, 6, 12, Math.PI), materials.brownDark, [0, 0.2, 0]);
  handle.rotation.z = 0;
  box(bag, materials.gold, [0, 0.04, 0.135], [0.1, 0.07, 0.025]);

  const pin = new THREE.Group();
  pin.position.set(-0.56, 0.7, 0.18);
  pin.rotation.z = Math.PI / 2.8;
  body.add(pin);
  cylinder(pin, materials.tanLight, [0, 0, 0], [0.09, 0.09, 0.65, 10]);
  cylinder(pin, materials.brown, [0, 0.42, 0], [0.04, 0.04, 0.2]);
  cylinder(pin, materials.brown, [0, -0.42, 0], [0.04, 0.04, 0.2]);

  const head = new THREE.Group();
  head.position.set(0, 1.57, 0.02);
  body.add(head);
  sphere(head, materials.hair, [0, 0.09, -0.06], [0.36, 0.36, 0.32], 10);
  sphere(head, materials.skin, [0, -0.01, 0.045], [0.3, 0.32, 0.28], 10);
  sphere(head, materials.hair, [0, 0.32, -0.19], [0.2, 0.2, 0.19], 8);
  for (const side of [-1, 1]) {
    const glasses = addMesh(head, new THREE.TorusGeometry(0.105, 0.018, 6, 14), luxury ? materials.gold : materials.ink, [side * 0.12, 0.025, 0.3]);
    glasses.castShadow = false;
    sphere(head, materials.ink, [side * 0.12, 0.025, 0.305], [0.026, 0.035, 0.02], 8);
    const brow = box(head, materials.ink, [side * 0.12, 0.16, 0.286], [0.16, 0.035, 0.03]);
    brow.rotation.z = side * 0.38;
  }
  box(head, materials.ink, [0, 0.04, 0.31], [0.07, 0.025, 0.025]);
  sphere(head, materials.skinShade, [0, -0.055, 0.31], [0.07, 0.075, 0.075], 8);
  const mouth = box(head, materials.red, [0, -0.18, 0.285], [0.14, 0.035, 0.025]);
  mouth.rotation.z = 0.12;
  if (luxury) {
    for (const side of [-1, 1]) {
      sphere(head, materials.ink, [side * 0.12, 0.025, 0.315], [0.088, 0.068, 0.022], 8);
      sphere(head, materials.gold, [side * 0.29, -0.1, 0.13], [0.055, 0.075, 0.035], 8);
    }
    cylinder(head, materials.fur, [0, 0.35, -0.02], [0.34, 0.37, 0.25, 10]);
    cylinder(head, materials.gold, [0, 0.27, -0.02], [0.375, 0.375, 0.055, 12]);
    addMesh(head, new THREE.OctahedronGeometry(0.075), materials.red, [0, 0.35, 0.355]);
  }

  root.userData = { body, head, leftArm, rightArm, leftLeg, rightLeg, bag, pin };
  return root;
}

export function createFlashlight() {
  const root = new THREE.Group();
  cylinder(root, materials.ink, [0, 0, 0], [0.09, 0.09, 0.34, 10], [Math.PI / 2, 0, 0]);
  cylinder(root, materials.blue, [0, 0, -0.18], [0.14, 0.11, 0.15, 10], [Math.PI / 2, 0, 0]);
  cylinder(root, materials.gold, [0, 0, -0.265], [0.105, 0.105, 0.025, 12], [Math.PI / 2, 0, 0]);
  box(root, materials.red, [0, 0.095, 0.015], [0.055, 0.035, 0.08]);
  return root;
}

export function createBone() {
  const root = new THREE.Group();
  cylinder(root, materials.gold, [0, 0, 0], [0.095, 0.095, 0.46, 8], [0, 0, Math.PI / 2]);
  for (const x of [-0.28, 0.28]) {
    for (const y of [-0.09, 0.09]) {
      sphere(root, materials.gold, [x, y, 0], [0.14, 0.14, 0.12], 8);
    }
  }
  return root;
}

export function createTree(variant = 0) {
  const root = new THREE.Group();
  const greens = [material(0x69aa68), material(0x86bd69), material(0x4e9571)];
  const leaves = greens[variant % greens.length];
  cylinder(root, materials.brown, [0, 1.15, 0], [0.17, 0.24, 2.3, 7]);
  if (variant % 3 === 2) {
    cylinder(root, leaves, [0, 2.5, 0], [0, 1.15, 2.4, 7]);
    cylinder(root, leaves, [0, 3.35, 0], [0, 0.85, 1.8, 7]);
  } else {
    sphere(root, leaves, [0, 2.8, 0], [1.05, 1.2, 0.95], 9);
    sphere(root, leaves, [-0.65, 2.45, 0.1], [0.72, 0.82, 0.7], 8);
    sphere(root, leaves, [0.65, 2.55, -0.05], [0.75, 0.85, 0.75], 8);
  }
  return root;
}

export function createWinterTree(variant = 0) {
  const root = new THREE.Group();
  cylinder(root, materials.brown, [0, 1.1, 0], [0.15, 0.23, 2.2, 7]);
  const layers = [
    [1.75, 1.22, 1.8],
    [2.6, 0.96, 1.65],
    [3.35, 0.66, 1.35],
  ];
  for (const [y, radius, height] of layers) {
    const green = cylinder(root, materials.pine, [0, y, 0], [0, radius, height, 8]);
    green.rotation.y = variant * 0.25;
    const snow = cylinder(root, materials.snow, [0, y + height * 0.19, 0], [0.025, radius * 0.84, height * 0.7, 8]);
    snow.rotation.y = green.rotation.y;
  }
  sphere(root, materials.snow, [0, 0.12, 0], [0.75, 0.16, 0.65], 8);
  return root;
}

export function createSnowman() {
  const root = new THREE.Group();
  sphere(root, materials.snow, [0, 0.43, 0], [0.5, 0.46, 0.48], 10);
  sphere(root, materials.snow, [0, 1.02, 0], [0.37, 0.4, 0.36], 10);
  sphere(root, materials.snow, [0, 1.5, 0], [0.29, 0.3, 0.28], 10);
  for (const side of [-1, 1]) {
    sphere(root, materials.ink, [side * 0.1, 1.56, 0.255], [0.035, 0.045, 0.025], 6);
    const arm = cylinder(root, materials.brown, [side * 0.48, 1.04, 0], [0.035, 0.045, 0.62, 6]);
    arm.rotation.z = side * -1.05;
  }
  cylinder(root, materials.carrot, [0, 1.46, 0.38], [0, 0.07, 0.34, 7], [Math.PI / 2, 0, 0]);
  for (const y of [0.88, 1.08, 1.25]) sphere(root, materials.ink, [0, y, 0.34], [0.04, 0.04, 0.025], 6);
  const scarf = addMesh(root, new THREE.TorusGeometry(0.28, 0.07, 6, 12), materials.red, [0, 1.24, 0]);
  scarf.rotation.x = Math.PI / 2;
  box(root, materials.red, [0.18, 1.03, 0.33], [0.13, 0.38, 0.06]);
  cylinder(root, materials.blue, [0, 1.8, 0], [0.23, 0.25, 0.3, 8]);
  cylinder(root, materials.ink, [0, 1.66, 0], [0.32, 0.32, 0.06, 10]);
  return root;
}

export function createSnowdrift(variant = 0) {
  const root = new THREE.Group();
  sphere(root, materials.snow, [0, 0.12, 0], [0.8, 0.22, 0.6], 8);
  sphere(root, materials.snowShade, [0.5, 0.08, 0.12], [0.55, 0.15, 0.45], 8);
  if (variant % 2) sphere(root, materials.snow, [-0.55, 0.09, -0.1], [0.5, 0.16, 0.42], 8);
  return root;
}

export function createBuilding(color = 0xf2b49d, variant = 0, winter = false) {
  const root = new THREE.Group();
  const wall = material(color);
  const width = 3.4 + (variant % 2) * 0.8;
  const height = 3.8 + (variant % 3) * 0.7;
  box(root, wall, [0, height / 2, 0], [width, height, 2.8]);
  const roof = cylinder(root, material(variant % 2 ? 0x637c8c : 0xc36c61), [0, height + 0.55, 0], [0, 2.65, 1.1, 4], [0, Math.PI / 4, 0]);
  roof.scale.z = 0.8;
  if (winter) {
    const snowRoof = cylinder(root, materials.snow, [0, height + 0.61, 0], [0, 2.73, 1.12, 4], [0, Math.PI / 4, 0]);
    snowRoof.scale.z = 0.82;
    box(root, materials.snow, [0, height + 0.04, 0], [width + 0.18, 0.14, 2.95]);
  }
  for (const x of [-0.9, 0.9]) {
    for (const y of [1.25, 2.65]) {
      if (y > height - 0.4) continue;
      box(root, materials.white, [x, y, 1.425], [0.86, 1.05, 0.08]);
      box(root, winter ? warmGlassMaterial : glassMaterial, [x, y, 1.475], [0.68, 0.86, 0.04]);
      box(root, materials.white, [x, y, 1.51], [0.06, 0.88, 0.035]);
    }
  }
  box(root, materials.blue, [0, 0.75, 1.45], [0.65, 1.5, 0.1]);
  return root;
}

export function createKremlinTower() {
  const root = new THREE.Group();
  box(root, materials.brick, [0, 1.65, 0], [1.75, 3.3, 1.75]);
  box(root, materials.pearl, [0, 0.2, 0], [1.9, 0.28, 1.9]);
  box(root, materials.pearl, [0, 3.05, 0], [1.9, 0.18, 1.9]);
  box(root, materials.brickDark, [0, 3.65, 0], [1.3, 1.15, 1.3]);
  for (const side of [-1, 1]) {
    box(root, materials.pearl, [side * 0.61, 3.65, 0.66], [0.09, 1.05, 0.06]);
    box(root, materials.brick, [side * 0.66, 4.3, 0], [0.28, 0.42, 1.55]);
  }
  cylinder(root, materials.pearl, [0, 3.68, 0.68], [0.34, 0.34, 0.05, 18], [Math.PI / 2, 0, 0]);
  box(root, materials.ink, [0, 3.75, 0.716], [0.035, 0.22, 0.025]);
  const clockHand = box(root, materials.ink, [0.07, 3.66, 0.716], [0.18, 0.035, 0.025]);
  clockHand.rotation.z = -0.35;
  cylinder(root, materials.kremlinGreen, [0, 4.95, 0], [0, 1.22, 1.8, 4], [0, Math.PI / 4, 0]);
  const star = addMesh(root, new THREE.OctahedronGeometry(0.24), material(0xe8494f, { emissive: 0xb82135, emissiveIntensity: 0.5 }), [0, 6.03, 0]);
  star.rotation.z = Math.PI / 4;
  return root;
}

export function createKremlinWall() {
  const root = new THREE.Group();
  box(root, materials.brick, [0, 0.8, 0], [0.65, 1.6, 13.9]);
  box(root, materials.brickDark, [0, 0.16, 0], [0.78, 0.3, 13.95]);
  for (let z = -6.4; z <= 6.4; z += 1.28) {
    box(root, materials.brick, [0, 1.78, z], [0.78, 0.45, 0.68]);
  }
  return root;
}

export function createSaintBasil() {
  const root = new THREE.Group();
  box(root, materials.brick, [0, 0.55, 0], [2.25, 1.1, 1.95]);
  box(root, materials.pearl, [0, 0.95, 0], [2.35, 0.12, 2.05]);
  const towers = [
    [0, 0, 2.45, 0.62, materials.gold],
    [-0.82, 0.16, 1.75, 0.5, materials.kremlinGreen],
    [0.82, 0.16, 1.85, 0.5, materials.red],
    [0, -0.65, 1.65, 0.46, materials.purple],
  ];
  for (const [x, z, height, radius, domeMaterial] of towers) {
    cylinder(root, materials.brick, [x, height / 2 + 0.8, z], [radius * 0.7, radius * 0.82, height, 10]);
    cylinder(root, materials.pearl, [x, height + 0.68, z], [radius * 0.9, radius * 0.9, 0.13, 12]);
    const points = [
      new THREE.Vector2(0.04, 0),
      new THREE.Vector2(radius * 0.72, 0.08),
      new THREE.Vector2(radius, 0.38),
      new THREE.Vector2(radius * 0.83, 0.7),
      new THREE.Vector2(radius * 0.35, 1.02),
      new THREE.Vector2(0.025, 1.18),
    ];
    addMesh(root, new THREE.LatheGeometry(points, 14), domeMaterial, [x, height + 0.73, z]);
    cylinder(root, materials.gold, [x, height + 2.01, z], [0, 0.05, 0.25, 6]);
  }
  box(root, materials.blue, [0, 0.48, 0.99], [0.48, 0.95, 0.06]);
  return root;
}

export function createMoscowBuilding(color, variant = 0) {
  const root = createBuilding(color, variant);
  const width = 3.4 + (variant % 2) * 0.8;
  const height = 3.8 + (variant % 3) * 0.7;
  box(root, materials.pearl, [0, height - 0.12, 1.47], [width + 0.08, 0.2, 0.16]);
  for (const x of [-width / 2 + 0.18, width / 2 - 0.18]) {
    cylinder(root, materials.pearl, [x, 1.55, 1.52], [0.08, 0.1, 3.1, 8]);
  }
  return root;
}

export function createLamp(winter = false) {
  const root = new THREE.Group();
  const bulbMaterial = material(0xfff3c4, { emissive: 0xffc65c, emissiveIntensity: 0.05 });
  cylinder(root, materials.ink, [0, 1.45, 0], [0.055, 0.085, 2.9, 8]);
  cylinder(root, materials.ink, [0, 0.12, 0], [0.17, 0.2, 0.24, 8]);
  sphere(root, bulbMaterial, [0, 3, 0], [0.25, 0.3, 0.25], 8);
  cylinder(root, materials.ink, [0, 3.3, 0], [0, 0.31, 0.22, 8]);
  root.userData.bulbMaterial = bulbMaterial;
  if (winter) {
    cylinder(root, materials.snow, [0, 3.4, 0], [0, 0.27, 0.17, 8]);
    sphere(root, materials.snow, [0, 0.09, 0], [0.28, 0.12, 0.26], 8);
  }
  return root;
}

export function createBench(winter = false) {
  const root = new THREE.Group();
  for (const x of [-0.7, 0.7]) {
    box(root, materials.ink, [x, 0.3, 0], [0.09, 0.6, 0.65]);
    box(root, materials.ink, [x, 0.85, -0.28], [0.09, 0.75, 0.09]);
  }
  for (const z of [-0.24, 0, 0.24]) box(root, materials.brownLight, [0, 0.58, z], [1.8, 0.1, 0.18]);
  for (const y of [0.85, 1.1]) box(root, materials.brownLight, [0, y, -0.31], [1.8, 0.18, 0.09]);
  if (winter) {
    box(root, materials.snow, [0, 0.66, 0], [1.84, 0.08, 0.7]);
    box(root, materials.snow, [0, 1.21, -0.31], [1.84, 0.08, 0.12]);
  }
  return root;
}

const signTextures = new Map();
function getSignTexture(text) {
  if (signTextures.has(text)) return signTextures.get(text);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffd84d';
  context.fillRect(0, 0, 512, 256);
  context.strokeStyle = '#263542';
  context.lineWidth = 18;
  context.strokeRect(9, 9, 494, 238);
  context.fillStyle = '#263542';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '900 60px Arial, sans-serif';
  const lines = text.split('\n');
  lines.forEach((line, index) => context.fillText(line, 256, 128 + (index - (lines.length - 1) / 2) * 70));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  signTextures.set(text, texture);
  return texture;
}

export function createSign(text) {
  const root = new THREE.Group();
  for (const x of [-0.8, 0.8]) cylinder(root, materials.brown, [x, 0.85, 0], [0.07, 0.09, 1.7, 6]);
  box(root, materials.gold, [0, 1.75, 0], [2.35, 1.18, 0.14]);
  const face = addMesh(root, new THREE.PlaneGeometry(2.25, 1.08), new THREE.MeshBasicMaterial({ map: getSignTexture(text) }), [0, 1.75, 0.076]);
  face.castShadow = false;
  return root;
}

export function createCloud() {
  const root = new THREE.Group();
  for (const [x, y, size] of [[-0.8, 0, 0.7], [0, 0.25, 1], [0.9, 0, 0.65], [0.25, -0.12, 0.8]]) {
    const puff = sphere(root, cloudMaterial, [x, y, 0], [size, size * 0.65, size * 0.55], 10);
    puff.castShadow = false;
    puff.receiveShadow = false;
  }
  return root;
}
