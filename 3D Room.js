import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

(() => {
  "use strict";

  /* =====================================================
     INTERACTIVE 3D BEDROOM
     Original Gaming Bedroom
     - RGB Gaming PC
     - VS Code Monitor
     - Live Manado Weather Window
     - Gaming Chair
     - Seated Character
     - Breathing, blinking and typing
     - Coffee pickup and drinking animation
     - Restricted camera movement
  ===================================================== */

  /* ---------- DOM ---------- */

  const viewer = document.getElementById("interactiveRoomViewer");
  const mount = document.getElementById("interactiveRoomCanvas");
  const loading = document.getElementById("interactiveRoomLoading");
  const fullscreenButton = document.getElementById("interactiveRoomFullscreen");
  const modeButton = document.getElementById("interactiveRoomMode");
  const exitButton = document.getElementById("interactiveRoomExit");
  const infoPanel = document.getElementById("interactiveRoomInfo");
  const infoTitle = document.getElementById("interactiveRoomInfoTitle");
  const infoText = document.getElementById("interactiveRoomInfoText");
  const infoClose = document.getElementById("interactiveRoomInfoClose");

  if (!viewer || !mount) {
    console.error("Interactive Bedroom: viewer or canvas container not found.");
    return;
  }

  if (window.interactiveBedroom?.dispose) {
    window.interactiveBedroom.dispose();
  }

  /* ---------- SCENE ---------- */

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#11131b");
  scene.fog = new THREE.Fog("#11131b", 13, 27);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(7.8, 5.8, 9.8);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.touchAction = "none";

  mount.replaceChildren(renderer.domElement);

 /* ---------- CAMERA CONTROLS ---------- */

camera.position.set(3.5, 3.1, 3.8);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.06;

controls.enablePan = false;
controls.enableRotate = true;
controls.enableZoom = true;

controls.minDistance = 6.2;
controls.maxDistance = 7.2;

controls.minPolarAngle = 0.95;
controls.maxPolarAngle = 1.2;

controls.minAzimuthAngle = -0.25;
controls.maxAzimuthAngle = 0.25;

controls.target.set(0.2, 1.35, -1.7);
controls.update();

/* ---------- FIRST / THIRD PERSON CAMERA ---------- */

const thirdPersonPosition = camera.position.clone();
const thirdPersonTarget = controls.target.clone();

let firstPersonActive = false;
const defaultFov = camera.fov;
const firstPersonFov = () => {
  return window.innerWidth <= 650 ? 143 : 100;
};

const firstPersonPosition = new THREE.Vector3(
  0.35,
  2.12,
  -1.96
);

const firstPersonTarget = new THREE.Vector3(
  0.15,
  1.95,
  -5.5
);

function setCameraPerspective(firstPerson) {
  firstPersonActive = firstPerson;

  if (firstPerson) {
    // First Person: position at character's eyes.
    controls.enabled = false;

    camera.position.copy(firstPersonPosition);
    camera.lookAt(firstPersonTarget);
    camera.fov = firstPersonFov();
    camera.updateProjectionMatrix();

  if (modeButton) {
  modeButton.classList.add("is-first-person");
  modeButton.classList.remove("is-third-person");

  const thumb = modeButton.querySelector(".mode-switch-thumb");
  if (thumb) {
  thumb.textContent = "1P";

  modeButton.setAttribute("aria-label", "Switch to Third Person");
  modeButton.setAttribute("aria-pressed", "true");


}
};
    
  } else {
    // Restore the original Third Person camera.
    camera.position.copy(thirdPersonPosition);
    camera.fov = defaultFov;
camera.updateProjectionMatrix();


    controls.target.copy(thirdPersonTarget);
    controls.enabled = true;
    controls.update();

    if (modeButton) {
    if (modeButton) {
  modeButton.classList.add("is-third-person");
  modeButton.classList.remove("is-first-person");

  const thumb = modeButton.querySelector(".mode-switch-thumb");
  if (thumb) thumb.textContent = "3P";

  modeButton.setAttribute("aria-label", "Switch to First Person");
  modeButton.setAttribute("aria-pressed", "false");

  modeButton.innerHTML = '<span class="mode-switch-thumb">3P</span>';
  modeButton.setAttribute("aria-label", "Switch to First Person");
  modeButton.setAttribute("aria-pressed", "false");
}
      
    }
  }
}


  /* ---------- LIGHTING ---------- */

  const hemi = new THREE.HemisphereLight(
    0xcbd8ff,
    0x29202a,
    1.45
  );

  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe6c7, 2.0);
  keyLight.position.set(5, 9, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -9;
  keyLight.shadow.camera.right = 9;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -9;

  scene.add(keyLight);

  const rgbLightA = new THREE.PointLight(0x6c5cff, 2.2, 7);
  rgbLightA.position.set(1.7, 2.2, -2.1);
  scene.add(rgbLightA);

  const rgbLightB = new THREE.PointLight(0x00d9ff, 1.6, 6);
  rgbLightB.position.set(-3.2, 2.4, -1.2);
  scene.add(rgbLightB);

  /* ---------- MATERIALS ---------- */

  const mats = {};

  const material = (
    name,
    color,
    roughness = 0.72,
    metalness = 0
  ) => {
    mats[name] = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness
    });

    return mats[name];
  };

  material("floor", "#343744");
  material("wall", "#222632");
  material("wallSide", "#292d3b");
  material("dark", "#11141d", 0.48);
  material("black", "#080a10", 0.32, 0.15);
  material("wood", "#76533f");
  material("woodLight", "#a77a58");
  material("fabric", "#353d55");
  material("skin", "#d69a72");
  material("shirt", "#6d72a8");
  material("pants", "#30364b");
  material("shoe", "#171b27");
  material("white", "#e7e9f2", 0.45);
  material("screen", "#101722", 0.35, 0.08);
  material("metal", "#596174", 0.35, 0.7);
  material("coffee", "#5a2d19", 0.3);
  material("bread", "#c88b4b");
  material("breadCrust", "#8a512c");

  /* ---------- HELPERS ---------- */

  function box(parent, name, position, size, mat, options = {}) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      mat
    );

    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;

    if (options.rotation) {
      mesh.rotation.set(...options.rotation);
    }

    parent.add(mesh);
    return mesh;
  }

  function sphere(parent, name, position, scale, mat, segments = 16) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(
        1,
        segments,
        Math.max(8, segments >> 1)
      ),
      mat
    );

    mesh.name = name;
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.castShadow = true;

    parent.add(mesh);
    return mesh;
  }

  function cylinder(
    parent,
    name,
    position,
    radiusTop,
    radiusBottom,
    height,
    mat,
    segments = 16
  ) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radiusTop,
        radiusBottom,
        height,
        segments
      ),
      mat
    );

    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = true;

    parent.add(mesh);
    return mesh;
  }

  function group(parent, name, position = [0, 0, 0]) {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(...position);
    parent.add(g);
    return g;
  }

  /* ---------- ROOM SHELL ---------- */

  const room = new THREE.Group();
  room.name = "BedroomScene";
  scene.add(room);

  box(room, "Floor", [0, -0.12, 0], [10, 0.24, 9], mats.floor);
  box(room, "Back wall", [0, 2.55, -4.5], [10, 5.1, 0.22], mats.wall);
  box(room, "Left wall", [-5, 2.55, 0], [0.22, 5.1, 9], mats.wallSide);
  box(room, "Right wall", [5, 2.55, 0], [0.22, 5.1, 9], mats.wallSide);

  box(
    room,
    "Ceiling",
    [0, 5.12, 0],
    [10, 0.18, 9],
    mats.dark,
    { castShadow: false }
  );

  box(room, "Back baseboard", [0, 0.12, -4.34], [9.7, 0.22, 0.08], mats.woodLight);
  box(room, "Left baseboard", [-4.84, 0.12, 0], [0.08, 0.22, 8.8], mats.woodLight);
  box(room, "Right baseboard", [4.84, 0.12, 0], [0.08, 0.22, 8.8], mats.woodLight);

  /* ---------- RGB WALL LIGHT ---------- */

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x8a5cff,
    emissive: 0x6b35ff,
    emissiveIntensity: 2.2
  });

  box(
    room,
    "Back RGB strip",
    [0, 4.78, -4.34],
    [8.8, 0.035, 0.045],
    ledMat,
    { castShadow: false }
  );

  box(
    room,
    "Left RGB strip",
    [-4.82, 4.78, 0],
    [0.045, 0.035, 8.2],
    ledMat,
    { castShadow: false }
  );

  /* ---------- WEATHER WINDOW ---------- */

  const windowGroup = group(
    room,
    "Weather window",
    [-3.25, 2.55, -4.34]
  );

  box(windowGroup, "Window outer frame", [0, 0, 0], [2.8, 2.05, 0.16], mats.woodLight);
  box(windowGroup, "Window inner", [0, 0, 0.095], [2.55, 1.8, 0.035], mats.dark);

  const weatherCanvas = document.createElement("canvas");
  weatherCanvas.width = 512;
  weatherCanvas.height = 320;

  const weatherCtx = weatherCanvas.getContext("2d");
  const weatherTexture = new THREE.CanvasTexture(weatherCanvas);

  weatherTexture.colorSpace = THREE.SRGBColorSpace;

  const weatherScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 1.72),
    new THREE.MeshBasicMaterial({ map: weatherTexture })
  );

  weatherScreen.position.set(0, 0, 0.125);
  windowGroup.add(weatherScreen);

  box(windowGroup, "Window vertical bar", [0, 0, 0.15], [0.045, 1.78, 0.04], mats.woodLight);
  box(windowGroup, "Window horizontal bar", [0, 0, 0.15], [2.5, 0.045, 0.04], mats.woodLight);

  let weatherState = {
    temp: "--",
    condition: "Loading weather",
    humidity: "--",
    wind: "--"
  };

  function drawWeather() {
    if (!weatherCtx) return;

    const ctx = weatherCtx;
    const hour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        hour12: false
      }).format(new Date())
    );

    const night = hour < 6 || hour >= 18;

    const sky = ctx.createLinearGradient(0, 0, 0, 320);

    sky.addColorStop(0, night ? "#111a39" : "#65a8d0");
    sky.addColorStop(1, night ? "#34375d" : "#d2c2a1");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = night ? "#f5e7b0" : "#ffe6a0";
    ctx.beginPath();
    ctx.arc(405, 65, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = night ? "#202a49" : "#527d75";

    for (let i = 0; i < 8; i++) {
      const x = i * 78 - 15;
      const h = 45 + (i % 4) * 18;

      ctx.fillRect(x, 220 - h, 52, h);

      ctx.fillStyle = night ? "#f6d88b" : "#f5e5a5";

      for (let yy = 230 - h; yy < 218; yy += 18) {
        for (let xx = x + 9; xx < x + 45; xx += 16) {
          ctx.fillRect(xx, yy, 5, 7);
        }
      }

      ctx.fillStyle = night ? "#202a49" : "#527d75";
    }

    ctx.fillStyle = "rgba(10,14,24,.74)";
    ctx.fillRect(0, 248, 512, 72);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Arial";
    ctx.fillText("MANADO · INDONESIA", 22, 35);

    ctx.font = "bold 40px Arial";
    ctx.fillText(`${weatherState.temp}°C`, 22, 104);

    ctx.font = "20px Arial";
    ctx.fillText(weatherState.condition, 22, 137);

    ctx.font = "16px Arial";
    ctx.fillText(
      `Humidity ${weatherState.humidity}%   Wind ${weatherState.wind} km/h`,
      22,
      174
    );

    ctx.font = "bold 26px Arial";

    ctx.fillText(
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date()),
      22,
      290
    );

    weatherTexture.needsUpdate = true;
  }

  drawWeather();

  async function updateWeather() {
    try {
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=1.4748&longitude=124.8421&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FMakassar";

      const response = await fetch(url, { cache: "no-store" });

      if (!response.ok) {
        throw new Error(`Weather HTTP ${response.status}`);
      }

      const data = await response.json();
      const c = data.current;

      const labels = {
        0: "Clear sky",
        1: "Mostly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Rime fog",
        51: "Light drizzle",
        53: "Drizzle",
        55: "Dense drizzle",
        61: "Light rain",
        63: "Rain",
        65: "Heavy rain",
        80: "Rain showers",
        81: "Showers",
        82: "Heavy showers",
        95: "Thunderstorm"
      };

      weatherState = {
        temp: Math.round(c.temperature_2m),
        condition: labels[c.weather_code] || "Local conditions",
        humidity: c.relative_humidity_2m,
        wind: Math.round(c.wind_speed_10m)
      };
    } catch (error) {
      weatherState.condition = "Weather unavailable";
      console.warn("Interactive Bedroom weather:", error);
    }

    drawWeather();
  }

  updateWeather();

  const weatherTimer = window.setInterval(() => {
    drawWeather();
    updateWeather();
  }, 10 * 60 * 1000);

  /* ---------- DESK ---------- */

  const desk = group(room, "Desk", [0.35, 0, -2.85]);

  box(desk, "Desk top", [0, 1.34, 0], [4.5, 0.18, 1.35], mats.woodLight);
  box(desk, "Desk front fascia", [0, 1.17, 0.58], [4.5, 0.18, 0.12], mats.wood);

  for (const x of [-1.95, 1.95]) {
    box(desk, "Desk leg", [x, 0.64, 0], [0.16, 1.28, 0.16], mats.metal);
    box(desk, "Desk foot", [x, 0.08, 0], [0.48, 0.12, 0.48], mats.dark);
  }

  box(desk, "Desk crossbar", [0, 0.55, 0.02], [3.8, 0.09, 0.1], mats.metal);

  /* ---------- MONITOR ---------- */

  const monitor = group(
    desk,
    "Interactive monitor",
    [-0.25, 1.45, -0.43]
  );

  box(monitor, "Monitor body", [0, 0.63, 0], [2.15, 1.3, 0.12], mats.black);
  box(monitor, "Monitor bezel", [0, 0.63, 0.067], [2.04, 1.19, 0.025], mats.metal);

  const codeCanvas = document.createElement("canvas");
  codeCanvas.width = 640;
  codeCanvas.height = 380;

  const codeCtx = codeCanvas.getContext("2d");
  const codeTexture = new THREE.CanvasTexture(codeCanvas);

  codeTexture.colorSpace = THREE.SRGBColorSpace;

  const codeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.96, 1.11),
    new THREE.MeshBasicMaterial({ map: codeTexture })
  );

  codeScreen.position.set(0, 0.63, 0.086);
  monitor.add(codeScreen);

  function drawCode() {
    const c = codeCtx;

    c.fillStyle = "#101722";
    c.fillRect(0, 0, 640, 380);

    c.fillStyle = "#202a38";
    c.fillRect(0, 0, 640, 34);

    c.fillStyle = "#e5eaf3";
    c.font = "16px Arial";
    c.fillText(
      "●  ●  ●     interactive-room.js — VS Code",
      18,
      23
    );

    c.fillStyle = "#718096";
    c.font = "14px monospace";

    const lines = [
      "import * as THREE from 'three';",
      "",
      "const scene = new THREE.Scene();",
      "const camera = new THREE.PerspectiveCamera();",
      "",
      "function createBedroom() {",
      "  const room = new THREE.Group();",
      "  addDesk(room);",
      "  addGamingPC(room);",
      "  addCharacter(room);",
      "  return room;",
      "}",
      "",
      "function animateCharacter(time) {",
      "  breathing();",
      "  blinking();",
      "  typing();",
      "}",
      "",
      "renderer.render(scene, camera);"
    ];

    lines.forEach((line, i) => {
      const y = 64 + i * 17;

      c.fillStyle = "#65748b";
      c.fillText(String(i + 1).padStart(2, " "), 15, y);

      c.fillStyle =
        line.includes("function") ||
        line.includes("const") ||
        line.includes("import")
          ? "#c792ea"
          : line.includes("return")
            ? "#89ddff"
            : "#d7deea";

      c.fillText(line, 48, y);
    });

    codeTexture.needsUpdate = true;
  }

  drawCode();

  cylinder(
    monitor,
    "Monitor stand",
    [0, -0.12, -0.02],
    0.08,
    0.12,
    0.36,
    mats.metal
  );

  box(monitor, "Monitor base", [0, -0.28, 0.02], [0.62, 0.06, 0.34], mats.metal);

  monitor.userData.interaction = {
    title: "Coding Projects",
    text: "Open the coding projects section of the portfolio."
  };

  /* ---------- KEYBOARD ---------- */

  const keyboard = group(desk, "Keyboard", [0.05, 1.46, 0.38]);

  box(keyboard, "Keyboard base", [0, 0, 0], [1.42, 0.07, 0.43], mats.black);

  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4bd,
    emissive: 0x313c65,
    emissiveIntensity: 0.45
  });

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 14; col++) {
      box(
        keyboard,
        "Keyboard key",
        [-0.64 + col * 0.098, 0.045, -0.15 + row * 0.095],
        [0.075, 0.035, 0.065],
        keyMat,
        { castShadow: false }
      );
    }
  }

  /* ---------- MOUSE ---------- */

  const mouse = group(desk, "Mouse", [1.05, 1.47, 0.36]);

  sphere(
    mouse,
    "Mouse shell",
    [0, 0, 0],
    [0.16, 0.09, 0.22],
    mats.dark
  );

  box(
    mouse,
    "Mouse RGB line",
    [0, 0.07, 0],
    [0.018, 0.012, 0.29],
    ledMat,
    { castShadow: false }
  );

  /* ---------- RGB GAMING PC ---------- */

  const pc = group(desk, "RGB gaming PC", [1.62, 0, -0.42]);

  box(pc, "PC tower", [0, 0.69, 0], [0.78, 1.38, 0.82], mats.black);

  box(
    pc,
    "PC glass front",
    [0, 0.69, 0.416],
    [0.69, 1.27, 0.025],
    new THREE.MeshStandardMaterial({
      color: 0x202a3b,
      transparent: true,
      opacity: 0.72,
      metalness: 0.35,
      roughness: 0.22
    })
  );

  const fanRings = [];
  const fanBlades = [];

  for (let i = 0; i < 3; i++) {
    const y = 1.12 - i * 0.38;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.018, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0x42d9ff,
        emissive: 0x22aaff,
        emissiveIntensity: 2.4
      })
    );

    ring.position.set(0, y, 0.445);
    pc.add(ring);
    fanRings.push(ring);

    const rotor = group(pc, `Fan rotor ${i}`, [0, y, 0.45]);

    for (let b = 0; b < 4; b++) {
      const blade = box(
        rotor,
        "Fan blade",
        [0, 0.055, 0],
        [0.045, 0.11, 0.018],
        mats.metal,
        { castShadow: false }
      );

      blade.rotation.z = b * Math.PI / 2;
    }

    sphere(
      rotor,
      "Fan hub",
      [0, 0, 0.012],
      [0.045, 0.045, 0.025],
      mats.white,
      12
    );

    fanBlades.push(rotor);
  }

  const pcInfo = group(pc, "PC top details", [0, 1.43, 0]);

  box(
    pcInfo,
    "PC top RGB",
    [0, 0, 0],
    [0.55, 0.025, 0.5],
    ledMat,
    { castShadow: false }
  );

  /* ---------- COFFEE ---------- */

  const coffee = group(desk, "Coffee cup", [-1.48, 1.47, 0.34]);

  cylinder(
    coffee,
    "Coffee cup",
    [0, 0.12, 0],
    0.14,
    0.11,
    0.24,
    mats.white,
    20
  );

  cylinder(
    coffee,
    "Coffee surface",
    [0, 0.245, 0],
    0.125,
    0.125,
    0.012,
    mats.coffee,
    20
  );

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.025, 8, 18, Math.PI),
    mats.white
  );

  handle.position.set(0.15, 0.13, 0);
  handle.rotation.z = Math.PI / 2;
  coffee.add(handle);

  cylinder(
    coffee,
    "Saucer",
    [0, -0.015, 0],
    0.2,
    0.2,
    0.025,
    mats.white,
    24
  );

  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xe8edf7,
    transparent: true,
    opacity: 0.42
  });

  const steam = [];

  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.009, 6, 12),
      steamMat
    );

    s.position.set((i - 1) * 0.055, 0.38 + i * 0.04, 0);
    coffee.add(s);
    steam.push(s);
  }

  coffee.userData.interaction = {
    title: "Coffee break",
    text: "Clicking the coffee triggers a short drinking animation."
  };

  /* ---------- BREAD ---------- */

  const bread = group(desk, "Bread", [-0.98, 1.47, 0.37]);

  const loaf = sphere(
    bread,
    "Bread loaf",
    [0, 0.08, 0],
    [0.28, 0.13, 0.16],
    mats.bread,
    18
  );

  loaf.rotation.z = -0.12;

  box(
    bread,
    "Bread crust line",
    [0, 0.18, 0],
    [0.25, 0.018, 0.035],
    mats.breadCrust,
    { castShadow: false }
  );

  bread.userData.interaction = {
    title: "A little snack",
    text: "A small detail on the desk to make the room feel lived in."
  };

  /* ---------- GAMING CHAIR ---------- */
