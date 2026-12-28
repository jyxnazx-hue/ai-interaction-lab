import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { NotionAppIcon } from "./AppIcons";

const STEPS = [
  "Reading Ch3_Highlights.pdf (12 highlights, 3 margin notes)",
  "Matching against existing Notion workspace...",
  "Agent Decision: Filtered out 2 duplicate quotes already filed under Week 6 Notes.",
  "Streaming structured bullets under 3 section headings...",
];

const SECTIONS = [
  {
    title: "Core Thesis",
    meta: "4 highlights + 1 margin note",
    bullets: [
      "Knowledge requires justified true belief, yet Gettier counterexamples show justification can be lucky.",
      "Epistemic luck undermines internalist accounts that rely solely on accessible evidence.",
      "Margin note: Compare with Lecture 4 slide on reliabilism vs. virtue epistemology.",
    ],
  },
  {
    title: "Counter-Arguments",
    meta: "5 highlights + 1 margin note",
    bullets: [
      "No-false-lemmas response attempts to block inferences derived from mistaken beliefs.",
      "Causal theory ties belief directly to the fact making it true, struggling with mathematical truths.",
      "Margin note: Flag for seminar debate — how does virtue epistemology handle fake-barn cases?",
    ],
  },
  {
    title: "Exam References",
    meta: "3 highlights + 1 margin note",
    bullets: [
      "Gettier (1963), Analysis 23(6): Is Justified True Belief Knowledge?",
      "Goldman (1976), Discrimination and Perceptual Knowledge (Barn Facade County).",
      "Margin note: Likely short-essay prompt on Dec 18 Epistemology Review Lecture.",
    ],
  },
];

export const NotionAppPreview: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 650),
      window.setTimeout(() => setStep(2), 1400),
      window.setTimeout(() => setStep(3), 2150),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 290, damping: 28 }}
      className="flex h-[680px] w-[760px] flex-col overflow-hidden rounded-2xl border border-black/15 bg-white shadow-[0_32px_72px_-16px_rgba(15,23,42,0.38)]"
    >
      {/* Notion Top Bar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-black/[0.06] bg-white px-4">
        <div className="flex items-center gap-2 text-[12px] text-[#37352F]">
          <NotionAppIcon size={17} />
          <span className="text-[#9B9A97]">Courses</span>
          <span className="text-[#9B9A97]">/</span>
          <span className="text-[#9B9A97]">Philosophy 301</span>
          <span className="text-[#9B9A97]">/</span>
          <span className="font-medium text-[#37352F]">Ch. 3 Highlights</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-[11px] font-medium text-[#6B7280] hover:bg-black/5"
        >
          Close
        </button>
      </div>

      {/* Live Agent Activity Strip */}
      <div className="flex shrink-0 items-center justify-between border-b border-black/[0.06] bg-[#F4F8FF] px-4 py-2 text-[11px] text-[#0F2D66]">
        <div className="flex items-center gap-2 font-medium">
          <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
          <span>{STEPS[step]}</span>
        </div>
        {step >= 2 && (
          <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#1E6A43] shadow-sm">
            2 duplicates skipped automatically
          </span>
        )}
      </div>

      {/* Notion Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left Workspace Sidebar */}
        <aside className="flex w-[190px] shrink-0 flex-col gap-1 border-r border-black/[0.06] bg-[#F7F7F5] p-3 text-[11.5px] text-[#37352F]">
          <div className="mb-2 px-2 text-[10.5px] font-semibold text-[#9B9A97]">
            Workspace
          </div>
          <div className="rounded px-2 py-1 text-[#5A5A58]">Search</div>
          <div className="rounded px-2 py-1 text-[#5A5A58]">Courses</div>
          <div className="rounded px-2 py-1 pl-4 text-[#5A5A58]">Philosophy 301</div>
          <div className="rounded px-2 py-1 pl-6 text-[#5A5A58]">Week 6 Notes</div>
          <div className="rounded bg-black/[0.06] px-2 py-1 pl-6 font-medium text-[#111827]">
            Ch. 3 Highlights
          </div>
          <div className="rounded px-2 py-1 pl-6 text-[#5A5A58]">Thesis Draft</div>
        </aside>

        {/* Main Editable-Style Notion Page */}
        <div className="funnel-scroll flex-1 overflow-y-auto px-10 py-7">
          <div className="mb-1 text-[11px] text-[#9B9A97]">
            Updated from Ch3_Highlights.pdf · 12 highlights, 3 margin notes
          </div>
          <h2 className="mb-5 text-[28px] font-bold tracking-[-0.025em] text-[#37352F]">
            Ch. 3 Highlights
          </h2>

          <div className="space-y-5">
            {SECTIONS.map((sec, sIdx) => {
              const visible = step >= 3 || (sIdx === 0 && step >= 2);
              return (
                <motion.div
                  key={sec.title}
                  initial={{ opacity: 0.25, y: 6 }}
                  animate={{ opacity: visible ? 1 : 0.25, y: visible ? 0 : 6 }}
                  transition={{ duration: 0.35, delay: sIdx * 0.14 }}
                >
                  <div className="mb-2 flex items-baseline justify-between border-b border-black/[0.06] pb-1">
                    <h3 className="text-[15px] font-semibold text-[#37352F]">
                      {sec.title}
                    </h3>
                    <span className="text-[10.5px] text-[#9B9A97]">{sec.meta}</span>
                  </div>
                  <ul className="space-y-1.5 pl-4 text-[12px] leading-relaxed text-[#37352F]">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="list-disc">
                        {b}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};