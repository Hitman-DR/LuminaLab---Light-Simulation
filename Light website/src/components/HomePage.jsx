import React, { useEffect, useRef, useState } from "react";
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

const CONCEPTS = [
  {
    id: "optics",
    label: "Optics",
    icon: <Glasses className="w-4 h-4" />,
    formula: "n₁ sin θ₁ = n₂ sin θ₂",
    summary: "Reflection, Refraction, Dispersion & Total Internal Reflection",
    accent: "#31B1BC",
  },
  {
    id: "blackbody",
    label: "Blackbody Radiation",
    icon: <Sun className="w-4 h-4" />,
    formula: "B_λ(T) = 2hc² / λ⁵(e^{hc/λkT} − 1)",
    summary: "Planck Spectral Radiance, Wien Displacement & UV Catastrophe",
    accent: "#fbbf24",
  },
  {
    id: "photoelectric",
    label: "Photoelectric Effect",
    icon: <Zap className="w-4 h-4" />,
    formula: "K_max = hν − φ",
    summary: "Quantum Work Function, Stopping Voltage & Fowler Yield",
    accent: "#2FBC61",
  },
  {
    id: "double_slit",
    label: "Double Slit Experiment",
    icon: <Waves className="w-4 h-4" />,
    formula: "I(θ) = I₀ sinc²(β) cos²(δ)",
    summary: "Wave Interference, Single-Photon Build-Up & Which-Way Collapse",
    accent: "#058aff",
  },
];

