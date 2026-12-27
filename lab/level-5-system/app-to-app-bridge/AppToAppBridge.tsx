import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
} from "framer-motion";
import { AIPointerProvider } from "../../../components/shared/AIPointer";
import { GeneratingImage } from "../../../components/shared/GeneratingOutput";

const ASSETS = {
  wallpaper: "/level-5-assets/app-to-app-bridge/wallpaper.png",
  sourceImage: "/level-5-assets/app-to-app-bridge/source-image.png",
  generatedImage: "/level-5-assets/app-to-app-bridge/generated-image.png",
};

type SystemStage =
  | "idle"
  | "source_selected"
  | "listening_intent"
  | "generating"
  | "output_ready"
  | "chart_selected_listening"
  | "bridging"
  | "landed";

type SteeringChip = "Simplify Diagram" | "Add Keypress Flow" | "Sepia Slide";

const GENERATING_STEPS = [
  "Analyzing rotor assembly...",
  "Tracing electrical signal path...",
  "Generating Enigma diagram...",
];

const RIBBON_TABS = [
  "File",
  "Home",
  "Insert",
  "Draw",
  "Design",
  "Transitions",
  "Animations",
  "Slide Show",
  "Record",
  "Review",
  "View",
  "Help",
];

/* Archival Photo Viewer Icon */
const PhotoViewerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
    <rect x="1.5" y="2" width="15" height="14" rx="3" fill="#2A2622" stroke="#5A5248" strokeWidth="1" />
    <circle cx="6.2" cy="6.6" r="1.5" fill="#C9A86A" />
    <path d="M3 13l3.6-3.4 2.8 2.6 2.2-2.1L15 13.5H3V13Z" fill="#A69986" />
  </svg>
);

const PowerPointIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
    <circle cx="9.6" cy="9" r="6.4" fill="#D24726" />
    <path d="M9.6 2.6A6.4 6.4 0 0 1 16 9H9.6V2.6Z" fill="#F28B6B" />
    <rect x="2" y="4.8" width="8.4" height="8.4" rx="1.6" fill="#B73A1D" />
    <path
      d="M4.6 11.2V6.8h2c.9 0 1.45.45 1.45 1.25 0 .82-.55 1.28-1.45 1.28H5.8v1.87H4.6Zm1.2-2.9h.72c.38 0 .6-.18.6-.5s-.22-.5-.6-.5H5.8v1Z"
      fill="#FFFFFF"
    />
  </svg>
);

/* Windows 11 Caption Controls */
const WinControls: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <div className="flex h-full items-center">
    <button
      type="button"
      tabIndex={-1}
      className={`flex h-9 w-11 items-center justify-center transition-colors ${
        dark
          ? "text-[#E5DFD5]/70 hover:bg-white/10"
          : "text-[#1F2430]/75 hover:bg-black/5"
      }`}
    >
      <svg width="10" height="1" viewBox="0 0 10 1" fill="currentColor">
        <rect width="10" height="1" />
      </svg>
    </button>
    <button
      type="button"
      tabIndex={-1}
      className={`flex h-9 w-11 items-center justify-center transition-colors ${
        dark
          ? "text-[#E5DFD5]/70 hover:bg-white/10"
          : "text-[#1F2430]/75 hover:bg-black/5"
      }`}
    >
      <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1">
        <rect x="1" y="1" width="8" height="8" rx="1" />
      </svg>
    </button>
    <button
      type="button"
      tabIndex={-1}
      className={`flex h-9 w-11 items-center justify-center transition-colors hover:bg-[#E81123] hover:text-white ${
        dark ? "text-[#E5DFD5]/70" : "text-[#1F2430]/75"
      }`}
    >
      <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
      </svg>
    </button>
  </div>
);

