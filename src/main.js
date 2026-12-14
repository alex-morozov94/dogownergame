import * as THREE from 'three';
import './style.css';
import { GameAudio } from './audio.js';
import { World } from './world.js';
import { Snowfall } from './winter.js';
import { NightAtmosphere } from './night.js';
import { NeonAtmosphere } from './neon.js';
import { Rainfall } from './london.js';
import { createBone, createCowboy, createCrab, createDiscoDancer, createDog, createFlashlight, createGranny, createHero, createKnight, createPoop, createZombie, setModelTheme } from './models.js';

const $ = id => document.getElementById(id);
const ui = {
  game: $('game'),
  scene: $('scene'),
  hud: $('hud'),
  menu: $('menu'),
  pause: $('pause-screen'),
  gameover: $('gameover-screen'),
  touch: $('touch-controls'),
  score: $('score'),
  bones: $('bones'),
  toast: $('toast'),
  speedLines: $('speed-lines'),
  finalScore: $('final-score'),
  finalBones: $('final-bones'),
  bestScore: $('best-score'),
  newRecord: $('new-record'),
  crashLabel: $('crash-label'),
  crashMessage: $('crash-message'),
  sound: $('sound-button'),
  hudBrand: $('hud-brand'),
  menuEyebrow: $('menu-eyebrow'),
  menuStory: $('menu-story'),
  menuSticker: $('menu-sticker'),
  resultStars: $('result-stars'),
  nextStar: $('next-star'),
  unlockMessage: $('unlock-message'),
};

const LANES = [-2.25, 0, 2.25];
const PLAYER_Z = 3;
const START_SPEED = 14;
const MAX_SPEED = 30;
const ACCELERATION = 0.028;
const LEVELS = {
  summer: {
    short: '', eyebrow: 'БЕЗОТВЕТСТВЕННЫЙ 3D-РАННЕР',
    story: 'Ты не убрал за своим пёсиком — теперь убегай от последствий по всему району!',
    sticker: 'НЕ НАСТУПИ!', sky: 0x9edee7, fog: 0x9edee7, near: 48, far: 126,
    hemiSky: 0xe9ffff, hemiGround: 0x6f8c56, hemiPower: 2.15, sunColor: 0xfff2d3, sunPower: 3.1,
  },
  winter: {
    short: 'ЗИМА', eyebrow: 'ЗИМНИЙ 3D-РАННЕР',
    story: 'Всё тот же пёсик, но теперь сюрпризы спрятаны под снегом. На льду заносит — перестраивайся заранее!',
    sticker: 'НЕ ПОСКОЛЬЗНИСЬ!', sky: 0xb7cfdf, fog: 0xb7cfdf, near: 42, far: 118,
    hemiSky: 0xeaf6ff, hemiGround: 0x8b9ca8, hemiPower: 2.15, sunColor: 0xeaf2ff, sunPower: 2.65,
  },
  night: {
    short: 'НОЧЬ', eyebrow: 'НОЧНОЙ 3D-РАННЕР',
    story: 'Фонарик у хозяина, светящийся ошейник у пёсика. Злые бабульки не спят даже ночью!',
    sticker: 'СВЕТИ ВПЕРЁД!', sky: 0x080e1d, fog: 0x0b1322, near: 32, far: 100,
    hemiSky: 0x50638c, hemiGround: 0x0b1419, hemiPower: 0.2, sunColor: 0x7d9bd6, sunPower: 0.18,
  },
  china: {
    short: 'КИТАЙ', eyebrow: 'КИТАЙСКИЙ 3D-РАННЕР',
    story: 'Пагоды, красные фонари и китайские бабульки в вышитых нарядах с нефритом. Псы всё ещё в пальто!',
    sticker: 'НЕФРИТ И ХАОС!', sky: 0xe8bd99, fog: 0xe8bd99, near: 46, far: 124,
    hemiSky: 0xffe7cd, hemiGround: 0x63725a, hemiPower: 1.9, sunColor: 0xffc98e, sunPower: 2.7,
  },
  tropics: {
    short: 'ТРОПИКИ', eyebrow: 'ТРОПИЧЕСКИЙ 3D-РАННЕР',
    story: 'Пальмы, океан и злые крабы с клешнями. Пёсик бежит рядом — на этот раз щипаться будут крабы!',
    sticker: 'БЕРЕГИСЬ КЛЕШНЕЙ!', sky: 0x80cfdb, fog: 0x80cfdb, near: 50, far: 130,
    hemiSky: 0xe8ffff, hemiGround: 0x7c9661, hemiPower: 2.1, sunColor: 0xffedc2, sunPower: 3,
  },
  wildwest: {
    short: 'ДИКИЙ ЗАПАД', eyebrow: 'КОВБОЙСКИЙ 3D-РАННЕР',
    story: 'Пыль, кактусы и злые ковбои с лассо. Бабульки остались дома — на этот раз разборки в стиле вестерн!',
    sticker: 'ЛОВИ ЛАССО!', sky: 0xe9a66f, fog: 0xe9a66f, near: 48, far: 126,
    hemiSky: 0xffe0b2, hemiGround: 0x8a5c45, hemiPower: 1.95, sunColor: 0xffd092, sunPower: 3,
  },
  neon: {
    short: 'НЕОНОВЫЕ 80-Е', eyebrow: 'ДИСКО 3D-РАННЕР',
    story: 'Неон, синтвейв и диско-танцоры в блёстках. Уворачивайся под воображаемый ритм 120 ударов в минуту!',
    sticker: 'ТАНЦУЙ И БЕГИ!', sky: 0x18122e, fog: 0x18122e, near: 45, far: 125,
    hemiSky: 0x8b76c7, hemiGround: 0x181a32, hemiPower: 1.15, sunColor: 0xff8dcf, sunPower: 1.5,
  },
  medieval: {
    short: 'СРЕДНЕВЕКОВЬЕ', eyebrow: 'РЫЦАРСКИЙ 3D-РАННЕР',
    story: 'Замки, каменные стены и рыцари в доспехах. Мечи и щиты настроены очень серьёзно!',
    sticker: 'ЩИТЫ ВВЕРХ!', sky: 0x9bb6c5, fog: 0x9bb6c5, near: 46, far: 124,
    hemiSky: 0xe1eff1, hemiGround: 0x617154, hemiPower: 1.9, sunColor: 0xffe2b5, sunPower: 2.4,
  },
  zombie: {
    short: 'ЗОМБИ', eyebrow: 'ЗОМБИ 3D-РАННЕР',
    story: 'Руины, брошенные машины и зелёный туман. Вместо бабулек — очень голодные зомби!',
    sticker: 'НЕ ДАЙСЯ УКУСИТЬ!', sky: 0x6c8174, fog: 0x6c8174, near: 36, far: 105,
    hemiSky: 0x9dbb9a, hemiGround: 0x27352c, hemiPower: 1.1, sunColor: 0xb7c68c, sunPower: 1.2,
  },
  london: {
    short: 'ЛОНДОН', eyebrow: 'ЛОНДОНСКИЙ 3D-РАННЕР',
    story: 'Биг-Бен, красные автобусы, телефонные будки и дождь. Бабульки всё равно следят за порядком!',
    sticker: 'ЧАЙ ПОТОМ!', sky: 0x8da5b4, fog: 0x8da5b4, near: 44, far: 118,
    hemiSky: 0xd5e5ee, hemiGround: 0x526268, hemiPower: 1.7, sunColor: 0xc4d4e5, sunPower: 1.6,
  },
};
const LEVEL_ORDER = Object.keys(LEVELS);
const STAR_THRESHOLDS = [900, 1900, 3000];
const audio = new GameAudio();
let renderer;

