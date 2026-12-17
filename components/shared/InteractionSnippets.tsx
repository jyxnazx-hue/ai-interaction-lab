import React, { useEffect, useId, useRef, useState } from "react";
import { motion as fm, AnimatePresence } from "framer-motion";
import {
  ArrowClockwise,
  CheckCircle,
  FileText,
  Microphone,
  Sparkle,
  Warning,
  X,
} from "@phosphor-icons/react";
import {
  HAIState,
  HAISurface,
  colors,
  haiGradient,
  motion,
  radius,
} from "../../tokens";

export interface SnippetProps {
  surface: HAISurface;
  /** Incrementing this key from the grid header replays animated snippets */
  replayKey?: number;
}

/** Utility: polar-sampled smooth closed path (circle -> squircle -> 4-point star) */
function morphStarPath(morphT: number, cx = 44, cy = 44, r = 28): string {
  const n = 48;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const starMod = Math.pow(Math.abs(Math.cos(2 * a)), 1.6);
    const squircle = r * (0.94 + 0.08 * Math.cos(4 * a));
    const star = r * (0.46 + 0.62 * starMod);
    const rad =
      morphT < 0.5
        ? r + (squircle - r) * (morphT * 2)
        : squircle + (star - squircle) * ((morphT - 0.5) * 2);
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `${pts.join(" ")} Z`;
}

