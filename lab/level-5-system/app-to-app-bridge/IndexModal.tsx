import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion as framerMotion,
  useDragControls,
} from "framer-motion";
import {
  ArrowClockwise,
  ArrowsInSimple,
  ArrowsOutSimple,
  Check,
  ClockCounterClockwise,
  Copy,
  Microphone,
  X,
} from "@phosphor-icons/react";
import { HAISurface, colors, radius } from "../../../tokens";
import { ReferenceChip } from "../../../components/shared/ReferenceChip";
import { ElevatedSelectionRing } from "./ElevatedSelectionRing";
import { BridgeState, GenerationHistoryEntry } from "./types";

const GENERATION_STEPS = [
  "Reading selection...",
  "Synthesizing geometry...",
  "Formatting notes...",
];

export interface IndexModalProps {
  state: BridgeState;
  prompt: string;
  title: string;
  description: string;
  surface: HAISurface;
  zIndex: number;
  maximized: boolean;
  amp: number;
  isListeningFollowUp: boolean;
  cardSelected: boolean;
  simplified: boolean;
  hasFormula: boolean;
  history: GenerationHistoryEntry[];
  onFocus: () => void;
  onClose: () => void;
  onToggleMaximize: () => void;
  onSelectCard: () => void;
  onRegenerate: () => void;
  onRestoreHistory: (entry: GenerationHistoryEntry) => void;
  onToggleSimplify: () => void;
  onToggleFormula: () => void;
  onToggleTheme: () => void;
  onToggleFollowUpMic: () => void;
  onSubmitFollowUp: (text: string) => void;
}

