import React, { memo } from "react";
import { SegmentedControl, Slider, Switch } from "glisse";
import { PHOTO_METALS } from "../physics/simulationPhysics.js";

const METAL_ITEMS = Object.values(PHOTO_METALS).map((m) => ({
  value: m.id,
  label: m.symbol,
}));

const PhysicsLabControls = memo(function PhysicsLabControls({ activePage, params, onUpdate }) {
  return (
    <div
      style={{ "--lg-glass-bend": 0.45, "--lg-glass-dispersion": 0, transform: "translateZ(0)" }}
      className="pointer-events-auto w-full sm:w-[380px] rounded-3xl p-4 bg-[#070f1e]/68 backdrop-blur-md border border-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.7)] text-white space-y-3.5 max-h-[calc(100dvh-265px)] xl:max-h-[calc(100dvh-210px)] overflow-y-auto no-scrollbar"
    >
      {activePage === "blackbody" && (
        <>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Temperature (T)</span>
              <span className="font-numbers font-semibold text-[#2FBC61]">{params.bbTemp} K</span>
            </div>
            <Slider
              aria-label="Temperature"
              min={1500}
              max={13000}
              step={100}
              value={params.bbTemp}
              onValueChange={(v) => onUpdate({ bbTemp: v })}
            />
          </div>
          <label className="flex items-center justify-between text-xs cursor-pointer pt-1">
            <span className="font-semibold text-white/90">Rayleigh-Jeans UV Catastrophe</span>
            <Switch
              aria-label="Rayleigh-Jeans UV Catastrophe"
              checked={params.bbShowClassical}
              onCheckedChange={(v) => onUpdate({ bbShowClassical: v })}
            />
          </label>
        </>
      )}

      {activePage === "photoelectric" && (
        <>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#058aff]">
                Cathode Metal
              </span>
              <span className="font-numbers text-[11px] font-semibold text-[#2FBC61]">
                {PHOTO_METALS[params.peMetal]?.label}
              </span>
            </div>
            <div className="w-full flex justify-center">
              <SegmentedControl
                aria-label="Cathode Metal"
                items={METAL_ITEMS}
                value={params.peMetal}
                onValueChange={(v) => onUpdate({ peMetal: v })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Wavelength (λ)</span>
              <span className="font-numbers font-semibold text-[#2FBC61]">
                {params.peLambda} nm {params.peLambda < 380 ? "(UV)" : ""}
              </span>
            </div>
            <Slider
              aria-label="Wavelength"
              min={160}
              max={700}
              step={5}
              value={params.peLambda}
              onValueChange={(v) => onUpdate({ peLambda: v })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Light Intensity</span>
              <span className="font-numbers font-semibold text-white">{params.peIntensity}%</span>
            </div>
            <Slider
              aria-label="Light Intensity"
              min={10}
              max={100}
              step={5}
              value={params.peIntensity}
              onValueChange={(v) => onUpdate({ peIntensity: v })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Collector Voltage</span>
              <span className="font-numbers font-semibold text-[#2FBC61]">
                {params.peVoltage >= 0 ? "+" : ""}
                {params.peVoltage.toFixed(1)} V
              </span>
            </div>
            <Slider
              aria-label="Collector Voltage"
              min={-50}
              max={50}
              step={1}
              value={Math.round(params.peVoltage * 10)}
              onValueChange={(v) => onUpdate({ peVoltage: v / 10 })}
            />
          </div>
        </>
      )}

      {activePage === "double_slit" && (
        <>
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span className="font-semibold text-white/90">White Sunlight Spectrum</span>
            <Switch
              aria-label="White Sunlight Spectrum"
              checked={params.dsWhite}
              onCheckedChange={(v) => onUpdate({ dsWhite: v })}
            />
          </label>

          {!params.dsWhite && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-cinzel font-bold text-[#058aff]">Wavelength (λ)</span>
                <span className="font-numbers font-semibold text-[#2FBC61]">{params.dsLambda} nm</span>
              </div>
              <Slider
                aria-label="Wavelength"
                min={390}
                max={700}
                step={2}
                value={params.dsLambda}
                onValueChange={(v) => onUpdate({ dsLambda: v })}
              />
            </div>
          )}

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Slit Width (a)</span>
              <span className="font-numbers font-semibold text-[#2FBC61]">{params.dsSlitWidth} μm</span>
            </div>
            <Slider
              aria-label="Slit Width"
              min={2}
              max={20}
              step={1}
              value={params.dsSlitWidth}
              onValueChange={(v) => onUpdate({ dsSlitWidth: v })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Slit Separation (d)</span>
              <span className="font-numbers font-semibold text-[#2FBC61]">{params.dsSlitSep} μm</span>
            </div>
            <Slider
              aria-label="Slit Separation"
              min={18}
              max={100}
              step={2}
              value={params.dsSlitSep}
              onValueChange={(v) => onUpdate({ dsSlitSep: v })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-cinzel font-bold text-[#058aff]">Screen Distance (L)</span>
              <span className="font-numbers font-semibold text-white">{params.dsScreenDist.toFixed(1)} m</span>
            </div>
            <Slider
              aria-label="Screen Distance"
              min={8}
              max={25}
              step={1}
              value={Math.round(params.dsScreenDist * 10)}
              onValueChange={(v) => onUpdate({ dsScreenDist: v / 10 })}
            />
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-white/90">Single-Photon Build-Up</span>
              <Switch
                aria-label="Single-Photon Build-Up"
                checked={params.dsQuantum}
                onCheckedChange={(v) => onUpdate({ dsQuantum: v })}
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-white/90">Which-Way Path Detector</span>
              <Switch
                aria-label="Which-Way Path Detector"
                checked={params.dsWhichWay}
                onCheckedChange={(v) => onUpdate({ dsWhichWay: v })}
              />
            </label>
          </div>
        </>
      )}
    </div>
  );
});

export default PhysicsLabControls;