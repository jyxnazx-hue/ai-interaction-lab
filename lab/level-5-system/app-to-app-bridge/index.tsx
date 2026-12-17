import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion as framerMotion,
  useDragControls,
} from "framer-motion";
import { Microphone, Minus, Square, X } from "@phosphor-icons/react";
import { HAISurface, HAIState, colors, layers, motion } from "../../../tokens";
import { useVoice } from "../../../hooks/useVoice";
import { LiveCaption } from "../../../components/shared/LiveCaption";
import { SelectionRect, ShapeSelection } from "../../../components/shared/ShapeSelection";
import { DesktopPointer } from "./DesktopPointer";
import { ElevatedSelectionRing } from "./ElevatedSelectionRing";
import { PhotosFluentIcon } from "./FluentIcons";
import { IndexModal } from "./IndexModal";
import { ObsidianWindow } from "./ObsidianWindow";
import { WindowsTaskbar } from "./WindowsTaskbar";
import {
  BridgeState,
  GenerationHistoryEntry,
  WindowId,
  WindowMeta,
} from "./types";

const DEFAULT_PROMPT = "Synthesize equinoctial observatory reconstruction";
const DEFAULT_TITLE =
  "Empirical Reconstruction — Equinoctial Gnomon Complex (Specimen Y-01)";
const DEFAULT_DESCRIPTION =
  "Reconstructed equinoctial sun observatory calibrated to the Ujjain zero-meridian baseline (23° 10′ N). The central sandstone gnomon ramp slopes to mirror the celestial polar axis, while the flanking white marble quadrant wings align coplanar with the celestial equator to track diurnal solar shadow velocity without optical magnification.";

const SPOKEN_STEP_HINTS = [
  "Listening — try “Synthesize equinoctial observatory reconstruction”",
  "Listening — describe geometry or calibration target...",
];

const INITIAL_HISTORY: GenerationHistoryEntry[] = [
  {
    id: "hist-1",
    prompt: DEFAULT_PROMPT,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    timestamp: "Just now",
    hasFormula: false,
    simplified: false,
  },
  {
    id: "hist-0",
    prompt: "Compare portable Dhanur Yantra sight-ring tolerances",
    title: "Planispheric Sighting Dial Calibration (Specimen P-01)",
    description:
      "Comparative angular resolution analysis between portable brass sighting rings and fixed masonry equatorial arcs calibrated with a suspended plumb-bob.",
    timestamp: "14m ago",
    hasFormula: true,
    simplified: true,
  },
];

