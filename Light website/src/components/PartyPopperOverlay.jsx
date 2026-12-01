import React, { useEffect, useRef } from "react";

const PALETTE_COLORS = [
  "#058aff",
  "#3b82f6",
  "#31B1BC",
  "#2FBC61",
  "#1981B1",
  "#355192",
  "#FFFFFF",
  "#FF3B30", // Red
  "#FFD166", // Yellow
  "#FF8A00", // Orange
  "#FF4D8D", // Pink
  "#A855F7", // Purple
];

function createConfettiPiece(x, y, vx, vy, delay = 0) {
  return {
    delay,
    x,
    y,
    vx,
    vy,
    w: 7 + Math.random() * 6,
    h: 11 + Math.random() * 8,
    color: PALETTE_COLORS[Math.floor(Math.random() * PALETTE_COLORS.length)],
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 12,
    tilt: Math.random() * Math.PI * 2,
    vTilt: 4.5 + Math.random() * 6,
    swayFreq: 1.8 + Math.random() * 2.5,
    swayAmp: 22 + Math.random() * 36,
    terminalVy: 155 + Math.random() * 115,
    shape: Math.floor(Math.random() * 3),
  };
}

export default function PartyPopperOverlay({ burstId, onComplete }) {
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

    let particles = Array.from({ length: 260 }, (_, i) => {
      const originX = origins[i % origins.length] + (Math.random() - 0.5) * (w * 0.12);
      const targetPeakFrac = 0.02 + Math.random() * 0.18;
      const riseHeight = h * (1 - targetPeakFrac);
      const vy = -Math.sqrt(2 * gUp * riseHeight);
      const vx = (Math.random() - 0.5) * 580 + (w * 0.5 - originX) * 0.24;
      const delay = i >= 150 ? 0.16 + Math.random() * 0.08 : 0;

      const p = createConfettiPiece(originX, h + 12 + Math.random() * 24, vx, vy, delay);
      p.color = PALETTE_COLORS[i % PALETTE_COLORS.length];
      p.shape = i % 3;
      return p;
    });

    let elapsed = 0;
    let lastCursorPos = null;
    let lastMoveSpawn = 0;

    const handlePointerMove = (e) => {
      if (elapsed < 0.25 || elapsed > 5.8 || particles.length >= 440) return;
      const now = performance.now();
      if (now - lastMoveSpawn < 18) return;
      lastMoveSpawn = now;

      const cx = e.clientX;
      const cy = e.clientY;
      const dx = lastCursorPos ? cx - lastCursorPos.x : 0;
      const dy = lastCursorPos ? cy - lastCursorPos.y : 0;
      lastCursorPos = { x: cx, y: cy };

      for (let i = 0; i < 3; i++) {
        const vx = dx * 5 + (Math.random() - 0.5) * 190;
        const vy = dy * 3 - 60 - Math.random() * 140;
        particles.push(createConfettiPiece(cx, cy, vx, vy, 0));
      }
    };

    const handlePointerDown = (e) => {
      if (elapsed < 0.25 || elapsed > 5.8 || particles.length >= 440) return;
      const cx = e.clientX;
      const cy = e.clientY;
      for (let i = 0; i < 22; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 140 + Math.random() * 320;
        particles.push(
          createConfettiPiece(cx, cy, Math.cos(ang) * spd, Math.sin(ang) * spd - 140, 0)
        );
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let rafId;
    let lastTs = performance.now();

    const frame = (ts) => {
      const dt = Math.min(0.04, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const nextParticles = [];

      for (const p of particles) {
        if (elapsed < p.delay) {
          nextParticles.push(p);
          continue;
        }

        if (p.vy < 0) {
          p.vy += gUp * dt;
          p.vx *= Math.pow(0.45, dt);
        } else {
          p.vy = Math.min(p.terminalVy, p.vy + 400 * dt);
          p.vx *= Math.pow(0.16, dt);
        }

        const sway = p.vy >= 0 ? Math.sin(elapsed * p.swayFreq + p.rot) * p.swayAmp : 0;
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        if (p.y < h + 45) {
          nextParticles.push(p);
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

      particles = nextParticles;

      if (particles.length > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        onComplete?.();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [burstId, onComplete]);

  if (!burstId) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 w-full h-full"
    />
  );
}