/* ------------------------------------------------------------------ */
/* 01. Fluid Selection (organic wobble outline, hover + toggle)       */
/* ------------------------------------------------------------------ */
export const FluidSelectionSnippet: React.FC<SnippetProps> = ({
  surface,
  replayKey = 0,
}) => {
  const filterId = useId().replace(/:/g, "");
  const [selected, setSelected] = useState(true);
  const [hovered, setHovered] = useState(false);
  const surf = colors.surface[surface];

  useEffect(() => {
    if (replayKey > 0) {
      setSelected(false);
      const t = window.setTimeout(() => setSelected(true), 120);
      return () => window.clearTimeout(t);
    }
  }, [replayKey]);

  const showOutline = selected || hovered;

  return (
    <button
      type="button"
      data-hai-state={selected ? "selecting" : "idle"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setSelected((s) => !s)}
      className="relative flex h-full w-full cursor-pointer items-center justify-center focus:outline-none"
    >
      <div
        className="relative px-4 py-3 text-left"
        style={{
          borderRadius: radius.card,
          backgroundColor: surf.surface2,
          border: `1px solid ${surf.borderHairline}`,
          width: "184px",
        }}
      >
        <div
          className="mb-1.5 h-2 w-24 rounded-full"
          style={{ backgroundColor: surf.textMuted, opacity: 0.35 }}
        />
        <div
          className="mb-1.5 h-2 w-36 rounded-full"
          style={{ backgroundColor: surf.textMuted, opacity: 0.22 }}
        />
        <div
          className="h-2 w-20 rounded-full"
          style={{ backgroundColor: surf.textMuted, opacity: 0.16 }}
        />

        {showOutline && (
          <svg
            className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] overflow-visible"
            viewBox="0 0 200 76"
            preserveAspectRatio="none"
          >
            <defs>
              <filter id={`wobble-${filterId}`} x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.015"
                  numOctaves="2"
                  seed="2"
                >
                  <animate
                    attributeName="seed"
                    from="1"
                    to="9"
                    dur="6s"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" scale="2.6" />
              </filter>
            </defs>
            <fm.rect
              x="4"
              y="4"
              width="192"
              height="68"
              rx="16"
              fill={selected ? surf.selectionFill : "none"}
              stroke={haiGradient(0.25, "stroke", surface)}
              strokeWidth={1.6}
              strokeOpacity={selected ? 1 : 0.45}
              filter={`url(#wobble-${filterId})`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            />
          </svg>
        )}
      </div>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* 02. AI Pointer Cursor (idle dot / hold ring / velocity comet tail) */
/* ------------------------------------------------------------------ */
export const AICursorSnippet: React.FC<SnippetProps> = ({ surface }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const lastRef = useRef({ x: 96, y: 64 });
  const [pos, setPos] = useState({ x: 96, y: 64 });
  const [holding, setHolding] = useState(false);
  const [holdP, setHoldP] = useState(0);
  const [tail, setTail] = useState({ angle: 0, len: 0 });
  const surf = colors.surface[surface];

  useEffect(() => {
    if (!holding) {
      setHoldP(0);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 650);
      setHoldP(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [holding]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const x = Math.max(12, Math.min(box.width - 12, e.clientX - box.left));
    const y = Math.max(12, Math.min(box.height - 12, e.clientY - box.top));
    const dx = x - lastRef.current.x;
    const dy = y - lastRef.current.y;
    const speed = Math.hypot(dx, dy);
    if (speed > 0.8) {
      setTail({
        angle: Math.atan2(dy, dx) * (180 / Math.PI),
        len: Math.min(26, Math.max(8, speed * 1.6)),
      });
      lastRef.current = { x, y };
    }
    setPos({ x, y });
  };

  const circ = 2 * Math.PI * 11;

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerDown={() => setHolding(true)}
      onPointerUp={() => setHolding(false)}
      onPointerLeave={() => {
        setHolding(false);
        setTail((t) => ({ ...t, len: 0 }));
      }}
      className="relative flex h-full w-full cursor-none items-end justify-center overflow-hidden pb-2 touch-none"
      style={{
        borderRadius: radius.card,
        backgroundColor: surf.surface2,
        border: `1px solid ${surf.borderHairline}`,
      }}
    >
      <span
        className="pointer-events-none text-[11px]"
        style={{ color: surf.textMuted }}
      >
        Move to trail · Hold for ring
      </span>

      <div
        className="pointer-events-none absolute left-0 top-0"
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
      >
        {tail.len > 4 && !holding && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: `rotate(${tail.angle}deg)`,
              transformOrigin: "0 0",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: `-${tail.len}px`,
                top: "-3px",
                width: `${tail.len}px`,
                height: "6px",
                borderRadius: radius.pill,
                background: `linear-gradient(90deg, transparent 0%, ${colors.orange.stroke} 100%)`,
              }}
            />
          </div>
        )}

        {holding && (
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            className="absolute -left-[14px] -top-[14px] -rotate-90"
          >
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke={colors.blue.fill}
              strokeWidth="2"
              opacity={0.45}
            />
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke={haiGradient(holdP, "stroke", surface)}
              strokeWidth="2.2"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - holdP)}
              strokeLinecap="round"
            />
          </svg>
        )}

        <div
          className="absolute -left-[5px] -top-[5px]"
          style={{
            width: "10px",
            height: "10px",
            borderRadius: radius.pill,
            backgroundColor: holding ? colors.orange.stroke : colors.blue.fill,
            border: `1.5px solid ${holding ? colors.orange.deep : colors.blue.stroke}`,
          }}
        />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 03. Audio Listen Waveform (real mic AnalyserNode + radial arcs)    */
