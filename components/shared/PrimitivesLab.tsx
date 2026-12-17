import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Sun,
  Moon,
  BoundingBox,
  TextT,
  Selection,
  Cursor,
  Microphone,
  Check,
} from "@phosphor-icons/react";
import {
  HAIState,
  HAISurface,
  colors,
  radius,
  space,
} from "../../tokens";
import {
  Point2D,
  SelectionRect,
  ShapeSelection,
  getMergedTextRects,
} from "./ShapeSelection";
import { HAICursor, HAICursorMode } from "./HAICursor";

const ALL_STATES: HAIState[] = [
  "idle",
  "selecting",
  "listening",
  "generating",
  "output",
  "dismissed",
  "error",
];

type SelectionDemoKind = "object" | "text" | "lasso" | "multi";

export const PrimitivesLab: React.FC = () => {
  const [surface, setSurface] = useState<HAISurface>("light");
  const [state, setState] = useState<HAIState>("selecting");
  const [kind, setKind] = useState<SelectionDemoKind>("object");
  const [hoverObj, setHoverObj] = useState(false);
  const [genProgress, setGenProgress] = useState(0.55);
  const [simAmp, setSimAmp] = useState(0.45);

  // Real text selection state
  const textBoxRef = useRef<HTMLDivElement | null>(null);
  const [textRects, setTextRects] = useState<SelectionRect[]>([
    { x: 24, y: 24, width: 320, height: 22, rx: 6 },
    { x: 24, y: 50, width: 215, height: 22, rx: 6 },
  ]);

  // Freehand lasso drawing state
  const lassoRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lassoPoints, setLassoPoints] = useState<Point2D[]>([
    { x: 110, y: 40 },
    { x: 240, y: 34 },
    { x: 295, y: 88 },
    { x: 255, y: 152 },
    { x: 135, y: 148 },
    { x: 88, y: 95 },
  ]);

  // AI Pointer Cursor arena state
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const [cursorMode, setCursorMode] = useState<HAICursorMode>("idle");
  const [cursorPos, setCursorPos] = useState<Point2D>({ x: 180, y: 105 });
  const [cursorHasSelection, setCursorHasSelection] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [tokenPos, setTokenPos] = useState<Point2D>({ x: 180, y: 105 });
  const [draggingToken, setDraggingToken] = useState(false);
  const [agentStep, setAgentStep] = useState(0);

  // Auto-play full state machine pipeline (idle -> selecting -> listening -> generating -> output)
  const runPipeline = () => {
    setState("idle");
    window.setTimeout(() => setState("selecting"), 200);
    window.setTimeout(() => setState("listening"), 950);
    window.setTimeout(() => {
      setState("generating");
      setGenProgress(0.2);
    }, 2300);
    window.setTimeout(() => setGenProgress(0.65), 2700);
    window.setTimeout(() => setGenProgress(0.9), 3100);
    window.setTimeout(() => {
      setGenProgress(1);
      setState("output");
    }, 3550);
  };

  // Fill hold radial progress while holding inside cursor arena
  useEffect(() => {
    if (!isHolding) {
      setHoldProgress(0);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 700);
      setHoldProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isHolding]);

  // Move agent cursor between two targets inside the arena
  useEffect(() => {
    if (cursorMode !== "agent") return;
    const pts = [
      { x: 140, y: 80 },
      { x: 340, y: 120 },
      { x: 240, y: 165 },
    ];
    const target = pts[agentStep % pts.length];
    setCursorPos(target);
    const timer = window.setInterval(() => {
      setAgentStep((s) => s + 1);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [cursorMode, agentStep]);

  const handleTextMouseUp = () => {
    if (!textBoxRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!textBoxRef.current.contains(range.commonAncestorContainer)) return;
    const merged = getMergedTextRects(range, textBoxRef.current);
    if (merged.length > 0) {
      setTextRects(merged);
      setState("selecting");
    }
  };

  const handleLassoDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lassoRef.current) return;
    const box = lassoRef.current.getBoundingClientRect();
    setIsDrawing(true);
    setLassoPoints([{ x: e.clientX - box.left, y: e.clientY - box.top }]);
    setState("selecting");
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleLassoMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawing || !lassoRef.current) return;
    const box = lassoRef.current.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    setLassoPoints((prev) => {
      const last = prev[prev.length - 1];
      if (last && Math.hypot(x - last.x, y - last.y) < 6) return prev;
      return [...prev, { x, y }];
    });
  };

  const handleArenaMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arenaRef.current || cursorMode === "agent") return;
    const box = arenaRef.current.getBoundingClientRect();
    const nx = Math.max(12, Math.min(box.width - 12, e.clientX - box.left));
    const ny = Math.max(12, Math.min(box.height - 12, e.clientY - box.top));
    setCursorPos({ x: nx, y: ny });
    if (draggingToken) {
      setTokenPos({ x: nx, y: ny });
    }
  };

  const surf = colors.surface[surface];

  return (
    <div
      data-hai-surface={surface}
      className="hai-scroll h-screen w-full"
      style={{
        padding: space[4],
        backgroundColor: surf.surface2,
        color: surf.textPrimary,
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Universal Primitives — 01 & 02
            </h1>
            <p style={{ fontSize: "13px", color: surf.textMuted }}>
              Fluid selection state · AI pointer cursor · Soft thin scrollbar
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={runPipeline}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium"
              style={{
                borderRadius: radius.chip,
                padding: `${space[1]} ${space[2]}`,
                fontSize: "12.5px",
                backgroundColor: colors.blue.fill,
                color: colors.blue.deep,
              }}
            >
              <Play size={13} weight="fill" />
              <span>Play Pipeline</span>
            </button>

            <button
              type="button"
              onClick={() => setSurface((s) => (s === "light" ? "dark" : "light"))}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium"
              style={{
                borderRadius: radius.chip,
                padding: `${space[1]} ${space[2]}`,
                fontSize: "12.5px",
                backgroundColor: surf.surface1,
                border: `1px solid ${surf.borderHairline}`,
              }}
            >
              {surface === "light" ? <Moon size={14} /> : <Sun size={14} />}
              <span className="capitalize">{surface}</span>
            </button>
          </div>
        </header>

        {/* SECTION 1: FLUID SELECTION STATE */}
        <section
          className="flex flex-col gap-4"
          style={{
            borderRadius: radius.panel,
            padding: space[3],
            backgroundColor: surf.surface1,
            border: `1px solid ${surf.borderHairline}`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">1. Fluid Selection State</h2>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "object", label: "Object", icon: BoundingBox },
                  { id: "text", label: "Text lines", icon: TextT },
                  { id: "lasso", label: "Freehand lasso", icon: Selection },
                  { id: "multi", label: "Multi-select", icon: Check },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = kind === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setKind(item.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-medium"
                    style={{
                      borderRadius: radius.chip,
                      padding: `5px ${space[1]}`,
                      fontSize: "12px",
                      backgroundColor: active ? colors.blue.fill : surf.surface2,
                      color: active ? colors.blue.deep : surf.textMuted,
                    }}
                  >
                    <Icon size={13} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7-State Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {ALL_STATES.map((st) => {
              const active = state === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setState(st)}
                  className="cursor-pointer font-medium capitalize"
                  style={{
                    borderRadius: radius.pill,
                    padding: `4px ${space[2]}`,
                    fontSize: "11.5px",
                    backgroundColor:
                      st === "error" && active
                        ? colors.error.stroke
                        : active
                        ? colors.orange.fill
                        : surf.surface2,
                    color:
                      st === "error" && active
                        ? "#FFFFFF"
                        : active
                        ? colors.orange.deep
                        : surf.textMuted,
                  }}
                >
                  {st}
                </button>
              );
            })}
          </div>

          {/* Contextual Sliders for Listening / Generating */}
          {(state === "listening" || state === "generating") && (
            <div
              className="flex flex-wrap items-center gap-6"
              style={{ fontSize: "12px", color: surf.textMuted }}
            >
              {state === "listening" && (
                <label className="flex items-center gap-2">
                  <Microphone size={13} />
                  <span>Simulated amplitude (data-hai-sim)</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={simAmp}
                    onChange={(e) => setSimAmp(Number(e.target.value))}
                  />
                  <span>{simAmp.toFixed(2)}</span>
                </label>
              )}
              {state === "generating" && (
                <label className="flex items-center gap-2">
                  <span>Generation progress</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={genProgress}
                    onChange={(e) => setGenProgress(Number(e.target.value))}
                  />
                  <span>{Math.round(genProgress * 100)}%</span>
                </label>
              )}
            </div>
          )}

          {/* Live Selection Surface */}
          <div
            className="relative flex min-h-52 items-center justify-center overflow-hidden"
            style={{
              borderRadius: radius.card,
              backgroundColor: surf.surface2,
              border: `1px solid ${surf.borderHairline}`,
            }}
          >
            {kind === "object" && (
              <div
                onMouseEnter={() => setHoverObj(true)}
                onMouseLeave={() => setHoverObj(false)}
                onClick={() =>
                  setState((s) => (s === "idle" ? "selecting" : "idle"))
                }
                className="relative cursor-pointer"
                style={{ padding: space[3] }}
              >
                <div
                  className="flex h-24 w-64 items-center justify-center font-medium"
                  style={{
                    borderRadius: radius.card,
                    backgroundColor: surf.surface1,
                    border: `1px solid ${surf.borderHairline}`,
                    fontSize: "13px",
                  }}
                >
                  Hover preview · Click to toggle
                </div>
                <ShapeSelection
                  state={state}
                  surface={surface}
                  hoverPreview={hoverObj && state === "idle"}
                  rects={[{ x: 24, y: 24, width: 256, height: 96, rx: 14 }]}
                  progress={genProgress}
                  amp={simAmp}
                  simulated={state === "listening"}
                  onRetry={() => setState("generating")}
                />
              </div>
            )}

            {kind === "text" && (
              <div
                ref={textBoxRef}
                onMouseUp={handleTextMouseUp}
                className="relative max-w-lg cursor-text select-text"
                style={{ padding: space[3], fontSize: "14px", lineHeight: 1.75 }}
              >
                Select any words across lines with your mouse. The outline merges
                real getClientRects() output so line wraps follow naturally
                instead of forming a blunt rectangle.
                <ShapeSelection
                  state={state}
                  surface={surface}
                  rects={textRects}
                  progress={genProgress}
                  amp={simAmp}
                  simulated={state === "listening"}
                  onRetry={() => setState("generating")}
                />
              </div>
            )}

            {kind === "lasso" && (
              <div
                ref={lassoRef}
                onPointerDown={handleLassoDown}
                onPointerMove={handleLassoMove}
                onPointerUp={() => setIsDrawing(false)}
                className="relative h-52 w-full cursor-crosshair touch-none"
                style={{ padding: space[2] }}
              >
                <div
                  className="pointer-events-none text-xs"
                  style={{ color: surf.textMuted }}
                >
                  Draw a freehand loop anywhere inside this frame
                </div>
                <ShapeSelection
                  state={state}
                  surface={surface}
                  freehandPoints={lassoPoints}
                  progress={genProgress}
                  amp={simAmp}
                  simulated={state === "listening"}
                  onRetry={() => setState("generating")}
                />
              </div>
            )}

            {kind === "multi" && (
              <div className="relative h-52 w-full max-w-xl">
                <div
                  className="absolute flex h-20 w-44 items-center justify-center font-medium"
                  style={{
                    left: "28px",
                    top: "64px",
                    borderRadius: radius.card,
                    fontSize: "12.5px",
                    backgroundColor: surf.surface1,
                    border: `1px solid ${surf.borderHairline}`,
                  }}
                >
                  Source A · Notes
                </div>
                <div
                  className="absolute flex h-20 w-44 items-center justify-center font-medium"
                  style={{
                    left: "320px",
                    top: "64px",
                    borderRadius: radius.card,
                    fontSize: "12.5px",
                    backgroundColor: surf.surface1,
                    border: `1px solid ${surf.borderHairline}`,
                  }}
                >
                  Source B · Slide
                </div>
                <ShapeSelection
                  state={state}
                  surface={surface}
                  rects={[
                    { x: 28, y: 64, width: 176, height: 80, rx: 14 },
                    { x: 320, y: 64, width: 176, height: 80, rx: 14 },
                  ]}
                  progress={genProgress}
                  amp={simAmp}
                  simulated={state === "listening"}
                  onRetry={() => setState("generating")}
                />
              </div>
            )}
          </div>
        </section>

        {/* SECTION 2: AI POINTER CURSOR */}
        <section
          className="flex flex-col gap-4"
          style={{
            borderRadius: radius.panel,
            padding: space[3],
            backgroundColor: surf.surface1,
            border: `1px solid ${surf.borderHairline}`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">2. AI Pointer Cursor</h2>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["idle", "holding", "dragging", "speaking", "agent"] as HAICursorMode[]).map(
                (m) => {
                  const active = cursorMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCursorMode(m)}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium capitalize"
                      style={{
                        borderRadius: radius.chip,
                        padding: `5px ${space[1]}`,
                        fontSize: "12px",
                        backgroundColor: active ? colors.blue.fill : surf.surface2,
                        color: active ? colors.blue.deep : surf.textMuted,
                      }}
                    >
                      <Cursor size={12} />
                      <span>{m}</span>
                    </button>
                  );
                }
              )}

              {cursorMode === "speaking" && (
                <label
                  className="ml-2 inline-flex items-center gap-1.5 text-xs"
                  style={{ color: surf.textMuted }}
                >
                  <input
                    type="checkbox"
                    checked={cursorHasSelection}
                    onChange={(e) => setCursorHasSelection(e.target.checked)}
                  />
                  <span>hasSelection</span>
                </label>
              )}
            </div>
          </div>

          {/* Cursor Interactive Arena */}
          <div
            ref={arenaRef}
            onPointerMove={handleArenaMove}
            onPointerDown={() => {
              if (cursorMode === "holding") setIsHolding(true);
            }}
            onPointerUp={() => {
              setIsHolding(false);
              setDraggingToken(false);
            }}
            onPointerLeave={() => {
              setIsHolding(false);
              setDraggingToken(false);
            }}
            className="relative h-56 w-full cursor-none overflow-hidden"
            style={{
              borderRadius: radius.card,
              backgroundColor: surf.surface2,
              border: `1px solid ${surf.borderHairline}`,
            }}
          >
            <div
              className="pointer-events-none p-4 text-xs"
              style={{ color: surf.textMuted }}
            >
              {cursorMode === "idle" && "Move pointer inside — 10px solid dot in blue fill"}
              {cursorMode === "holding" && "Press and hold anywhere to fill the radial ring 0 → 1"}
              {cursorMode === "dragging" &&
                "Drag the pill around — 24px comet tail rotates with real velocity"}
              {cursorMode === "speaking" &&
                (cursorHasSelection
                  ? "Ring intentionally hidden because a selection already owns listening"
                  : "Speaking ring pulses from amp prop (use slider above in listening state)")}
              {cursorMode === "agent" &&
                "Level 5 scoped agent cursor using the same 10px dot with haiGradient fill"}
            </div>

            {cursorMode === "dragging" && (
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingToken(true);
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 font-medium"
                style={{
                  left: `${tokenPos.x}px`,
                  top: `${tokenPos.y}px`,
                  borderRadius: radius.pill,
                  padding: `6px ${space[2]}`,
                  fontSize: "12px",
                  backgroundColor: surf.surface1,
                  border: `1px solid ${colors.orange.stroke}`,
                }}
              >
                Drag me
              </div>
            )}

            <HAICursor
              scoped
              x={cursorPos.x}
              y={cursorPos.y}
              mode={cursorMode}
              state={cursorMode === "speaking" ? "listening" : "idle"}
              surface={surface}
              progress={cursorMode === "holding" ? holdProgress : 0.72}
              amp={simAmp}
              hasSelection={cursorHasSelection}
              agentLabel={
                cursorMode === "agent" ? "Writing quote 2/3" : undefined
              }
              simulated={cursorMode === "speaking"}
            />
          </div>
        </section>
      </div>
    </div>
  );
};