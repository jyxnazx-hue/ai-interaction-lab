import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
} from "framer-motion";
import { AIPointerProvider } from "../../../components/shared/AIPointer";

const ASSETS = {
  wallpaper: "/level-5-assets/app-to-app-bridge/wallpaper.png",
  generatedChart: "/level-5-assets/app-to-app-bridge/generated-chart.png",
};

type BridgeState =
  | "idle"
  | "source_selected"
  | "listening_initial"
  | "morph_and_generating"
  | "output_ready"
  | "image_selected_and_listening"
  | "bridging_place"
  | "settled_final";

type SteeringChip = "Simplify Chart" | "Add Fix Idea" | "Dark Slide";

const GENERATING_STEPS = [
  "Reading funnel data...",
  "Isolating Connect Workspace drop-off...",
  "Generating retention curve...",
];

const FUNNEL_ROWS = [
  { id: "01", step: "01 · Visit", pct: 100, count: "12,400", median: "Med. 0m 45s", barClass: "bg-[#D5DCE6]" },
  { id: "02", step: "02 · Sign Up", pct: 62, count: "7,688", median: "Med. 1m 12s", barClass: "bg-[#8EB4F5]" },
  { id: "03", step: "03 · Connect Workspace", pct: 24, count: "2,976", median: "Med. 4m 38s", barClass: "bg-[#3B6FD4]", target: true },
  { id: "04", step: "04 · First Project", pct: 19, count: "2,356", median: "Med. 2m 05s", barClass: "bg-[#C7D7F5]" },
];

const RAIL_ITEMS = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="6" height="6" rx="1.5" />
        <rect x="11" y="3" width="6" height="6" rx="1.5" />
        <rect x="3" y="11" width="6" height="6" rx="1.5" />
        <rect x="11" y="11" width="6" height="6" rx="1.5" />
      </svg>
    ),
  },
  {
    id: "funnels",
    label: "Funnels",
    icon: (
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 4.5h14l-5.2 6v4.5l-3.6-1.8v-2.7L3 4.5Z" />
      </svg>
    ),
  },
  {
    id: "cohorts",
    label: "Cohorts",
    icon: (
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="7.5" r="2.8" />
        <path d="M3 16c.6-2.8 2.4-4.2 5-4.2s4.4 1.4 5 4.2" />
        <path d="M13.8 5.2a2.5 2.5 0 0 1 0 4.6" />
        <path d="M15.2 12.1c1.2.6 1.8 1.9 2 3.9" />
      </svg>
    ),
  },
  {
    id: "retention",
    label: "Retention",
    icon: (
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 14.5l4-4 3.2 2.8 5.8-6.8" />
        <path d="M13 6.5h3.5V10" />
      </svg>
    ),
  },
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

