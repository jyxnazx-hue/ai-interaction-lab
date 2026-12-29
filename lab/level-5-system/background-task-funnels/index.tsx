import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarAppPreview } from "./CalendarAppPreview";
import { NotionAppPreview } from "./NotionAppPreview";
import { MailAppPreview } from "./MailAppPreview";
import { TaskTile } from "./TaskTile";
import {
  AnimatedWaveform,
  FunnelArrowIcon,
  MicSvgIcon,
} from "./AppIcons";
import type { FunnelMode, MailChoice, TaskAppId, TaskTileItem } from "./types";

const WALLPAPER = "/level-5-assets/background-task-funnel/wallpaper.png";

const CALENDAR_STEPS = [
  "Listening through 14-min audio memo...",
  "Found 2 dates. Skipping Oct 14...",
  "Added Dec 16 & Dec 18 to calendar.",
];

const NOTION_STEPS = [
  "Found 3 highlighted quotes in Ch. 3...",
  "Adding quote 2 of 3...",
  "Saved 3 quotes with page numbers.",
];

const MAIL_STEPS_PENDING = [
  "Checking Adelphi catalog...",
  "Preparing hold draft...",
  "Waiting on your choice.",
];

const FULL_LOGS = [
  "Listening through 14-min audio memo for dates...",
  "Found 2 dates. Placing into your schedule...",
  "Added to calendar.",
  "Found 3 highlighted quotes in Chapter 3...",
  "Adding quote 2 of 3...",
  "Saved 3 quotes with page numbers.",
  "Found Kaye's book in Adelphi's catalog. Preparing draft...",
  "Two copies available. Waiting on your choice.",
];

