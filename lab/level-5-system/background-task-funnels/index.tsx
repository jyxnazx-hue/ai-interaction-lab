import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { AnimatePresence, motion as framerMotion } from "framer-motion";
import {
  CalendarBlank,
  FileText,
  EnvelopeSimple,
  Microphone,
  Pause,
  Play,
  ArrowsOutSimple,
  ArrowsInSimple,
  X,
  ArrowClockwise,
  SquaresFour,
  Paperclip,
  MagnifyingGlass,
  WifiHigh,
  SpeakerHigh,
} from "@phosphor-icons/react";
import {
  HAIState,
  colors,
  layers,
  motion,
  radius,
  space,
} from "../../../tokens";
import { useVoice } from "../../../hooks/useVoice";
import { LiveCaption } from "../../../components/shared/LiveCaption";
import { ReferenceChip } from "../../../components/shared/ReferenceChip";
import { TaskTile } from "./TaskTile";
import { CalendarAppPreview } from "./CalendarAppPreview";
import { NotionAppPreview } from "./NotionAppPreview";
import { MailAppPreview } from "./MailAppPreview";
import { AppId, BookChoice, DroppedFile, TaskRuntimeState } from "./types";

const INITIAL_FILES: DroppedFile[] = [
  {
    id: "memo-14m",
    name: "Lecture_Memo_14m.m4a",
    size: "12.4 MB",
    sourceType: "audio",
  },
  {
    id: "ch3-pdf",
    name: "Chapter_3_Highlights.pdf",
    size: "3.1 MB",
    sourceType: "document",
  },
];