/* ------------------------------------------------------------------ */
export const AudioWaveformSnippet: React.FC<SnippetProps> = ({ surface }) => {
  const [active, setActive] = useState(false);
  const [amp, setAmp] = useState(0);
  const [sim, setSim] = useState(false);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const smoothRef = useRef(0);
  const surf = colors.surface[surface];

  const stopMic = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    ctxRef.current?.close().catch(() => {});
    rafRef.current = null;
    streamRef.current = null;
    ctxRef.current = null;
    smoothRef.current = 0;
    setAmp(0);
    setActive(false);
  };

  const toggle = async () => {
    if (active) {
      stopMic();
      return;
    }
    setActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setSim(false);
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      let prev = performance.now();

      const loop = (now: number) => {
        const dt = Math.max(1, now - prev);
        prev = now;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.min(1, Math.sqrt(sum / buf.length) * 3.5);
        const tau = rms > smoothRef.current ? 60 : 220;
        smoothRef.current += (rms - smoothRef.current) * (1 - Math.exp(-dt / tau));
        setAmp(smoothRef.current);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      // Mic blocked: mark clearly as simulated interactive fallback
      setSim(true);
      setAmp(0.42);
    }
  };

  useEffect(() => stopMic, []);

  return (
    <div
      data-hai-state={active ? "listening" : "idle"}
      data-hai-sim={active && sim ? "true" : undefined}
      onPointerMove={(e) => {
        if (active && sim) {
          const box = e.currentTarget.getBoundingClientRect();
          setAmp(Math.max(0.08, Math.min(1, (e.clientX - box.left) / box.width)));
        }
      }}
      className="relative flex h-full w-full flex-col items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={toggle}
        className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full focus:outline-none"
      >
        {/* Gemini-inspired concentric radial arcs */}
        {[0, 1, 2].map((ring) => (
          <fm.span
            key={ring}
            className="pointer-events-none absolute inset-0 rounded-full"
            animate={
              active
                ? {
                    scale: 1 + (ring + 1) * (0.14 + amp * 0.28),
                    opacity: Math.max(0.08, 0.52 - ring * 0.14),
                  }
                : { scale: 1, opacity: 0 }
            }
            transition={{ duration: 0.12, ease: "easeOut" }}
            style={{
              border: `1.5px solid ${haiGradient(0.45 + ring * 0.08, "stroke", surface)}`,
              backgroundColor: ring === 0 ? surf.selectionFill : "transparent",
            }}
          />
        ))}
        <span
          className="relative flex h-11 w-11 items-center justify-center rounded-full transition-colors"
          style={{
            backgroundColor: active ? colors.blue.fill : surf.surface2,
            border: `1.5px solid ${active ? haiGradient(0.5, "stroke", surface) : surf.borderHairline}`,
            color: active ? colors.blue.deep : surf.textPrimary,
          }}
        >
          <Microphone size={18} weight={active ? "fill" : "regular"} />
        </span>
      </button>

      <span className="text-[11px]" style={{ color: surf.textMuted }}>
        {active
          ? sim
            ? "Simulated (move horizontally)"
            : "Live mic active"
          : "Click to listen"}
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 04. Generating Form (Gemini morphing circle -> squircle -> star)   */
/* ------------------------------------------------------------------ */
export const GeneratingFormSnippet: React.FC<SnippetProps> = ({ surface }) => {
  const gradId = useId().replace(/:/g, "");
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const surf = colors.surface[surface];

  useEffect(() => {
    if (paused) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      setPhase(((now - t0) % 2800) / 2800);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const morphT = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
  const d = morphStarPath(morphT, 44, 44, 24);
  const leadColor = haiGradient(morphT * 0.9, "stroke", surface);
  const deepColor = haiGradient(morphT, "deep", surface);

  return (
    <button
      type="button"
      data-hai-state="generating"
      onClick={() => setPaused((p) => !p)}
      className="flex h-full w-full cursor-pointer items-center justify-center gap-4 focus:outline-none"
    >
      <svg width="88" height="88" viewBox="0 0 88 88" className="overflow-visible">
        <defs>
          {/* Sharp leading edge diffusing into soft tail */}
          <linearGradient
            id={`lead-${gradId}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor={deepColor} stopOpacity="1" />
            <stop offset="45%" stopColor={leadColor} stopOpacity="0.82" />
            <stop offset="100%" stopColor={colors.blue.fill} stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <g style={{ transformOrigin: "44px 44px", transform: `rotate(${phase * 90}deg)` }}>
          <path d={d} fill={`url(#lead-${gradId})`} />
        </g>
        <circle
          cx="44"
          cy="44"
          r="34"
          fill="none"
          stroke={leadColor}
          strokeWidth="1.5"
          strokeDasharray="16 200"
          strokeLinecap="round"
        >
          {!paused && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 44 44"
              to="360 44 44"
              dur="1.6s"
              repeatCount="indefinite"
            />
          )}
        </circle>
      </svg>

      <div className="flex flex-col gap-1.5">
        {[72, 92, 54].map((w, i) => (
          <fm.span
            key={i}
            animate={paused ? { opacity: 0.6 } : { opacity: [0.35, 0.9, 0.35] }}
            transition={{ duration: 1.4, delay: i * 0.16, repeat: Infinity }}
            className="h-2 rounded-full"
            style={{
              width: `${w}px`,
              backgroundColor: surf.textMuted,
            }}
          />
        ))}
      </div>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* 05. Generated Form (settled deep orange + Newsreader + source chip)*/
/* ------------------------------------------------------------------ */
export const GeneratedFormSnippet: React.FC<SnippetProps> = ({
  surface,
  replayKey = 0,
}) => {
  const [state, setState] = useState<HAIState>("output");
  const surf = colors.surface[surface];

  const replay = () => {
    setState("generating");
    window.setTimeout(() => setState("output"), 520);
  };

  useEffect(() => {
    if (replayKey > 0) replay();
  }, [replayKey]);

  return (
    <button
      type="button"
      data-hai-state={state}
      onClick={replay}
      className="flex h-full w-full cursor-pointer items-center justify-center focus:outline-none"
    >
      <AnimatePresence mode="wait">
        {state === "generating" ? (
          <fm.div
            key="gen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex w-52 flex-col gap-2"
          >
            <div
              className="h-3 w-4/5 animate-pulse rounded-full"
              style={{ backgroundColor: colors.blue.fill }}
            />
            <div
              className="h-3 w-full animate-pulse rounded-full"
              style={{ backgroundColor: colors.blue.fill }}
            />
            <div
              className="h-5 w-24 animate-pulse rounded-md"
              style={{ backgroundColor: colors.orange.fill }}
            />
          </fm.div>
        ) : (
          <fm.div
            key="out"
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={motion.snap}
            className="w-56 text-left"
            style={{
              borderRadius: radius.card,
              padding: "12px 14px",
              backgroundColor: surf.surface2,
              border: `1.5px solid ${colors.orange.stroke}`,
            }}
          >
            <div className="mb-1 flex items-center gap-1.5">
              <CheckCircle size={14} weight="fill" color={colors.orange.deep} />
              <span
                className="text-[11px] font-medium"
                style={{ color: colors.orange.deep }}
              >
                Settled
              </span>
            </div>
            <p
              className="hai-serif mb-2 text-[14px] leading-snug"
              style={{ color: surf.textPrimary }}
            >
              “Velocity narrows to zero precisely at the orbital apex.”
            </p>
            <span
              className="inline-flex items-center gap-1 text-[11px] font-medium"
              style={{
                borderRadius: radius.chip,
                padding: "2px 8px",
                backgroundColor: surf.surface1,
                color: surf.textMuted,
                border: `1px solid ${surf.borderHairline}`,
              }}
            >
              <FileText size={11} />
              <span>Ch. 3 · p. 114</span>
            </span>
          </fm.div>
        )}
      </AnimatePresence>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* 06. Image Noise Morph (raw canvas grain -> clean diffused visual)  */
/* ------------------------------------------------------------------ */
export const ImageNoiseMorphSnippet: React.FC<SnippetProps> = ({
  surface,
  replayKey = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [resolved, setResolved] = useState(true);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (replayKey > 0) {
      setResolved(false);
      setRunId((r) => r + 1);
    }
  }, [replayKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 96;
    const h = 56;
    let raf = 0;
    const start = performance.now();
    const duration = 1200;

    const draw = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      const img = ctx.createImageData(w, h);
      const data = img.data;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const ny = y / h;
          const horizon = 0.54 + 0.08 * Math.sin(nx * Math.PI * 1.6);
          const isLower = ny > horizon;

          // Target two-hue diffused gradient plate (blue sky -> warm orange horizon)
          const tr = isLower ? 242 - ny * 40 : 140 + ny * 115;
          const tg = isLower ? 168 - ny * 55 : 185 + (1 - ny) * 35;
          const tb = isLower ? 120 + (1 - nx) * 40 : 255 - ny * 45;

          const noiseAmt = (1 - ease) * 140;
          const grain = (Math.random() - 0.5) * noiseAmt;
          const i = (y * w + x) * 4;
          data[i] = Math.max(0, Math.min(255, tr + grain));
          data[i + 1] = Math.max(0, Math.min(255, tg + grain));
          data[i + 2] = Math.max(0, Math.min(255, tb + grain));
          data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      if (p < 1) {
        raf = requestAnimationFrame(draw);
      } else {
        setResolved(true);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [runId]);

  return (
    <button
      type="button"
      onClick={() => {
        setResolved(false);
        setRunId((r) => r + 1);
      }}
      className="relative flex h-full w-full cursor-pointer items-center justify-center focus:outline-none"
    >
      <div
        className="relative overflow-hidden"
        style={{
          width: "216px",
          height: "118px",
          borderRadius: radius.card,
          border: `1px solid ${colors.surface[surface].borderHairline}`,
        }}
      >
        <canvas
          ref={canvasRef}
          width={96}
          height={56}
          className="h-full w-full transition-[filter] duration-500"
          style={{
            filter: resolved ? "blur(0px)" : "blur(6px)",
            imageRendering: "auto",
          }}
        />
        <span
          className="pointer-events-none absolute bottom-2 right-2 rounded-full px-2 py-0.5 text-[10.5px] font-medium"
          style={{
            backgroundColor: "rgba(26,26,26,0.55)",
            color: "#FFFFFF",
            backdropFilter: "blur(8px)",
          }}
        >
          {resolved ? "Click to morph" : "Resolving…"}
        </span>
      </div>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* 07. Smooth Text Reveal (blur-to-sharp word emergence, Newsreader)  */
/* ------------------------------------------------------------------ */
export const TextRevealSnippet: React.FC<SnippetProps> = ({
  surface,
  replayKey = 0,
}) => {
  const [tick, setTick] = useState(0);
  const words = "Ideas clarify gradually—never popping abruptly into view.".split(" ");
  const surf = colors.surface[surface];

  useEffect(() => {
    if (replayKey > 0) setTick((t) => t + 1);
  }, [replayKey]);

  return (
    <button
      type="button"
      onClick={() => setTick((t) => t + 1)}
      className="flex h-full w-full cursor-pointer flex-col items-start justify-center px-3 text-left focus:outline-none"
    >
      <p
        key={tick}
        className="hai-serif flex flex-wrap gap-x-1.5 gap-y-0.5 text-[18px] leading-[1.45]"
        style={{ color: surf.textPrimary }}
      >
        {words.map((word, idx) => (
          <fm.span
            key={`${tick}-${idx}`}
            initial={{ opacity: 0, filter: "blur(7px)", y: 4 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            transition={{
              duration: 0.38,
              delay: idx * 0.065,
              ease: "easeOut",
            }}
            className="inline-block"
          >
            {word}
          </fm.span>
        ))}
      </p>
      <span className="mt-2 text-[11px]" style={{ color: surf.textMuted }}>
        Click to replay reveal
      </span>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* 08. Error & Dismiss States (#BA7517 amber + 0.96 desaturate exit)  */
/* ------------------------------------------------------------------ */
export const ErrorDismissSnippet: React.FC<SnippetProps> = ({ surface }) => {
  const [mode, setMode] = useState<"error" | "dismissed">("error");
  const surf = colors.surface[surface];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <AnimatePresence mode="wait">
        {mode === "error" ? (
          <fm.div
            key="err"
            data-hai-state="error"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, filter: "grayscale(1)" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex items-center gap-2 text-[12px] font-medium"
            style={{
              borderRadius: radius.chip,
              padding: "8px 12px",
              backgroundColor: surf.surface2,
              color: colors.error.stroke,
              border: `1.5px solid ${colors.error.stroke}`,
            }}
          >
            <Warning size={15} weight="fill" />
            <span>Couldn't finish</span>
            <button
              type="button"
              onClick={() => setMode("dismissed")}
              className="ml-1 inline-flex cursor-pointer items-center gap-1 underline"
            >
              <X size={12} />
              <span>Dismiss</span>
            </button>
          </fm.div>
        ) : (
          <fm.button
            key="dis"
            type="button"
            data-hai-state="dismissed"
            initial={{ opacity: 0.45, scale: 0.96 }}
            animate={{ opacity: 0.75, scale: 1 }}
            onClick={() => setMode("error")}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[12px]"
            style={{
              borderRadius: radius.chip,
              padding: "8px 12px",
              backgroundColor: surf.surface2,
              color: surf.textMuted,
              border: `1px solid ${surf.borderHairline}`,
            }}
          >
            <ArrowClockwise size={13} />
            <span>Dismissed — restore</span>
          </fm.button>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 09. Stage Loop (Stageshow beat choreography inside one tiny cell)  */
/* ------------------------------------------------------------------ */
const BEATS: Array<{ state: HAIState; label: string; cx: number; cy: number }> = [
  { state: "idle", label: "Idle", cx: 36, cy: 96 },
  { state: "selecting", label: "Select", cx: 92, cy: 52 },
  { state: "listening", label: "Listen", cx: 92, cy: 52 },
  { state: "generating", label: "Gen", cx: 150, cy: 52 },
  { state: "output", label: "Out", cx: 170, cy: 98 },
];

export const StageLoopSnippet: React.FC<SnippetProps> = ({ surface }) => {
  const [beatIdx, setBeatIdx] = useState(0);
  const surf = colors.surface[surface];

  useEffect(() => {
    const delays = [800, 750, 900, 950, 1450];
    const timer = window.setTimeout(() => {
      setBeatIdx((i) => (i + 1) % BEATS.length);
    }, delays[beatIdx]);
    return () => window.clearTimeout(timer);
  }, [beatIdx]);

  const beat = BEATS[beatIdx];
  const progress =
    beat.state === "output"
      ? 1
      : beat.state === "generating"
      ? 0.72
      : beat.state === "listening"
      ? 0.5
      : 0.2;

  return (
    <button
      type="button"
      onClick={() => setBeatIdx((i) => (i + 1) % BEATS.length)}
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden p-3 focus:outline-none"
      style={{
        borderRadius: radius.card,
        backgroundColor: surf.surface2,
        border: `1px solid ${surf.borderHairline}`,
      }}
    >
      {/* Mini Stage Surface */}
      <div className="relative h-24 w-[216px]">
        <div
          className="absolute left-6 top-6 flex h-10 w-36 items-center gap-2 px-3 text-[12px] font-medium"
          style={{
            borderRadius: radius.chip,
            backgroundColor: surf.surface1,
            border: `1.5px solid ${
              beat.state === "idle"
                ? surf.borderHairline
                : haiGradient(progress, "stroke", surface)
            }`,
            color:
              beat.state === "output" ? colors.orange.deep : surf.textPrimary,
          }}
        >
          <Sparkle
            size={13}
            weight={beat.state === "output" ? "fill" : "regular"}
            color={
              beat.state === "idle"
                ? surf.textMuted
                : haiGradient(progress, "deep", surface)
            }
          />
          <span>
            {beat.state === "output"
              ? "Done"
              : beat.state === "generating"
              ? "Drafting…"
              : beat.state === "listening"
              ? "Shorter…"
              : "Draft note"}
          </span>
        </div>

        {/* Scripted Stage Cursor */}
        <fm.div
          animate={{ x: beat.cx, y: beat.cy }}
          transition={motion.snap}
          className="pointer-events-none absolute left-0 top-0"
        >
          <div
            className="-translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: "10px",
              height: "10px",
              backgroundColor:
                beat.state === "idle"
                  ? colors.blue.fill
                  : haiGradient(progress, "deep", surface),
              border: `1.5px solid ${
                beat.state === "idle"
                  ? colors.blue.stroke
                  : haiGradient(progress, "stroke", surface)
              }`,
            }}
          />
        </fm.div>
      </div>

      {/* Beat Indicator Strip */}
      <div className="flex items-center gap-1.5">
        {BEATS.map((b, i) => (
          <span
            key={b.state}
            className="rounded-full px-1.5 py-0.5 text-[10px] font-medium transition-colors"
            style={{
              backgroundColor:
                i === beatIdx ? haiGradient(progress, "fill", surface) : "transparent",
              color:
                i === beatIdx
                  ? haiGradient(progress, "deep", surface)
                  : surf.textMuted,
            }}
          >
            {b.label}
          </span>
        ))}
      </div>
    </button>
  );
};