const seatAnchor = new THREE.Vector3(0.35, 0, -1.58);
  

  const chair = group(
    room,
    "Gaming chair",
    [seatAnchor.x, 0, seatAnchor.z]
  );

  box(chair, "Chair pedestal", [0, 0.42, 0], [0.18, 0.78, 0.18], mats.metal);

  cylinder(
    chair,
    "Chair gas lift",
    [0, 0.72, 0],
    0.11,
    0.11,
    0.42,
    mats.black,
    16
  );

  box(chair, "Chair seat cushion", [0, 0.91, 0], [1.0, 0.22, 0.9], mats.fabric);

  box(
    chair,
    "Chair backrest",
    [0, 1.58, 0.37],
    [0.94, 1.35, 0.24],
    mats.fabric,
    { rotation: [-0.08, 0, 0] }
  );

  box(
    chair,
    "Chair back center",
    [0, 1.58, 0.235],
    [0.52, 1.05, 0.035],
    mats.shirt
  );

  for (const side of [-1, 1]) {
    box(
      chair,
      "Chair side bolster",
      [side * 0.39, 1.58, 0.19],
      [0.13, 1.08, 0.23],
      mats.dark,
      { rotation: [-0.08, 0, side * -0.08] }
    );

    box(
      chair,
      "Chair arm support",
      [side * 0.57, 1.15, -0.03],
      [0.12, 0.1, 0.56],
      mats.black
    );

    box(
      chair,
      "Chair arm post",
      [side * 0.57, 1.02, 0.02],
      [0.09, 0.28, 0.1],
      mats.metal
    );

    cylinder(
      chair,
      "Chair wheel stem",
      [side * 0.38, 0.12, 0],
      0.035,
      0.035,
      0.18,
      mats.metal,
      10
    );

    box(
      chair,
      "Chair wheel",
      [side * 0.38, 0.055, 0],
      [0.16, 0.09, 0.12],
      mats.black
    );
  }

  box(
    chair,
    "Chair head cushion",
    [0, 2.12, 0.25],
    [0.48, 0.32, 0.18],
    mats.dark
  );

  /* ---------- CHARACTER ---------- */

  const character = group(
    room,
    "Seated character",
    [seatAnchor.x, 0, seatAnchor.z - 0.02]
  );

  character.userData.baseY = character.position.y;

  const body = group(character, "Character body", [0, 0, 0]);

  box(body, "Pelvis", [0, 1.02, 0], [0.56, 0.3, 0.42], mats.pants);

  const torso = box(
    body,
    "Torso",
    [0, 1.43, 0.015],
    [0.72, 0.72, 0.42],
    mats.shirt
  );

  torso.rotation.x = -0.045;

  cylinder(
    body,
    "Neck",
    [0, 1.86, -0.015],
    0.12,
    0.12,
    0.18,
    mats.skin,
    12
  );

  const headPivot = group(
    body,
    "Head pivot",
    [0, 1.98, -0.035]
  );

  sphere(
    headPivot,
    "Head",
    [0, 0.17, 0],
    [0.34, 0.39, 0.31],
    mats.skin,
    20
  );

  sphere(
    headPivot,
    "Hair",
    [0, 0.39, 0.045],
    [0.35, 0.19, 0.32],
    mats.dark,
    16
  );

  box(
    headPivot,
    "Front hair fringe",
    [0, 0.31, -0.245],
    [0.48, 0.12, 0.12],
    mats.dark
  );

  const eyeWhite = new THREE.MeshStandardMaterial({
    color: 0xf8f5ed,
    roughness: 0.4
  });

  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x1b202a,
    roughness: 0.35
  });

  const eyes = [];

  for (const x of [-0.12, 0.12]) {
    const eye = sphere(
      headPivot,
      "Eye",
      [x, 0.19, -0.275],
      [0.055, 0.045, 0.025],
      eyeWhite,
      12
    );

    sphere(
      headPivot,
      "Pupil",
      [x, 0.19, -0.299],
      [0.022, 0.027, 0.012],
      pupilMat,
      10
    );

    box(
      headPivot,
      "Eyebrow",
      [x, 0.27, -0.282],
      [0.085, 0.018, 0.018],
      mats.dark
    );

    eyes.push(eye);
  }

  const mouth = box(
    headPivot,
    "Mouth",
    [0, 0.075, -0.286],
    [0.09, 0.018, 0.012],
    mats.breadCrust,
    { castShadow: false }
  );

