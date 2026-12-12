import React, { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { Button, Glass } from "glisse";
import {
  Camera,
  Flame,
  Focus,
  GraduationCap,
  Home,
  Rainbow,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Triangle,
  ChevronDown,
} from "lucide-react";
import HomePage from "./components/HomePage.jsx";
import OpticalCanvas from "./components/OpticalCanvas.jsx";
import PhysicsLabCanvas from "./components/PhysicsLabCanvas.jsx";
import BottomSheet from "./components/BottomSheet.jsx";
import QuizPanel from "./components/QuizPanel.jsx";
import PartyPopperOverlay from "./components/PartyPopperOverlay.jsx";
import { PRESETS } from "./physics/presets.js";

const INITIAL_OPTICS_STATE = {
  instrument: "convex_lens",
  source: "laser_green",
  parallelBeam: true,
  material: "glass",
  size: 1.1,
  instAngle: 0,
  beamAngle: 0,
  curvature: 1.05,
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
  const [isMobile, setIsMobile] = useState(false);

  const [page, setPage] = useState("home");
  const [simState, setSimState] = useState(INITIAL_OPTICS_STATE);
  const [labParams, setLabParams] = useState(INITIAL_LAB_PARAMS);
  const [activePresetId, setActivePresetId] = useState("convex_focus");
  const [panelOpen, setPanelOpen] = useState(true);
  const [quizOpen, setQuizOpen] = useState(false);
  const [partyBurstId, setPartyBurstId] = useState(0);

  // Track mobile breakpoint
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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
      material:
        instrument === "water_droplet"
          ? "water"
          : prev.material === "water"
            ? "glass"
            : prev.material,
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
    setQuizOpen((prev) => !prev);
  }, []);

  const handleTogglePanel = useCallback(() => {
    setPanelOpen((prev) => !prev);
  }, []);

  const handleFinishQuiz = useCallback(() => {
    setPartyBurstId((id) => id + 1);
  }, []);

  const handleClearBurst = useCallback(() => {
    setPartyBurstId(0);
  }, []);

  const handleNavigate = useCallback((target) => {
    setQuizOpen(false);
    setPartyBurstId(0);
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
    <div className="relative w-full min-h-[100vh] min-h-[100dvh] bg-black flex flex-col overflow-hidden">
      {/* Canvas Area - fills available space */}
      <div className="flex-1 relative min-h-0">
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
            paused={quizOpen}
            onEmitTelemetry={emitTelemetry}
          />
        )}
      </div>

      {/* Top Bar - Sticky */}
      <header className="sticky top-0 z-30 pointer-events-none px-3 sm:px-4 py-2 sm:py-3 bg-gradient-to-b from-black/80 via-black/60 to-transparent">
        <div className="pointer-events-auto flex items-start justify-between gap-2">
          {/* Left: Home + Title */}
          <div className="flex items-center gap-2 min-w-0">
            <div
              style={{ "--lg-glass-bend": 0.78, "--lg-glass-dispersion": 0.15 }}
              className="pointer-events-auto flex-shrink-0"
            >
              <Button
                variant="glass"
                icon={<Home className="w-4 h-4" />}
                aria-label="Home"
                onClick={() => handleNavigate("home")}
                className="min-w-[44px] min-h-[44px]"
              />
            </div>

            <Glass
              style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}
              className="pointer-events-auto rounded-2xl px-3 sm:px-4 py-2 bg-[#355192]/22 flex items-center gap-2.5 min-w-0 flex-shrink"
            >
              <span className="font-cinzel text-sm sm:text-base font-bold tracking-wide text-[#058aff] truncate">
                LuminaLab - {PAGE_TITLES[page]}
              </span>
            </Glass>
          </div>

          {/* Right: Actions */}
          <div className="pointer-events-auto flex items-center gap-1.5 flex-shrink-0">
            <Button
              variant="glass"
              icon={<Camera className="w-4 h-4" />}
              aria-label="Export PNG"
              onClick={handleExportPNG}
              className="min-w-[44px] min-h-[44px] p-2"
            >
              <span className="hidden sm:inline text-xs font-semibold">Snapshot</span>
            </Button>
            <Button
              variant="glass"
              icon={<RotateCcw className="w-4 h-4" />}
              aria-label="Reset Bench"
              onClick={handleReset}
              className="min-w-[44px] min-h-[44px] p-2"
            >
              <span className="hidden sm:inline text-xs font-semibold">Reset</span>
            </Button>
            <Button
              variant="tinted"
              icon={<SlidersHorizontal className="w-4 h-4" />}
              aria-label={panelOpen ? "Hide Controls" : "Show Controls"}
              onClick={handleTogglePanel}
              className="min-w-[44px] min-h-[44px] px-3"
            >
              <span className="hidden sm:inline text-xs font-bold">{panelOpen ? "Hide" : "Controls"}</span>
            </Button>
          </div>
        </div>

        {/* Experiment Tabs (Optics only) - Desktop only, mobile in bottom sheet */}
        {!isMobile && page === "optics" && (
          <div
            style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}
            className="pointer-events-auto max-w-[96vw] overflow-x-auto no-scrollbar py-1 mt-2"
          >
            <div className="w-fit">
              <div role="tablist" aria-label="Experiments" className="flex gap-1">
                {experimentTabItems.map((item) => (
                  <button
                    key={item.value}
                    role="tab"
                    aria-selected={activePresetId === item.value}
                    onClick={() => handleExperimentTab(item.value)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      activePresetId === item.value
                        ? "bg-white/10 text-white"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Bottom Sheet - Mobile: always, Desktop: when panelOpen */}
      {isMobile || panelOpen ? (
        <BottomSheet
          page={page}
          simState={simState}
          labParams={labParams}
          panelOpen={panelOpen}
          setPanelOpen={setPanelOpen}
          quizOpen={quizOpen}
          setQuizOpen={setQuizOpen}
          partyBurstId={partyBurstId}
          setPartyBurstId={setPartyBurstId}
          handleUpdateOptics={handleUpdateOptics}
          handleUpdateLab={handleUpdateLab}
          handleInstrumentChange={handleInstrumentChange}
          subscribeTelemetry={subscribeTelemetry}
          handleFinishQuiz={handleFinishQuiz}
          activePresetId={activePresetId}
          handleExperimentTab={handleExperimentTab}
          PRESETS={PRESETS}
          PRESET_ICONS={PRESET_ICONS}
        />
      ) : null}

      {/* Quiz Trigger Button - Fixed bottom right (above sheet on mobile) */}
      <div
        style={{ "--lg-glass-bend": 0.78, "--lg-glass-dispersion": 0.15 }}
        className="pointer-events-auto fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6"
      >
        <Button
          variant="glass"
          icon={<GraduationCap className="w-5 h-5" />}
          aria-label="Open Quiz"
          onClick={handleToggleQuiz}
          className="min-w-[48px] min-h-[48px] px-3"
        >
          <span className="font-bold text-xs sm:text-sm px-1">Quiz</span>
        </Button>
      </div>

      {/* Quiz Panel Overlay */}
      <QuizPanel
        topic={page}
        isOpen={quizOpen}
        onMinimize={() => setQuizOpen(false)}
        onFinishQuiz={handleFinishQuiz}
      />

      {/* Party Popper Confetti Overlay */}
      <PartyPopperOverlay burstId={partyBurstId} onComplete={handleClearBurst} />
    </div>
  );
}