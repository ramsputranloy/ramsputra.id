import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const SHAPES = [
  { id: "core", label: "HYPER CORE" },
  { id: "torus", label: "NEURAL KNOT" },
  { id: "octa", label: "QUANTUM PRISM" },
];

export default function Hero3DCanvas({ accentColor = "#3b82f6", showHud = true }) {
  const mountRef = useRef(null);
  const accentRef = useRef(accentColor);
  const shapeIndexRef = useRef(0);
  const pulseRef = useRef(0);
  const [shapeLabel, setShapeLabel] = useState(SHAPES[0].label);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 0.15, 6.2);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    container.replaceChildren(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xdbeafe, 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(accentRef.current, 5, 16);
    accentLight.position.set(-3, 2, 4);
    scene.add(accentLight);

    const rimLight = new THREE.PointLight(0xa855f7, 3.8, 16);
    rimLight.position.set(3, -3, -2);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const geometries = [
      new THREE.IcosahedronGeometry(1.18, 1),
      new THREE.TorusKnotGeometry(0.84, 0.27, 120, 20),
      new THREE.OctahedronGeometry(1.32, 2),
    ];

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentRef.current),
      emissive: new THREE.Color(accentRef.current),
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.65,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      flatShading: true,
    });

    const coreMesh = new THREE.Mesh(geometries[0], coreMat);
    rootGroup.add(coreMesh);

    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const cageMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.62, 1), cageMat);
    rootGroup.add(cageMesh);

    // Orbital rings + satellite nodes
    const rings = [];
    const ringConfigs = [
      { radius: 2.08, tiltX: 1.15, tiltY: 0.35, speed: 0.55 },
      { radius: 2.38, tiltX: -0.75, tiltY: 0.9, speed: -0.42 },
      { radius: 2.68, tiltX: 0.35, tiltY: -1.1, speed: 0.3 },
    ];

    const satGeo = new THREE.SphereGeometry(0.065, 14, 14);
    const satMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(accentRef.current),
      emissiveIntensity: 1.6,
    });

    ringConfigs.forEach((cfg) => {
      const ringGroup = new THREE.Group();
      ringGroup.rotation.set(cfg.tiltX, cfg.tiltY, 0);

      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, 0.012, 10, 90),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.22,
        })
      );
      ringGroup.add(torus);

      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.set(cfg.radius, 0, 0);
      ringGroup.add(sat);

      rootGroup.add(ringGroup);
      rings.push({ group: ringGroup, sat, radius: cfg.radius, speed: cfg.speed });
    });

    // Particle field
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.4 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xfffdf8,
      size: 0.036,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    let dragActive = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointer = { x: 0, y: 0 };
    let userRotX = 0;
    let userRotY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let isVisible = true;
    let raf = 0;

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    const onPointerDown = (e) => {
      dragActive = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointer = { x: e.clientX, y: e.clientY };
      container.style.cursor = "grabbing";
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetTiltY = nx * 0.35;
      targetTiltX = ny * 0.25;

      if (dragActive) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        userRotY += dx * 0.01;
        userRotX += dy * 0.01;
        lastPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = (e) => {
      if (!dragActive) return;
      dragActive = false;
      container.style.cursor = "grab";
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        shapeIndexRef.current = (shapeIndexRef.current + 1) % SHAPES.length;
        coreMesh.geometry = geometries[shapeIndexRef.current];
        pulseRef.current = 1;
        setShapeLabel(SHAPES[shapeIndexRef.current].label);
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const timer = new THREE.Timer();
    const targetColor = new THREE.Color(accentRef.current);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      timer.update();
      const t = timer.getElapsed();

      targetColor.set(accentRef.current);
      coreMat.color.lerp(targetColor, 0.08);
      coreMat.emissive.lerp(targetColor, 0.08);
      accentLight.color.lerp(targetColor, 0.08);
      satMat.emissive.lerp(targetColor, 0.08);

      pulseRef.current = Math.max(0, pulseRef.current - 0.035);
      const scale = 1 + Math.sin(pulseRef.current * Math.PI) * 0.22;
      coreMesh.scale.setScalar(scale);

      coreMesh.rotation.y = t * 0.38 + userRotY;
      coreMesh.rotation.x = t * 0.22 + userRotX;
      cageMesh.rotation.y = -t * 0.2 + userRotY * 0.5;
      cageMesh.rotation.x = t * 0.14 + userRotX * 0.5;

      rootGroup.rotation.y += (targetTiltY - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetTiltX - rootGroup.rotation.x) * 0.06;
      rootGroup.position.y = Math.sin(t * 1.4) * 0.09;

      rings.forEach((ring, i) => {
        const angle = t * ring.speed + i * 2.1;
        ring.sat.position.set(
          Math.cos(angle) * ring.radius,
          Math.sin(angle) * ring.radius,
          0
        );
        ring.group.rotation.z = t * 0.08 * (i % 2 === 0 ? 1 : -1);
      });

      particles.rotation.y = t * 0.06;
      particles.rotation.x = Math.sin(t * 0.15) * 0.08;

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      geometries.forEach((g) => g.dispose());
      cageMesh.geometry.dispose();
      satGeo.dispose();
      pGeo.dispose();
      coreMat.dispose();
      cageMat.dispose();
      satMat.dispose();
      pMat.dispose();
      renderer.dispose();
      container.replaceChildren();
    };
  }, []);

  return (
    <div className="hero-3d-shell">
      <div className="hero-3d-canvas" ref={mountRef} title="Drag to rotate · Click to morph 3D core">
        {webglUnavailable && (
          <svg viewBox="0 0 320 260" role="img" aria-label="Hyper Core illustration" style={{ width: '100%', height: '100%' }}>
            <g fill="none" stroke={accentColor} strokeWidth="1.5">
              <path d="M160 30 245 85 245 175 160 230 75 175 75 85Z M160 30 110 105 110 155 160 230 210 155 210 105Z M75 85 210 105 245 85 M75 175 210 155 245 175 M110 105 210 105 M110 155 210 155" />
              <ellipse cx="160" cy="130" rx="125" ry="38" transform="rotate(-22 160 130)" />
            </g>
          </svg>
        )}
      </div>
      {showHud && <div className="hero-3d-hud">
        <span className="hero-3d-pill">
          <span className="pulse-dot" /> {shapeLabel}
        </span>
        <span className="hero-3d-hint">DRAG TO ORBIT · CLICK TO MORPH</span>
      </div>}
    </div>
  );
}
