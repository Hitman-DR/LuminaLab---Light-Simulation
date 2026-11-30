import React, { useEffect, useState } from "react";
import { Glass } from "glisse";

export default function TelemetryHUD({ subscribe, large = false }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    return subscribe(setItems);
  }, [subscribe]);

  return (
    <Glass
      style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}
      className={
        large
          ? "pointer-events-auto rounded-2xl px-5 py-3 bg-[#1981B1]/16 text-sm sm:text-[15px] font-numbers tabular-nums text-white flex flex-wrap items-center gap-x-5 gap-y-1.5"
          : "pointer-events-auto rounded-2xl px-3.5 py-2 bg-[#1981B1]/14 text-xs font-numbers tabular-nums text-white flex flex-wrap items-center gap-x-3.5 gap-y-1"
      }
    >
      {items.length > 0 ? (
        items.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className={item.divider ? "border-l border-white/15 pl-3" : ""}
          >
            <span
              className={
                large
                  ? "font-cinzel text-xs sm:text-[13px] font-bold text-[#058aff]"
                  : "font-cinzel text-[11px] font-bold text-[#058aff]"
              }
            >
              {item.label}{" "}
            </span>
            <span
              className={
                item.accent === "emerald"
                  ? "font-semibold text-[#2FBC61]"
                  : "font-semibold text-white"
              }
            >
              {item.value}
            </span>
          </div>
        ))
      ) : (
        <div>
          <span
            className={
              large
                ? "font-cinzel text-xs sm:text-[13px] font-bold text-[#058aff]"
                : "font-cinzel text-[11px] font-bold text-[#058aff]"
            }
          >
            STATUS{" "}
          </span>
          <span className="font-semibold text-white">READY</span>
        </div>
      )}
    </Glass>
  );
}