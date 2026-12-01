import React, { useEffect, useRef } from "react";

const COLORS = [
  "#058aff",
  "#31B1BC",
  "#2FBC61",
  "#FFD166",
  "#FF4D6D",
  "#A855F7",
  "#FF8A00",
  "#FFFFFF",
];

export default function PartyPopperOverlay({ burstId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const gUp = 1850;
    const origins = [w * 0.14, w * 0.32, w * 0.5, w * 0.68, w * 0.86];

    const particles = Array.from({ length: 260 }, (_, i) => {
      const originX = origins[i % origins.length] + (Math.random() - 0.5) * (w * 0.12);
      const targetPeakFrac = 0.02 + Math.random() * 0.18; // Reaches top 2%–20% of viewport
      const riseHeight = h * (1 - targetPeakFrac);
      const vy = -Math.sqrt(2 * gUp * riseHeight);
      const vx = (Math.random() - 0.5) * 580 + (w * 0.5 - originX) * 0.24;

      return {
        delay: i >= 150 ? 0.16 + Math.random() * 0.08 : 0, // Two-wave popper punch
        x: originX,
        y: h + 12 + Math.random() * 24,
        vx,
        vy,
        w: 7 + Math.random() * 7,
        h: 11 + Math.random() * 9,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 11,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 3.8 + Math.random() * 5,
        swayFreq: 1.7 + Math.random() * 2.4,
        swayAmp: 24 + Math.random() * 38,
        terminalVy: 68 + Math.random() * 64, // Falls slowly after reaching top
        shape: i % 3,
      };
    });

    let rafId;
    let lastTs = performance.now();
    let elapsed = 0;

    const frame = (ts) => {
      const dt = Math.min(0.04, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (const p of particles) {
        if (elapsed < p.delay) {
          alive++;
          continue;
        }

        if (p.vy < 0) {
          p.vy += gUp * dt;
          p.vx *= Math.pow(0.45, dt);
        } else {
          p.vy = Math.min(p.terminalVy, p.vy + 155 * dt);
          p.vx *= Math.pow(0.16, dt);
        }

        const sway = p.vy >= 0 ? Math.sin(elapsed * p.swayFreq + p.rot) * p.swayAmp : 0;
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        if (p.y < h + 45) {
          alive++;
          const fade = p.y > h * 0.86 && p.vy > 0 ? Math.max(0, 1 - (p.y - h * 0.86) / (h * 0.18)) : 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.globalAlpha = fade * 0.96;
          ctx.fillStyle = p.color;

          if (p.shape === 0) {
            ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
          } else if (p.shape === 1) {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(0, -p.h * 0.55);
            ctx.lineTo(p.w * 0.6, p.h * 0.45);
            ctx.lineTo(-p.w * 0.6, p.h * 0.45);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (alive > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [burstId]);

  if (!burstId) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 w-full h-full"
    />
  );
}