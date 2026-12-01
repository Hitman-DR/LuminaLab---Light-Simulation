import React, { memo } from "react";
import { SegmentedControl, Slider, Switch } from "glisse";
import { MATERIALS } from "../physics/dispersion.js";
import { LIGHT_SOURCES } from "../physics/presets.js";

const SOURCE_ITEMS = LIGHT_SOURCES.map((s) => ({ value: s.id, label: s.label }));
const MAT_ITEMS = [
  { value: "water", label: "Water" },
  { value: "diamond", label: "Diamond" },
];

const ControlPanel = memo(function ControlPanel({
  instrument,
  source,
  parallelBeam,
  material,
  size,
  beamAngle,
  instAngle,
  curvature,
  showNormals,
  showVirtualRays,
  showPartialReflections,
  scatteringEnabled,
  onUpdate,
}) {
  const isWaterOnly = instrument === "water_droplet";
  const isMirror =
    instrument === "plane_mirror" ||
    instrument === "concave_mirror" ||
    instrument === "convex_mirror";
  const hasCurvature =
    instrument === "convex_lens" ||
    instrument === "concave_lens" ||
    instrument === "concave_mirror" ||
    instrument === "convex_mirror";

  const activeMat = isWaterOnly ? MATERIALS.water : MATERIALS[material] || MATERIALS.water;

  return (
    <div
      style={{
        "--lg-glass-bend": 0.45,
        "--lg-glass-dispersion": 0,
        transform: "translateZ(0)",
      }}
      className="pointer-events-auto w-full sm:w-[328px] rounded-3xl p-4 bg-[#070f1e]/68 backdrop-blur-md border border-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.7)] text-white space-y-3.5 max-h-[calc(100dvh-265px)] xl:max-h-[calc(100dvh-210px)] overflow-y-auto no-scrollbar"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#058aff]">
            Light Source
          </span>
          <span className="font-numbers text-[11px] font-semibold px-2 py-0.5 rounded-md bg-black/50 text-[#2FBC61]">
            {source === "sunlight"
              ? "405–675nm"
              : source === "laser_green"
                ? "532nm"
                : "650nm"}
          </span>
        </div>
        <SegmentedControl
          aria-label="Light Source"
          items={SOURCE_ITEMS}
          value={source}
          onValueChange={(val) => onUpdate({ source: val })}
        />
        <label className="flex items-center justify-between pt-1 text-xs cursor-pointer">
          <span className="font-semibold text-white/90">Parallel 5-Ray Beam</span>
          <Switch
            aria-label="Parallel 5-Ray Beam"
            checked={parallelBeam}
            onCheckedChange={(v) => onUpdate({ parallelBeam: v })}
          />
        </label>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-cinzel font-bold text-[#058aff]">Instrument Size</span>
          <span className="font-numbers font-semibold tabular-nums px-1.5 py-0.5 rounded bg-black/45 text-[#2FBC61]">
            {Math.round(size * 100)}%
          </span>
        </div>
        <Slider
          aria-label="Instrument Size"
          min={50}
          max={170}
          step={1}
          value={Math.round(size * 100)}
          onValueChange={(v) => onUpdate({ size: v / 100 })}
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-cinzel font-bold text-[#058aff]">Emitter Aim Angle</span>
          <span className="font-numbers font-semibold tabular-nums px-1.5 py-0.5 rounded bg-black/45 text-[#2FBC61]">
            {beamAngle.toFixed(0)}°
          </span>
        </div>
        <Slider
          aria-label="Emitter Aim Angle"
          min={-65}
          max={65}
          step={1}
          value={beamAngle}
          onValueChange={(v) => onUpdate({ beamAngle: v })}
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-cinzel font-bold text-[#058aff]">Instrument Tilt</span>
          <span className="font-numbers font-semibold tabular-nums px-1.5 py-0.5 rounded bg-black/45 text-[#31B1BC]">
            {instAngle.toFixed(0)}°
          </span>
        </div>
        <Slider
          aria-label="Instrument Tilt"
          min={-180}
          max={180}
          step={1}
          value={instAngle}
          onValueChange={(v) => onUpdate({ instAngle: v })}
        />
      </div>

      {hasCurvature && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-cinzel font-bold text-[#058aff]">Surface Curvature</span>
            <span className="font-numbers font-semibold tabular-nums px-1.5 py-0.5 rounded bg-black/45 text-[#2FBC61]">
              {curvature.toFixed(2)}×
            </span>
          </div>
          <Slider
            aria-label="Surface Curvature"
            min={60}
            max={155}
            step={5}
            value={Math.round(curvature * 100)}
            onValueChange={(v) => onUpdate({ curvature: v / 100 })}
          />
        </div>
      )}

      {!isMirror && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#058aff]">
              Medium Index
            </span>
            <span className="font-numbers text-xs font-semibold px-2 py-0.5 rounded-md bg-black/50 text-[#2FBC61]">
              n = {activeMat.nD.toFixed(3)}
            </span>
          </div>
          {!isWaterOnly && (
            <SegmentedControl
              aria-label="Optical Material"
              items={MAT_ITEMS}
              value={material}
              onValueChange={(val) => onUpdate({ material: val })}
            />
          )}
        </div>
      )}

      <div className="pt-2 border-t border-white/10 space-y-2 text-xs">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-semibold text-white/90">Normals & Snell Arc</span>
          <Switch
            aria-label="Normals and Snell Arc"
            checked={showNormals}
            onCheckedChange={(v) => onUpdate({ showNormals: v })}
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-semibold text-white/90">Virtual Ray Extensions</span>
          <Switch
            aria-label="Virtual Ray Extensions"
            checked={showVirtualRays}
            onCheckedChange={(v) => onUpdate({ showVirtualRays: v })}
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-semibold text-white/90">Fresnel Partial Reflections</span>
          <Switch
            aria-label="Fresnel Partial Reflections"
            checked={showPartialReflections}
            onCheckedChange={(v) => onUpdate({ showPartialReflections: v })}
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-semibold text-white/90">Rayleigh Scatter (λ⁻⁴)</span>
          <Switch
            aria-label="Rayleigh Scatter"
            checked={scatteringEnabled}
            onCheckedChange={(v) => onUpdate({ scatteringEnabled: v })}
          />
        </label>
      </div>
    </div>
  );
});

export default ControlPanel;