export const IndexModal: React.FC<IndexModalProps> = ({
  state,
  prompt,
  title,
  description,
  surface,
  zIndex,
  maximized,
  amp,
  isListeningFollowUp,
  cardSelected,
  simplified,
  hasFormula,
  history,
  onFocus,
  onClose,
  onToggleMaximize,
  onSelectCard,
  onRegenerate,
  onRestoreHistory,
  onToggleSimplify,
  onToggleFormula,
  onToggleTheme,
  onToggleFollowUpMic,
  onSubmitFollowUp,
}) => {
  const dragControls = useDragControls();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regenSpinCount, setRegenSpinCount] = useState(0);
  const [followUpText, setFollowUpText] = useState("");
  const [cardHovered, setCardHovered] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const copyTimerRef = useRef<number | null>(null);

  const isDark = surface === "dark";
  const surf = colors.surface[surface];

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Cycle generation step labels during generating state
  useEffect(() => {
    if (state !== "generating") {
      return;
    }
    const startTimer = window.setTimeout(() => setStepIndex(0), 0);
    const id = window.setInterval(() => {
      setStepIndex((i) => (i + 1) % GENERATION_STEPS.length);
    }, 440);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(id);
    };
  }, [state]);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const markdown = [
      `### ${title}`,
      "",
      `![${title}](/app-to-app-bridge/equinoctial-gnomon.png)`,
      "",
      description,
      hasFormula
        ? "\n$$\\sin(\\alpha) = \\frac{h}{\\sqrt{h^2 + s^2}}, \\quad \\text{jya}(\\theta) = R\\sin(\\theta)$$"
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    navigator.clipboard?.writeText(markdown).catch(() => {});
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
  };

  const handleRegenerateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRegenSpinCount((c) => c + 1);
    onRegenerate();
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpText.trim()) return;
    onSubmitFollowUp(followUpText.trim());
    setFollowUpText("");
  };

  const isGenerating = state === "generating";
  const showOutput = state !== "generating";

  return (
    <framerMotion.div
      layoutId="os-ai-morph-shell"
      drag={!maximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0.08}
      onPointerDown={onFocus}
      initial={{ opacity: 0.92 }}
      animate={{
        opacity: 1,
        width: maximized ? "min(760px, calc(100vw - 48px))" : "min(620px, 44vw)",
      }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        layout: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
        opacity: { duration: 0.24, ease: "easeOut" },
        width: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
      }}
      data-hai-surface={surface}
      className="flex max-h-[calc(100vh-84px)] min-w-[380px] flex-col overflow-hidden p-[4px]"
      style={{
        zIndex,
        borderRadius: "28px",
        backgroundColor: isDark
          ? "rgba(20, 22, 29, 0.88)"
          : "rgba(249, 250, 252, 0.88)",
        backdropFilter: "blur(28px) saturate(1.28)",
        WebkitBackdropFilter: "blur(28px) saturate(1.28)",
        border: isDark
          ? "1px solid rgba(255, 255, 255, 0.14)"
          : "1px solid rgba(255, 255, 255, 0.72)",
        color: surf.textPrimary,
        boxShadow:
          "0 0 0 1px rgba(0, 0, 0, 0.06), 0 24px 56px rgba(15, 23, 42, 0.18)",
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        {/* Consistent Fluent Mica Header Bar */}
        <div
          data-hai-cursor={maximized ? "default" : "grab"}
          onPointerDown={(e) => {
            if (!maximized) dragControls.start(e);
          }}
          className="flex shrink-0 items-center justify-between px-1 leading-[30px] select-none"
        >
          <span
            className="text-[22px] font-semibold tracking-tight"
            style={{ color: surf.textPrimary }}
          >
            Index
          </span>

          <div
            className="relative flex items-center gap-1"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              data-hai-cursor="control"
              title="History"
              aria-label="History"
              onClick={() => setHistoryOpen((o) => !o)}
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
              style={{
                color: historyOpen ? colors.blue.deep : surf.textPrimary,
                backgroundColor: historyOpen ? colors.blue.fill : "transparent",
              }}
            >
              <ClockCounterClockwise size={18} weight="regular" />
            </button>

            <button
              type="button"
              data-hai-cursor="control"
              title={maximized ? "Restore" : "Expand"}
              aria-label={maximized ? "Restore" : "Expand"}
              onClick={onToggleMaximize}
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
              style={{ color: surf.textPrimary }}
            >
              {maximized ? (
                <ArrowsInSimple size={17} weight="regular" />
              ) : (
                <ArrowsOutSimple size={17} weight="regular" />
              )}
            </button>

            <button
              type="button"
              data-hai-cursor="control"
              title="Close"
              aria-label="Close"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5"
              style={{ color: surf.textPrimary }}
            >
              <X size={17} weight="regular" />
            </button>

            {/* Functional History Popover */}
            <AnimatePresence>
              {historyOpen && (
                <framerMotion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute top-10 right-0 z-30 w-72 border p-2.5 shadow-xl"
                  style={{
                    borderRadius: radius.card,
                    backgroundColor: surf.surface1,
                    borderColor: surf.borderHairline,
                  }}
                >
                  <div
                    className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: surf.textMuted }}
                  >
                    History
                  </div>
                  <div className="space-y-1.5">
                    {history.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        data-hai-cursor="control"
                        onClick={() => {
                          onRestoreHistory(item);
                          setHistoryOpen(false);
                        }}
                        className="block w-full rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-black/5"
                        style={{
                          backgroundColor: surf.surface2,
                          border: `1px solid ${surf.borderHairline}`,
                        }}
                      >
                        <div className="truncate text-[12.5px] font-medium">
                          {item.title}
                        </div>
                        <div
                          className="mt-0.5 flex items-center justify-between text-[11px]"
                          style={{ color: surf.textMuted }}
                        >
                          <span className="truncate pr-2">{item.prompt}</span>
                          <span className="shrink-0">{item.timestamp}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </framerMotion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Scrollable AI-panel Inner Stack (native scrollbar hidden) */}
        <div className="hai-no-scrollbar flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-0.5">
          {/* Prompt Box */}
          <div
            className="shrink-0 px-4 py-2.5 text-[16.5px] leading-[24px]"
            style={{
              borderRadius: "14px",
              backgroundColor: isDark
                ? "rgba(255, 255, 255, 0.06)"
                : "rgba(232, 236, 242, 0.72)",
              color: surf.textPrimary,
            }}
          >
            {prompt}
          </div>

          {/* Input Reference Bar with Real Thumbnail + ReferenceChip */}
          <div className="flex shrink-0 items-center justify-center gap-2">
            <img
              src="/app-to-app-bridge/observational-instruments.png"
              alt="Observational Instruments"
              className="h-6 w-6 rounded border border-black/10 object-cover"
            />
            <ReferenceChip
              sourceType="image"
              label="Observational_Instruments.png"
              surface={surface}
            />
          </div>

          {/* Output Surface: Atmospheric Sky-Blue Shimmer Skeleton -> Gradient Blur-to-Sharp Reveal */}
          <ElevatedSelectionRing
            selected={cardSelected && showOutput}
            hovered={cardHovered && showOutput}
            borderRadius={14}
            onMouseEnter={() => {
              if (showOutput) setCardHovered(true);
            }}
            onMouseLeave={() => setCardHovered(false)}
            onClick={() => {
              if (showOutput) onSelectCard();
            }}
            dataCursor={showOutput ? "selectable" : "default"}
          >
            <div
              className="relative overflow-hidden p-4"
              style={{
                backgroundColor: isDark ? surf.surface2 : "#FFFFFF",
              }}
            >
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <framerMotion.div
                    key="skeleton"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="relative space-y-4"
                  >
                    {/* Atmospheric sky-blue/white diffusion backdrop */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-4 opacity-70"
                      style={{
                        background:
                          "radial-gradient(circle at 28% 25%, rgba(201, 224, 255, 0.55), transparent 60%), radial-gradient(circle at 75% 75%, rgba(127, 178, 255, 0.28), transparent 55%)",
                      }}
                    />

                    {/* Subtle cycling step label */}
                    <div className="relative flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: "#7FB2FF",
                          boxShadow: "0 0 8px rgba(127, 178, 255, 0.8)",
                        }}
                      />
                      <AnimatePresence mode="wait">
                        <framerMotion.span
                          key={GENERATION_STEPS[stepIndex]}
                          initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
                          transition={{ duration: 0.2 }}
                          className="text-[12.5px] font-medium"
                          style={{ color: colors.blue.deep }}
                        >
                          {GENERATION_STEPS[stepIndex]}
                        </framerMotion.span>
                      </AnimatePresence>
                    </div>

                    {/* Image Skeleton */}
                    <div
                      className="relative aspect-[1672/941] w-full overflow-hidden rounded-lg"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(127, 178, 255, 0.08)"
                          : "rgba(201, 224, 255, 0.34)",
                      }}
                    >
                      <AtmosphericShimmer isDark={isDark} />
                    </div>

                    {/* Title Skeleton */}
                    <div
                      className="relative h-4 w-3/4 overflow-hidden rounded"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(127, 178, 255, 0.12)"
                          : "rgba(201, 224, 255, 0.42)",
                      }}
                    >
                      <AtmosphericShimmer isDark={isDark} delay={0.12} />
                    </div>

                    {/* Paragraph Skeletons */}
                    <div className="space-y-2">
                      {[1, 0.94, 0.86, 0.6].map((w, i) => (
                        <div
                          key={i}
                          className="relative h-3.5 overflow-hidden rounded"
                          style={{
                            width: `${w * 100}%`,
                            backgroundColor: isDark
                              ? "rgba(127, 178, 255, 0.08)"
                              : "rgba(201, 224, 255, 0.30)",
                          }}
                        >
                          <AtmosphericShimmer isDark={isDark} delay={0.18 + i * 0.08} />
                        </div>
                      ))}
                    </div>
                  </framerMotion.div>
                ) : (
                  <framerMotion.div
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="relative space-y-3.5"
                  >
                    {/* Top-right Copy + Regenerate Controls */}
                    <div
                      className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-lg border px-1 py-0.5 backdrop-blur-md"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(20, 22, 29, 0.85)"
                          : "rgba(255, 255, 255, 0.92)",
                        borderColor: surf.borderHairline,
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        data-hai-cursor="control"
                        title={copied ? "Copied" : "Copy"}
                        aria-label="Copy"
                        onClick={handleCopy}
                        className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
                        style={{
                          color: copied ? colors.blue.deep : surf.textPrimary,
                        }}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {copied ? (
                            <framerMotion.span
                              key="check"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="inline-flex"
                            >
                              <Check size={14} weight="bold" />
                            </framerMotion.span>
                          ) : (
                            <framerMotion.span
                              key="copy"
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.8, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="inline-flex"
                            >
                              <Copy size={14} weight="regular" />
                            </framerMotion.span>
                          )}
                        </AnimatePresence>
                      </button>

                      <button
                        type="button"
                        data-hai-cursor="control"
                        title="Regenerate"
                        aria-label="Regenerate"
                        onClick={handleRegenerateClick}
                        className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
                        style={{ color: surf.textPrimary }}
                      >
                        <framerMotion.span
                          animate={{ rotate: regenSpinCount * 360 }}
                          transition={{ duration: 0.45, ease: "easeInOut" }}
                          className="inline-flex"
                        >
                          <ArrowClockwise size={14} weight="regular" />
                        </framerMotion.span>
                      </button>
                    </div>

                    {/* Equinoctial Gnomon Diagram Reveal */}
                    <framerMotion.div
                      initial={{ opacity: 0, scale: 0.985, filter: "blur(3px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                      className="aspect-[1672/941] w-full overflow-hidden rounded-lg"
                    >
                      <img
                        src="/app-to-app-bridge/equinoctial-gnomon.png"
                        alt={title}
                        className="h-full w-full object-cover select-none"
                        draggable={false}
                      />
                    </framerMotion.div>

                    {/* Fluid Gradient Blur-to-Sharp Text Morph (400ms) */}
                    <framerMotion.div
                      initial={{ opacity: 0, filter: "blur(4px)", y: 4 }}
                      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative space-y-2 overflow-hidden"
                    >
                      {/* One-shot soft sky-blue gradient sweep across text reveal */}
                      <framerMotion.div
                        aria-hidden="true"
                        initial={{ x: "-100%", opacity: 0.85 }}
                        animate={{ x: "120%", opacity: 0 }}
                        transition={{ duration: 0.65, ease: "easeOut" }}
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(90deg, transparent 0%, rgba(201, 224, 255, 0.55) 45%, transparent 100%)",
                        }}
                      />

                      <div
                        className="text-[15.5px] font-medium leading-[20px]"
                        style={{ color: surf.textPrimary }}
                      >
                        {title}
                      </div>
                      <p
                        className="text-[15px] leading-[22px]"
                        style={{ color: isDark ? surf.textMuted : "#212121" }}
                      >
                        {simplified
                          ? "Calibrated to Ujjain baseline (23° 10′ N). Polar-sloped central sandstone gnomon paired with coplanar equatorial white marble quadrant arcs."
                          : description}
                      </p>
                      {hasFormula && (
                        <div
                          className="rounded-md border px-3 py-2 font-mono text-[12.5px]"
                          style={{
                            backgroundColor: isDark
                              ? "rgba(127, 178, 255, 0.10)"
                              : "rgba(201, 224, 255, 0.36)",
                            borderColor: "#7FB2FF",
                            color: isDark ? "#C9E0FF" : "#2F5FC4",
                          }}
                        >
                          sin(α) = h / √(h² + s²) · jya(θ) = R·sin(θ) · Δt = 24s / pala
                        </div>
                      )}
                    </framerMotion.div>
                  </framerMotion.div>
                )}
              </AnimatePresence>
            </div>
          </ElevatedSelectionRing>
        </div>

        {/* Suggested Tool Pills */}
        {showOutput && (
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
            <ToolPill
              label="Simplify Diagram"
              active={simplified}
              surface={surface}
              onClick={onToggleSimplify}
            />
            <ToolPill
              label="Add Formula"
              active={hasFormula}
              surface={surface}
              onClick={onToggleFormula}
            />
            <ToolPill
              label={isDark ? "Light theme" : "Dark theme"}
              active={isDark}
              surface={surface}
              onClick={onToggleTheme}
            />
          </div>
        )}

        {/* Bottom Listening Prompt Bar */}
        <form
          onSubmit={handleFollowUpSubmit}
          className="flex shrink-0 items-center justify-between gap-3 px-5 py-2.5 transition-shadow"
          style={{
            borderRadius: "36px",
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.06)"
              : "rgba(235, 239, 245, 0.85)",
            boxShadow: isListeningFollowUp
              ? "0 0 0 2px #7FB2FF, 0 6px 20px rgba(127, 178, 255, 0.28)"
              : cardSelected && showOutput
              ? "0 0 0 1px rgba(127, 178, 255, 0.4)"
              : "0 0 0 1px rgba(0, 0, 0, 0.04)",
          }}
        >
          <input
            type="text"
            data-hai-cursor="input"
            value={followUpText}
            onChange={(e) => setFollowUpText(e.target.value)}
            placeholder={
              isListeningFollowUp
                ? "Listening — “Place this right here in my notes”"
                : cardSelected && showOutput
                ? "Say “Place this right here in my notes” or click notes..."
                : "Ask a follow-up or refine..."
            }
            className="min-w-0 flex-1 bg-transparent text-[15.5px] leading-[26px] outline-none placeholder:opacity-70"
            style={{ color: surf.textPrimary }}
          />

          <button
            type="button"
            data-hai-cursor="control"
            onClick={onToggleFollowUpMic}
            title={isListeningFollowUp ? "Stop listening" : "Speak follow-up"}
            aria-label="Speak follow-up"
            className="flex items-center gap-2 rounded-full px-1.5 py-1 transition-colors hover:bg-black/5"
          >
            {isListeningFollowUp && (
              <Microphone
                size={15}
                weight="fill"
                style={{ color: colors.blue.deep }}
              />
            )}
            <BottomWaveform active={isListeningFollowUp} amp={amp} />
          </button>
        </form>
      </div>
    </framerMotion.div>
  );
};

