import React, { useEffect, useRef, useState } from "react";
import { Button, Glass } from "glisse";
import { ChevronUp, ChevronDown, X } from "lucide-react";
import ControlPanel from "./ControlPanel.jsx";
import PhysicsLabControls from "./PhysicsLabControls.jsx";
import TelemetryHUD from "./TelemetryHUD.jsx";
import InstrumentDock from "./InstrumentDock.jsx";
import QuizPanel from "./QuizPanel.jsx";

const TABS = [
  { id: "controls", label: "Controls", icon: (props) => <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="4" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="8" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg> },
  { id: "telemetry", label: "Telemetry", icon: (props) => <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><path d="M19 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
  { id: "instruments", label: "Instruments", icon: (props) => <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> },
];

export default function BottomSheet({
  page,
  simState,
  labParams,
  panelOpen,
  setPanelOpen,
  quizOpen,
  setQuizOpen,
  partyBurstId,
  setPartyBurstId,
  handleUpdateOptics,
  handleUpdateLab,
  handleInstrumentChange,
  subscribeTelemetry,
  handleFinishQuiz,
  activePresetId,
  handleExperimentTab,
  PRESETS,
  PRESET_ICONS,
}) {
  const [activeTab, setActiveTab] = useState("controls");
  const [snapPoint, setSnapPoint] = useState("half"); // "peek" | "half" | "full"
  const [dragState, setDragState] = useState(null); // { startY, startSnap }
  const sheetRef = useRef(null);
  const contentRef = useRef(null);

  const snapPoints = {
    peek: 80,    // Just tab bar visible
    half: 0.5,   // 50% of screen
    full: 0.9,   // 90% of screen
  };

  // Handle drag on tab bar
  const handleDragStart = (e) => {
    const clientY = e.touches?.[0]?.clientY ?? e.clientY;
    setDragState({ startY: clientY, startSnap: snapPoint });
    document.body.style.userSelect = "none";
  };

  const handleDragMove = (e) => {
    if (!dragState) return;
    const clientY = e.touches?.[0]?.clientY ?? e.clientY;
    const delta = dragState.startY - clientY; // positive = dragging up
    const threshold = 60;

    let newSnap = dragState.startSnap;
    if (dragState.startSnap === "peek" && delta > threshold) newSnap = "half";
    else if (dragState.startSnap === "half" && delta > threshold) newSnap = "full";
    else if (dragState.startSnap === "half" && delta < -threshold) newSnap = "peek";
    else if (dragState.startSnap === "full" && delta < -threshold) newSnap = "half";

    if (newSnap !== snapPoint) {
      setSnapPoint(newSnap);
      setDragState({ ...dragState, startSnap: newSnap, startY: clientY });
    }
  };

  const handleDragEnd = () => {
    setDragState(null);
    document.body.style.userSelect = "";
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleDragMove);
    window.addEventListener("mouseup", handleDragEnd);
    window.addEventListener("touchmove", handleDragMove, { passive: false });
    window.addEventListener("touchend", handleDragEnd);
    return () => {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
      window.removeEventListener("touchmove", handleDragMove);
      window.removeEventListener("touchend", handleDragEnd);
    };
  }, [dragState]);

  // Close sheet when panelOpen becomes false
  useEffect(() => {
    if (!panelOpen) setSnapPoint("peek");
  }, [panelOpen]);

  // Compute sheet height
  const getSheetHeight = () => {
    const vh = window.innerHeight;
    const val = snapPoints[snapPoint];
    if (typeof val === "number" && val < 2) return `${val * 100}vh`;
    return `${val}px`;
  };

  const isMobile = window.innerWidth < 640;

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case "controls":
        return page === "optics" ? (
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
        );
      case "telemetry":
        return (
          <div className="p-4 space-y-3">
            <TelemetryHUD subscribe={subscribeTelemetry} large={page !== "optics"} />
          </div>
        );
      case "instruments":
        return page === "optics" ? (
          <div className="p-4">
            <InstrumentDock instrument={simState.instrument} onChange={handleInstrumentChange} />
          </div>
        ) : null;
      default:
        return null;
    }
  };

  // Render experiment tabs (optics only)
  const renderExperimentTabs = () => {
    if (page !== "optics") return null;
    const items = PRESETS.map((p) => ({
      value: p.id,
      label: p.name,
      icon: PRESET_ICONS[p.id],
    }));
    if (activePresetId === "custom") {
      items.push({
        value: "custom",
        label: "Custom",
        icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>,
      });
    }
    return (
      <div className="w-full max-w-[96vw] overflow-x-auto no-scrollbar py-2">
        <div className="w-fit" role="tablist" aria-label="Experiments">
          {items.map((item) => (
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
    );
  };

  if (!panelOpen && snapPoint === "peek" && !isMobile) {
    return null; // Desktop: don't render when closed
  }

  return (
    <>
      <div
        ref={sheetRef}
        className={`
          fixed inset-x-0 bottom-0 z-40 pointer-events-none
          transition-transform duration-300 ease-out
          ${isMobile ? "rounded-t-3xl" : "rounded-tl-3xl rounded-tr-3xl"}
          bg-[#070f1e]/95 backdrop-blur-xl border-t border-white/10
          shadow-[0_-10px_40px_rgba(0,0,0,0.8)]
          ${snapPoint === "peek" ? "transform translate-y-[calc(100%-80px)]" : "transform translate-y-0"}
        `}
        style={{
          height: isMobile ? getSheetHeight() : snapPoint === "peek" ? "80px" : "auto",
          maxHeight: isMobile ? getSheetHeight() : "85vh",
        }}
      >
        {/* Drag Handle / Tab Bar */}
        <div
          ref={contentRef}
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          className={`
            pointer-events-auto flex flex-col h-full
            ${isMobile ? "touch-action-none" : ""}
          `}
        >
          {/* Tab Bar - always visible at top of sheet */}
          <div
            className="flex items-center gap-2 px-3 py-2 border-b border-white/10"
            role="tablist"
            aria-label="Bottom sheet tabs"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium
                  transition-colors min-w-[72px] justify-center
                  ${activeTab === tab.id
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                  }
                `}
                disabled={tab.id === "instruments" && page !== "optics"}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Experiment Tabs (optics only) */}
          {renderExperimentTabs()}

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar pb-4">
            {renderTabContent()}
          </div>

          {/* Peek state: show drag indicator */}
          {snapPoint === "peek" && (
            <div className="flex justify-center py-2">
              <div className="w-10 h-1 bg-white/20 rounded-full" />
            </div>
          )}
        </div>
      </div>

      {/* Quiz Panel - overlay on top of sheet */}
      <QuizPanel
        topic={page}
        isOpen={quizOpen}
        onMinimize={() => setQuizOpen(false)}
        onFinishQuiz={handleFinishQuiz}
      />

      {/* Party Popper Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {/* PartyPopperOverlay would go here if needed */}
      </div>
    </>
  );
}