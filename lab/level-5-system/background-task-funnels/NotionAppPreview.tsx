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
  { title: "Core Thesis", meta: "4 highlights + 1 margin note" },
  { title: "Counter-Arguments", meta: "5 highlights + 1 margin note" },
  { title: "Exam References", meta: "3 highlights + 1 margin note" },
];

export const NotionAppPreview: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 650),
      window.setTimeout(() => setStep(2), 1350),
      window.setTimeout(() => setStep(3), 2100),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="flex w-[560px] flex-col overflow-hidden rounded-xl border border-black/15 bg-white shadow-[0_28px_64px_-16px_rgba(15,23,42,0.32)]"
    >
      {/* Window Bar */}
      <div className="flex h-10 items-center justify-between border-b border-black/[0.06] bg-[#FAFAFA] px-3.5">
        <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#374151]">
          <NotionAppIcon size={18} />
          <span>Courses / Philosophy 301 / Ch. 3 Highlights</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-0.5 text-[11px] font-medium text-[#64748B] hover:bg-black/5"
        >
          Close
        </button>
      </div>

      {/* Live Working Step */}
      <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#F4F8FF] px-4 py-2.5 text-[11px] text-[#0F2D66]">
        <div className="flex items-center gap-2 font-medium">
          <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
          <span>{STEPS[step]}</span>
        </div>
        {step >= 2 && (
          <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[9.5px] font-semibold text-[#1E6A43] shadow-sm">
            2 duplicates skipped automatically
          </span>
        )}
      </div>

      {/* Streaming Notion Page Body */}
      <div className="space-y-2.5 p-5">
        <h3 className="text-[17px] font-bold tracking-[-0.02em] text-[#111827]">
          Ch. 3 Highlights
        </h3>

        <div className="space-y-2 pt-1">
          {SECTIONS.map((sec, idx) => {
            const visible = step >= 3 || idx === 0 && step >= 2;
            return (
              <motion.div
                key={sec.title}
                initial={{ opacity: 0.25, x: -6 }}
                animate={{ opacity: visible ? 1 : 0.3, x: visible ? 0 : -6 }}
                transition={{ duration: 0.32, delay: idx * 0.14 }}
                className="rounded-lg border border-black/[0.07] bg-[#FBFBFB] px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#111827]">
                    {sec.title}
                  </span>
                  <span className="text-[10px] text-[#6B7280]">{sec.meta}</span>
                </div>
                {visible && (
                  <div className="mt-1.5 space-y-1">
                    <div className="h-1.5 w-11/12 rounded bg-[#E5E7EB]" />
                    <div className="h-1.5 w-3/4 rounded bg-[#E5E7EB]" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};