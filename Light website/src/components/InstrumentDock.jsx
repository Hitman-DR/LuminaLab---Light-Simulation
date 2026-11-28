import React, { memo } from "react";
import { TabBar } from "glisse";
import { Circle, Diamond, Disc, FlipHorizontal2, Glasses, Minus, Square, Triangle } from "lucide-react";
import { INSTRUMENTS } from "../physics/presets.js";

const ICONS = {
  convex_lens: <Glasses className="w-4 h-4" />,
  concave_lens: <Disc className="w-4 h-4" />,
  concave_mirror: <FlipHorizontal2 className="w-4 h-4" />,
  convex_mirror: <Circle className="w-4 h-4" />,
  plane_mirror: <Minus className="w-4 h-4 rotate-90" />,
  glass_block: <Square className="w-4 h-4" />,
  glass_prism: <Triangle className="w-4 h-4" />,
  water_droplet: <Diamond className="w-4 h-4" />,
};

const InstrumentDock = memo(function InstrumentDock({ instrument, onChange }) {
  const items = INSTRUMENTS.map((item) => ({
    value: item.id,
    label: item.short,
    icon: ICONS[item.id],
  }));

  return (
    <div
      style={{ "--lg-glass-bend": 0.78, "--lg-glass-dispersion": 0.12 }}
      className="pointer-events-auto max-w-[96vw] overflow-x-auto no-scrollbar py-1"
    >
      <div className="w-fit mx-auto">
        <TabBar
          aria-label="Optical Instruments"
          items={items}
          value={instrument}
          onValueChange={onChange}
        />
      </div>
    </div>
  );
});

export default InstrumentDock;