/* 5 clusters x 3 vertical waveform bars (15 bars total) */
const Waveform15: React.FC<{ active: boolean }> = ({ active }) => {
  const clusters = [
    [0.45, 0.72, 0.5],
    [0.65, 1.0, 0.7],
    [0.85, 0.95, 0.6],
    [0.55, 0.88, 0.75],
    [0.4, 0.65, 0.45],
  ];

  return (
    <div className="flex h-5 items-center gap-[5px]">
      {clusters.map((bars, cIdx) => (
        <div key={cIdx} className="flex items-center gap-[2px]">
          {bars.map((amp, bIdx) => (
            <motion.span
              key={`${cIdx}-${bIdx}`}
              className="w-[2.5px] rounded-full bg-[#2F5FC4]"
              animate={
                active
                  ? {
                      height: [
                        4,
                        Math.round(6 + amp * 13),
                        Math.round(4 + amp * 7),
                        Math.round(7 + amp * 12),
                        4,
                      ],
                    }
                  : { height: 4 }
              }
              transition={
                active
                  ? {
                      repeat: Infinity,
                      duration: 0.92,
                      delay: cIdx * 0.08 + bIdx * 0.04,
                      ease: "easeInOut",
                    }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
};

/* Crisp Official-Style Light PowerPoint Slide Thumbnails */
const SlideThumbnailContent: React.FC<{ slideNum: number }> = ({ slideNum }) => {
  if (slideNum === 1) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#FAF8F4] p-2 text-[#1F1A14]">
        <div className="h-[2px] w-5 rounded-full bg-[#8C6D3F]" />
        <div className="space-y-1">
          <div className="font-serif text-[7px] font-semibold leading-tight">
            The Cipher War
          </div>
          <div className="h-[1.5px] w-9 rounded-full bg-[#C9BCA4]" />
        </div>
        <div className="flex justify-between text-[4.5px] text-[#7A6F5E]">
          <span>History Seminar</span>
          <span>1 / 3</span>
        </div>
      </div>
    );
  }

  if (slideNum === 2) {
    return (
      <div className="flex h-full w-full flex-col bg-[#FAF8F4] p-1.5">
        <div className="border-b border-[#8C6D3F]/20 pb-1">
          <div className="font-serif text-[5.8px] font-semibold leading-tight text-[#1F1A14]">
            Inside the Enigma Signal Path
          </div>
        </div>
        <div className="mt-1 grid flex-1 grid-cols-[1fr_0.9fr] gap-1">
          <div className="space-y-1 pt-0.5">
            <div className="h-[1.5px] w-full rounded-full bg-[#C9BCA4]" />
            <div className="h-[1.5px] w-4/5 rounded-full bg-[#D8CEBB]" />
            <div className="h-[1.5px] w-5/6 rounded-full bg-[#D8CEBB]" />
          </div>
          <div className="rounded-[2px] border border-dashed border-[#8C6D3F]/50 bg-[#EFE9DF]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#FAF8F4] p-1.5">
      <div>
        <div className="font-serif text-[5.8px] font-semibold leading-tight text-[#1F1A14]">
          Breaking the Code at Bletchley
        </div>
        <div className="mt-0.5 h-[1.5px] w-8 rounded-full bg-[#C9BCA4]" />
      </div>
      <div className="grid grid-cols-3 gap-1 py-1">
        {[1, 2, 3].map((col) => (
          <div key={col} className="flex flex-col gap-0.5 rounded-[2px] bg-[#EFE9DF] p-1">
            <div className="h-[2px] w-3 rounded-full bg-[#8C6D3F]/80" />
            <div className="h-[1.5px] w-full rounded-full bg-[#C9BCA4]" />
            <div className="h-[1.5px] w-2/3 rounded-full bg-[#C9BCA4]" />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[4px] text-[#7A6F5E]">
        <span>History Seminar</span>
        <span>3 / 3</span>
      </div>
    </div>
  );
};

export const AppToAppBridge: React.FC = () => {
  const desktopRef = useRef<HTMLDivElement | null>(null);
  const viewerDrag = useDragControls();
  const deckDrag = useDragControls();
  const indexDrag = useDragControls();

  const [stage, setStage] = useState<SystemStage>("idle");
  const [activeZ, setActiveZ] = useState<"viewer" | "deck" | "index">("viewer");
  const [activeSlide, setActiveSlide] = useState(2);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeChip, setActiveChip] = useState<SteeringChip | null>(null);
  const [showArrivalGlow, setShowArrivalGlow] = useState(false);

  const isSourceLocked = stage !== "idle";
  const isVoiceActive =
    stage === "listening_intent" || stage === "chart_selected_listening";
  const isModalExpanded =
    stage === "generating" ||
    stage === "output_ready" ||
    stage === "chart_selected_listening" ||
    stage === "bridging" ||
    stage === "landed";
  const isDiagramOnSlide = stage === "bridging" || stage === "landed";
  const isSepiaSlide = activeChip === "Sepia Slide";
  const isSimplified = activeChip === "Simplify Diagram";
  const hasKeypressFlow = activeChip === "Add Keypress Flow";

  useEffect(() => {
    if (stage === "generating") {
      const t1 = window.setTimeout(() => setStepIndex(1), 950);
      const t2 = window.setTimeout(() => setStepIndex(2), 1900);
      const t3 = window.setTimeout(() => setStage("output_ready"), 2850);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }

    if (stage === "bridging") {
      const t = window.setTimeout(() => {
        setStage("landed");
        setShowArrivalGlow(true);
        setActiveZ("deck");
      }, 540);
      return () => window.clearTimeout(t);
    }
  }, [stage]);

  useEffect(() => {
    if (!showArrivalGlow) return;
    const t = window.setTimeout(() => setShowArrivalGlow(false), 1200);
    return () => window.clearTimeout(t);
  }, [showArrivalGlow]);

  const handleSelectRegion = () => {
    setActiveZ("viewer");
    if (stage === "idle") {
      setStage("source_selected");
    } else if (stage === "source_selected") {
      setStage("listening_intent");
    }
  };

  const handleCommitVoice = () => {
    if (stage === "source_selected") {
      setStage("listening_intent");
    } else if (stage === "listening_intent") {
      setStepIndex(0);
      setActiveZ("index");
      setStage("generating");
    }
  };

  const handleSelectDiagram = () => {
    setActiveZ("index");
    if (stage === "output_ready") {
      setStage("chart_selected_listening");
    } else if (stage === "chart_selected_listening") {
      setStage("output_ready");
    }
  };

  const handlePlaceOnSlide = () => {
    if (stage === "chart_selected_listening") {
      setActiveSlide(2);
      setStage("bridging");
    }
  };

  const handleReset = () => {
    setStage("idle");
    setActiveChip(null);
    setStepIndex(0);
    setShowArrivalGlow(false);
    setActiveSlide(2);
    setActiveZ("viewer");
  };

  return (
    <AIPointerProvider>
      <style>{`
        .hai-bridge-root,
        .hai-bridge-root *,
        .hai-bridge-root button,
        .hai-bridge-root [role="button"] {
          cursor: none !important;
        }
        @keyframes haiEdgeSweep {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .hai-edge-aura {
          animation: haiEdgeSweep 6s linear infinite;
        }
      `}</style>

      <div
        ref={desktopRef}
        className="hai-bridge-root relative h-screen w-full overflow-hidden select-none bg-[#1B3A7A]"
        style={{
          backgroundImage: `url(${ASSETS.wallpaper})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {stage !== "idle" && (
          <button
            type="button"
            onClick={handleReset}
            className="fixed left-4 top-3 z-50 rounded-full border border-white/50 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#1F1A14] shadow-sm backdrop-blur-md transition-opacity hover:opacity-90"
          >
            Reset
          </button>
        )}

        {/* ============================================================
            WINDOW 1 — Enigma M3 — Archival Plate (Fits image height, no 100%)
           ============================================================ */}
        <AnimatePresence>
          {stage !== "landed" && (
            <motion.div
              drag
              dragControls={viewerDrag}
              dragListener={false}
              dragMomentum={false}
              dragConstraints={desktopRef}
              onPointerDown={() => setActiveZ("viewer")}
              initial={{ x: 24, y: 112, opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96, x: -28 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              style={{ zIndex: activeZ === "viewer" ? 30 : 20 }}
              className="absolute flex w-[540px] flex-col overflow-hidden rounded-[10px] border border-black/25 bg-[#23201D] shadow-[0_28px_68px_-16px_rgba(10,16,28,0.55),0_4px_14px_-4px_rgba(0,0,0,0.2)]"
            >
              {/* Title Bar (no 100% pill) */}
              <div
                onPointerDown={(e) => {
                  setActiveZ("viewer");
                  viewerDrag.start(e);
                }}
                className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#2B2723] pl-3.5"
              >
                <div className="flex items-center gap-2.5 text-[12px] font-medium text-[#EFEAE0]">
                  <PhotoViewerIcon />
                  <span>Enigma M3 — Archival Plate</span>
                </div>
                <WinControls dark />
              </div>

              {/* Photo Surface tightly fitted to source-image.png */}
              <div className="relative bg-[#23201D] p-3">
                <div className="relative overflow-hidden rounded-lg bg-[#1C1A17] shadow-[0_10px_28px_-12px_rgba(0,0,0,0.65)]">
                  <img
                    src={ASSETS.sourceImage}
                    alt="Enigma M3 Archival Plate"
                    draggable={false}
                    className={`block h-auto w-full object-contain transition-opacity duration-300 ${
                      isSourceLocked ? "opacity-85" : "opacity-100"
                    }`}
                  />

                  {/* Interactive selection region over rotor assembly & lampboard */}
                  <motion.button
                    type="button"
                    onClick={handleSelectRegion}
                    aria-label="Select rotor assembly and lampboard"
                    whileHover={{
                      opacity: 1,
                      boxShadow:
                        "0 0 0 2px rgba(201,168,106,0.9), 0 0 26px 4px rgba(127,178,255,0.45)",
                    }}
                    animate={
                      isSourceLocked
                        ? {
                            opacity: 1,
                            scale: 1.015,
                            boxShadow:
                              "0 0 0 2px #7FB2FF, 0 0 30px 6px rgba(127,178,255,0.55)",
                          }
                        : { opacity: 0.01, scale: 1 }
                    }
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="absolute left-[14%] right-[14%] top-[18%] h-[42%] rounded-xl border border-white/40 bg-[#CADCF9]/[0.06]"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            WINDOW 3 — Official Windows PowerPoint UI + Exhibit Slide Format
           ============================================================ */}
        <motion.div
          drag
          dragControls={deckDrag}
          dragListener={false}
          dragMomentum={false}
          dragConstraints={desktopRef}
          onPointerDown={() => setActiveZ("deck")}
          initial={{ x: 588, y: 26 }}
          style={{ zIndex: activeZ === "deck" ? 30 : 20 }}
          className="absolute flex h-[700px] w-[900px] flex-col overflow-hidden rounded-[10px] border border-black/15 bg-[#F3F3F3] shadow-[0_28px_68px_-16px_rgba(10,16,28,0.45),0_4px_14px_-4px_rgba(0,0,0,0.12)]"
        >
          {/* Official PowerPoint Title Bar */}
          <div
            onPointerDown={(e) => {
              setActiveZ("deck");
              deckDrag.start(e);
            }}
            className="flex h-9 shrink-0 items-center justify-between border-b border-black/[0.06] bg-[#F3F3F3] pl-3"
          >
            <div className="flex items-center gap-3 text-[11px] text-[#374151]">
              <PowerPointIcon />
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#4B5563]">
                <span>AutoSave</span>
                <span className="inline-flex h-3.5 w-6 items-center rounded-full bg-black/15 p-0.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white shadow-sm" />
                </span>
              </div>
              <span className="h-3.5 w-px bg-black/10" />
              <span className="font-medium text-[#1F2430]">
                WWII Cryptography.deck
              </span>
            </div>

            <div className="hidden h-6 w-56 items-center gap-1.5 rounded-md border border-black/[0.08] bg-white px-2.5 text-[10.5px] text-[#6B7280] md:flex">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5L14 14" />
              </svg>
              <span>Search</span>
            </div>

            <div className="flex h-full items-center gap-2">
              <span className="text-[10.5px] text-[#6B7280]">Saved 2m ago</span>
              <WinControls />
            </div>
          </div>

          {/* Official PowerPoint Ribbon Tabs + Comments & Share ▾ */}
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-black/[0.07] bg-[#F8F8F8] px-3 text-[11px]">
            <div className="flex items-center gap-3.5 text-[#374151]">
              {RIBBON_TABS.map((tab) => {
                const isHome = tab === "Home";
                return (
                  <span
                    key={tab}
                    className={`relative py-1.5 font-medium ${
                      isHome ? "text-[#B73A1D]" : "text-[#4B5563]"
                    }`}
                  >
                    {tab}
                    {isHome && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#D24726]" />
                    )}
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex items-center gap-1.5 rounded border border-black/[0.08] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#374151] transition-colors hover:bg-black/[0.04]"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.5 3.5h11a1 1 0 0 1 1 1v6.2a1 1 0 0 1-1 1H6.8L3.5 14v-2.3h-1a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
                </svg>
                <span>Comments</span>
              </button>

              <button
                type="button"
                className="flex items-center gap-1 rounded bg-[#D24726] px-2.5 py-1 text-[10.5px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                <span>Share</span>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 4.5l3 3 3-3" />
                </svg>
              </button>
            </div>
          </div>

          {/* Main Deck Workspace */}
          <div className="flex min-h-0 flex-1 bg-[#EAEBED]">
            {/* Left Thumbnail Strip */}
            <aside className="flex w-[144px] shrink-0 flex-col gap-3.5 border-r border-black/[0.07] bg-[#F3F3F3] p-3">
              {[1, 2, 3].map((num) => {
                const active = num === activeSlide;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setActiveSlide(num)}
                    className="flex items-start gap-2 text-left"
                  >
                    <span className="w-3 pt-0.5 text-[10.5px] tabular-nums text-[#6B7280]">
                      {num}
                    </span>
                    <div
                      className={`aspect-[16/10] flex-1 overflow-hidden rounded-[4px] border bg-white shadow-sm transition-all ${
                        active
                          ? "border-[#B73A1D] ring-2 ring-[#D24726]/30"
                          : "border-black/15 hover:border-black/30"
                      }`}
                    >
                      <SlideThumbnailContent slideNum={num} />
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Redesigned Editorial Exhibit Slide (Top Header Band + Numbered 2-Col Grid) */}
            <div className="flex flex-1 items-center justify-center p-6">
              <div
                className={`relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[6px] border border-black/10 p-7 shadow-[0_22px_52px_-16px_rgba(12,24,48,0.25)] transition-colors duration-300 ${
                  isSepiaSlide
                    ? "bg-[#EFE3CC] text-[#1F1A14]"
                    : "bg-[#FAF8F4] text-[#1F1A14]"
                }`}
              >
                {/* Top Full-Width Header Band */}
                <div className="border-b border-[#8C6D3F]/25 pb-3.5">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#8C6D3F]">
                    <span>History of Cryptography · 1939–1945</span>
                    <span className="tabular-nums text-[#7A6F5E]">Plate 02</span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-4">
                    <h1 className="whitespace-nowrap font-serif text-[28px] font-normal leading-none tracking-[-0.02em] text-[#1F1A14]">
                      Inside the Enigma Signal Path
                    </h1>
                    <p className="max-w-[260px] text-right text-[10.5px] leading-snug text-[#5A5044]">
                      How three rotating brass wheels turned a single keystroke into millions of combinations.
                    </p>
                  </div>
                </div>

                {/* Main 2-Column Body: Numbered Annotations + Framed Diagram Slot */}
                <div className="my-4 grid flex-1 grid-cols-[0.95fr_1.05fr] gap-6">
                  {/* Left: Numbered Editorial Specifications */}
                  <div className="flex flex-col justify-between divide-y divide-[#8C6D3F]/15">
                    <div className="flex gap-3 py-2 first:pt-0">
                      <span className="font-mono text-[11px] font-semibold text-[#8C6D3F]">
                        01
                      </span>
                      <div>
                        <div className="text-[11px] font-semibold text-[#1F1A14]">
                          Keyboard Input
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#4E4438]">
                          Pressing a key sends an electrical current straight into the entry wheel.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 py-2">
                      <span className="font-mono text-[11px] font-semibold text-[#8C6D3F]">
                        02
                      </span>
                      <div>
                        <div className="text-[11px] font-semibold text-[#1F1A14]">
                          Three-Rotor Scrambling
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#4E4438]">
                          Each wheel rotates on every press, constantly remapping the wiring path.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 py-2 last:pb-0">
                      <span className="font-mono text-[11px] font-semibold text-[#8C6D3F]">
                        03
                      </span>
                      <div>
                        <div className="text-[11px] font-semibold text-[#1F1A14]">
                          Reflector Return
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#4E4438]">
                          The signal loops back through the rotors to illuminate a different cipher lamp.
                        </p>
                      </div>
                    </div>

                    {hasKeypressFlow && (
                      <div className="pt-2 text-[9.5px] font-medium text-[#6B5430]">
                        Key → Plugboard → Rotors I–III → Reflector → Rotors → Lampboard
                      </div>
                    )}
                  </div>

                  {/* Right: Framed Exhibit Drop Zone / Landed Diagram */}
                  <motion.div
                    onClick={handlePlaceOnSlide}
                    whileHover={
                      stage === "chart_selected_listening"
                        ? {
                            borderColor: "#8C6D3F",
                            backgroundColor: "rgba(181, 148, 91, 0.14)",
                          }
                        : undefined
                    }
                    className="relative flex flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#8C6D3F]/50 bg-[#F1ECE2]/80 p-3 transition-shadow duration-500"
                    style={
                      showArrivalGlow
                        ? {
                            borderStyle: "solid",
                            borderColor: "#8C6D3F",
                            boxShadow:
                              "0 0 0 2px rgba(181,148,91,0.65), 0 0 28px 6px rgba(201,181,140,0.85)",
                          }
                        : undefined
                    }
                  >
                    {!isDiagramOnSlide ? (
                      <span className="px-4 text-center text-[10.5px] font-medium text-[#7A6F5E]">
                        Drop diagram or speak to place
                      </span>
                    ) : (
                      <motion.div
                        layoutId="bridged-diagram"
                        transition={{
                          type: "spring",
                          stiffness: 240,
                          damping: 26,
                        }}
                        className="flex h-full w-full flex-col justify-between rounded-md bg-white p-2.5 shadow-[0_8px_22px_-10px_rgba(31,26,20,0.18)]"
                      >
                        <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#1F1A14]">
                          <span>Enigma Signal Path</span>
                          <span className="font-normal text-[#7A6F5E]">M3 Schematic</span>
                        </div>

                        <img
                          src={ASSETS.generatedImage}
                          alt="Enigma Signal Path"
                          draggable={false}
                          className={`my-1 w-full flex-1 object-contain transition-opacity ${
                            isSimplified ? "opacity-90 contrast-105" : "opacity-100"
                          }`}
                        />

                        <div className="text-[7.5px] text-[#7A6F5E]">
                          Source: Enigma M3 — Archival Plate
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                </div>

                {/* Slide Footer */}
                <div className="flex items-center justify-between border-t border-[#8C6D3F]/20 pt-2.5 text-[9.5px] text-[#7A6F5E]">
                  <span>History Seminar · Archival Study</span>
                  <span className="tabular-nums font-medium text-[#3F352A]">
                    2 / 3
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Official PowerPoint Bottom Status Bar */}
          <footer className="flex h-6 shrink-0 items-center justify-between border-t border-black/[0.08] bg-[#F3F3F3] px-3 text-[10px] text-[#4B5563]">
            <div className="flex items-center gap-3">
              <span>Slide {activeSlide} of 3</span>
              <span>English (India)</span>
              <span>Accessibility: Investigate</span>
            </div>
            <div className="flex items-center gap-3">
              <span>Notes</span>
              <span className="h-2.5 w-px bg-black/15" />
              <div className="flex items-center gap-1.5">
                <span>−</span>
                <div className="h-1 w-16 rounded-full bg-black/15">
                  <div className="h-full w-2/3 rounded-full bg-[#6B7280]" />
                </div>
                <span>+</span>
                <span className="tabular-nums">96%</span>
              </div>
            </div>
          </footer>
        </motion.div>

        {/* ============================================================
            WINDOW 2 — True Glassmorphic Draggable Index OS Modal
           ============================================================ */}
        <AnimatePresence>
          {stage !== "idle" && (
            <motion.div
              drag={isModalExpanded}
              dragControls={indexDrag}
              dragListener={false}
              dragMomentum={false}
              dragConstraints={desktopRef}
              onPointerDown={() => setActiveZ("index")}
              initial={{ x: isModalExpanded ? 40 : 200, y: isModalExpanded ? 150 : 668 }}
              style={{ zIndex: activeZ === "index" ? 40 : 35 }}
              className="fixed left-0 top-0"
            >
              {/* Layer 1 — Ambient Outer Halo */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-[36px]"
                style={{
                  background:
                    "radial-gradient(circle, #C9E0FF 0%, #7FB2FF 45%, transparent 72%)",
                  filter: "blur(42px)",
                }}
                animate={
                  isVoiceActive
                    ? { opacity: [0.35, 0.65, 0.35], scale: [1, 1.04, 1] }
                    : { opacity: 0, scale: 1 }
                }
                transition={
                  isVoiceActive
                    ? { repeat: Infinity, duration: 1.8, ease: "easeInOut" }
                    : { duration: 0.35 }
                }
              />

              {/* True Glassmorphic Shell (translucent + saturated blur + specular border) */}
              <motion.div
                layoutId="index-modal-shell"
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                className="relative overflow-hidden"
                style={{
                  width: isModalExpanded ? 400 : 184,
                  height: isModalExpanded ? 520 : 52,
                  borderRadius: isModalExpanded ? 22 : 9999,
                  backgroundColor: "rgba(255, 255, 255, 0.48)",
                  backdropFilter: "blur(36px) saturate(180%)",
                  WebkitBackdropFilter: "blur(36px) saturate(180%)",
                  border: "1px solid rgba(255, 255, 255, 0.65)",
                  boxShadow:
                    "0 28px 64px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(255, 255, 255, 0.35)",
                }}
              >
                {/* Layer 2 — Inner Edge Aura */}
                {(stage === "generating" || isVoiceActive) && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{
                      borderRadius: isModalExpanded ? 22 : 9999,
                      padding: "1.75px",
                      WebkitMask:
                        "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                      WebkitMaskComposite: "xor",
                      maskComposite: "exclude",
                    }}
                  >
                    <div
                      className="hai-edge-aura absolute left-[-50%] top-[-50%] h-[200%] w-[200%]"
                      style={{
                        background:
                          "conic-gradient(from 0deg, #C9E0FF, #7FB2FF, #2F5FC4, #C9E0FF)",
                      }}
                    />
                  </div>
                )}

                {/* Minimal Listening Orb */}
                {!isModalExpanded && (
                  <motion.button
                    type="button"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.24, ease: "easeOut" }}
                    onClick={handleCommitVoice}
                    className="flex h-full w-full items-center justify-center px-4"
                    aria-label="Voice input"
                  >
                    <Waveform15 active={stage === "listening_intent"} />
                  </motion.button>
                )}

                {/* Expanded Glassmorphic Draggable Index Modal */}
                {isModalExpanded && (
                  <div className="flex h-full flex-col justify-between p-5">
                    <div className="flex flex-col gap-3.5">
                      {/* Header (Drag Handle) */}
                      <div
                        onPointerDown={(e) => {
                          setActiveZ("index");
                          indexDrag.start(e);
                        }}
                        className="flex items-center justify-between pb-1"
                      >
                        <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                          Index
                        </span>
                        <div className="flex items-center gap-1.5 text-[#334155]">
                          <button type="button" title="History" className="rounded-md p-1 hover:bg-white/40">
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <circle cx="8" cy="8" r="6" />
                              <path d="M8 4.8V8l2.2 1.4" />
                            </svg>
                          </button>
                          <button type="button" title="Expand" className="rounded-md p-1 hover:bg-white/40">
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M9.5 3H13v3.5M6.5 13H3V9.5M13 3l-4 4M3 13l4-4" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={handleReset}
                            title="Close"
                            className="rounded-md p-1 hover:bg-white/40"
                          >
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M4 4l8 8M12 4l-8 8" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] font-medium text-[#334155]">
                        Enigma M3 — Archival Plate · Rotor assembly & lampboard
                      </div>

                      {stage === "generating" && (
                        <div className="text-[11px] font-medium text-[#1D4ED8]">
                          {GENERATING_STEPS[stepIndex]}
                        </div>
                      )}

                      {/* 16:9 Image Slot reusing universal GeneratingImage */}
                      <div className="relative h-[198px] w-full overflow-hidden rounded-xl border border-white/60 shadow-sm">
                        {!isDiagramOnSlide ? (
                          <motion.div
                            layoutId="bridged-diagram"
                            onClick={handleSelectDiagram}
                            animate={
                              stage === "chart_selected_listening"
                                ? {
                                    scale: 1.015,
                                    boxShadow:
                                      "0 0 0 2px #2F5FC4, 0 0 0 5px rgba(127,178,255,0.45), 0 14px 28px -8px rgba(47,95,196,0.28)",
                                  }
                                : { scale: 1 }
                            }
                            transition={{
                              type: "spring",
                              stiffness: 320,
                              damping: 26,
                            }}
                            className="h-full w-full overflow-hidden rounded-xl"
                          >
                            <GeneratingImage
                              generating={stage === "generating"}
                              src={ASSETS.generatedImage}
                              alt="Enigma Signal Path"
                              className="h-full w-full rounded-xl"
                              style={{ aspectRatio: "16 / 9" }}
                            />
                          </motion.div>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center rounded-xl bg-white/50 text-[10.5px] font-medium text-[#334155]">
                            Placed on Slide 2
                          </div>
                        )}
                      </div>

                      {/* Output bullets & steering chips */}
                      {stage !== "generating" && (
                        <div className="space-y-2.5">
                          <ul className="space-y-1 text-[11px] leading-snug text-[#1E293B]">
                            <li>
                              • Three brass rotors step on each press, remapping the wiring path.
                            </li>
                            <li>
                              • The reflector returns current to light a cipher lamp.
                            </li>
                          </ul>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {(["Simplify Diagram", "Add Keypress Flow", "Sepia Slide"] as SteeringChip[]).map(
                              (chip) => {
                                const active = activeChip === chip;
                                return (
                                  <button
                                    key={chip}
                                    type="button"
                                    onClick={() => setActiveChip(active ? null : chip)}
                                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                                      active
                                        ? "border-[#0F2D66] bg-[#0F2D66] text-white"
                                        : "border-white/70 bg-white/55 text-[#0F2D66] hover:bg-white/80"
                                    }`}
                                  >
                                    {chip}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Glassy Bottom Ask-to-Refine / Mic Bar */}
                    <div
                      className="flex h-[52px] shrink-0 items-center justify-between rounded-full border border-white/75 bg-white/75 px-4 backdrop-blur-md"
                      style={{
                        boxShadow: "0 8px 24px rgba(47, 95, 196, 0.14)",
                      }}
                    >
                      <span className="truncate pr-2 text-[12px] font-medium text-[#475569]">
                        Ask a follow-up or refine...
                      </span>
                      <Waveform15 active={isVoiceActive} />
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AIPointerProvider>
  );
};

export default AppToAppBridge;