export const BackgroundTaskFunnels: React.FC = () => {
  const [mode, setMode] = useState<FunnelMode>("collapsed");
  const [activePreview, setActivePreview] = useState<TaskAppId | null>(null);
  const [mailChoice, setMailChoice] = useState<MailChoice>(null);
  const [showFullLog, setShowFullLog] = useState(false);

  const [calStep, setCalStep] = useState(0);
  const [notionStep, setNotionStep] = useState(0);
  const [mailStep, setMailStep] = useState(0);

  /* Staggered sub-agent rolling progression */
  useEffect(() => {
    if (mode !== "expanded") {
      setCalStep(0);
      setNotionStep(0);
      setMailStep(0);
      setShowFullLog(false);
      return;
    }

    const timers = [
      window.setTimeout(() => setCalStep(1), 900),
      window.setTimeout(() => setCalStep(2), 1900),
      window.setTimeout(() => setNotionStep(1), 1600),
      window.setTimeout(() => setNotionStep(2), 3400),
      window.setTimeout(() => setMailStep(1), 1200),
      window.setTimeout(() => setMailStep(2), 2600),
    ];

    return () => timers.forEach(window.clearTimeout);
  }, [mode]);

  const calendarDone = calStep === 2;
  const notionDone = notionStep === 2;
  const mailDone = Boolean(mailChoice);
  const completedCount =
    (calendarDone ? 1 : 0) + (notionDone ? 1 : 0) + (mailDone ? 1 : 0);

  const orchestratorLine = mailDone
    ? "All tasks complete — hold request sent."
    : !calendarDone
    ? "Scheduling lectures from audio memo..."
    : !notionDone
    ? "Filing Ch. 3 highlights into Notion..."
    : "Paused — waiting for your Mail choice.";

  const mailLine = mailDone
    ? `Sent hold request for £${mailChoice} edition.`
    : MAIL_STEPS_PENDING[mailStep];

  const tasks: TaskTileItem[] = [
    {
      id: "calendar",
      appName: "CALENDAR",
      status: calendarDone ? "done" : "working",
      statusLabel: "",
      preview:
        "Found 2 upcoming lectures (Dec 16 & Dec 18) in your voice memo and added both to your calendar. Skipped Oct 14 since it already passed.",
    },
    {
      id: "notion",
      appName: "NOTION",
      status: notionDone ? "done" : "working",
      statusLabel: "",
      preview:
        "Reading Ch. 3 PDF—grouping all 12 highlights with your 3 margin notes under section headings, and skipping 2 duplicates already in your workspace.",
    },
    {
      id: "mail",
      appName: "MAIL",
      status: mailDone ? "done" : "needs_choice",
      statusLabel: "",
      preview: mailDone
        ? `Sent hold request for £${mailChoice} edition to Adelphi Books.`
        : "Adelphi lists two copies. Which one should I hold?",
    },
  ];

  const expandedLogs = mailDone
    ? [
        ...FULL_LOGS,
        mailChoice === "110" ? "Get the 110 pound one" : "Get the 85 pound one",
        `Sent hold request for £${mailChoice} edition.`,
      ]
    : FULL_LOGS;

  return (
    <div
      className="relative h-screen w-full overflow-hidden select-none bg-[#C8A88D]"
      style={{
        fontFamily: "'Roboto Flex', system-ui, -apple-system, sans-serif",
        backgroundImage: `url(${WALLPAPER})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <style>{`
        .funnel-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .funnel-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .funnel-scroll::-webkit-scrollbar-thumb {
          background: rgba(15, 23, 42, 0.14);
          border-radius: 9999px;
        }
        .funnel-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(15, 23, 42, 0.24);
        }
        @keyframes funnelWave {
          0%, 100% { height: 4px; opacity: 0.45; }
          50% { height: 14px; opacity: 1; }
        }
        .funnel-wave-bar {
          animation: funnelWave 0.95s ease-in-out infinite;
        }
      `}</style>

      {/* Floating Real App Previews on Left / Center */}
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
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setMode("minimal")}
            className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#EFEBED]/95 px-4 py-2.5 text-[13px] font-semibold text-[#18181B] shadow-[0_14px_32px_-8px_rgba(15,23,42,0.28)] backdrop-blur-md transition-transform hover:scale-[1.03]"
          >
            <FunnelArrowIcon size={16} className="text-[#18181B]" />
            <span>Task Funnel</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Step 2: Minimal Drop & Listen Sheet (400px) */}
      <AnimatePresence>
        {mode === "minimal" && (
          <motion.div
            initial={{ opacity: 0, y: 28, scaleY: 0.88 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: 20, scaleY: 0.9 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: "bottom right",
              background:
                "linear-gradient(180deg, #E4E4E8 0%, #E7DEDF 52%, #E2E0E2 100%)",
            }}
            className="fixed bottom-6 right-6 z-40 flex w-[400px] flex-col gap-6 rounded-[24px] p-6 shadow-[0_28px_64px_-16px_rgba(15,23,42,0.32)]"
          >
            <div className="flex w-full items-center justify-between border-b border-black/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <FunnelArrowIcon size={15} className="text-[#18181B]" />
                <span className="text-[12px] font-semibold tracking-[0.06em] text-[#18181B]">
                  TASK FUNNEL
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMode("collapsed")}
                className="rounded-md px-1.5 py-0.5 text-[13px] text-[#52525B] hover:bg-black/5 hover:text-[#18181B]"
              >
                ×
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMode("expanded")}
              className="flex h-[180px] w-full flex-col items-center justify-center rounded-2xl bg-white px-6 text-center shadow-[0_4px_14px_-6px_rgba(15,23,42,0.08)] transition-transform hover:scale-[1.01]"
            >
              <span className="text-[13.5px] font-medium text-[#1F2937]">
                Drop notes, audio, or files here
              </span>
              <span className="mt-1 text-[13px] text-[#52525B]">
                or just tell me what to do
              </span>
            </button>

            <div className="flex flex-col items-center gap-2 text-center text-[#3F3F46]">
              <div className="inline-flex items-center gap-2.5">
                <AnimatedWaveform active bars={4} />
                <MicSvgIcon size={15} />
                <AnimatedWaveform active bars={4} />
              </div>
              <span className="text-[12px] font-medium">
                Listening for your intent…
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 3: Expanded Active Task Funnel (540px, Exact Figma Layout) */}
      <AnimatePresence>
        {mode === "expanded" && (
          <motion.aside
            initial={{ opacity: 0, y: 36, scaleY: 0.85 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: 24, scaleY: 0.9 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: "bottom right",
              background:
                "linear-gradient(180deg, #E4E4E8 0%, #EEE6E7 50%, #E2E0E2 100%)",
            }}
            className="fixed bottom-3 right-3 top-3 z-40 flex w-[540px] flex-col gap-4 overflow-hidden rounded-[24px] p-6 shadow-[0_28px_64px_-16px_rgba(15,23,42,0.34)]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-black/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <FunnelArrowIcon size={16} className="text-[#18181B]" />
                <span className="text-[12.5px] font-semibold tracking-[0.05em] text-[#18181B]">
                  TASK FUNNEL
                </span>
              </div>
              <div className="flex items-center gap-3 text-[#52525B]">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <rect x="2" y="2" width="4.8" height="4.8" rx="0.8" />
                  <rect x="9.2" y="2" width="4.8" height="4.8" rx="0.8" />
                  <rect x="2" y="9.2" width="4.8" height="4.8" rx="0.8" />
                  <rect x="9.2" y="9.2" width="4.8" height="4.8" rx="0.8" />
                </svg>
                <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor">
                  <rect x="3" y="2" width="2.5" height="10" rx="0.6" />
                  <rect x="8.5" y="2" width="2.5" height="10" rx="0.6" />
                </svg>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9.5 3H13v3.5M6.5 13H3V9.5M13 3l-4 4M3 13l4-4" />
                </svg>
                <button
                  type="button"
                  onClick={() => {
                    setActivePreview(null);
                    setMode("collapsed");
                  }}
                  className="text-[15px] leading-none hover:text-[#18181B]"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
            </div>

            {/* White Prompt Card */}
            <div className="shrink-0 rounded-2xl bg-white px-4 py-3 text-[13px] leading-[1.45] text-[#18181B] shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
              Put these lecture dates on my calendar, file the philosophy highlights into Notion, and message Adelphi to hold Kaye's 1918 survey for Lay.
            </div>

            {/* Sources Row */}
            <div className="flex shrink-0 flex-col items-center gap-2">
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11.5px] text-[#27272A]">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.12] bg-white/60 px-2.5 py-1">
                  <FunnelArrowIcon size={12} />
                  Lecture_Memo_14m.m4a
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.12] bg-white/60 px-2.5 py-1">
                  <span>📎</span>
                  Ch3_Highlights.pdf
                </span>
                <button
                  type="button"
                  className="rounded-md border border-black/[0.12] bg-white/40 px-2.5 py-1 hover:bg-white/75"
                >
                  + Add
                </button>
              </div>
              <div className="text-[11px] text-[#52525B]">
                Drag & drop files anywhere to add to this batch
              </div>
              <div className="h-px w-full bg-black/[0.08]" />
            </div>

            {/* Compact Orchestrator Row (Progress + Rolling Text + Expandable Dropdown) */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setShowFullLog((v) => !v)}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-black/[0.04]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="shrink-0 rounded-md bg-black/[0.06] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#18181B]">
                    {completedCount}/3 done
                  </span>
                  <div className="relative h-4 flex-1 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={orchestratorLine}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="block truncate text-[12px] text-[#27272A]"
                      >
                        {orchestratorLine}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`shrink-0 text-[#52525B] transition-transform duration-200 ${
                    showFullLog ? "rotate-180" : ""
                  }`}
                >
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>

              <AnimatePresence>
                {showFullLog && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1.5 rounded-xl bg-[#D8D4D5]/65 px-3.5 py-2.5 font-mono text-[10.5px] leading-[1.6] text-[#18181B]">
                      {expandedLogs.map((line, i) => (
                        <div key={`${line}-${i}`}>{line}</div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Middle Scrollable Region: App Tiles with per-tile rolling sub-agent status */}
            <div className="funnel-scroll flex-1 space-y-3 overflow-y-auto pr-1">
              {tasks.map((item) => {
                const subAgentLine =
                  item.id === "calendar"
                    ? CALENDAR_STEPS[calStep]
                    : item.id === "notion"
                    ? NOTION_STEPS[notionStep]
                    : mailLine;

                const isWorking =
                  item.id === "calendar"
                    ? !calendarDone
                    : item.id === "notion"
                    ? !notionDone
                    : false;

                return (
                  <TaskTile
                    key={item.id}
                    item={item}
                    subAgentLine={subAgentLine}
                    isWorking={isWorking}
                    isActivePreview={activePreview === item.id}
                    mailChoice={mailChoice}
                    onSelectMailChoice={setMailChoice}
                    onOpenPreview={() => setActivePreview(item.id)}
                  />
                );
              })}
            </div>

            {/* Bottom Voice Bar (Slim animated waveform + crisp mic SVG) */}
            <div className="flex shrink-0 items-center justify-center gap-3 pt-1 text-[12px] text-[#18181B]">
              <AnimatedWaveform active={!mailChoice} bars={4} className="text-[#3F3F46]" />
              <MicSvgIcon size={14} className="shrink-0 text-[#27272A]" />
              <span className="truncate">
                {mailChoice
                  ? `“Sent hold request for £${mailChoice} edition.”`
                  : "“Adelphi lists two copies: £85 torn or £110 intact. Which one should I send?”"}
              </span>
              <AnimatedWaveform active={!mailChoice} bars={4} className="text-[#3F3F46]" />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BackgroundTaskFunnels;