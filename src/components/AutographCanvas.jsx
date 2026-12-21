import { useEffect, useRef } from "react";

/**
 * Renders an MP4 autograph video onto a true transparent RGBA canvas
 * by stripping dark/black background pixels via smooth luminance keying.
 */
export default function AutographCanvas({
  src,
  loop = true,
  className = "",
  tint = [255, 253, 248],
  thresholdLow = 30,
  thresholdHigh = 115,
}) {
  const canvasRef = useRef(null);
  const tintRef = useRef(tint);

  useEffect(() => {
    tintRef.current = tint;
  }, [tint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !src) return undefined;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return undefined;

    const video = document.createElement("video");
    video.src = src;
    video.muted = true;
    video.playsInline = true;
    video.loop = loop;
    video.autoplay = true;
    video.preload = "auto";

    const workCanvas = document.createElement("canvas");
    const workCtx = workCanvas.getContext("2d", { willReadFrequently: true });

    let raf = 0;
    let disposed = false;

    const processFrame = () => {
      if (disposed) return;
      raf = requestAnimationFrame(processFrame);

      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
        return;
      }

      const maxW = 520;
      const scale = Math.min(1, maxW / video.videoWidth);
      const w = Math.max(1, Math.round(video.videoWidth * scale));
      const h = Math.max(1, Math.round(video.videoHeight * scale));

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        workCanvas.width = w;
        workCanvas.height = h;
      }

      workCtx.drawImage(video, 0, 0, w, h);
      const frame = workCtx.getImageData(0, 0, w, h);
      const data = frame.data;
      const [tr, tg, tb] = tintRef.current;
      const range = Math.max(1, thresholdHigh - thresholdLow);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;

        if (luma <= thresholdLow) {
          data[i + 3] = 0;
        } else if (luma >= thresholdHigh) {
          data[i] = tr;
          data[i + 1] = tg;
          data[i + 2] = tb;
          data[i + 3] = 255;
        } else {
          const t = (luma - thresholdLow) / range;
          const smooth = t * t * (3 - 2 * t);
          data[i] = tr;
          data[i + 1] = tg;
          data[i + 2] = tb;
          data[i + 3] = Math.round(smooth * 255);
        }
      }

      ctx.putImageData(frame, 0, 0);
    };

    video.play().catch(() => {});
    raf = requestAnimationFrame(processFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [src, loop, thresholdLow, thresholdHigh]);

  return (
    <canvas
      ref={canvasRef}
      className={`autograph-transparent-canvas ${className}`}
      aria-label="Rama Putra signature"
    />
  );
}
