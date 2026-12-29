import { useEffect, useRef, useState } from "react";

export function DitherText({ text, className = "" }) {
  return (
    <span className={`dither-text ${className}`} aria-label={text}>
      {[...text].map((char, index) => (
        <span key={`${char}-${index}`} style={{ "--char-index": index }} aria-hidden="true">
          {char === " " ? "\u00a0" : char}
        </span>
      ))}
    </span>
  );
}

export function MagneticType({ children, className = "" }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});
  useEffect(() => {
    const node = ref.current;
    if (!node || !window.matchMedia("(pointer: fine)").matches) return undefined;
    const move = (event) => {
      const box = node.getBoundingClientRect();
      const x = (event.clientX - (box.left + box.width / 2)) * 0.08;
      const y = (event.clientY - (box.top + box.height / 2)) * 0.08;
      setStyle({ transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` });
    };
    const reset = () => setStyle({});
    node.addEventListener("pointermove", move, { passive: true });
    node.addEventListener("pointerleave", reset, { passive: true });
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", reset);
    };
  }, []);
  return <span ref={ref} className={`magnetic-type ${className}`} style={style}>{children}</span>;
}

export function ParticlePortrait({ src, alt, className = "" }) {
  const canvasRef = useRef(null);
  const hostRef = useRef(null);
  const revealedRef = useRef(false);
  const [exploding, setExploding] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const image = new Image();
    image.onload = null;
    let raf = 0;
    let particles = [];
    let started = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const setup = () => {
      const box = host.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(box.width * ratio));
      canvas.height = Math.max(1, Math.floor(box.height * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const w = box.width;
      const h = box.height;
      if (!image.naturalWidth) return;
      const sample = document.createElement("canvas");
      const sampleCtx = sample.getContext("2d");
      sample.width = 100;
      sample.height = Math.max(70, Math.floor(100 * image.naturalHeight / image.naturalWidth));
      sampleCtx.drawImage(image, 0, 0, sample.width, sample.height);
      const data = sampleCtx.getImageData(0, 0, sample.width, sample.height).data;
      particles = [];
      for (let y = 0; y < sample.height; y += 3) {
        for (let x = 0; x < sample.width; x += 3) {
          const index = (y * sample.width + x) * 4;
          const alpha = data[index + 3];
          const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3;
          if (alpha < 40 || brightness < 25) continue;
          particles.push({
            x: (x / sample.width) * w,
            y: (y / sample.height) * h,
            r: Math.max(0.45, 1.15 - brightness / 300),
            color: `rgba(${Math.min(255, data[index] + 22)},${Math.min(255, data[index + 1] + 22)},${Math.min(255, data[index + 2] + 22)},.52)`,
            phase: Math.random() * Math.PI * 2,
            seed: Math.random(),
          });
        }
      }
      started = performance.now();
    };
    const draw = (time) => {
      const box = host.getBoundingClientRect();
      ctx.clearRect(0, 0, box.width, box.height);
      const elapsed = (time - started) * 0.001;
      particles.forEach((particle) => {
        const drift = reduced ? 0 : Math.sin(elapsed * 1.3 + particle.phase) * 1.6;
        const explosionProgress = exploding ? Math.min(1, (time - started) / 650) : 0;
        const burst = explosionProgress * (20 + particle.seed * 48);
        const angle = particle.phase + elapsed * (exploding ? 1.8 : 0);
        const x = particle.x + Math.cos(angle) * burst;
        const y = particle.y + drift + Math.sin(angle) * burst;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(x, y, particle.r, 0, Math.PI * 2);
        ctx.fill();
      });
      if (!reduced || exploding) raf = window.requestAnimationFrame(draw);
    };
    const resize = () => { setup(); window.cancelAnimationFrame(raf); raf = window.requestAnimationFrame(draw); };
    image.onload = resize;
    image.src = src;
    if (image.complete && image.naturalWidth) resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const revealObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || reduced || revealedRef.current) return;
      revealedRef.current = true;
      setExploding(true);
      window.setTimeout(() => setExploding(false), 650);
    }, { threshold: 0.35 });
    revealObserver.observe(host);
    return () => { observer.disconnect(); revealObserver.disconnect(); window.cancelAnimationFrame(raf); image.onload = null; };
  }, [src, exploding]);

  return (
    <div
      ref={hostRef}
      className={`particle-portrait ${className} ${exploding ? "is-exploding" : ""}`}
      onPointerEnter={() => setExploding(true)}
      onPointerLeave={() => setExploding(false)}
    >
      <img src={src} alt={alt} />
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="particle-hint" aria-hidden="true">move to disturb</span>
    </div>
  );
}
