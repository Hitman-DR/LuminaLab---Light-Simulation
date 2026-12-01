import React, { useCallback, useMemo, useRef, useState } from "react";
import { Button, Glass, TabBar } from "glisse";
import {
  Camera,
  Flame,
  Focus,
  HelpCircle,
  Home,
  Rainbow,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Triangle,
} from "lucide-react";
import HomePage from "./components/HomePage.jsx";
import OpticalCanvas from "./components/OpticalCanvas.jsx";
import PhysicsLabCanvas from "./components/PhysicsLabCanvas.jsx";
import InstrumentDock from "./components/InstrumentDock.jsx";
import ControlPanel from "./components/ControlPanel.jsx";
import PhysicsLabControls from "./components/PhysicsLabControls.jsx";
import TelemetryHUD from "./components/TelemetryHUD.jsx";
import QuizPanel from "./components/QuizPanel.jsx";
import PartyPopperOverlay from "./components/PartyPopperOverlay.jsx";
import { PRESETS } from "./physics/presets.js";

const INITIAL_OPTICS_STATE = {
  instrument: "convex_lens",
  source: "laser_green",
  parallelBeam: true,
  material: "water",
  size: 1.1,
  instAngle: 0,
  beamAngle: 0,
  curvature: 1.25,
  sourceOffset: { x: -330, y: 0 },
  showNormals: true,
  showVirtualRays: true,
  showPartialReflections: false,
  scatteringEnabled: false,
};

const INITIAL_LAB_PARAMS = {
  bbTemp: 5800,
  bbShowClassical: true,
  peLambda: 240,
  peMetal: "cs",
  peIntensity: 75,
  peVoltage: 0.0,
  dsLambda: 532,
  dsSlitWidth: 8,
  dsSlitSep: 44,
  dsScreenDist: 1.4,
  dsQuantum: false,
  dsWhichWay: false,
  dsWhite: false,
};

const PRESET_ICONS = {
  rainbow42: <Rainbow className="w-3.5 h-3.5" />,
  newton_prism: <Triangle className="w-3.5 h-3.5" />,
  tir_block: <ShieldAlert className="w-3.5 h-3.5" />,
  convex_focus: <Focus className="w-3.5 h-3.5" />,
  concave_focus: <Flame className="w-3.5 h-3.5" />,
};

const PAGE_TITLES = {
  optics: "Optics",
  blackbody: "Blackbody Radiation",
  photoelectric: "Photoelectric Effect",
  double_slit: "Double Slit Experiment",
};

