import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarAppIcon } from "./AppIcons";

const STEPS = [
  "Listening to Lecture_Memo_14m.m4a...",
  "Extracted 3 dates: Oct 14, Dec 16, Dec 18",
  "Agent Decision: Skipped Oct 14 (past date) to avoid cluttering history.",
  "Booked Dec 16 (2:00 PM) & Dec 18 (11:00 AM) — zero conflicts.",
];

export const CalendarAppPreview: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 650),
      window.setTimeout(() => setStep(2), 1350),
      window.setTimeout(() => setStep(3), 2150),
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
      <div className="flex h-10 items-center justify-between border-b border-black/[0.06] bg-[#F8FAFC] px-3.5">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0F172A]">
          <CalendarAppIcon size={18} />
          <span>Google Calendar · December 2026</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-0.5 text-[11px] font-medium text-[#64748B] hover:bg-black/5"
        >
          Close
        </button>
      </div>

      {/* Live Agent Step Log */}
      <div className="border-b border-black/[0.06] bg-[#F4F8FF] px-4 py-2.5 text-[11px] text-[#0F2D66]">
        <div className="flex items-center gap-2 font-medium">
          <span className="h-2 w-2 rounded-full bg-[#2F5FC4]" />
          <span>{STEPS[step]}</span>
        </div>
      </div>

      {/* Calendar Agenda Grid */}
      <div className="space-y-3 p-4">
        <div className="grid grid-cols-2 gap-3">
          {/* Event 1 — Dec 16 */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] p-3">
            <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold text-[#475569]">
              <span>Wed · Dec 16</span>
              <span className="text-[#94A3B8]">2:00 PM</span>
            </div>
            {step >= 3 ? (
              <motion.div
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: 1, scaleY: 1 }}
                className="origin-top rounded-md border-l-[3px] border-[#2F5FC4] bg-[#EBF3FF] p-2.5"
              >
                <div className="text-[11.5px] font-semibold text-[#0F2D66]">
                  Modern Philosophy Seminar
                </div>
                <div className="mt-0.5 text-[10px] text-[#3B6FD4]">
                  2:00 PM – 3:15 PM · Room 204
                </div>
              </motion.div>
            ) : (
              <div className="h-[54px] rounded-md border border-dashed border-[#CBD5E1] bg-white/60" />
            )}
          </div>

          {/* Event 2 — Dec 18 */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] p-3">
            <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold text-[#475569]">
              <span>Fri · Dec 18</span>
              <span className="text-[#94A3B8]">11:00 AM</span>
            </div>
            {step >= 3 ? (
              <motion.div
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{ delay: 0.14 }}
                className="origin-top rounded-md border-l-[3px] border-[#2F5FC4] bg-[#EBF3FF] p-2.5"
              >
                <div className="text-[11.5px] font-semibold text-[#0F2D66]">
                  Epistemology Review Lecture
                </div>
                <div className="mt-0.5 text-[10px] text-[#3B6FD4]">
                  11:00 AM – 12:15 PM · Hall B
                </div>
              </motion.div>
            ) : (
              <div className="h-[54px] rounded-md border border-dashed border-[#CBD5E1] bg-white/60" />
            )}
          </div>
        </div>

        {/* Skipped Log Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: step >= 2 ? 1 : 0.35 }}
          className="flex items-center justify-between rounded-lg border border-black/[0.06] bg-[#F8FAFC] px-3 py-2 text-[10.5px] text-[#64748B]"
        >
          <span>
            <strong className="font-semibold text-[#475569]">Oct 14</strong> · Ignored (past date)
          </span>
          <span className="rounded bg-black/[0.05] px-2 py-0.5 text-[9.5px] font-medium">
            Skipped
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
};