import React, { useMemo, useState } from "react";
import { Button, Glass } from "glisse";
import { ArrowRight, CheckCircle2, Home, RotateCcw, X, XCircle } from "lucide-react";
import { QUIZ_QUESTIONS } from "../physics/quizQuestions.js";

const OPTION_LETTERS = ["A", "B", "C", "D"];

const PAGE_TO_TOPIC = {
  photoelectric: "Photoelectric Effect",
  blackbody: "Blackbody Radiation",
  optics: "Optics",
  double_slit: "Double-Slit Experiment",
};

export default function QuizModal({ activePage = "home", onClose, onGoHome }) {
  const [closing, setClosing] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const scopedTopic = PAGE_TO_TOPIC[activePage] || null;

  const questions = useMemo(() => {
    if (!scopedTopic) return QUIZ_QUESTIONS;
    const filtered = QUIZ_QUESTIONS.filter((item) => item.topic === scopedTopic);
    return filtered.length > 0 ? filtered : QUIZ_QUESTIONS;
  }, [scopedTopic]);

  const total = questions.length;
  const q = questions[currentIdx];

  const triggerClose = (afterFn) => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      afterFn();
    }, 235);
  };

  const handleSelectOption = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    setAnswers((prev) => [
      ...prev,
      { topic: q.topic, correct: idx === q.correctIndex },
    ]);
  };

  const handleNext = () => {
    if (currentIdx + 1 < total) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
    }
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  const score = useMemo(
    () => answers.filter((a) => a.correct).length,
    [answers]
  );

  const topicBreakdown = useMemo(() => {
    const map = new Map();
    for (const item of questions) {
      if (!map.has(item.topic)) map.set(item.topic, { total: 0, correct: 0 });
      map.get(item.topic).total += 1;
    }
    for (const ans of answers) {
      if (ans.correct && map.has(ans.topic)) {
        map.get(ans.topic).correct += 1;
      }
    }
    return Array.from(map.entries());
  }, [questions, answers]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/95 backdrop-blur-xl overflow-y-auto ${
        closing ? "quiz-modal-exit" : "quiz-modal-enter"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 20%, rgba(25, 129, 177, 0.22), rgba(53, 81, 146, 0.12) 45%, rgba(0, 0, 0, 0.98) 80%)",
      }}
    >
      <div className="min-h-[100dvh] w-full max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex flex-col justify-between gap-6">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-cinzel text-lg sm:text-2xl font-bold tracking-wide text-[#058aff]">
              {scopedTopic ? `LuminaLab - ${scopedTopic} Quiz` : "LuminaLab - Physics Quiz"}
            </span>
            {!finished && (
              <span className="font-numbers text-xs sm:text-sm text-white/60">
                Question {String(currentIdx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            )}
          </div>

          <div style={{ "--lg-glass-bend": 0.72, "--lg-glass-dispersion": 0 }}>
            <Button
              variant="glass"
              icon={<X className="w-4 h-4" />}
              aria-label="Close Quiz"
              onClick={() => triggerClose(onClose)}
            />
          </div>
        </div>

        {/* Main Content */}
        {!finished ? (
          <div className="flex-1 flex flex-col justify-center gap-5">
            {/* Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#355192] via-[#058aff] to-[#2FBC61] transition-all duration-300"
                style={{
                  width: `${(((currentIdx + (selectedOption !== null ? 1 : 0)) / total) * 100).toFixed(1)}%`,
                }}
              />
            </div>

            {/* Question Card */}
            <div className="rounded-3xl p-5 sm:p-7 bg-[#070f1e]/80 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.75)] space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-cinzel text-xs sm:text-sm font-bold uppercase tracking-wider text-[#058aff]">
                  {q.topic}
                </span>
                <span className="font-numbers text-xs font-semibold px-2.5 py-1 rounded-full bg-black/50 text-[#2FBC61]">
                  Score: {score}/{answers.length}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-semibold text-white leading-snug">
                {q.question}
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {q.options.map((opt, idx) => {
                  const isAnswered = selectedOption !== null;
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === q.correctIndex;

                  let cardStyle =
                    "bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-white/90";
                  if (isAnswered) {
                    if (isCorrect) {
                      cardStyle =
                        "bg-[#2FBC61]/18 border-[#2FBC61] text-white shadow-[0_0_24px_rgba(47,188,97,0.2)]";
                    } else if (isSelected) {
                      cardStyle = "bg-red-500/18 border-red-500 text-white";
                    } else {
                      cardStyle = "bg-white/[0.02] border-white/5 text-white/45";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left rounded-2xl px-4 py-3.5 border transition-all duration-200 flex items-center justify-between gap-3 ${cardStyle} ${
                        !isAnswered ? "cursor-pointer active:scale-[0.99]" : "cursor-default"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="font-numbers text-xs font-bold w-7 h-7 rounded-full bg-black/45 border border-white/15 flex items-center justify-center shrink-0 text-[#058aff]">
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-[15px] font-medium leading-snug">
                          {opt}
                        </span>
                      </div>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#2FBC61] shrink-0" />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Scientific Explanation */}
              {selectedOption !== null && (
                <div className="rounded-2xl p-4 bg-black/50 border border-[#058aff]/30 space-y-1.5">
                  <div className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#058aff]">
                    Physics Explanation
                  </div>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              )}
            </div>

            {selectedOption !== null && (
              <div
                style={{ "--lg-glass-bend": 0.78, "--lg-glass-dispersion": 0.15 }}
                className="flex justify-end"
              >
                <Button
                  variant="tinted"
                  icon={<ArrowRight className="w-4 h-4" />}
                  aria-label={currentIdx + 1 < total ? "Next Question" : "Finish Quiz"}
                  onClick={handleNext}
                >
                  <span className="font-semibold text-sm px-1">
                    {currentIdx + 1 < total ? "Next Question" : "Finish Quiz"}
                  </span>
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Quiz Completion Screen */
          <div className="flex-1 flex flex-col justify-center items-center gap-6">
            <div className="w-full rounded-3xl p-6 sm:p-8 bg-[#070f1e]/85 border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.8)] text-center space-y-6">
              <div className="space-y-1">
                <span className="font-cinzel text-xs font-bold uppercase tracking-[0.25em] text-[#058aff]">
                  Assessment Complete
                </span>
                <div className="font-numbers text-5xl sm:text-6xl font-bold text-white">
                  {score} <span className="text-2xl text-white/45">/ {total}</span>
                </div>
                <p className="font-numbers text-sm font-semibold text-[#2FBC61]">
                  {Math.round((score / total) * 100)}% Accuracy
                </p>
              </div>

              {/* Topic Mastery Breakdown */}
              <div
                className={`grid gap-3 text-left ${
                  topicBreakdown.length === 1 ? "grid-cols-1 max-w-sm mx-auto" : "grid-cols-1 sm:grid-cols-2"
                }`}
              >
                {topicBreakdown.map(([topic, stats]) => (
                  <Glass
                    key={topic}
                    style={{ "--lg-glass-bend": 0.6, "--lg-glass-dispersion": 0 }}
                    className="rounded-2xl p-3.5 bg-[#1981B1]/12 flex items-center justify-between gap-2"
                  >
                    <span className="font-cinzel text-xs font-bold text-[#058aff]">{topic}</span>
                    <span className="font-numbers text-sm font-bold text-white">
                      {stats.correct} / {stats.total}
                    </span>
                  </Glass>
                ))}
              </div>

              {/* Finish Actions: Close and Home page */}
              <div
                style={{ "--lg-glass-bend": 0.85, "--lg-glass-dispersion": 0.25 }}
                className="pt-2 flex flex-wrap items-center justify-center gap-3"
              >
                <Button
                  variant="glass"
                  icon={<RotateCcw className="w-4 h-4" />}
                  aria-label="Retake Quiz"
                  onClick={handleRetake}
                >
                  <span className="font-semibold text-sm px-1">Retake</span>
                </Button>

                <Button
                  variant="glass"
                  icon={<X className="w-4 h-4" />}
                  aria-label="Close"
                  onClick={() => triggerClose(onClose)}
                >
                  <span className="font-semibold text-sm px-1">Close</span>
                </Button>

                <Button
                  variant="tinted"
                  icon={<Home className="w-4 h-4" />}
                  aria-label="Home page"
                  onClick={() => triggerClose(onGoHome)}
                >
                  <span className="font-bold text-sm px-1">Home page</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="text-center font-numbers text-[11px] text-white/35">
          LuminaLab Interactive Physics Assessment
        </div>
      </div>
    </div>
  );
}