import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import "./CeramicRobot.css";

function RobotFallback() {
  return (
    <svg className="robot-fallback" viewBox="0 0 320 380" role="img" aria-label="Robot keramik putih di atas pedestal">
      <defs>
        <linearGradient id="ceramic-shade" x2=".8" y2="1">
          <stop stopColor="#fffefa" />
          <stop offset=".6" stopColor="#e7e4dd" />
          <stop offset="1" stopColor="#a7a8a5" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="347" rx="105" ry="20" fill="#24272b" />
      <path d="M55 337v10c0 26 210 26 210 0v-10" fill="#35383b" />
      <ellipse cx="160" cy="337" rx="105" ry="20" fill="#545659" />
      <g fill="url(#ceramic-shade)" stroke="#b9bab6" strokeWidth="1.5">
        <rect x="122" y="230" width="25" height="68" rx="12" />
        <rect x="173" y="230" width="25" height="68" rx="12" />
        <rect x="113" y="289" width="39" height="27" rx="12" />
        <rect x="169" y="289" width="39" height="27" rx="12" />
        <rect x="79" y="155" width="28" height="81" rx="14" transform="rotate(10 93 195)" />
        <rect className="robot-fallback-arm" x="213" y="155" width="28" height="81" rx="14" transform="rotate(-10 227 195)" />
        <rect x="111" y="144" width="98" height="101" rx="30" />
        <rect x="100" y="66" width="120" height="80" rx="29" transform="rotate(8 160 106)" />
      </g>
      <rect x="113" y="84" width="94" height="40" rx="18" fill="#24292e" transform="rotate(8 160 106)" />
      <g fill="#86edff">
        <ellipse cx="139" cy="102" rx="7" ry="10" />
        <ellipse cx="180" cy="108" rx="7" ry="10" />
      </g>
    </svg>
  );
}