function createRainbowStreakSprite(variant = 0) {
  const c = document.createElement("canvas");
  c.width = 380;
  c.height = 56;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(20, 28, 360, 28);
  if (variant === 0) {
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.14, "rgba(37, 99, 235, 0.90)");
    grad.addColorStop(0.34, "rgba(6, 182, 212, 0.98)");
    grad.addColorStop(0.54, "rgba(47, 188, 97, 0.98)");
    grad.addColorStop(0.72, "rgba(250, 204, 21, 1.0)");
    grad.addColorStop(0.86, "rgba(255, 68, 25, 1.0)");
    grad.addColorStop(0.94, "rgba(255, 240, 215, 0.98)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  } else if (variant === 1) {
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.16, "rgba(239, 68, 68, 0.90)");
    grad.addColorStop(0.36, "rgba(245, 158, 11, 0.95)");
    grad.addColorStop(0.56, "rgba(47, 188, 97, 0.98)");
    grad.addColorStop(0.74, "rgba(49, 177, 188, 1.0)");
    grad.addColorStop(0.89, "rgba(59, 130, 246, 0.98)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  } else {
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.18, "rgba(139, 92, 246, 0.92)");
    grad.addColorStop(0.38, "rgba(5, 138, 255, 0.98)");
    grad.addColorStop(0.58, "rgba(49, 177, 188, 1.0)");
    grad.addColorStop(0.78, "rgba(255, 215, 110, 0.98)");
    grad.addColorStop(0.92, "rgba(255, 255, 255, 0.95)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  }

  ctx.lineCap = "round";

  ctx.strokeStyle = grad;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(22, 28);
  ctx.lineTo(358, 28);
  ctx.stroke();

  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(22, 28);
  ctx.lineTo(358, 28);
  ctx.stroke();

  ctx.globalAlpha = 1.0;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(28, 28);
  ctx.lineTo(352, 28);
  ctx.stroke();

  return c;
}

function InteractiveRainbowCanvas({ pointerRef, hoveredConceptRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    const sprites = [
      createRainbowStreakSprite(0),
      createRainbowStreakSprite(1),
      createRainbowStreakSprite(2),
    ];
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
    // More intense rainbow rain: 50 streaks with faster fall & richer depth
    const streaks = Array.from({ length: 50 }, (_, i) => {
      const scale = 0.5 + Math.random() * 0.95;
      const angle = baseAngle + (Math.random() - 0.5) * 0.06;
      return {
        x: Math.random() * (w + 340) - 170,
        y: Math.random() * (h + 340) - 170,
        angle,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        speed: 95 + scale * 145,
        scale,
        alpha: 0.45 + Math.random() * 0.55,
        sprite: sprites[i % 3],
      };
    });

    const sparks = [];
    const ripples = [];
    let smoothX = w * 0.5;
    let smoothY = h * 0.5;
    let smoothPresence = 0;
    let rippleTimer = 0;
    let sparkTimer = 0;
    let lastConcept = null;

    let rafId;
    let lastTs = performance.now();

    const render = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const ptr = pointerRef.current;
      const concept = hoveredConceptRef.current;

      // Smooth pointer tracking
      smoothX += (ptr.x - smoothX) * 0.14;
      smoothY += (ptr.y - smoothY) * 0.14;
      const targetPresence = ptr.active ? 1 : 0;
      smoothPresence += (targetPresence - smoothPresence) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Cursor-revealed Dusk Blue precision micro-grid + optical lens glow
      if (smoothPresence > 0.02) {
        ctx.save();
        const lensRadius = 210;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, lensRadius, 0, Math.PI * 2);
        ctx.clip();

        // Subtle grid inside cursor spotlight
        const step = 28;
        ctx.strokeStyle = `rgba(53, 81, 146, ${0.32 * smoothPresence})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const startX = Math.floor((smoothX - lensRadius) / step) * step;
        const endX = smoothX + lensRadius;
        const startY = Math.floor((smoothY - lensRadius) / step) * step;
        const endY = smoothY + lensRadius;
        for (let gx = startX; gx <= endX; gx += step) {
          ctx.moveTo(gx, startY);
          ctx.lineTo(gx, endY);
        }
        for (let gy = startY; gy <= endY; gy += step) {
          ctx.moveTo(startX, gy);
          ctx.lineTo(endX, gy);
        }
        ctx.stroke();

        // Radial fade mask over the spotlight
        const halo = ctx.createRadialGradient(smoothX, smoothY, 10, smoothX, smoothY, lensRadius);
        halo.addColorStop(0, `rgba(5, 138, 255, ${0.14 * smoothPresence})`);
        halo.addColorStop(0.5, `rgba(49, 177, 188, ${0.06 * smoothPresence})`);
        halo.addColorStop(1, "rgba(0, 0, 0, 1)");
        ctx.fillStyle = halo;
        ctx.fillRect(smoothX - lensRadius, smoothY - lensRadius, lensRadius * 2, lensRadius * 2);
        ctx.restore();
      }

      // 2. Phenomenon-specific background reactions when hovering a concept button
      if (concept === "blackbody") {
        const bbGlow = ctx.createRadialGradient(smoothX, smoothY, 20, smoothX, smoothY, 340);
        bbGlow.addColorStop(0, "rgba(251, 191, 36, 0.16)");
        bbGlow.addColorStop(0.45, "rgba(255, 95, 31, 0.08)");
        bbGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = bbGlow;
        ctx.fillRect(0, 0, w, h);
      } else if (concept === "double_slit") {
        rippleTimer += dt;
        if (lastConcept !== "double_slit" || rippleTimer > 0.45) {
          rippleTimer = 0;
          ripples.push({ x: smoothX, y: smoothY, r: 12, alpha: 0.55 });
        }
      } else if (concept === "photoelectric") {
        sparkTimer += dt;
        if (sparkTimer > 0.06 && sparks.length < 35) {
          sparkTimer = 0;
          sparks.push({
            x: smoothX + (Math.random() - 0.5) * 140,
            y: smoothY + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 30,
            vy: -55 - Math.random() * 75,
            life: 1.0,
            color: "#2FBC61",
            size: 2.2 + Math.random() * 2,
          });
        }
      }
      lastConcept = concept;

      // Fast mouse swipe prismatic dispersion sparks
      if (ptr.speed > 320 && sparks.length < 40 && Math.random() < 0.45) {
        const palette = ["#058aff", "#31B1BC", "#2FBC61", "#facc15", "#ff4419"];
        sparks.push({
          x: smoothX + (Math.random() - 0.5) * 24,
          y: smoothY + (Math.random() - 0.5) * 24,
          vx: Math.cos(baseAngle) * 110 + (Math.random() - 0.5) * 40,
          vy: Math.sin(baseAngle) * 110 + (Math.random() - 0.5) * 40,
          life: 1.0,
          color: palette[Math.floor(Math.random() * palette.length)],
          size: 1.8 + Math.random() * 2,
        });
      }
      ptr.speed *= 0.85;

      ctx.globalCompositeOperation = "lighter";

      // Update & draw ripples (Double Slit hover)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 160 * dt;
        rp.alpha -= 0.42 * dt;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(49, 177, 188, ${rp.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Update & draw sparks (Photoelectric + swipe dispersion)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= 1.45 * dt;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.life * 0.85;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Intense Falling Rainbow Rain with Cursor Refraction Deflection
      const rainBoost = concept === "optics" ? 1.32 : 1.0;
      for (const s of streaks) {
        if (!reducedMotion) {
          s.x += s.cos * s.speed * rainBoost * dt;
          s.y += s.sin * s.speed * rainBoost * dt;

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

        // Refractive deflection near cursor
        let deflect = 0;
        let proxBoost = 0;
        if (smoothPresence > 0.05) {
          const dx = s.x - smoothX;
          const dy = s.y - smoothY;
          const dist = Math.hypot(dx, dy);
          if (dist < 210) {
            const factor = (1 - dist / 210) * smoothPresence;
            // Bend angle subtly based on side of cursor
            const cross = dx * s.sin - dy * s.cos;
            deflect = (cross >= 0 ? 1 : -1) * factor * 0.14;
            proxBoost = factor * 0.35;
          }
        }

        const drawW = 380 * s.scale;
        const drawH = 56 * s.scale;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle + deflect);
        ctx.globalAlpha = Math.min(1, s.alpha * rainBoost + proxBoost);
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
  }, [pointerRef, hoveredConceptRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
    />
  );
}

function ConceptHoverButton({ concept, isHovered, onHover, onClick }) {
  const [sheen, setSheen] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSheen({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      onMouseEnter={() => onHover(concept.id)}
      onMouseLeave={() => onHover(null)}
      onMouseMove={handleMouseMove}
      className="relative rounded-full transition-transform duration-300 ease-out hover:-translate-y-1 hover:scale-[1.03]"
    >
      {/* Subtle cursor-tracked optical rim glow */}
      <div
        className="pointer-events-none absolute -inset-[1px] rounded-full transition-opacity duration-300"
        style={{
          opacity: isHovered ? 0.9 : 0,
          background: `radial-gradient(110px circle at ${sheen.x}% ${sheen.y}%, ${concept.accent}66, transparent 70%)`,
        }}
      />
      <Button
        variant="glass"
        icon={concept.icon}
        aria-label={concept.label}
        onClick={onClick}
      >
        <span className="font-semibold text-sm px-1">{concept.label}</span>
      </Button>
    </div>
  );
}

export default function HomePage({ onNavigate }) {
  const marqueeItems = [...MARQUEE_TOPICS, ...MARQUEE_TOPICS];
  const [hoveredConcept, setHoveredConcept] = useState(null);

  const hoveredConceptRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, speed: 0, active: false, lastX: 0, lastY: 0, lastT: 0 });

  const handleConceptHover = (id) => {
    setHoveredConcept(id);
    hoveredConceptRef.current = id;
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch") return;
    const now = performance.now();
    const p = pointerRef.current;
    const dt = Math.max(0.008, (now - p.lastT) / 1000);
    const dist = p.active ? Math.hypot(e.clientX - p.lastX, e.clientY - p.lastY) : 0;
    p.x = e.clientX;
    p.y = e.clientY;
    p.speed = Math.min(1800, dist / dt);
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    p.lastT = now;
    p.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const activeMeta = CONCEPTS.find((c) => c.id === hoveredConcept);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-[100dvh] bg-black overflow-hidden flex flex-col justify-center"
    >
      {/* Static Background Image marked for Glisse Liquid Glass */}
      <div data-glisse-backdrop className="absolute inset-0">
        <img
          src={heroBg}
          alt=""
          className="w-full h-full object-cover object-center opacity-70"
        />
      </div>

      {/* Intense Animated Rainbow Rain + Cursor Refraction & Concept Hover FX */}
      <InteractiveRainbowCanvas pointerRef={pointerRef} hoveredConceptRef={hoveredConceptRef} />

      {/* Subtle Readability Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 25% 50%, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.62) 100%)",
        }}
      />

      {/* Foreground Content */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 flex flex-col gap-9">
        {/* Left: Big, Single-Line Bold Cinzel Title in #3b82f6 */}
        <div className="w-full text-left">
          <h1 className="font-cinzel-hero font-extrabold text-[#3b82f6] text-[clamp(1.55rem,4.2vw,3.75rem)] sm:whitespace-nowrap leading-none tracking-wide drop-shadow-[0_6px_28px_rgba(59,130,246,0.34)]">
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

        {/* Center: 4 Glisse Liquid Glass Concept Buttons (Option 2 Hover Effects) */}
        <div className="w-full flex flex-col items-center gap-4">
          <div
            style={{ "--lg-glass-bend": 0.88, "--lg-glass-dispersion": 0.48 }}
            className="w-full flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
          >
            {CONCEPTS.map((concept) => (
              <ConceptHoverButton
                key={concept.id}
                concept={concept}
                isHovered={hoveredConcept === concept.id}
                onHover={handleConceptHover}
                onClick={() => onNavigate(concept.id)}
              />
            ))}
          </div>

          {/* Live Physics Formula & Description Strip (fixed height -> zero layout shift) */}
          <div className="min-h-[42px] flex items-center justify-center px-4">
            <div
              className={`rounded-full px-4 py-1.5 bg-white/[0.04] backdrop-blur-md border border-white/10 transition-all duration-300 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs ${
                activeMeta ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 pointer-events-none"
              }`}
            >
              {activeMeta && (
                <>
                  <span
                    className="font-numbers font-bold"
                    style={{ color: activeMeta.accent }}
                  >
                    {activeMeta.formula}
                  </span>
                  <span className="text-white/30 hidden sm:inline">•</span>
                  <span className="text-white/80 font-medium text-center">
                    {activeMeta.summary}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}