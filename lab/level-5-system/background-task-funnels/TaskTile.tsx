import React from "react";
import { motion as framerMotion } from "framer-motion";
import {
  CheckCircle,
  Warning,
  ArrowUpRight,
  Star,
} from "@phosphor-icons/react";
import {
  colors,
  haiGradient,
  motion,
  radius,
  space,
} from "../../../tokens";
import { BookChoice, TaskRuntimeState } from "./types";

export interface TaskTileProps {
  task: TaskRuntimeState;
  isActivePreview: boolean;
  bookChoice: BookChoice;
  onInspectApp: () => void;
  onSelectBook?: (choice: "85" | "110") => void;
}

export const TaskTile: React.FC<TaskTileProps> = ({
  task,
  isActivePreview,
  bookChoice,
  onInspectApp,
  onSelectBook,
}) => {
  const isGenerating = task.haiState === "generating";
  const isListening = task.haiState === "listening";
  const isSelecting = task.haiState === "selecting";
  const isOutput = task.haiState === "output";
  const isPausedChoice = Boolean(task.needsUserChoice && !bookChoice);

  const borderColor = isActivePreview
    ? haiGradient(isOutput ? 1 : 0.45, "stroke", "light")
    : isPausedChoice
    ? colors.orange.stroke
    : colors.surface.light.borderHairline;

  const badgeColor = isOutput
    ? colors.orange.deep
    : isPausedChoice
    ? colors.orange.deep
    : colors.blue.deep;

  const badgeBg = isOutput
    ? colors.orange.fill
    : isPausedChoice
    ? colors.orange.fill
    : colors.blue.fill;

  return (
    <framerMotion.div
      layout
      transition={motion.reorder}
      data-hai-state={task.haiState}
      onClick={onInspectApp}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspectApp();
        }
      }}
      className="group relative w-full cursor-pointer text-left transition-shadow"
      style={{
        borderRadius: radius.card,
        padding: space[2],
        backgroundColor: isActivePreview
          ? colors.surface.light.surface1
          : colors.surface.light.surface2,
        border: `1.5px solid ${borderColor}`,
        boxShadow: isActivePreview
          ? "0 8px 24px rgba(0, 0, 0, 0.06)"
          : "0 1px 2px rgba(0, 0, 0, 0.03)",
      }}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between" style={{ marginBottom: space[1] }}>
        <div className="flex items-center gap-2">
          <span
            className="font-semibold uppercase tracking-wider"
            style={{
              fontSize: "11.5px",
              color: colors.surface.light.textPrimary,
            }}
          >
            {task.title}
          </span>

          <span
            className="inline-flex items-center gap-1 font-medium"
            style={{
              borderRadius: radius.pill,
              padding: `2px ${space[1]}`,
              fontSize: "10.5px",
              backgroundColor: badgeBg,
              color: badgeColor,
            }}
          >
            {isPausedChoice
              ? "needs-you"
              : isOutput
              ? "done"
              : isGenerating
              ? "working"
              : isListening || isSelecting
              ? "reading"
              : "queued"}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-0.5 font-medium transition-opacity"
          style={{
            fontSize: "11px",
            color: isActivePreview
              ? colors.blue.deep
              : colors.surface.light.textMuted,
            opacity: isActivePreview ? 1 : 0.7,
          }}
        >
          <span>{isActivePreview ? "Viewing live" : "Preview"}</span>
          <ArrowUpRight size={12} weight="bold" />
        </span>
      </div>

      {/* Determinate HAI Progress Bar (Section 4: no spinners) */}
      {(isGenerating || isListening || isSelecting) && !isPausedChoice && (
        <div
          className="w-full overflow-hidden"
          style={{
            height: "3px",
            borderRadius: radius.pill,
            backgroundColor: colors.blue.fill,
            marginBottom: space[1],
          }}
        >
          <framerMotion.div
            className="h-full"
            initial={{ width: "8%" }}
            animate={{ width: `${Math.max(12, Math.round(task.progress * 100))}%` }}
            transition={motion.snap}
            style={{
              backgroundColor: haiGradient(task.progress, "deep", "light"),
            }}
          />
        </div>
      )}

      {/* Primary Narrative Line */}
      {!isPausedChoice && (
        <div
          className="flex items-start gap-2"
          style={{
            fontSize: "12.5px",
            lineHeight: 1.45,
            color: colors.surface.light.textPrimary,
          }}
        >
          {isOutput ? (
            <CheckCircle
              size={15}
              weight="fill"
              className="mt-0.5 shrink-0"
              style={{ color: colors.orange.deep }}
            />
          ) : (
            <span
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
              style={{
                backgroundColor: haiGradient(task.progress, "deep", "light"),
              }}
            />
          )}
          <span className={isOutput ? "font-medium" : "font-normal"}>
            {task.headline}
          </span>
        </div>
      )}

      {/* Live Agent Thinking / Action Sub-steps */}
      {!isOutput && !isPausedChoice && task.steps.length > 0 && (
        <div
          className="mt-2 flex flex-col gap-1 border-t pt-2"
          style={{
            borderColor: colors.surface.light.borderHairline,
            fontSize: "11.5px",
          }}
        >
          {task.steps.map((step) => (
            <div
              key={step.id}
              className="flex items-center gap-1.5"
              style={{
                color: step.active
                  ? colors.surface.light.textPrimary
                  : colors.surface.light.textMuted,
              }}
            >
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: step.done
                    ? colors.orange.deep
                    : step.active
                    ? colors.blue.deep
                    : colors.blue.stroke,
                  opacity: step.done || step.active ? 1 : 0.45,
                }}
              />
              <span className={step.active ? "font-medium" : ""}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Proactive Choice Gate (Mail Edition Comparison) */}
      {isPausedChoice && onSelectBook && (
        <div
          className="mt-1 space-y-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="flex items-start gap-1.5 font-medium"
            style={{
              fontSize: "12.5px",
              lineHeight: 1.4,
              color: colors.surface.light.textPrimary,
            }}
          >
            <Warning
              size={15}
              weight="fill"
              className="mt-0.5 shrink-0"
              style={{ color: colors.orange.deep }}
            />
            <span>Adelphi lists two copies. Which one should I hold?</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectBook("85")}
              className="flex flex-col items-start text-left transition-transform hover:scale-[1.01]"
              style={{
                borderRadius: radius.chip,
                padding: "10px",
                backgroundColor: colors.surface.light.surface1,
                border: `1px solid ${colors.surface.light.borderHairline}`,
              }}
            >
              <span
                className="font-semibold"
                style={{ fontSize: "12px", color: colors.surface.light.textPrimary }}
              >
                £85 · 1918
              </span>
              <span
                className="mt-0.5 font-medium"
                style={{ fontSize: "11.5px", color: colors.surface.light.textPrimary }}
              >
                Reading Copy
              </span>
              <span
                className="mt-1.5"
                style={{
                  fontSize: "11px",
                  lineHeight: 1.35,
                  color: colors.surface.light.textMuted,
                }}
              >
                Torn fold-out diagram
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectBook("110")}
              className="flex flex-col items-start text-left transition-transform hover:scale-[1.01]"
              style={{
                borderRadius: radius.chip,
                padding: "10px",
                backgroundColor: colors.surface.light.surface1,
                border: `1.5px solid ${colors.orange.stroke}`,
              }}
            >
              <span
                className="font-semibold"
                style={{ fontSize: "12px", color: colors.surface.light.textPrimary }}
              >
                £110 · 1920
              </span>
              <span
                className="mt-0.5 font-medium"
                style={{ fontSize: "11.5px", color: colors.surface.light.textPrimary }}
              >
                Clean Plates
              </span>
              <span
                className="mt-0.5 inline-flex items-center gap-1 font-medium"
                style={{ fontSize: "10.5px", color: colors.orange.deep }}
              >
                <Star size={10} weight="fill" />
                <span>(Recommended)</span>
              </span>
              <span
                className="mt-1"
                style={{
                  fontSize: "11px",
                  lineHeight: 1.35,
                  color: colors.surface.light.textMuted,
                }}
              >
                All diagrams complete & intact
              </span>
            </button>
          </div>
        </div>
      )}
    </framerMotion.div>
  );
};