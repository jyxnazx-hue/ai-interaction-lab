import React from "react";
import { motion as framerMotion } from "framer-motion";
import {
  FileText,
  BookOpen,
  Quotes,
  CheckCircle,
  Hash,
  FolderOpen,
} from "@phosphor-icons/react";
import {
  HAIState,
  colors,
  haiGradient,
  motion,
  radius,
  space,
} from "../../../tokens";
import { HAICursor } from "../../../components/shared/HAICursor";
import { ReferenceChip } from "../../../components/shared/ReferenceChip";

export interface NotionAppPreviewProps {
  /** Normalized tick 0..100 for Notion task */
  tick: number;
  haiState: HAIState;
}

const QUOTES = [
  {
    page: "p. 114",
    section: "Part I · The Body",
    text: "The body is our general medium for having a world; spatiality is not a geometric container but an enacted field of action.",
  },
  {
    page: "p. 129",
    section: "Part I · Habit & Instruments",
    text: "A tool ceases to be an external object once habit incorporates it into the reach of our perceptual field.",
  },
  {
    page: "p. 142",
    section: "Part II · Attention",
    text: "Attention does not merely illuminate pre-existing data; it structures the figure against an indeterminate ground.",
  },
];

export const NotionAppPreview: React.FC<NotionAppPreviewProps> = ({
  tick,
  haiState,
}) => {
  // 0..16: Navigating sidebar & opening Chapter 3 page
  // 17..43: Typing quote 1 of 3
  // 44..70: Typing quote 2 of 3
  // 71..94: Typing quote 3 of 3
  // 95..100: Saved & committed
  const isNavigating = tick < 17;
  const completedCount =
    tick < 44 ? 0 : tick < 71 ? 1 : tick < 95 ? 2 : 3;

  const activeIdx = Math.min(2, completedCount);
  const blockStart = activeIdx === 0 ? 17 : activeIdx === 1 ? 44 : 71;
  const blockDuration = 24;
  const charRatio = Math.max(
    0,
    Math.min(1, (tick - blockStart) / blockDuration)
  );
  const activeTypedText =
    completedCount < 3 && !isNavigating
      ? QUOTES[activeIdx].text.slice(
          0,
          Math.floor(QUOTES[activeIdx].text.length * charRatio)
        )
      : "";

  let cursorX = 110;
  let cursorY = 185;
  let cursorLabel = "Opening Philosophy Ch. 3";
  if (!isNavigating && completedCount < 3) {
    cursorX = 340 + Math.round(charRatio * 180);
    cursorY = completedCount === 0 ? 318 : completedCount === 1 ? 426 : 532;
    cursorLabel = `Typing quote ${completedCount + 1} of 3`;
  }

  return (
    <div
      data-hai-surface="light"
      data-hai-state={haiState}
      className="relative flex h-full w-full overflow-hidden"
      style={{
        backgroundColor: colors.surface.light.surface1,
        color: colors.surface.light.textPrimary,
      }}
    >
      {/* Live Agent Cursor */}
      <HAICursor
        x={cursorX}
        y={cursorY}
        mode="agent"
        state={haiState}
        surface="light"
        progress={tick / 100}
        agentLabel={cursorLabel}
        clicking={tick >= 12 && tick <= 16}
        visible={tick < 96}
      />

      {/* Left Notion Workspace Sidebar */}
      <aside
        className="hidden w-56 shrink-0 flex-col justify-between border-r md:flex"
        style={{
          padding: space[2],
          backgroundColor: colors.surface.light.surface2,
          borderColor: colors.surface.light.borderHairline,
        }}
      >
        <div>
          <div
            className="mb-4 flex items-center gap-2 font-semibold"
            style={{ fontSize: "13px" }}
          >
            <span
              className="flex h-5 w-5 items-center justify-center rounded-sm font-bold"
              style={{
                backgroundColor: colors.surface.light.textPrimary,
                color: colors.surface.light.surface1,
                fontSize: "11px",
              }}
            >
              N
            </span>
            <span>Research Workspace</span>
          </div>

          <div
            className="mb-1.5 px-2 font-semibold uppercase tracking-wider"
            style={{
              fontSize: "10.5px",
              color: colors.surface.light.textMuted,
            }}
          >
            Philosophy 402
          </div>

          <div className="space-y-1" style={{ fontSize: "12.5px" }}>
            <div
              className="flex items-center gap-2 px-2 py-1.5"
              style={{ color: colors.surface.light.textMuted }}
            >
              <FolderOpen size={14} />
              <span>Course Syllabus</span>
            </div>
            <div
              className="flex items-center gap-2 px-2 py-1.5"
              style={{ color: colors.surface.light.textMuted }}
            >
              <BookOpen size={14} />
              <span>Ch. 1–2 Synthesis</span>
            </div>
            <div
              className="flex items-center gap-2 px-2 py-1.5 font-medium"
              style={{
                borderRadius: radius.chip,
                backgroundColor: isNavigating
                  ? colors.blue.fill
                  : colors.surface.light.surface1,
                color: colors.surface.light.textPrimary,
                border: `1px solid ${colors.surface.light.borderHairline}`,
              }}
            >
              <FileText size={14} weight="duotone" />
              <span className="truncate">Ch. 3 Highlights</span>
            </div>
          </div>
        </div>

        <div
          style={{
            borderRadius: radius.chip,
            padding: "10px",
            fontSize: "11px",
            backgroundColor: colors.surface.light.surface1,
            border: `1px solid ${colors.surface.light.borderHairline}`,
            color: colors.surface.light.textMuted,
          }}
        >
          Extracting from{" "}
          <strong style={{ color: colors.surface.light.textPrimary }}>
            Chapter_3_Highlights.pdf
          </strong>
        </div>
      </aside>

      {/* Main Notion Document Page */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Breadcrumb Bar */}
        <div
          className="flex items-center justify-between border-b"
          style={{
            padding: `12px ${space[3]}`,
            borderColor: colors.surface.light.borderHairline,
            fontSize: "12px",
          }}
        >
          <div
            className="flex items-center gap-1.5"
            style={{ color: colors.surface.light.textMuted }}
          >
            <span>Philosophy 402</span>
            <span>/</span>
            <span>Reading Notes</span>
            <span>/</span>
            <span
              className="font-medium"
              style={{ color: colors.surface.light.textPrimary }}
            >
              Chapter 3 — Highlighted Quotes
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1 font-medium"
            style={{
              borderRadius: radius.pill,
              padding: `2px ${space[1]}`,
              fontSize: "11px",
              backgroundColor:
                completedCount === 3 ? colors.orange.fill : colors.blue.fill,
              color:
                completedCount === 3 ? colors.orange.deep : colors.blue.deep,
            }}
          >
            {completedCount === 3
              ? "3 quotes filed"
              : `Filing ${Math.min(3, completedCount + 1)} of 3`}
          </span>
        </div>

        {/* Document Content Canvas */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ padding: `${space[4]} ${space[5]}` }}
        >
          <div className="mx-auto max-w-160">
            <h1
              className="font-semibold tracking-tight"
              style={{ fontSize: "24px", marginBottom: space[2] }}
            >
              Chapter 3 — Highlighted Quotes
            </h1>

            {/* Notion Page Properties Table */}
            <div
              className="mb-6 grid grid-cols-[120px_1fr] gap-y-2 border-y py-3"
              style={{
                borderColor: colors.surface.light.borderHairline,
                fontSize: "12.5px",
              }}
            >
              <span style={{ color: colors.surface.light.textMuted }}>
                Author
              </span>
              <span className="font-medium">Maurice Merleau-Ponty</span>

              <span style={{ color: colors.surface.light.textMuted }}>
                Source File
              </span>
              <div>
                <ReferenceChip
                  sourceType="document"
                  label="Chapter_3_Highlights.pdf"
                  surface="light"
                />
              </div>

              <span style={{ color: colors.surface.light.textMuted }}>
                Citations
              </span>
              <span className="font-medium">
                {completedCount === 3
                  ? "p. 114, p. 129, p. 142"
                  : "Indexing page numbers..."}
              </span>
            </div>

            {/* Quote Callout Blocks */}
            <div className="space-y-3">
              {QUOTES.slice(0, completedCount).map((q, idx) => (
                <framerMotion.div
                  key={q.page}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={motion.snap}
                  style={{
                    borderRadius: radius.card,
                    padding: space[2],
                    backgroundColor: colors.surface.light.surface2,
                    border: `1px solid ${colors.surface.light.borderHairline}`,
                  }}
                >
                  <div
                    className="mb-1.5 flex items-center justify-between"
                    style={{ fontSize: "11.5px" }}
                  >
                    <span
                      className="inline-flex items-center gap-1.5 font-medium"
                      style={{ color: colors.surface.light.textMuted }}
                    >
                      <Quotes size={13} weight="fill" />
                      <span>
                        Quote {idx + 1} · {q.section}
                      </span>
                    </span>
                    <span
                      className="inline-flex items-center gap-1 font-semibold"
                      style={{
                        borderRadius: radius.chip,
                        padding: `2px ${space[1]}`,
                        backgroundColor: colors.orange.fill,
                        color: colors.orange.deep,
                      }}
                    >
                      <Hash size={11} />
                      <span>{q.page}</span>
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: "13.5px",
                      lineHeight: 1.55,
                      color: colors.surface.light.textPrimary,
                    }}
                  >
                    “{q.text}”
                  </p>
                </framerMotion.div>
              ))}

              {/* Actively Streaming Block with Live Caret */}
              {!isNavigating && completedCount < 3 && (
                <div
                  style={{
                    borderRadius: radius.card,
                    padding: space[2],
                    backgroundColor: colors.surface.light.surface1,
                    border: `1.5px solid ${haiGradient(
                      0.35 + completedCount * 0.25,
                      "stroke",
                      "light"
                    )}`,
                  }}
                >
                  <div
                    className="mb-1.5 flex items-center justify-between"
                    style={{ fontSize: "11.5px" }}
                  >
                    <span
                      className="inline-flex items-center gap-1.5 font-medium"
                      style={{ color: colors.blue.deep }}
                    >
                      <Quotes size={13} weight="fill" />
                      <span>
                        Quote {activeIdx + 1} · {QUOTES[activeIdx].section}
                      </span>
                    </span>
                    <span
                      className="font-semibold"
                      style={{
                        borderRadius: radius.chip,
                        padding: `2px ${space[1]}`,
                        backgroundColor: colors.blue.fill,
                        color: colors.blue.deep,
                      }}
                    >
                      {QUOTES[activeIdx].page}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: "13.5px",
                      lineHeight: 1.55,
                      color: colors.surface.light.textPrimary,
                    }}
                  >
                    “{activeTypedText}
                    <span
                      className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse"
                      style={{ backgroundColor: colors.blue.deep }}
                    />
                  </p>
                </div>
              )}

              {completedCount === 3 && (
                <div
                  className="flex items-center gap-2 pt-2 font-medium"
                  style={{ fontSize: "12px", color: colors.orange.deep }}
                >
                  <CheckCircle size={15} weight="fill" />
                  <span>All 3 highlights synced with page citations.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};