export default function App() {
  const canvasRef = useRef(null);
  const telemetrySubscribersRef = useRef(new Set());

  const [page, setPage] = useState("home");
  const [simState, setSimState] = useState(INITIAL_OPTICS_STATE);
  const [labParams, setLabParams] = useState(INITIAL_LAB_PARAMS);
  const [activePresetId, setActivePresetId] = useState("convex_focus");
  const [panelOpen, setPanelOpen] = useState(true);
  const [quizOpen, setQuizOpen] = useState(false);
  const [partyBurstId, setPartyBurstId] = useState(0);

  const subscribeTelemetry = useCallback((fn) => {
    telemetrySubscribersRef.current.add(fn);
    return () => telemetrySubscribersRef.current.delete(fn);
  }, []);

  const emitTelemetry = useCallback((items) => {
    telemetrySubscribersRef.current.forEach((fn) => fn(items));
  }, []);

  const handleUpdateOptics = useCallback((patch) => {
    setActivePresetId("custom");
    setSimState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUpdateLab = useCallback((patch) => {
    setLabParams((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleExperimentTab = useCallback((id) => {
    if (id === "custom") return;
    const found = PRESETS.find((p) => p.id === id);
    if (!found) return;
    setActivePresetId(found.id);
    setSimState((prev) => ({ ...prev, ...found.state }));
  }, []);

  const handleInstrumentChange = useCallback((instrument) => {
    setActivePresetId("custom");
    setSimState((prev) => ({
      ...prev,
      instrument,
      material: instrument === "water_droplet" ? "water" : prev.material,
    }));
  }, []);

  const handleReset = useCallback(() => {
    if (page === "optics") {
      setActivePresetId("convex_focus");
      setSimState(INITIAL_OPTICS_STATE);
    } else {
      setLabParams(INITIAL_LAB_PARAMS);
    }
  }, [page]);

  const handleExportPNG = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const name = page === "optics" ? simState.instrument : page;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `luminalab-${name}.png`;
    a.click();
  }, [page, simState.instrument]);

  const handleToggleQuiz = useCallback(() => {
    setQuizOpen((prev) => {
      const next = !prev;
      if (next && window.innerWidth < 768) {
        setPanelOpen(false);
      }
      return next;
    });
  }, []);

  const handleTogglePanel = useCallback(() => {
    setPanelOpen((prev) => {
      const next = !prev;
      if (next && window.innerWidth < 768) {
        setQuizOpen(false);
      }
      return next;
    });
  }, []);

  const handleFinishQuiz = useCallback(() => {
    setPartyBurstId((id) => id + 1);
  }, []);

  const handleNavigate = useCallback((target) => {
    setQuizOpen(false);
    setPage(target);
  }, []);

  const experimentTabItems = useMemo(() => {
    const items = PRESETS.map((p) => ({
      value: p.id,
      label: p.name,
      icon: PRESET_ICONS[p.id],
    }));
    if (activePresetId === "custom") {
      items.push({
        value: "custom",
        label: "Custom",
        icon: <Sparkles className="w-3.5 h-3.5" />,
      });
    }
    return items;
  }, [activePresetId]);

  if (page === "home") {
    return <HomePage onNavigate={handleNavigate} />;
  }

  return (
    <div className="relative w-full h-[100dvh] bg-black overflow-hidden">
      <div className="absolute inset-0">
        {page === "optics" ? (
          <OpticalCanvas
            canvasRef={canvasRef}
            simState={simState}
            onUpdateState={handleUpdateOptics}
            onEmitTelemetry={emitTelemetry}
          />
        ) : (
          <PhysicsLabCanvas
            canvasRef={canvasRef}
            activePage={page}
            params={labParams}
            onEmitTelemetry={emitTelemetry}
          />
        )}
      </div>

      {/* Floating Top Bar */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-20 p-3 sm:p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Liquid Glass Home Icon Button inside every concept */}
            <div
              style={{ "--lg-glass-bend": 0.78, "--lg-glass-dispersion": 0.15 }}
              className="pointer-events-auto"
            >
              <Button
                variant="glass"
                icon={<Home className="w-4 h-4" />}
                aria-label="Home"
                onClick={() => handleNavigate("home")}
              />
            </div>

            <Glass
              style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}
              className="pointer-events-auto rounded-2xl px-4 py-2 bg-[#355192]/22 flex items-center gap-2.5"
            >
              <span className="font-cinzel text-sm sm:text-base font-bold tracking-wide text-[#058aff]">
                LuminaLab - {PAGE_TITLES[page]}
              </span>
            </Glass>
          </div>

          {/* Top-Right Action Row: Quiz lives cleanly beside Snapshot/Reset/Controls (never intersects ControlPanel) */}
          <div className="pointer-events-auto flex items-center gap-1.5 scale-[0.84] origin-top-right">
            <Button
              variant={quizOpen ? "tinted" : "glass"}
              icon={<HelpCircle className="w-3.5 h-3.5" />}
              aria-label="Toggle Quiz"
              onClick={handleToggleQuiz}
            >
              <span className="text-xs font-bold">{quizOpen ? "Close Quiz" : "Quiz"}</span>
            </Button>
            <Button
              variant="glass"
              icon={<Camera className="w-3.5 h-3.5" />}
              aria-label="Export PNG"
              onClick={handleExportPNG}
            >
              <span className="hidden sm:inline text-xs font-semibold">Snapshot</span>
            </Button>
            <Button
              variant="glass"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              aria-label="Reset Bench"
              onClick={handleReset}
            >
              <span className="hidden sm:inline text-xs font-semibold">Reset</span>
            </Button>
            <Button
              variant="tinted"
              icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              aria-label="Toggle Controls"
              onClick={handleTogglePanel}
            >
              <span className="text-xs font-bold">{panelOpen ? "Hide Controls" : "Controls"}</span>
            </Button>
          </div>
        </div>

        {/* Experiments TabBar (Optics mode) */}
        {page === "optics" && (
          <div
            style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}
            className="pointer-events-auto max-w-[96vw] overflow-x-auto no-scrollbar py-0.5"
          >
            <div className="w-fit">
              <TabBar
                aria-label="Experiments"
                items={experimentTabItems}
                value={activePresetId}
                onValueChange={handleExperimentTab}
              />
            </div>
          </div>
        )}
      </header>

      {/* Smooth Liquid Glass Quiz Card (left-anchored so it never collides with ControlPanel) */}
      <QuizPanel
        topic={page}
        isOpen={quizOpen}
        onMinimize={() => setQuizOpen(false)}
        onFinishQuiz={handleFinishQuiz}
      />

      {/* Right Floating Control Panel */}
      {panelOpen && (
        <aside className="pointer-events-none fixed right-3 left-3 sm:left-auto sm:right-4 top-[132px] sm:top-[128px] z-20 flex justify-end">
          {page === "optics" ? (
            <ControlPanel
              instrument={simState.instrument}
              source={simState.source}
              parallelBeam={simState.parallelBeam}
              material={simState.material}
              size={simState.size}
              beamAngle={simState.beamAngle}
              instAngle={simState.instAngle}
              curvature={simState.curvature}
              showNormals={simState.showNormals}
              showVirtualRays={simState.showVirtualRays}
              showPartialReflections={simState.showPartialReflections}
              scatteringEnabled={simState.scatteringEnabled}
              onUpdate={handleUpdateOptics}
            />
          ) : (
            <PhysicsLabControls
              activePage={page}
              params={labParams}
              onUpdate={handleUpdateLab}
            />
          )}
        </aside>
      )}

      {/* Bottom-Left Shifted Telemetry Bar */}
      <div className="pointer-events-none fixed bottom-[86px] left-3 xl:bottom-5 xl:left-4 z-20 max-w-[calc(100vw-24px)]">
        <TelemetryHUD subscribe={subscribeTelemetry} large={page !== "optics"} />
      </div>

      {/* Bottom-Center Glisse Instrument Dock (Optics mode) */}
      {page === "optics" && (
        <footer className="pointer-events-none fixed bottom-3 sm:bottom-5 inset-x-0 z-20 flex justify-center px-3">
          <InstrumentDock instrument={simState.instrument} onChange={handleInstrumentChange} />
        </footer>
      )}

      {/* Party Popper Confetti Celebration Overlay */}
      <PartyPopperOverlay burstId={partyBurstId} />
    </div>
  );
}