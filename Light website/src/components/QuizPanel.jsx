import React, { memo, useEffect, useState } from "react";
import { Glass } from "glisse";
import { Award, CheckCircle2, Minus, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { getScoreRemark, pickRandomQuizQuestions } from "../physics/quizQuestions.js";

const TOPIC_NAMES = {
  optics: "Optics",
  blackbody: "Blackbody Radiation",
  photoelectric: "Photoelectric Effect",
  double_slit: "Double Slit Experiment",
};

const QuizPanel = memo(function QuizPanel({ topic, isOpen, onMinimize, onFinishQuiz }) {
  const [questions, setQuestions] = useState(() => pickRandomQuizQuestions(topic, 3));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const resetRound = (nextTopic = topic) => {
    setQuestions(pickRandomQuizQuestions(nextTopic, 3));
    setCurrentIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  useEffect(() => {
    resetRound(topic);
  }, [topic]);

  const activeQ = questions[currentIdx];

  const handleSelectOption = (idx) => {
    if (selected !== null || finished) return;
    setSelected(idx);
    if (idx === activeQ.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      onFinishQuiz?.();
    }
  };

  const remark = getScoreRemark(score, questions.length);

  return (
    <div
      aria-hidden={!isOpen}
      style={{
        contain: "layout style paint",
        transform: isOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(24px, 24px, 0) scale(0.88)",
      }}
      className={`fixed inset-0 z-40 p-3 sm:p-6 md:p-8 flex items-center justify-center origin-bottom-right transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen
          ? "opacity-100 pointer-events-auto bg-black/55 backdrop-blur-sm"
          : "opacity-0 pointer-events-none bg-transparent"
      }`}
    >
      <Glass
        style={{ "--lg-glass-bend": 0.65, "--lg-glass-dispersion": 0 }}
        className="w-full h-full rounded-3xl p-5 sm:p-8 md:p-10 bg-[#060f20]/72 border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-white flex flex-col justify-between overflow-y-auto no-scrollbar"
      >
        {/* Top Window Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#058aff]" />
            <span className="font-cinzel text-sm sm:text-lg font-bold uppercase tracking-wider text-[#058aff]">
              LuminaLab — {TOPIC_NAMES[topic]} Quiz
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!finished && (
              <div className="flex items-center gap-2">
                {questions.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === currentIdx
                        ? "w-7 bg-[#058aff]"
                        : i < currentIdx
                          ? "w-2.5 bg-[#2FBC61]"
                          : "w-2.5 bg-white/20"
                    }`}
                  />
                ))}
                <span className="ml-1 font-numbers text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-full bg-black/50 text-[#2FBC61]">
                  {currentIdx + 1} / {questions.length}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimise Quiz"
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Minimise</span>
            </button>
          </div>
        </div>

        {/* Center Main Content */}
        {!finished && activeQ ? (
          <div className="my-auto py-6 w-full max-w-4xl mx-auto space-y-6">
            <h2 className="text-lg sm:text-2xl md:text-[26px] font-bold leading-snug text-white">
              {activeQ.q}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {activeQ.options.map((opt, idx) => {
                const isChosen = selected === idx;
                const isCorrect = idx === activeQ.answer;
                let styleClass =
                  "bg-white/[0.06] hover:bg-white/[0.13] border-white/12 text-white/90";

                if (selected !== null) {
                  if (isCorrect) {
                    styleClass = "bg-[#2FBC61]/22 border-[#2FBC61]/85 text-white";
                  } else if (isChosen) {
                    styleClass = "bg-red-500/22 border-red-400/85 text-white";
                  } else {
                    styleClass = "bg-white/[0.03] border-white/5 text-white/45";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl border text-sm sm:text-base font-medium transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-numbers w-7 h-7 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center text-xs font-bold text-[#058aff] shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-[#2FBC61]" />
                    )}
                    {selected !== null && isChosen && !isCorrect && (
                      <XCircle className="w-5 h-5 shrink-0 text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="pt-2 space-y-4">
                <div className="rounded-2xl bg-black/45 border border-white/10 px-4 py-3.5 text-xs sm:text-sm leading-relaxed text-white/85">
                  {activeQ.explain}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-7 py-3 rounded-2xl bg-[#058aff] hover:bg-[#3b82f6] text-white text-sm font-bold tracking-wide transition-colors cursor-pointer"
                  >
                    {currentIdx + 1 < questions.length ? "Next Question →" : "Finish Quiz"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Result & Remark View */
          <div className="my-auto py-8 w-full max-w-xl mx-auto space-y-5 text-center">
            <div className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center bg-white/10 border border-white/15">
              <Award className="w-10 h-10" style={{ color: remark.accent }} />
            </div>

            <div className="space-y-2">
              <div className="font-numbers text-4xl sm:text-5xl font-bold text-white">
                {score} / {questions.length}
                <span className="ml-3 text-xl sm:text-2xl font-semibold" style={{ color: remark.accent }}>
                  ({Math.round((score / questions.length) * 100)}%)
                </span>
              </div>
              <div className="font-cinzel text-xl sm:text-2xl font-bold" style={{ color: remark.accent }}>
                {remark.title}
              </div>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed px-2">{remark.text}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetRound(topic)}
                className="px-6 py-3 rounded-2xl bg-[#058aff] hover:bg-[#3b82f6] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New 3 Questions</span>
              </button>
              <button
                type="button"
                onClick={onMinimize}
                className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Back to Simulation
              </button>
            </div>
          </div>
        )}

        {/* Footer Hint */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/50">
          <span>3 random visual questions drawn from 10-question pool</span>
          <span>Click Minimise anytime to inspect the live simulation</span>
        </div>
      </Glass>
    </div>
  );
});

export default QuizPanel;