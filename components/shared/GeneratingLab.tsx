import React, { useEffect, useState } from "react";
import { AIPointerProvider } from "./AIPointer";
import { GeneratingImage, GeneratingText } from "./GeneratingOutput";

const SAMPLE_IMAGE = "/idle-state/astrolabe-figure.png";
const SAMPLE_TEXT =
  "The sweeping secant chord converges smoothly onto the tangent line at the apogee, showing how medieval astronomers approximated instantaneous motion across narrowing intervals of time.";

export const GeneratingLab: React.FC = () => {
  const [generating, setGenerating] = useState(true);
  const [runKey, setRunKey] = useState(0);

  const replay = () => {
    setGenerating(true);
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    if (!generating) return;
    const timer = window.setTimeout(() => {
      setGenerating(false);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [generating, runKey]);

  return (
    <AIPointerProvider>
      <main
        className="flex min-h-screen w-full flex-col items-center justify-center px-6 py-12 md:px-12"
        style={{ backgroundColor: "var(--hai-bg)" }}
      >
        <div className="w-full max-w-5xl">
          {/* Minimal header controls */}
          <div className="mb-8 flex items-center justify-between">
            <span
              className="text-[12px] font-medium uppercase tracking-[0.08em]"
              style={{ color: "rgba(15, 45, 102, 0.5)" }}
            >
              Generating Output Lab
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGenerating((g) => !g)}
                className="rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors"
                style={{
                  backgroundColor: "rgba(202, 220, 249, 0.45)",
                  color: "#0F2D66",
                }}
              >
                {generating ? "Resolve now" : "Show generating"}
              </button>

              <button
                type="button"
                onClick={replay}
                className="rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "#0F2D66",
                  color: "#FFFFFF",
                }}
              >
                Replay
              </button>
            </div>
          </div>

          {/* Side-by-side Image & Text generating states */}
          <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
            <GeneratingImage
              generating={generating}
              src={SAMPLE_IMAGE}
              alt="Astrolabe study"
              caption="Rendering astrolabe study…"
              className="w-full"
            />

            <div key={runKey}>
              <GeneratingText
                generating={generating}
                text={SAMPLE_TEXT}
                wordDelayMs={65}
              />
            </div>
          </div>
        </div>
      </main>
    </AIPointerProvider>
  );
};

export default GeneratingLab;