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
    accent: "#31B1BC",
  },
  {
    id: "blackbody",
    label: "Blackbody Radiation",
    icon: <Sun className="w-4 h-4" />,
    accent: "#fbbf24",
  },
  {
    id: "photoelectric",
    label: "Photoelectric Effect",
    icon: <Zap className="w-4 h-4" />,
    accent: "#2FBC61",
  },
  {
    id: "double_slit",
    label: "Double Slit Experiment",
    icon: <Waves className="w-4 h-4" />,
    accent: "#058aff",
  },
];

const SPARK_PALETTE = ["#058aff", "#31B1BC", "#2FBC61", "#facc15", "#ff4419", "#a855f7"];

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

function InteractiveRainbowCanvas({ pointerRef, hoveredConceptRef, burstQueueRef, buttonsRowRef }) {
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
    let buttonsRect = null;

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (buttonsRowRef.current) {
        buttonsRect = buttonsRowRef.current.getBoundingClientRect();
      }
    };
    measure();

    const baseAngle = (39 * Math.PI) / 180;
    const streaks = Array.from({ length: 52 }, (_, i) => {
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
        alpha: 0.46 + Math.random() * 0.54,
        sprite: sprites[i % 3],
      };
    });

    const sparks = [];
    const ripples = [];
    const shockwaves = [];
    let smoothX = w * 0.5;
    let smoothY = h * 0.5;
    let smoothPresence = 0;
    let smoothReticle = 0;
    let rippleTimer = 0;
    let sparkTimer = 0;
    let lastConcept = null;
    let lensSpin = 0;

    let rafId;
    let lastTs = performance.now();

    const render = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      lensSpin += dt * 0.9;

      const ptr = pointerRef.current;
      const concept = hoveredConceptRef.current;

      smoothX += (ptr.x - smoothX) * 0.16;
      smoothY += (ptr.y - smoothY) * 0.16;
      smoothPresence += ((ptr.active ? 1 : 0) - smoothPresence) * 0.1;

      // Detect whether cursor is over or near the 4 concept buttons
      let nearButtons = Boolean(concept);
      if (!nearButtons && ptr.active && buttonsRect) {
        const pad = 52;
        if (
          smoothX >= buttonsRect.left - pad &&
          smoothX <= buttonsRect.right + pad &&
          smoothY >= buttonsRect.top - pad &&
          smoothY <= buttonsRect.bottom + pad
        ) {
          nearButtons = true;
        }
      }
      smoothReticle += ((ptr.active && !nearButtons ? 1 : 0) - smoothReticle) * 0.14;

      // Color ripple shockwaves when clicked
      while (burstQueueRef.current.length > 0) {
        const b = burstQueueRef.current.shift();
        shockwaves.push(
          { x: b.x, y: b.y, r: 8, speed: 440, alpha: 0.95, color: "#ff4419", width: 2.6 },
          { x: b.x, y: b.y, r: 4, speed: 390, alpha: 0.95, color: "#2FBC61", width: 2.3 },
          { x: b.x, y: b.y, r: 2, speed: 340, alpha: 0.98, color: "#058aff", width: 2.5 }
        );
        for (let k = 0; k < 22 && sparks.length < 95; k++) {
          const ang = (k / 22) * Math.PI * 2 + Math.random() * 0.2;
          const spd = 150 + Math.random() * 210;
          sparks.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 1.0,
            color: SPARK_PALETTE[k % SPARK_PALETTE.length],
            size: 2.4 + Math.random() * 2.2,
          });
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Cursor-revealed Dusk Blue precision grid + caustic lens spotlight
      if (smoothPresence > 0.02) {
        ctx.save();
        const lensRadius = 220;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, lensRadius, 0, Math.PI * 2);
        ctx.clip();

        const step = 28;
        ctx.strokeStyle = `rgba(53, 81, 146, ${0.40 * smoothPresence})`;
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

        const halo = ctx.createRadialGradient(smoothX, smoothY, 8, smoothX, smoothY, lensRadius);
        halo.addColorStop(0, `rgba(5, 138, 255, ${0.20 * smoothPresence})`);
        halo.addColorStop(0.45, `rgba(49, 177, 188, ${0.09 * smoothPresence})`);
        halo.addColorStop(1, "rgba(0, 0, 0, 1)");
        ctx.fillStyle = halo;
        ctx.fillRect(smoothX - lensRadius, smoothY - lensRadius, lensRadius * 2, lensRadius * 2);
        ctx.restore();
      }

      // 2. Phenomenon-specific hover effects on the 4 concept buttons
      if (concept === "blackbody") {
        const bbGlow = ctx.createRadialGradient(smoothX, smoothY, 20, smoothX, smoothY, 360);
        bbGlow.addColorStop(0, "rgba(251, 191, 36, 0.20)");
        bbGlow.addColorStop(0.45, "rgba(255, 95, 31, 0.10)");
        bbGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = bbGlow;
        ctx.fillRect(0, 0, w, h);
      } else if (concept === "double_slit") {
        rippleTimer += dt;
        if (lastConcept !== "double_slit" || rippleTimer > 0.4) {
          rippleTimer = 0;
          ripples.push({ x: smoothX, y: smoothY, r: 16, alpha: 0.65 });
        }
      } else if (concept === "photoelectric") {
        sparkTimer += dt;
        if (sparkTimer > 0.05 && sparks.length < 70) {
          sparkTimer = 0;
          sparks.push({
            x: smoothX + (Math.random() - 0.5) * 150,
            y: smoothY + (Math.random() - 0.5) * 28,
            vx: (Math.random() - 0.5) * 35,
            vy: -70 - Math.random() * 85,
            life: 1.0,
            color: "#2FBC61",
            size: 2.3 + Math.random() * 2,
          });
        }
      }
      lastConcept = concept;

      // Multi-color swipe dispersion sparks
      if (ptr.active && ptr.speed > 140 && sparks.length < 85 && Math.random() < 0.72) {
        sparks.push({
          x: smoothX + (Math.random() - 0.5) * 26,
          y: smoothY + (Math.random() - 0.5) * 26,
          vx: Math.cos(baseAngle) * 120 + (Math.random() - 0.5) * 70,
          vy: Math.sin(baseAngle) * 120 + (Math.random() - 0.5) * 70,
          life: 1.0,
          color: SPARK_PALETTE[Math.floor(Math.random() * SPARK_PALETTE.length)],
          size: 2.0 + Math.random() * 2.4,
        });
      }
      ptr.speed *= 0.85;

      ctx.globalCompositeOperation = "lighter";

      // Click Chromatic Color Ripples
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += sw.speed * dt;
        sw.alpha -= 1.0 * dt;
        if (sw.alpha <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = sw.width;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Double-Slit Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 170 * dt;
        rp.alpha -= 0.45 * dt;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(49, 177, 188, ${rp.alpha})`;
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Photon & Dispersion Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= 1.35 * dt;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.life * 0.9;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Steady Intense Rainbow Rain (no cursor stick bending/pushing)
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

        const drawW = 380 * s.scale;
        const drawH = 56 * s.scale;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = Math.min(1, s.alpha * rainBoost);
        ctx.drawImage(s.sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }

      // 4. Rotating Prismatic Circle Outline (fades out cleanly when near buttons)
      if (smoothReticle > 0.03) {
        ctx.globalAlpha = 0.65 * smoothReticle;
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "#31B1BC";
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, 44, lensSpin, lensSpin + Math.PI * 0.75);
        ctx.stroke();

        ctx.strokeStyle = "#058aff";
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, 44, lensSpin + Math.PI, lensSpin + Math.PI * 1.75);
        ctx.stroke();

        ctx.strokeStyle = "#a855f7";
        ctx.globalAlpha = 0.45 * smoothReticle;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, 54, -lensSpin * 0.7, -lensSpin * 0.7 + Math.PI * 0.9);
        ctx.stroke();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", measure);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", measure);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pointerRef, hoveredConceptRef, burstQueueRef, buttonsRowRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
    />
  );
}

function ConceptHoverButton({ concept, isHovered, onHover, onClick }) {
  const [sheen, setSheen] = useState({ x: 50, y: 50 });
  const [touchActive, setTouchActive] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSheen({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleTouchStart = (e) => {
    setTouchActive(true);
    onHover(concept.id);
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    setSheen({
      x: ((touch.clientX - rect.left) / rect.width) * 100,
      y: ((touch.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleTouchEnd = (e) => {
    setTouchActive(false);
    onHover(null);
  };

  const isActive = isHovered || touchActive;

  return (
    <div
      onMouseEnter={() => onHover(concept.id)}
      onMouseLeave={() => onHover(null)}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className="relative rounded-full transition-transform duration-300 ease-out hover:-translate-y-1 hover:scale-[1.03] active:scale-[0.98]"
      style={{ transform: isActive ? 'scale(1.03)' : undefined }}
    >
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
  const buttonsRowRef = useRef(null);
  const burstQueueRef = useRef([]);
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

  const handlePointerDown = (e) => {
    if (e.target.closest("button")) return;
    burstQueueRef.current.push({ x: e.clientX, y: e.clientY });
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const now = performance.now();
      const p = pointerRef.current;
      const dt = Math.max(0.008, (now - p.lastT) / 1000);
      const dist = p.active ? Math.hypot(touch.clientX - p.lastX, touch.clientY - p.lastY) : 0;
      p.x = touch.clientX;
      p.y = touch.clientY;
      p.speed = Math.min(1800, dist / dt);
      p.lastX = touch.clientX;
      p.lastY = touch.clientY;
      p.lastT = now;
      p.active = true;
    }
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 1 && !e.target.closest("button")) {
      const touch = e.touches[0];
      burstQueueRef.current.push({ x: touch.clientX, y: touch.clientY });
      pointerRef.current.active = true;
    }
  };

  const handleTouchEnd = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      onTouchMove={handleTouchMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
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

      {/* Intense Animated Rainbow Rain + Click Color Ripples + Smart Cursor Reticle */}
      <InteractiveRainbowCanvas
        pointerRef={pointerRef}
        hoveredConceptRef={hoveredConceptRef}
        burstQueueRef={burstQueueRef}
        buttonsRowRef={buttonsRowRef}
      />

      {/* Subtle Readability Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 25% 50%, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.62) 100%)",
        }}
      />

      {/* Foreground Content */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 flex flex-col gap-10">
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

        {/* Center: 4 Glisse Liquid Glass Concept Buttons */}
        <div
          ref={buttonsRowRef}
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
      </main>
    </div>
  );
}