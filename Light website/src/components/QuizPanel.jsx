import React, { memo, useEffect, useState } from "react";
import { Glass } from "glisse";
import { Award, CheckCircle2, Minus, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { getScoreRemark, pickRandomQuizQuestions } from "../physics/quizQuestions.js";

const TOPIC_NAMES = {
  optics: "Optics",
  blackbody: "Blackbody Radiation",
  photoelectric: "Photoelectric Effect",
  double_slit: "Double Slit",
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
        transform: isOpen ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, -14px, 0) scale(0.92)",
      }}
      className={`fixed left-3 right-3 sm:right-auto sm:left-4 top-[132px] sm:top-[128px] z-30 sm:w-[360px] origin-top-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <Glass
        style={{ "--lg-glass-bend": 0.68, "--lg-glass-dispersion": 0 }}
        className="rounded-3xl p-4 bg-[#071124]/65 border border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.75)] text-white space-y-3 max-h-[calc(100dvh-215px)] overflow-y-auto no-scrollbar"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#058aff]" />
            <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#058aff]">
              {TOPIC_NAMES[topic]} Quiz
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!finished && (
              <span className="font-numbers text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black/45 text-[#2FBC61]">
                {currentIdx + 1} / {questions.length}
              </span>
            )}
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimise Quiz"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        </div>

        {/* Quiz Body */}
        {!finished && activeQ ? (
          <div className="space-y-2.5">
            <p className="text-[13px] sm:text-sm font-semibold leading-snug text-white/95">
              {activeQ.q}
            </p>

            <div className="space-y-1.5">
              {activeQ.options.map((opt, idx) => {
                const isChosen = selected === idx;
                const isCorrect = idx === activeQ.answer;
                let styleClass =
                  "bg-white/[0.06] hover:bg-white/[0.13] border-white/10 text-white/90";

                if (selected !== null) {
                  if (isCorrect) {
                    styleClass = "bg-[#2FBC61]/22 border-[#2FBC61]/80 text-white";
                  } else if (isChosen) {
                    styleClass = "bg-red-500/22 border-red-400/80 text-white";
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
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleClass}`}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2FBC61]" />
                    )}
                    {selected !== null && isChosen && !isCorrect && (
                      <XCircle className="w-4 h-4 shrink-0 text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="pt-1 space-y-2.5">
                <div className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-[11px] leading-relaxed text-white/80">
                  {activeQ.explain}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full py-2 rounded-xl bg-[#058aff] hover:bg-[#3b82f6] text-white text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  {currentIdx + 1 < questions.length ? "Next Question →" : "Finish Quiz"}
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Result & Remark View */
          <div className="py-2 space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-white/10 border border-white/15">
              <Award className="w-6 h-6" style={{ color: remark.accent }} />
            </div>

            <div className="space-y-1">
              <div className="font-numbers text-2xl font-bold text-white">
                {score} / {questions.length}
                <span className="ml-2 text-sm font-semibold" style={{ color: remark.accent }}>
                  ({Math.round((score / questions.length) * 100)}%)
                </span>
              </div>
              <div className="font-cinzel text-sm font-bold" style={{ color: remark.accent }}>
                {remark.title}
              </div>
              <p className="text-xs text-white/80 leading-relaxed px-2">{remark.text}</p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => resetRound(topic)}
                className="flex-1 py-2 rounded-xl bg-[#058aff] hover:bg-[#3b82f6] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New 3 Questions</span>
              </button>
              <button
                type="button"
                onClick={onMinimize}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Minimise
              </button>
            </div>
          </div>
        )}
      </Glass>
    </div>
  );
});

export default QuizPanel;