export function AppToAppBridge() {
  const [state, setState] = useState<BridgeState>("idle");
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [outputTitle, setOutputTitle] = useState(DEFAULT_TITLE);
  const [outputDesc, setOutputDesc] = useState(DEFAULT_DESCRIPTION);
  const [modalSurface, setModalSurface] = useState<HAISurface>("light");
  const [simplified, setSimplified] = useState(false);
  const [hasFormula, setHasFormula] = useState(false);
  const [history, setHistory] = useState<GenerationHistoryEntry[]>(INITIAL_HISTORY);
  const [cardSelected, setCardSelected] = useState(false);

  // Draggable Desktop Window Management (focus, minimize, maximize, open)
  const [focusedWindow, setFocusedWindow] = useState<WindowId>("photos");
  const zCounterRef = useRef(20);
  const [windows, setWindows] = useState<Record<WindowId, WindowMeta>>({
    photos: { open: true, minimized: false, maximized: false, zIndex: 12 },
    obsidian: { open: true, minimized: false, maximized: false, zIndex: 11 },
    index: { open: false, minimized: false, maximized: false, zIndex: 20 },
  });

  // Selection state on Photos image
  const [imageHovered, setImageHovered] = useState(false);
  const [imageRect, setImageRect] = useState<SelectionRect | null>(null);

  // Voice & fallback typing state
  const [simAmp, setSimAmp] = useState(0);
  const [typedPrompt, setTypedPrompt] = useState("");
  const [hintIndex, setHintIndex] = useState(0);
  const [isListeningFollowUp, setIsListeningFollowUp] = useState(false);

  const photosDragControls = useDragControls();
  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const imageTargetRef = useRef<HTMLDivElement | null>(null);
  const genTimerRef = useRef<number | null>(null);
  const placeTimerRef = useRef<number | null>(null);

  const bringToFront = useCallback((id: WindowId) => {
    setFocusedWindow(id);
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], zIndex: nextZ },
    }));
  }, []);

  const openAndFocusWindow = useCallback((id: WindowId) => {
    setFocusedWindow(id);
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: true, minimized: false, zIndex: nextZ },
    }));
  }, []);

  const minimizeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: true },
    }));
  }, []);

  const toggleMaximizeWindow = useCallback(
    (id: WindowId) => {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], maximized: !prev[id].maximized },
      }));
      bringToFront(id);
    },
    [bringToFront]
  );

  const closeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: false, minimized: false, maximized: false },
    }));
    if (id === "index") {
      setCardSelected(false);
    }
  }, []);

  const handleTaskbarClick = useCallback(
    (id: WindowId) => {
      const meta = windows[id];
      if (!meta.open) {
        if (id === "index" && (state === "idle" || state === "selecting" || state === "listening")) {
          setState("generated");
        }
        openAndFocusWindow(id);
        return;
      }
      if (meta.minimized) {
        openAndFocusWindow(id);
        return;
      }
      if (focusedWindow === id) {
        minimizeWindow(id);
      } else {
        bringToFront(id);
      }
    },
    [bringToFront, focusedWindow, minimizeWindow, openAndFocusWindow, state, windows]
  );

  const clearTimers = useCallback(() => {
    if (genTimerRef.current) {
      window.clearTimeout(genTimerRef.current);
      genTimerRef.current = null;
    }
    if (placeTimerRef.current) {
      window.clearTimeout(placeTimerRef.current);
      placeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const beginGeneration = useCallback(
    (nextPrompt?: string) => {
      clearTimers();
      const resolved = nextPrompt?.trim() || DEFAULT_PROMPT;
      setPrompt(resolved);
      setOutputTitle(DEFAULT_TITLE);
      setOutputDesc(DEFAULT_DESCRIPTION);
      setCardSelected(false);
      setState("generating");
      openAndFocusWindow("index");

      genTimerRef.current = window.setTimeout(() => {
        setState("generated");
      }, 1350);
    },
    [clearTimers, openAndFocusWindow]
  );

  const triggerPlacement = useCallback(() => {
    clearTimers();
    setState("placing");
    openAndFocusWindow("obsidian");

    placeTimerRef.current = window.setTimeout(() => {
      setState("placed");
    }, 850);
  }, [clearTimers, openAndFocusWindow]);

  // Live voice hook (hooks/useVoice.ts)
  const voice = useVoice({
    onFinalSilence: (spokenText) => {
      const clean = spokenText.trim();
      if (!clean) return;
      if (isListeningFollowUp) {
        const lower = clean.toLowerCase();
        setIsListeningFollowUp(false);
        voice.stop();
        if (
          lower.includes("place") ||
          lower.includes("insert") ||
          lower.includes("add") ||
          lower.includes("obsidian") ||
          lower.includes("note") ||
          lower.includes("here")
        ) {
          triggerPlacement();
        } else {
          beginGeneration(clean);
        }
        return;
      }
      voice.stop();
      beginGeneration(clean);
    },
  });

  // Measure target armillary sphere rect for ShapeSelection
  const updateImageRect = useCallback(() => {
    const container = imageContainerRef.current;
    const target = imageTargetRef.current;
    if (!container || !target) return;
    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    setImageRect({
      x: tRect.left - cRect.left,
      y: tRect.top - cRect.top,
      width: tRect.width,
      height: tRect.height,
      rx: 10,
    });
  }, []);

  useEffect(() => {
    updateImageRect();
    window.addEventListener("resize", updateImageRect);
    return () => window.removeEventListener("resize", updateImageRect);
  }, [updateImageRect, state, windows.photos.maximized, windows.photos.open]);

  // 60fps organic waveform animation when listening in simulated / mic-fallback mode
  useEffect(() => {
    if (state !== "listening" && !isListeningFollowUp) return;
    let raf = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const t = (now - startTime) / 1000;
      const organic =
        0.38 +
        0.24 * Math.sin(t * 7.4) +
        0.18 * Math.sin(t * 13.1 + 1.2) +
        0.11 * Math.cos(t * 18.6);
      setSimAmp(Math.max(0.1, Math.min(0.95, organic)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state, isListeningFollowUp]);

  // Subtle spoken step hint cycling during listening
  useEffect(() => {
    if (state !== "listening") return;
    const id = window.setInterval(() => {
      setHintIndex((i) => (i + 1) % SPOKEN_STEP_HINTS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [state]);

  const effectiveAmp =
    voice.listening && !voice.simulated
      ? voice.amp
      : state === "listening" || isListeningFollowUp
      ? simAmp
      : 0;

  const startListening = useCallback(() => {
    setState("listening");
    setTypedPrompt("");
    voice.start();
  }, [voice]);

  const handleRegenerate = useCallback(() => {
    setHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        prompt,
        title: outputTitle,
        description: outputDesc,
        timestamp: "Just now",
        hasFormula,
        simplified,
      },
      ...prev.slice(0, 4),
    ]);
    beginGeneration(prompt);
  }, [beginGeneration, hasFormula, outputDesc, outputTitle, prompt, simplified]);

  const handleRestoreHistory = useCallback((entry: GenerationHistoryEntry) => {
    setPrompt(entry.prompt);
    setOutputTitle(entry.title);
    setOutputDesc(entry.description);
    setHasFormula(entry.hasFormula);
    setSimplified(entry.simplified);
    setState("generated");
  }, []);

  const handleFollowUpSubmit = useCallback(
    (text: string) => {
      const lower = text.toLowerCase();
      if (
        (state === "generated" || state === "output-selected") &&
        (lower.includes("place") ||
          lower.includes("insert") ||
          lower.includes("obsidian") ||
          lower.includes("note") ||
          lower.includes("here"))
      ) {
        triggerPlacement();
        return;
      }
      beginGeneration(text);
    },
    [beginGeneration, state, triggerPlacement]
  );

  const isImageSelected = state === "selecting" || state === "listening";
  const shapeState: HAIState = useMemo(() => {
    if (state === "listening") return "listening";
    if (state === "selecting") return "selecting";
    if (imageHovered && state === "idle") return "selecting";
    return "idle";
  }, [imageHovered, state]);

  const showIndexModal = windows.index.open && !windows.index.minimized;
  const showPhotosWindow = windows.photos.open && !windows.photos.minimized;
  const showObsidianWindow = windows.obsidian.open && !windows.obsidian.minimized;

  return (
    <div
      data-hai-surface="light"
      className="hai-os-desktop relative flex h-screen w-screen flex-col overflow-hidden bg-[#DDE7F3]"
      style={{ fontFamily: '"Roboto Flex", -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      {/* Realistic Spring-Lagged Custom OS Pointer */}
      <DesktopPointer
        activeSelectionFlow={
          isImageSelected || state === "output-selected" || isListeningFollowUp
        }
      />

      <LayoutGroup>
        {/* Desktop Workspace */}
        <main className="relative flex-1 overflow-hidden">
          {/* Desktop Wallpaper */}
          <img
            src="/app-to-app-bridge/desktop-bg.png"
            alt="Desktop backdrop"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          />

          {/* Subtle Outer Canvas Dimming during selection/listening so lifted object pops */}
          <framerMotion.div
            aria-hidden="true"
            animate={{ opacity: isImageSelected ? 0.32 : 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 bg-[#0B162C]"
            style={{ zIndex: layers.content }}
          />

          {/* LEFT WINDOW: Observational_Instruments.png (Consistent Windows 11 Frosted Mica Chrome) */}
          <AnimatePresence>
            {showPhotosWindow && (
              <framerMotion.section
                aria-label="Observational_Instruments.png"
                drag={!windows.photos.maximized}
                dragControls={photosDragControls}
                dragListener={false}
                dragMomentum={false}
                dragElastic={0.08}
                onPointerDown={() => bringToFront("photos")}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  width: windows.photos.maximized
                    ? "calc(100vw - 32px)"
                    : "min(606px, 42.1vw)",
                  height: windows.photos.maximized ? "calc(100vh - 80px)" : "488px",
                }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={motion.snap}
                className="absolute top-[16px] left-[30px] flex min-w-[340px] flex-col overflow-hidden"
                style={{
                  zIndex: isImageSelected
                    ? Math.max(windows.photos.zIndex, 16)
                    : windows.photos.zIndex,
                  borderRadius: "14px",
                  backgroundColor: "rgba(249, 250, 252, 0.88)",
                  backdropFilter: "blur(28px) saturate(1.25)",
                  WebkitBackdropFilter: "blur(28px) saturate(1.25)",
                  border: "1px solid rgba(255, 255, 255, 0.72)",
                  boxShadow:
                    "0 0 0 1px rgba(0, 0, 0, 0.06), 0 18px 46px rgba(15, 23, 42, 0.16)",
                }}
              >
                {/* Consistent Frosted Mica Title Bar */}
                <div
                  data-hai-cursor={windows.photos.maximized ? "default" : "grab"}
                  onPointerDown={(e) => {
                    if (!windows.photos.maximized) photosDragControls.start(e);
                  }}
                  className="flex h-[38px] shrink-0 items-center justify-between border-b px-3.5 select-none"
                  style={{
                    backgroundColor: "rgba(244, 246, 250, 0.85)",
                    borderColor: "rgba(0, 0, 0, 0.06)",
                    color: "#212121",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <PhotosFluentIcon size={15} />
                    <span className="text-[13px] font-medium">
                      Observational_Instruments.png
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-1 text-[#212121]"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      data-hai-cursor="control"
                      aria-label="Minimize Observational_Instruments.png"
                      onClick={() => minimizeWindow("photos")}
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/5"
                    >
                      <Minus size={12} />
                    </button>
                    <button
                      type="button"
                      data-hai-cursor="control"
                      aria-label="Maximize Observational_Instruments.png"
                      onClick={() => toggleMaximizeWindow("photos")}
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/5"
                    >
                      <Square size={10} />
                    </button>
                    <button
                      type="button"
                      data-hai-cursor="control"
                      aria-label="Close Observational_Instruments.png"
                      onClick={() => closeWindow("photos")}
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/5"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>

                {/* Centered Astrolabe Image Region with Elevated Rotating Sky-Blue Selection */}
                <div
                  ref={imageContainerRef}
                  className="relative flex flex-1 items-center justify-center px-6 py-4"
                  style={{
                    backgroundColor: isImageSelected
                      ? "rgba(232, 238, 247, 0.55)"
                      : "rgba(244, 246, 250, 0.45)",
                  }}
                >
                  <div
                    ref={imageTargetRef}
                    className="relative aspect-square w-full max-w-[392px]"
                  >
                    <ElevatedSelectionRing
                      selected={isImageSelected}
                      hovered={imageHovered && state === "idle"}
                      borderRadius={12}
                      onMouseEnter={() => setImageHovered(true)}
                      onMouseLeave={() => setImageHovered(false)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (state === "idle") {
                          setState("selecting");
                        } else if (state === "selecting") {
                          startListening();
                        }
                      }}
                    >
                      <div className="aspect-square w-full bg-white">
                        <img
                          src="/app-to-app-bridge/observational-instruments.png"
                          alt="Observational_Instruments.png"
                          className="h-full w-full object-cover select-none"
                          draggable={false}
                        />
                      </div>
                    </ElevatedSelectionRing>
                  </div>

                  {/* Organic Freehand Lasso Accent */}
                  {imageRect && (
                    <ShapeSelection
                      state={shapeState}
                      surface="light"
                      rects={[imageRect]}
                      amp={effectiveAmp}
                      hoverPreview={imageHovered && state === "idle"}
                      accentColor="#7FB2FF"
                    />
                  )}
                </div>
              </framerMotion.section>
            )}
          </AnimatePresence>

          {/* CONTINUOUS GEOMETRY MORPH: Voice Pill -> Listening Pill -> OS Index Modal */}
          <AnimatePresence mode="popLayout">
            {state === "selecting" && (
              <framerMotion.div
                key="selecting-voice-pill"
                layoutId="os-ai-morph-shell"
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  layout: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                  duration: 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute bottom-[78px] left-[79px] z-20 flex h-[50px] w-[min(410px,calc(100vw-60px))] items-center justify-between px-5"
                style={{
                  borderRadius: "36px",
                  backgroundColor: "rgba(249, 250, 252, 0.90)",
                  backdropFilter: "blur(24px) saturate(1.25)",
                  WebkitBackdropFilter: "blur(24px) saturate(1.25)",
                  border: "1px solid rgba(255, 255, 255, 0.72)",
                  boxShadow:
                    "0 0 0 1.5px rgba(127, 178, 255, 0.55), 0 14px 36px rgba(47, 95, 196, 0.18)",
                }}
              >
                <button
                  type="button"
                  data-hai-cursor="control"
                  onClick={startListening}
                  className="flex flex-1 items-center gap-3 text-left text-[15.5px] text-[#212121] outline-none"
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: colors.blue.fill,
                      color: colors.blue.deep,
                    }}
                  >
                    <Microphone size={15} weight="fill" />
                  </span>
                  <span className="opacity-75">Speak or type prompt...</span>
                </button>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((g) => (
                    <div key={g} className="flex items-center gap-[3px]">
                      <span className="h-[10px] w-[4.5px] rounded-full bg-[#A5C8F7]" />
                      <span className="h-[16px] w-[4.5px] rounded-full bg-[#7FB2FF]" />
                      <span className="h-[10px] w-[4.5px] rounded-full bg-[#A5C8F7]" />
                    </div>
                  ))}
                </div>
              </framerMotion.div>
            )}

            {state === "listening" && (
              <framerMotion.div
                key="listening-voice-pill"
                layoutId="os-ai-morph-shell"
                transition={{
                  layout: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                }}
                className="absolute bottom-[78px] left-[79px] z-20 flex w-[min(440px,calc(100vw-60px))] flex-col gap-2"
                style={{
                  borderRadius: "28px",
                  backgroundColor: "rgba(249, 250, 252, 0.92)",
                  backdropFilter: "blur(28px) saturate(1.3)",
                  WebkitBackdropFilter: "blur(28px) saturate(1.3)",
                  border: "1px solid rgba(255, 255, 255, 0.72)",
                  boxShadow:
                    "0 0 0 1.5px rgba(127, 178, 255, 0.65), 0 16px 40px rgba(47, 95, 196, 0.22)",
                }}
              >
                <div className="px-4 pt-3">
                  {voice.interim || voice.final ? (
                    <LiveCaption
                      listening={voice.listening}
                      interim={voice.interim}
                      final={voice.final}
                      surface="light"
                    />
                  ) : (
                    <AnimatePresence mode="wait">
                      <framerMotion.div
                        key={SPOKEN_STEP_HINTS[hintIndex]}
                        initial={{ opacity: 0, filter: "blur(2px)" }}
                        animate={{ opacity: 0.72, filter: "blur(0px)" }}
                        exit={{ opacity: 0, filter: "blur(2px)" }}
                        transition={{ duration: 0.22 }}
                        className="px-1 text-[12.5px] font-medium"
                        style={{ color: colors.blue.deep }}
                      >
                        {SPOKEN_STEP_HINTS[hintIndex]}
                      </framerMotion.div>
                    </AnimatePresence>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const chosen = (
                      typedPrompt ||
                      voice.final ||
                      voice.interim ||
                      DEFAULT_PROMPT
                    ).trim();
                    voice.stop();
                    beginGeneration(chosen);
                  }}
                  className="flex h-[48px] w-full items-center justify-between gap-3 px-4 pb-2"
                >
                  <button
                    type="button"
                    data-hai-cursor="control"
                    aria-label="Submit spoken prompt"
                    onClick={() => {
                      const chosen = (
                        typedPrompt ||
                        voice.final ||
                        voice.interim ||
                        DEFAULT_PROMPT
                      ).trim();
                      voice.stop();
                      beginGeneration(chosen);
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: colors.blue.fill,
                      color: colors.blue.deep,
                    }}
                  >
                    <Microphone size={14} weight="fill" />
                  </button>

                  {/* 60fps sky-blue audio waveform bars */}
                  <LiveWaveformCluster amp={effectiveAmp} />

                  <input
                    type="text"
                    data-hai-cursor="input"
                    value={typedPrompt}
                    onChange={(e) => setTypedPrompt(e.target.value)}
                    placeholder="Speak or press Enter"
                    className="w-36 bg-transparent text-[13px] text-[#212121] outline-none placeholder:text-[#212121]/55"
                  />
                </form>
              </framerMotion.div>
            )}
          </AnimatePresence>

          {/* RIGHT WINDOW: Obsidian Scientific Enquiry */}
          <div
            className="pointer-events-none absolute top-[16px]"
            style={{
              right: windows.obsidian.maximized ? "16px" : "22px",
              zIndex: windows.obsidian.zIndex,
            }}
          >
            <div className="pointer-events-auto">
              <AnimatePresence>
                {showObsidianWindow && (
                  <ObsidianWindow
                    state={state}
                    zIndex={windows.obsidian.zIndex}
                    maximized={windows.obsidian.maximized}
                    dimmed={isImageSelected}
                    hasFormula={hasFormula}
                    simplified={simplified}
                    cardSelected={cardSelected}
                    onFocus={() => bringToFront("obsidian")}
                    onMinimize={() => minimizeWindow("obsidian")}
                    onToggleMaximize={() => toggleMaximizeWindow("obsidian")}
                    onClose={() => closeWindow("obsidian")}
                    onPointAndPlace={triggerPlacement}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* FLOATING MODAL: Index (OS-AI, morphed continuously from the listening pill) */}
          <div
            className="pointer-events-none absolute"
            style={{
              left: windows.index.maximized ? "16px" : "23px",
              top: windows.index.maximized
                ? "16px"
                : state === "generating"
                ? "84px"
                : "20px",
              zIndex: windows.index.zIndex,
              transition: "top 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div className="pointer-events-auto">
              <AnimatePresence>
                {showIndexModal && (
                  <IndexModal
                    state={state}
                    prompt={prompt}
                    title={outputTitle}
                    description={outputDesc}
                    surface={modalSurface}
                    zIndex={windows.index.zIndex}
                    maximized={windows.index.maximized}
                    amp={effectiveAmp}
                    isListeningFollowUp={isListeningFollowUp}
                    cardSelected={cardSelected}
                    simplified={simplified}
                    hasFormula={hasFormula}
                    history={history}
                    onFocus={() => bringToFront("index")}
                    onClose={() => closeWindow("index")}
                    onToggleMaximize={() => toggleMaximizeWindow("index")}
                    onSelectCard={() => {
                      setCardSelected((prev) => {
                        const next = !prev;
                        if (next && state === "generated") {
                          setState("output-selected");
                        } else if (!next && state === "output-selected") {
                          setState("generated");
                        }
                        return next;
                      });
                    }}
                    onRegenerate={handleRegenerate}
                    onRestoreHistory={handleRestoreHistory}
                    onToggleSimplify={() => setSimplified((s) => !s)}
                    onToggleFormula={() => setHasFormula((f) => !f)}
                    onToggleTheme={() =>
                      setModalSurface((s) => (s === "light" ? "dark" : "light"))
                    }
                    onToggleFollowUpMic={() => {
                      if (isListeningFollowUp) {
                        setIsListeningFollowUp(false);
                        voice.stop();
                      } else {
                        setIsListeningFollowUp(true);
                        voice.start();
                      }
                    }}
                    onSubmitFollowUp={handleFollowUpSubmit}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </LayoutGroup>

      {/* Authentic Windows 11 Fluent Acrylic Taskbar */}
      <WindowsTaskbar
        windows={windows}
        focusedWindow={focusedWindow}
        isListening={state === "listening" || isListeningFollowUp}
        onTaskbarClick={handleTaskbarClick}
        onCloseFromPreview={closeWindow}
      />
    </div>
  );
}

const LiveWaveformCluster: React.FC<{ amp: number }> = ({ amp }) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      setPhase(now * 0.009);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 5 groups x 3 sky-blue bars synced at 60fps to voice amplitude
  return (
    <div className="flex items-center gap-2" aria-label="Live audio waveform">
      {[0, 1, 2, 3, 4].map((group) => (
        <div key={group} className="flex items-center gap-[3px]">
          {[0, 1, 2].map((bar) => {
            const idx = group * 3 + bar;
            const wave = 0.5 + 0.5 * Math.sin(phase + idx * 0.72);
            const base = bar === 1 ? 14 : 9;
            const h = Math.round(base * 0.55 + (amp * 14 + 4) * wave);
            return (
              <span
                key={bar}
                className="w-[4.5px] rounded-[24px]"
                style={{
                  height: `${Math.max(6, Math.min(24, h))}px`,
                  backgroundColor: bar === 1 ? "#2F5FC4" : "#7FB2FF",
                  transition: "height 16ms linear",
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default AppToAppBridge;
