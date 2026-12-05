import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/**
 * SafeCable 3D — Modular Three.js Architecture
 * Edit SCENE_CONFIG or individual builder functions below to customize boxes, poles, sleeve, or stages.
 */
const SCENE_CONFIG = {
  boxPositionsX: [-8.4, -4.2, 0, 4.2, 8.4],
  boxZ: -0.35,
  polePositionsX: [-6.3, 0, 6.3],
  poleZ: -1.45,
  poleHeight: 4.85,
  alarmHeight: 3.15,
  heroIndex: 2, // Center box (BOX 03 at x = 0)
};

const I18N = {
  ru: {
    backHome: "На главную",
    brandSub: "ИНТЕРАКТИВНЫЙ МАКЕТ",
    btnXray: "Рентген оплётки",
    btnSchema: "2D-схема цепи",
    btnSound: "Звук",
    lblLoop: "ОПЛЁТКА И ЦЕПЬ",
    lblBoard: "МОДУЛЬ НА КАБЕЛЕ",
    lblWifi: "РАДИОКАНАЛ WI-FI",
    lblPole: "СИРЕНА НА СТОЛБЕ",
    step1: "5 боксов и столбы",
    step2: "Монтаж оплётки",
    step3: "Замкнутая цепь",
    step4: "Обрыв цепи",
    step5: "Тревога на столбе",
    btnAutoplay: "Авто-показ",
    btnAutoplayStop: "Пауза",
    btnTriggerAlarm: "Симуляция перерезания",
    btnResetAlarm: "Сброс тревоги",
    cameraHint: "Вращение: ЛКМ • Зум: колесо • Панорама: ПКМ",
    schemaEyebrow: "ЭЛЕКТРИЧЕСКАЯ ЛОГИКА",
    schemaTitle: "Схема работы контура защиты SafeCable",
    stages: [
      {
        counter: "ЭТАП 01 / 05",
        pill: "ПЛОЩАДКА",
        title: "Площадка на 5 зарядных боксов",
        desc: "Пять коммерческих ЭЗС установлены вдоль парковочного островка рядом со столбами освещения. На центральном столбе закреплена автономная уличная сигнализация с солнечной панелью и GSM.",
        loop: "ГОТОВО К МОНТАЖУ",
        board: "Solar 5V + LiPo 3.7V",
        wifi: "ОЖИДАНИЕ",
        pole: "ДЕЖУРНЫЙ РЕЖИМ",
      },
      {
        counter: "ЭТАП 02 / 05",
        pill: "УСТАНОВКА",
        title: "Монтаж защитной оплётки и хомутов",
        desc: "На зарядный кабель без разборки станции надевается износостойкая плётка — она защищает кабель от ветра, влаги и коррозии. Оба края фиксируются оранжевыми болтовыми хомутами.",
        loop: "МОНТАЖ ОПЛЁТКИ...",
        board: "ФИКСАЦИЯ ХОМУТОВ",
        wifi: "КАЛИБРОВКА",
        pole: "ДЕЖУРНЫЙ РЕЖИМ",
      },
      {
        counter: "ЭТАП 03 / 05",
        pill: "ЗАМКНУТА (OK)",
        title: "Замкнутая контрольная цепь внутри оплётки",
        desc: "Внутри плётки проложены тонкие сигнальные жилы, образующие замкнутую петлю (Closed Loop). Плата с WiFi-модулем и реле питается от мини-панели 5V и аккумулятора 3.7V LiPo.",
        loop: "ЗАМКНУТА (OK)",
        board: "РЕЛЕ ЗАМКНУТО • OK",
        wifi: "ПОДКЛЮЧЕНО (STANDBY)",
        pole: "ОХРАНА АКТИВНА",
      },
      {
        counter: "ЭТАП 04 / 05",
        pill: "РАЗРЫВ ЦЕПИ",
        title: "Обрыв контрольной нити при попытке кражи",
        desc: "При попытке разрезать оплётку тонкие провода внутри размыкаются ещё до повреждения силовой меди (Open Loop). Реле срабатывает мгновенно и отправляет тревожный WiFi-пакет.",
        loop: "РАЗРЫВ ЦЕПИ (OPEN)!",
        board: "РЕЛЕ РАЗОМКНУТО",
        wifi: "ПЕРЕДАЧА ТРЕВОГИ >>>",
        pole: "ПРИЁМ СИГНАЛА...",
      },
      {
        counter: "ЭТАП 05 / 05",
        pill: "ТРЕВОГА 110 ДБ",
        title: "Срабатывание сигнализации на столбе освещения",
        desc: "Автономный блок на столбе получает WiFi-сигнал и запускает мощный красный маяк, звуковую сирену, оповещение по GSM и синхронную индикацию на всех 5 боксах площадки.",
        loop: "ТРЕВОГА: РАЗРЫВ ЦЕПИ",
        board: "АВАРИЙНЫЙ СИГНАЛ",
        wifi: "СИГНАЛ ДОСТАВЛЕН",
        pole: "СВЕТ + СИРЕНА + GSM!",
      },
    ],
  },
  fr: {
    backHome: "Accueil",
    brandSub: "MAQUETTE 3D INTERACTIVE",
    btnXray: "Rayon X gaine",
    btnSchema: "Schéma 2D",
    btnSound: "Son",
    lblLoop: "GAINE & BOUCLE",
    lblBoard: "MODULE CÂBLE",
    lblWifi: "LIAISON WI-FI",
    lblPole: "ALARME MÂT",
    step1: "5 bornes & mâts",
    step2: "Pose de la gaine",
    step3: "Boucle fermée",
    step4: "Rupture boucle",
    step5: "Alarme sur mât",
    btnAutoplay: "Lecture auto",
    btnAutoplayStop: "Pause",
    btnTriggerAlarm: "Simuler coupure",
    btnResetAlarm: "Réinitialiser",
    cameraHint: "Rotation : clic G • Zoom : molette • Panoramique : clic D",
    schemaEyebrow: "LOGIQUE ÉLECTRONIQUE",
    schemaTitle: "Schéma du circuit de détection SafeCable",
    stages: [
      {
        counter: "ÉTAPE 01 / 05",
        pill: "SITE",
        title: "Station à 5 bornes de recharge & mâts",
        desc: "Cinq bornes rapides installées le long de l'îlot à côté des mâts d'éclairage. Le mât central porte une alarme extérieure autonome solaire avec GSM.",
        loop: "PRÊT POUR LA POSE",
        board: "Solaire 5V + LiPo 3.7V",
        wifi: "VEILLE",
        pole: "MODE VEILLE",
      },
      {
        counter: "ÉTAPE 02 / 05",
        pill: "INSTALLATION",
        title: "Pose de la gaine tressée et des colliers",
        desc: "Une gaine tressée protège le câble contre le vent, l'humidité et la corrosion sans démonter la borne. Deux colliers orange boulonnés la verrouillent aux extrémités.",
        loop: "INSTALLATION...",
        board: "VERROUILLAGE COLLIERS",
        wifi: "CALIBRAGE",
        pole: "MODE VEILLE",
      },
      {
        counter: "ÉTAPE 03 / 05",
        pill: "BOUCLE FERMÉE",
        title: "Circuit fermé à l'intérieur de la gaine",
        desc: "Des micro-fils intégrés dans la tresse forment une boucle fermée (Closed Loop). La carte WiFi + relais est alimentée par le panneau solaire 5V et la batterie LiPo 3.7V.",
        loop: "FERMÉE (OK)",
        board: "RELAIS ACTIF • OK",
        wifi: "CONNECTÉ (STANDBY)",
        pole: "PROTECTION ACTIVE",
      },
      {
        counter: "ÉTAPE 04 / 05",
        pill: "BOUCLE OUVERTE",
        title: "Ouverture du circuit dès l'attaque de la gaine",
        desc: "Dès qu'un outil entame la gaine, les micro-fils se rompent avant d'atteindre le cuivre (Open Loop). Le relais bascule et envoie immédiatement une alerte WiFi.",
        loop: "COUPURE DÉTECTÉE !",
        board: "RELAIS OUVERT",
        wifi: "ENVOI ALERTE >>>",
        pole: "RÉCEPTION SIGNAL...",
      },
      {
        counter: "ÉTAPE 05 / 05",
        pill: "ALERTE 110 DB",
        title: "Déclenchement de l'alarme sur le mât d'éclairage",
        desc: "Le boîtier autonome du mât active son gyrophare rouge, la sirène acoustique, l'alerte GSM et synchronise les voyants des 5 bornes du parking.",
        loop: "ALERTE : CIRCUIT OUVERT",
        board: "ÉTAT D'ALERTE",
        wifi: "ALERTE REÇUE",
        pole: "GYRO + SIRÈNE + GSM !",
      },
    ],
  },
  en: {
    backHome: "Back home",
    brandSub: "INTERACTIVE 3D VIEW",
    btnXray: "Sleeve X-Ray",
    btnSchema: "2D Schematic",
    btnSound: "Sound",
    lblLoop: "SLEEVE & LOOP",
    lblBoard: "CABLE MODULE",
    lblWifi: "WI-FI LINK",
    lblPole: "POLE ALARM",
    step1: "5 chargers & poles",
    step2: "Sleeve install",
    step3: "Closed loop",
    step4: "Loop cut",
    step5: "Pole alarm",
    btnAutoplay: "Auto-play",
    btnAutoplayStop: "Pause",
    btnTriggerAlarm: "Simulate cut",
    btnResetAlarm: "Reset alert",
    cameraHint: "Orbit: Left drag • Zoom: Scroll • Pan: Right drag",
    schemaEyebrow: "ELECTRONIC LOGIC",
    schemaTitle: "SafeCable Detection Circuit Diagram",
    stages: [
      {
        counter: "STAGE 01 / 05",
        pill: "SITE VIEW",
        title: "5-Bay EV Charging Plaza & Lighting Poles",
        desc: "Five commercial EV charging stations lined up next to street lighting poles. The central pole hosts the autonomous solar-powered outdoor alarm with GSM.",
        loop: "READY TO INSTALL",
        board: "Solar 5V + LiPo 3.7V",
        wifi: "STANDBY",
        pole: "ARMED STANDBY",
      },
      {
        counter: "STAGE 02 / 05",
        pill: "INSTALL",
        title: "Installing the Braided Sleeve & Orange Collars",
        desc: "A weatherproof braided sleeve wraps around the cable to shield against wind and corrosion without disassembling the charger, secured by two bolted orange collars.",
        loop: "INSTALLING SLEEVE...",
        board: "CLAMPING COLLARS",
        wifi: "CALIBRATING",
        pole: "ARMED STANDBY",
      },
      {
        counter: "STAGE 03 / 05",
        pill: "CLOSED LOOP",
        title: "Continuous Micro-Wire Loop Inside the Braid",
        desc: "Fine sense wires woven inside the sleeve form a Closed Loop. The mini 5V solar panel and 3.7V LiPo battery power the PCB, relay, and WiFi module.",
        loop: "CLOSED (OK)",
        board: "RELAY CLOSED • OK",
        wifi: "LINKED (STANDBY)",
        pole: "GUARD ACTIVE",
      },
      {
        counter: "STAGE 04 / 05",
        pill: "OPEN LOOP",
        title: "Sense Wire Break Detected Before Copper Cut",
        desc: "Cutting into the protective braid immediately breaks the internal sense loop (Open Loop). The relay trips and beams a wireless WiFi alert toward the lighting pole.",
        loop: "OPEN LOOP DETECTED!",
        board: "RELAY TRIPPED",
        wifi: "TRANSMITTING ALERT >>>",
        pole: "RECEIVING SIGNAL...",
      },
      {
        counter: "STAGE 05 / 05",
        pill: "ALARM ACTIVE",
        title: "Pole-Mounted Autonomous Alarm Activated",
        desc: "The autonomous unit on the lighting pole fires its high-intensity red strobe, acoustic siren, GSM notification, and alerts all 5 charging bays on site.",
        loop: "ALERT: OPEN LOOP",
        board: "ALARM STATE",
        wifi: "ALERT DELIVERED",
        pole: "STROBE + SIREN + GSM!",
      },
    ],
  },
  bg: {
    backHome: "Начало",
    brandSub: "ИНТЕРАКТИВЕН 3D МАКЕТ",
    btnXray: "Рентген оплетка",
    btnSchema: "2D схема",
    btnSound: "Звук",
    lblLoop: "ОПЛЕТКА И ВЕРИГА",
    lblBoard: "МОДУЛ КАБЕЛ",
    lblWifi: "WI-FI ВРЪЗКА",
    lblPole: "СИРЕНА НА СТЪЛБ",
    step1: "5 станции и стълбове",
    step2: "Монтаж оплетка",
    step3: "Затворена верига",
    step4: "Прекъсване",
    step5: "Тревога на стълб",
    btnAutoplay: "Авто-преглед",
    btnAutoplayStop: "Пауза",
    btnTriggerAlarm: "Симулирай срязване",
    btnResetAlarm: "Нулирай",
    cameraHint: "Завъртане: ляв бутон • Зум: скрол • Панорама: десен бутон",
    schemaEyebrow: "ЕЛЕКТРОННА ЛОГИКА",
    schemaTitle: "Схема на защитния контур SafeCable",
    stages: [
      {
        counter: "ЕТАП 01 / 05",
        pill: "ПЛОЩАДКА",
        title: "Площадка с 5 зарядни станции и осветление",
        desc: "Пет зарядни станции до стълбове за улично осветление. На централния стълб е монтирана автономна соларна сирена с GSM.",
        loop: "ГОТОВО ЗА МОНТАЖ",
        board: "Solar 5V + LiPo 3.7V",
        wifi: "В ГОТОВНОСТ",
        pole: "ДЕЖУРЕН РЕЖИМ",
      },
      {
        counter: "ЕТАП 02 / 05",
        pill: "МОНТАЖ",
        title: "Монтаж на защитната оплетка и скобите",
        desc: "Върху кабела се поставя защитна оплетка срещу вятър и корозия без разглобяване на станцията и се фиксира с оранжеви скоби.",
        loop: "МОНТАЖ...",
        board: "ЗАТЯГАНЕ НА СКОБИ",
        wifi: "КАЛИБРИРАНЕ",
        pole: "ДЕЖУРЕН РЕЖИМ",
      },
      {
        counter: "ЕТАП 03 / 05",
        pill: "ЗАТВОРЕНА (OK)",
        title: "Затворена контролна верига в оплетката",
        desc: "Тънки проводници в оплетката образуват затворена верига (Closed Loop). Платката с WiFi и реле се захранва от 5V соларен панел и 3.7V LiPo батерия.",
        loop: "ЗАТВОРЕНА (OK)",
        board: "РЕЛЕ ЗАТВОРЕНО • OK",
        wifi: "СВЪРЗАНО (STANDBY)",
        pole: "ОХРАНА АКТИВНА",
      },
      {
        counter: "ЕТАП 04 / 05",
        pill: "ПРЕКЪСВАНЕ",
        title: "Откриване на разкъсване преди срязване на медта",
        desc: "При опит за рязане на оплетката контролните проводници се прекъсват незабавно (Open Loop) и платката изпраща WiFi тревога към стълба.",
        loop: "ПРЕКЪСНАТА ВЕРИГА!",
        board: "РЕЛЕ ОТВОРЕНО",
        wifi: "ИЗПРАЩАНЕ ТРЕВОГА >>>",
        pole: "ПРИЕМАНЕ СИГНАЛ...",
      },
      {
        counter: "ЕТАП 05 / 05",
        pill: "АЛАРМА 110 DB",
        title: "Активиране на алармата на осветителния стълб",
        desc: "Автономният модул на стълба включва червен светлинен маяк, сирена, GSM известяване и сигнализация на всички 5 зарядни станции.",
        loop: "АЛАРМА: ОТВОРЕНА ВЕРИГА",
        board: "АЛАРМЕН РЕЖИМ",
        wifi: "СИГНАЛ ПРИЕТ",
        pole: "СВЕТЛИНА + СИРЕНА + GSM!",
      },
    ],
  },
};