/* ---------- SEATED LEGS ---------- */

for (const side of [-1, 1]) {

  // Thighs
  box(
    body,
    "Upper leg",
    [side * 0.2, 0.98, -0.32],
    [0.29, 0.27, 0.72],
    mats.pants
  );

  // Lower legs
  box(
    body,
    "Lower leg",
    [side * 0.2, 0.48, -0.60],
    [0.27, 0.68, 0.27],
    mats.pants
  );

  // Shoes
  box(
    body,
    "Shoe",
    [side * 0.2, 0.12, -0.72],
    [0.3, 0.18, 0.42],
    mats.black
  );
}

 
/* ---------- REBUILT CHARACTER ARMS ---------- */

// Arm segments are positioned in BODY coordinates.
const arms = [];

function createArmSegment(name, width, mat) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, 1, width),
    mat
  );

  mesh.name = name;
  mesh.castShadow = true;
  body.add(mesh);

  return mesh;
}

function createArmHand() {
  const hand = sphere(
    body,
    "Arm hand",
    [0, 0, 0],
    [0.12, 0.075, 0.13],
    mats.skin,
    12
  );

  return hand;
}

function createArmRig(side) {
  const shoulder = new THREE.Vector3(
    side * 0.39,
    1.69,
    -0.04
  );

  const upperArm = createArmSegment(
    `Upper arm ${side}`,
    0.19,
    mats.shirt
  );

  const forearm = createArmSegment(
    `Forearm ${side}`,
    0.15,
    mats.skin
  );

  const hand = createArmHand();

  return {
    side,
    shoulder,
    upperArm,
    forearm,
    hand
  };
}

