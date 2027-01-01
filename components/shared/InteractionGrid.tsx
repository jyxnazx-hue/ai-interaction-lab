import React, { useState } from "react";
import { ArrowClockwise, Moon, Sun } from "@phosphor-icons/react";
import { HAISurface, colors, radius, space } from "../../tokens";
import {
  AICursorSnippet,
  AudioWaveformSnippet,
  ErrorDismissSnippet,
  FluidSelectionSnippet,
  GeneratedFormSnippet,
  GeneratingFormSnippet,
  ImageNoiseMorphSnippet,
  StageLoopSnippet,
  TextRevealSnippet,
} from "./InteractionSnippets";

export const InteractionGrid: React.FC = () => {
  const [surface, setSurface] = useState<HAISurface>("light");
  const [replayKey, setReplayKey] = useState(0);
  const surf = colors.surface[surface];

  const cells = [
    { id: "01", title: "Fluid Selection", hint: "Hover / Click", node: <FluidSelectionSnippet surface={surface} replayKey={replayKey} /> },
    { id: "02", title: "AI Pointer Cursor", hint: "Move / Hold", node: <AICursorSnippet surface={surface} /> },
    { id: "03", title: "Audio Listen Waveform", hint: "Click / Mic", node: <AudioWaveformSnippet surface={surface} /> },
    { id: "04", title: "Generating Form", hint: "Morph / Pause", node: <GeneratingFormSnippet surface={surface} /> },
    { id: "05", title: "Generated Form", hint: "Click to replay", node: <GeneratedFormSnippet surface={surface} replayKey={replayKey} /> },
    { id: "06", title: "Image Noise Morph", hint: "Click to morph", node: <ImageNoiseMorphSnippet surface={surface} replayKey={replayKey} /> },
    { id: "07", title: "Text Reveal", hint: "Newsreader / Click", node: <TextRevealSnippet surface={surface} replayKey={replayKey} /> },
    { id: "08", title: "Error & Dismiss", hint: "Amber #BA7517", node: <ErrorDismissSnippet surface={surface} /> },
    { id: "09", title: "Stage Choreography", hint: "Auto-loop / Step", node: <StageLoopSnippet surface={surface} /> },
  ];

  return (
    <div
      data-hai-surface={surface}
      className="hai-scroll min-h-screen w-full"
      style={{
        padding: space[4],
        backgroundColor: surf.surface2,
        color: surf.textPrimary,
      }}
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[18px] font-semibold tracking-tight">
              HAI Motion & State System
            </h1>
            <p className="text-[12.5px]" style={{ color: surf.textMuted }}>
              Roboto Flex + Newsreader · Two-hue ramp · Singular interactive stages
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-medium"
              style={{
                borderRadius: radius.chip,
                padding: `7px ${space[2]}`,
                backgroundColor: colors.blue.fill,
                color: colors.blue.deep,
              }}
            >
              <ArrowClockwise size={13} weight="bold" />
              <span>Replay All</span>
            </button>

            <button
              type="button"
              onClick={() => setSurface((s) => (s === "light" ? "dark" : "light"))}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-medium"
              style={{
                borderRadius: radius.chip,
                padding: `7px ${space[2]}`,
                backgroundColor: surf.surface1,
                border: `1px solid ${surf.borderHairline}`,
              }}
            >
              {surface === "light" ? <Moon size={14} /> : <Sun size={14} />}
              <span className="capitalize">{surface}</span>
            </button>
          </div>
        </header>

        {/* Responsive Zero-Horizontal-Overflow Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cells.map((cell) => (
            <section
              key={cell.id}
              className="flex min-w-0 flex-col justify-between overflow-hidden"
              style={{
                height: "212px",
                borderRadius: radius.panel,
                padding: space[2],
                backgroundColor: surf.surface1,
                border: `1px solid ${surf.borderHairline}`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[12.5px] font-medium">
                  <span
                    className="font-mono text-[10.5px]"
                    style={{ color: surf.textMuted }}
                  >
                    {cell.id}
                  </span>
                  <span>{cell.title}</span>
                </span>
                <span
                  className="text-[10.5px]"
                  style={{ color: surf.textMuted }}
                >
                  {cell.hint}
                </span>
              </div>

              <div className="relative mt-2 flex flex-1 min-h-0 items-center justify-center overflow-hidden">
                {cell.node}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InteractionGrid;
