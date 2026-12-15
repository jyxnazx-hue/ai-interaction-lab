import React from "react";
import { motion as framerMotion } from "framer-motion";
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

export type HAICursorMode = "idle" | "holding" | "dragging" | "speaking" | "agent";

export interface HAICursorProps {
  x: number;
  y: number;
  mode?: HAICursorMode;
  state?: HAIState;
  surface?: HAISurface;
  /** 0..1 hold completion (holding) or generation progress (agent) */
  progress?: number;
  /** Real smoothed RMS amplitude 0..1 from useVoice() */
  amp?: number;
  /** Section 3: if a selection exists, listening shows on selection outline instead */
  hasSelection?: boolean;
  /** Optional short action label for Level 5 agent cursor inside app previews */
  agentLabel?: string;
  clicking?: boolean;
  visible?: boolean;
  simulated?: boolean;
}

export const HAICursor: React.FC<HAICursorProps> = ({
  x,
  y,
  mode = "idle",
  state = "idle",
  surface = "light",
  progress = 0,
  amp = 0,
  hasSelection = false,
  agentLabel,
  clicking = false,
  visible = true,
  simulated = false,
}) => {
  if (!visible) return null;

  const showSpeakingRing = mode === "speaking" && !hasSelection;
  const speakingRadius = 12 + amp * 16;

  // Agent cursor in Level 5 uses the same 10px dot with haiGradient fill
  const dotFill =
    mode === "agent"
      ? haiGradient(progress, "deep", surface)
      : mode === "dragging"
      ? colors.orange.stroke
      : colors.blue.fill;

  const dotStroke =
    mode === "agent"
      ? haiGradient(progress, "stroke", surface)
      : colors.blue.stroke;

  const ringCircumference = 2 * Math.PI * 11;

  return (
    <framerMotion.div
      data-hai-state={state}
      data-hai-sim={simulated ? "true" : undefined}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 select-none"
      style={{ zIndex: layers.cursor }}
      animate={{ x, y }}
      transition={mode === "agent" ? motion.snap : { duration: 0.04 }}
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2">
        {/* Dragging: 24px comet tail, orange head fading to transparent */}
        {mode === "dragging" && (
          <div
            className="absolute right-1.25 top-1/2 -translate-y-1/2"
            style={{
              width: "24px",
              height: "6px",
              borderRadius: radius.pill,
              background: `linear-gradient(90deg, transparent 0%, ${colors.orange.stroke} 100%)`,
            }}
          />
        )}

        {/* Holding: radial progress ring 0 -> 1 */}
        {mode === "holding" && (
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90"
          >
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke={colors.blue.fill}
              strokeWidth="2"
              opacity={0.5}
            />
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke={haiGradient(progress, "stroke", surface)}
              strokeWidth="2.2"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringCircumference * (1 - Math.max(0, Math.min(1, progress)))}
              strokeLinecap="round"
            />
          </svg>
        )}

        {/* Speaking: mic-reactive ring (only when no selection exists) */}
        {showSpeakingRing && (
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-75"
            style={{
              width: `${speakingRadius * 2}px`,
              height: `${speakingRadius * 2}px`,
              border: `1.5px solid ${haiGradient(0.5, "stroke", surface)}`,
              backgroundColor: colors.surface[surface].selectionFill,
            }}
          />
        )}

        {/* Agent ambient pulse inside app windows */}
        {mode === "agent" && (
          <framerMotion.div
            animate={{
              scale: clicking ? [1, 1.8, 1] : [1, 1.35, 1],
              opacity: clicking ? [0.6, 0.15, 0.35] : [0.22, 0.4, 0.22],
            }}
            transition={{
              duration: 0.65,
              repeat: clicking ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              backgroundColor: haiGradient(progress, "fill", surface),
            }}
          />
        )}

        {/* Core 10px HAI Dot */}
        <div
          style={{
            width: "10px",
            height: "10px",
            borderRadius: radius.pill,
            backgroundColor: dotFill,
            border: `1.5px solid ${dotStroke}`,
            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.16)",
          }}
        />

        {/* Level 5 Agent Action Tag */}
        {mode === "agent" && agentLabel && (
          <div
            className="absolute left-3.5 top-2 inline-flex items-center whitespace-nowrap font-medium"
            style={{
              borderRadius: radius.chip,
              padding: `2px ${space[1]}`,
              fontSize: "11px",
              lineHeight: 1.3,
              backgroundColor: colors.surface[surface].surface1,
              color: colors.surface[surface].textPrimary,
              border: `1px solid ${haiGradient(progress, "stroke", surface)}`,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.10)",
            }}
          >
            {agentLabel}
          </div>
        )}
      </div>
    </framerMotion.div>
  );
};