try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch {
  $('webgl-error').classList.remove('hidden');
  throw new Error('WebGL is unavailable');
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
ui.scene.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9edee7);
scene.fog = new THREE.Fog(0x9edee7, 48, 126);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, 5.4, 11.2);
const cameraTarget = new THREE.Vector3(0, 1, -11);

const hemisphere = new THREE.HemisphereLight(0xe9ffff, 0x6f8c56, 2.15);
scene.add(hemisphere);
const sun = new THREE.DirectionalLight(0xfff2d3, 3.1);
sun.position.set(-9, 17, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -13;
sun.shadow.camera.right = 13;
sun.shadow.camera.top = 18;
sun.shadow.camera.bottom = -9;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.bias = -0.00025;
sun.shadow.normalBias = 0.025;
sun.target.position.set(0, 0, -10);
scene.add(sun, sun.target);

const world = new World(scene);
const snowfall = new Snowfall(scene);
const nightAtmosphere = new NightAtmosphere(scene);
const neonAtmosphere = new NeonAtmosphere(scene);
const rainfall = new Rainfall(scene);
const hero = createHero();
hero.position.set(0, 0, PLAYER_Z);
scene.add(hero);
const corgi = createDog();
corgi.scale.setScalar(0.72);
corgi.position.set(1.15, 0, 1.75);
scene.add(corgi);

const flashlightModel = createFlashlight();
flashlightModel.position.set(0, -0.65, -0.12);
hero.userData.rightArm.add(flashlightModel);
const flashlight = new THREE.SpotLight(0xffe6a3, 165, 42, 0.34, 0.45, 1.15);
flashlight.position.set(0.4, 1.25, -0.35);
flashlight.target.position.set(0, 0.25, -18);
hero.add(flashlight, flashlight.target);
const flashlightBeam = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 3.6, 15, 24, 1, true),
  new THREE.MeshBasicMaterial({
    color: 0xffe6a3,
    transparent: true,
    opacity: 0.075,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
flashlightBeam.position.set(0.35, 0.9, -7.7);
flashlightBeam.rotation.x = Math.PI / 2;
hero.add(flashlightBeam);

const glowingCollar = new THREE.Group();
const collarRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.29, 0.045, 7, 20),
  new THREE.MeshStandardMaterial({ color: 0x63f2ff, emissive: 0x35ddef, emissiveIntensity: 2.8 }),
);
collarRing.position.set(0, 0.76, -0.28);
const collarLight = new THREE.PointLight(0x45e7ff, 3.5, 2.8, 1.5);
collarLight.position.set(0, 0.82, -0.25);
glowingCollar.add(collarRing, collarLight);
corgi.add(glowingCollar);
const flashlightGear = [flashlightModel, flashlight, flashlightBeam];

const particleGeometry = new THREE.SphereGeometry(0.065, 6, 4);
const particleMaterials = new Map();
const obstacles = [];
const pickups = [];
const particles = [];
const clock = new THREE.Clock();
const pressed = new Set();

let state = 'menu';
let selectedLevel = 'summer';
let targetLane = 1;
let jumpHeight = 0;
let jumpVelocity = 0;
let grounded = true;
let distance = 0;
let boneCount = 0;
let best = readNumber(recordKey(selectedLevel));
let runStartingBest = 0;
let speed = 2.2;
let spawnRemaining = 20;
let runPhase = 0;
let elapsed = 0;
let dustRemaining = 0;
let milestone = 0;
let earnedStars = 0;
let crashTimer = 0;
let cameraShake = 0;
let toastTimer = 0;
let swipeStart = null;
let seenEnemies = new Set();

function recordKey(level) {
  if (level === 'winter') return 'popadalovo-best-winter';
  if (level === 'night') return 'popadalovo-best-night';
  if (level === 'china') return 'popadalovo-best-china';
  if (level === 'tropics') return 'popadalovo-best-tropics';
  if (level === 'wildwest') return 'popadalovo-best-wildwest';
  if (level === 'neon') return 'popadalovo-best-neon';
  if (level === 'medieval') return 'popadalovo-best-medieval';
  if (level === 'zombie') return 'popadalovo-best-zombie';
  if (level === 'london') return 'popadalovo-best-london';
  return 'popadalovo-best';
}

function readNumber(key) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

