import React, { useEffect, useId, useMemo, useState } from "react";
import { motion as framerMotion } from "framer-motion";
import { ArrowClockwise } from "@phosphor-icons/react";
import {
  HAIState,
  HAISurface,
  colors,
  haiGradient,
  layers,
  motion,
  radius,
  space,
} from "../../tokens";

export interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface ShapeSelectionProps {
  state: HAIState;
  surface?: HAISurface;
  /** Object/image bounds or merged text line rects (relative to positioned parent) */
  rects?: SelectionRect[];
  /** Optional freehand lasso stroke points (relative to positioned parent) */
  freehandPoints?: Point2D[];
  /** 0..1 generation progress (0.5 -> 0.9 until resolved, then 1.0) */
  progress?: number;
  /** Smoothed RMS amplitude 0..1 from useVoice() */
  amp?: number;
  /** Hover-before-selecting outline (40% opacity, no fill) */
  hoverPreview?: boolean;
  /** Marks simulated amplitude cleanly for inspection */
  simulated?: boolean;
  onRetry?: () => void;
}

/**
 * Helper to extract merged, line-aware client rects from a DOM Selection Range
 * relative to a container element (with 4px padding applied inside path builder).
 */
export function getMergedTextRects(
  range: Range,
  container: HTMLElement
): SelectionRect[] {
  const containerBox = container.getBoundingClientRect();
  const raw = Array.from(range.getClientRects())
    .filter((r) => r.width > 1 && r.height > 1)
    .map((r) => ({
      x: r.left - containerBox.left + container.scrollLeft,
      y: r.top - containerBox.top + container.scrollTop,
      width: r.width,
      height: r.height,
    }))
    .sort((a, b) => (Math.abs(a.y - b.y) < 6 ? a.x - b.x : a.y - b.y));

  const merged: SelectionRect[] = [];
  for (const curr of raw) {
    const prev = merged[merged.length - 1];
    const sameLine =
      prev &&
      Math.abs(prev.y - curr.y) < Math.min(prev.height, curr.height) * 0.6;
    const closeHorizontally = prev && curr.x - (prev.x + prev.width) < 14;

    if (prev && sameLine && closeHorizontally) {
      const right = Math.max(prev.x + prev.width, curr.x + curr.width);
      const bottom = Math.max(prev.y + prev.height, curr.y + curr.height);
      prev.x = Math.min(prev.x, curr.x);
      prev.y = Math.min(prev.y, curr.y);
      prev.width = right - prev.x;
      prev.height = bottom - prev.y;
    } else {
      merged.push({ ...curr, rx: 6 });
    }
  }
  return merged;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

function buildOrganicRectPath(
  rect: SelectionRect,
  amp: number,
  isListening: boolean,
  phase: number,
  seedOffset: number,
  reducedMotion: boolean
): string {
  const pad = 4;
  const x = rect.x - pad;
  const y = rect.y - pad;
  const w = Math.max(8, rect.width + pad * 2);
  const h = Math.max(8, rect.height + pad * 2);
  const rx = Math.min(rect.rx ?? 10, w / 2, h / 2);

  // Sample points cleanly around a rounded-rect perimeter
  const steps = 64;
  const perim = 2 * (w - 2 * rx + h - 2 * rx) + 2 * Math.PI * rx;
  const effectiveAmp =
    isListening && !reducedMotion ? Math.max(0.5, amp * 6) : 0;

  const pts: Point2D[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let px = x + rx;
    let py = y;
    let nx = 0;
    let ny = -1;

    let d = t * perim;
    const topLen = Math.max(0, w - 2 * rx);
    const sideLen = Math.max(0, h - 2 * rx);
    const arcLen = (Math.PI * rx) / 2;

    if (d <= topLen) {
      px = x + rx + d;
      py = y;
      nx = 0;
      ny = -1;
    } else if ((d -= topLen) <= arcLen) {
      const a = -Math.PI / 2 + (d / Math.max(0.001, arcLen)) * (Math.PI / 2);
      px = x + w - rx + Math.cos(a) * rx;
      py = y + rx + Math.sin(a) * rx;
      nx = Math.cos(a);
      ny = Math.sin(a);
    } else if ((d -= arcLen) <= sideLen) {
      px = x + w;
      py = y + rx + d;
      nx = 1;
      ny = 0;
    } else if ((d -= sideLen) <= arcLen) {
      const a = (d / Math.max(0.001, arcLen)) * (Math.PI / 2);
      px = x + w - rx + Math.cos(a) * rx;
      py = y + h - rx + Math.sin(a) * rx;
      nx = Math.cos(a);
      ny = Math.sin(a);
    } else if ((d -= arcLen) <= topLen) {
      px = x + w - rx - d;
      py = y + h;
      nx = 0;
      ny = 1;
    } else if ((d -= topLen) <= arcLen) {
      const a = Math.PI / 2 + (d / Math.max(0.001, arcLen)) * (Math.PI / 2);
      px = x + rx + Math.cos(a) * rx;
      py = y + h - rx + Math.sin(a) * rx;
      nx = Math.cos(a);
      ny = Math.sin(a);
    } else if ((d -= arcLen) <= sideLen) {
      px = x;
      py = y + h - rx - d;
      nx = -1;
      ny = 0;
    } else {
      d -= sideLen;
      const a = Math.PI + (Math.min(d, arcLen) / Math.max(0.001, arcLen)) * (Math.PI / 2);
      px = x + rx + Math.cos(a) * rx;
      py = y + rx + Math.sin(a) * rx;
      nx = Math.cos(a);
      ny = Math.sin(a);
    }

    // 3 noise octaves (0.8x, 1.9x, 4.1x) + asymmetric side bias + +/-30% local gain
    const theta = t * Math.PI * 2;
    const sideBias = nx > 0 || ny > 0 ? 1.24 : 0.86;
    const localGain = 0.7 + 0.6 * (0.5 + 0.5 * Math.sin(theta * 3 + seedOffset));
    const wave =
      0.5 * Math.sin(theta * 2 * 0.8 + phase + seedOffset) +
      0.32 * Math.sin(theta * 3 * 1.9 - phase * 1.3 + seedOffset * 1.7) +
      0.18 * Math.cos(theta * 5 * 4.1 + phase * 1.9 + seedOffset * 2.3);

    const disp = effectiveAmp * sideBias * localGain * wave;
    // Hand-drawn imperfect closure offset (4px) at loop end
    const overshoot = !reducedMotion && i === steps ? 4 : 0;

    pts.push({
      x: px + nx * disp + overshoot,
      y: py + ny * disp,
    });
  }

  return pts
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
}

function buildSmoothFreehandPath(
  rawPoints: Point2D[],
  amp: number,
  isListening: boolean,
  phase: number,
  seedOffset: number,
  reducedMotion: boolean
): string {
  if (rawPoints.length < 2) return "";
  const effectiveAmp =
    isListening && !reducedMotion ? Math.max(0.5, amp * 5.5) : 0;

  const points = rawPoints.map((pt, i) => {
    if (effectiveAmp === 0) return pt;
    const prev = rawPoints[Math.max(0, i - 1)];
    const next = rawPoints[Math.min(rawPoints.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const theta = (i / rawPoints.length) * Math.PI * 2;
    const wave =
      0.55 * Math.sin(theta * 2 * 0.8 + phase + seedOffset) +
      0.3 * Math.sin(theta * 4 * 1.9 - phase + seedOffset) +
      0.15 * Math.cos(theta * 6 * 4.1 + phase * 1.4);
    return {
      x: pt.x + nx * wave * effectiveAmp,
      y: pt.y + ny * wave * effectiveAmp,
    };
  });

  // Close with a slight ~4px hand-drawn overshoot when loop has enough points
  const closed =
    points.length > 6
      ? [...points, { x: points[0].x + 3.5, y: points[0].y + 1.5 }]
      : points;

  let d = `M ${closed[0].x.toFixed(1)} ${closed[0].y.toFixed(1)}`;
  for (let i = 1; i < closed.length - 1; i++) {
    const midX = (closed[i].x + closed[i + 1].x) / 2;
    const midY = (closed[i].y + closed[i + 1].y) / 2;
    d += ` Q ${closed[i].x.toFixed(1)} ${closed[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = closed[closed.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export const ShapeSelection: React.FC<ShapeSelectionProps> = ({
  state,
  surface = "light",
  rects = [],
  freehandPoints = [],
  progress = 0,
  amp = 0,
  hoverPreview = false,
  simulated = false,
  onRetry,
}) => {
  const filterId = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [seedOffset] = useState(() => Math.random() * Math.PI * 2);
  const [phase, setPhase] = useState(0);

  // Subtle noise drift only while actively listening (does NOT fake amplitude)
  useEffect(() => {
    if (state !== "listening" || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => p + dt * 2.1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state, reducedMotion]);

  const hasFreehand = freehandPoints.length >= 2;
  const hasRects = rects.length > 0;
  const shouldRender = (hasRects || hasFreehand) && (state !== "idle" || hoverPreview);

  const primaryAnchor = useMemo<SelectionRect | null>(() => {
    if (rects.length > 0) return rects[0];
    if (!hasFreehand) return null;
    const xs = freehandPoints.map((p) => p.x);
    const ys = freehandPoints.map((p) => p.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    return {
      x: minX,
      y: minY,
      width: Math.max(12, Math.max(...xs) - minX),
      height: Math.max(12, Math.max(...ys) - minY),
    };
  }, [rects, freehandPoints, hasFreehand]);

  if (!shouldRender) return null;

  const effectiveState: HAIState =
    state === "idle" && hoverPreview ? "selecting" : state;

  const gradientPos =
    effectiveState === "selecting"
      ? 0.25
      : effectiveState === "listening"
      ? 0.5
      : effectiveState === "generating"
      ? 0.5 + Math.min(0.4, Math.max(0, progress) * 0.45)
      : effectiveState === "output"
      ? 1.0
      : 0.25;

  const strokeColor =
    effectiveState === "error"
      ? colors.error.stroke
      : effectiveState === "output"
      ? haiGradient(1, "deep", surface)
      : haiGradient(gradientPos, "stroke", surface);

  const strokeWidth =
    effectiveState === "listening" ? 2 + Math.min(0.5, amp * 0.5) : 1.5;

  const wobbleScale =
    reducedMotion || effectiveState === "error"
      ? 0
      : effectiveState === "generating"
      ? 0.5
      : 3;

  const targetOpacity =
    effectiveState === "dismissed"
      ? 0
      : effectiveState === "output"
      ? 0
      : hoverPreview && state === "idle"
      ? 0.4
      : 1;

  const transition = reducedMotion
    ? { duration: 0 }
    : effectiveState === "output"
    ? { duration: motion.outputFadeMs / 1000, ease: "easeOut" as const }
    : effectiveState === "dismissed"
    ? { duration: motion.dismissedMs / 1000, ease: "easeOut" as const }
    : { duration: motion.deselectFadeMs / 1000, ease: "easeOut" as const };

  return (
    <framerMotion.div
      data-hai-state={state}
      data-hai-sim={simulated ? "true" : undefined}
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: layers.selection }}
      initial={{ opacity: hoverPreview && state === "idle" ? 0.4 : 0 }}
      animate={{
        opacity: targetOpacity,
        scale: effectiveState === "dismissed" ? 0.96 : 1,
        filter: effectiveState === "dismissed" ? "grayscale(1)" : "grayscale(0)",
      }}
      transition={transition}
    >
      <svg className="h-full w-full overflow-visible">
        <defs>
          <filter
            id={`hai-wobble-${filterId}`}
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves="2"
              seed="2"
              result="noise"
            >
              {wobbleScale > 0 && (
                <animate
                  attributeName="seed"
                  from="1"
                  to="10"
                  dur="6s"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={wobbleScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        <g filter={wobbleScale > 0 ? `url(#hai-wobble-${filterId})` : undefined}>
          {/* Rect / Text-Line Outlines */}
          {rects.map((rect, idx) => {
            const pathData = buildOrganicRectPath(
              rect,
              amp,
              effectiveState === "listening",
              phase,
              seedOffset + idx * 1.1,
              reducedMotion
            );
            return (
              <g key={`rect-${idx}`}>
                <framerMotion.path
                  d={pathData}
                  fill={
                    (hoverPreview && state === "idle") || effectiveState === "error"
                      ? "none"
                      : colors.surface[surface].selectionFill
                  }
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: reducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : motion.selectionDrawMs / 1000,
                    ease: "easeOut",
                  }}
                />
                {effectiveState === "generating" && !reducedMotion && (
                  <path
                    d={pathData}
                    fill="none"
                    stroke={haiGradient(1, "deep", surface)}
                    strokeWidth={2}
                    strokeDasharray="12 180"
                    strokeLinecap="round"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="192"
                      to="0"
                      dur="1.6s"
                      repeatCount="indefinite"
                    />
                  </path>
                )}
              </g>
            );
          })}

          {/* Freehand Lasso Outline */}
          {hasFreehand && (() => {
            const freePath = buildSmoothFreehandPath(
              freehandPoints,
              amp,
              effectiveState === "listening",
              phase,
              seedOffset,
              reducedMotion
            );
            return (
              <g>
                <framerMotion.path
                  d={freePath}
                  fill={
                    effectiveState === "error" || (hoverPreview && state === "idle")
                      ? "none"
                      : colors.surface[surface].selectionFill
                  }
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: reducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : motion.selectionDrawMs / 1000,
                    ease: "easeOut",
                  }}
                />
                {effectiveState === "generating" && !reducedMotion && (
                  <path
                    d={freePath}
                    fill="none"
                    stroke={haiGradient(1, "deep", surface)}
                    strokeWidth={2}
                    strokeDasharray="12 180"
                    strokeLinecap="round"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="192"
                      to="0"
                      dur="1.6s"
                      repeatCount="indefinite"
                    />
                  </path>
                )}
              </g>
            );
          })()}

          {/* Multi-select 1px Bezier Thread joining regions */}
          {rects.length > 1 &&
            rects.slice(0, -1).map((r1, idx) => {
              const r2 = rects[idx + 1];
              const sameBand = Math.abs(r1.y - r2.y) < 30;
              const x1 = sameBand ? r1.x + r1.width + 4 : r1.x + r1.width / 2;
              const y1 = sameBand ? r1.y + r1.height / 2 : r1.y + r1.height + 4;
              const x2 = sameBand ? r2.x - 4 : r2.x + r2.width / 2;
              const y2 = sameBand ? r2.y + r2.height / 2 : r2.y - 4;
              const cx = (x1 + x2) / 2;
              const cy = (y1 + y2) / 2;
              const thread = sameBand
                ? `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`
                : `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`;
              return (
                <framerMotion.path
                  key={`thread-${idx}`}
                  d={thread}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={1}
                  initial={{ pathLength: reducedMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : motion.dismissedMs / 1000,
                    ease: "easeOut",
                  }}
                />
              );
            })}
        </g>
      </svg>

      {/* Error State Chip + Retry Control */}
      {effectiveState === "error" && primaryAnchor && (
        <div
          className="pointer-events-auto absolute inline-flex items-center gap-2 font-medium"
          style={{
            left: `${primaryAnchor.x}px`,
            top: `${primaryAnchor.y + primaryAnchor.height + space.raw[1]}px`,
            borderRadius: radius.chip,
            padding: `4px ${space[1]}`,
            fontSize: "12px",
            backgroundColor: colors.surface[surface].surface1,
            color: colors.error.stroke,
            border: `1px solid ${colors.error.stroke}`,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          }}
        >
          <span>Couldn't finish</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex cursor-pointer items-center gap-1 underline hover:opacity-80"
            >
              <ArrowClockwise size={12} weight="bold" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}
    </framerMotion.div>
  );
};