/* ---------- Procedural Textures ---------- */
function createBraidTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#161a22";
  ctx.fillRect(0, 0, 256, 256);

  ctx.lineWidth = 7;
  for (let i = -256; i < 512; i += 18) {
    ctx.strokeStyle = "#2d3544";
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();

    ctx.strokeStyle = "#0e1218";
    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  ctx.lineWidth = 2;
  for (let i = -256; i < 512; i += 18) {
    ctx.strokeStyle = "rgba(180, 195, 220, 0.14)";
    ctx.beginPath();
    ctx.moveTo(i + 2, 0);
    ctx.lineTo(i + 258, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 3);
  return tex;
}

function createSolarTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f294d";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#5cc8ff";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 128; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  for (let y = 0; y <= 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBayLabelTexture(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 256, 128);
  ctx.strokeStyle = "rgba(0, 229, 153, 0.5)";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = "#00e599";
  ctx.font = "700 44px JetBrains Mono, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Helper: Build Helix Curve around a Base Curve ---------- */
function createHelixCurveAround(baseCurve, radiusOffset, turns, phaseOffset, startT = 0.05, endT = 0.95) {
  const pts = [];
  const steps = 110;
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = startT + (endT - startT) * u;
    const pos = baseCurve.getPointAt(t);
    const tangent = baseCurve.getTangentAt(t).normalize();

    let normal = new THREE.Vector3().crossVectors(tangent, up);
    if (normal.lengthSq() < 0.001) {
      normal = new THREE.Vector3(1, 0, 0);
    } else {
      normal.normalize();
    }
    const binormal = new THREE.Vector3().crossVectors(tangent, normal).normalize();

    const angle = u * Math.PI * 2 * turns + phaseOffset;
    const offset = new THREE.Vector3()
      .addScaledVector(normal, Math.cos(angle) * radiusOffset)
      .addScaledVector(binormal, Math.sin(angle) * radiusOffset);

    pts.push(pos.clone().add(offset));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/* ---------- Optional Web Audio Siren & Relay Synth ---------- */
class AudioSynth {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.sirenInterval = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    if (!this.enabled) {
      this.stopSiren();
    }
    return this.enabled;
  }

  playRelayClick() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  startSiren() {
    if (!this.enabled || !this.ctx || this.sirenInterval) return;
    const pulse = () => {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.linearRampToValueAtTime(1120, now + 0.25);
      osc.frequency.linearRampToValueAtTime(680, now + 0.5);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.05);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.52);
    };
    pulse();
    this.sirenInterval = window.setInterval(pulse, 580);
  }

  stopSiren() {
    if (this.sirenInterval) {
      clearInterval(this.sirenInterval);
      this.sirenInterval = null;
    }
  }
}