export const BackgroundTaskFunnels: React.FC = () => {
  // Panel & Full-Height App Preview state
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [isPanelExpanded, setIsPanelExpanded] = useState(false);
  const [activePreviewApp, setActivePreviewApp] = useState<AppId | null>("notion");
  const [isPausedAll, setIsPausedAll] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Batch prompt & files
  const [batchPrompt, setBatchPrompt] = useState(
    "Put these lecture dates on my calendar, file the philosophy highlights into Notion, and message Adelphi to hold Kaye's 1918 survey for Lay."
  );
  const [attachedFiles, setAttachedFiles] = useState<DroppedFile[]>(INITIAL_FILES);
  const [textFallbackOpen, setTextFallbackOpen] = useState(false);
  const [fallbackDraft, setFallbackDraft] = useState("");

  // Simulation clocks (0..100 normalized per task)
  const [simTick, setSimTick] = useState(0);
  const [bookChoice, setBookChoice] = useState<BookChoice>(null);
  const [postChoiceTick, setPostChoiceTick] = useState(0);

  const dragItemRef = useRef<DroppedFile | null>(null);

  const handleSelectBook = useCallback((choice: "85" | "110") => {
    setBookChoice((prev) => prev ?? choice);
    setPostChoiceTick(0);
    setIsPausedAll(false);
  }, []);

  // Real voice + speech recognition hook (Section 14)
  const voice = useVoice({
    onFinalSilence: (spoken) => {
      const lower = spoken.toLowerCase();
      if ((lower.includes("110") || lower.includes("clean")) && !bookChoice) {
        handleSelectBook("110");
      } else if ((lower.includes("85") || lower.includes("1918")) && !bookChoice) {
        handleSelectBook("85");
      } else {
        setBatchPrompt(spoken);
        setSimTick(0);
        setBookChoice(null);
        setPostChoiceTick(0);
      }
      voice.stop();
    },
  });

  // Main execution clock
  useEffect(() => {
    if (isPausedAll) return;
    const timer = window.setInterval(() => {
      setSimTick((t) => (t < 110 ? t + 1 : t));
    }, 120);
    return () => window.clearInterval(timer);
  }, [isPausedAll]);

  // Post-choice execution clock for Mail
  useEffect(() => {
    if (!bookChoice || isPausedAll) return;
    const timer = window.setInterval(() => {
      setPostChoiceTick((t) => (t < 32 ? t + 1 : t));
    }, 110);
    return () => window.clearInterval(timer);
  }, [bookChoice, isPausedAll]);

  // Normalized progress ticks per app
  const calendarTick = Math.min(100, Math.round((simTick / 62) * 100));
  const notionTick = Math.min(100, Math.round((simTick / 96) * 100));
  const mailTick = Math.min(100, Math.round((simTick / 54) * 100));

  // Build strict HAIState task models
  const tasks: TaskRuntimeState[] = useMemo(() => {
    // 1. Calendar
    const calState: HAIState =
      calendarTick < 10
        ? "selecting"
        : calendarTick < 24
        ? "listening"
        : calendarTick < 92
        ? "generating"
        : "output";

    const calHeadline =
      calendarTick < 24
        ? "Listening through 14-min audio memo for dates..."
        : calendarTick < 92
        ? "Found 2 dates. Placing into your schedule..."
        : "Added to calendar.";

    const calTask: TaskRuntimeState = {
      id: "calendar",
      title: "CALENDAR",
      haiState: calState,
      progress: calendarTick / 100,
      headline: calHeadline,
      subline: "Week 51 · Dec 16 & Dec 18",
      steps: [
        {
          id: "c1",
          label: "Scanned Lecture_Memo_14m.m4a for timestamps",
          done: calendarTick >= 24,
          active: calendarTick < 24,
        },
        {
          id: "c2",
          label: "Time-blocked Wed Dec 16 · 10:00–11:30 AM",
          done: calendarTick >= 57,
          active: calendarTick >= 24 && calendarTick < 57,
        },
        {
          id: "c3",
          label: "Time-blocked Fri Dec 18 · 2:30–4:00 PM",
          done: calendarTick >= 92,
          active: calendarTick >= 57 && calendarTick < 92,
        },
      ],
    };

    // 2. Notion
    const notionState: HAIState =
      notionTick < 14
        ? "selecting"
        : notionTick < 95
        ? "generating"
        : "output";

    const quoteIdx = notionTick < 44 ? 1 : notionTick < 71 ? 2 : 3;
    const notionHeadline =
      notionTick < 18
        ? "Found 3 highlighted quotes in Chapter 3..."
        : notionTick < 95
        ? `Adding quote ${quoteIdx} of 3...`
        : "Saved 3 quotes with page numbers.";

    const notionTask: TaskRuntimeState = {
      id: "notion",
      title: "NOTION",
      haiState: notionState,
      progress: notionTick / 100,
      headline: notionHeadline,
      subline: "Philosophy 402 / Chapter 3",
      steps: [
        {
          id: "n1",
          label: "Opened Ch. 3 Highlights page",
          done: notionTick >= 17,
          active: notionTick < 17,
        },
        {
          id: "n2",
          label: `Writing quote ${quoteIdx} of 3 with page citations`,
          done: notionTick >= 95,
          active: notionTick >= 17 && notionTick < 95,
        },
      ],
    };

    // 3. Mail
    const mailPaused = mailTick >= 85 && !bookChoice;
    const mailSent = Boolean(bookChoice) && postChoiceTick >= 26;
    const mailState: HAIState = mailSent
      ? "output"
      : mailPaused
      ? "selecting"
      : mailTick < 25
      ? "selecting"
      : "generating";

    const mailHeadline = mailSent
      ? `Sent hold request for £${bookChoice} edition.`
      : bookChoice
      ? `Sending hold request for £${bookChoice} edition...`
      : mailTick < 52
      ? "Found Kaye's book in Adelphi's catalog. Preparing draft..."
      : "Two copies available. Waiting on your choice.";

    const mailTask: TaskRuntimeState = {
      id: "mail",
      title: "MAIL",
      haiState: mailState,
      progress: mailSent
        ? 1
        : bookChoice
        ? 0.75 + (postChoiceTick / 26) * 0.25
        : Math.min(0.65, mailTick / 100),
      headline: mailHeadline,
      subline: "Adelphi Rare Books",
      needsUserChoice: mailPaused,
      steps: [
        {
          id: "m1",
          label: "Located Kaye's survey in Adelphi's catalog",
          done: mailTick >= 48,
          active: mailTick < 48,
        },
        {
          id: "m2",
          label: bookChoice
            ? `Inserting £${bookChoice} edition & sending`
            : "Awaiting edition choice (£85 vs £110)",
          done: mailSent,
          active: mailTick >= 48 && !mailSent,
        },
      ],
    };

    return [calTask, notionTask, mailTask];
  }, [calendarTick, notionTick, mailTick, bookChoice, postChoiceTick]);

  const activeCount = tasks.filter((t) => t.haiState !== "output").length;
  const mailNeedsChoice = tasks.some((t) => t.needsUserChoice);

  const resetBatch = () => {
    setSimTick(0);
    setBookChoice(null);
    setPostChoiceTick(0);
    setIsPausedAll(false);
  };

  const handleOpenAppPreview = (appId: AppId) => {
    setActivePreviewApp((curr) => (curr === appId ? curr : appId));
  };

  const handleDropOnWorkspace = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);

    if (dragItemRef.current) {
      const item = dragItemRef.current;
      setAttachedFiles((prev) =>
        prev.some((f) => f.id === item.id) ? prev : [...prev, item]
      );
      dragItemRef.current = null;
      return;
    }

    if (e.dataTransfer.files?.length > 0) {
      const incoming: DroppedFile[] = Array.from(e.dataTransfer.files).map(
        (file, i) => ({
          id: `drop-${Date.now()}-${i}`,
          name: file.name,
          size: `${Math.max(0.1, +(file.size / (1024 * 1024)).toFixed(1))} MB`,
          sourceType: file.type.startsWith("audio/") ? "audio" : "document",
        })
      );
      setAttachedFiles((prev) => [...prev, ...incoming]);
      setIsPanelOpen(true);
    }
  };

  const handleFallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fallbackDraft.trim()) return;
    voice.submitFallbackText(fallbackDraft);
    setFallbackDraft("");
    setTextFallbackOpen(false);
  };

  const activeTaskObj = tasks.find((t) => t.id === activePreviewApp) ?? null;

  return (
    <div
      data-hai-surface="light"
      className="relative flex h-screen w-screen flex-col overflow-hidden select-none"
      style={{ backgroundColor: colors.surface.dark.surface1 }}
    >
      {/* Desktop Wallpaper & Workspace Area */}
      <div
        className="relative flex flex-1 overflow-hidden"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDropOnWorkspace}
      >
        {/* Starry Cosmic Wallpaper */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('/idle-state/desktop-bg.png'), radial-gradient(ellipse at 56% 42%, rgba(192, 210, 226, 0.34) 0%, rgba(44, 62, 88, 0.45) 35%, rgba(10, 14, 28, 0.96) 76%)`,
          }}
        />

        {/* Main Workspace Split: Left Full-Height Realistic App Window + Right Full-Height Task Funnel */}
        <div
          className="relative flex h-full w-full items-stretch"
          style={{
            padding: space[2],
            gap: space[2],
            zIndex: layers.content,
          }}
        >
          {/* LEFT: FULL-HEIGHT APP PREVIEW WINDOW */}
          <div className="relative flex min-w-0 flex-1 flex-col">
            <AnimatePresence mode="wait">
              {activePreviewApp && activeTaskObj ? (
                <framerMotion.div
                  key={activePreviewApp}
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={motion.reveal}
                  className="flex h-full w-full flex-col overflow-hidden"
                  style={{
                    borderRadius: radius.panel,
                    backgroundColor: colors.surface.light.surface1,
                    border: `1px solid ${colors.surface.light.borderHairline}`,
                    boxShadow: "0 24px 60px rgba(0, 0, 0, 0.42)",
                  }}
                >
                  {/* Realistic Desktop Window Chrome Bar (matches image_2c7b85) */}
                  <div
                    className="flex shrink-0 items-center justify-between border-b"
                    style={{
                      height: "40px",
                      padding: `0 ${space[2]}`,
                      backgroundColor: colors.surface.light.surface1,
                      borderColor: colors.surface.light.borderHairline,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="font-medium"
                        style={{
                          fontSize: "13px",
                          color: colors.surface.light.textPrimary,
                        }}
                      >
                        {activePreviewApp === "notion"
                          ? "Notion"
                          : activePreviewApp === "calendar"
                          ? "Calendar"
                          : "Mail"}
                      </span>

                      {/* Quick App Switcher Pills inside Window Header */}
                      <div className="hidden items-center gap-1 sm:flex">
                        {(["notion", "calendar", "mail"] as AppId[]).map(
                          (appId) => {
                            const selected = activePreviewApp === appId;
                            return (
                              <button
                                key={appId}
                                type="button"
                                onClick={() => setActivePreviewApp(appId)}
                                className="capitalize transition-colors"
                                style={{
                                  borderRadius: radius.chip,
                                  padding: `2px ${space[1]}`,
                                  fontSize: "11.5px",
                                  fontWeight: selected ? 600 : 400,
                                  backgroundColor: selected
                                    ? colors.surface.light.surface2
                                    : "transparent",
                                  color: selected
                                    ? colors.surface.light.textPrimary
                                    : colors.surface.light.textMuted,
                                }}
                              >
                                {appId}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* Windows-style Window Controls (- □ ×) */}
                    <div
                      className="flex items-center gap-3"
                      style={{
                        fontSize: "12px",
                        color: colors.surface.light.textMuted,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePreviewApp(null)}
                        title="Minimize window"
                        className="px-1.5 py-0.5 hover:opacity-75"
                      >
                        —
                      </button>
                      <span className="px-1 py-0.5">□</span>
                      <button
                        type="button"
                        onClick={() => setActivePreviewApp(null)}
                        title="Close window"
                        className="px-1.5 py-0.5 hover:opacity-75"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  {/* Realistic App Surface */}
                  <div className="relative flex-1 overflow-hidden">
                    {activePreviewApp === "calendar" && (
                      <CalendarAppPreview
                        tick={calendarTick}
                        haiState={activeTaskObj.haiState}
                      />
                    )}
                    {activePreviewApp === "notion" && (
                      <NotionAppPreview
                        tick={notionTick}
                        haiState={activeTaskObj.haiState}
                      />
                    )}
                    {activePreviewApp === "mail" && (
                      <MailAppPreview
                        tick={mailTick}
                        postChoiceTick={postChoiceTick}
                        bookChoice={bookChoice}
                        haiState={activeTaskObj.haiState}
                        onSelectBook={handleSelectBook}
                      />
                    )}
                  </div>
                </framerMotion.div>
              ) : (
                /* Empty Desktop State when windows are minimized: draggable batch artifacts */
                <div className="flex flex-col items-start gap-2.5 p-2">
                  {INITIAL_FILES.map((file) => (
                    <div
                      key={file.id}
                      draggable
                      onDragStart={() => {
                        dragItemRef.current = file;
                      }}
                      onClick={() => {
                        setIsPanelOpen(true);
                        setActivePreviewApp(
                          file.sourceType === "audio" ? "calendar" : "notion"
                        );
                      }}
                      className="hai-glass-surface flex cursor-grab items-center gap-2.5 active:cursor-grabbing"
                      style={{
                        borderRadius: radius.card,
                        padding: `10px ${space[2]}`,
                      }}
                    >
                      <Paperclip size={15} />
                      <div>
                        <div className="font-medium" style={{ fontSize: "12px" }}>
                          {file.name}
                        </div>
                        <div
                          style={{
                            fontSize: "10.5px",
                            color: colors.surface.light.textMuted,
                          }}
                        >
                          {file.size} · Drag to funnel or click to inspect
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT: FULL-HEIGHT TASK FUNNEL SIDE PANEL */}
          <AnimatePresence>
            {isPanelOpen && (
              <framerMotion.aside
                key="task-funnel-sidepanel"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={motion.reveal}
                style={{
                  width: isPanelExpanded ? "540px" : "400px",
                  maxWidth: "100%",
                  height: "100%",
                  borderRadius: "24px",
                  padding: space[3],
                  gap: "20px",
                  zIndex: layers.panel,
                  background:
                    "linear-gradient(180deg, #E3E3F0 0%, #E7DEDF 50%, #E2E0E2 100%)",
                  boxShadow:
                    "0 24px 60px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.65)",
                  border: isDraggingOver
                    ? `2px solid ${colors.blue.stroke}`
                    : `1px solid ${colors.surface.light.borderHairline}`,
                }}
                className="flex shrink-0 flex-col items-start overflow-y-auto transition-[width] duration-300"
              >
                {/* Top Header Bar (matches Figma image_22871b & image_2c7b85) */}
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 16 16"
                      fill="none"
                      style={{ color: colors.surface.light.textPrimary }}
                    >
                      <path
                        d="M10.8 2.2C7.4 2.7 4.8 5.6 4.8 9.1C4.8 11.4 5.9 13.4 7.6 14.7C4.5 14.3 2.1 11.7 2.1 8.5C2.1 5.1 4.9 2.3 8.3 2.3C9.2 2.3 10 2.5 10.8 2.2Z"
                        fill="currentColor"
                      />
                    </svg>
                    <span
                      className="font-semibold tracking-[0.06em]"
                      style={{
                        fontSize: "12px",
                        color: colors.surface.light.textPrimary,
                      }}
                    >
                      TASK FUNNEL
                    </span>
                  </div>

                  {/* Header Controls: Replay, Pause/Resume, Expand, Close */}
                  <div
                    className="flex items-center gap-2"
                    style={{ color: colors.surface.light.textPrimary }}
                  >
                    <button
                      type="button"
                      onClick={resetBatch}
                      title="Replay batch execution"
                      className="rounded-md p-1 transition-opacity hover:opacity-70"
                    >
                      <ArrowClockwise size={14} weight="bold" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPausedAll((p) => !p)}
                      title={isPausedAll ? "Resume agents" : "Pause agents"}
                      className="rounded-md p-1 transition-opacity hover:opacity-70"
                    >
                      {isPausedAll ? (
                        <Play size={14} weight="bold" />
                      ) : (
                        <Pause size={14} weight="bold" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPanelExpanded((e) => !e)}
                      title={
                        isPanelExpanded
                          ? "Collapse to 400px rail"
                          : "Expand Task Funnel"
                      }
                      className="rounded-md p-1 transition-opacity hover:opacity-70"
                    >
                      {isPanelExpanded ? (
                        <ArrowsInSimple size={14} weight="bold" />
                      ) : (
                        <ArrowsOutSimple size={14} weight="bold" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPanelOpen(false)}
                      title="Close to dock"
                      className="rounded-md p-1 transition-opacity hover:opacity-70"
                    >
                      <X size={14} weight="bold" />
                    </button>
                  </div>
                </div>

                {/* Spoken Batch Instruction */}
                <p
                  className="w-full"
                  style={{
                    fontSize: "13.5px",
                    lineHeight: 1.48,
                    color: colors.surface.light.textPrimary,
                  }}
                >
                  {batchPrompt}
                </p>

                {/* Drag & Drop Batch Area */}
                <div className="w-full">
                  <p
                    style={{
                      fontSize: "12.5px",
                      lineHeight: 1.4,
                      color: colors.surface.light.textMuted,
                    }}
                  >
                    Drag & drop files anywhere to add to this batch
                  </p>
                  {attachedFiles.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {attachedFiles.map((file) => (
                        <ReferenceChip
                          key={file.id}
                          sourceType={file.sourceType}
                          label={file.name}
                          surface="light"
                          onClick={() =>
                            setActivePreviewApp(
                              file.sourceType === "audio"
                                ? "calendar"
                                : "notion"
                            )
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Working Status Header */}
                <div className="flex w-full items-center justify-between">
                  <span
                    className="border-b pb-0.5 font-medium"
                    style={{
                      fontSize: "12.5px",
                      borderColor: colors.surface.light.textPrimary,
                      color: colors.surface.light.textPrimary,
                    }}
                  >
                    {isPausedAll
                      ? "agents paused"
                      : activeCount > 0
                      ? `i am working on ${activeCount} ${
                          activeCount === 1 ? "task" : "tasks"
                        }`
                      : "all 3 tasks completed"}
                  </span>

                  {isPausedAll && (
                    <span
                      style={{
                        fontSize: "11px",
                        color: colors.orange.deep,
                      }}
                    >
                      Paused
                    </span>
                  )}
                </div>

                {/* Task Cards Stack (Calendar, Notion, Mail) */}
                <div className="flex w-full flex-col gap-3">
                  {tasks.slice(0, 2).map((task) => (
                    <TaskTile
                      key={task.id}
                      task={task}
                      isActivePreview={activePreviewApp === task.id}
                      bookChoice={bookChoice}
                      onInspectApp={() => handleOpenAppPreview(task.id)}
                    />
                  ))}

                  {mailNeedsChoice && (
                    <div
                      className="pt-1 font-medium"
                      style={{
                        fontSize: "12.5px",
                        color: colors.surface.light.textPrimary,
                      }}
                    >
                      Paused for your choice
                    </div>
                  )}

                  <TaskTile
                    task={tasks[2]}
                    isActivePreview={activePreviewApp === "mail"}
                    bookChoice={bookChoice}
                    onInspectApp={() => handleOpenAppPreview("mail")}
                    onSelectBook={handleSelectBook}
                  />
                </div>

                {/* Bottom Voice Prompt & Live Waveform Composer */}
                <div className="mt-auto w-full pt-2">
                  <LiveCaption
                    listening={voice.listening}
                    interim={voice.interim}
                    final={voice.final}
                    surface="light"
                  />

                  {textFallbackOpen ? (
                    <form
                      onSubmit={handleFallbackSubmit}
                      className="mt-2 flex items-center gap-2"
                      style={{
                        borderRadius: radius.pill,
                        padding: `6px ${space[2]}`,
                        backgroundColor: colors.surface.light.surface1,
                        border: `1px solid ${colors.surface.light.borderHairline}`,
                      }}
                    >
                      <input
                        type="text"
                        value={fallbackDraft}
                        onChange={(e) => setFallbackDraft(e.target.value)}
                        placeholder='Say "Get the 110 pound one" or add task...'
                        autoFocus
                        className="w-full bg-transparent focus:outline-none"
                        style={{ fontSize: "12px" }}
                      />
                      <button
                        type="submit"
                        className="font-medium"
                        style={{
                          borderRadius: radius.pill,
                          padding: `3px ${space[1]}`,
                          fontSize: "11px",
                          backgroundColor: colors.blue.deep,
                          color: "#FFFFFF",
                        }}
                      >
                        Run
                      </button>
                    </form>
                  ) : (
                    <div className="mt-2 flex flex-col gap-2">
                      <div
                        className="flex items-start gap-2.5"
                        style={{
                          fontSize: "12px",
                          lineHeight: 1.4,
                          color: colors.surface.light.textPrimary,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (voice.listening) {
                              voice.stop();
                            } else {
                              voice.start();
                            }
                          }}
                          onDoubleClick={() => setTextFallbackOpen(true)}
                          title="Click to speak · Double-click for text retake"
                          className="mt-0.5 flex shrink-0 items-center gap-1.5"
                          style={{
                            borderRadius: radius.pill,
                            padding: `4px ${space[1]}`,
                            backgroundColor: voice.listening
                              ? colors.orange.fill
                              : colors.surface.light.surface1,
                            border: `1px solid ${
                              voice.listening
                                ? colors.orange.stroke
                                : colors.surface.light.borderHairline
                            }`,
                          }}
                        >
                          <Microphone
                            size={13}
                            weight={voice.listening ? "fill" : "regular"}
                            style={{
                              color: voice.listening
                                ? colors.orange.deep
                                : colors.surface.light.textPrimary,
                            }}
                          />
                        </button>

                        <span className="flex-1">
                          {mailNeedsChoice
                            ? '“Adelphi lists two copies: £85 torn or £110 intact. Which one should I send?”'
                            : "Tap mic to speak into funnel or drop files anywhere"}
                        </span>
                      </div>

                      {mailNeedsChoice && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setTextFallbackOpen(true)}
                            className="underline"
                            style={{
                              fontSize: "11px",
                              color: colors.surface.light.textMuted,
                            }}
                          >
                            Type reply
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectBook("110")}
                            className="inline-flex items-center gap-1.5 font-medium transition-transform hover:scale-[1.02]"
                            style={{
                              borderRadius: radius.pill,
                              padding: `6px ${space[2]}`,
                              fontSize: "11.5px",
                              backgroundColor: colors.orange.deep,
                              color: "#FFFFFF",
                            }}
                          >
                            <Microphone size={12} weight="fill" />
                            <span>“Get the 110 pound one”</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </framerMotion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* REALISTIC WINDOWS OS DOCK MENU BAR */}
      <footer
        className="flex shrink-0 items-center justify-between border-t"
        style={{
          height: "52px",
          padding: `0 ${space[3]}`,
          zIndex: layers.dock,
          backgroundColor: colors.surface.light.surface1,
          borderColor: colors.surface.light.borderHairline,
          color: colors.surface.light.textPrimary,
        }}
      >
        {/* Left: OS Start Launcher + Search */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActivePreviewApp("notion")}
            title="Start"
            className="flex h-8 w-8 items-center justify-center transition-colors hover:opacity-80"
            style={{
              borderRadius: radius.chip,
              backgroundColor: colors.surface.light.surface2,
            }}
          >
            <SquaresFour size={17} weight="fill" style={{ color: colors.blue.deep }} />
          </button>

          <div
            className="hidden items-center gap-2 sm:flex"
            style={{
              borderRadius: radius.pill,
              padding: `5px ${space[2]}`,
              fontSize: "12px",
              backgroundColor: colors.surface.light.surface2,
              color: colors.surface.light.textMuted,
              border: `1px solid ${colors.surface.light.borderHairline}`,
            }}
          >
            <MagnifyingGlass size={13} />
            <span>Search</span>
          </div>
        </div>

        {/* Center: Active App Windows Opened by Agent */}
        <div className="flex items-center gap-2">
          {(
            [
              {
                id: "notion" as AppId,
                label: "Notion",
                icon: FileText,
                done: notionTick >= 95,
              },
              {
                id: "calendar" as AppId,
                label: "Calendar",
                icon: CalendarBlank,
                done: calendarTick >= 92,
              },
              {
                id: "mail" as AppId,
                label: "Mail",
                icon: EnvelopeSimple,
                done: Boolean(bookChoice) && postChoiceTick >= 26,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isFocused = activePreviewApp === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenAppPreview(item.id)}
                className="relative flex items-center gap-2 font-medium transition-colors"
                style={{
                  borderRadius: radius.chip,
                  padding: `6px ${space[2]}`,
                  fontSize: "12.5px",
                  backgroundColor: isFocused
                    ? colors.surface.light.surface2
                    : "transparent",
                  border: `1px solid ${
                    isFocused
                      ? colors.surface.light.borderHairline
                      : "transparent"
                  }`,
                }}
              >
                <Icon
                  size={15}
                  weight={isFocused ? "fill" : "regular"}
                  style={{
                    color: item.done ? colors.orange.deep : colors.blue.deep,
                  }}
                />
                <span>{item.label}</span>
                {/* Windows active indicator bar */}
                <span
                  className="absolute bottom-0.5 left-1/2 -translate-x-1/2 transition-all"
                  style={{
                    width: isFocused ? "16px" : "6px",
                    height: "2.5px",
                    borderRadius: radius.pill,
                    backgroundColor: item.done
                      ? colors.orange.deep
                      : colors.blue.deep,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Right: System Tray + Task Funnel Dock Trigger */}
        <div className="flex items-center gap-3">
          <div
            className="hidden items-center gap-2.5 lg:flex"
            style={{
              fontSize: "11.5px",
              color: colors.surface.light.textMuted,
            }}
          >
            <WifiHigh size={14} />
            <SpeakerHigh size={14} />
            <div className="text-right leading-tight">
              <div
                className="font-medium"
                style={{ color: colors.surface.light.textPrimary }}
              >
                10:29 AM
              </div>
              <div style={{ fontSize: "10px" }}>12/15/2026</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPanelOpen((o) => !o)}
            className="flex items-center gap-2 font-medium transition-opacity hover:opacity-90"
            style={{
              borderRadius: radius.chip,
              padding: `6px ${space[2]}`,
              fontSize: "13px",
              backgroundColor: isPanelOpen
                ? colors.blue.fill
                : colors.surface.light.surface2,
              color: colors.surface.light.textPrimary,
              border: `1px solid ${
                isPanelOpen
                  ? colors.blue.stroke
                  : colors.surface.light.borderHairline
              }`,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M10.8 2.2C7.4 2.7 4.8 5.6 4.8 9.1C4.8 11.4 5.9 13.4 7.6 14.7C4.5 14.3 2.1 11.7 2.1 8.5C2.1 5.1 4.9 2.3 8.3 2.3C9.2 2.3 10 2.5 10.8 2.2Z"
                fill="currentColor"
              />
            </svg>
            <span>Task Funnel</span>
            {activeCount > 0 && (
              <span
                className="flex h-4 min-w-4 items-center justify-center font-semibold"
                style={{
                  borderRadius: radius.pill,
                  padding: "0 5px",
                  fontSize: "10px",
                  backgroundColor: colors.blue.deep,
                  color: "#FFFFFF",
                }}
              >
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default BackgroundTaskFunnels;