// Left arm = coffee arm.
// Right arm = typing arm.
arms.push(createArmRig(-1));
arms.push(createArmRig(1));

/* ---------- HELD COFFEE ---------- */

const heldCup = group(
  body,
  "Held coffee cup"
);

cylinder(
  heldCup,
  "Held cup body",
  [0, 0.12, 0],
  0.14,
  0.11,
  0.24,
  mats.white,
  20
);

cylinder(
  heldCup,
  "Held coffee surface",
  [0, 0.245, 0],
  0.125,
  0.125,
  0.012,
  mats.coffee,
  20
);

const heldHandle = new THREE.Mesh(
  new THREE.TorusGeometry(
    0.09,
    0.025,
    8,
    18,
    Math.PI
  ),
  mats.white
);

heldHandle.position.set(0.15, 0.13, 0);
heldHandle.rotation.z = Math.PI / 2;
heldCup.add(heldHandle);

heldCup.visible = false;

  /* ---------- WALL POSTER ---------- */

  const poster = group(
    room,
    "Wall poster",
    [3.25, 3.0, -4.34]
  );

  box(poster, "Poster frame", [0, 0, 0], [1.65, 1.95, 0.09], mats.black);

  box(
    poster,
    "Poster art",
    [0, 0, 0.055],
    [1.48, 1.78, 0.025],
    new THREE.MeshStandardMaterial({
      color: 0x252d48,
      emissive: 0x161d42,
      emissiveIntensity: 0.8
    })
  );

  const posterText = document.createElement("canvas");
  posterText.width = 256;
  posterText.height = 320;

  const pctx = posterText.getContext("2d");

  pctx.fillStyle = "#252d48";
  pctx.fillRect(0, 0, 256, 320);

  pctx.fillStyle = "#9a83ff";
  pctx.font = "bold 30px Arial";
  pctx.fillText("CREATE", 28, 130);

  pctx.fillStyle = "#65d9f2";
  pctx.font = "bold 24px Arial";
  pctx.fillText("BUILD", 48, 170);

  pctx.fillStyle = "#ffffff";
  pctx.font = "16px Arial";
  pctx.fillText("IDEAS INTO REALITY", 27, 215);

  const posterTex = new THREE.CanvasTexture(posterText);
  posterTex.colorSpace = THREE.SRGBColorSpace;

  const posterPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 1.72),
    new THREE.MeshBasicMaterial({ map: posterTex })
  );

  posterPlane.position.z = 0.075;
  poster.add(posterPlane);

  /* ---------- RUG ---------- */

  const rugMat = new THREE.MeshStandardMaterial({
    color: 0x242b40,
    roughness: 1
  });

  box(
    room,
    "Rug",
    [0.25, 0.015, -0.15],
    [5.6, 0.035, 3.1],
    rugMat,
    { castShadow: false }
  );

  /* ---------- INTERACTIONS ---------- */

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const clickable = [monitor, coffee, bread];

  function showInfo(title, text) {
    if (!infoPanel) return;

    if (infoTitle) infoTitle.textContent = title;
    if (infoText) infoText.textContent = text;

    infoPanel.classList.add("active");
    infoPanel.setAttribute("aria-hidden", "false");
  }

  function hideInfo() {
    if (!infoPanel) return;

    infoPanel.classList.remove("active");
    infoPanel.setAttribute("aria-hidden", "true");
  }

  if (infoClose) {
    infoClose.addEventListener("click", hideInfo);
  }

 
