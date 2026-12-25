import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { TECH_STACK } from "../data/portfolioData";

/* ---------- 1. THREE.JS LIVE 3D STUDIO ---------- */
function ThreeStudioLab() {
  const mountRef = useRef(null);
  const [geoType, setGeoType] = useState("knot");
  const [wireframe, setWireframe] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [color, setColor] = useState("#60a5fa");

  const cfgRef = useRef({ geoType, wireframe, speed, color });
  useEffect(() => {
    cfgRef.current = { geoType, wireframe, speed, color };
  }, [geoType, wireframe, speed, color]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);
    camera.position.set(0, 0, 4.4);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setClearColor(0x000000, 0);
    container.replaceChildren(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 4, 5);
    scene.add(key);

    const geos = {
      knot: new THREE.TorusKnotGeometry(0.95, 0.3, 128, 24),
      icosa: new THREE.IcosahedronGeometry(1.25, 1),
      box: new THREE.BoxGeometry(1.65, 1.65, 1.65, 2, 2, 2),
    };

    const mat = new THREE.MeshStandardMaterial({
      color: cfgRef.current.color,
      roughness: 0.25,
      metalness: 0.65,
      wireframe: cfgRef.current.wireframe,
    });
    const mesh = new THREE.Mesh(geos[cfgRef.current.geoType], mat);
    scene.add(mesh);

    let dragging = false;
    let last = { x: 0, y: 0 };
    let rotOffset = { x: 0, y: 0 };

    const onDown = (e) => {
      dragging = true;
      last = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e) => {
      if (!dragging) return;
      rotOffset.y += (e.clientX - last.x) * 0.012;
      rotOffset.x += (e.clientY - last.y) * 0.012;
      last = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      dragging = false;
    };

    container.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    let raf = 0;
    let lastGeo = cfgRef.current.geoType;
    const timer = new THREE.Timer();

    const loop = () => {
      raf = requestAnimationFrame(loop);
      timer.update();
      const dt = timer.getDelta();
      const cfg = cfgRef.current;

      if (cfg.geoType !== lastGeo) {
        mesh.geometry = geos[cfg.geoType];
        lastGeo = cfg.geoType;
      }
      mat.wireframe = cfg.wireframe;
      mat.color.set(cfg.color);

      if (!dragging) {
        mesh.rotation.y += dt * 0.9 * cfg.speed;
        mesh.rotation.x += dt * 0.45 * cfg.speed;
      } else {
        mesh.rotation.y += rotOffset.y;
        mesh.rotation.x += rotOffset.x;
        rotOffset = { x: 0, y: 0 };
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      Object.values(geos).forEach((g) => g.dispose());
      mat.dispose();
      renderer.dispose();
      container.replaceChildren();
    };
  }, []);

  return (
    <div className="lab-grid">
      <div className="lab-canvas-stage" ref={mountRef} title="Drag to rotate 3D mesh" />
      <div className="lab-controls">
        <div className="lab-control-group">
          <label>Geometry</label>
          <div className="lab-btn-row">
            {[
              { id: "knot", label: "Torus Knot" },
              { id: "icosa", label: "Icosahedron" },
              { id: "box", label: "Cube" },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                className={`lab-pill ${geoType === g.id ? "is-active" : ""}`}
                onClick={() => setGeoType(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-group">
          <label>Spin Speed: {speed.toFixed(1)}x</label>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-group lab-inline">
          <label>Material Color</label>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <button
            type="button"
            className={`lab-pill ${wireframe ? "is-active" : ""}`}
            onClick={() => setWireframe((w) => !w)}
          >
            {wireframe ? "Wireframe: ON" : "Wireframe: OFF"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. PYTHON MINI INTERPRETER ---------- */
const PYTHON_PRESETS = {
  fibonacci: {
    label: "Fibonacci Sequence",
    code: `def fib(n):\n  a, b = 0, 1\n  return [a := b or 0 for ...]\n\n# Output for n=8:`,
    run: () => {
      const seq = [0, 1];
      for (let i = 2; i < 8; i++) seq.push(seq[i - 1] + seq[i - 2]);
      return `>>> fib(8)\n${JSON.stringify(seq)}\nSum = ${seq.reduce((a, b) => a + b, 0)}`;
    },
  },
  manado: {
    label: "Manado Telemetry",
    code: `city = "Manado"\ncoords = (1.4748, 124.8421)\nprint(f"{city} @ {coords}")`,
    run: () =>
      `>>> run()\nManado @ (1.4748, 124.8421)\nTimezone: Asia/Makassar (WITA)\nStatus: Ready for Creative Code`,
  },
  pyramid: {
    label: "ASCII Star Matrix",
    code: `for i in range(1, 6):\n  print(" "*(5-i) + "✦ " * i)`,
    run: () =>
      [1, 2, 3, 4, 5].map((i) => " ".repeat(5 - i) + "✦ ".repeat(i).trimEnd()).join("\n"),
  },
};

function PythonLab() {
  const [preset, setPreset] = useState("fibonacci");
  const [output, setOutput] = useState(PYTHON_PRESETS.fibonacci.run());

  const runPreset = (key) => {
    setPreset(key);
    setOutput(PYTHON_PRESETS[key].run());
  };

  return (
    <div className="lab-stack">
      <div className="lab-btn-row">
        {Object.entries(PYTHON_PRESETS).map(([key, p]) => (
          <button
            key={key}
            type="button"
            className={`lab-pill ${preset === key ? "is-active" : ""}`}
            onClick={() => runPreset(key)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="lab-split">
        <pre className="lab-code-box">{PYTHON_PRESETS[preset].code}</pre>
        <pre className="lab-output-box">{output}</pre>
      </div>
    </div>
  );
}

/* ---------- 3. JAVASCRIPT WAVE SYNTH ---------- */
function JavaScriptLab() {
  const canvasRef = useRef(null);
  const [freq, setFreq] = useState(3);
  const [amp, setAmp] = useState(42);
  const cfgRef = useRef({ freq, amp });

  useEffect(() => {
    cfgRef.current = { freq, amp };
  }, [freq, amp]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    let raf = 0;
    let phase = 0;

    const draw = () => {
      raf = requestAnimationFrame(draw);
      phase += 0.04;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        ctx.strokeStyle = layer === 0 ? "#f7df1e" : layer === 1 ? "#60a5fa" : "#c084fc";
        ctx.lineWidth = 2.5;
        for (let x = 0; x <= w; x += 4) {
          const y =
            h / 2 +
            Math.sin((x / w) * Math.PI * 2 * cfgRef.current.freq + phase + layer * 0.9) *
              (cfgRef.current.amp - layer * 9);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="lab-stack">
      <canvas ref={canvasRef} width={640} height={200} className="lab-wave-canvas" />
      <div className="lab-controls-row">
        <div className="lab-control-group">
          <label>Wave Frequency: {freq} Hz</label>
          <input type="range" min="1" max="10" value={freq} onChange={(e) => setFreq(Number(e.target.value))} />
        </div>
        <div className="lab-control-group">
          <label>Amplitude: {amp}px</label>
          <input type="range" min="12" max="80" value={amp} onChange={(e) => setAmp(Number(e.target.value))} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. HTML5 LIVE SANDBOX ---------- */
function Html5Lab() {
  const [markup, setMarkup] = useState(
    `<div style="padding:18px;border-radius:14px;background:linear-gradient(135deg,#1e293b,#0f172a);border:1px solid rgba(255,255,255,0.2);color:#fff;">\n  <h3 style="margin:0 0 6px;color:#60a5fa;">Hello from HTML5!</h3>\n  <p style="margin:0;font-size:13px;opacity:0.85;">Edit this markup on the left to test semantic DOM rendering live.</p>\n</div>`
  );

  return (
    <div className="lab-split">
      <textarea
        className="lab-editor"
        value={markup}
        onChange={(e) => setMarkup(e.target.value)}
        aria-label="HTML5 live editor"
      />
      <iframe
        title="HTML5 live preview"
        className="lab-iframe"
        sandbox=""
        srcDoc={`<!doctype html><html><body style="margin:12px;font-family:sans-serif;background:#0b0d14;color:#fff;">${markup}</body></html>`}
      />
    </div>
  );
}

/* ---------- 5. CSS3 3D TRANSFORM LAB ---------- */
function Css3Lab() {
  const [rx, setRx] = useState(14);
  const [ry, setRy] = useState(-18);
  const [radius, setRadius] = useState(22);
  const [glow, setGlow] = useState(28);

  return (
    <div className="lab-grid">
      <div className="lab-css-stage">
        <div
          className="lab-css-card"
          style={{
            transform: `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`,
            borderRadius: `${radius}px`,
            boxShadow: `0 18px ${glow}px rgba(96, 165, 250, 0.45)`,
          }}
        >
          <span>CSS3 3D</span>
          <small>Glass + Perspective</small>
        </div>
      </div>
      <div className="lab-controls">
        <div className="lab-control-group">
          <label>rotateX: {rx}°</label>
          <input type="range" min="-45" max="45" value={rx} onChange={(e) => setRx(Number(e.target.value))} />
        </div>
        <div className="lab-control-group">
          <label>rotateY: {ry}°</label>
          <input type="range" min="-45" max="45" value={ry} onChange={(e) => setRy(Number(e.target.value))} />
        </div>
        <div className="lab-control-group">
          <label>border-radius: {radius}px</label>
          <input type="range" min="4" max="50" value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
        </div>
        <div className="lab-control-group">
          <label>glow blur: {glow}px</label>
          <input type="range" min="0" max="60" value={glow} onChange={(e) => setGlow(Number(e.target.value))} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. REACT STATE LAB ---------- */
function ReactLab() {
  const [count, setCount] = useState(1);
  const [accent, setAccent] = useState("#61dafb");

  return (
    <div className="lab-stack">
      <div className="lab-react-stage">
        <motion.div
          className="lab-react-orb"
          animate={{ scale: 1 + count * 0.04, rotate: count * 30 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          style={{ borderColor: accent, boxShadow: `0 0 36px ${accent}55` }}
        >
          <span>{count}</span>
        </motion.div>
        <div className="lab-btn-row">
          <button type="button" className="lab-pill is-active" onClick={() => setCount((c) => Math.min(10, c + 1))}>
            useState(+1)
          </button>
          <button type="button" className="lab-pill" onClick={() => setCount(1)}>
            Reset State
          </button>
          {["#61dafb", "#c084fc", "#34d399"].map((c) => (
            <button
              key={c}
              type="button"
              className={`lab-pill ${accent === c ? "is-active" : ""}`}
              onClick={() => setAccent(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 7. NODE.JS EVENT LOOP LAB ---------- */
function NodeLab() {
  const [logs, setLogs] = useState(["[Node v22] Event loop idle. Click an operation below."]);

  const fireTask = (label, delay) => {
    setLogs((prev) => [...prev.slice(-6), `→ Call Stack: ${label} queued`]);
    window.setTimeout(() => {
      setLogs((prev) => [...prev.slice(-6), `✓ Callback Queue: ${label} resolved (${delay}ms)`]);
    }, delay);
  };

  return (
    <div className="lab-stack">
      <div className="lab-btn-row">
        <button type="button" className="lab-pill is-active" onClick={() => fireTask("fs.readFile()", 450)}>
          Trigger fs.readFile()
        </button>
        <button type="button" className="lab-pill is-active" onClick={() => fireTask("fetch('/api/weather')", 750)}>
          Trigger Async Fetch
        </button>
        <button type="button" className="lab-pill" onClick={() => setLogs(["[Node v22] Console cleared."])}>
          Clear Log
        </button>
      </div>
      <pre className="lab-output-box">{logs.join("\n")}</pre>
    </div>
  );
}

/* ---------- 8. VITE HMR BENCHMARK LAB ---------- */
function ViteLab() {
  const [hmrCount, setHmrCount] = useState(0);
  const [ms, setMs] = useState(12);

  const simulateHmr = () => {
    setHmrCount((c) => c + 1);
    setMs(8 + ((hmrCount * 7) % 11));
  };

  return (
    <div className="lab-stack">
      <div className="lab-vite-card">
        <div>
          <span className="lab-vite-label">NATIVE ESM HMR</span>
          <h4>Update #{hmrCount} patched in {ms}ms</h4>
          <p>Vite updates only the edited ES module graph instead of re-bundling the entire app.</p>
        </div>
        <button type="button" className="lab-pill is-active" onClick={simulateHmr}>
          ⚡ Trigger HMR Update
        </button>
      </div>
    </div>
  );
}

/* ---------- 9. TAILWIND UTILITY COMPOSER ---------- */
function TailwindLab() {
  const [rounded, setRounded] = useState(true);
  const [gradient, setGradient] = useState(true);
  const [tilted, setTilted] = useState(false);

  const classes = [
    "p-6 text-white transition-all",
    rounded ? "rounded-3xl" : "rounded-none",
    gradient ? "bg-gradient-to-br from-sky-500/30 to-purple-500/30" : "bg-slate-900",
    tilted ? "-rotate-2 scale-105" : "rotate-0 scale-100",
  ].join(" ");

  return (
    <div className="lab-stack">
      <div className="lab-btn-row">
        <button type="button" className={`lab-pill ${rounded ? "is-active" : ""}`} onClick={() => setRounded((v) => !v)}>
          rounded-3xl
        </button>
        <button type="button" className={`lab-pill ${gradient ? "is-active" : ""}`} onClick={() => setGradient((v) => !v)}>
          bg-gradient-to-br
        </button>
        <button type="button" className={`lab-pill ${tilted ? "is-active" : ""}`} onClick={() => setTilted((v) => !v)}>
          -rotate-2 scale-105
        </button>
      </div>
      <div
        className="lab-tw-preview"
        style={{
          borderRadius: rounded ? "24px" : "2px",
          background: gradient
            ? "linear-gradient(135deg, rgba(56,189,248,0.28), rgba(168,85,247,0.28))"
            : "rgba(15,23,42,0.85)",
          transform: tilted ? "rotate(-2deg) scale(1.03)" : "none",
        }}
      >
        <strong>Tailwind Utility Preview</strong>
        <code>{classes}</code>
      </div>
    </div>
  );
}

const LAB_MAP = {
  threejs: ThreeStudioLab,
  python: PythonLab,
  javascript: JavaScriptLab,
  html: Html5Lab,
  css: Css3Lab,
  react: ReactLab,
  nodejs: NodeLab,
  vite: ViteLab,
  tailwind: TailwindLab,
};

export default function TechLabModal({ activeTechId, onSelectTech, onClose }) {
  const activeTech = TECH_STACK.find((t) => t.id === activeTechId);
  const LabComponent = activeTech ? LAB_MAP[activeTech.id] : null;

  useEffect(() => {
    if (!activeTech) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTech, onClose]);

  return (
    <AnimatePresence>
      {activeTech && (
        <motion.div
          className="techlab-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="techLabTitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="techlab-window"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="techlab-topbar">
              <div className="techlab-title-wrap">
                <img src={activeTech.icon} alt={activeTech.name} className="techlab-icon" />
                <div>
                  <h3 id="techLabTitle">{activeTech.name} Interactive Lab</h3>
                  <span className="techlab-badge">{activeTech.tag}</span>
                </div>
              </div>
              <button type="button" className="techlab-close" onClick={onClose} aria-label="Close popup">
                ×
              </button>
            </div>

            <div className="techlab-tabs">
              {TECH_STACK.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`techlab-tab ${t.id === activeTech.id ? "is-active" : ""}`}
                  onClick={() => onSelectTech(t.id)}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="techlab-stage">
              {LabComponent ? <LabComponent /> : (
                <div className="techlab-placeholder">
                  <h4>{activeTech.name}</h4>
                  <p>This tool is part of the project toolkit. A live interactive lab can be added here later.</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
