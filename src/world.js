import * as THREE from 'three';
import {
  createBench,
  createBuilding,
  createCloud,
  createKremlinTower,
  createKremlinWall,
  createLamp,
  createMoscowBuilding,
  createSaintBasil,
  createSign,
  createSnowdrift,
  createSnowman,
  createTree,
  createWinterTree,
} from './models.js';

function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export class World {
  constructor(scene, level = 'summer') {
    this.scene = scene;
    this.level = level;
    this.chunkLength = 14;
    this.chunkCount = 11;
    this.chunks = [];
    this.clouds = [];
    this.lamps = [];
    this.nightLights = [];
    this.group = new THREE.Group();
    scene.add(this.group);

    this.groundMaterials = {
      grass: new THREE.MeshStandardMaterial({ color: 0x83bd72, roughness: 1 }),
      path: new THREE.MeshStandardMaterial({ color: 0xe8c99e, roughness: 1 }),
      curb: new THREE.MeshStandardMaterial({ color: 0xffe5b9, roughness: 1 }),
      seam: new THREE.MeshStandardMaterial({ color: 0xcfae88, roughness: 1 }),
      slabs: [
        new THREE.MeshStandardMaterial({ color: 0xe9cda5, roughness: 1 }),
        new THREE.MeshStandardMaterial({ color: 0xe5c69c, roughness: 1 }),
      ],
    };

    const grass = new THREE.Mesh(new THREE.PlaneGeometry(180, 260), this.groundMaterials.grass);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, -0.13, -85);
    grass.receiveShadow = true;
    scene.add(grass);

    const path = new THREE.Mesh(new THREE.BoxGeometry(8.25, 0.16, 240), this.groundMaterials.path);
    path.position.set(0, -0.1, -85);
    path.receiveShadow = true;
    scene.add(path);

    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 240), this.groundMaterials.curb);
      curb.position.set(side * 4.22, -0.025, -85);
      curb.receiveShadow = true;
      scene.add(curb);
    }

    const slabGeometry = new THREE.BoxGeometry(7.98, 0.018, 13.88);
    const seamGeometry = new THREE.BoxGeometry(8.02, 0.02, 0.045);
    const flowerMaterials = [0xffe064, 0xffffff, 0xf58a8a].map(color => new THREE.MeshStandardMaterial({ color, flatShading: true }));
    const flowerGeometry = new THREE.SphereGeometry(0.09, 6, 4);
    const iceMaterial = new THREE.MeshStandardMaterial({ color: 0xe5f8ff, transparent: true, opacity: 0.34, roughness: 0.18, depthWrite: false });
    const iceGeometry = new THREE.CircleGeometry(1, 12);
    const houseColors = [0xf1ae96, 0xf2d18b, 0xa9c7cf, 0xc4afd0, 0xf0b6bd];
    const winterHouseColors = [0xa9bdc9, 0xc2b5d1, 0xd5a9b0, 0x9fbdc1, 0xd2c5ad];

    for (let i = 0; i < this.chunkCount; i += 1) {
      const chunk = new THREE.Group();
      const summer = new THREE.Group();
      const winter = new THREE.Group();
      const moscow = new THREE.Group();
      chunk.position.z = 16 - i * this.chunkLength;
      chunk.add(summer, winter, moscow);
      chunk.userData.summer = summer;
      chunk.userData.winter = winter;
      chunk.userData.moscow = moscow;
      this.group.add(chunk);
      this.chunks.push(chunk);

      const slab = new THREE.Mesh(slabGeometry, this.groundMaterials.slabs[i % 2]);
      slab.position.y = -0.009;
      slab.receiveShadow = true;
      chunk.add(slab);
      const seam = new THREE.Mesh(seamGeometry, this.groundMaterials.seam);
      seam.position.set(0, 0.008, -6.85);
      seam.receiveShadow = true;
      chunk.add(seam);

      this.buildSummerChunk(summer, i, seededRandom(9137 + i * 101), flowerGeometry, flowerMaterials, houseColors);
      this.buildWinterChunk(winter, i, seededRandom(5723 + i * 137), winterHouseColors, iceGeometry, iceMaterial);
      this.buildMoscowChunk(moscow, i, seededRandom(7301 + i * 173));
    }

    for (let i = 0; i < 7; i += 1) {
      const cloud = createCloud();
      cloud.position.set((i % 2 ? 1 : -1) * (5 + (i % 3) * 7), 9 + (i % 3) * 2, -18 - i * 18);
      cloud.scale.setScalar(1.4 + (i % 2) * 0.5);
      scene.add(cloud);
      this.clouds.push(cloud);
    }

    this.setLevel(level);
  }

  buildSummerChunk(group, i, random, flowerGeometry, flowerMaterials, houseColors) {
    for (const side of [-1, 1]) {
      if (i % 2 === 0 || random() > 0.35) {
        const tree = createTree(i + (side > 0 ? 1 : 0));
        tree.position.set(side * (6.4 + random() * 2.2), 0, (random() - 0.5) * 8);
        tree.scale.setScalar(0.85 + random() * 0.35);
        group.add(tree);
      }

      if (i % 2 === 0) {
        const building = createBuilding(houseColors[(i + (side > 0 ? 2 : 0)) % houseColors.length], i);
        building.position.set(side * (11.2 + random() * 2), -0.1, -2 + random() * 4);
        building.rotation.y = side * -0.1;
        group.add(building);
      }

      if (i % 3 === 1) {
        const lamp = createLamp();
        lamp.position.set(side * 4.85, 0, -3.5);
        const light = new THREE.PointLight(0xffc873, 24, 14, 1.8);
        light.position.set(0, 2.85, 0);
        light.visible = false;
        lamp.add(light);
        this.lamps.push(lamp);
        this.nightLights.push(light);
        group.add(lamp);
      }

      if (i % 4 === 2 && side === (i % 8 === 2 ? -1 : 1)) {
        const bench = createBench();
        bench.position.set(side * 5.45, 0, 2);
        bench.rotation.y = side * Math.PI / 2;
        group.add(bench);
      }

      for (let flowerIndex = 0; flowerIndex < 4; flowerIndex += 1) {
        const flower = new THREE.Mesh(flowerGeometry, flowerMaterials[(i + flowerIndex) % flowerMaterials.length]);
        flower.position.set(side * (4.65 + random() * 2.4), 0.06, (random() - 0.5) * 12);
        flower.scale.set(1, 0.65, 1);
        group.add(flower);
      }
    }

    if (i === 2 || i === 7) {
      const sign = createSign(i === 2 ? 'УБЕРИ\nЗА ПЁСИКОМ!' : 'БАБУЛЬКИ\nНЕ СПЯТ!');
      sign.position.set(i === 2 ? 5.45 : -5.45, 0, -4);
      sign.rotation.y = i === 2 ? -0.18 : 0.18;
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildWinterChunk(group, i, random, houseColors, iceGeometry, iceMaterial) {
    for (const side of [-1, 1]) {
      const tree = createWinterTree(i + (side > 0 ? 1 : 0));
      tree.position.set(side * (6.1 + random() * 2.5), 0, (random() - 0.5) * 8);
      tree.scale.setScalar(0.85 + random() * 0.35);
      group.add(tree);

      const drift = createSnowdrift(i + (side > 0 ? 1 : 0));
      drift.position.set(side * (4.6 + random() * 2.6), 0, (random() - 0.5) * 10);
      drift.scale.setScalar(0.8 + random() * 0.6);
      group.add(drift);

      if (i % 2 === 0) {
        const building = createBuilding(houseColors[(i + (side > 0 ? 2 : 0)) % houseColors.length], i, true);
        building.position.set(side * (11.2 + random() * 2), -0.1, -2 + random() * 4);
        building.rotation.y = side * -0.1;
        group.add(building);
      }

      if (i % 3 === 1) {
        const lamp = createLamp(true);
        lamp.position.set(side * 4.85, 0, -3.5);
        group.add(lamp);
      }

      if (i % 4 === 2 && side === (i % 8 === 2 ? -1 : 1)) {
        const bench = createBench(true);
        bench.position.set(side * 5.45, 0, 2);
        bench.rotation.y = side * Math.PI / 2;
        group.add(bench);
      }

      if ((i === 2 && side === 1) || (i === 5 && side === -1) || (i === 9 && side === 1)) {
        const snowman = createSnowman();
        snowman.position.set(side * 5.25, 0, 2.8);
        snowman.rotation.y = side * -0.18;
        group.add(snowman);
      }
    }

    for (let patchIndex = 0; patchIndex < 2; patchIndex += 1) {
      const ice = new THREE.Mesh(iceGeometry, iceMaterial);
      ice.position.set((random() - 0.5) * 5.2, 0.014, (random() - 0.5) * 10);
      ice.rotation.x = -Math.PI / 2;
      ice.rotation.z = random() * Math.PI;
      ice.scale.set(0.65 + random() * 0.65, 1.2 + random() * 1.1, 1);
      ice.receiveShadow = true;
      group.add(ice);
    }

    if (i === 2 || i === 7) {
      const sign = createSign(i === 2 ? 'ОСТОРОЖНО\nСКОЛЬЗКО!' : 'ПОД СНЕГОМ\nСЮРПРИЗ!');
      sign.position.set(i === 2 ? 5.45 : -5.45, 0, -4);
      sign.rotation.y = i === 2 ? -0.18 : 0.18;
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildMoscowChunk(group, i, random) {
    const cobbleMaterial = new THREE.MeshStandardMaterial({ color: 0x6f554f, roughness: 1 });
    const longLine = new THREE.BoxGeometry(0.025, 0.015, 13.8);
    const crossLine = new THREE.BoxGeometry(7.9, 0.015, 0.025);
    for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) {
      const line = new THREE.Mesh(longLine, cobbleMaterial);
      line.position.set(x, 0.012, 0);
      group.add(line);
    }
    for (const z of [-4.6, 0, 4.6]) {
      const line = new THREE.Mesh(crossLine, cobbleMaterial);
      line.position.set(0, 0.012, z);
      group.add(line);
    }

    for (const side of [-1, 1]) {
      const wall = createKremlinWall();
      wall.position.set(side * 7.7, 0, 0);
      group.add(wall);

      if (i % 2 === 0) {
        const colors = [0xd6a17e, 0xc98d7f, 0xd3ba93, 0xb98d91];
        const building = createMoscowBuilding(colors[(i + (side > 0 ? 1 : 0)) % colors.length], i);
        building.position.set(side * (11.2 + random() * 1.6), -0.1, -2 + random() * 4);
        building.rotation.y = side * -0.08;
        group.add(building);
      }

      if (i % 3 === 1) {
        const tower = createKremlinTower();
        tower.position.set(side * 7.7, 0, -3.5);
        tower.scale.setScalar(0.9);
        group.add(tower);
      }

      if (i % 3 === 0) {
        const lamp = createLamp();
        lamp.position.set(side * 5.15, 0, 2.5);
        group.add(lamp);
      }
    }

    if (i === 2 || i === 7) {
      const cathedral = createSaintBasil();
      cathedral.position.set(i === 2 ? 8.9 : -8.9, 0, -2.5);
      cathedral.scale.setScalar(1.15);
      group.add(cathedral);
    }

    if (i === 3 || i === 8) {
      const sign = createSign(i === 3 ? 'МОСКВА\nДОРОГО БОГАТО' : 'КРЕМЛЬ\nНЕ ЖДЁТ!');
      sign.position.set(i === 3 ? 5.65 : -5.65, 0, -4);
      sign.rotation.y = i === 3 ? -0.18 : 0.18;
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  setLevel(level) {
    this.level = level;
    const winter = level === 'winter';
    const night = level === 'night';
    const moscow = level === 'moscow';
    const palettes = {
      summer: [0x83bd72, 0xe8c99e, 0xffe5b9, 0xcfae88, 0xe9cda5, 0xe5c69c],
      winter: [0xe7f1f4, 0xaacbd5, 0xf4fbff, 0x88adba, 0xb8d4dc, 0xc2dbe2],
      night: [0x263c43, 0x4e6370, 0x82949e, 0x334955, 0x536b78, 0x5d717d],
      moscow: [0x8b7169, 0x9d7b70, 0xc9b8a5, 0x6f554f, 0xa98779, 0x9f7c70],
    };
    const [grass, path, curb, seam, slab, alternateSlab] = palettes[level] || palettes.summer;
    this.groundMaterials.grass.color.setHex(grass);
    this.groundMaterials.path.color.setHex(path);
    this.groundMaterials.path.roughness = winter ? 0.52 : night ? 0.82 : 1;
    this.groundMaterials.curb.color.setHex(curb);
    this.groundMaterials.seam.color.setHex(seam);
    this.groundMaterials.slabs[0].color.setHex(slab);
    this.groundMaterials.slabs[1].color.setHex(alternateSlab);
    for (const material of this.groundMaterials.slabs) material.roughness = winter ? 0.58 : night ? 0.82 : 1;
    for (const chunk of this.chunks) {
      chunk.userData.summer.visible = !winter && !moscow;
      chunk.userData.winter.visible = winter;
      chunk.userData.moscow.visible = moscow;
    }
    for (const light of this.nightLights) light.visible = night;
    for (const lamp of this.lamps) lamp.userData.bulbMaterial.emissiveIntensity = night ? 2.4 : 0.05;
  }

  update(delta, speed) {
    for (const chunk of this.chunks) {
      chunk.position.z += speed * delta;
      if (chunk.position.z > 30) chunk.position.z -= this.chunkLength * this.chunkCount;
    }
    for (let i = 0; i < this.clouds.length; i += 1) {
      const cloud = this.clouds[i];
      cloud.position.x += delta * (0.07 + i * 0.01);
      if (cloud.position.x > 28) cloud.position.x = -28;
    }
  }
}
