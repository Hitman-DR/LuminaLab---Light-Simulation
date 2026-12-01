import React, { useEffect, useRef } from "react";

const COLORS = ["#058aff", "#31B1BC", "#2FBC61", "#FFD166", "#FF4D6D", "#A855F7", "#FFFFFF"];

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

    // Launch from bottom left, center, and right cannons so burst reaches the top of screen
    const gUp = 1750;
    const origins = [w * 0.22, w * 0.5, w * 0.78];
    const particles = Array.from({ length: 120 }, (_, i) => {
      const originX = origins[i % origins.length] + (Math.random() - 0.5) * (w * 0.14);
      const targetPeakFrac = 0.04 + Math.random() * 0.18; // Reaches top 4%–22% of screen
      const riseHeight = h * (1 - targetPeakFrac);
      const vy = -Math.sqrt(2 * gUp * riseHeight);
      const vx = (Math.random() - 0.5) * 460 + (w * 0.5 - originX) * 0.22;

      return {
        x: originX,
        y: h + 10 + Math.random() * 20,
        vx,
        vy,
        w: 6 + Math.random() * 6,
        h: 10 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 3.5 + Math.random() * 4.5,
        swayFreq: 1.8 + Math.random() * 2.2,
        swayAmp: 22 + Math.random() * 34,
        terminalVy: 70 + Math.random() * 65, // Falls slowly after reaching top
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
        if (p.vy < 0) {
          // Rising phase: snappy burst to top
          p.vy += gUp * dt;
          p.vx *= Math.pow(0.45, dt);
        } else {
          // Falling phase: gentle air-drag slow drift downward
          p.vy = Math.min(p.terminalVy, p.vy + 165 * dt);
          p.vx *= Math.pow(0.18, dt);
        }

        const sway = p.vy >= 0 ? Math.sin(elapsed * p.swayFreq + p.rot) * p.swayAmp : 0;
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        if (p.y < h + 40) {
          alive++;
          const fade = p.y > h * 0.85 && p.vy > 0 ? Math.max(0, 1 - (p.y - h * 0.85) / (h * 0.2)) : 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.globalAlpha = fade * 0.95;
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