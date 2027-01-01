import React, { useState } from "react";
import {
  HAIState,
  HAISurface,
  colors,
  haiGradient,
  radius,
  space,
} from "../../tokens";
import { HAICursor } from "./HAICursor";
import { ShapeSelection } from "./ShapeSelection";
import { ReferenceChip } from "./ReferenceChip";
import { LiveCaption } from "./LiveCaption";

const ALL_STATES: HAIState[] = [
  "idle",
  "selecting",
  "listening",
  "generating",
  "output",
  "dismissed",
  "error",
];

const StateCard: React.FC<{ state: HAIState; surface: HAISurface }> = ({
  state,
  surface,
}) => {
  const [retryCount, setRetryCount] = useState(0);

  return (
    <div
      data-hai-surface={surface}
      data-hai-state={state}
      className="relative flex flex-col justify-between overflow-hidden"
      style={{
        minHeight: "190px",
        borderRadius: radius.card,
        padding: space[2],
        backgroundColor: colors.surface[surface].surface1,
        border: `1px solid ${colors.surface[surface].borderHairline}`,
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="font-semibold uppercase tracking-wider"
          style={{ fontSize: "11px", color: colors.surface[surface].textMuted }}
        >
          {state}
        </span>
        <span
          style={{
            width: "8px",
            height: "8px",
            borderRadius: radius.pill,
            backgroundColor:
              state === "error"
                ? colors.error.stroke
                : haiGradient(
                    state === "output" ? 1 : state === "generating" ? 0.75 : 0.2,
                    "deep",
                    surface
                  ),
          }}
        />
      </div>

      {/* Target Box with ShapeSelection */}
      <div className="relative my-3 flex items-center justify-center py-4">
        <div
          className="px-4 py-2 text-center font-medium"
          style={{
            borderRadius: radius.chip,
            fontSize: "13px",
            backgroundColor: colors.surface[surface].surface2,
            color: colors.surface[surface].textPrimary,
          }}
        >
          Chapter 3 Highlighted Notes
        </div>

        <ShapeSelection
          key={`${state}-${retryCount}`}
          state={state}
          surface={surface}
          rects={[{ x: 36, y: 12, width: 204, height: 36, rx: 8 }]}
          progress={state === "generating" ? 0.7 : 1}
          amp={state === "listening" ? 0.65 : 0}
          onRetry={() => setRetryCount((c) => c + 1)}
        />
      </div>

      {/* Footer Chips & Caption Preview */}
      <div className="flex flex-wrap items-center gap-2">
        {state === "listening" ? (
          <LiveCaption
            listening
            final="File these quotes"
            interim="in Notion..."
            surface={surface}
          />
        ) : (
          <ReferenceChip
            sourceType="document"
            label="Chapter_3.pdf"
            surface={surface}
          />
        )}
      </div>
    </div>
  );
};

export const StatesGallery: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  return (
    <div
      className="min-h-screen w-full overflow-y-auto"
      style={{ padding: space[4], backgroundColor: "#0F1117", color: "#FFFFFF" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">HAI Universal States & Tokens</h1>
            <p className="mt-1 text-sm opacity-65">
              All 7 HAIState values verified across light-surface and dark-surface scopes
            </p>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="font-medium"
              style={{
                borderRadius: radius.chip,
                padding: `${space[1]} ${space[2]}`,
                backgroundColor: colors.blue.fill,
                color: colors.blue.deep,
                fontSize: "13px",
              }}
            >
              Back to Prototype
            </button>
          )}
        </div>

        {(["light", "dark"] as HAISurface[]).map((surface) => (
          <section key={surface} className="mb-10">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest opacity-70">
              data-hai-surface="{surface}"
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ALL_STATES.map((st) => (
                <StateCard key={st} state={st} surface={surface} />
              ))}
            </div>
          </section>
        ))}

        {/* Cursor Modes Strip */}
        <section className="relative h-24 rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="text-xs uppercase tracking-wider opacity-60">
            HAICursor Modes (idle · holding · dragging · speaking · agent)
          </span>
          <HAICursor x={110} y={640} mode="idle" />
          <HAICursor x={240} y={640} mode="holding" progress={0.68} />
          <HAICursor x={380} y={640} mode="dragging" />
          <HAICursor x={520} y={640} mode="speaking" amp={0.7} />
          <HAICursor
            x={670}
            y={640}
            mode="agent"
            progress={0.85}
            agentLabel="Writing quote 2/3"
          />
        </section>
      </div>
    </div>
  );
};
