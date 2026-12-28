import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarAppPreview } from "./CalendarAppPreview";
import { NotionAppPreview } from "./NotionAppPreview";
import { MailAppPreview } from "./MailAppPreview";
import { TaskTile } from "./TaskTile";
import type { FunnelMode, MailChoice, TaskAppId, TaskTileItem } from "./types";

const WALLPAPER = "/level-5-assets/background-task-funnel/wallpaper.png";

export const BackgroundTaskFunnels: React.FC = () => {
  const [mode, setMode] = useState<FunnelMode>("collapsed");
  const [activePreview, setActivePreview] = useState<TaskAppId | null>(null);
  const [notionDone, setNotionDone] = useState(false);
  const [mailChoice, setMailChoice] = useState<MailChoice>(null);

  useEffect(() => {
    if (mode !== "expanded" || notionDone) return;
    const t = window.setTimeout(() => setNotionDone(true), 4200);
    return () => window.clearTimeout(t);
  }, [mode, notionDone]);

  const tasks: TaskTileItem[] = [
    {
      id: "calendar",
      appName: "Calendar",
      status: "done",
      statusLabel: "Done",
      preview:
        "Found 2 upcoming lectures (Dec 16 & Dec 18) in your voice memo and added both to your calendar. Skipped Oct 14 since it already passed.",
    },
    {
      id: "notion",
      appName: "Notion",
      status: notionDone ? "done" : "working",
      statusLabel: notionDone ? "Done" : "Working…",
      preview:
        "Reading Ch. 3 PDF—grouping all 12 highlights with your 3 margin notes under section headings, and skipping 2 duplicates already in your workspace.",
    },
    {
      id: "mail",
      appName: "Mail",
      status: mailChoice ? "done" : "needs_choice",
      statusLabel: mailChoice ? "Done" : "Needs choice",
      preview: mailChoice
        ? `Sent hold request for the £${mailChoice} copy of Kaye's 1918 survey to Adelphi Books.`
        : "Adelphi lists two copies. Which one should I hold?",
    },
  ];

  return (
    <div
      className="relative h-screen w-full overflow-hidden select-none bg-[#C8A88D]"
      style={{
        backgroundImage: `url(${WALLPAPER})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Razor-thin custom scrollbar strictly for the middle task-tile section */}
      <style>{`
        .funnel-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .funnel-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .funnel-scroll::-webkit-scrollbar-thumb {
          background: rgba(15, 23, 42, 0.16);
          border-radius: 9999px;
        }
        .funnel-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(15, 23, 42, 0.28);
        }
      `}</style>

      {/* Left / Center Stage: Full-Length Floating Real App Previews */}
      <div className="flex h-full w-full items-center justify-start pl-10 pr-[570px]">
        <AnimatePresence mode="wait">
          {activePreview === "calendar" && (
            <CalendarAppPreview
              key="calendar"
              onClose={() => setActivePreview(null)}
            />
          )}
          {activePreview === "notion" && (
            <NotionAppPreview
              key="notion"
              onClose={() => setActivePreview(null)}
            />
          )}
          {activePreview === "mail" && (
            <MailAppPreview
              key="mail"
              choice={mailChoice}
              onSelectChoice={setMailChoice}
              onClose={() => setActivePreview(null)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Step 1: Collapsed Task Funnel Pill */}
      <AnimatePresence>
        {mode === "collapsed" && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            onClick={() => setMode("minimal")}
            className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-white/60 bg-[#F3EFF0]/90 px-4 py-2.5 text-[12.5px] font-semibold text-[#111827] shadow-[0_14px_32px_-8px_rgba(15,23,42,0.28)] backdrop-blur-md transition-transform hover:scale-[1.03]"
          >
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 4.5h14l-5.2 6v4.5l-3.6-1.8v-2.7L3 4.5Z" />
            </svg>
            <span>Task Funnel</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Step 2: Minimal Drop & Listen Sheet (400px, Figma gradient) */}
      <AnimatePresence>
        {mode === "minimal" && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-6 right-6 z-40 flex w-[400px] flex-col gap-6 rounded-[24px] p-6 shadow-[0_28px_64px_-16px_rgba(15,23,42,0.32)]"
            style={{
              background: "linear-gradient(180deg, #E4E4E8 0%, #E7DEDF 52%, #E2E0E2 100%)",
            }}
          >
            {/* Header */}
            <div className="flex w-full items-center justify-between">
              <span className="text-[12px] font-semibold tracking-[0.06em] text-[#111827]">
                TASK FUNNEL
              </span>
              <button
                type="button"
                onClick={() => setMode("collapsed")}
                className="text-[11px] font-medium text-[#4B5563] hover:text-[#111827]"
              >
                ×
              </button>
            </div>

            {/* White Drop Zone */}
            <button
              type="button"
              onClick={() => setMode("expanded")}
              className="flex h-[180px] w-full flex-col items-center justify-center rounded-2xl bg-white px-6 text-center shadow-[0_4px_14px_-6px_rgba(15,23,42,0.08)] transition-transform hover:scale-[1.01]"
            >
              <span className="text-[13.5px] font-medium text-[#1F2937]">
                Drop notes, audio, or files here
              </span>
              <span className="mt-1 text-[13px] text-[#4B5563]">
                or just tell me what to do
              </span>
            </button>

            {/* Footer Listening Status */}
            <div className="flex flex-col items-center gap-1.5 text-center">
              <div className="text-[12px] tracking-widest text-[#4B5563]">
                ~~( ● )~~
              </div>
              <span className="text-[12px] font-medium text-[#374151]">
                Listening for your intent...
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 3: Expanded Active Task Funnel Panel (540px, Figma gradient) */}
      <AnimatePresence>
        {mode === "expanded" && (
          <motion.aside
            initial={{ x: 560 }}
            animate={{ x: 0 }}
            exit={{ x: 560 }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            className="fixed bottom-3 right-3 top-3 z-40 flex w-[540px] flex-col gap-4 overflow-hidden rounded-[24px] p-6 shadow-[0_28px_64px_-16px_rgba(15,23,42,0.34)]"
            style={{
              background: "linear-gradient(180deg, #E4E4E8 0%, #EEE6E7 50%, #E2E0E2 100%)",
            }}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between">
              <span className="text-[12px] font-semibold tracking-[0.06em] text-[#111827]">
                TASK FUNNEL
              </span>
              <button
                type="button"
                onClick={() => {
                  setActivePreview(null);
                  setMode("collapsed");
                }}
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#4B5563] hover:bg-black/5"
              >
                ×
              </button>
            </div>

            {/* Spoken / Typed Prompt Box */}
            <div className="shrink-0 rounded-2xl bg-white/95 p-3.5 text-[12.5px] leading-relaxed text-[#1F2937] shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
              Put these lecture dates on my calendar, file the philosophy highlights into Notion, and message Adelphi to hold Kaye's 1918 survey for Lay.
            </div>

            {/* Sources Row */}
            <div className="flex shrink-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#374151]">
                <span className="rounded-lg border border-black/[0.08] bg-white/80 px-2.5 py-1">
                  Lecture_Memo_14m.m4a
                </span>
                <span className="rounded-lg border border-black/[0.08] bg-white/80 px-2.5 py-1">
                  Ch3_Highlights.pdf
                </span>
                <button
                  type="button"
                  className="rounded-lg border border-dashed border-black/20 px-2.5 py-1 text-[#4B5563] hover:bg-white/60"
                >
                  + Add
                </button>
              </div>
              <div className="text-[10.5px] text-[#6B7280]">
                Drag & drop files anywhere to add to this batch
              </div>
            </div>

            {/* Orchestrator Status */}
            <p className="shrink-0 text-[11.5px] leading-relaxed text-[#374151]">
              I'm working across 3 connectors at once—adding your lecture dates, filing all 12 Ch. 3 highlights into Notion, and checking your thesis notes before replying to Adelphi.
            </p>

            {/* Middle Task-Tile Section (ONLY scrollable region, razor-thin custom scrollbar) */}
            <div className="funnel-scroll flex-1 space-y-3 overflow-y-auto pr-1">
              {tasks.map((item) => (
                <TaskTile
                  key={item.id}
                  item={item}
                  isActivePreview={activePreview === item.id}
                  mailChoice={mailChoice}
                  onSelectMailChoice={setMailChoice}
                  onOpenPreview={() => setActivePreview(item.id)}
                />
              ))}
            </div>

            {/* Bottom Spoken Pause Prompt Bar */}
            <div className="shrink-0 rounded-xl border border-black/[0.06] bg-white/75 px-3.5 py-2.5 text-center text-[11.5px] font-medium text-[#1F2937]">
              {mailChoice
                ? `Hold request sent for the £${mailChoice} copy to Adelphi Books.`
                : "~~~ “Adelphi lists two copies: £85 torn or £110 intact. Which one should I send?” ~~~"}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BackgroundTaskFunnels;