/* ---------- Main 3D Application ---------- */
function initScene() {
  const canvas = document.getElementById("scene-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090d);
  scene.fog = new THREE.FogExp2(0x07090d, 0.022);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(10.5, 6.2, 13.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 1.6;
  controls.maxDistance = 32;
  controls.target.set(0, 1.4, 0);

  // Interrupt camera glide if user grabs the scene manually
  let cameraTransition = null;
  controls.addEventListener("start", () => {
    cameraTransition = null;
  });

  // Lighting
  scene.add(new THREE.HemisphereLight(0x9fb8db, 0x10141c, 0.8));

  const dirLight = new THREE.DirectionalLight(0xeef6ff, 1.5);
  dirLight.position.set(10, 18, 12);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 48;
  const d = 16;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  scene.add(dirLight);

  const rimLight = new THREE.DirectionalLight(0x00e599, 0.45);
  rimLight.position.set(-12, 8, -10);
  scene.add(rimLight);

  // Shared Textures & Materials
  const braidTex = createBraidTexture();
  const solarTex = createSolarTexture();

  const matSilver = new THREE.MeshStandardMaterial({ color: 0xc8d2de, roughness: 0.35, metalness: 0.45 });
  const matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x1b2330, roughness: 0.5, metalness: 0.7 });
  const matGreenBrand = new THREE.MeshStandardMaterial({ color: 0x1fa349, roughness: 0.4, metalness: 0.2 });
  const matOrange = new THREE.MeshStandardMaterial({ color: 0xea6a1f, roughness: 0.38, metalness: 0.2 });
  const matSolar = new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.2, metalness: 0.5 });
  const matCableCore = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.75, metalness: 0.1 });

  // Environment: Asphalt Plaza + Concrete Island + Parking Bays
  const asphalt = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 54),
    new THREE.MeshStandardMaterial({ color: 0x0d1118, roughness: 0.92, metalness: 0.05 })
  );
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.receiveShadow = true;
  scene.add(asphalt);

  const grid = new THREE.GridHelper(60, 48, 0x1e2b3c, 0x111822);
  grid.position.y = 0.005;
  scene.add(grid);

  const island = new THREE.Mesh(
    new THREE.BoxGeometry(22.4, 0.14, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x242d3b, roughness: 0.85 })
  );
  island.position.set(0, 0.07, -0.7);
  island.receiveShadow = true;
  island.castShadow = true;
  scene.add(island);

  // Parking bay markings for 5 boxes
  SCENE_CONFIG.boxPositionsX.forEach((bx, idx) => {
    const bayOutline = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 4.6),
      new THREE.MeshBasicMaterial({ color: 0x162231, transparent: true, opacity: 0.45 })
    );
    bayOutline.rotation.x = -Math.PI / 2;
    bayOutline.position.set(bx, 0.01, 3.6);
    scene.add(bayOutline);

    const baySign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.65),
      new THREE.MeshBasicMaterial({ map: createBayLabelTexture(`0${idx + 1}`), transparent: true })
    );
    baySign.rotation.x = -Math.PI / 2;
    baySign.position.set(bx, 0.015, 5.25);
    scene.add(baySign);
  });

  /* ---------- Build 5 Commercial EV Charging Boxes (matching Image 3) ---------- */
  const boxes = [];
  let heroAssembly = null;

  SCENE_CONFIG.boxPositionsX.forEach((bx, idx) => {
    const isHero = idx === SCENE_CONFIG.heroIndex;
    const boxGroup = new THREE.Group();
    boxGroup.position.set(bx, 0.14, SCENE_CONFIG.boxZ);

    // Base plinth (green)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.62), matGreenBrand);
    plinth.position.y = 0.07;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    boxGroup.add(plinth);

    // Main silver cabinet
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.72, 0.56), matSilver);
    cabinet.position.y = 0.14 + 0.86;
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    boxGroup.add(cabinet);

    // Top green cap
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.62), matGreenBrand);
    topCap.position.y = 1.93;
    topCap.castShadow = true;
    boxGroup.add(topCap);

    // Blue LCD Display
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.24),
      new THREE.MeshStandardMaterial({
        color: 0x1d6fe8,
        emissive: 0x1655b8,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      })
    );
    screen.position.set(0, 1.48, 0.282);
    boxGroup.add(screen);

    // Status LEDs (Green / Yellow / Red)
    const boxStatusLightMat = new THREE.MeshStandardMaterial({
      color: 0x00e599,
      emissive: 0x00e599,
      emissiveIntensity: 1.2,
    });
    const ledPositions = [-0.12, 0, 0.12];
    const ledColors = [0x00e599, 0xfacc15, 0xef4444];
    const ledMeshes = [];

    ledPositions.forEach((lx, li) => {
      const m =
        li === 2
          ? new THREE.MeshStandardMaterial({ color: 0x451215, emissive: 0x000000 })
          : li === 0
            ? boxStatusLightMat
            : new THREE.MeshStandardMaterial({ color: ledColors[li], emissive: 0x443300, emissiveIntensity: 0.4 });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), m);
      led.position.set(lx, 1.72, 0.285);
      boxGroup.add(led);
      ledMeshes.push(led);
    });

    // Side louver vents
    for (let v = 0; v < 7; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.34), matDarkMetal);
      vent.position.set(-0.435, 1.2 + v * 0.07, 0);
      boxGroup.add(vent);
    }

    // Front Holster Dock
    const holster = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.08), matDarkMetal);
    holster.position.set(0.14, 1.12, 0.31);
    boxGroup.add(holster);

    // Charging Cable Curve (Hero box has wider forward arc for crystal-clear inspection)
    const cableCurve = isHero
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.34, 0.72, 0.26),
          new THREE.Vector3(-0.38, 0.36, 0.62),
          new THREE.Vector3(-0.04, 0.18, 0.96),
          new THREE.Vector3(0.28, 0.46, 0.88),
          new THREE.Vector3(0.22, 0.92, 0.52),
          new THREE.Vector3(0.14, 1.12, 0.36),
        ])
      : new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.34, 0.65, 0.25),
          new THREE.Vector3(-0.32, 0.28, 0.56),
          new THREE.Vector3(0.12, 0.34, 0.62),
          new THREE.Vector3(0.14, 1.08, 0.36),
        ]);

    // Inner black power cable
    const innerCable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 72, 0.024, 12, false), matCableCore);
    innerCable.castShadow = true;
    boxGroup.add(innerCable);

    // White & black Type-2/CCS plug handle docked in holster
    const plugGroup = new THREE.Group();
    plugGroup.position.set(0.14, 1.12, 0.36);
    const plugHandle = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.18, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
    );
    plugHandle.rotation.x = -0.35;
    plugGroup.add(plugHandle);
    const plugTip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 14), matDarkMetal);
    plugTip.rotation.x = Math.PI / 2;
    plugTip.position.z = -0.06;
    plugGroup.add(plugTip);
    boxGroup.add(plugGroup);

    if (!isHero) {
      // Equip non-hero boxes with simple matching orange collars + braid look
      const simpleBraid = new THREE.Mesh(
        new THREE.TubeGeometry(cableCurve, 44, 0.034, 12, false),
        new THREE.MeshStandardMaterial({ map: braidTex, roughness: 0.72 })
      );
      boxGroup.add(simpleBraid);
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 16), matOrange);
      c1.position.copy(cableCurve.getPointAt(0.08));
      boxGroup.add(c1);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 16), matOrange);
      c2.position.copy(cableCurve.getPointAt(0.92));
      boxGroup.add(c2);
    } else {
      heroAssembly = buildHeroSafeCableAssembly(boxGroup, cableCurve, braidTex, matOrange, matSolar, matDarkMetal);
    }

    scene.add(boxGroup);
    boxes.push({ boxGroup, ledMeshes, boxStatusLightMat });
  });

  /* ---------- Build Detailed SafeCable Assembly on Hero Box (BOX 03) ---------- */
  function buildHeroSafeCableAssembly(parent, cableCurve, braidTexture, orangeMat, solarMat, darkMat) {
    const group = new THREE.Group();
    parent.add(group);

    // 1. Braided Protective Sleeve (supports X-Ray fade + Stage 2 install wipe)
    const braidMat = new THREE.MeshStandardMaterial({
      map: braidTexture,
      roughness: 0.65,
      metalness: 0.25,
      transparent: true,
      opacity: 1,
      depthWrite: true,
    });
    const braidGeom = new THREE.TubeGeometry(cableCurve, 96, 0.036, 16, false);
    const braidMesh = new THREE.Mesh(braidGeom, braidMat);
    braidMesh.castShadow = true;
    group.add(braidMesh);

    // 2. Internal Sense Micro-Wires (2 intertwined helices: left half + right half around cut point t=0.48)
    const wireMatStandby = new THREE.MeshStandardMaterial({
      color: 0x00e599,
      emissive: 0x00e599,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });
    const wireMatBroken = new THREE.MeshStandardMaterial({
      color: 0xff3b3f,
      emissive: 0xff3b3f,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });

    const wireA = new THREE.Mesh(
      new THREE.TubeGeometry(createHelixCurveAround(cableCurve, 0.029, 7, 0, 0.06, 0.475), 64, 0.0042, 8, false),
      wireMatStandby
    );
    const wireB = new THREE.Mesh(
      new THREE.TubeGeometry(createHelixCurveAround(cableCurve, 0.029, 7, Math.PI, 0.06, 0.475), 64, 0.0042, 8, false),
      wireMatStandby
    );
    const wireA2 = new THREE.Mesh(
      new THREE.TubeGeometry(createHelixCurveAround(cableCurve, 0.029, 7, 0, 0.485, 0.94), 64, 0.0042, 8, false),
      wireMatStandby.clone()
    );
    const wireB2 = new THREE.Mesh(
      new THREE.TubeGeometry(createHelixCurveAround(cableCurve, 0.029, 7, Math.PI, 0.485, 0.94), 64, 0.0042, 8, false),
      wireMatStandby.clone()
    );
    group.add(wireA, wireB, wireA2, wireB2);

    // Traveling glowing continuity pulse spheres along the closed loop
    const loopPulses = [];
    const pulseGeom = new THREE.SphereGeometry(0.011, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0x67ffcb });
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Mesh(pulseGeom, pulseMat);
      group.add(p);
      loopPulses.push({ mesh: p, phase: i / 6 });
    }

    // Cut Spark & Open-Loop Marker at t = 0.48
    const cutPoint = cableCurve.getPointAt(0.48);
    const cutRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.058, 0.006, 12, 24),
      new THREE.MeshBasicMaterial({ color: 0xff3b3f, transparent: true, opacity: 0 })
    );
    cutRing.position.copy(cutPoint);
    group.add(cutRing);

    const sparkMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.045, 0),
      new THREE.MeshBasicMaterial({ color: 0xffb74d, transparent: true, opacity: 0 })
    );
    sparkMesh.position.copy(cutPoint);
    group.add(sparkMesh);

    // 3. Orange Station-End Electronic Module (Mini Solar 5V + PCB + WiFi + Relay + 3.7V LiPo)
    const modulePos = cableCurve.getPointAt(0.06);
    const moduleTan = cableCurve.getTangentAt(0.06).normalize();
    const moduleAnchor = new THREE.Group();
    moduleAnchor.position.copy(modulePos);
    moduleAnchor.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), moduleTan);
    group.add(moduleAnchor);

    // Clamp halves (separate slightly during Stage 2 install animation)
    const stationCollarTop = new THREE.Group();
    const stationCollarBot = new THREE.Group();
    moduleAnchor.add(stationCollarTop, stationCollarBot);

    const shellMat = orangeMat.clone();
    shellMat.transparent = true;

    const topClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.17, 18, 1, false, -Math.PI / 2, Math.PI), shellMat);
    const botClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.17, 18, 1, false, Math.PI / 2, Math.PI), shellMat);
    stationCollarTop.add(topClamp);
    stationCollarBot.add(botClamp);

    // Side bolt flanges
    const flangeL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.02), shellMat);
    flangeL.position.set(-0.064, 0, 0);
    const flangeR = flangeL.clone();
    flangeR.position.x = 0.064;
    stationCollarTop.add(flangeL, flangeR);

    // Electronic Box housing on top of collar + Mini Solar Panel 5V/3.6V
    const elecBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.075), shellMat);
    elecBox.position.set(0, 0, 0.075);
    stationCollarTop.add(elecBox);

    const miniSolar = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.11), solarMat);
    miniSolar.position.set(0, 0, 0.114);
    stationCollarTop.add(miniSolar);

    const moduleLedMat = new THREE.MeshStandardMaterial({
      color: 0x00e599,
      emissive: 0x00e599,
      emissiveIntensity: 1.8,
    });
    const moduleLed = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), moduleLedMat);
    moduleLed.position.set(0.058, 0.03, 0.08);
    stationCollarTop.add(moduleLed);

    // Internal Cutaway PCB (Electronic Board: green PCB, WiFi Module, Blue Relay, Yellow 3.7V LiPo)
    const pcbGroup = new THREE.Group();
    pcbGroup.position.set(0, 0, 0.068);
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.082, 0.115, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x127841, roughness: 0.4 })
    );
    const wifiChip = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.032, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
    );
    wifiChip.position.set(-0.02, 0.028, 0.012);
    const relayBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.034, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 })
    );
    relayBlock.position.set(0.02, 0.022, 0.014);
    const lipoBat = new THREE.Mesh(
      new THREE.BoxGeometry(0.052, 0.034, 0.016),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.2 })
    );
    lipoBat.position.set(0, -0.028, 0.012);
    pcbGroup.add(pcb, wifiChip, relayBlock, lipoBat);
    moduleAnchor.add(pcbGroup);

    // 4. Orange Plug-End Clamp Collar
    const plugPos = cableCurve.getPointAt(0.91);
    const plugTan = cableCurve.getTangentAt(0.91).normalize();
    const plugCollarAnchor = new THREE.Group();
    plugCollarAnchor.position.copy(plugPos);
    plugCollarAnchor.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), plugTan);
    group.add(plugCollarAnchor);

    const plugClampTop = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.13, 16, 1, false, -Math.PI / 2, Math.PI), orangeMat);
    const plugClampBot = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.13, 16, 1, false, Math.PI / 2, Math.PI), orangeMat);
    plugCollarAnchor.add(plugClampTop, plugClampBot);

    return {
      braidMesh,
      braidMat,
      shellMat,
      wireA,
      wireB,
      wireA2,
      wireB2,
      wireMatStandby,
      wireMatBroken,
      loopPulses,
      cutRing,
      sparkMesh,
      stationCollarTop,
      stationCollarBot,
      plugClampTop,
      plugClampBot,
      moduleLedMat,
      pcbGroup,
      moduleWorldOrigin: new THREE.Vector3(
        modulePos.x,
        modulePos.y + 0.14,
        SCENE_CONFIG.boxZ + modulePos.z
      ),
    };
  }

  /* ---------- Build Street Lighting Poles + Pole-Mounted Autonomous Alarm (Image 1) ---------- */
  const poleAlarms = [];
  const poleFloodLights = [];

  SCENE_CONFIG.polePositionsX.forEach((px, idx) => {
    const isCenterPole = idx === 1;
    const poleGroup = new THREE.Group();
    poleGroup.position.set(px, 0.14, SCENE_CONFIG.poleZ);

    // Base flange + tall pole
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 16), matDarkMetal);
    base.position.y = 0.11;
    poleGroup.add(base);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.1, SCENE_CONFIG.poleHeight, 16),
      matDarkMetal
    );
    shaft.position.y = SCENE_CONFIG.poleHeight / 2;
    shaft.castShadow = true;
    poleGroup.add(shaft);

    // Cantilevered Street Light Arm + Luminaire Head
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.35), matDarkMetal);
    arm.position.set(0, SCENE_CONFIG.poleHeight - 0.12, 0.65);
    poleGroup.add(arm);

    const lampHousing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.56), matDarkMetal);
    lampHousing.position.set(0, SCENE_CONFIG.poleHeight - 0.14, 1.32);
    poleGroup.add(lampHousing);

    const lampLensMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: 0x93c5fd,
      emissiveIntensity: 1.4,
    });
    const lampLens = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.44), lampLensMat);
    lampLens.rotation.x = Math.PI / 2;
    lampLens.position.set(0, SCENE_CONFIG.poleHeight - 0.19, 1.32);
    poleGroup.add(lampLens);

    const spot = new THREE.SpotLight(0xcbe6ff, 18, 18, Math.PI / 3.4, 0.55, 1.4);
    spot.position.set(0, SCENE_CONFIG.poleHeight - 0.22, 1.32);
    spot.target.position.set(0, 0, 2.2);
    poleGroup.add(spot);
    poleGroup.add(spot.target);
    poleFloodLights.push({ spot, lampLensMat });

    // Pole-mounted Autonomous Outdoor Alarm (prominent on center pole, companion beacons on outer poles)
    const alarmBox = new THREE.Group();
    const scale = isCenterPole ? 1.15 : 0.88;
    alarmBox.scale.setScalar(scale);
    alarmBox.position.set(0, SCENE_CONFIG.alarmHeight, 0.17);

    // Mounting bracket around pole
    const bracket = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 10, 20), matDarkMetal);
    bracket.rotation.x = Math.PI / 2;
    bracket.position.set(0, 0, -0.14);
    alarmBox.add(bracket);

    // Weatherproof light-grey housing (Image 1)
    const enclosure = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.5, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xd4dde8, roughness: 0.4, metalness: 0.15 })
    );
    enclosure.castShadow = true;
    alarmBox.add(enclosure);

    // Angled Top Solar Panel
    const poleSolar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.26), matDarkMetal);
    poleSolar.position.set(-0.02, 0.3, 0.02);
    poleSolar.rotation.x = 0.35;
    alarmBox.add(poleSolar);
    const poleSolarFace = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), matSolar);
    poleSolarFace.position.set(-0.02, 0.315, 0.02);
    poleSolarFace.rotation.x = -Math.PI / 2 + 0.35;
    alarmBox.add(poleSolarFace);

    // GSM Antenna
    const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.38, 10), matDarkMetal);
    antStem.position.set(0.16, 0.42, -0.02);
    alarmBox.add(antStem);
    const antTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.5 })
    );
    antTip.position.set(0.16, 0.61, -0.02);
    alarmBox.add(antTip);

    // Front Red Strobe Beacon
    const strobeMat = new THREE.MeshStandardMaterial({
      color: 0x6b1416,
      emissive: 0x200000,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    });
    const strobeDome = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.075, 0.09, 18), strobeMat);
    strobeDome.rotation.x = Math.PI / 2;
    strobeDome.position.set(0, 0.1, 0.125);
    alarmBox.add(strobeDome);

    const strobeLight = new THREE.PointLight(0xff2e33, 0, 12, 1.6);
    strobeLight.position.set(0, 0.1, 0.3);
    alarmBox.add(strobeLight);

    // Acoustic Siren Horn
    const sirenOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.06, 20), matDarkMetal);
    sirenOuter.rotation.x = Math.PI / 2;
    sirenOuter.position.set(0, -0.11, 0.115);
    alarmBox.add(sirenOuter);
    const sirenCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.065, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 })
    );
    sirenCone.rotation.x = Math.PI / 2;
    sirenCone.position.set(0, -0.11, 0.13);
    alarmBox.add(sirenCone);

    poleGroup.add(alarmBox);
    scene.add(poleGroup);

    poleAlarms.push({
      isCenterPole,
      strobeMat,
      strobeLight,
      antTip,
      worldPos: new THREE.Vector3(px, 0.14 + SCENE_CONFIG.alarmHeight, SCENE_CONFIG.poleZ + 0.28),
      gsmPos: new THREE.Vector3(px + 0.16 * scale, 0.14 + SCENE_CONFIG.alarmHeight + 0.61 * scale, SCENE_CONFIG.poleZ + 0.15),
    });
  });

  /* ---------- 3D Signal Waves (WiFi Fly-To-Pole, Siren Shockwaves, GSM Upward Rings) ---------- */
  const wifiWaves = [];
  const wifiWaveMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
  });
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.19, 24), wifiWaveMat.clone());
    scene.add(ring);
    wifiWaves.push({ mesh: ring, phase: i / 5 });
  }

  const sirenWaves = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.28, 32),
      new THREE.MeshBasicMaterial({ color: 0xff3b3f, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    scene.add(ring);
    sirenWaves.push({ mesh: ring, phase: i / 4 });
  }

  const gsmWaves = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 0.14, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);
    gsmWaves.push({ mesh: ring, phase: i / 3 });
  }

  /* ---------- Stage & UI Controller ---------- */
  const CAMERA_PRESETS = [
    { pos: [11.2, 6.0, 13.5], target: [0, 1.5, 0.2] }, // 01: Wide 5-box plaza + poles
    { pos: [2.1, 1.55, 2.7], target: [0.05, 0.72, 0.55] }, // 02: Installing sleeve + collars
    { pos: [1.45, 1.25, 2.15], target: [-0.08, 0.62, 0.62] }, // 03: X-Ray Closed Loop + Solar board
    { pos: [1.55, 1.15, 2.25], target: [0.02, 0.6, 0.62] }, // 04: Open loop cut + WiFi trigger
    { pos: [4.2, 3.3, 6.2], target: [0, 2.35, -0.7] }, // 05: Pole-mounted alarm + whole site
  ];

  let currentLang = new URLSearchParams(window.location.search).get("lang");
  if (!I18N[currentLang]) currentLang = "ru";

  let currentStage = 0;
  let manualXray = false;
  let autoplayTimer = null;
  const audio = new AudioSynth();

  // Animated state scalars
  let stageClock = 0;
  let installProgress = 1;
  let xrayBlend = 0;

  // DOM References
  const stepBtns = document.querySelectorAll(".step-btn");
  const langBtns = document.querySelectorAll(".lang-btn");
  const btnXray = document.getElementById("btn-xray");
  const btnSound = document.getElementById("btn-sound");
  const btnSchema = document.getElementById("btn-schema");
  const btnCloseSchema = document.getElementById("btn-close-schema");
  const schemaModal = document.getElementById("schema-modal");
  const schemaState1 = document.getElementById("schema-state-1");
  const schemaState2 = document.getElementById("schema-state-2");
  const btnAutoplay = document.getElementById("btn-autoplay");
  const autoplayIcon = document.getElementById("autoplay-icon");
  const autoplayLabel = document.getElementById("autoplay-label");
  const btnTriggerAlarm = document.getElementById("btn-trigger-alarm");
  const alarmBtnLabel = document.getElementById("alarm-btn-label");

  const stageCounter = document.getElementById("stage-counter");
  const stagePill = document.getElementById("stage-pill");
  const stageTitle = document.getElementById("stage-title");
  const stageDesc = document.getElementById("stage-desc");
  const valLoop = document.getElementById("val-loop");
  const valBoard = document.getElementById("val-board");
  const valWifi = document.getElementById("val-wifi");
  const valPole = document.getElementById("val-pole");

  function updateHUD() {
    const dict = I18N[currentLang];
    const st = dict.stages[currentStage];
    const isAlarm = currentStage >= 3;

    document.documentElement.lang = currentLang;
    document.body.classList.toggle("is-alarm", isAlarm);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key]) el.textContent = dict[key];
    });

    stageCounter.textContent = st.counter;
    stagePill.textContent = st.pill;
    stageTitle.textContent = st.title;
    stageDesc.textContent = st.desc;
    valLoop.textContent = st.loop;
    valBoard.textContent = st.board;
    valWifi.textContent = st.wifi;
    valPole.textContent = st.pole;

    stepBtns.forEach((btn, idx) => {
      const active = idx === currentStage;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    langBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === currentLang));
    });

    if (alarmBtnLabel) {
      alarmBtnLabel.textContent = isAlarm ? dict.btnResetAlarm : dict.btnTriggerAlarm;
    }
    if (autoplayLabel) {
      autoplayLabel.textContent = autoplayTimer ? dict.btnAutoplayStop : dict.btnAutoplay;
    }

    if (schemaState1 && schemaState2) {
      schemaState1.classList.toggle("is-active", !isAlarm);
      schemaState2.classList.toggle("is-active", isAlarm);
    }
  }

  function setStage(index, immediateCamera = false) {
    currentStage = Math.max(0, Math.min(4, index));
    stageClock = 0;

    if (currentStage === 1) {
      installProgress = 0;
    } else {
      installProgress = 1;
    }

    if (currentStage >= 3) {
      audio.playRelayClick();
    }
    if (currentStage === 4) {
      audio.startSiren();
    } else {
      audio.stopSiren();
    }

    const preset = CAMERA_PRESETS[currentStage];
    if (immediateCamera) {
      camera.position.set(...preset.pos);
      controls.target.set(...preset.target);
    } else {
      cameraTransition = {
        pos: new THREE.Vector3(...preset.pos),
        target: new THREE.Vector3(...preset.target),
      };
    }

    updateHUD();
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
      btnAutoplay.setAttribute("aria-pressed", "false");
      autoplayIcon.textContent = "▶";
      updateHUD();
    }
  }

  // Event Listeners
  stepBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAutoplay();
      setStage(Number(btn.getAttribute("data-stage") || "0"));
    });
  });

  langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.getAttribute("data-lang");
      if (I18N[lang]) {
        currentLang = lang;
        updateHUD();
      }
    });
  });

  btnXray.addEventListener("click", () => {
    manualXray = !manualXray;
    btnXray.setAttribute("aria-pressed", String(manualXray));
  });

  btnSound.addEventListener("click", () => {
    const on = audio.toggle();
    btnSound.setAttribute("aria-pressed", String(on));
    if (on && currentStage === 4) {
      audio.startSiren();
    }
  });

  btnSchema.addEventListener("click", () => {
    schemaModal.hidden = false;
    btnSchema.setAttribute("aria-expanded", "true");
  });

  btnCloseSchema.addEventListener("click", () => {
    schemaModal.hidden = true;
    btnSchema.setAttribute("aria-expanded", "false");
  });

  schemaModal.addEventListener("click", (e) => {
    if (e.target === schemaModal) {
      schemaModal.hidden = true;
      btnSchema.setAttribute("aria-expanded", "false");
    }
  });

  btnAutoplay.addEventListener("click", () => {
    if (autoplayTimer) {
      stopAutoplay();
      return;
    }
    btnAutoplay.setAttribute("aria-pressed", "true");
    autoplayIcon.textContent = "❚❚";
    setStage(0);
    autoplayTimer = window.setInterval(() => {
      setStage((currentStage + 1) % 5);
    }, 4800);
    updateHUD();
  });

  btnTriggerAlarm.addEventListener("click", () => {
    stopAutoplay();
    setStage(currentStage >= 3 ? 2 : 4);
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Initial setup
  setStage(0, true);

  /* ---------- Animation Loop ---------- */
  const clock = new THREE.Clock();
  const centerPoleAlarm = poleAlarms.find((p) => p.isCenterPole) || poleAlarms[0];

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    stageClock += dt;

    // Smooth camera lerp to active stage preset
    if (cameraTransition) {
      camera.position.lerp(cameraTransition.pos, 0.065);
      controls.target.lerp(cameraTransition.target, 0.065);
      if (camera.position.distanceTo(cameraTransition.pos) < 0.04) {
        cameraTransition = null;
      }
    }
    controls.update();

    // Stage 2: Animate sleeve + collar clamping installation
    if (currentStage === 1) {
      installProgress = Math.min(1, stageClock / 2.2);
    } else {
      installProgress = 1;
    }

    const clampGap = (1 - Math.min(1, Math.max(0, (installProgress - 0.55) / 0.45))) * 0.11;
    if (heroAssembly) {
      // Sleeve visibility/scale during installation
      const sleeveReady = currentStage === 0 ? 0.001 : installProgress;
      heroAssembly.braidMesh.visible = currentStage !== 0;
      heroAssembly.braidMesh.scale.setScalar(0.4 + 0.6 * sleeveReady);

      heroAssembly.stationCollarTop.position.z = clampGap;
      heroAssembly.stationCollarBot.position.z = -clampGap;
      heroAssembly.plugClampTop.position.z = clampGap * 0.8;
      heroAssembly.plugClampBot.position.z = -clampGap * 0.8;

      const collarVis = currentStage !== 0;
      heroAssembly.stationCollarTop.visible = collarVis;
      heroAssembly.stationCollarBot.visible = collarVis;
      heroAssembly.plugClampTop.visible = collarVis;
      heroAssembly.plugClampBot.visible = collarVis;
      heroAssembly.pcbGroup.visible = collarVis;

      // X-Ray transparency target (auto-on for Stages 3 & 4 or when user toggles X-Ray)
      const targetXray = manualXray || currentStage === 2 || currentStage === 3 ? 1 : 0;
      xrayBlend += (targetXray - xrayBlend) * 0.1;

      heroAssembly.braidMat.opacity = 1 - xrayBlend * 0.72;
      heroAssembly.braidMat.depthWrite = xrayBlend < 0.25;
      heroAssembly.shellMat.opacity = 1 - xrayBlend * 0.65;

      // Closed loop vs Open loop state
      const isBroken = currentStage >= 3;
      const showWires = currentStage >= 2 || manualXray;
      heroAssembly.wireA.visible = showWires;
      heroAssembly.wireB.visible = showWires;
      heroAssembly.wireA2.visible = showWires;
      heroAssembly.wireB2.visible = showWires;

      heroAssembly.wireA.material = isBroken ? heroAssembly.wireMatBroken : heroAssembly.wireMatStandby;
      heroAssembly.wireB.material = isBroken ? heroAssembly.wireMatBroken : heroAssembly.wireMatStandby;
      heroAssembly.wireA2.material.color.setHex(isBroken ? 0x33181a : 0x00e599);
      heroAssembly.wireA2.material.emissive.setHex(isBroken ? 0x000000 : 0x00e599);
      heroAssembly.wireB2.material.color.setHex(isBroken ? 0x33181a : 0x00e599);
      heroAssembly.wireB2.material.emissive.setHex(isBroken ? 0x000000 : 0x00e599);

      // Module LED color
      if (isBroken) {
        const blink = Math.sin(elapsed * 16) > 0;
        heroAssembly.moduleLedMat.color.setHex(0xff3b3f);
        heroAssembly.moduleLedMat.emissive.setHex(blink ? 0xff3b3f : 0x3a0808);
      } else {
        heroAssembly.moduleLedMat.color.setHex(0x00e599);
        heroAssembly.moduleLedMat.emissive.setHex(0x00e599);
      }

      // Loop current pulses
      const curve = heroAssembly.braidMesh.geometry.parameters.path;
      heroAssembly.loopPulses.forEach((p) => {
        if (!showWires || isBroken) {
          p.mesh.visible = false;
          return;
        }
        p.mesh.visible = true;
        const u = (elapsed * 0.35 + p.phase) % 1;
        const t = 0.06 + u * 0.88;
        p.mesh.position.copy(curve.getPointAt(t));
      });

      // Cut spark at t=0.48
      if (isBroken) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 14);
        heroAssembly.cutRing.material.opacity = 0.75 * pulse;
        heroAssembly.cutRing.scale.setScalar(1 + pulse * 0.6);
        heroAssembly.cutRing.lookAt(camera.position);
        heroAssembly.sparkMesh.material.opacity = currentStage === 3 ? 0.9 * (Math.sin(elapsed * 26) > 0 ? 1 : 0.2) : 0.3;
        heroAssembly.sparkMesh.rotation.y += dt * 6;
      } else {
        heroAssembly.cutRing.material.opacity = 0;
        heroAssembly.sparkMesh.material.opacity = 0;
      }
    }

    // WiFi Signal Waves flying from Box 03 Orange Module to Center Pole Alarm
    const sendWifi = currentStage >= 3;
    wifiWaves.forEach((w) => {
      if (!sendWifi || !heroAssembly) {
        w.mesh.visible = false;
        return;
      }
      w.mesh.visible = true;
      const p = (elapsed * 0.95 + w.phase) % 1;
      w.mesh.position.lerpVectors(heroAssembly.moduleWorldOrigin, centerPoleAlarm.worldPos, p);
      w.mesh.position.y += Math.sin(p * Math.PI) * 0.45;
      w.mesh.lookAt(centerPoleAlarm.worldPos);
      w.mesh.scale.setScalar(0.5 + p * 2.1);
      w.mesh.material.opacity = Math.sin(p * Math.PI) * 0.85;
    });

    // Pole-Mounted Alarm Strobe, Siren Shockwaves & GSM Signal in Stage 5
    const alarmActive = currentStage === 4;
    const strobeFlash = alarmActive ? Math.max(0, Math.sin(elapsed * 15)) : 0;

    poleAlarms.forEach((pa) => {
      if (alarmActive) {
        pa.strobeMat.color.setHex(0xff3b3f);
        pa.strobeMat.emissive.setHex(0xff2025);
        pa.strobeMat.emissiveIntensity = 0.5 + strobeFlash * 3.5;
        pa.strobeLight.intensity = pa.isCenterPole ? strobeFlash * 22 : strobeFlash * 10;
        pa.antTip.material.emissiveIntensity = 0.6 + Math.abs(Math.sin(elapsed * 8)) * 1.8;
      } else {
        pa.strobeMat.color.setHex(0x6b1416);
        pa.strobeMat.emissive.setHex(0x180000);
        pa.strobeMat.emissiveIntensity = 0.2;
        pa.strobeLight.intensity = 0;
        pa.antTip.material.emissiveIntensity = 0.4;
      }
    });

    // Siren concentric waves
    sirenWaves.forEach((sw) => {
      if (!alarmActive) {
        sw.mesh.visible = false;
        return;
      }
      sw.mesh.visible = true;
      const p = (elapsed * 1.2 + sw.phase) % 1;
      sw.mesh.position.copy(centerPoleAlarm.worldPos);
      sw.mesh.position.z += p * 2.2;
      sw.mesh.scale.setScalar(0.6 + p * 5.2);
      sw.mesh.material.opacity = (1 - p) * 0.72;
    });

    // GSM upward waves
    gsmWaves.forEach((gw) => {
      if (!alarmActive) {
        gw.mesh.visible = false;
        return;
      }
      gw.mesh.visible = true;
      const p = (elapsed * 0.9 + gw.phase) % 1;
      gw.mesh.position.copy(centerPoleAlarm.gsmPos);
      gw.mesh.position.y += p * 1.6;
      gw.mesh.scale.setScalar(0.7 + p * 4.5);
      gw.mesh.material.opacity = (1 - p) * 0.75;
    });

    // Synchronized Box LEDs & Pole Floodlight pulse in Stage 5
    boxes.forEach((b) => {
      const redLedMat = b.ledMeshes[2].material;
      if (alarmActive) {
        redLedMat.color.setHex(0xff3b3f);
        redLedMat.emissive.setHex(0xff2e33);
        redLedMat.emissiveIntensity = 0.4 + strobeFlash * 2.2;
      } else {
        redLedMat.color.setHex(0x451215);
        redLedMat.emissive.setHex(0x000000);
        redLedMat.emissiveIntensity = 0;
      }
    });

    poleFloodLights.forEach((pf) => {
      pf.spot.intensity = alarmActive ? 24 + strobeFlash * 12 : 18;
      pf.lampLensMat.emissiveIntensity = alarmActive ? 1.9 + strobeFlash * 0.8 : 1.4;
    });

    renderer.render(scene, camera);
  }

  animate();
}

initScene();