/* Realistic App Icons */
const AnalyticsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
    <rect x="1.5" y="1.5" width="15" height="15" rx="4" fill="#0F2D66" />
    <rect x="4.6" y="10" width="2.1" height="4.2" rx="1" fill="#8AB4F5" />
    <rect x="8" y="7.2" width="2.1" height="7" rx="1" fill="#CADCF9" />
    <rect x="11.4" y="4.5" width="2.1" height="9.7" rx="1" fill="#FFFFFF" />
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
const WinControls = () => (
  <div className="flex h-full items-center">
    <button
      type="button"
      tabIndex={-1}
      className="flex h-9 w-11 items-center justify-center text-[#1F2430]/75 transition-colors hover:bg-black/5"
    >
      <svg width="10" height="1" viewBox="0 0 10 1" fill="currentColor">
        <rect width="10" height="1" />
      </svg>
    </button>
    <button
      type="button"
      tabIndex={-1}
      className="flex h-9 w-11 items-center justify-center text-[#1F2430]/75 transition-colors hover:bg-black/5"
    >
      <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1">
        <rect x="1" y="1" width="8" height="8" rx="1" />
      </svg>
    </button>
    <button
      type="button"
      tabIndex={-1}
      className="flex h-9 w-11 items-center justify-center text-[#1F2430]/75 transition-colors hover:bg-[#E81123] hover:text-white"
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

/* Light-themed PowerPoint slide thumbnails */
const SlideThumbnailContent: React.FC<{ slideNum: number }> = ({ slideNum }) => {
  if (slideNum === 1) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-white p-2 text-[#0F172A]">
        <div className="h-[2px] w-5 rounded-full bg-[#2452A8]" />
        <div className="space-y-1">
          <div className="text-[7px] font-semibold leading-tight tracking-tight text-[#0F172A]">
            Q4 Product Overview
          </div>
          <div className="h-[2px] w-10 rounded-full bg-[#CBD5E1]" />
        </div>
        <div className="flex items-center justify-between text-[5px] text-[#94A3B8]">
          <span>Acme Product</span>
          <span>1 / 3</span>
        </div>
      </div>
    );
  }

  if (slideNum === 2) {
    return (
      <div className="grid h-full w-full grid-cols-[1.08fr_0.92fr] bg-white">
        <div className="flex flex-col justify-between p-1.5">
          <div>
            <div className="text-[4px] font-semibold uppercase tracking-wider text-[#2452A8]">
              Onboarding
            </div>
            <div className="mt-0.5 text-[6.5px] font-semibold leading-tight text-[#0F172A]">
              Q4 Growth Blockers
            </div>
            <div className="mt-1 space-y-0.5">
              <div className="h-[2px] w-full rounded-full bg-[#CBD5E1]" />
              <div className="h-[2px] w-4/5 rounded-full bg-[#E2E8F0]" />
              <div className="h-[2px] w-3/4 rounded-full bg-[#E2E8F0]" />
            </div>
          </div>
          <div className="flex justify-between text-[4px] text-[#94A3B8]">
            <span>Acme</span>
            <span>2 / 3</span>
          </div>
        </div>
        <div className="flex items-center justify-center border-l border-black/[0.06] bg-[#F1F5F9] p-1.5">
          <div className="h-full w-full rounded-[2px] border border-dashed border-[#7FB2FF]/70 bg-[#CADCF9]/25" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-white p-1.5">
      <div>
        <div className="text-[6.5px] font-semibold leading-tight text-[#0F172A]">
          Q1 Activation Roadmap
        </div>
        <div className="mt-0.5 h-[1.5px] w-8 rounded-full bg-[#CBD5E1]" />
      </div>
      <div className="grid grid-cols-3 gap-1 py-1">
        {[1, 2, 3].map((col) => (
          <div key={col} className="flex flex-col gap-0.5 rounded-[2px] bg-[#F1F5F9] p-1">
            <div className="h-[2px] w-3 rounded-full bg-[#64748B]" />
            <div className="h-[1.5px] w-full rounded-full bg-[#CBD5E1]" />
            <div className="h-[1.5px] w-2/3 rounded-full bg-[#CBD5E1]" />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[4px] text-[#94A3B8]">
        <span>Acme Product</span>
        <span>3 / 3</span>
      </div>
    </div>
  );
};

export const AppToAppBridge: React.FC = () => {
  const desktopRef = useRef<HTMLDivElement | null>(null);
  const analyticsDrag = useDragControls();
  const deckDrag = useDragControls();

  const [bridgeState, setBridgeState] = useState<BridgeState>("idle");
  const [activeZ, setActiveZ] = useState<"analytics" | "deck">("analytics");
  const [activeNav, setActiveNav] = useState("funnels");
  const [activeSlide, setActiveSlide] = useState(2);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeChip, setActiveChip] = useState<SteeringChip | null>(null);
  const [showArrivalGlow, setShowArrivalGlow] = useState(false);

  const isSourceLocked = bridgeState !== "idle";
  const isVoiceActive =
    bridgeState === "listening_initial" ||
    bridgeState === "image_selected_and_listening";
  const isModalExpanded =
    bridgeState === "morph_and_generating" ||
    bridgeState === "output_ready" ||
    bridgeState === "image_selected_and_listening" ||
    bridgeState === "bridging_place" ||
    bridgeState === "settled_final";
  const isChartOnSlide =
    bridgeState === "bridging_place" || bridgeState === "settled_final";
  const isDarkSlide = activeChip === "Dark Slide";
  const isSimplified = activeChip === "Simplify Chart";
  const hasFixIdea = activeChip === "Add Fix Idea";

  /* State machine timers */
  useEffect(() => {
    if (bridgeState === "listening_initial") {
      const t = window.setTimeout(() => {
        setStepIndex(0);
        setBridgeState("morph_and_generating");
      }, 1500);
      return () => window.clearTimeout(t);
    }

    if (bridgeState === "morph_and_generating") {
      const t1 = window.setTimeout(() => setStepIndex(1), 900);
      const t2 = window.setTimeout(() => setStepIndex(2), 1800);
      const t3 = window.setTimeout(() => setBridgeState("output_ready"), 2700);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }

    if (bridgeState === "image_selected_and_listening") {
      const t = window.setTimeout(() => {
        setActiveSlide(2);
        setBridgeState("bridging_place");
      }, 1550);
      return () => window.clearTimeout(t);
    }

    if (bridgeState === "bridging_place") {
      const t = window.setTimeout(() => {
        setBridgeState("settled_final");
        setShowArrivalGlow(true);
        setActiveZ("deck");
      }, 560);
      return () => window.clearTimeout(t);
    }
  }, [bridgeState]);

  /* Fade out landing glow smoothly over 1.2s */
  useEffect(() => {
    if (!showArrivalGlow) return;
    const t = window.setTimeout(() => setShowArrivalGlow(false), 1200);
    return () => window.clearTimeout(t);
  }, [showArrivalGlow]);

  const handleSelectFunnelRow = () => {
    setActiveZ("analytics");
    if (bridgeState === "idle") {
      setBridgeState("source_selected");
    } else if (bridgeState === "source_selected") {
      setBridgeState("listening_initial");
    }
  };

  const handleSelectChartImage = () => {
    if (bridgeState === "output_ready") {
      setBridgeState("image_selected_and_listening");
    }
  };

  const handleReset = () => {
    setBridgeState("idle");
    setActiveChip(null);
    setStepIndex(0);
    setShowArrivalGlow(false);
    setActiveSlide(2);
    setActiveZ("analytics");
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
        @keyframes haiSkeletonDrift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .hai-edge-aura {
          animation: haiEdgeSweep 6s linear infinite;
        }
        .hai-skeleton-mesh {
          background: linear-gradient(135deg, #A8D4FF, #CDE6FF, #EBF4FF, #FFFFFF, #A8D4FF);
          background-size: 280% 280%;
          animation: haiSkeletonDrift 3.6s ease-in-out infinite;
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
        {/* Minimal Reset Control when past idle */}
        {bridgeState !== "idle" && (
          <button
            type="button"
            onClick={handleReset}
            className="fixed left-4 top-3 z-50 rounded-full border border-white/50 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#0F2D66] shadow-sm backdrop-blur-md transition-opacity hover:opacity-90"
          >
            Reset Flow
          </button>
        )}

        {/* ============================================================
            WINDOW 1 — Product Analytics · Q4 (Dismisses in settled_final)
           ============================================================ */}
        <AnimatePresence>
          {bridgeState !== "settled_final" && (
            <motion.div
              drag
              dragControls={analyticsDrag}
              dragListener={false}
              dragMomentum={false}
              dragConstraints={desktopRef}
              onPointerDown={() => setActiveZ("analytics")}
              initial={{ x: 16, y: 60, opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96, x: -30 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
              style={{ zIndex: activeZ === "analytics" ? 30 : 20 }}
              className="absolute flex w-[560px] flex-col overflow-hidden rounded-[10px] border border-black/15 bg-white shadow-[0_28px_68px_-16px_rgba(10,24,56,0.42),0_4px_14px_-4px_rgba(0,0,0,0.1)]"
            >
              {/* Windows 11 Title Bar (Drag Handle) */}
              <div
                onPointerDown={(e) => {
                  setActiveZ("analytics");
                  analyticsDrag.start(e);
                }}
                className="flex h-9 shrink-0 items-center justify-between border-b border-black/[0.06] bg-[#F5F7FA] pl-3.5"
              >
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#1F2430]">
                  <AnalyticsIcon />
                  <span>Product Analytics · Q4</span>
                </div>
                <WinControls />
              </div>

              {/* App Body */}
              <div className="flex">
                {/* Icon-only Sidebar */}
                <aside className="flex w-[52px] shrink-0 flex-col items-center justify-between border-r border-black/[0.06] bg-[#F6F8FB] py-3">
                  <div className="flex w-full flex-col items-center gap-1.5">
                    {RAIL_ITEMS.map((item) => {
                      const active = activeNav === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveNav(item.id)}
                          title={item.label}
                          className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                            active
                              ? "bg-[#E6EEF9] text-[#0F2D66]"
                              : "text-[#4B5563] hover:bg-black/[0.04]"
                          }`}
                        >
                          {active && (
                            <span className="absolute -left-[8px] top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#1E60D5]" />
                          )}
                          {item.icon}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    title="Settings"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] transition-colors hover:bg-black/[0.04]"
                  >
                    <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="10" cy="10" r="2.7" />
                      <path d="M16.2 12.1a1.2 1.2 0 0 0 .24 1.32l.05.05a1.5 1.5 0 1 1-2.12 2.12l-.05-.05a1.2 1.2 0 0 0-1.32-.24 1.2 1.2 0 0 0-.72 1.1v.14a1.5 1.5 0 1 1-3 0v-.08a1.2 1.2 0 0 0-.78-1.1 1.2 1.2 0 0 0-1.32.24l-.05.05a1.5 1.5 0 1 1-2.12-2.12l.05-.05a1.2 1.2 0 0 0 .24-1.32 1.2 1.2 0 0 0-1.1-.72h-.14a1.5 1.5 0 1 1 0-3h.08a1.2 1.2 0 0 0 1.1-.78 1.2 1.2 0 0 0-.24-1.32l-.05-.05a1.5 1.5 0 1 1 2.12-2.12l.05.05a1.2 1.2 0 0 0 1.32.24h.06a1.2 1.2 0 0 0 .72-1.1v-.14a1.5 1.5 0 1 1 3 0v.08a1.2 1.2 0 0 0 .72 1.1 1.2 1.2 0 0 0 1.32-.24l-.05-.05a1.5 1.5 0 1 1 2.12 2.12l-.05.05a1.2 1.2 0 0 0-.24 1.32v.06a1.2 1.2 0 0 0 1.1.72h.14a1.5 1.5 0 1 1 0 3h-.08a1.2 1.2 0 0 0-1.1.72Z" />
                    </svg>
                  </button>
                </aside>

                {/* Main Analytics Surface */}
                <div className="relative flex min-w-0 flex-1 flex-col bg-white p-5">
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#111827]">
                      Onboarding Overview
                    </h2>
                    <span className="rounded-md border border-black/[0.08] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#374151]">
                      Q4 Cohort · Oct 1 – Dec 20
                    </span>
                  </div>

                  {/* KPI Strip */}
                  <div className="mb-3.5 grid grid-cols-3 gap-2.5">
                    <div className="rounded-lg border border-black/[0.06] bg-[#FAFBFD] px-3 py-2">
                      <div className="text-[10px] text-[#6B7280]">Weekly Active Users</div>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="text-[14.5px] font-semibold text-[#111827]">48.2K</span>
                        <span className="text-[9.5px] font-medium text-[#059669]">+4.2% QoQ</span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-black/[0.06] bg-[#FAFBFD] px-3 py-2">
                      <div className="text-[10px] text-[#6B7280]">Activation Rate</div>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="text-[14.5px] font-semibold text-[#111827]">19.0%</span>
                        <span className="text-[9.5px] font-medium text-[#DC2626]">-2.8 pts</span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-black/[0.06] bg-[#FAFBFD] px-3 py-2">
                      <div className="text-[10px] text-[#6B7280]">D7 Retention</div>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="text-[14.5px] font-semibold text-[#111827]">64.1%</span>
                        <span className="text-[9.5px] font-medium text-[#059669]">+1.1%</span>
                      </div>
                    </div>
                  </div>

                  {/* Hero Card — Live HTML/CSS Funnel Bars */}
                  <div className="flex flex-col rounded-xl border border-black/[0.08] bg-white p-3.5 shadow-[0_8px_22px_-12px_rgba(15,45,102,0.12)]">
                    <div className="mb-2.5 text-[12.5px] font-semibold text-[#111827]">
                      Onboarding Activation Funnel (n = 12,400)
                    </div>

                    <div className="space-y-2">
                      {FUNNEL_ROWS.map((row) => {
                        const isTarget = Boolean(row.target);
                        const locked = isTarget && isSourceLocked;
                        return (
                          <motion.div
                            key={row.id}
                            onClick={isTarget ? handleSelectFunnelRow : undefined}
                            whileHover={
                              isTarget
                                ? {
                                    scale: 1.02,
                                    boxShadow:
                                      "0 0 0 1.5px rgba(127,178,255,0.9), 0 8px 22px -6px rgba(59,111,212,0.28), 0 0 16px 2px rgba(202,220,249,0.75)",
                                  }
                                : undefined
                            }
                            animate={
                              locked
                                ? {
                                    scale: 1.02,
                                    boxShadow:
                                      "0 0 0 1.5px rgba(47,95,196,0.85), 0 10px 26px -6px rgba(47,95,196,0.26), 0 0 18px 2px rgba(201,224,255,0.85)",
                                  }
                                : { scale: 1 }
                            }
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className={`rounded-lg px-2.5 py-2 transition-opacity ${
                              isTarget
                                ? "bg-white"
                                : isSourceLocked
                                ? "opacity-45"
                                : ""
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-between text-[11px]">
                              <span
                                className={
                                  isTarget
                                    ? "font-semibold text-[#0F2D66]"
                                    : "font-medium text-[#1F2937]"
                                }
                              >
                                {row.step}
                              </span>
                              <span className="tabular-nums text-[#374151]">
                                <strong className="font-semibold text-[#111827]">
                                  {row.pct}%
                                </strong>{" "}
                                ({row.count}) · {row.median}
                              </span>
                            </div>
                            <div className="h-3.5 w-full overflow-hidden rounded-[4px] bg-[#F1F5F9]">
                              <div
                                className={`h-full rounded-[4px] ${row.barClass}`}
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[11px] font-medium text-[#374151]">
                      <span>Self-Serve: 31%</span>
                      <span className="text-black/20">·</span>
                      <span>Team Trial: 18%</span>
                      <span className="text-black/20">·</span>
                      <span>Enterprise: 44%</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            WINDOW 3 — Q4 Product Review.deck (Always visible)
           ============================================================ */}
        <motion.div
          drag
          dragControls={deckDrag}
          dragListener={false}
          dragMomentum={false}
          dragConstraints={desktopRef}
          onPointerDown={() => setActiveZ("deck")}
          initial={{ x: 596, y: 24 }}
          style={{ zIndex: activeZ === "deck" ? 30 : 20 }}
          className="absolute flex h-[700px] w-[900px] flex-col overflow-hidden rounded-[10px] border border-black/15 bg-[#F3F3F3] shadow-[0_28px_68px_-16px_rgba(10,24,56,0.42),0_4px_14px_-4px_rgba(0,0,0,0.1)]"
        >
          {/* PowerPoint Title Bar */}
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
                Q4 Product Review.deck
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

          {/* PowerPoint Ribbon Tabs + Comments & Share ▾ */}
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
          <div className="flex min-h-0 flex-1 bg-[#E6E8EC]">
            {/* Left Slide Thumbnail Strip */}
            <aside className="flex w-[148px] shrink-0 flex-col gap-3.5 border-r border-black/[0.07] bg-[#F3F3F3] p-3">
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

            {/* Executive Slide Canvas */}
            <div className="flex flex-1 items-center justify-center p-6">
              <div
                className={`relative grid aspect-[16/10] w-full grid-cols-[1.06fr_0.94fr] overflow-hidden rounded-[8px] border border-black/10 shadow-[0_22px_52px_-16px_rgba(12,24,48,0.26)] transition-colors duration-300 ${
                  isDarkSlide ? "bg-[#0F1B33] text-white" : "bg-[#FFFFFF] text-[#0F172A]"
                }`}
              >
                {/* Left Editorial Column */}
                <div className="flex flex-col justify-between p-7">
                  <div>
                    <div
                      className={`flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] ${
                        isDarkSlide ? "text-[#9EC0F6]" : "text-[#2452A8]"
                      }`}
                    >
                      <span
                        className={`h-[2px] w-4 rounded-full ${
                          isDarkSlide ? "bg-[#9EC0F6]" : "bg-[#2452A8]"
                        }`}
                      />
                      <span>Q4 Product Review · Onboarding</span>
                    </div>
                    <h1 className="mt-3 whitespace-nowrap font-serif text-[30px] font-normal leading-[1.1] tracking-[-0.025em]">
                      Q4 Growth Blockers
                    </h1>
                    <p
                      className={`mt-2.5 max-w-[360px] text-[13px] leading-[1.5] ${
                        isDarkSlide ? "text-white/75" : "text-[#475569]"
                      }`}
                    >
                      Activation lagged target by 2.8 pts due to workspace setup friction.
                    </p>
                  </div>

                  {/* Key Focus Areas */}
                  <div
                    className={`my-4 space-y-3 text-[11.5px] leading-[1.45] ${
                      isDarkSlide ? "text-white/85" : "text-[#1E293B]"
                    }`}
                  >
                    <div className="border-l-[2.5px] border-[#0F2D66] pl-3">
                      <strong className="font-semibold">Workspace setup friction:</strong>{" "}
                      4,712 users exit during mandatory OAuth before seeing core value.
                    </div>
                    <div className="border-l-[2.5px] border-[#3B6FD4] pl-3">
                      <strong className="font-semibold">Team Trial impact:</strong>{" "}
                      Only 18% of Team Trial sign-ups survive the Connect step.
                    </div>
                    <div className="border-l-[2.5px] border-[#9EC0F6] pl-3">
                      <strong className="font-semibold">Q1 fix priority:</strong>{" "}
                      Move workspace linking behind a preview sandbox to cut the 42s median exit.
                    </div>
                    {hasFixIdea && (
                      <div className="rounded-md border border-[#7FB2FF]/50 bg-[#CADCF9]/25 px-2.5 py-1 text-[10.5px] font-medium text-[#0F2D66]">
                        Preview sandbox reduces mandatory OAuth drop-off.
                      </div>
                    )}
                  </div>

                  <div
                    className={`flex items-center justify-between border-t pt-3 text-[10.5px] ${
                      isDarkSlide
                        ? "border-white/15 text-white/60"
                        : "border-black/[0.08] text-[#64748B]"
                    }`}
                  >
                    <span>Acme Product · Confidential</span>
                    <span className="tabular-nums font-medium">2 / 3</span>
                  </div>
                </div>

                {/* Right Panel — Subtle dashed #7FB2FF drop slot / Landed Bridged Chart */}
                <div className="relative flex flex-col justify-between border-l border-black/[0.06] bg-[#F4F5F7] p-6">
                  <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.08em] text-[#94A3B8]">
                    <span>Retention Analysis</span>
                    <span>Q4 Cohort</span>
                  </div>

                  <div
                    className="relative my-4 flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#7FB2FF]/75 bg-[#CADCF9]/15 transition-shadow duration-500"
                    style={
                      showArrivalGlow
                        ? {
                            borderStyle: "solid",
                            borderColor: "#7FB2FF",
                            boxShadow:
                              "0 0 0 2px rgba(127,178,255,0.65), 0 0 28px 6px rgba(201,224,255,0.9)",
                          }
                        : undefined
                    }
                  >
                    {isChartOnSlide && (
                      <motion.div
                        layoutId="bridged-chart"
                        transition={{
                          type: "spring",
                          stiffness: 240,
                          damping: 26,
                        }}
                        className="flex h-full w-full flex-col justify-between rounded-xl bg-white p-3.5 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.16)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold text-[#111827]">
                              Setup Retention Curve by Plan
                            </div>
                            <div className="text-[8.5px] text-[#6B7280]">
                              Q4 Cohort · n = 12,400 · Step-to-step survival rate
                            </div>
                          </div>
                          <span className="shrink-0 rounded bg-[#EBF2FF] px-1.5 py-0.5 text-[8.5px] font-semibold text-[#0F2D66]">
                            -38 pts Drop · 42s Exit
                          </span>
                        </div>

                        <img
                          src={ASSETS.generatedChart}
                          alt="Setup Retention Curve by Plan"
                          draggable={false}
                          className={`my-1 w-full flex-1 object-contain transition-opacity ${
                            isSimplified ? "opacity-90 contrast-105" : "opacity-100"
                          }`}
                        />

                        <div className="text-[8px] text-[#6B7280]">
                          Source: Product Analytics · Q4 Cohort (n = 12,400)
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <div className="flex items-center justify-end border-t border-black/[0.06] pt-3 text-[10px] text-[#94A3B8]">
                    <span>n = 12,400</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Authentic PowerPoint Bottom Status Bar */}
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
            WINDOW 2 — Index OS AI Modal / Pre-Morph Listening Pill
           ============================================================ */}
        <AnimatePresence>
          {bridgeState !== "idle" && (
            <div
              className={`fixed z-40 ${
                isModalExpanded
                  ? "bottom-6 left-10"
                  : "bottom-8 left-[126px]"
              }`}
            >
              {/* Layer 1 — Ambient Outer Halo (Active during listening/speaking) */}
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

              {/* Shared-Element Shell: 340×52 pill <-> 400×520 modal */}
              <motion.div
                layoutId="index-modal-shell"
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                className="relative overflow-hidden"
                style={{
                  width: isModalExpanded ? 400 : 340,
                  height: isModalExpanded ? 520 : 52,
                  borderRadius: isModalExpanded ? 20 : 9999,
                  backgroundColor: "rgba(255, 255, 255, 0.88)",
                  backdropFilter: "blur(28px)",
                  WebkitBackdropFilter: "blur(28px)",
                  boxShadow:
                    "0 24px 60px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(255, 255, 255, 0.8) inset",
                }}
              >
                {/* Layer 2 — Inner Edge Aura (1.5px–2px masked conic stroke) */}
                {(bridgeState === "morph_and_generating" || isVoiceActive) && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{
                      borderRadius: isModalExpanded ? 20 : 9999,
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

                {/* Pre-Morph Listening Pill (States 2 & 3) */}
                {!isModalExpanded && (
                  <motion.button
                    type="button"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.24, ease: "easeOut" }}
                    onClick={() => setBridgeState("listening_initial")}
                    className="flex h-full w-full items-center justify-between px-4 text-left"
                  >
                    <span className="truncate pr-2 text-[12px] font-medium text-[#0F172A]">
                      {bridgeState === "listening_initial"
                        ? "“Summarize this drop-off for my review slide.”"
                        : "Ask Index about Connect Workspace..."}
                    </span>
                    <Waveform15 active={bridgeState === "listening_initial"} />
                  </motion.button>
                )}

                {/* Expanded Index OS Modal (States 4–8) */}
                {isModalExpanded && (
                  <div className="flex h-full flex-col justify-between p-5">
                    <div className="flex flex-col gap-3.5">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                          Index
                        </span>
                        <div className="flex items-center gap-1.5 text-[#64748B]">
                          <button type="button" title="History" className="rounded-md p-1 hover:bg-black/5">
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <circle cx="8" cy="8" r="6" />
                              <path d="M8 4.8V8l2.2 1.4" />
                            </svg>
                          </button>
                          <button type="button" title="Expand" className="rounded-md p-1 hover:bg-black/5">
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M9.5 3H13v3.5M6.5 13H3V9.5M13 3l-4 4M3 13l4-4" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={handleReset}
                            title="Close"
                            className="rounded-md p-1 hover:bg-black/5"
                          >
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <path d="M4 4l8 8M12 4l-8 8" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Pinned User Question */}
                      <div className="rounded-xl bg-[#F4F7FC] px-3.5 py-2 text-[11.5px] font-medium text-[#1E293B]">
                        “Summarize this drop-off for my review slide.”
                      </div>

                      {/* 352×198 (16:9) Image Slot */}
                      <div className="relative h-[198px] w-full overflow-hidden rounded-xl border border-black/[0.06] bg-white">
                        {bridgeState === "morph_and_generating" ? (
                          <div className="hai-skeleton-mesh flex h-full w-full items-center justify-center">
                            <span className="rounded-full bg-white/80 px-3 py-1 text-[10.5px] font-medium text-[#0F2D66] backdrop-blur">
                              {GENERATING_STEPS[stepIndex]}
                            </span>
                          </div>
                        ) : !isChartOnSlide ? (
                          <motion.div
                            layoutId="bridged-chart"
                            onClick={handleSelectChartImage}
                            animate={
                              bridgeState === "image_selected_and_listening"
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
                            className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-white p-1.5"
                          >
                            <motion.img
                              src={ASSETS.generatedChart}
                              alt="Setup Retention Curve by Plan"
                              draggable={false}
                              initial={{ filter: "blur(14px)", opacity: 0 }}
                              animate={{ filter: "blur(0px)", opacity: 1 }}
                              transition={{ duration: 0.42, ease: "easeOut" }}
                              className="h-full w-full object-contain"
                            />
                          </motion.div>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#F8FAFC] text-[10.5px] font-medium text-[#64748B]">
                            Placed on Slide 2 · Q4 Growth Blockers
                          </div>
                        )}
                      </div>

                      {/* Two crisp bullets + steering pills (States 5–8) */}
                      {bridgeState !== "morph_and_generating" && (
                        <div className="space-y-2.5">
                          <ul className="space-y-1 text-[11px] leading-snug text-[#334155]">
                            <li>
                              • Biggest drop at <strong className="font-semibold text-[#0F172A]">Connect Workspace</strong> (-38 pts / 4,712 users lost).
                            </li>
                            <li>
                              • Median OAuth exit is <strong className="font-semibold text-[#0F172A]">42 sec</strong>, hitting Team Trial (18% survival).
                            </li>
                          </ul>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {(["Simplify Chart", "Add Fix Idea", "Dark Slide"] as SteeringChip[]).map(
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
                                        : "border-[#CADCF9] bg-[#F4F8FF] text-[#0F2D66] hover:bg-[#CADCF9]/50"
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

                    {/* Prominent Bottom Ask-to-Refine / Mic Bar (52px Hero OS Control) */}
                    <div
                      className="flex h-[52px] shrink-0 items-center justify-between rounded-full border-[1.5px] border-[#7FB2FF]/40 bg-white px-4"
                      style={{
                        boxShadow: "0 8px 24px rgba(47, 95, 196, 0.12)",
                      }}
                    >
                      <span className="truncate pr-2 text-[12px] font-medium text-[#475569]">
                        {bridgeState === "image_selected_and_listening"
                          ? "“Place this right here on the slide.”"
                          : "Ask to refine or place..."}
                      </span>
                      <Waveform15 active={isVoiceActive} />
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AIPointerProvider>
  );
};

export default AppToAppBridge;