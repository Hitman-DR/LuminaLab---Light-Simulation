import React, { useEffect, useState } from "react";
import { Glass } from "glisse";

export default function TelemetryHUD({ subscribe }) {
  const [telemetry, setTelemetry] = useState(null);

  useEffect(() => {
    return subscribe(setTelemetry);
  }, [subscribe]);

  const p = telemetry?.primaryTelemetry;
  const f = telemetry?.focalLength;

  return (
    <Glass
      style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}
      className="pointer-events-auto rounded-2xl px-3.5 py-2 bg-[#1981B1]/14 text-xs font-numbers tabular-nums text-white flex flex-wrap items-center gap-x-3.5 gap-y-1"
    >
      <div>
        <span className="font-cinzel text-[11px] font-bold text-[#058aff]">θi </span>
        <span className="font-semibold text-white">{p ? `${p.thetaI.toFixed(1)}°` : "—"}</span>
      </div>
      <div>
        <span className="font-cinzel text-[11px] font-bold text-[#058aff]">
          {p?.tir ? "TIR " : p?.thetaT !== null && p ? "θt " : "θr "}
        </span>
        <span className={p?.tir ? "font-semibold text-[#2FBC61]" : "font-semibold text-white"}>
          {!p
            ? "—"
            : p.tir
              ? `${p.thetaR.toFixed(1)}° (100% R)`
              : p.thetaT !== null
                ? `${p.thetaT.toFixed(1)}°`
                : `${p.thetaR.toFixed(1)}°`}
        </span>
      </div>
      <div>
        <span className="font-cinzel text-[11px] font-bold text-[#058aff]">R/T </span>
        <span className="font-semibold text-white">
          {p ? `${(p.reflectance * 100).toFixed(1)}% / ${(p.transmittance * 100).toFixed(1)}%` : "—"}
        </span>
      </div>
      {p?.criticalAngle !== null && p?.criticalAngle !== undefined && (
        <div>
          <span className="font-cinzel text-[11px] font-bold text-[#058aff]">θc </span>
          <span className="font-semibold text-[#2FBC61]">{p.criticalAngle.toFixed(1)}°</span>
        </div>
      )}
      {f !== null && Number.isFinite(f) && (
        <div className="border-l border-white/15 pl-3">
          <span className="font-cinzel text-[11px] font-bold text-[#058aff]">f </span>
          <span className="font-semibold text-[#2FBC61]">{(f / 100).toFixed(2)} u</span>
        </div>
      )}
    </Glass>
  );
}