/* ---------- COFFEE ANIMATION STATE ---------- */

/* ---------- COFFEE ANIMATION STATE ---------- */

let coffeeActionActive = false;
let coffeeActionStart = 0;
let nextCoffeeAction = 18;

const coffeeArm = arms[0];
const typingArm = arms[1];

const wrist = new THREE.Vector3();
const elbow = new THREE.Vector3();

const direction = new THREE.Vector3();

// Resting position: hand above keyboard.
const restWrist = new THREE.Vector3(
  -0.48, 1.49, -0.82
);

const restElbow = new THREE.Vector3(
  -0.49, 1.57, -0.43
);

// Reach toward the coffee cup.
const reachWrist = new THREE.Vector3(
  -1.30, 1.48, -0.78
);

const reachElbow = new THREE.Vector3(
  -0.91, 1.55, -0.42
);

// Bring coffee toward the mouth.
const mouthWrist = new THREE.Vector3(
  -0.20, 1.82, -0.39
);

const mouthElbow = new THREE.Vector3(
  -0.58, 1.72, -0.35
);

// Right hand resting position.
const rightRestWrist = new THREE.Vector3(
  0.48, 1.49, -0.82
);

const rightRestElbow = new THREE.Vector3(
  0.49, 1.57, -0.43
);

function smoothCoffee(a, b, t) {
  const x = THREE.MathUtils.clamp(
    (t - a) / (b - a),
    0,
    1
  );

  return x * x * (3 - 2 * x);
}

