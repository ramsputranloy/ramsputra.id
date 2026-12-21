import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const RGB_MODES = [
  { id: "rainbow", label: "Rainbow Cycle" },
  { id: "cyan", label: "Cyber Cyan", hex: 0x00d9ff },
  { id: "violet", label: "Neon Violet", hex: 0x8a5cff },
  { id: "emerald", label: "Matrix Mint", hex: 0x10b981 },
  { id: "sunset", label: "Sunset Gold", hex: 0xf59e0b },
];

function createWoodFloorTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2b2420";
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      const tone = 36 + ((row * 7 + col * 13) % 14);
      ctx.fillStyle = `rgb(${tone + 14}, ${tone + 4}, ${tone - 4})`;
      ctx.fillRect(x + 2, y + 2, 252, plankH - 4);

      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 10 + g * 9);
        ctx.lineTo(x + 248, y + 12 + g * 9);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1c2233";
  ctx.fillRect(0, 0, 512, 320);

  // Subtle woven noise lines
  for (let y = 0; y < 320; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(0, y, 512, 2);
  }
  // Modern geometric accent border
  ctx.strokeStyle = "rgba(147, 197, 253, 0.35)";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 472, 280);

  ctx.strokeStyle = "rgba(214, 210, 200, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 160);
  ctx.lineTo(492, 160);
  ctx.moveTo(256, 20);
  ctx.lineTo(256, 300);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSlatWallTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#131620";
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 24) {
    const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, "#4c3527");
    grad.addColorStop(0.5, "#6b4c39");
    grad.addColorStop(1, "#3a271d");
    ctx.fillStyle = grad;
    ctx.fillRect(x + 2, 0, 15, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function InteractiveRoom3D({
  mode = "inline",
  isOpen = true,
  onClose,
  onJumpToSection,
}) {
  const viewerRef = useRef(null);
  const mountRef = useRef(null);
  const apiRef = useRef(null);

  const [firstPerson, setFirstPerson] = useState(false);
  const [showIntro, setShowIntro] = useState(mode === "modal");
  const [lampOn, setLampOn] = useState(true);
  const [rgbModeIndex, setRgbModeIndex] = useState(0);
  const [hoverLabel, setHoverLabel] = useState("");
  const [infoState, setInfoState] = useState({
    visible: false,
    label: "INTERACTIVE OBJECT",
    title: "Welcome",
    text: "Click any object in the room to interact.",
    actionLabel: null,
    actionType: null,
  });

  const rgbModeRef = useRef(0);
  const lampOnRef = useRef(true);

  useEffect(() => {
    rgbModeRef.current = rgbModeIndex;
  }, [rgbModeIndex]);

  useEffect(() => {
    lampOnRef.current = lampOn;
  }, [lampOn]);

  useEffect(() => {
    if (mode === "modal" && isOpen) {
      const timer = window.setTimeout(() => setShowIntro(false), 1450);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [mode, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const viewer = viewerRef.current;
    const mount = mountRef.current;
    if (!viewer || !mount) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0e1018");
    scene.fog = new THREE.Fog("#0e1018", 13, 28);

    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(3.8, 3.35, 4.4);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    mount.replaceChildren(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.72;
    controls.maxPolarAngle = 1.32;
    controls.minAzimuthAngle = -0.78;
    controls.maxAzimuthAngle = 0.65;
    controls.target.set(0.15, 1.45, -1.5);
    controls.update();

    let firstPersonActive = false;
    const defaultFov = 44;
    const getFirstPersonFov = () => (window.innerWidth <= 650 ? 112 : 86);
    const firstPersonPos = new THREE.Vector3(0.45, 2.15, -1.85);
    const firstPersonLook = new THREE.Vector3(0.3, 1.92, -5.5);

    const cameraLerp = {
      active: false,
      pos: new THREE.Vector3(),
      target: new THREE.Vector3(),
    };

    function applyCameraPreset(preset) {
      if (preset === "1p") {
        firstPersonActive = true;
        cameraLerp.active = false;
        setFirstPerson(true);
        controls.enabled = false;
        camera.position.copy(firstPersonPos);
        camera.lookAt(firstPersonLook);
        camera.fov = getFirstPersonFov();
        camera.updateProjectionMatrix();
        return;
      }

      firstPersonActive = false;
      setFirstPerson(false);
      camera.fov = defaultFov;
      camera.updateProjectionMatrix();
      controls.enabled = true;

      if (preset === "pc") {
        cameraLerp.pos.set(2.9, 2.25, 0.85);
        cameraLerp.target.set(1.75, 1.3, -2.7);
      } else if (preset === "window") {
        cameraLerp.pos.set(-1.1, 2.65, 1.65);
        cameraLerp.target.set(-2.95, 2.45, -4.1);
      } else if (preset === "bed") {
        cameraLerp.pos.set(0.8, 2.75, 3.6);
        cameraLerp.target.set(-2.85, 1.0, 1.2);
      } else if (preset === "desk") {
        cameraLerp.pos.set(0.65, 2.45, 0.9);
        cameraLerp.target.set(0.35, 1.72, -2.9);
      } else {
        cameraLerp.pos.set(3.8, 3.35, 4.4);
        cameraLerp.target.set(0.15, 1.45, -1.5);
      }
      cameraLerp.active = true;
    }

    /* ---------- LIGHTING ---------- */
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e1928, 1.25);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe8cc, 1.75);
    keyLight.position.set(4.5, 8.5, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    scene.add(keyLight);

    const deskBarLight = new THREE.PointLight(0xfff1d6, 1.6, 4.5);
    deskBarLight.position.set(0.35, 2.45, -2.6);
    scene.add(deskBarLight);

    const rgbLightA = new THREE.PointLight(0x6c5cff, 2.4, 7.5);
    rgbLightA.position.set(1.9, 2.3, -2.1);
    scene.add(rgbLightA);

    const rgbLightB = new THREE.PointLight(0x00d9ff, 1.8, 6.5);
    rgbLightB.position.set(-2.8, 2.7, -2.2);
    scene.add(rgbLightB);

    const bedsideLampLight = new THREE.PointLight(0xffb86c, 2.4, 5.5);
    bedsideLampLight.position.set(-3.95, 1.7, -0.35);
    scene.add(bedsideLampLight);

    /* ---------- PROCEDURAL TEXTURES & MATERIALS ---------- */
    const woodFloorTex = createWoodFloorTexture();
    const rugTex = createRugTexture();
    const slatTex = createSlatWallTexture();

    const mats = {};
    const makeMat = (name, color, roughness = 0.72, metalness = 0, extra = {}) => {
      mats[name] = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
      return mats[name];
    };

    mats.floor = new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.58, metalness: 0.08 });
    mats.slatWall = new THREE.MeshStandardMaterial({ map: slatTex, roughness: 0.68, metalness: 0.05 });
    mats.rug = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 });

    makeMat("wall", "#1c202c", 0.82);
    makeMat("wallSide", "#212636", 0.82);
    makeMat("dark", "#10131d", 0.5);
    makeMat("black", "#07090f", 0.3, 0.2);
    makeMat("wood", "#5e3e2d", 0.62);
    makeMat("woodLight", "#8c6144", 0.55);
    makeMat("fabric", "#2c344d", 0.85);
    makeMat("duvet", "#232a3e", 0.9);
    makeMat("pillow", "#e2e6f0", 0.85);
    makeMat("throwBlanket", "#4d5987", 0.9);
    makeMat("skin", "#d69a72", 0.62);
    makeMat("shirt", "#5b639c", 0.76);
    makeMat("pants", "#272d40", 0.8);
    makeMat("white", "#eef0f7", 0.42);
    makeMat("metal", "#646d82", 0.32, 0.75);
    makeMat("copper", "#c98553", 0.35, 0.65);
    makeMat("coffee", "#5a2d19", 0.25);
    makeMat("bread", "#c88b4b", 0.65);
    makeMat("breadCrust", "#8a512c", 0.7);
    makeMat("leaf", "#2e6f4e", 0.6);
    makeMat("leafDark", "#1f5038", 0.65);
    makeMat("terracotta", "#b78868", 0.7);

    function box(parent, name, position, size, mat, options = {}) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
      mesh.name = name;
      mesh.position.set(...position);
      mesh.castShadow = options.castShadow !== false;
      mesh.receiveShadow = options.receiveShadow !== false;
      if (options.rotation) mesh.rotation.set(...options.rotation);
      parent.add(mesh);
      return mesh;
    }

    function sphere(parent, name, position, scale, mat, segments = 16) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1, segments, Math.max(8, segments >> 1)),
        mat
      );
      mesh.name = name;
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function cylinder(parent, name, position, rt, rb, h, mat, segments = 16, options = {}) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), mat);
      mesh.name = name;
      mesh.position.set(...position);
      mesh.castShadow = options.castShadow !== false;
      if (options.rotation) mesh.rotation.set(...options.rotation);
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

    /* ---------- ROOM ARCHITECTURE ---------- */
    const room = new THREE.Group();
    room.name = "ModernStudioBedroom";
    scene.add(room);

    box(room, "Floor", [0, -0.12, 0], [10.4, 0.24, 9.4], mats.floor);
    box(room, "Back wall", [0, 2.55, -4.5], [10.4, 5.1, 0.22], mats.wall);
    box(room, "Left wall", [-5.0, 2.55, 0], [0.22, 5.1, 9.4], mats.wallSide);
    box(room, "Right wall", [5.0, 2.55, 0], [0.22, 5.1, 9.4], mats.wallSide);
    box(room, "Ceiling", [0, 5.12, 0], [10.4, 0.18, 9.4], mats.dark, { castShadow: false });

    // Acoustic wood slat accent panel behind desk
    box(room, "Acoustic slat wall", [0.45, 2.5, -4.36], [5.1, 4.7, 0.06], mats.slatWall);

    // Baseboards & ceiling architectural cove trim
    box(room, "Back baseboard", [0, 0.11, -4.35], [9.8, 0.2, 0.07], mats.dark);
    box(room, "Left baseboard", [-4.86, 0.11, 0], [0.07, 0.2, 8.9], mats.dark);
    box(room, "Right baseboard", [4.86, 0.11, 0], [0.07, 0.2, 8.9], mats.dark);

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0x8a5cff,
      emissive: 0x6b35ff,
      emissiveIntensity: 2.3,
    });
    box(room, "Back RGB cove", [0, 4.82, -4.35], [9.2, 0.04, 0.05], ledMat, { castShadow: false });
    box(room, "Left RGB cove", [-4.84, 4.82, 0], [0.05, 0.04, 8.6], ledMat, { castShadow: false });
    box(room, "Desk back RGB strip", [0.35, 1.32, -3.52], [4.3, 0.03, 0.03], ledMat, { castShadow: false });

    // Woven geometric area rug
    box(room, "Area rug", [0.15, 0.014, -0.35], [6.2, 0.028, 4.1], mats.rug, { castShadow: false });

    /* ---------- HEXAGONAL NANOLEAF WALL PANELS ---------- */
    const nanoGroup = group(room, "Nanoleaf panels", [3.65, 2.85, -4.34]);
    const nanoTiles = [];
    const hexCoords = [
      [0, 0],
      [0.44, 0.26],
      [0.44, -0.26],
      [-0.44, 0.26],
      [0.88, 0],
      [-0.44, -0.26],
    ];
    hexCoords.forEach(([hx, hy], idx) => {
      const tileMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x3b82f6,
        emissiveIntensity: 1.6,
        roughness: 0.25,
      });
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.045, 6), tileMat);
      hex.rotation.x = Math.PI / 2;
      hex.position.set(hx, hy, 0);
      hex.name = `Nano tile ${idx}`;
      nanoGroup.add(hex);
      nanoTiles.push(tileMat);
    });

    nanoGroup.userData.interaction = {
      id: "nanoleaf",
      hoverName: "RGB Hex Wall Panels (Click to cycle)",
      label: "WALL LIGHTING",
      title: "Geometric RGB Panels",
      getText: () =>
        `Synchronized ambient wall tiles running in ${RGB_MODES[rgbModeRef.current].label} mode.`,
      actionLabel: "Cycle Studio RGB",
      actionType: "cycle-rgb",
    };

    /* ---------- FLOATING DISPLAY SHELF + PROPS ---------- */
    const shelf = group(room, "Display shelf", [0.4, 3.35, -4.16]);
    box(shelf, "Shelf plank", [0, 0, 0], [3.6, 0.08, 0.52], mats.woodLight);
    box(shelf, "Shelf bracket L", [-1.45, -0.1, -0.15], [0.06, 0.14, 0.2], mats.black);
    box(shelf, "Shelf bracket R", [1.45, -0.1, -0.15], [0.06, 0.14, 0.2], mats.black);

    // Cinema Camera Prop on Shelf (nod to alphacast.id)
    const camProp = group(shelf, "Cinema camera prop", [-1.15, 0.14, 0.02]);
    box(camProp, "Cam body", [0, 0.08, 0], [0.34, 0.22, 0.22], mats.black);
    cylinder(camProp, "Cam lens", [0, 0.08, 0.17], 0.08, 0.08, 0.18, mats.metal, 18, {
      rotation: [Math.PI / 2, 0, 0],
    });
    box(camProp, "Cam top handle", [0, 0.23, 0], [0.22, 0.04, 0.06], mats.metal);
    camProp.userData.interaction = {
      id: "camera",
      hoverName: "Cinema Camera Prop",
      label: "PRODUCTION GEAR",
      title: "Master & Gimbal Camera",
      text: "A nod to Rama's hands-on broadcast and visual production experience at alphacast.id.",
      actionLabel: "View Work Experience",
      actionType: "jump:#experience",
    };

    // Stacked Books on Shelf
    box(shelf, "Book 1", [-0.25, 0.08, 0], [0.42, 0.07, 0.3], mats.shirt);
    box(shelf, "Book 2", [-0.22, 0.15, 0], [0.38, 0.07, 0.28], mats.terracotta);
    box(shelf, "Book 3", [-0.27, 0.22, 0], [0.34, 0.06, 0.26], mats.white);

    // Floating Glowing Holo Cube on Shelf
    const holoCube = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        emissive: 0x3b82f6,
        emissiveIntensity: 1.5,
        wireframe: true,
      })
    );
    holoCube.position.set(0.55, 0.24, 0.02);
    shelf.add(holoCube);

    // Mini Succulent Plant on Shelf
    cylinder(shelf, "Mini pot", [1.3, 0.12, 0.02], 0.12, 0.09, 0.16, mats.terracotta, 16);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = sphere(
        shelf,
        "Succulent leaf",
        [1.3 + Math.cos(a) * 0.06, 0.24, 0.02 + Math.sin(a) * 0.06],
        [0.055, 0.035, 0.09],
        mats.leaf,
        10
      );
      leaf.rotation.y = -a;
      leaf.rotation.x = 0.45;
    }

    /* ---------- WEATHER WINDOW (MANADO SKY) ---------- */
    const windowGroup = group(room, "Weather window", [-3.35, 2.6, -4.34]);
    box(windowGroup, "Window outer frame", [0, 0, 0], [2.75, 2.35, 0.16], mats.dark);
    box(windowGroup, "Window sill", [0, -1.2, 0.12], [2.95, 0.08, 0.28], mats.woodLight);

    const weatherCanvas = document.createElement("canvas");
    weatherCanvas.width = 512;
    weatherCanvas.height = 400;
    const weatherCtx = weatherCanvas.getContext("2d");
    const weatherTexture = new THREE.CanvasTexture(weatherCanvas);
    weatherTexture.colorSpace = THREE.SRGBColorSpace;

    const weatherScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 2.1),
      new THREE.MeshBasicMaterial({ map: weatherTexture })
    );
    weatherScreen.position.set(0, 0, 0.1);
    windowGroup.add(weatherScreen);

    box(windowGroup, "Window mullion V", [0, 0, 0.13], [0.045, 2.12, 0.04], mats.dark);
    box(windowGroup, "Window mullion H", [0, 0.25, 0.13], [2.52, 0.045, 0.04], mats.dark);

    let weatherState = {
      temp: "--",
      condition: "Loading weather...",
      humidity: "--",
      wind: "--",
    };

    function drawWeather() {
      if (!weatherCtx) return;
      const ctx = weatherCtx;
      const hour = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          hour12: false,
        }).format(new Date())
      );
      const night = hour < 6 || hour >= 18;
      const sky = ctx.createLinearGradient(0, 0, 0, 400);
      sky.addColorStop(0, night ? "#0b1126" : "#4b9cd3");
      sky.addColorStop(0.65, night ? "#1f254a" : "#9ed0e6");
      sky.addColorStop(1, night ? "#2d325a" : "#e8d5b7");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 512, 400);

      if (night) {
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        for (let s = 0; s < 24; s++) {
          ctx.fillRect((s * 79) % 500, (s * 43) % 210, 2.5, 2.5);
        }
      }

      ctx.fillStyle = night ? "#fef08a" : "#fde047";
      ctx.beginPath();
      ctx.arc(410, 78, 28, 0, Math.PI * 2);
      ctx.fill();

      // City skyline silhouette
      for (let i = 0; i < 9; i++) {
        const x = i * 62 - 8;
        const h = 75 + ((i * 37) % 85);
        ctx.fillStyle = night ? "#12172b" : "#3a5568";
        ctx.fillRect(x, 305 - h, 50, h);
        ctx.fillStyle = night ? "rgba(253, 224, 71, 0.72)" : "rgba(255,255,255,0.35)";
        for (let yy = 316 - h; yy < 298; yy += 18) {
          for (let xx = x + 8; xx < x + 42; xx += 14) {
            if ((xx + yy + i) % 3 !== 0) ctx.fillRect(xx, yy, 6, 8);
          }
        }
      }

      ctx.fillStyle = "rgba(8,10,18,0.82)";
      ctx.fillRect(0, 305, 512, 95);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px Arial";
      ctx.fillText("MANADO · INDONESIA", 22, 38);
      ctx.font = "bold 46px Arial";
      ctx.fillText(`${weatherState.temp}°C`, 22, 100);
      ctx.font = "20px Arial";
      ctx.fillText(weatherState.condition, 22, 134);
      ctx.font = "16px Arial";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(`Humidity ${weatherState.humidity}%   ·   Wind ${weatherState.wind} km/h`, 22, 344);
      ctx.fillStyle = "#93c5fd";
      ctx.font = "bold 22px Arial";
      ctx.fillText(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date()) + " WITA",
        22,
        378
      );
      weatherTexture.needsUpdate = true;
    }

    drawWeather();

    async function updateWeather() {
      try {
        const url =
          "https://api.open-meteo.com/v1/forecast?latitude=1.4748&longitude=124.8421&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FMakassar";
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const c = data.current;
        const labels = {
          0: "Clear sky",
          1: "Mostly clear",
          2: "Partly cloudy",
          3: "Overcast",
          45: "Fog",
          51: "Light drizzle",
          53: "Drizzle",
          61: "Light rain",
          63: "Rain",
          65: "Heavy rain",
          80: "Rain showers",
          95: "Thunderstorm",
        };
        weatherState = {
          temp: Math.round(c.temperature_2m),
          condition: labels[c.weather_code] || "Tropical breeze",
          humidity: c.relative_humidity_2m,
          wind: Math.round(c.wind_speed_10m),
        };
      } catch {
        weatherState.condition = "Manado Live Sky";
      }
      drawWeather();
    }
    updateWeather();
    const weatherTimer = window.setInterval(updateWeather, 10 * 60 * 1000);

    windowGroup.userData.interaction = {
      id: "window",
      hoverName: "Manado Sky Window",
      label: "LIVE ATMOSPHERE",
      title: "Manado Weather Window",
      getText: () =>
        `Real-time sky synced to Manado, North Sulawesi (${weatherState.temp}°C · ${weatherState.condition} · Humidity ${weatherState.humidity}%).`,
      actionLabel: "View Weather Telemetry",
      actionType: "jump:#weather-layout",
    };

    /* ---------- MODERN WORKSTATION DESK & DUAL MONITORS ---------- */
    const desk = group(room, "Workstation Desk", [0.45, 0, -2.9]);

    // Thick walnut desktop + steel frame legs + cable tray
    box(desk, "Desk top", [0, 1.34, 0], [4.9, 0.16, 1.5], mats.woodLight);
    box(desk, "Desk bevel trim", [0, 1.24, 0], [4.84, 0.06, 1.44], mats.dark);
    for (const x of [-2.18, 2.18]) {
      box(desk, "Desk leg frame", [x, 0.65, 0], [0.12, 1.28, 1.25], mats.dark);
      box(desk, "Desk leg accent", [x, 0.65, 0.56], [0.13, 1.2, 0.08], mats.metal);
    }
    // XL Stitched Desk Mat
    box(desk, "Desk mat", [-0.15, 1.425, 0.25], [2.7, 0.014, 0.92], mats.dark, { castShadow: false });
    // Monitor riser shelf
    box(desk, "Monitor riser", [-0.25, 1.49, -0.42], [2.9, 0.08, 0.42], mats.wood);

    // Main Ultrawide Monitor
    const monitor = group(desk, "Dual Monitor Setup", [-0.05, 1.55, -0.46]);
    box(monitor, "Main monitor body", [0, 0.62, 0], [2.22, 1.22, 0.09], mats.black);
    box(monitor, "Main monitor bezel", [0, 0.62, 0.05], [2.14, 1.14, 0.02], mats.metal);
    // Monitor light bar
    box(monitor, "Monitor light bar", [0, 1.25, 0.09], [1.1, 0.045, 0.08], mats.dark);
    box(
      monitor,
      "Light bar LED",
      [0, 1.225, 0.1],
      [1.0, 0.012, 0.04],
      new THREE.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffe4b5, emissiveIntensity: 2.0 }),
      { castShadow: false }
    );

    const codeCanvas = document.createElement("canvas");
    codeCanvas.width = 640;
    codeCanvas.height = 360;
    const codeCtx = codeCanvas.getContext("2d");
    const codeTexture = new THREE.CanvasTexture(codeCanvas);
    codeTexture.colorSpace = THREE.SRGBColorSpace;
    const codeScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.06, 1.06),
      new THREE.MeshBasicMaterial({ map: codeTexture })
    );
    codeScreen.position.set(0, 0.62, 0.066);
    monitor.add(codeScreen);

    function drawCode(cursorOn = true) {
      if (!codeCtx) return;
      const c = codeCtx;
      c.fillStyle = "#0e1420";
      c.fillRect(0, 0, 640, 360);
      c.fillStyle = "#182132";
      c.fillRect(0, 0, 640, 32);
      c.fillStyle = "#f87171";
      c.fillRect(16, 12, 8, 8);
      c.fillStyle = "#fbbf24";
      c.fillRect(32, 12, 8, 8);
      c.fillStyle = "#34d399";
      c.fillRect(48, 12, 8, 8);
      c.fillStyle = "#e2e8f0";
      c.font = "14px Arial";
      c.fillText("InteractiveRoom3D.jsx — Rama Studio", 74, 21);

      c.font = "13px monospace";
      const lines = [
        "import * as THREE from 'three';",
        "const studio = createModernRoom({",
        "  monitors: 'dual-screen',",
        "  lighting: 'architectural-rgb',",
        "  weather: 'manado-live'",
        "});",
        "",
        "function animate(t) {",
        "  character.breathe(t);",
        "  character.drinkCoffee(t);",
        "  nanoleaf.pulseRGB(t);",
        "}",
        "",
        `renderer.render(scene, camera);${cursorOn ? " ▌" : ""}`,
      ];
      lines.forEach((line, i) => {
        const y = 62 + i * 20;
        c.fillStyle = "#64748b";
        c.fillText(String(i + 1).padStart(2, " "), 16, y);
        c.fillStyle =
          line.includes("import") || line.includes("const") || line.includes("function")
            ? "#c084fc"
            : line.includes("'")
              ? "#34d399"
              : "#e2e8f0";
        c.fillText(line, 48, y);
      });
      codeTexture.needsUpdate = true;
    }
    drawCode();

    cylinder(monitor, "Monitor arm", [0, -0.05, -0.04], 0.065, 0.09, 0.28, mats.metal);

    // Secondary Vertical Side Monitor
    const sideMon = group(monitor, "Side vertical monitor", [-1.42, 0.64, 0.14]);
    sideMon.rotation.y = 0.32;
    box(sideMon, "Side monitor body", [0, 0, 0], [0.68, 1.12, 0.07], mats.black);
    const sideCanvas = document.createElement("canvas");
    sideCanvas.width = 256;
    sideCanvas.height = 420;
    const sideCtx = sideCanvas.getContext("2d");
    const sideTex = new THREE.CanvasTexture(sideCanvas);
    sideTex.colorSpace = THREE.SRGBColorSpace;
    const sideScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 1.04),
      new THREE.MeshBasicMaterial({ map: sideTex })
    );
    sideScreen.position.z = 0.042;
    sideMon.add(sideScreen);

    function drawSideMonitor(t = 0) {
      if (!sideCtx) return;
      sideCtx.fillStyle = "#0b101b";
      sideCtx.fillRect(0, 0, 256, 420);
      sideCtx.fillStyle = "#60a5fa";
      sideCtx.font = "bold 16px monospace";
      sideCtx.fillText("SYSTEM TELEMETRY", 18, 34);
      sideCtx.fillStyle = "#34d399";
      sideCtx.font = "13px monospace";
      sideCtx.fillText("● GPU: 48°C  RENDER OK", 18, 66);
      sideCtx.fillText("● SHADER: CRT WARP", 18, 90);
      sideCtx.fillText("● AUDIO: LO-FI STREAM", 18, 114);

      // Animated equalizer bars
      for (let b = 0; b < 10; b++) {
        const bh = 24 + Math.abs(Math.sin(t * 3.5 + b * 0.7)) * 95;
        sideCtx.fillStyle = b % 2 === 0 ? "#60a5fa" : "#a855f7";
        sideCtx.fillRect(20 + b * 22, 260 - bh, 14, bh);
      }

      sideCtx.fillStyle = "#94a3b8";
      sideCtx.font = "12px monospace";
      sideCtx.fillText("> git push origin main", 18, 315);
      sideCtx.fillText("> vite build: 1.2s", 18, 340);
      sideCtx.fillStyle = "#f8fafc";
      sideCtx.fillText("STATUS: CREATING", 18, 380);
      sideTex.needsUpdate = true;
    }
    drawSideMonitor(0);

    monitor.userData.interaction = {
      id: "monitor",
      hoverName: "Dual-Screen Workstation",
      label: "WORKSTATION",
      title: "Dual-Monitor Coding Setup",
      text: "Ultrawide primary editor paired with a vertical live telemetry & audio monitor. Jump to Selected Projects to explore Rama's web builds.",
      actionLabel: "Open Coding Projects",
      actionType: "jump:#coding",
    };

    /* ---------- STUDIO SPEAKERS, MIC & HEADPHONE STAND ---------- */
    for (const sx of [-1.85, 1.22]) {
      const spk = group(desk, `Studio speaker ${sx}`, [sx, 1.66, -0.35]);
      spk.rotation.y = sx < 0 ? 0.25 : -0.25;
      box(spk, "Speaker cabinet", [0, 0, 0], [0.28, 0.42, 0.26], mats.black);
      cylinder(spk, "Woofer", [0, -0.06, 0.132], 0.085, 0.085, 0.02, mats.copper, 18, {
        rotation: [Math.PI / 2, 0, 0],
      });
      cylinder(spk, "Tweeter", [0, 0.11, 0.132], 0.038, 0.038, 0.02, mats.metal, 14, {
        rotation: [Math.PI / 2, 0, 0],
      });
    }

    // Podcast Mic on Boom Arm
    const micGroup = group(desk, "Creator Mic", [-1.95, 1.44, 0.48]);
    cylinder(micGroup, "Mic clamp", [0, 0.04, 0], 0.06, 0.06, 0.08, mats.metal, 12);
    const arm1 = box(micGroup, "Mic arm 1", [0.16, 0.34, -0.04], [0.04, 0.62, 0.04], mats.dark, {
      rotation: [0, 0, -0.45],
    });
    void arm1;
    cylinder(micGroup, "Mic capsule", [0.36, 0.62, 0.04], 0.065, 0.065, 0.18, mats.metal, 16, {
      rotation: [0.35, 0, -0.35],
    });

    // Headphone Stand + Headphones
    const hpStand = group(desk, "Headphone stand", [1.38, 1.44, 0.34]);
    cylinder(hpStand, "Stand base", [0, 0.02, 0], 0.14, 0.14, 0.03, mats.dark, 18);
    cylinder(hpStand, "Stand stem", [0, 0.24, 0], 0.02, 0.02, 0.44, mats.metal, 12);
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 20, Math.PI), mats.dark);
    hpBand.position.set(0, 0.42, 0);
    hpStand.add(hpBand);
    cylinder(hpStand, "Ear cup L", [-0.11, 0.35, 0], 0.065, 0.065, 0.05, mats.fabric, 14, {
      rotation: [0, 0, Math.PI / 2],
    });
    cylinder(hpStand, "Ear cup R", [0.11, 0.35, 0], 0.065, 0.065, 0.05, mats.fabric, 14, {
      rotation: [0, 0, Math.PI / 2],
    });

    /* ---------- KEYBOARD & MOUSE ---------- */
    const keyboard = group(desk, "Keyboard", [-0.05, 1.45, 0.34]);
    box(keyboard, "Keyboard frame", [0, 0, 0], [1.36, 0.06, 0.42], mats.black);
    const keyMat = new THREE.MeshStandardMaterial({
      color: 0xb8c2dc,
      emissive: 0x3b4b82,
      emissiveIntensity: 0.55,
    });
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 14; col++) {
        box(
          keyboard,
          "Keycap",
          [-0.61 + col * 0.094, 0.04, -0.14 + row * 0.092],
          [0.072, 0.032, 0.064],
          keyMat,
          { castShadow: false }
        );
      }
    }

    const mouse = group(desk, "Mouse", [0.95, 1.46, 0.34]);
    sphere(mouse, "Mouse body", [0, 0, 0], [0.15, 0.085, 0.21], mats.dark);
    box(mouse, "Mouse RGB line", [0, 0.065, 0], [0.018, 0.012, 0.26], ledMat, { castShadow: false });

    /* ---------- FLAGSHIP TEMPERED-GLASS RGB GAMING PC ---------- */
    const pc = group(desk, "RGB gaming PC", [1.92, 1.43, -0.22]);
    box(pc, "PC chassis", [0, 0.66, 0], [0.74, 1.32, 0.86], mats.black);
    // Interior hardware visible through glass
    box(pc, "Motherboard", [-0.26, 0.66, -0.05], [0.05, 0.96, 0.66], mats.dark);
    box(pc, "GPU card", [-0.04, 0.52, 0.05], [0.36, 0.1, 0.56], mats.metal);
    box(pc, "GPU RGB bar", [0.15, 0.52, 0.05], [0.02, 0.04, 0.48], ledMat, { castShadow: false });
    cylinder(pc, "AIO cooler pump", [-0.14, 0.84, 0.02], 0.11, 0.11, 0.08, mats.metal, 20, {
      rotation: [0, 0, Math.PI / 2],
    });
    const aioRing = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 24), ledMat);
    aioRing.rotation.y = Math.PI / 2;
    aioRing.position.set(-0.095, 0.84, 0.02);
    pc.add(aioRing);

    // Side & front tinted glass panels
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x1b2436,
      transparent: true,
      opacity: 0.42,
      metalness: 0.4,
      roughness: 0.15,
    });
    box(pc, "PC front glass", [0, 0.66, 0.435], [0.68, 1.22, 0.02], glassMat);

    const fanRings = [];
    const fanBlades = [];
    for (let i = 0; i < 3; i++) {
      const y = 1.06 - i * 0.36;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.018, 8, 28),
        new THREE.MeshStandardMaterial({
          color: 0x42d9ff,
          emissive: 0x22aaff,
          emissiveIntensity: 2.5,
        })
      );
      ring.position.set(0, y, 0.452);
      pc.add(ring);
      fanRings.push(ring);

      const rotor = group(pc, `Fan rotor ${i}`, [0, y, 0.455]);
      for (let b = 0; b < 4; b++) {
        const blade = box(rotor, "Fan blade", [0, 0.055, 0], [0.045, 0.11, 0.016], mats.metal, {
          castShadow: false,
        });
        blade.rotation.z = (b * Math.PI) / 2;
      }
      sphere(rotor, "Fan hub", [0, 0, 0.012], [0.042, 0.042, 0.022], mats.white, 12);
      fanBlades.push(rotor);
    }

    pc.userData.interaction = {
      id: "pc",
      hoverName: "Tempered Glass Gaming PC (Click to cycle RGB)",
      label: "CUSTOM RIG",
      title: "Flagship RGB Gaming PC",
      getText: () =>
        `Liquid-cooled workstation running ${RGB_MODES[rgbModeRef.current].label} illumination. Click to cycle studio colors.`,
      actionLabel: "Cycle RGB Lighting",
      actionType: "cycle-rgb",
    };

    /* ---------- COFFEE MUG & SNACK PLATE ---------- */
    const coffee = group(desk, "Coffee cup", [-1.58, 1.46, 0.3]);
    cylinder(coffee, "Coffee cup", [0, 0.12, 0], 0.14, 0.11, 0.24, mats.white, 20);
    cylinder(coffee, "Coffee surface", [0, 0.245, 0], 0.125, 0.125, 0.012, mats.coffee, 20);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.024, 8, 18, Math.PI), mats.white);
    handle.position.set(0.15, 0.13, 0);
    handle.rotation.z = Math.PI / 2;
    coffee.add(handle);
    cylinder(coffee, "Saucer", [0, -0.015, 0], 0.2, 0.2, 0.025, mats.white, 24);

    const steamMat = new THREE.MeshBasicMaterial({
      color: 0xe8edf7,
      transparent: true,
      opacity: 0.42,
    });
    const steam = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 12), steamMat);
      s.position.set((i - 1) * 0.055, 0.38 + i * 0.04, 0);
      coffee.add(s);
      steam.push(s);
    }

    coffee.userData.interaction = {
      id: "coffee",
      hoverName: "Hot Coffee (Click for a sip)",
      label: "COFFEE BREAK",
      title: "Coffee Break",
      text: "Clicking the coffee mug triggers Rama's reach, lift, and drinking animation!",
      actionLabel: "Take Another Sip",
      actionType: "drink-coffee",
    };

    const bread = group(desk, "Snack plate", [-1.08, 1.44, 0.36]);
    cylinder(bread, "Ceramic plate", [0, 0.015, 0], 0.28, 0.24, 0.026, mats.white, 24);
    const loaf = sphere(bread, "Bread loaf", [0, 0.09, 0], [0.22, 0.1, 0.13], mats.bread, 16);
    loaf.rotation.z = -0.12;
    box(bread, "Bread crust", [0, 0.175, 0], [0.19, 0.016, 0.03], mats.breadCrust, { castShadow: false });
    bread.userData.interaction = {
      id: "bread",
      hoverName: "Desk Pastry",
      label: "DESK SNACK",
      title: "Late-Night Fuel",
      text: "Warm pastry on a ceramic plate keeping the coding session fueled.",
    };

    /* ---------- COZY PLATFORM BED + BEDSIDE LAMP + CORNER PLANT ---------- */
    const bed = group(room, "Modern platform bed", [-3.3, 0, 1.55]);
    box(bed, "Bed frame base", [0, 0.2, 0], [2.75, 0.34, 3.7], mats.wood);
    box(bed, "Headboard", [-1.25, 0.85, 0], [0.18, 1.35, 3.7], mats.slatWall);
    box(bed, "Mattress", [0.08, 0.52, 0], [2.42, 0.32, 3.45], mats.white);
    box(bed, "Duvet", [0.35, 0.62, 0], [1.9, 0.2, 3.48], mats.duvet);
    box(bed, "Throw blanket", [0.85, 0.74, 0], [0.75, 0.06, 3.5], mats.throwBlanket);
    // Pillows
    sphere(bed, "Pillow 1", [-0.78, 0.78, -0.78], [0.32, 0.14, 0.56], mats.pillow, 14);
    sphere(bed, "Pillow 2", [-0.78, 0.78, 0.78], [0.32, 0.14, 0.56], mats.pillow, 14);

    // Nightstand + Interactive Glowing Bedside Lamp
    const nightstand = group(room, "Nightstand", [-4.1, 0, -0.82]);
    box(nightstand, "Table body", [0, 0.45, 0], [0.9, 0.88, 0.88], mats.wood);
    box(nightstand, "Drawer front", [0.46, 0.6, 0], [0.04, 0.28, 0.74], mats.woodLight);
    box(nightstand, "Drawer handle", [0.49, 0.6, 0], [0.03, 0.04, 0.22], mats.metal);

    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfff3db,
      emissive: 0xffb347,
      emissiveIntensity: 1.5,
      roughness: 0.4,
    });
    cylinder(nightstand, "Lamp base", [0, 0.94, 0], 0.13, 0.16, 0.1, mats.dark, 16);
    cylinder(nightstand, "Lamp stem", [0, 1.12, 0], 0.03, 0.03, 0.34, mats.metal, 12);
    cylinder(nightstand, "Lamp shade", [0, 1.38, 0], 0.18, 0.26, 0.32, lampShadeMat, 20);

    nightstand.userData.interaction = {
      id: "lamp",
      hoverName: "Bedside Lamp (Click to toggle)",
      label: "AMBIENT LIGHT",
      title: "Warm Bedside Lamp",
      getText: () =>
        `Bedside lamp is currently ${lampOnRef.current ? "ON" : "OFF"}. Click to toggle cozy warm room illumination.`,
      actionLabel: "Toggle Lamp",
      actionType: "toggle-lamp",
    };

    // Corner Potted Monstera Plant
    const cornerPlant = group(room, "Corner plant", [-4.2, 0, 3.85]);
    cylinder(cornerPlant, "Fluted planter", [0, 0.32, 0], 0.36, 0.28, 0.64, mats.white, 20);
    cylinder(cornerPlant, "Soil", [0, 0.62, 0], 0.32, 0.32, 0.04, mats.dark, 16);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const stemH = 0.75 + (i % 3) * 0.22;
      const leaf = sphere(
        cornerPlant,
        `Monstera leaf ${i}`,
        [Math.cos(a) * 0.32, stemH, Math.sin(a) * 0.32],
        [0.24, 0.03, 0.32],
        i % 2 === 0 ? mats.leaf : mats.leafDark,
        12
      );
      leaf.rotation.y = -a;
      leaf.rotation.z = 0.45;
    }

    /* ---------- GAMING CHAIR & CHARACTER ---------- */
    const seatAnchor = new THREE.Vector3(0.45, 0, -1.62);
    const chair = group(room, "Gaming chair", [seatAnchor.x, 0, seatAnchor.z]);
    box(chair, "Chair pedestal", [0, 0.42, 0], [0.18, 0.78, 0.18], mats.metal);
    cylinder(chair, "Chair gas lift", [0, 0.72, 0], 0.11, 0.11, 0.42, mats.black, 16);
    box(chair, "Chair seat cushion", [0, 0.91, 0], [1.0, 0.22, 0.9], mats.fabric);
    box(chair, "Chair backrest", [0, 1.58, 0.37], [0.94, 1.35, 0.24], mats.fabric, {
      rotation: [-0.08, 0, 0],
    });
    box(chair, "Chair back center", [0, 1.58, 0.235], [0.52, 1.05, 0.035], mats.shirt);
    for (const side of [-1, 1]) {
      box(chair, "Chair side bolster", [side * 0.39, 1.58, 0.19], [0.13, 1.08, 0.23], mats.dark, {
        rotation: [-0.08, 0, side * -0.08],
      });
      box(chair, "Chair arm support", [side * 0.57, 1.15, -0.03], [0.12, 0.1, 0.56], mats.black);
      box(chair, "Chair arm post", [side * 0.57, 1.02, 0.02], [0.09, 0.28, 0.1], mats.metal);
      cylinder(chair, "Chair wheel stem", [side * 0.38, 0.12, 0], 0.035, 0.035, 0.18, mats.metal, 10);
      box(chair, "Chair wheel", [side * 0.38, 0.055, 0], [0.16, 0.09, 0.12], mats.black);
    }
    box(chair, "Chair head cushion", [0, 2.12, 0.25], [0.48, 0.32, 0.18], mats.dark);

    const character = group(room, "Seated character", [seatAnchor.x, 0, seatAnchor.z - 0.02]);
    const body = group(character, "Character body", [0, 0, 0]);
    box(body, "Pelvis", [0, 1.02, 0], [0.56, 0.3, 0.42], mats.pants);
    const torso = box(body, "Torso", [0, 1.43, 0.015], [0.72, 0.72, 0.42], mats.shirt);
    torso.rotation.x = -0.045;
    box(body, "Hoodie collar", [0, 1.79, 0.07], [0.52, 0.14, 0.3], mats.shirt);
    cylinder(body, "Neck", [0, 1.86, -0.015], 0.12, 0.12, 0.18, mats.skin, 12);

    const headPivot = group(body, "Head pivot", [0, 1.98, -0.035]);
    sphere(headPivot, "Head", [0, 0.17, 0], [0.34, 0.39, 0.31], mats.skin, 20);
    sphere(headPivot, "Hair", [0, 0.39, 0.045], [0.35, 0.19, 0.32], mats.dark, 16);
    box(headPivot, "Front hair fringe", [0, 0.31, -0.245], [0.48, 0.12, 0.12], mats.dark);

    const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf8f5ed, roughness: 0.4 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1b202a, roughness: 0.35 });
    const eyes = [];
    for (const x of [-0.12, 0.12]) {
      const eye = sphere(headPivot, "Eye", [x, 0.19, -0.275], [0.055, 0.045, 0.025], eyeWhite, 12);
      sphere(headPivot, "Pupil", [x, 0.19, -0.299], [0.022, 0.027, 0.012], pupilMat, 10);
      box(headPivot, "Eyebrow", [x, 0.27, -0.282], [0.085, 0.018, 0.018], mats.dark);
      eyes.push(eye);
    }
    const mouth = box(headPivot, "Mouth", [0, 0.075, -0.286], [0.09, 0.018, 0.012], mats.breadCrust, {
      castShadow: false,
    });

    for (const side of [-1, 1]) {
      box(body, "Upper leg", [side * 0.2, 0.98, -0.32], [0.29, 0.27, 0.72], mats.pants);
      box(body, "Lower leg", [side * 0.2, 0.48, -0.6], [0.27, 0.68, 0.27], mats.pants);
      box(body, "Shoe", [side * 0.2, 0.12, -0.72], [0.3, 0.18, 0.42], mats.black);
    }

    const arms = [];
    function createArmSegment(name, width, mat) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 1, width), mat);
      mesh.name = name;
      mesh.castShadow = true;
      body.add(mesh);
      return mesh;
    }
    function createArmRig(side) {
      return {
        side,
        shoulder: new THREE.Vector3(side * 0.39, 1.69, -0.04),
        upperArm: createArmSegment(`Upper arm ${side}`, 0.19, mats.shirt),
        forearm: createArmSegment(`Forearm ${side}`, 0.15, mats.skin),
        hand: sphere(body, "Arm hand", [0, 0, 0], [0.12, 0.075, 0.13], mats.skin, 12),
      };
    }
    arms.push(createArmRig(-1), createArmRig(1));

    const heldCup = group(body, "Held coffee cup");
    cylinder(heldCup, "Held cup body", [0, 0.12, 0], 0.14, 0.11, 0.24, mats.white, 20);
    cylinder(heldCup, "Held coffee surface", [0, 0.245, 0], 0.125, 0.125, 0.012, mats.coffee, 20);
    const heldHandle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 18, Math.PI), mats.white);
    heldHandle.position.set(0.15, 0.13, 0);
    heldHandle.rotation.z = Math.PI / 2;
    heldCup.add(heldHandle);
    heldCup.visible = false;

    /* ---------- FRAMED STUDIO POSTER (RIGHT WALL) ---------- */
    const poster = group(room, "Wall poster", [4.84, 2.7, -1.6]);
    poster.rotation.y = -Math.PI / 2;
    box(poster, "Poster frame", [0, 0, 0], [1.7, 2.05, 0.08], mats.black);
    const posterText = document.createElement("canvas");
    posterText.width = 256;
    posterText.height = 320;
    const pctx = posterText.getContext("2d");
    pctx.fillStyle = "#161d31";
    pctx.fillRect(0, 0, 256, 320);
    pctx.strokeStyle = "#60a5fa";
    pctx.lineWidth = 4;
    pctx.strokeRect(16, 16, 224, 288);
    pctx.fillStyle = "#93c5fd";
    pctx.font = "bold 32px Arial";
    pctx.fillText("CREATE", 34, 128);
    pctx.fillStyle = "#c084fc";
    pctx.font = "bold 28px Arial";
    pctx.fillText("BUILD", 34, 168);
    pctx.fillStyle = "#ffffff";
    pctx.font = "15px Arial";
    pctx.fillText("IDEAS INTO REALITY", 34, 214);
    const posterTex = new THREE.CanvasTexture(posterText);
    posterTex.colorSpace = THREE.SRGBColorSpace;
    const posterPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.82),
      new THREE.MeshBasicMaterial({ map: posterTex })
    );
    posterPlane.position.z = 0.048;
    poster.add(posterPlane);

    poster.userData.interaction = {
      id: "poster",
      hoverName: "Studio Manifesto Poster",
      label: "MANIFESTO",
      title: "Create. Build. Ship.",
      text: "Turning curiosity into interactive digital experiences — from camera production to 3D web engineering.",
    };

    /* ---------- AMBIENT FLOATING DUST PARTICLES ---------- */
    const dustCount = 90;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 8.6;
      dustPos[i * 3 + 1] = 0.5 + Math.random() * 4.0;
      dustPos[i * 3 + 2] = -3.8 + Math.random() * 6.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.036, transparent: true, opacity: 0.45 });
    const dust = new THREE.Points(dustGeo, dustMat);
    room.add(dust);

    /* ---------- COFFEE & TYPING ANIMATIONS ---------- */
    let coffeeActionActive = false;
    let coffeeActionStart = 0;
    let nextCoffeeAction = 14;
    let latestElapsed = 0;

    const coffeeArm = arms[0];
    const typingArm = arms[1];
    const direction = new THREE.Vector3();

    const restWrist = new THREE.Vector3(-0.48, 1.49, -0.82);
    const restElbow = new THREE.Vector3(-0.49, 1.57, -0.43);
    const reachWrist = new THREE.Vector3(-1.42, 1.48, -0.78);
    const reachElbow = new THREE.Vector3(-0.95, 1.55, -0.42);
    const mouthWrist = new THREE.Vector3(-0.2, 1.82, -0.39);
    const mouthElbow = new THREE.Vector3(-0.58, 1.72, -0.35);
    const rightRestWrist = new THREE.Vector3(0.48, 1.49, -0.82);
    const rightRestElbow = new THREE.Vector3(0.49, 1.57, -0.43);

    const smoothCoffee = (a, b, t) => {
      const x = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
      return x * x * (3 - 2 * x);
    };

    const positionArmSegment = (mesh, start, end) => {
      direction.subVectors(end, start);
      const length = direction.length();
      mesh.position.copy(start).add(end).multiplyScalar(0.5);
      mesh.scale.set(1, length, 1);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    };

    const updateArm = (rig, elbowPos, wristPos) => {
      positionArmSegment(rig.upperArm, rig.shoulder, elbowPos);
      positionArmSegment(rig.forearm, elbowPos, wristPos);
      rig.hand.position.copy(wristPos);
      rig.hand.quaternion.identity();
    };

    function triggerCoffeeDrink() {
      if (!coffeeActionActive) {
        coffeeActionStart = latestElapsed;
        coffeeActionActive = true;
      }
    }

    function animateCoffee(t) {
      if (!coffeeActionActive) {
        updateArm(coffeeArm, restElbow, restWrist);
        heldCup.visible = false;
        coffee.visible = true;
        return 0;
      }
      const elapsed = t - coffeeActionStart;
      const wristPos = new THREE.Vector3();
      const elbowPos = new THREE.Vector3();

      if (elapsed < 1.8) {
        const phase = smoothCoffee(0, 1.8, elapsed);
        wristPos.copy(restWrist).lerp(reachWrist, phase);
        elbowPos.copy(restElbow).lerp(reachElbow, phase);
      } else if (elapsed < 3.2) {
        const phase = smoothCoffee(1.8, 3.2, elapsed);
        wristPos.copy(reachWrist).lerp(mouthWrist, phase);
        elbowPos.copy(reachElbow).lerp(mouthElbow, phase);
      } else if (elapsed < 6.5) {
        wristPos.copy(mouthWrist);
        elbowPos.copy(mouthElbow);
      } else if (elapsed < 8.0) {
        const phase = smoothCoffee(6.5, 8.0, elapsed);
        wristPos.copy(mouthWrist).lerp(reachWrist, phase);
        elbowPos.copy(mouthElbow).lerp(reachElbow, phase);
      } else {
        const phase = smoothCoffee(8.0, 9.5, elapsed);
        wristPos.copy(reachWrist).lerp(restWrist, phase);
        elbowPos.copy(reachElbow).lerp(restElbow, phase);
      }

      updateArm(coffeeArm, elbowPos, wristPos);
      const holding = elapsed >= 1.8 && elapsed < 8.0;
      heldCup.visible = holding;
      coffee.visible = !holding;
      heldCup.position.set(wristPos.x, wristPos.y - 0.05, wristPos.z - 0.025);

      const drinkAmount = smoothCoffee(3.2, 3.7, elapsed) * (1 - smoothCoffee(6.0, 6.5, elapsed));
      heldCup.rotation.set(-drinkAmount * 0.16, 0, -drinkAmount * 0.035);

      if (elapsed >= 9.5) {
        coffeeActionActive = false;
        heldCup.visible = false;
        coffee.visible = true;
        updateArm(coffeeArm, restElbow, restWrist);
      }
      return drinkAmount;
    }

    function animateTyping(t) {
      const movement = Math.sin(t * 5.2) * 0.018;
      const typingWrist = rightRestWrist.clone();
      typingWrist.y += movement;
      const typingElbow = rightRestElbow.clone();
      typingElbow.y += movement * 0.35;
      updateArm(typingArm, typingElbow, typingWrist);
    }

    updateArm(coffeeArm, restElbow, restWrist);
    updateArm(typingArm, rightRestElbow, rightRestWrist);

    /* ---------- RAYCASTING INTERACTIONS ---------- */
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const interactableGroups = [
      monitor,
      coffee,
      bread,
      pc,
      windowGroup,
      poster,
      nanoGroup,
      camProp,
      nightstand,
    ];
    let pointerDownXY = { x: 0, y: 0 };

    function findInteractionOwner(obj) {
      let cur = obj;
      while (cur) {
        if (cur.userData?.interaction) return cur.userData.interaction;
        cur = cur.parent;
      }
      return null;
    }

    function castAt(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointer.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactableGroups, true);
      for (const hit of hits) {
        const meta = findInteractionOwner(hit.object);
        if (meta) return meta;
      }
      return null;
    }

    const onCanvasPointerDown = (e) => {
      cameraLerp.active = false;
      pointerDownXY = { x: e.clientX, y: e.clientY };
    };

    const onCanvasPointerMove = (e) => {
      const meta = castAt(e.clientX, e.clientY);
      renderer.domElement.style.cursor = meta ? "pointer" : "grab";
      setHoverLabel(meta ? meta.hoverName : "");
    };

    const onCanvasPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y);
      if (dist > 7) return;
      const meta = castAt(e.clientX, e.clientY);
      if (!meta) return;

      if (meta.id === "coffee") triggerCoffeeDrink();
      if (meta.id === "pc" || meta.id === "nanoleaf") {
        setRgbModeIndex((prev) => (prev + 1) % RGB_MODES.length);
      }
      if (meta.id === "lamp") {
        setLampOn((prev) => !prev);
      }

      setInfoState({
        visible: true,
        label: meta.label,
        title: meta.title,
        text: meta.getText ? meta.getText() : meta.text,
        actionLabel: meta.actionLabel || null,
        actionType: meta.actionType || null,
      });
    };

    renderer.domElement.addEventListener("pointerdown", onCanvasPointerDown);
    renderer.domElement.addEventListener("pointermove", onCanvasPointerMove);
    renderer.domElement.addEventListener("pointerup", onCanvasPointerUp);

    /* ---------- RENDER LIFECYCLE ---------- */
    let isVisible = true;
    let raf = 0;
    const timer = new THREE.Timer();
    let lastCursorBlink = true;
    let lastSideDraw = 0;

    const resize = () => {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      if (firstPersonActive) camera.fov = getFirstPersonFov();
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(viewer);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      timer.update();
      const t = timer.getElapsed();
      latestElapsed = t;

      if (cameraLerp.active && !firstPersonActive) {
        camera.position.lerp(cameraLerp.pos, 0.08);
        controls.target.lerp(cameraLerp.target, 0.08);
        if (
          camera.position.distanceTo(cameraLerp.pos) < 0.02 &&
          controls.target.distanceTo(cameraLerp.target) < 0.02
        ) {
          cameraLerp.active = false;
        }
      }

      if (!firstPersonActive) controls.update();

      const cursorOn = Math.floor(t * 2) % 2 === 0;
      if (cursorOn !== lastCursorBlink) {
        lastCursorBlink = cursorOn;
        drawCode(cursorOn);
      }

      if (t - lastSideDraw > 0.14) {
        lastSideDraw = t;
        drawSideMonitor(t);
      }

      // Holo cube shelf spin
      holoCube.rotation.y = t * 0.9;
      holoCube.rotation.x = t * 0.45;
      holoCube.position.y = 0.25 + Math.sin(t * 2) * 0.025;

      // Character animation
      const breathing = Math.sin(t * 2.1) * 0.012;
      body.position.y = breathing;
      torso.scale.y = 1 + breathing * 0.12;
      headPivot.rotation.y = Math.sin(t * 0.65) * 0.045;
      headPivot.rotation.x = Math.sin(t * 0.9) * 0.018;

      const blinkCycle = t % 4.7;
      const blink = blinkCycle > 4.48 ? Math.sin(((blinkCycle - 4.48) / 0.22) * Math.PI) : 0;
      eyes.forEach((eye) => {
        eye.scale.y = Math.max(0.004, 0.045 * (1 - blink * 0.94));
      });

      const drinkAmount = animateCoffee(t);
      mouth.scale.x = 1 + drinkAmount * 0.18;
      mouth.scale.y = 1 + drinkAmount * 0.5;
      animateTyping(t);

      if (t > nextCoffeeAction && !coffeeActionActive) {
        triggerCoffeeDrink();
        nextCoffeeAction = t + 24 + Math.random() * 14;
      }

      fanBlades.forEach((fan, i) => {
        fan.rotation.z = t * (i % 2 ? -5 : 5);
      });

      const rgbPreset = RGB_MODES[rgbModeRef.current];
      if (rgbPreset.id === "rainbow") {
        fanRings.forEach((ring, i) => {
          ring.material.emissive.setHSL((t * 0.12 + i * 0.22) % 1, 0.9, 0.55);
        });
        nanoTiles.forEach((tile, i) => {
          tile.emissive.setHSL((t * 0.09 + i * 0.12) % 1, 0.85, 0.55);
        });
        ledMat.emissive.setHSL((t * 0.08) % 1, 0.85, 0.52);
        rgbLightA.color.setHSL((t * 0.08) % 1, 0.85, 0.55);
      } else {
        fanRings.forEach((ring) => {
          ring.material.emissive.setHex(rgbPreset.hex);
        });
        nanoTiles.forEach((tile) => {
          tile.emissive.setHex(rgbPreset.hex);
        });
        ledMat.emissive.setHex(rgbPreset.hex);
        rgbLightA.color.setHex(rgbPreset.hex);
      }

      // Bedside lamp state
      bedsideLampLight.intensity = lampOnRef.current ? 2.4 : 0;
      lampShadeMat.emissiveIntensity = lampOnRef.current ? 1.5 : 0.05;

      steam.forEach((s, i) => {
        s.position.y = 0.34 + ((t * 0.18 + i * 0.22) % 0.42);
        s.position.x = Math.sin(t * 1.5 + i) * 0.035;
        s.material.opacity = 0.35 * (1 - ((t * 0.18 + i * 0.22) % 0.42) / 0.42);
      });

      dust.rotation.y = Math.sin(t * 0.1) * 0.08;
      dust.position.y = Math.sin(t * 0.4) * 0.06;

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    apiRef.current = {
      applyCameraPreset,
      triggerCoffeeDrink,
    };

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(weatherTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onCanvasPointerDown);
      renderer.domElement.removeEventListener("pointermove", onCanvasPointerMove);
      renderer.domElement.removeEventListener("pointerup", onCanvasPointerUp);
      woodFloorTex.dispose();
      rugTex.dispose();
      slatTex.dispose();
      controls.dispose();
      renderer.dispose();
      mount.replaceChildren();
      apiRef.current = null;
    };
  }, [isOpen]);

  const handleAction = useCallback(() => {
    if (!infoState.actionType) return;
    if (infoState.actionType === "drink-coffee") {
      apiRef.current?.triggerCoffeeDrink();
      return;
    }
    if (infoState.actionType === "cycle-rgb") {
      const next = (rgbModeIndex + 1) % RGB_MODES.length;
      setRgbModeIndex(next);
      setInfoState((prev) => ({
        ...prev,
        text: `Active lighting preset: ${RGB_MODES[next].label}.`,
      }));
      return;
    }
    if (infoState.actionType === "toggle-lamp") {
      const next = !lampOn;
      setLampOn(next);
      setInfoState((prev) => ({
        ...prev,
        text: `Bedside lamp is now ${next ? "ON" : "OFF"}.`,
      }));
      return;
    }
    if (infoState.actionType.startsWith("jump:")) {
      const target = infoState.actionType.replace("jump:", "");
      onJumpToSection?.(target);
    }
  }, [infoState.actionType, lampOn, onJumpToSection, rgbModeIndex]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await viewerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen restrictions
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={viewerRef}
      className={`room-3d-viewer ${mode === "modal" ? "room-3d-viewer--modal" : "room-3d-viewer--inline"}`}
    >
      {mode === "modal" && showIntro && (
        <div className="room-intro-overlay">
          <div className="room-intro-content">
            <span className="room-intro-label">RAMA PUTRA — INTERACTIVE SPACE</span>
            <h2>
              Entering my
              <br />
              personal space<span>.</span>
            </h2>
            <div className="room-intro-line">
              <span />
            </div>
            <p>Preparing the 3D studio environment...</p>
          </div>
        </div>
      )}

      <div className="room-3d-canvas" ref={mountRef} />

      <div className="room-hud-top">
        <div className="room-hud-brand">
          <span className="pulse-dot" />
          <span>RAMA&apos;S STUDIO BEDROOM · 3D</span>
        </div>

        <div className="room-hud-actions">
          <button type="button" className="room-chip-btn" onClick={() => apiRef.current?.applyCameraPreset("overview")}>
            Overview
          </button>
          <button type="button" className="room-chip-btn" onClick={() => apiRef.current?.applyCameraPreset("desk")}>
            Dual Setup
          </button>
          <button type="button" className="room-chip-btn" onClick={() => apiRef.current?.applyCameraPreset("pc")}>
            PC Rig
          </button>
          <button type="button" className="room-chip-btn" onClick={() => apiRef.current?.applyCameraPreset("bed")}>
            Bed &amp; Lamp
          </button>
          <button type="button" className="room-chip-btn" onClick={() => apiRef.current?.applyCameraPreset("window")}>
            Sky Window
          </button>
          <button
            type="button"
            className="room-chip-btn"
            onClick={() => {
              apiRef.current?.triggerCoffeeDrink();
              setInfoState({
                visible: true,
                label: "COFFEE BREAK",
                title: "Coffee Break",
                text: "Enjoying a warm cup while coding!",
                actionLabel: null,
                actionType: null,
              });
            }}
          >
            ☕ Sip
          </button>
          <button
            type="button"
            className={`room-chip-btn ${firstPerson ? "is-active" : ""}`}
            onClick={() => apiRef.current?.applyCameraPreset(firstPerson ? "overview" : "1p")}
          >
            {firstPerson ? "3P Orbit" : "1P View"}
          </button>
          {mode === "modal" ? (
            <>
              <button
                type="button"
                className="room-chip-btn"
                onClick={handleToggleFullscreen}
                aria-label="Toggle native fullscreen"
              >
                ⛶ Fullscreen
              </button>
              <button type="button" className="room-exit-btn" onClick={onClose}>
                ✕ EXIT
              </button>
            </>
          ) : null}
        </div>
      </div>

      {hoverLabel && (
        <div className="room-hover-badge">
          <span className="pulse-dot" /> Click: {hoverLabel}
        </div>
      )}

      <div className="room-hud-bottom">
        <span>DRAG TO LOOK · SCROLL TO ZOOM · CLICK MONITORS, PC, COFFEE, NANOLEAF, CAMERA OR LAMP</span>
      </div>

      {infoState.visible && (
        <div className="room-info-card">
          <button
            type="button"
            className="room-info-close"
            onClick={() => setInfoState((prev) => ({ ...prev, visible: false }))}
            aria-label="Close object info"
          >
            ×
          </button>
          <span className="room-info-label">{infoState.label}</span>
          <h3>{infoState.title}</h3>
          <p>{infoState.text}</p>
          {infoState.actionLabel && (
            <button type="button" className="room-info-action" onClick={handleAction}>
              {infoState.actionLabel} ↗
            </button>
          )}
        </div>
      )}
    </div>
  );
}
