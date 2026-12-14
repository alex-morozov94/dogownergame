import * as THREE from 'three';
import {
  createBench,
  createBeachUmbrella,
  createBuilding,
  createCloud,
  createPagoda,
  createChineseGate,
  createChineseLantern,
  createChineseWall,
  createCactus,
  createCastleTower,
  createCastleWall,
  createBigBen,
  createLamp,
  createNeonBuilding,
  createNeonGate,
  createPalmTree,
  createChineseBuilding,
  createMedievalHouse,
  createRuinedBuilding,
  createWreckedCar,
  createPhoneBooth,
  createRedBus,
  createSign,
  createSnowdrift,
  createSnowman,
  createSaloon,
  createTree,
  createWaterTower,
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
    this.chinaGates = [];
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

    this.tropicalWater = new THREE.Group();
    const waterMaterial = new THREE.MeshStandardMaterial({ color: 0x3ca6b7, roughness: 0.3, metalness: 0.05 });
    const foamMaterial = new THREE.MeshBasicMaterial({ color: 0xd8ffff, transparent: true, opacity: 0.75 });
    for (const side of [-1, 1]) {
      const water = new THREE.Mesh(new THREE.PlaneGeometry(32, 240), waterMaterial);
      water.rotation.x = -Math.PI / 2;
      water.position.set(side * 24, -0.07, -85);
      water.receiveShadow = true;
      this.tropicalWater.add(water);
      const foam = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 240), foamMaterial);
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(side * 8.05, -0.055, -85);
      this.tropicalWater.add(foam);
    }
    this.tropicalWater.visible = false;
    scene.add(this.tropicalWater);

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
      const china = new THREE.Group();
      const tropics = new THREE.Group();
      const wildwest = new THREE.Group();
      const neon = new THREE.Group();
      const medieval = new THREE.Group();
      const zombie = new THREE.Group();
      const london = new THREE.Group();
      chunk.position.z = 16 - i * this.chunkLength;
      chunk.add(summer, winter, china, tropics, wildwest, neon, medieval, zombie, london);
      chunk.userData.summer = summer;
      chunk.userData.winter = winter;
      chunk.userData.china = china;
      chunk.userData.tropics = tropics;
      chunk.userData.wildwest = wildwest;
      chunk.userData.neon = neon;
      chunk.userData.medieval = medieval;
      chunk.userData.zombie = zombie;
      chunk.userData.london = london;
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
      this.buildChinaChunk(china, i, seededRandom(7301 + i * 173));
      this.buildTropicsChunk(tropics, i, seededRandom(3907 + i * 191));
      this.buildWildWestChunk(wildwest, i, seededRandom(8209 + i * 211));
      this.buildNeonChunk(neon, i);
      this.buildMedievalChunk(medieval, i);
      this.buildZombieChunk(zombie, i, seededRandom(6203 + i * 223));
      this.buildLondonChunk(london, i);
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
        const light = new THREE.PointLight(0xffc873, 9, 9, 1.8);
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

  buildChinaChunk(group, i, random) {
    const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x8a7967, roughness: 1 });
    const longLine = new THREE.BoxGeometry(0.02, 0.012, 13.8);
    const crossLine = new THREE.BoxGeometry(7.9, 0.012, 0.02);
    for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) {
      const line = new THREE.Mesh(longLine, stoneMaterial);
      line.position.set(x, 0.012, 0);
      group.add(line);
    }
    for (const z of [-4.6, 0, 4.6]) {
      const line = new THREE.Mesh(crossLine, stoneMaterial);
      line.position.set(0, 0.012, z);
      group.add(line);
    }

    for (const side of [-1, 1]) {
      const wall = createChineseWall();
      wall.position.set(side * 8.1, 0, 0);
      group.add(wall);

      if (i % 2 === 0) {
        const colors = [0xe0c49c, 0xd7a88a, 0xd9cdb0, 0xc6a9a0];
        const building = createChineseBuilding(colors[(i + (side > 0 ? 1 : 0)) % colors.length], i);
        building.position.set(side * (11 + random() * 1.4), -0.1, -2 + random() * 4);
        building.rotation.y = side * -0.08;
        group.add(building);
      }

      if (i % 3 === 1 && side === (i % 2 ? 1 : -1)) {
        const pagoda = createPagoda();
        pagoda.position.set(side * 6.6, 0, -3.5);
        pagoda.scale.setScalar(0.95);
        group.add(pagoda);
      }

      if (i % 2 === 1) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.5, 7), new THREE.MeshStandardMaterial({ color: 0x6a4435, flatShading: true }));
        post.position.set(side * 4.85, 1.25, 2.5);
        post.castShadow = true;
        group.add(post);
        const lantern = createChineseLantern();
        lantern.position.set(side * 4.85, 2.35, 2.5);
        group.add(lantern);
      }
    }

    if (i === 2 || i === 7) {
      const gate = createChineseGate();
      gate.position.set(0, 0, -4.5);
      gate.scale.setScalar(0.9);
      group.add(gate);
      this.chinaGates.push({ gate, chunk: group.parent });
    }

    if (i === 3 || i === 8) {
      const sign = createSign(i === 3 ? 'КИТАЙ\nФОНАРИ И ЧАЙ' : 'ПАГОДЫ\nНЕ ЖДУТ!');
      sign.position.set(i === 3 ? 5.65 : -5.65, 0, -4);
      sign.rotation.y = i === 3 ? -0.18 : 0.18;
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildTropicsChunk(group, i, random) {
    const shellGeometry = new THREE.SphereGeometry(0.09, 7, 5);
    const shellMaterials = [0xfff0d2, 0xf49b8d, 0xffffff].map(color => new THREE.MeshStandardMaterial({ color, flatShading: true }));
    for (const side of [-1, 1]) {
      const palm = createPalmTree(i + (side > 0 ? 1 : 0));
      palm.position.set(side * (5.6 + random() * 1.5), 0, (random() - 0.5) * 9);
      palm.scale.setScalar(0.85 + random() * 0.35);
      group.add(palm);

      if (i % 3 === 1 && side === (i % 2 ? 1 : -1)) {
        const umbrella = createBeachUmbrella(i);
        umbrella.position.set(side * 5.15, 0, 2.3);
        umbrella.scale.setScalar(0.85);
        group.add(umbrella);
      }

      for (let shellIndex = 0; shellIndex < 4; shellIndex += 1) {
        const shell = new THREE.Mesh(shellGeometry, shellMaterials[(i + shellIndex) % shellMaterials.length]);
        shell.position.set(side * (4.5 + random() * 3), 0.035, (random() - 0.5) * 12);
        shell.scale.set(1.2, 0.35, 0.9);
        group.add(shell);
      }
    }

    if (i === 2 || i === 7) {
      const sign = createSign(i === 2 ? 'ОСТОРОЖНО\nЗЛЫЕ КРАБЫ!' : 'КОКОСЫ\nПАДАЮТ!');
      sign.position.set(i === 2 ? 5.35 : -5.35, 0, -4);
      sign.rotation.y = i === 2 ? -0.18 : 0.18;
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildWildWestChunk(group, i, random) {
    for (const side of [-1, 1]) {
      const cactus = createCactus();
      cactus.position.set(side * (5.3 + random() * 2.4), 0, (random() - 0.5) * 10);
      cactus.scale.setScalar(0.75 + random() * 0.5);
      group.add(cactus);

      if (i % 4 === 0) {
        const saloon = createSaloon();
        saloon.position.set(side * 8.5, 0, -1.5);
        saloon.scale.setScalar(0.9);
        group.add(saloon);
      }

      if ((i === 4 && side === 1) || (i === 8 && side === -1)) {
        const tower = createWaterTower();
        tower.position.set(side * 7.2, 0, -3);
        tower.scale.setScalar(0.8);
        group.add(tower);
      }

      for (const z of [-4.5, 0, 4.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), new THREE.MeshStandardMaterial({ color: 0x6d4937, flatShading: true }));
        post.position.set(side * 4.8, 0.42, z);
        group.add(post);
      }
    }

    if (i === 2 || i === 7) {
      const sign = createSign(i === 2 ? 'ДИКИЙ\nЗАПАД!' : 'КОВБОИ\nНЕ ЖДУТ!');
      sign.position.set(i === 2 ? 5.4 : -5.4, 0, -4);
      sign.rotation.y = i === 2 ? -0.18 : 0.18;
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildNeonChunk(group, i) {
    const cyan = new THREE.MeshBasicMaterial({ color: 0x3be8ef });
    const pink = new THREE.MeshBasicMaterial({ color: 0xff4ea5 });
    for (const x of [-3.55, -1.15, 1.15, 3.55]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, 13.9), x < 0 ? pink : cyan);
      line.position.set(x, 0.018, 0);
      group.add(line);
    }
    for (const z of [-5, 0, 5]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(8, 0.018, 0.035), z === 0 ? pink : cyan);
      line.position.set(0, 0.018, z);
      group.add(line);
    }
    for (const side of [-1, 1]) {
      if (i % 2 === 0) {
        const building = createNeonBuilding(i + (side > 0 ? 1 : 0));
        building.position.set(side * 10.5, 0, -1.5);
        group.add(building);
      }
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), side > 0 ? cyan : pink);
      pillar.position.set(side * 4.65, 1.1, 2.5);
      group.add(pillar);
    }
    if (i % 4 === 2) {
      const gate = createNeonGate();
      gate.position.z = -4;
      group.add(gate);
    }
  }

  buildMedievalChunk(group, i) {
    for (const side of [-1, 1]) {
      const wall = createCastleWall();
      wall.position.set(side * 8, 0, 0);
      group.add(wall);
      if (i % 3 === 1 && side === (i % 2 ? 1 : -1)) {
        const tower = createCastleTower();
        tower.position.set(side * 7.1, 0, -3.5);
        group.add(tower);
      }
      if (i % 2 === 0) {
        const house = createMedievalHouse(i);
        house.position.set(side * 11, 0, -1.5);
        house.scale.setScalar(0.9);
        group.add(house);
      }
    }
    if (i === 3 || i === 8) {
      const sign = createSign(i === 3 ? 'ЗАМОК\nВПЕРЕДИ!' : 'РЫЦАРИ\nНЕ ЖДУТ!');
      sign.position.set(i === 3 ? 5.4 : -5.4, 0, -4);
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildZombieChunk(group, i, random) {
    const crackMaterial = new THREE.MeshBasicMaterial({ color: 0x303a35 });
    for (let index = 0; index < 3; index += 1) {
      const crack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 1.2 + random()), crackMaterial);
      crack.position.set((random() - 0.5) * 6.5, 0.015, (random() - 0.5) * 11);
      crack.rotation.y = random() * Math.PI;
      group.add(crack);
    }
    for (const side of [-1, 1]) {
      if (i % 2 === 0) {
        const building = createRuinedBuilding(i + (side > 0 ? 1 : 0));
        building.position.set(side * 10, 0, -1.5);
        group.add(building);
      }
      if (i % 3 === 0 && side === (i % 2 ? 1 : -1)) {
        const car = createWreckedCar();
        car.position.set(side * 5.6, 0, 1.5);
        car.rotation.y = side * 0.25;
        group.add(car);
      }
      for (const z of [-4, 4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.85, 0.13), new THREE.MeshStandardMaterial({ color: 0x5e4a3c, flatShading: true }));
        post.position.set(side * 4.75, 0.42, z);
        group.add(post);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.5), new THREE.MeshBasicMaterial({ color: 0xe0a34b }));
        stripe.position.set(side * 4.75, 0.75, z);
        group.add(stripe);
      }
    }
    if (i === 2 || i === 7) {
      const sign = createSign(i === 2 ? 'ЗОМБИ\nВПЕРЕДИ!' : 'НЕ ДАЙ\nСЕБЯ УКУСИТЬ!');
      sign.position.set(i === 2 ? 5.4 : -5.4, 0, -4);
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  buildLondonChunk(group, i) {
    const colors = [0xb88770, 0xc6a27e, 0x9e8e87, 0xd0b697];
    for (const side of [-1, 1]) {
      if (i % 2 === 0) {
        const building = createBuilding(colors[(i + (side > 0 ? 1 : 0)) % colors.length], i);
        building.position.set(side * 10.5, 0, -1.5);
        group.add(building);
      }
      if (i % 3 === 0) {
        const lamp = createLamp();
        lamp.position.set(side * 4.85, 0, 2.5);
        group.add(lamp);
      }
    }
    if (i === 2 || i === 8) {
      const tower = createBigBen();
      tower.position.set(i === 2 ? 6.7 : -6.7, 0, -3);
      tower.scale.setScalar(0.9);
      group.add(tower);
    }
    if (i === 3 || i === 7) {
      const bus = createRedBus();
      bus.position.set(i === 3 ? -5.6 : 5.6, 0, 1);
      bus.scale.setScalar(0.85);
      group.add(bus);
    }
    if (i === 1 || i === 5 || i === 9) {
      const booth = createPhoneBooth();
      booth.position.set(i === 5 ? -5.1 : 5.1, 0, 2);
      booth.scale.setScalar(0.85);
      group.add(booth);
    }
    if (i === 4) {
      const sign = createSign('ЛОНДОН\nДОЖДЬ И ЧАЙ');
      sign.position.set(5.35, 0, -4);
      sign.scale.setScalar(0.8);
      group.add(sign);
    }
  }

  setLevel(level) {
    this.level = level;
    const winter = level === 'winter';
    const night = level === 'night';
    const china = level === 'china';
    const tropics = level === 'tropics';
    const wildwest = level === 'wildwest';
    const neon = level === 'neon';
    const medieval = level === 'medieval';
    const zombie = level === 'zombie';
    const london = level === 'london';
    const palettes = {
      summer: [0x83bd72, 0xe8c99e, 0xffe5b9, 0xcfae88, 0xe9cda5, 0xe5c69c],
      winter: [0xe7f1f4, 0xaacbd5, 0xf4fbff, 0x88adba, 0xb8d4dc, 0xc2dbe2],
      night: [0x0b171c, 0x182630, 0x35444e, 0x111c24, 0x1b2933, 0x1e2d37],
      china: [0x668568, 0xb7a687, 0xe3d4b4, 0x8a7967, 0xc2b394, 0xbbaa8c],
      tropics: [0xe5c486, 0xe9ca91, 0xffe4ae, 0xc5a472, 0xebcf98, 0xe5c48b],
      wildwest: [0xd39158, 0xc28b5d, 0xe6b777, 0x8f6045, 0xcd9868, 0xc59062],
      neon: [0x161a35, 0x242445, 0x31345e, 0x181a32, 0x29294b, 0x252544],
      medieval: [0x6c875e, 0xaaa18d, 0xc8c3b3, 0x746f63, 0xb1a895, 0xa59d8b],
      zombie: [0x36483d, 0x59645a, 0x7a8374, 0x303a35, 0x626d62, 0x58645b],
      london: [0x718073, 0x65757d, 0xb4b7b3, 0x46565f, 0x72838b, 0x687b84],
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
      chunk.userData.summer.visible = !winter && !china && !tropics && !wildwest && !neon && !medieval && !zombie && !london;
      chunk.userData.winter.visible = winter;
      chunk.userData.china.visible = china;
      chunk.userData.tropics.visible = tropics;
      chunk.userData.wildwest.visible = wildwest;
      chunk.userData.neon.visible = neon;
      chunk.userData.medieval.visible = medieval;
      chunk.userData.zombie.visible = zombie;
      chunk.userData.london.visible = london;
    }
    this.tropicalWater.visible = tropics;
    for (const light of this.nightLights) light.visible = night;
    for (const lamp of this.lamps) lamp.userData.bulbMaterial.emissiveIntensity = night ? 2.4 : 0.05;
  }

  update(delta, speed) {
    for (const chunk of this.chunks) {
      chunk.position.z += speed * delta;
      if (chunk.position.z > 30) chunk.position.z -= this.chunkLength * this.chunkCount;
    }
    for (const { gate, chunk } of this.chinaGates) {
      gate.visible = chunk.position.z + gate.position.z < -8;
    }
    for (let i = 0; i < this.clouds.length; i += 1) {
      const cloud = this.clouds[i];
      cloud.position.x += delta * (0.07 + i * 0.01);
      if (cloud.position.x > 28) cloud.position.x = -28;
    }
  }
}