function positionArmSegment(mesh, start, end) {
  direction.subVectors(end, start);

  const length = direction.length();

  mesh.position.copy(start).add(end).multiplyScalar(0.5);

  mesh.scale.set(
    1,
    length,
    1
  );

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );
}

function updateArm(rig, elbowPosition, wristPosition) {
  positionArmSegment(
    rig.upperArm,
    rig.shoulder,
    elbowPosition
  );

  positionArmSegment(
    rig.forearm,
    elbowPosition,
    wristPosition
  );

  rig.hand.position.copy(wristPosition);
  rig.hand.quaternion.identity();
}

function startCoffeeAction(t) {
  if (coffeeActionActive) return;

  coffeeActionStart = t;
  coffeeActionActive = true;
}

function animateCoffee(t) {
  if (!coffeeActionActive) {
    updateArm(
      coffeeArm,
      restElbow,
      restWrist
    );

    heldCup.visible = false;
    coffee.visible = true;

    return 0;
  }

  const elapsed = t - coffeeActionStart;

  // 0–1.8 sec: reach toward coffee.
  // 1.8–3.2 sec: lift coffee.
  // 3.2–6.5 sec: drinking pause.
  // 6.5–8 sec: lower coffee.
  // 8–9.5 sec: return to keyboard.

  let wristPosition = new THREE.Vector3();
  let elbowPosition = new THREE.Vector3();

  let phase = 0;

  if (elapsed < 1.8) {
    phase = smoothCoffee(0, 1.8, elapsed);

    wristPosition.copy(restWrist).lerp(
      reachWrist,
      phase
    );

    elbowPosition.copy(restElbow).lerp(
      reachElbow,
      phase
    );
  }

  else if (elapsed < 3.2) {
    phase = smoothCoffee(1.8, 3.2, elapsed);

    wristPosition.copy(reachWrist).lerp(
      mouthWrist,
      phase
    );

    elbowPosition.copy(reachElbow).lerp(
      mouthElbow,
      phase
    );
  }

  else if (elapsed < 6.5) {
    wristPosition.copy(mouthWrist);
    elbowPosition.copy(mouthElbow);
  }

  else if (elapsed < 8.0) {
    phase = smoothCoffee(6.5, 8.0, elapsed);

    wristPosition.copy(mouthWrist).lerp(
      reachWrist,
      phase
    );

    elbowPosition.copy(mouthElbow).lerp(
      reachElbow,
      phase
    );
  }

  else {
    phase = smoothCoffee(8.0, 9.5, elapsed);

    wristPosition.copy(reachWrist).lerp(
      restWrist,
      phase
    );

    elbowPosition.copy(reachElbow).lerp(
      restElbow,
      phase
    );
  }

  updateArm(
    coffeeArm,
    elbowPosition,
    wristPosition
  );

  // Cup is visible in the hand while being lifted.
  const holding =
    elapsed >= 1.8 &&
    elapsed < 8.0;

  heldCup.visible = holding;
  coffee.visible = !holding;

  heldCup.position.set(
    wristPosition.x,
    wristPosition.y - 0.05,
    wristPosition.z - 0.025
  );

  // Slight cup tilt during drinking.
  const drinkAmount =
    smoothCoffee(3.2, 3.7, elapsed) *
    (1 - smoothCoffee(6.0, 6.5, elapsed));

  heldCup.rotation.set(
    -drinkAmount * 0.16,
    0,
    -drinkAmount * 0.035
  );

  if (elapsed >= 9.5) {
    coffeeActionActive = false;

    heldCup.visible = false;
    coffee.visible = true;

    updateArm(
      coffeeArm,
      restElbow,
      restWrist
    );
  }

  return drinkAmount;
}