function getStars(score) {
  return STAR_THRESHOLDS.filter(threshold => score >= threshold).length;
}

function isLevelUnlocked(level) {
  const index = LEVEL_ORDER.indexOf(level);
  if (index === 0) return true;
  if (index < 0) return false;
  return readNumber(recordKey(LEVEL_ORDER[index - 1])) >= STAR_THRESHOLDS[0];
}

function starsMarkup(stars) {
  return Array.from({ length: 3 }, (_, index) => `<svg class="star ${index < stars ? 'earned' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.95 5.97 6.59.96-4.77 4.65 1.13 6.57L12 17.24 6.1 20.35l1.13-6.57L2.46 9.13l6.59-.96L12 2.2Z"/></svg>`).join('');
}

function refreshLevelChain() {
  document.querySelectorAll('.level-option').forEach(button => {
    const level = button.dataset.level;
    const unlocked = isLevelUnlocked(level);
    const levelBest = readNumber(recordKey(level));
    const stars = getStars(levelBest);
    const selected = level === selectedLevel;
    const name = button.querySelector('strong').textContent;
    button.disabled = !unlocked;
    button.classList.toggle('locked', !unlocked);
    button.classList.toggle('completed', stars > 0);
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', unlocked ? `${name}: рекорд ${levelBest} м, звёзд ${stars}` : `${name}: закрыто, нужна 1 звезда на предыдущем уровне`);
    button.querySelector('small').textContent = unlocked ? `Рекорд: ${levelBest} м` : '900 м у предыд.';
    let rating = button.querySelector('.level-stars');
    if (!rating) {
      rating = document.createElement('span');
      rating.className = 'level-stars';
      button.appendChild(rating);
    }
    rating.innerHTML = starsMarkup(stars);
  });
  requestAnimationFrame(updateLevelPath);
}

function updateLevelPath() {
  const map = document.querySelector('.level-select');
  const buttons = [...map.querySelectorAll('.level-option')];
  if (!buttons.length) return;
  let svg = map.querySelector('.level-path');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('level-path');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path class="path-outline"/><path class="path-main"/>';
    map.prepend(svg);
  }
  const points = buttons.map(button => ({
    x: button.offsetLeft + button.offsetWidth / 2,
    y: button.offsetTop + button.offsetHeight / 2,
  }));
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const vertical = to.y - from.y;
    const direction = to.x >= from.x ? 1 : -1;
    const bend = Math.min(42, Math.abs(to.x - from.x) * 0.2);
    path += ` C ${from.x + direction * bend} ${from.y + vertical * 0.42}, ${to.x - direction * bend} ${to.y - vertical * 0.42}, ${to.x} ${to.y}`;
  }
  svg.setAttribute('viewBox', `0 0 ${map.clientWidth} ${map.scrollHeight}`);
  svg.style.height = `${map.scrollHeight}px`;
  svg.querySelectorAll('path').forEach(element => element.setAttribute('d', path));
}

function saveBest() {
  try {
    localStorage.setItem(recordKey(selectedLevel), String(best));
  } catch {
    return;
  }
}

function saveCurrentProgress() {
  if (!['playing', 'paused', 'crashed'].includes(state)) return;
  const result = Math.floor(distance);
  if (result > best) {
    best = result;
    saveBest();
  }
}

