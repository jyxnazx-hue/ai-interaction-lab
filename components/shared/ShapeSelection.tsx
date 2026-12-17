import React, { useId, useMemo } from "react";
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

export interface ShapeSelectionProps {
  state: HAIState;
  surface?: HAISurface;
  /** Bounds for object/image selection or merged text client rects */
  rects: SelectionRect[];
  /** 0..1 generation progress (0.5 -> 1.0) */
  progress?: number;
  /** Real smoothed RMS amplitude 0..1 for listening state */
  amp?: number;
  /** Hover-before-selecting preview (40% opacity, no fill) */
  hoverPreview?: boolean;
  /** Optional explicit stroke accent color (e.g. colors.blue.stroke) */
  accentColor?: string;
  onRetry?: () => void;
}

/**
 * Generates an organic closed loop around a rect with 3 noise octaves
 * and a 4px hand-drawn closure offset (Section 13).
 */
function buildOrganicLoopPath(
  rect: SelectionRect,
  amp: number,
  isListening: boolean,
  phaseSeed: number
): string {
  const pad = 4;
  const x = rect.x - pad;
  const y = rect.y - pad;
  const w = rect.width + pad * 2;
  const h = rect.height + pad * 2;
  const segments = 48;
  const points: Array<[number, number]> = [];

  // Silence keeps 0.5px breathing displacement; active voice displaces up to amp * 6px
  const effectiveAmp = isListening ? Math.max(0.5, amp * 6) : 0;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const perim = 2 * (w + h);
    const d = t * perim;

    let px = x;
    let py = y;
    let nx = 0;
    let ny = -1;

    if (d <= w) {
      px = x + d;
      py = y;
      nx = 0;
      ny = -1;
    } else if (d <= w + h) {
      px = x + w;
      py = y + (d - w);
      nx = 1;
      ny = 0;
    } else if (d <= 2 * w + h) {
      px = x + w - (d - w - h);
      py = y + h;
      nx = 0;
      ny = 1;
    } else {
      px = x;
      py = y + h - (d - 2 * w - h);
      nx = -1;
      ny = 0;
    }

    // 3 octaves (0.8x, 1.9x, 4.1x) + asymmetric side bias
    const theta = t * Math.PI * 2;
    const sideBias = nx > 0 || ny > 0 ? 1.25 : 0.85;
    const noise =
      0.5 * Math.sin(theta * 2 * 0.8 + phaseSeed) +
      0.32 * Math.sin(theta * 3 * 1.9 + phaseSeed * 1.7) +
      0.18 * Math.cos(theta * 5 * 4.1 + phaseSeed * 2.3);

    const disp = effectiveAmp * sideBias * noise;
    // Imperfect closure: 4px offset where start meets end
    const closureOffset = i === segments ? 4 : 0;
    points.push([px + nx * disp + closureOffset, py + ny * disp]);
  }

  return points
    .map(([px, py], idx) => `${idx === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`)
    .join(" ");
}

export const ShapeSelection: React.FC<ShapeSelectionProps> = ({
  state,
  surface = "light",
  rects,
  progress = 0,
  amp = 0,
  hoverPreview = false,
  accentColor,
  onRetry,
}) => {
  const filterId = useId().replace(/:/g, "");

  const phaseSeed = useMemo(() => Math.random() * Math.PI * 2, []);

  if (rects.length === 0 || state === "idle") return null;

  // Gradient position rules (Sections 2, 3, 4, 5)
  const gradientPos =
    state === "selecting"
      ? 0.25
      : state === "listening"
      ? 0.5
      : state === "generating"
      ? 0.5 + Math.min(0.45, progress * 0.5)
      : state === "output"
      ? 1.0
      : 0.25;

  const strokeColor =
    state === "error"
      ? colors.error.stroke
      : accentColor
      ? accentColor
      : state === "output"
      ? haiGradient(1, "deep", surface)
      : haiGradient(gradientPos, "stroke", surface);

  const strokeWidth =
    accentColor
      ? 1.5
      : state === "listening"
      ? 2 + Math.min(0.5, amp * 0.5)
      : 1.5;

  const turbulenceScale =
    state === "error" ? 0 : state === "generating" ? 0.5 : 3;

  const primaryRect = rects[0];

  return (
    <framerMotion.div
      data-hai-state={state}
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: layers.selection }}
      initial={{ opacity: hoverPreview ? 0.4 : 0 }}
      animate={{
        opacity:
          state === "dismissed"
            ? 0
            : state === "output"
            ? 0
            : hoverPreview
            ? 0.4
            : 1,
        scale: state === "dismissed" ? 0.96 : 1,
      }}
      transition={
        state === "output"
          ? { duration: motion.outputFadeMs / 1000, ease: "easeOut" }
          : state === "dismissed"
          ? { duration: motion.dismissedMs / 1000, ease: "easeOut" }
          : { duration: motion.deselectFadeMs / 1000, ease: "easeOut" }
      }
    >
      <svg className="h-full w-full overflow-visible">
        <defs>
          <filter id={`hai-wobble-${filterId}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves="2"
              seed="3"
              result="noise"
            >
              {turbulenceScale > 0 && (
                <animate
                  attributeName="seed"
                  from="1"
                  to="12"
                  dur="6s"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={turbulenceScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        <g filter={turbulenceScale > 0 ? `url(#hai-wobble-${filterId})` : undefined}>
          {rects.map((rect, idx) => {
            const pathData = buildOrganicLoopPath(
              rect,
              amp,
              state === "listening",
              phaseSeed + idx
            );
            return (
              <g key={idx}>
                <framerMotion.path
                  d={pathData}
                  fill={
                    hoverPreview || state === "error"
                      ? "none"
                      : colors.surface[surface].selectionFill
                  }
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: motion.selectionDrawMs / 1000,
                    ease: "easeOut",
                  }}
                />

                {/* Generating: traveling bright dash (~12px dasharray, 1.6s loop), no spinners */}
                {state === "generating" && (
                  <path
                    d={pathData}
                    fill="none"
                    stroke={haiGradient(1, "deep", surface)}
                    strokeWidth={2}
                    strokeDasharray="12 160"
                    strokeLinecap="round"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="172"
                      to="0"
                      dur="1.6s"
                      repeatCount="indefinite"
                    />
                  </path>
                )}
              </g>
            );
          })}

          {/* Multi-select 1px bezier thread joining regions */}
          {rects.length > 1 &&
            rects.slice(0, -1).map((r1, idx) => {
              const r2 = rects[idx + 1];
              const x1 = r1.x + r1.width;
              const y1 = r1.y + r1.height / 2;
              const x2 = r2.x;
              const y2 = r2.y + r2.height / 2;
              const cx = (x1 + x2) / 2;
              return (
                <path
                  key={`thread-${idx}`}
                  d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={1}
                />
              );
            })}
        </g>
      </svg>

      {/* Error State Chip + Retry Control (Section 6) */}
      {state === "error" && primaryRect && (
        <div
          className="pointer-events-auto absolute inline-flex items-center gap-2 font-medium"
          style={{
            left: `${primaryRect.x}px`,
            top: `${primaryRect.y + primaryRect.height + space.raw[1]}px`,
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
              className="inline-flex items-center gap-1 underline hover:opacity-80"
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