/* ---------- TYPING ARM ---------- */

function animateTyping(t) {
  const movement = Math.sin(t * 5.2) * 0.018;

  const typingWrist = rightRestWrist.clone();

  typingWrist.y += movement;

  const typingElbow = rightRestElbow.clone();

  typingElbow.y += movement * 0.35;

  updateArm(
    typingArm,
    typingElbow,
    typingWrist
  );
}

// Initial arm placement.
updateArm(
  coffeeArm,
  restElbow,
  restWrist
);

updateArm(
  typingArm,
  rightRestElbow,
  rightRestWrist
);

/* ---------- OPEN INTERACTIVE BEDROOM ---------- */

const openRoomButton = document.getElementById(
  "openInteractiveRoom"
);

if (openRoomButton) {
  openRoomButton.addEventListener("click", async () => {
    try {
      viewer.classList.add("active");

      setCameraPerspective(false);
      hideInfo();

      resize();

      if (firstPersonActive) {
  camera.fov = firstPersonFov();
  camera.updateProjectionMatrix();
}

      const intro = document.getElementById("roomIntro");

      if (intro) {
        intro.classList.remove("hide");

        setTimeout(() => {
          intro.classList.add("hide");
        }, 1600);
      }

      if (!document.fullscreenElement) {
        await viewer.requestFullscreen();
      }

      resize();

    } catch (error) {
      console.error("Cannot open Interactive Bedroom:", error);
    }
  });
}
 