function selectLevel(level) {
  const requested = LEVELS[level] ? level : 'summer';
  if (!isLevelUnlocked(requested)) {
    refreshLevelChain();
    return;
  }
  selectedLevel = requested;
  const theme = LEVELS[selectedLevel];
  const winter = selectedLevel === 'winter';
  const night = selectedLevel === 'night';
  world.setLevel(selectedLevel);
  setModelTheme(selectedLevel);
  snowfall.setVisible(winter);
  nightAtmosphere.setVisible(night);
  neonAtmosphere.setVisible(selectedLevel === 'neon');
  rainfall.setVisible(selectedLevel === 'london');
  for (const object of flashlightGear) object.visible = night || selectedLevel === 'neon';
  glowingCollar.visible = night;
  scene.background.setHex(theme.sky);
  scene.fog.color.setHex(theme.fog);
  scene.fog.near = theme.near;
  scene.fog.far = theme.far;
  hemisphere.color.setHex(theme.hemiSky);
  hemisphere.groundColor.setHex(theme.hemiGround);
  hemisphere.intensity = theme.hemiPower;
  sun.color.setHex(theme.sunColor);
  sun.intensity = theme.sunPower;
  renderer.toneMappingExposure = night ? 0.9 : 1.08;
  ui.game.dataset.level = selectedLevel;
  ui.hudBrand.textContent = `ВЫГУЛ ПЕСИКА${theme.short ? ` / ${theme.short}` : ''}`;
  ui.menuEyebrow.textContent = theme.eyebrow;
  ui.menuStory.textContent = theme.story;
  ui.menuSticker.textContent = theme.sticker;
  document.querySelector('.enemy-list span:nth-child(2)').textContent = selectedLevel === 'tropics' ? 'ЗЛЫЕ КРАБЫ' : 'ЗЛЫЕ ПСЫ';
  const thirdEnemy = { wildwest: 'КОВБОИ', neon: 'ДИСКО-ТАНЦОРЫ', medieval: 'РЫЦАРИ', zombie: 'ЗОМБИ' }[selectedLevel] || 'БАБУЛЬКИ';
  document.querySelector('.enemy-list span:nth-child(3)').textContent = thirdEnemy;
  best = readNumber(recordKey(selectedLevel));
  refreshLevelChain();
  document.querySelector(`.level-option[data-level="${selectedLevel}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
}

function showScreen(screen) {
  for (const element of [ui.menu, ui.pause, ui.gameover]) {
    element.classList.toggle('visible', element === screen);
  }
}

function showToast(message, duration = 2.2) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  toastTimer = duration;
}

function updateSoundButton() {
  ui.game.classList.toggle('muted', !audio.enabled);
  ui.sound.setAttribute('aria-label', audio.enabled ? 'Выключить звук' : 'Включить звук');
}

function removeObject(list, index) {
  const { group } = list[index];
  scene.remove(group);
  if (list !== particles) {
    group.traverse(child => {
      if (child.isMesh) child.geometry.dispose();
    });
    group.userData.stinkMaterial?.dispose();
  }
  list.splice(index, 1);
}

function clearGameObjects() {
  while (obstacles.length) removeObject(obstacles, obstacles.length - 1);
  while (pickups.length) removeObject(pickups, pickups.length - 1);
  while (particles.length) removeObject(particles, particles.length - 1);
}

function returnToMenu() {
  clearGameObjects();
  state = 'menu';
  grounded = true;
  jumpHeight = 0;
  jumpVelocity = 0;
  hero.rotation.set(0, 0, 0);
  hero.userData.body.rotation.set(0, 0, 0);
  hero.userData.body.position.set(0, 0, 0);
  ui.hud.classList.add('hidden');
  ui.touch.classList.add('hidden');
  ui.speedLines.style.opacity = '0';
  ui.toast.classList.remove('show');
  showScreen(ui.menu);
  selectLevel(selectedLevel);
  audio.click();
}

function startGame() {
  audio.init();
  audio.click();
  clearGameObjects();
  selectLevel(selectedLevel);
  runStartingBest = best;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

  state = 'playing';
  targetLane = 1;
  jumpHeight = 0;
  jumpVelocity = 0;
  grounded = true;
  distance = 0;
  boneCount = 0;
  speed = START_SPEED;
  spawnRemaining = 19;
  milestone = 0;
  earnedStars = 0;
  crashTimer = 0;
  cameraShake = 0;
  seenEnemies = new Set(['poop']);
  hero.position.set(0, 0, PLAYER_Z);
  hero.rotation.set(0, 0, 0);
  hero.userData.body.rotation.set(0, 0, 0);
  hero.userData.body.position.set(0, 0, 0);
  corgi.position.set(3.42, 0, 1.6);
  corgi.rotation.set(0, 0, 0);
  ui.score.textContent = '0';
  ui.bones.textContent = '0';
  ui.hud.classList.remove('hidden');
  ui.touch.classList.remove('hidden');
  ui.newRecord.classList.remove('show');
  ui.unlockMessage.classList.remove('show');
  ui.speedLines.style.opacity = '0';
  showScreen(null);
  spawnObstacle('poop', 1, -32);
  spawnBone(0, -18, 0.75);
  spawnBone(0, -20, 0.75);
  spawnBone(0, -22, 0.75);
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const instructions = touch ? 'Свайпы или кнопки. Вверх — прыжок!' : 'A / D — в стороны, пробел — прыжок';
  const levelHints = {
    winter: 'Зимой заносит! ',
    night: 'Фонарик включён! ',
    china: 'Китайские бабульки уже ждут! ',
    tropics: 'Берегись крабов! ',
    wildwest: 'Берегись лассо! ',
    neon: 'Диско не остановить! ',
    medieval: 'Рыцари уже на посту! ',
    zombie: 'Зомби уже близко! ',
    london: 'Дождь и бабульки! ',
  };
  showToast(`${levelHints[selectedLevel] || ''}${instructions}`, 3.2);
}

function pauseGame() {
  if (state !== 'playing') return;
  state = 'paused';
  ui.touch.classList.add('hidden');
  showScreen(ui.pause);
  audio.click();
}

function resumeGame() {
  if (state !== 'paused') return;
  audio.init();
  audio.click();
  state = 'playing';
  ui.touch.classList.remove('hidden');
  showScreen(null);
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function moveLane(direction) {
  if (state !== 'playing') return;
  const nextLane = THREE.MathUtils.clamp(targetLane + direction, 0, 2);
  if (nextLane === targetLane) return;
  targetLane = nextLane;
  audio.lane();
}

function jump() {
  if (state !== 'playing' || !grounded) return;
  grounded = false;
  jumpVelocity = 9.4;
  audio.jump();
  spawnBurst(new THREE.Vector3(hero.position.x, 0.12, PLAYER_Z + 0.25), selectedLevel === 'winter' ? 0xf4fbff : 0xffe4b8, 5, 1.5);
}

function fastFall() {
  if (state === 'playing' && !grounded) jumpVelocity = Math.min(jumpVelocity, -5.5);
}

function randomEnemy() {
  const roll = Math.random();
  if (roll < 0.5) return 'poop';
  if (roll < 0.77) return 'dog';
  return 'granny';
}

function spawnObstacle(kind, lane, z) {
  const replacements = {
    tropics: { dog: 'crab' },
    wildwest: { granny: 'cowboy' },
    neon: { granny: 'disco' },
    medieval: { granny: 'knight' },
    zombie: { granny: 'zombie' },
  };
  const enemyKind = replacements[selectedLevel]?.[kind] || kind;
  const luxury = selectedLevel === 'china';
  let group;
  switch (enemyKind) {
    case 'poop': group = createPoop(); break;
    case 'dog': group = createDog({ enemy: true, luxury }); break;
    case 'crab': group = createCrab(); break;
    case 'cowboy': group = createCowboy(); break;
    case 'disco': group = createDiscoDancer(); break;
    case 'knight': group = createKnight(); break;
    case 'zombie': group = createZombie(); break;
    default: group = createGranny({ luxury, chinese: selectedLevel === 'china' });
  }
  group.position.set(LANES[lane], 0, z);
  if (enemyKind === 'dog') group.scale.setScalar(1.03);
  scene.add(group);
  obstacles.push({
    kind: enemyKind,
    lane,
    group,
    phase: Math.random() * Math.PI * 2,
    speedBonus: enemyKind === 'dog' ? 1.5 : enemyKind === 'crab' ? 0.5 : 0,
    passed: false,
    warned: false,
  });
}

function spawnBone(lane, z, height = 0.75) {
  const group = createBone();
  group.position.set(LANES[lane], height, z);
  group.scale.setScalar(0.85);
  scene.add(group);
  pickups.push({ group, baseHeight: height, phase: Math.random() * Math.PI * 2 });
}

function spawnRow(z) {
  const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
  const doubleChance = distance < 90 ? 0 : Math.min(0.42, 0.18 + distance / 1600);
  const count = Math.random() < doubleChance ? 2 : 1;
  const kinds = [];

  for (let i = 0; i < count; i += 1) {
    let kind = randomEnemy();
    if (i === 1 && kinds[0] === 'granny' && kind === 'granny') kind = 'poop';
    kinds.push(kind);
    spawnObstacle(kind, lanes[i], z);
  }

  if (Math.random() < 0.62) {
    const freeLane = lanes[count];
    const trailLength = Math.random() < 0.35 ? 3 : 2;
    for (let i = 0; i < trailLength; i += 1) spawnBone(freeLane, z - 4 - i * 1.65);
  }
}

function particleMaterial(color) {
  if (!particleMaterials.has(color)) {
    particleMaterials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }));
  }
  return particleMaterials.get(color);
}

function spawnBurst(position, color, count, force = 3) {
  for (let i = 0; i < count; i += 1) {
    const group = new THREE.Mesh(particleGeometry, particleMaterial(color));
    group.position.copy(position);
    group.castShadow = false;
    const size = 0.7 + Math.random() * 1.4;
    group.scale.setScalar(size);
    scene.add(group);
    particles.push({
      group,
      velocity: new THREE.Vector3((Math.random() - 0.5) * force, Math.random() * force + 0.8, (Math.random() - 0.5) * force),
      life: 0.45 + Math.random() * 0.45,
      initialScale: size,
    });
  }
}

function crash(kind) {
  if (state !== 'playing') return;
  state = 'crashed';
  crashTimer = 0.9;
  cameraShake = 0.55;
  ui.touch.classList.add('hidden');
  audio.crash(kind);
  if (navigator.vibrate) navigator.vibrate(70);

  const colors = { poop: 0x75402b, dog: 0x596572, crab: 0xe66a45, cowboy: 0x9a633f, disco: 0xe45b9f, knight: 0xaebfca, zombie: 0x83a86c, granny: 0x8b67a5 };
  const color = colors[kind];
  spawnBurst(new THREE.Vector3(hero.position.x, 0.8 + jumpHeight, PLAYER_Z), color, 15, 4.5);

  const result = Math.floor(distance);
  const previousBest = runStartingBest;
  const isRecord = result > runStartingBest;
  if (isRecord) {
    best = result;
    saveBest();
  }
  const runStars = getStars(result);
  ui.resultStars.innerHTML = starsMarkup(runStars);
  ui.resultStars.setAttribute('aria-label', `${runStars} звёзд за забег`);
  const nextTarget = STAR_THRESHOLDS[runStars];
  ui.nextStar.textContent = nextTarget ? `До следующей звезды: ещё ${nextTarget - result} м` : 'Максимальный рейтинг — 3 звезды!';
  ui.finalScore.textContent = `${result} м`;
  ui.finalBones.textContent = String(boneCount);
  ui.bestScore.textContent = `${Math.floor(best)} м`;
  ui.newRecord.classList.toggle('show', isRecord && result > 0);
  const nextLevel = LEVEL_ORDER[LEVEL_ORDER.indexOf(selectedLevel) + 1];
  const unlockedNew = previousBest < STAR_THRESHOLDS[0] && best >= STAR_THRESHOLDS[0] && nextLevel;
  ui.unlockMessage.textContent = unlockedNew ? `ОТКРЫТ НОВЫЙ РАЙОН: ${LEVELS[nextLevel].short}` : '';
  ui.unlockMessage.classList.toggle('show', Boolean(unlockedNew));
  refreshLevelChain();

  const messages = {
    poop: ['ВОТ ТАК ВЫГУЛ!', 'Прямо в делишки пёсика. Сам виноват.'],
    dog: ['ЧУЖОЙ ПЁС — НЕ ТВОЙ ПЁС', 'Злой пёс не оценил твой метод воспитания.'],
    crab: ['КРАБОВАЯ ОПАСНОСТЬ', 'Злой краб щипнул за пятки. Клешни оказались быстрее.'],
    cowboy: ['ВОТ И ПРИЕХАЛИ, КОВБОЙ', 'Лассо оказалось быстрее кроссовок. Пыльный финал.'],
    disco: ['ДИСКО-КАТАСТРОФА', 'Танцор поймал тебя в ритме. Восьмидесятые не прощают.'],
    knight: ['РЫЦАРСКИЙ ФИНИШ', 'Щит был крепким, а меч очень убедительным.'],
    zombie: ['ВОТ И АПОКАЛИПСИС', 'Зомби догнал. Пёсик требует другого хозяина.'],
    granny: ['БАБУЛЬКА-2000', 'Бабулька оказалась быстрее. И значительно строже.'],
  };
  ui.crashLabel.textContent = messages[kind][0];
  ui.crashMessage.textContent = messages[kind][1];
}

function updatePlayer(delta) {
  const targetX = LANES[targetLane];
  const oldX = hero.position.x;
  const steering = selectedLevel === 'winter' ? 6.5 : 12;
  hero.position.x = THREE.MathUtils.damp(oldX, targetX, steering, delta);
  const lateralSpeed = (hero.position.x - oldX) / Math.max(delta, 0.001);
  hero.rotation.y = THREE.MathUtils.damp(hero.rotation.y, -lateralSpeed * 0.025, 10, delta);
  hero.rotation.z = THREE.MathUtils.damp(hero.rotation.z, -lateralSpeed * 0.022, 10, delta);

  if (!grounded) {
    jumpVelocity -= 24 * delta;
    if (pressed.has('ArrowDown') || pressed.has('KeyS')) jumpVelocity -= 32 * delta;
    jumpHeight += jumpVelocity * delta;
    if (jumpHeight <= 0) {
      jumpHeight = 0;
      jumpVelocity = 0;
      grounded = true;
      spawnBurst(new THREE.Vector3(hero.position.x, 0.1, PLAYER_Z + 0.15), selectedLevel === 'winter' ? 0xf4fbff : 0xffe4b8, 4, 1.4);
    }
  }
  hero.position.y = jumpHeight;
}

function updateHeroAnimation(delta, menu = false) {
  runPhase += delta * (menu ? 7 : 7 + speed * 0.35);
  const parts = hero.userData;
  const swing = Math.sin(runPhase);

  if (grounded || menu) {
    parts.leftLeg.rotation.x = swing * 0.82;
    parts.rightLeg.rotation.x = -swing * 0.82;
    parts.leftArm.rotation.x = -swing * 0.72;
    parts.rightArm.rotation.x = swing * 0.72;
    parts.body.position.y = Math.abs(Math.cos(runPhase)) * 0.065;
    parts.body.rotation.x = -0.09;
  } else {
    parts.leftLeg.rotation.x = THREE.MathUtils.damp(parts.leftLeg.rotation.x, -0.5, 10, delta);
    parts.rightLeg.rotation.x = THREE.MathUtils.damp(parts.rightLeg.rotation.x, 0.55, 10, delta);
    parts.leftArm.rotation.x = THREE.MathUtils.damp(parts.leftArm.rotation.x, -1.6, 8, delta);
    parts.rightArm.rotation.x = THREE.MathUtils.damp(parts.rightArm.rotation.x, -1.6, 8, delta);
    parts.body.position.y = 0;
    parts.body.rotation.x = -0.04;
  }
  parts.head.rotation.z = Math.sin(runPhase * 0.5) * 0.035;
}

function updateDogAnimation(dog, delta, intensity = 1) {
  const parts = dog.userData;
  parts.phase = (parts.phase || 0) + delta * (10 + speed * 0.3) * intensity;
  parts.legs.forEach((leg, index) => {
    leg.rotation.x = Math.sin(parts.phase + (index % 2) * Math.PI + (index > 1 ? 0.5 : 0)) * 0.58;
  });
  parts.tail.rotation.z = Math.sin(elapsed * (parts.enemy ? 8 : 14)) * (parts.enemy ? 0.25 : 0.65);
  parts.body.position.y = Math.abs(Math.sin(parts.phase)) * 0.045;
}

function updateObstacles(delta) {
  for (let index = obstacles.length - 1; index >= 0; index -= 1) {
    const obstacle = obstacles[index];
    const { group, kind } = obstacle;
    group.position.z += (speed + obstacle.speedBonus) * delta;
    obstacle.phase += delta * 8;

    if (kind === 'poop') {
      const pulse = 1 + Math.sin(obstacle.phase * 0.6) * 0.025;
      group.scale.set(pulse, 1 / pulse, pulse);
      group.userData.stinkMaterial.opacity = 0.45 + Math.sin(obstacle.phase * 0.7) * 0.2;
    } else if (kind === 'dog') {
      updateDogAnimation(group, delta, 1.25);
      group.userData.head.rotation.z = Math.sin(obstacle.phase * 0.45) * 0.07;
    } else if (kind === 'crab') {
      const parts = group.userData;
      parts.legs.forEach((leg, index) => {
        leg.rotation.z = Math.sin(obstacle.phase * 1.4 + index * 0.8) * 0.24;
      });
      parts.leftClaw.rotation.z = -0.2 + Math.sin(obstacle.phase) * 0.32;
      parts.rightClaw.rotation.z = 0.2 - Math.sin(obstacle.phase) * 0.32;
      parts.body.position.y = Math.abs(Math.sin(obstacle.phase)) * 0.045;
      group.position.x = LANES[obstacle.lane] + Math.sin(obstacle.phase * 0.45) * 0.16;
    } else if (kind === 'cowboy') {
      const parts = group.userData;
      parts.body.rotation.z = Math.sin(obstacle.phase * 0.5) * 0.055;
      parts.leftArm.rotation.x = Math.sin(obstacle.phase * 0.6) * 0.35;
      parts.rightArm.rotation.x = -Math.sin(obstacle.phase * 0.6) * 0.35;
      parts.leftLeg.rotation.x = Math.sin(obstacle.phase * 0.6) * 0.35;
      parts.rightLeg.rotation.x = -Math.sin(obstacle.phase * 0.6) * 0.35;
      parts.lasso.rotation.z = obstacle.phase * 1.6;
    } else if (kind === 'disco') {
      const parts = group.userData;
      parts.body.rotation.z = Math.sin(obstacle.phase * 0.7) * 0.14;
      parts.leftArm.rotation.z = -2.2 + Math.sin(obstacle.phase * 0.7) * 0.4;
      parts.rightArm.rotation.z = 0.75 + Math.sin(obstacle.phase * 0.7) * 0.5;
      parts.leftLeg.rotation.x = Math.sin(obstacle.phase * 0.7) * 0.4;
      parts.rightLeg.rotation.x = -Math.sin(obstacle.phase * 0.7) * 0.4;
      parts.head.rotation.z = Math.sin(obstacle.phase) * 0.1;
    } else if (kind === 'knight') {
      const parts = group.userData;
      parts.body.rotation.z = Math.sin(obstacle.phase * 0.55) * 0.045;
      parts.leftLeg.rotation.x = Math.sin(obstacle.phase * 0.6) * 0.4;
      parts.rightLeg.rotation.x = -Math.sin(obstacle.phase * 0.6) * 0.4;
      parts.sword.rotation.z = -0.25 + Math.sin(obstacle.phase * 0.7) * 0.35;
      parts.shield.rotation.y = Math.sin(obstacle.phase * 0.6) * 0.2;
    } else if (kind === 'zombie') {
      const parts = group.userData;
      parts.body.rotation.z = Math.sin(obstacle.phase * 0.5) * 0.12;
      parts.head.rotation.z = -0.15 + Math.sin(obstacle.phase * 0.5) * 0.1;
      parts.leftArm.rotation.x = -1.45 + Math.sin(obstacle.phase * 0.6) * 0.12;
      parts.rightArm.rotation.x = -1.45 - Math.sin(obstacle.phase * 0.6) * 0.12;
      parts.leftLeg.rotation.x = Math.sin(obstacle.phase * 0.45) * 0.35;
      parts.rightLeg.rotation.x = -Math.sin(obstacle.phase * 0.45) * 0.35;
    } else {
      const parts = group.userData;
      parts.body.rotation.z = Math.sin(obstacle.phase * 0.55) * 0.065;
      parts.leftArm.rotation.x = Math.sin(obstacle.phase * 0.55) * 0.25;
      parts.rightArm.rotation.x = -Math.sin(obstacle.phase * 0.55) * 0.25;
      parts.bag.rotation.z = Math.sin(obstacle.phase * 0.55) * 0.12;
      parts.pin.rotation.x = Math.sin(obstacle.phase * 0.7) * 0.25;
    }

    if (!obstacle.warned && group.position.z > -29 && !seenEnemies.has(kind)) {
      obstacle.warned = true;
      seenEnemies.add(kind);
      const warnings = {
        dog: 'Злой пёс! Уворачивайся или прыгай!',
        crab: 'Злой краб! Прыгай или меняй полосу!',
        cowboy: 'Ковбой с лассо! Меняй полосу!',
        disco: 'Диско-танцор! Не врезайся в ритм!',
        knight: 'Рыцарь с мечом! Меняй полосу!',
        zombie: 'Зомби! Не дай себя укусить!',
        granny: 'Бабулька! Скорее в другую полосу!',
      };
      showToast(warnings[kind], 2.6);
    }

    const zDistance = Math.abs(group.position.z - PLAYER_Z);
    const xDistance = Math.abs(group.position.x - hero.position.x);
    if (zDistance < 0.78 && xDistance < (['granny', 'crab', 'cowboy', 'disco', 'knight', 'zombie'].includes(kind) ? 0.82 : 0.72)) {
      const clearance = { poop: 0.55, dog: 1.05, crab: 0.65 }[kind] ?? 2.4;
      if (jumpHeight < clearance) {
        crash(kind);
        return;
      }
    }

    if (!obstacle.passed && group.position.z > PLAYER_Z + 1) obstacle.passed = true;
    if (group.position.z > 16) removeObject(obstacles, index);
  }
}

function updatePickups(delta) {
  for (let index = pickups.length - 1; index >= 0; index -= 1) {
    const pickup = pickups[index];
    const { group } = pickup;
    group.position.z += speed * delta;
    group.position.y = pickup.baseHeight + Math.sin(elapsed * 5 + pickup.phase) * 0.11;
    group.rotation.y += delta * 4.5;
    group.rotation.z = Math.sin(elapsed * 2 + pickup.phase) * 0.18;

    if (Math.abs(group.position.z - PLAYER_Z) < 0.85 && Math.abs(group.position.x - hero.position.x) < 0.72 && Math.abs(group.position.y - (jumpHeight + 0.75)) < 0.9) {
      spawnBurst(group.position.clone(), 0xffd54a, 9, 2.8);
      removeObject(pickups, index);
      boneCount += 1;
      ui.bones.textContent = String(boneCount);
      audio.pickup();
      continue;
    }
    if (group.position.z > 16) removeObject(pickups, index);
  }
}

function updateParticles(delta) {
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.life -= delta;
    particle.velocity.y -= 7 * delta;
    particle.group.position.addScaledVector(particle.velocity, delta);
    particle.group.rotation.x += delta * 5;
    particle.group.scale.setScalar(particle.initialScale * Math.max(0.05, Math.min(1, particle.life * 2)));
    if (particle.life <= 0 || particle.group.position.y < -0.2) removeObject(particles, index);
  }
}

function updateCamera(delta) {
  const menuOffset = state === 'menu' && window.innerWidth > 700 ? 0.6 : 0;
  const desiredX = state === 'menu' ? menuOffset : hero.position.x * 0.16;
  camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, 4, delta);
  camera.position.y = THREE.MathUtils.damp(camera.position.y, 5.4 + jumpHeight * 0.09, 5, delta);
  camera.position.z = 11.2;
  if (cameraShake > 0) {
    camera.position.x += (Math.random() - 0.5) * cameraShake;
    camera.position.y += (Math.random() - 0.5) * cameraShake * 0.6;
    cameraShake = Math.max(0, cameraShake - delta * 1.8);
  }
  cameraTarget.set(state === 'menu' ? menuOffset * 0.6 : camera.position.x * 0.25, 1, -11);
  camera.lookAt(cameraTarget);
}

function updateGame(delta) {
  speed = Math.min(MAX_SPEED, START_SPEED + distance * ACCELERATION);
  distance += speed * delta * 0.68;
  spawnRemaining -= speed * delta;
  if (spawnRemaining <= 0) {
    spawnRow(-80);
    spawnRemaining += Math.max(12, 18.5 - distance * 0.0035);
  }

  updatePlayer(delta);
  world.update(delta, speed);
  updateObstacles(delta);
  if (state !== 'playing') return;
  updatePickups(delta);
  updateHeroAnimation(delta);
  updateDogAnimation(corgi, delta, 0.9);
  const companionX = window.innerWidth <= 700 ? hero.position.x + (targetLane === 2 ? -1.05 : 1.05) : 3.42;
  corgi.position.x = THREE.MathUtils.damp(corgi.position.x, companionX, 7, delta);
  corgi.position.z = 1.6 + Math.sin(elapsed * 2.5) * 0.15;

  dustRemaining -= delta;
  if (grounded && dustRemaining <= 0) {
    dustRemaining = 0.14;
    spawnBurst(new THREE.Vector3(hero.position.x + (Math.random() - 0.5) * 0.3, 0.07, PLAYER_Z + 0.3), selectedLevel === 'winter' ? 0xf4fbff : 0xe8c99e, 1, 0.65);
  }

  const currentMilestone = Math.floor(distance / 100);
  if (currentMilestone > milestone) {
    milestone = currentMilestone;
    const cheers = ['100 метров чистых кроссовок!', 'Пёсик впечатлён!', 'Бабульки переходят на бег!', 'Легенда района!', 'Как какашки ни ложись!'];
    showToast(`${milestone * 100} м — ${cheers[(milestone - 1) % cheers.length].replace(/^\d+ метров чистых кроссовок!$/, 'Кроссовки всё ещё чистые!')}`, 2.4);
    audio.milestone();
  }

  const currentStars = getStars(distance);
  if (currentStars > earnedStars) {
    earnedStars = currentStars;
    if (Math.floor(distance) > best) {
      best = Math.floor(distance);
      saveBest();
      refreshLevelChain();
    }
    const messages = ['', '1 ЗВЕЗДА! Следующий район откроется после забега', '2 ЗВЕЗДЫ! Ещё 1100 м до максимума', '3 ЗВЕЗДЫ! Легенда выгула!'];
    showToast(messages[earnedStars], 2.8);
    audio.milestone();
  }

  ui.score.textContent = String(Math.floor(distance));
  ui.speedLines.style.opacity = String(Math.max(0, (speed - 16) / 18));
}

function updateCrash(delta) {
  crashTimer -= delta;
  speed = Math.max(0, speed - delta * 18);
  world.update(delta, speed);
  hero.rotation.x = THREE.MathUtils.damp(hero.rotation.x, 1.25, 6, delta);
  hero.position.y = Math.max(0.15, jumpHeight * 0.6);
  hero.userData.leftArm.rotation.x = -1.7;
  hero.userData.rightArm.rotation.x = -1.7;
  if (crashTimer <= 0) {
    state = 'gameover';
    showScreen(ui.gameover);
  }
}

function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  elapsed += delta;

  if (toastTimer > 0) {
    toastTimer -= delta;
    if (toastTimer <= 0) ui.toast.classList.remove('show');
  }

  if (state === 'playing') {
    updateGame(delta);
  } else if (state === 'menu') {
    speed = 2.2;
    world.update(delta, speed);
    hero.position.x = window.innerWidth > 700 ? 1.45 : 0;
    hero.position.y = 0;
    hero.rotation.y = Math.PI * 0.86;
    hero.rotation.z = 0;
    updateHeroAnimation(delta, true);
    corgi.position.set(hero.position.x + 1.25, 0, 1.8);
    corgi.rotation.y = Math.PI * 0.78;
    updateDogAnimation(corgi, delta, 0.65);
  } else if (state === 'crashed') {
    updateCrash(delta);
  }

  if (state !== 'paused') {
    snowfall.update(delta, speed);
    rainfall.update(delta, speed);
    updateParticles(delta);
  }
  updateCamera(delta);
  renderer.render(scene, camera);
}

function onResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.fov = camera.aspect < 0.7 ? 72 : camera.aspect < 1.05 ? 61 : 52;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(width, height);
  requestAnimationFrame(updateLevelPath);
}

window.addEventListener('resize', onResize);
onResize();

window.addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
  if (event.target instanceof HTMLButtonElement && ['Space', 'Enter'].includes(event.code)) return;
  pressed.add(event.code);
  if (event.repeat) return;

  if (event.code === 'ArrowLeft' || event.code === 'KeyA') moveLane(-1);
  if (event.code === 'ArrowRight' || event.code === 'KeyD') moveLane(1);
  if (event.code === 'ArrowDown' || event.code === 'KeyS') fastFall();
  if (['Space', 'ArrowUp', 'KeyW'].includes(event.code)) {
    if (state === 'menu' || state === 'gameover') startGame();
    else if (state === 'paused') resumeGame();
    else jump();
  }
  if (event.code === 'Enter') {
    if (state === 'menu' || state === 'gameover') startGame();
    else if (state === 'paused') resumeGame();
  }
  if (event.code === 'Escape' || event.code === 'KeyP') {
    if (state === 'playing') pauseGame();
    else if (state === 'paused') resumeGame();
  }
});

window.addEventListener('keyup', event => pressed.delete(event.code));
window.addEventListener('blur', () => pressed.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') pauseGame();
});
window.addEventListener('pagehide', saveCurrentProgress);

ui.game.addEventListener('pointerdown', event => {
  if (state !== 'playing' || event.target.closest('button')) return;
  swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
});

ui.game.addEventListener('pointerup', event => {
  if (!swipeStart || swipeStart.id !== event.pointerId || state !== 'playing') return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else if (dy < 0) jump();
  else fastFall();
});

ui.game.addEventListener('pointercancel', () => { swipeStart = null; });
ui.game.addEventListener('contextmenu', event => event.preventDefault());

$('start-button').addEventListener('click', startGame);
$('restart-button').addEventListener('click', startGame);
$('pause-restart-button').addEventListener('click', startGame);
$('pause-button').addEventListener('click', pauseGame);
$('resume-button').addEventListener('click', resumeGame);
$('pause-menu-button').addEventListener('click', returnToMenu);
$('gameover-menu-button').addEventListener('click', returnToMenu);
document.querySelectorAll('.level-option').forEach(button => {
  button.addEventListener('click', () => {
    if (state !== 'menu') return;
    audio.init();
    audio.click();
    selectLevel(button.dataset.level);
  });
});
$('left-button').addEventListener('pointerdown', event => { event.preventDefault(); moveLane(-1); });
$('right-button').addEventListener('pointerdown', event => { event.preventDefault(); moveLane(1); });
$('jump-button').addEventListener('pointerdown', event => { event.preventDefault(); jump(); });
ui.sound.addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  if (audio.enabled) {
    audio.init();
    audio.click();
  }
  try {
    localStorage.setItem('popadalovo-muted', audio.enabled ? '0' : '1');
  } catch {}
  updateSoundButton();
});

try {
  audio.enabled = localStorage.getItem('popadalovo-muted') !== '1';
} catch {
  audio.enabled = true;
}
selectLevel(selectedLevel);
updateSoundButton();
renderer.setAnimationLoop(animate);