const AtmosphericShimmer: React.FC<{ isDark: boolean; delay?: number }> = ({
  isDark,
  delay = 0,
}) => (
  <framerMotion.div
    aria-hidden="true"
    className="absolute inset-0"
    initial={{ x: "-100%" }}
    animate={{ x: "100%" }}
    transition={{
      duration: 1.35,
      repeat: Infinity,
      ease: "easeInOut",
      delay,
    }}
    style={{
      background: isDark
        ? "linear-gradient(90deg, transparent 0%, rgba(127, 178, 255, 0.24) 45%, rgba(201, 224, 255, 0.16) 65%, transparent 100%)"
        : "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.85) 38%, rgba(201, 224, 255, 0.65) 62%, transparent 100%)",
    }}
  />
);

const ToolPill: React.FC<{
  label: string;
  active: boolean;
  surface: HAISurface;
  onClick: () => void;
}> = ({ label, active, surface, onClick }) => {
  const isDark = surface === "dark";
  return (
    <button
      type="button"
      data-hai-cursor="control"
      onClick={onClick}
      className="border px-3 py-1 text-[13.5px] font-semibold transition-colors"
      style={{
        borderRadius: "6px",
        backgroundColor: active
          ? colors.blue.fill
          : isDark
          ? colors.surface.dark.surface2
          : "#FFFFFF",
        borderColor: active
          ? colors.blue.stroke
          : isDark
          ? colors.surface.dark.borderHairline
          : "#E2E8F0",
        color: active
          ? colors.blue.deep
          : isDark
          ? colors.surface.dark.textPrimary
          : "#121212",
      }}
    >
      {label}
    </button>
  );
};

const BottomWaveform: React.FC<{ active: boolean; amp: number }> = ({
  active,
  amp,
}) => {
  const bars = active
    ? [
        Math.round(8 + amp * 12),
        Math.round(14 + amp * 14),
        Math.round(8 + amp * 10),
      ]
    : [11, 17, 11];

  return (
    <div className="flex items-center gap-[3px]">
      {bars.map((h, i) => (
        <framerMotion.span
          key={i}
          className="w-[5px] rounded-[24px]"
          animate={{ height: Math.max(6, Math.min(24, h)) }}
          transition={{ duration: 0.08, ease: "linear" }}
          style={{
            backgroundColor: active ? "#2F5FC4" : "#7FB2FF",
          }}
        />
      ))}
    </div>
  );
};
