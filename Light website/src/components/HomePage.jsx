import React, { useEffect, useRef } from "react";
import { Button } from "glisse";
import { Glasses, Sun, Waves, Zap } from "lucide-react";
import heroBg from "../assets/hero-bg.jpg";

const MARQUEE_TOPICS = [
  "Reflection",
  "Refraction",
  "Transmission",
  "Dispersion",
  "Blackbody Radiation",
  "Photoelectric Effect",
  "Double Slit",
];

function createRainbowStreakSprite(variant = 0) {
  const c = document.createElement("canvas");
  c.width = 360;
  c.height = 52;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(20, 26, 340, 26);
  if (variant === 0) {
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.14, "rgba(37, 99, 235, 0.85)");
    grad.addColorStop(0.34, "rgba(6, 182, 212, 0.95)");
    grad.addColorStop(0.54, "rgba(47, 188, 97, 0.95)");
    grad.addColorStop(0.72, "rgba(250, 204, 21, 0.98)");
    grad.addColorStop(0.86, "rgba(255, 68, 25, 1.0)");
    grad.addColorStop(0.94, "rgba(255, 235, 205, 0.95)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  } else {
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.16, "rgba(239, 68, 68, 0.85)");
    grad.addColorStop(0.36, "rgba(245, 158, 11, 0.92)");
    grad.addColorStop(0.56, "rgba(47, 188, 97, 0.95)");
    grad.addColorStop(0.74, "rgba(49, 177, 188, 0.98)");
    grad.addColorStop(0.89, "rgba(59, 130, 246, 0.95)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  }

  ctx.lineCap = "round";

  // Soft outer prismatic bloom
  ctx.strokeStyle = grad;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(22, 26);
  ctx.lineTo(338, 26);
  ctx.stroke();

  // Mid glow
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(22, 26);
  ctx.lineTo(338, 26);
  ctx.stroke();

  // Crisp core
  ctx.globalAlpha = 0.95;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(28, 26);
  ctx.lineTo(332, 26);
  ctx.stroke();

  return c;
}

function RainbowRainCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    const sprites = [createRainbowStreakSprite(0), createRainbowStreakSprite(1)];
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();

    const baseAngle = (39 * Math.PI) / 180;
    const streaks = Array.from({ length: 30 }, (_, i) => {
      const scale = 0.55 + Math.random() * 0.85;
      const angle = baseAngle + (Math.random() - 0.5) * 0.05;
      return {
        x: Math.random() * (w + 300) - 150,
        y: Math.random() * (h + 300) - 150,
        angle,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        speed: 65 + scale * 95,
        scale,
        alpha: 0.35 + Math.random() * 0.58,
        sprite: sprites[i % 2],
      };
    });

    let rafId;
    let lastTs = performance.now();

    const render = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (const s of streaks) {
        if (!reducedMotion) {
          s.x += s.cos * s.speed * dt;
          s.y += s.sin * s.speed * dt;

          // Wrap seamlessly back to top/left once past viewport
          if (s.x > w + 260 || s.y > h + 260) {
            if (Math.random() < 0.55) {
              s.x = Math.random() * w * 0.9 - 220;
              s.y = -180 - Math.random() * 140;
            } else {
              s.x = -240 - Math.random() * 140;
              s.y = Math.random() * h * 0.8 - 120;
            }
          }
        }

        const drawW = 360 * s.scale;
        const drawH = 52 * s.scale;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = s.alpha;
        ctx.drawImage(s.sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
    />
  );
}

export default function HomePage({ onNavigate }) {
  const marqueeItems = [...MARQUEE_TOPICS, ...MARQUEE_TOPICS];

  return (
    <div className="relative w-full h-[100dvh] bg-black overflow-hidden flex flex-col justify-center">
      {/* Static Background Image marked for Glisse Liquid Glass */}
      <div data-glisse-backdrop className="absolute inset-0">
        <img
          src={heroBg}
          alt=""
          className="w-full h-full object-cover object-center opacity-65"
        />
      </div>

      {/* Live 120fps Animated Rainbow Rain Layer */}
      <RainbowRainCanvas />

      {/* Subtle Readability Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 25% 50%, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.62) 100%)",
        }}
      />

      {/* Foreground Content */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 flex flex-col gap-10">
        {/* Left: Big, Single-Line Bold Cinzel Title in #3b82f6 */}
        <div className="w-full text-left">
          <h1 className="font-cinzel-hero font-extrabold text-[#3b82f6] text-[clamp(1.55rem,4.2vw,3.75rem)] sm:whitespace-nowrap leading-none tracking-wide drop-shadow-[0_6px_28px_rgba(59,130,246,0.32)]">
            LuminaLab - Light simulation
          </h1>
        </div>

        {/* Center: CSS-Blurred Frosted Marquee */}
        <div className="w-full flex justify-center">
          <div className="w-full max-w-4xl rounded-full bg-white/[0.04] backdrop-blur-md border border-white/10 py-3 overflow-hidden marquee-mask shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
            <div className="animate-marquee items-center">
              {marqueeItems.map((topic, i) => (
                <span
                  key={`${topic}-${i}`}
                  className="px-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-white/85 whitespace-nowrap flex items-center gap-5"
                >
                  <span>{topic}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]/80" />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Center: 4 Glisse Liquid Glass Concept Buttons */}
        <div
          style={{ "--lg-glass-bend": 0.88, "--lg-glass-dispersion": 0.48 }}
          className="w-full flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
        >
          <Button
            variant="glass"
            icon={<Glasses className="w-4 h-4" />}
            aria-label="Optics"
            onClick={() => onNavigate("optics")}
          >
            <span className="font-semibold text-sm px-1">Optics</span>
          </Button>

          <Button
            variant="glass"
            icon={<Sun className="w-4 h-4" />}
            aria-label="Blackbody Radiation"
            onClick={() => onNavigate("blackbody")}
          >
            <span className="font-semibold text-sm px-1">Blackbody Radiation</span>
          </Button>

          <Button
            variant="glass"
            icon={<Zap className="w-4 h-4" />}
            aria-label="Photoelectric Effect"
            onClick={() => onNavigate("photoelectric")}
          >
            <span className="font-semibold text-sm px-1">Photoelectric Effect</span>
          </Button>

          <Button
            variant="glass"
            icon={<Waves className="w-4 h-4" />}
            aria-label="Double Slit Experiment"
            onClick={() => onNavigate("double_slit")}
          >
            <span className="font-semibold text-sm px-1">Double Slit Experiment</span>
          </Button>
        </div>
      </main>
    </div>
  );
}