export default function CeramicRobot({ onTalk } = {}) {
  const mountRef = useRef(null);
  const actionRef = useRef(null);
  const pressCount = useRef(0);
  const [unavailable, setUnavailable] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [showTalk, setShowTalk] = useState(false);

  const playRobotSfx = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(520, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(780, context.currentTime + 0.12);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.07, context.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.2);
      oscillator.addEventListener("ended", () => context.close(), { once: true });
    } catch {
      // Audio is optional and can be unavailable in some browsers.
    }
  };

  const interact = () => {
    playRobotSfx();
    setShowTalk(true);
    const types = ["wave", "nod", "spin"];
    const messages = ["Robot melambaikan tangan.", "Robot mengangguk.", "Robot berputar."];
    const index = pressCount.current % types.length;
    pressCount.current += 1;
    const next = { type: types[index], started: performance.now(), count: pressCount.current };
    actionRef.current = next;
    setReaction({ ...next, message: messages[index] });
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      const fallbackFrame = requestAnimationFrame(() => setUnavailable(true));
      return () => cancelAnimationFrame(fallbackFrame);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 1.05, 7.4);
    camera.lookAt(0, -0.1, 0);
    scene.add(new THREE.HemisphereLight(0xfff7e9, 0xb9c9dc, 2.4));
    const light = (color, intensity, x, y, z) => {
      const source = new THREE.DirectionalLight(color, intensity);
      source.position.set(x, y, z);
      scene.add(source);
    };
    light(0xfff2df, 3.1, 3, 5, 4);
    light(0xb9d8ff, 2.2, -4, 2, -3);
    light(0xffffff, 0.7, -3, 1, 4);

    const ceramic = new THREE.MeshPhysicalMaterial({
      color: 0xf2f0e9, roughness: 0.23, metalness: 0.06,
      clearcoat: 0.85, clearcoatRoughness: 0.19,
    });
    const joint = new THREE.MeshStandardMaterial({ color: 0x30363b, roughness: 0.42, metalness: 0.55 });
    const visor = new THREE.MeshPhysicalMaterial({
      color: 0x121b24, roughness: 0.18, metalness: 0.32, clearcoat: 1,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x91eaff, emissive: 0x32c8ff, emissiveIntensity: 3.4, roughness: 0.25,
    });
    const charcoal = new THREE.MeshStandardMaterial({ color: 0x282b2e, roughness: 0.48, metalness: 0.38 });
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x56595b, roughness: 0.35, metalness: 0.6 });
    const trim = new THREE.MeshStandardMaterial({ color: 0xbd8065, roughness: 0.35, metalness: 0.65 });
    const geometries = new Set();
    const materials = new Set([ceramic, joint, visor, eyeMat, charcoal, edgeMat, trim]);
    const mesh = (parent, geometry, material, x, y, z) => {
      geometries.add(geometry);
      const object = new THREE.Mesh(geometry, material);
      object.position.set(x, y, z);
      parent.add(object);
      return object;
    };
    const box = (parent, size, radius, material, x, y, z) =>
      mesh(parent, new RoundedBoxGeometry(...size, 5, radius), material, x, y, z);
    const sphere = (parent, radius, material, x, y, z) =>
      mesh(parent, new THREE.SphereGeometry(radius, 32, 24), material, x, y, z);
    const group = (parent, x = 0, y = 0, z = 0) => {
      const object = new THREE.Group();
      object.position.set(x, y, z);
      parent.add(object);
      return object;
    };

    // A turned, softly beveled charcoal display base.
    const profile = [
      [0, -2.05], [1.01, -2.05], [1.1, -2.02], [1.13, -1.97],
      [1.13, -1.83], [1.1, -1.79], [1.04, -1.77], [0, -1.77],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    mesh(scene, new THREE.LatheGeometry(profile, 96), charcoal, 0, 0, 0);
    const ring = (radius, tube, y, material) => {
      const object = mesh(scene, new THREE.TorusGeometry(radius, tube, 12, 96), material, 0, y, 0);
      object.rotation.x = Math.PI / 2;
    };
    ring(1.105, 0.012, -1.83, edgeMat);
    ring(1.126, 0.009, -1.94, trim);

    // The radial contact shadow stays under the pedestal.
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 128;
    const ctx = shadowCanvas.getContext("2d");
    let shadowTexture;
    if (ctx) {
      const gradient = ctx.createRadialGradient(64, 64, 15, 64, 64, 64);
      gradient.addColorStop(0, "rgba(35,30,25,.32)");
      gradient.addColorStop(0.6, "rgba(35,30,25,.14)");
      gradient.addColorStop(1, "rgba(35,30,25,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
      shadowTexture = new THREE.CanvasTexture(shadowCanvas);
      const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false });
      materials.add(shadowMat);
      const shadow = mesh(scene, new THREE.PlaneGeometry(3.5, 3.5), shadowMat, 0, -2.06, 0);
      shadow.rotation.x = -Math.PI / 2;
    }

    const robot = group(scene);
    const arms = {};
    robot.rotation.y = -0.22;
    box(robot, [0.94, 0.91, 0.56], 0.22, ceramic, 0, 0.03, 0);
    box(robot, [0.62, 0.29, 0.43], 0.12, joint, 0, -0.49, 0);
    box(robot, [0.65, 0.22, 0.46], 0.1, ceramic, 0, -0.53, 0);
    const badge = mesh(robot, new THREE.CylinderGeometry(0.095, 0.095, 0.025, 40), edgeMat, 0, 0.18, 0.286);
    badge.rotation.x = Math.PI / 2;
    const badgeLight = sphere(robot, 0.035, eyeMat, 0, 0.18, 0.309);
    badgeLight.scale.z = 0.35;
    mesh(robot, new THREE.CylinderGeometry(0.17, 0.17, 0.24, 32), joint, 0, 0.56, 0);

    const head = group(robot, 0, 0.62, 0);
    box(head, [1.1, 0.73, 0.65], 0.22, ceramic, 0, 0.36, 0);
    box(head, [0.91, 0.39, 0.12], 0.095, visor, 0, 0.36, 0.31);
    const eyes = group(head, 0, 0.36, 0.385);
    for (const x of [-0.23, 0.23]) {
      const eye = sphere(eyes, 0.105, eyeMat, x, 0, 0);
      eye.scale.set(0.68, 1, 0.35);
    }
    for (const side of [-1, 1]) {
      const ear = mesh(head, new THREE.CylinderGeometry(0.145, 0.145, 0.09, 32), edgeMat, side * 0.55, 0.34, 0);
      ear.rotation.z = Math.PI / 2;
      const cap = mesh(head, new THREE.CylinderGeometry(0.105, 0.105, 0.095, 32), ceramic, side * 0.57, 0.34, 0);
      cap.rotation.z = Math.PI / 2;

      sphere(robot, 0.16, joint, side * 0.51, 0.29, 0);
      const arm = group(robot, side * 0.59, 0.28, 0);
      arms[side] = arm;
      arm.rotation.z = side * 0.17;
      box(arm, [0.25, 0.45, 0.3], 0.12, ceramic, 0, -0.19, 0);
      sphere(arm, 0.115, joint, 0, -0.43, 0);
      box(arm, [0.25, 0.36, 0.29], 0.11, ceramic, 0, -0.62, 0);
      box(arm, [0.22, 0.23, 0.25], 0.09, ceramic, 0, -0.86, 0.015);
      box(arm, [0.09, 0.16, 0.13], 0.04, ceramic, -side * 0.11, -0.83, 0.08);

      const x = side * 0.245;
      sphere(robot, 0.15, joint, x, -0.64, 0);
      box(robot, [0.29, 0.39, 0.34], 0.13, ceramic, x, -0.88, 0);
      sphere(robot, 0.13, joint, x, -1.1, 0);
      box(robot, [0.28, 0.35, 0.31], 0.12, ceramic, x, -1.3, 0);
      box(robot, [0.35, 0.21, 0.55], 0.1, ceramic, x, -1.56, 0.095);
    }

    let width = 1;
    let height = 1;
    const resize = () => {
      width = Math.max(1, mount.clientWidth);
      height = Math.max(1, mount.clientHeight);
      camera.aspect = width / height;
      // Keep the entire display visible in narrow containers.
      camera.zoom = Math.min(1, camera.aspect / 0.9);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    visibility.observe(mount);
    let pointerX = 0;
    let pointerY = 0;
    const onMove = (event) => {
      pointerX = THREE.MathUtils.clamp((event.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      pointerY = THREE.MathUtils.clamp((event.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    };
    const reset = () => { pointerX = 0; pointerY = 0; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    let frame = 0;
    let start;
    let previous = 0;
    let baseYaw = -0.22;
    const animate = (now) => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      if (start === undefined) start = now;
      const t = (now - start) / 1000;
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0.016;
      previous = now;
      const action = actionRef.current;
      const progress = action ? THREE.MathUtils.clamp((now - action.started) / 1650, 0, 1) : 1;
      const envelope = progress < 1 ? Math.min(1, progress * 6, (1 - progress) * 5) : 0;
      const wave = action?.type === "wave" ? envelope : 0;
      const nod = action?.type === "nod" ? envelope : 0;
      const spin = action?.type === "spin" ? envelope : 0;
      const easedSpin = progress * progress * (3 - 2 * progress);
      // A small, readable idle routine: look around, nod, then make a tiny wave.
      const idlePhase = t % 12;
      const idleLook = idlePhase >= 2 && idlePhase < 4
        ? Math.sin((idlePhase - 2) / 2 * Math.PI) * 0.2
        : idlePhase >= 4 && idlePhase < 6
          ? -Math.sin((idlePhase - 4) / 2 * Math.PI) * 0.2
          : 0;
      const idleNod = idlePhase >= 6 && idlePhase < 8
        ? Math.sin((idlePhase - 6) / 2 * Math.PI) * 0.13
        : 0;
      const idleWave = idlePhase >= 8 && idlePhase < 10
        ? Math.sin((idlePhase - 8) / 2 * Math.PI) * 0.14
        : 0;
      const idleTilt = idlePhase >= 2 && idlePhase < 6 ? 0.035 : 0;
      eyeMat.emissiveIntensity = 3.4 + Math.sin(t * 1.3) * 0.4 + envelope * 1.8;
      if (motion.matches) {
        robot.position.y = 0;
        robot.rotation.y = -0.22;
        head.rotation.set(nod * 0.2, -0.24, 0.12 + spin * 0.12);
        eyes.scale.y = 1;
        arms[1].rotation.z = 0.17 + wave * 2.1;
      } else {
        const blend = 1 - Math.exp(-dt * 5);
        robot.position.y = Math.sin(t * 1.7) * 0.08 + spin * Math.sin(progress * Math.PI) * 0.12;
        baseYaw = THREE.MathUtils.lerp(baseYaw, -0.22 + pointerX * 0.13 + idleLook, blend);
        robot.rotation.y = baseYaw + (action?.type === "spin" ? easedSpin * Math.PI * 2 : 0);
        head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, -0.24 + pointerX * 0.38 + idleLook * 0.8, blend);
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, pointerY * 0.2 + idleNod + nod * Math.sin(progress * Math.PI * 4) * 0.38, blend);
        head.rotation.z = 0.12 + idleTilt + wave * 0.12;
        arms[1].rotation.z = 0.17 + idleWave + wave * (2.25 + Math.sin(progress * Math.PI * 8) * 0.28);
        arms[-1].rotation.z = -0.17 - idleWave * 0.35;
        const blinkPhase = (t + 0.8) % 4.6;
        const blink = blinkPhase < 0.18 ? Math.max(0.07, Math.abs(blinkPhase - 0.09) / 0.09) : 1;
        eyes.scale.y = blink * (1 - wave * 0.22);
      }
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      shadowTexture?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <figure className="ceramic-stage" aria-label="Robot 3D keramik putih" data-reaction={reaction?.type}>
      <div className="ceramic-canvas" ref={mountRef} aria-hidden="true" />
      {unavailable && <RobotFallback key={reaction?.count ?? 0} />}
      <button
        type="button"
        className="ceramic-trigger"
        aria-label="Ajak robot berinteraksi"
        onClick={interact}
      />
      {onTalk && showTalk && (
        <button type="button" className="ceramic-talk-button" onClick={onTalk}>
          Talk to my AI twin <span>↗</span>
        </button>
      )}
      <span className="ceramic-status" role="status" aria-live="polite">
        {reaction && <span key={reaction.count}>{reaction.message}</span>}
      </span>
    </figure>
  );
}
