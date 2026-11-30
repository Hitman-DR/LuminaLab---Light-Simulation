import React from "react";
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

export default function HomePage({ onNavigate }) {
  const marqueeItems = [...MARQUEE_TOPICS, ...MARQUEE_TOPICS];

  return (
    <div className="relative w-full h-[100dvh] bg-black overflow-hidden flex flex-col justify-center">
      {/* Static Homepage Background Image marked for Glisse Liquid Glass refraction */}
      <div data-glisse-backdrop className="absolute inset-0">
        <img
          src={heroBg}
          alt=""
          className="w-full h-full object-cover object-center opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 25% 50%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.65) 100%)",
          }}
        />
      </div>

      {/* Foreground Content */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 flex flex-col gap-10">
        {/* Left: Big, Large Bold Cinzel Title in #3b82f6 */}
        <div className="max-w-3xl text-left">
          <h1 className="font-cinzel-hero font-extrabold text-[#3b82f6] text-4xl sm:text-5xl lg:text-6xl leading-[1.12] tracking-wide drop-shadow-[0_6px_28px_rgba(59,130,246,0.32)]">
            LuminaLab
            <span className="block sm:inline"> - Light simulation</span>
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