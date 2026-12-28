import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarAppPreview } from "./CalendarAppPreview";
import { NotionAppPreview } from "./NotionAppPreview";
import { MailAppPreview } from "./MailAppPreview";
import { TaskTile } from "./TaskTile";
import type { FunnelMode, MailChoice, TaskAppId, TaskTileItem } from "./types";

export const BackgroundTaskFunnels: React.FC = () => {
  const [mode, setMode] = useState<FunnelMode>("collapsed");
  const [activePreview, setActivePreview] = useState<TaskAppId | null>(null);
  const [notionDone, setNotionDone] = useState(false);
  const [mailChoice, setMailChoice] = useState<MailChoice>(null);

  /* Notion shifts smoothly from Working… to Done after opening expanded view */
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
      preview: "Added 2 upcoming lectures (Dec 16 & Dec 18). Skipped Oct 14 — already passed.",
    },
    {
      id: "notion",
      appName: "Notion",
      status: notionDone ? "done" : "working",
      statusLabel: notionDone ? "Done" : "Working…",
      preview: "Grouping 12 Ch. 3 highlights with 3 margin notes; skipping 2 duplicates.",
    },
    {
      id: "mail",
      appName: "Mail",
      status: mailChoice ? "done" : "needs_choice",
      statusLabel: mailChoice ? "Done" : "Needs choice",
      preview: mailChoice
        ? `Sent hold request for the £${mailChoice} copy to Adelphi Books.`
        : "Adelphi lists two copies of Kaye's 1918 survey. Which should I hold?",
    },
  ];

  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-[#EEF2F7] select-none"
      style={{
        backgroundImage:
          "radial-gradient(circle at 20% 20%, #F8FAFC 0%, #E6EEF8 55%, #DDE6F3 100%)",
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

      {/* Left / Center Stage: Floating Live App Previews */}
      <div className="flex h-full w-full items-center justify-start pl-12 pr-[440px]">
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

      {/* Step 1: Small Task Funnel Icon (Bottom-Right) */}
      <AnimatePresence>
        {mode === "collapsed" && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setMode("minimal")}
            aria-label="Open Task Funnel"
            className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-2xl border border-black/[0.08] bg-white text-[#0F2D66] shadow-[0_14px_32px_-8px_rgba(15,23,42,0.22)] hover:scale-105 transition-transform"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 4.5h14l-5.2 6v4.5l-3.6-1.8v-2.7L3 4.5Z" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Step 2: Minimal Sheet (Drop files & speak) */}
      <AnimatePresence>
        {mode === "minimal" && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-6 right-6 z-40 flex w-[340px] flex-col gap-3 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_24px_56px_-14px_rgba(15,23,42,0.22)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold tracking-wide text-[#0F172A]">
                Task Funnel
              </span>
              <button
                type="button"
                onClick={() => setMode("collapsed")}
                className="text-[11px] font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#7FB2FF] bg-[#F5F9FF] px-4 py-6 text-center">
              <span className="text-[11.5px] font-medium text-[#0F2D66]">
                Drop files & speak to dispatch
              </span>
              <span className="mt-1 text-[10px] text-[#64748B]">
                Lecture_Memo_14m.m4a · Ch3_Highlights.pdf · Adelphi thread
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMode("expanded")}
              className="w-full rounded-xl bg-[#0F2D66] py-2 text-[11.5px] font-semibold text-white hover:opacity-95"
            >
              Run in Task Funnel
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 3: Full-Viewport 400px Task Funnel Panel (No outer scrollbar) */}
      <AnimatePresence>
        {mode === "expanded" && (
          <motion.aside
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            className="fixed bottom-0 right-0 top-0 z-40 flex w-[400px] flex-col overflow-hidden border-l border-black/[0.08] bg-[#F9FAFB] shadow-[-16px_0_48px_-20px_rgba(15,23,42,0.16)]"
          >
            {/* Pinned Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-black/[0.06] bg-white px-5 py-4">
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#0F172A]">
                  Task Funnel
                </h2>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  3 active background tasks
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePreview(null);
                  setMode("collapsed");
                }}
                className="rounded-lg border border-black/[0.08] px-2.5 py-1 text-[10.5px] font-medium text-[#475569] hover:bg-black/5"
              >
                Minimize
              </button>
            </div>

            {/* Middle Task-Tile Section (ONLY scrollable area, razor-thin custom scrollbar) */}
            <div className="funnel-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4">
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

            {/* Pinned Footer */}
            <div className="shrink-0 border-t border-black/[0.06] bg-white px-5 py-3 text-[10.5px] text-[#64748B]">
              Hover any tile to open its live preview window
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BackgroundTaskFunnels;