/* ---------- FULLSCREEN EXPERIENCE ---------- */

if (fullscreenButton) {
  fullscreenButton.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await viewer.requestFullscreen();
      }
    } catch (error) {
      console.warn("Fullscreen unavailable:", error);
    }
  });
}

// Toggle between First Person and Third Person.
if (modeButton) {
  modeButton.addEventListener("click", () => {
    setCameraPerspective(!firstPersonActive);
  });
}

// Exit fullscreen and return to the portfolio.
if (exitButton) {
  exitButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }

      viewer.classList.remove("active");

    } catch (error) {
      console.warn("Cannot exit Interactive Bedroom:", error);
    }
  });
}

// Handle fullscreen exit, including Escape.
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) {
    viewer.classList.remove("active");
    setCameraPerspective(false);
    hideInfo();
  }

  resize();
});

// Also handle exiting with the Escape key.
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) {
    setCameraPerspective(false);
    hideInfo();
  }

  resize();
});


  /* ---------- CHARACTER ANIMATION ---------- */

function animateCharacter(t) {
  const breathing = Math.sin(t * 2.1) * 0.012;

  body.position.y = breathing;
  torso.scale.y = 1 + breathing * 0.12;

  // Natural head movement.
  headPivot.rotation.y =
    Math.sin(t * 0.65) * 0.045;

  headPivot.rotation.x =
    Math.sin(t * 0.9) * 0.018;

  // Blinking.
  const blinkCycle = t % 4.7;

  const blink = blinkCycle > 4.48
    ? Math.sin(
        ((blinkCycle - 4.48) / 0.22) * Math.PI
      )
    : 0;

  eyes.forEach(eye => {
    eye.scale.y = Math.max(
      0.004,
      0.045 * (1 - blink * 0.94)
    );
  });

  // Coffee drinking animation.
  const drinkAmount = animateCoffee(t);

  mouth.scale.x = 1 + drinkAmount * 0.18;
  mouth.scale.y = 1 + drinkAmount * 0.5;

  // Right hand keeps typing.
  animateTyping(t);

  // Automatic coffee break.
  if (
    t > nextCoffeeAction &&
    !coffeeActionActive
  ) {
    startCoffeeAction(t);

    nextCoffeeAction =
      t + 24 + Math.random() * 18;
  }
}

  /* ---------- RENDER LIFECYCLE ---------- */

  let isVisible = true;
  let pageVisible = !document.hidden;
  let raf = 0;

  const clock = new THREE.Timer();

  function resize() {
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);

  resize();

  const visibilityObserver = new IntersectionObserver(entries => {
    isVisible = entries[0].isIntersecting;

    if (isVisible && pageVisible) {
      startLoop();
    }
  }, {
    threshold: 0.05
  });

  visibilityObserver.observe(viewer);

  function handleVisibilityChange() {
    pageVisible = !document.hidden;

    if (pageVisible && isVisible) {
      startLoop();
    }
  }

  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange
  );

  /* ---------- ANIMATION LOOP ---------- */

  function startLoop() {
    if (raf) return;

    const frame = () => {
      if (!isVisible || !pageVisible) {
        raf = 0;
        return;
      }

      raf = requestAnimationFrame(frame);

      clock.update();

    const t = clock.getElapsed();
    
     if (!firstPersonActive) {
  controls.update();
}

      animateCharacter(t);

      /* PC fan rotation */

      fanBlades.forEach((fan, i) => {
        fan.rotation.z = t * (i % 2 ? -5 : 5);
      });

      /* RGB fan colors */

      fanRings.forEach((ring, i) => {
        ring.material.emissive.setHSL(
          (t * 0.12 + i * 0.22) % 1,
          0.9,
          0.55
        );
      });

      /* RGB wall lighting */

      ledMat.emissive.setHSL(
        (t * 0.08) % 1,
        0.85,
        0.52
      );

      /* Coffee steam */

      steam.forEach((s, i) => {
        s.position.y =
          0.34 + ((t * 0.18 + i * 0.22) % 0.42);

        s.position.x =
          Math.sin(t * 1.5 + i) * 0.035;

        s.material.opacity =
          0.35 * (
            1 - ((t * 0.18 + i * 0.22) % 0.42) / 0.42
          );
      });

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(frame);
  }

  startLoop();

  if (loading) {
    loading.style.display = "none";
  }

  /* ---------- WEBGL CONTEXT ---------- */

  renderer.domElement.addEventListener(
    "webglcontextlost",
    event => {
      event.preventDefault();
      console.error("Interactive Bedroom: WebGL context lost.");
    }
  );

  /* ---------- CLEANUP ---------- */

  window.interactiveBedroom = {
    scene,
    camera,
    renderer,
    controls,

    dispose() {
      cancelAnimationFrame(raf);

      clearInterval(weatherTimer);

      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      controls.dispose();
      renderer.dispose();

      mount.replaceChildren();

      delete window.interactiveBedroom;
    }
  };
})();

