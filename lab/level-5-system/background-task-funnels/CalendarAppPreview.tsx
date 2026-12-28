import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarAppIcon } from "./AppIcons";

const STEPS = [
  "Listening to Lecture_Memo_14m.m4a...",
  "Extracted 3 dates: Oct 14, Dec 16, Dec 18",
  "Agent Decision: Skipped Oct 14 (past date) to avoid cluttering history.",
  "Booked Dec 16 (2:00 PM) & Dec 18 (11:00 AM) — zero conflicts.",
];

const HOURS = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"];
const DAYS = [
  { label: "Mon", num: 14 },
  { label: "Tue", num: 15 },
  { label: "Wed", num: 16, active: true },
  { label: "Thu", num: 17 },
  { label: "Fri", num: 18 },
];

export const CalendarAppPreview: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 700),
      window.setTimeout(() => setStep(2), 1450),
      window.setTimeout(() => setStep(3), 2300),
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
      {/* macOS Title Bar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-black/[0.07] bg-[#F5F5F7] px-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={onClose} className="h-3 w-3 rounded-full bg-[#FF5F57]" aria-label="Close" />
            <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
            <span className="h-3 w-3 rounded-full bg-[#28C840]" />
          </div>
          <div className="ml-2 flex items-center gap-2 text-[12.5px] font-semibold text-[#1D1D1F]">
            <CalendarAppIcon size={17} />
            <span>Calendar — December 2026</span>
          </div>
        </div>

        <div className="flex items-center rounded-md border border-black/[0.08] bg-white p-0.5 text-[11px] font-medium text-[#374151]">
          <span className="rounded px-2.5 py-0.5">Day</span>
          <span className="rounded bg-[#E5E7EB]/80 px-2.5 py-0.5 text-[#111827]">Week</span>
          <span className="rounded px-2.5 py-0.5">Month</span>
          <span className="rounded px-2.5 py-0.5">Year</span>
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
      <div className="flex shrink-0 items-center justify-between border-b border-[#2F5FC4]/15 bg-[#F4F8FF] px-4 py-2 text-[11px] text-[#0F2D66]">
        <div className="flex items-center gap-2 font-medium">
          <motion.span
            className="h-2 w-2 rounded-full bg-[#2F5FC4]"
            animate={step < 3 ? { opacity: [0.4, 1, 0.4] } : { opacity: 1 }}
            transition={{ repeat: step < 3 ? Infinity : 0, duration: 1 }}
          />
          <span>{STEPS[step]}</span>
        </div>
        {step >= 2 && (
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#64748B] shadow-sm">
            Oct 14 skipped (past date)
          </span>
        )}
      </div>

      {/* Full Apple Calendar Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left Sidebar */}
        <aside className="flex w-[184px] shrink-0 flex-col justify-between border-r border-black/[0.06] bg-[#FBFBFD] p-3.5">
          <div className="space-y-4">
            {/* Calendar List */}
            <div>
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#86868B]">
                iCloud
              </div>
              <div className="space-y-1.5 text-[11.5px] text-[#1D1D1F]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0A84FF]" />
                  <span>University</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[#30D158]" />
                  <span>Personal</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[#FF9F0A]" />
                  <span>Thesis Deadlines</span>
                </div>
              </div>
            </div>

            {/* Mini Month Grid */}
            <div>
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#1D1D1F]">
                <span>December 2026</span>
              </div>
              <div className="grid grid-cols-7 gap-y-1.5 text-center text-[9.5px] text-[#6E6E73]">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span key={i} className="font-semibold text-[#86868B]">{d}</span>
                ))}
                {[...Array(28)].map((_, i) => {
                  const day = i + 1;
                  const isBooked = day === 16 || day === 18;
                  return (
                    <span
                      key={day}
                      className={`mx-auto flex h-5 w-5 items-center justify-center rounded-full tabular-nums ${
                        isBooked
                          ? "bg-[#FF3B30] font-semibold text-white"
                          : "text-[#1D1D1F]"
                      }`}
                    >
                      {day}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-black/[0.06] bg-white p-2.5 text-[10px] text-[#6E6E73]">
            Source: <span className="font-medium text-[#1D1D1F]">Lecture_Memo_14m.m4a</span>
          </div>
        </aside>

        {/* Right Week Grid */}
        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Day Headers */}
          <div className="grid grid-cols-[54px_repeat(5,1fr)] border-b border-black/[0.07] bg-white py-2 text-center">
            <div />
            {DAYS.map((d) => (
              <div key={d.num} className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-medium uppercase text-[#86868B]">
                  {d.label}
                </span>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums ${
                    d.active ? "bg-[#FF3B30] text-white" : "text-[#1D1D1F]"
                  }`}
                >
                  {d.num}
                </span>
              </div>
            ))}
          </div>

          {/* Time Grid */}
          <div className="relative grid flex-1 grid-cols-[54px_repeat(5,1fr)]">
            {/* Hours column */}
            <div className="flex flex-col justify-between border-r border-black/[0.06] pr-2 text-right text-[10px] text-[#86868B]">
              {HOURS.map((h) => (
                <div key={h} className="flex-1 pt-1">
                  {h}
                </div>
              ))}
            </div>

            {/* Day columns */}
            {DAYS.map((d) => (
              <div
                key={d.num}
                className="relative flex flex-col border-r border-black/[0.04] last:border-r-0"
              >
                {HOURS.map((h) => (
                  <div key={h} className="flex-1 border-b border-black/[0.04]" />
                ))}

                {/* Live Event 1 — Wed Dec 16, 2:00 PM – 3:15 PM */}
                {d.num === 16 && step >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, scaleY: 0.25 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="absolute left-1 right-1 top-[62.5%] h-[16%] origin-top rounded-md border-l-[3px] border-[#0A84FF] bg-[#0A84FF]/15 p-1.5 text-left"
                  >
                    <div className="text-[10px] font-semibold leading-tight text-[#0040DD]">
                      Modern Philosophy Seminar
                    </div>
                    <div className="mt-0.5 text-[9px] text-[#0040DD]/80">
                      2:00–3:15 PM · Room 204
                    </div>
                  </motion.div>
                )}

                {/* Live Event 2 — Fri Dec 18, 11:00 AM – 12:15 PM */}
                {d.num === 18 && step >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, scaleY: 0.25 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ delay: 0.16, type: "spring", stiffness: 280, damping: 24 }}
                    className="absolute left-1 right-1 top-[25%] h-[16%] origin-top rounded-md border-l-[3px] border-[#0A84FF] bg-[#0A84FF]/15 p-1.5 text-left"
                  >
                    <div className="text-[10px] font-semibold leading-tight text-[#0040DD]">
                      Epistemology Review Lecture
                    </div>
                    <div className="mt-0.5 text-[9px] text-[#0040DD]/80">
                      11:00 AM–12:15 PM · Hall B
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};