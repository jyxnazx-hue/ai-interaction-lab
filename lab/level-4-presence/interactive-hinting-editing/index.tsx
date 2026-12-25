import React, { useState } from "react";
import { AIPointerProvider } from "../../../components/shared/AIPointer";

/**
 * Edit any UI label, panel title, page name, or placeholder text right here.
 */
export const CANVAS_LABELS = {
  brand: "COMIC-STUDIO",
  issueTitle: "Issue #02: Rise of the Dough",
  spreadLabel: "Spread: P.04 - P.05",
  statusLabel: "Co-Drafting",
  exportLabel: "Export",

  layersPanelTitle: "Layers",
  storyboardTitle: "Comic Story Board Panel",
  storyboardSubtitle:
    "Select a tool above to sketch panels, drop speech bubbles, or co-draft with AI.",

  storyStripTitle: "Story Strip",
  addPageLabel: "+ Add Page",

  tabs: ["Assets", "Dialogue", "Data Sheet"] as const,
  pages: [
    { id: "p5", label: "Page 05", state: "done" as const },
    { id: "p6", label: "Page 06", state: "done" as const },
    { id: "p7", label: "Page 07", state: "active" as const },
    { id: "p8", label: "Page 08", state: "drafting" as const },
  ],
  layers: [
    { id: "l1", name: "Panel 01 — Establishing Shot", type: "frame", visible: true, locked: false },
    { id: "l2", name: "Speech Bubble — Baker", type: "text", visible: true, locked: false },
    { id: "l3", name: "Foreground Character", type: "art", visible: true, locked: false },
    { id: "l4", name: "Background Bakery Sketch", type: "ai", visible: true, locked: false },
    { id: "l5", name: "Perspective Grid", type: "grid", visible: false, locked: true },
  ],
  dialogueEntries: [
    { speaker: "Baker (P.07)", line: "The oven's been humming since four in the morning…" },
    { speaker: "Apprentice", line: "Did the sourdough starter double again?" },
  ],
  assetItems: [
    { id: "a1", name: "Brick Oven Ref", tag: "Prop" },
    { id: "a2", name: "Baker Turnaround", tag: "Char" },
    { id: "a3", name: "Flour Dust Brush", tag: "FX" },
    { id: "a4", name: "Halftone Shade", tag: "Tone" },
  ],
};

type ToolId =
  | "select"
  | "panel"
  | "brush"
  | "pen"
  | "bubble"
  | "text"
  | "ai-draft"
  | "hand";

const TOOLBAR_ITEMS: { id: ToolId; label: string; shortcut: string; icon: React.ReactNode }[] = [
  {
    id: "select",
    label: "Select",
    shortcut: "V",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.2 2.4l9.6 4.4-4.2 1.4-1.4 4.2L3.2 2.4Z" />
      </svg>
    ),
  },
  {
    id: "panel",
    label: "Comic Panel",
    shortcut: "F",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.2" y="2.5" width="11.6" height="11" rx="1.8" />
        <path d="M2.2 8h11.6" />
        <path d="M8 8v5.5" />
      </svg>
    ),
  },
  {
    id: "brush",
    label: "Brush",
    shortcut: "B",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.5 2.5a1.8 1.8 0 0 1 1 2.4L8 10.4 5.6 8l5.5-5.5a1.8 1.8 0 0 1 1.4 0Z" />
        <path d="M5.6 8C3.8 8.3 2.5 9.8 2.5 11.8c0 .8-.3 1.4-.3 1.4s2 .3 3.4-.7c1-.7 1.4-1.7 1.4-2.1" />
      </svg>
    ),
  },
  {
    id: "pen",
    label: "Vector Pen",
    shortcut: "P",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2.2l4.2 6.8L8 13.8 3.8 9 8 2.2Z" />
        <path d="M8 2.2v5" />
        <circle cx="8" cy="8.2" r="1.2" />
      </svg>
    ),
  },
  {
    id: "bubble",
    label: "Speech Bubble",
    shortcut: "S",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3.5h10a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H7.2L4 14v-2H3a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 3 3.5Z" />
      </svg>
    ),
  },
  {
    id: "text",
    label: "Lettering",
    shortcut: "T",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.2 4V2.8h9.6V4" />
        <path d="M8 2.8v10.4" />
        <path d="M6 13.2h4" />
      </svg>
    ),
  },
  {
    id: "ai-draft",
    label: "AI Co-Draft",
    shortcut: "A",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 1.8l1.6 4.2 4.2 1.6-4.2 1.6L8 13.4 6.4 9.2 2.2 7.6l4.2-1.6L8 1.8Z" />
      </svg>
    ),
  },
  {
    id: "hand",
    label: "Pan",
    shortcut: "H",
    icon: (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5.5 8V3.8a1 1 0 1 1 2 0V7" />
        <path d="M7.5 7V2.8a1 1 0 1 1 2 0V7" />
        <path d="M9.5 7V4a1 1 0 1 1 2 0v4.2" />
        <path d="M11.5 7.5a1 1 0 1 1 2 0v2.2a4.3 4.3 0 0 1-4.3 4.3H7.4a3.5 3.5 0 0 1-3-1.7L2.6 9.2a1 1 0 0 1 1.7-1l1.2 1.6" />
      </svg>
    ),
  },
];

export const CoCreationCanvas: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolId>("select");
  const [activeTab, setActiveTab] = useState<(typeof CANVAS_LABELS.tabs)[number]>("Assets");
  const [activePageId, setActivePageId] = useState("p7");
  const [selectedLayerId, setSelectedLayerId] = useState("l1");
  const [layers, setLayers] = useState(CANVAS_LABELS.layers);
  const [zoom, setZoom] = useState(100);

  const toggleVisibility = (id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l))
    );
  };

  return (
    <AIPointerProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-[#222222] text-[#F5F5F5]">
        {/* Top Studio Bar */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#2D2D2D] px-4">
          <div className="flex items-center gap-3 text-[12.5px]">
            <div className="flex items-center gap-1.5 font-semibold tracking-wide text-[#CADCF9]">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 1.5l1.6 4.4 4.4 1.6-4.4 1.6L8 13.5 6.4 9.1 2 7.5l4.4-1.6L8 1.5Z" />
              </svg>
              <span>{CANVAS_LABELS.brand}</span>
            </div>

            <span className="h-3.5 w-px bg-white/15" />

            <span className="font-medium text-[#F5F5F5]/90">
              {CANVAS_LABELS.issueTitle}
            </span>

            <button
              type="button"
              className="flex items-center gap-1 rounded-md bg-white/[0.06] px-2.5 py-1 text-[11.5px] text-[#F5F5F5]/80 transition-colors hover:bg-white/[0.11]"
            >
              <span>{CANVAS_LABELS.spreadLabel}</span>
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 4.5l3 3 3-3" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2.5 text-[12px]">
            <div className="flex items-center gap-1 rounded-md bg-white/[0.06] px-2 py-1 text-[#F5F5F5]/80">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(50, z - 10))}
                className="px-1 hover:text-white"
              >
                −
              </button>
              <span className="min-w-[38px] text-center tabular-nums">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(200, z + 10))}
                className="px-1 hover:text-white"
              >
                +
              </button>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-[#CADCF9]/35 bg-[#CADCF9]/15 px-3 py-1 text-[11.5px] font-medium text-[#CADCF9]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#CADCF9]" />
              <span>{CANVAS_LABELS.statusLabel}</span>
            </div>

            <button
              type="button"
              className="rounded-md bg-[#CADCF9] px-3 py-1 text-[12px] font-semibold text-[#0F2D66] transition-opacity hover:opacity-90"
            >
              {CANVAS_LABELS.exportLabel}
            </button>
          </div>
        </header>

        {/* Main 3-Column Workspace */}
        <div className="flex min-h-0 flex-1">
          {/* Left Panel: Layers */}
          <aside className="flex w-60 shrink-0 flex-col border-r border-white/[0.08] bg-[#2D2D2D]">
            <div className="flex h-10 items-center justify-between border-b border-white/[0.06] px-3.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#F5F5F5]/60">
                {CANVAS_LABELS.layersPanelTitle}
              </span>
              <button
                type="button"
                title="Add layer"
                className="flex h-5 w-5 items-center justify-center rounded text-[#F5F5F5]/60 hover:bg-white/10 hover:text-white"
              >
                +
              </button>
            </div>

            <div className="flex-1 space-y-0.5 overflow-y-auto p-2">
              {layers.map((layer) => {
                const selected = layer.id === selectedLayerId;
                return (
                  <div
                    key={layer.id}
                    onClick={() => setSelectedLayerId(layer.id)}
                    className={`group flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[12px] transition-colors ${
                      selected
                        ? "bg-[#CADCF9]/20 text-[#CADCF9]"
                        : "text-[#F5F5F5]/80 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="shrink-0 opacity-75">
                      {layer.type === "ai" ? (
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M8 2l1.4 3.8L13.2 7l-3.8 1.4L8 12.2 6.6 8.4 2.8 7l3.8-1.2L8 2Z" />
                        </svg>
                      ) : layer.type === "text" ? (
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M3 4h10M8 4v9" />
                        </svg>
                      ) : (
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
                        </svg>
                      )}
                    </span>

                    <span className={`flex-1 truncate ${!layer.visible ? "opacity-40 line-through" : ""}`}>
                      {layer.name}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVisibility(layer.id);
                      }}
                      className="opacity-45 transition-opacity hover:opacity-100"
                      title={layer.visible ? "Hide layer" : "Show layer"}
                    >
                      {layer.visible ? (
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                          <path d="M1.8 8s2.4-4 6.2-4 6.2 4 6.2 4-2.4 4-6.2 4-6.2-4-6.2-4Z" />
                          <circle cx="8" cy="8" r="1.6" />
                        </svg>
                      ) : (
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                          <path d="M2.5 2.5l11 11" />
                          <path d="M6.4 4.3A6.5 6.5 0 0 1 8 4c3.8 0 6.2 4 6.2 4a11 11 0 0 1-1.6 2.1" />
                        </svg>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Center Canvas Stage */}
          <main className="relative flex min-w-0 flex-1 flex-col items-center justify-between bg-[#222222] px-6 py-4">
            {/* Floating Toolbar with Undo/Redo & Active Tool Indicator */}
            <div className="flex items-center gap-1 rounded-xl border border-white/[0.09] bg-[#2D2D2D]/95 p-1.5 shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)] backdrop-blur">
              <button
                type="button"
                title="Undo (Ctrl+Z)"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#F5F5F5]/70 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5.5 4L2.5 7l3 3" />
                  <path d="M2.5 7h7a3.5 3.5 0 1 1 0 7H8" />
                </svg>
              </button>
              <button
                type="button"
                title="Redo (Ctrl+Y)"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#F5F5F5]/70 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.5 4l3 3-3 3" />
                  <path d="M13.5 7h-7a3.5 3.5 0 1 0 0 7H8" />
                </svg>
              </button>

              <span className="mx-1 h-5 w-px bg-white/10" />

              {TOOLBAR_ITEMS.map((tool) => {
                const isActive = activeTool === tool.id;
                const isAI = tool.id === "ai-draft";
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTool(tool.id)}
                    title={`${tool.label} (${tool.shortcut})`}
                    className={`relative flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-medium transition-all ${
                      isActive
                        ? "bg-[#CADCF9] text-[#0F2D66] shadow-sm"
                        : isAI
                        ? "text-[#CADCF9] hover:bg-[#CADCF9]/15"
                        : "text-[#F5F5F5]/75 hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    {tool.icon}
                    {isActive && <span>{tool.label}</span>}
                  </button>
                );
              })}
            </div>

            {/* Comic Story Board Panel */}
            <div className="my-4 flex w-full max-w-3xl flex-1 items-center justify-center">
              <div
                className="flex h-full max-h-[520px] w-full flex-col items-center justify-center rounded-xl border border-white/[0.09] bg-[#3A3A3A] p-8 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] transition-transform duration-200"
                style={{ transform: `scale(${zoom / 100})` }}
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#CADCF9]/25 bg-[#CADCF9]/10 text-[#CADCF9]">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2.5" y="3" width="15" height="14" rx="2" />
                    <path d="M2.5 10h15" />
                    <path d="M10 10v7" />
                  </svg>
                </div>
                <h2 className="text-[16px] font-medium text-[#F5F5F5]">
                  {CANVAS_LABELS.storyboardTitle}
                </h2>
                <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-[#F5F5F5]/55">
                  {CANVAS_LABELS.storyboardSubtitle}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-[11px] text-[#CADCF9]">
                  <span>Active tool:</span>
                  <span className="font-semibold">
                    {TOOLBAR_ITEMS.find((t) => t.id === activeTool)?.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-1" />
          </main>

          {/* Right Panel: Assets / Dialogue / Data Sheet */}
          <aside className="flex w-72 shrink-0 flex-col border-l border-white/[0.08] bg-[#2D2D2D]">
            <div className="flex h-10 items-center border-b border-white/[0.06] px-2">
              {CANVAS_LABELS.tabs.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`relative flex-1 rounded-md py-1.5 text-[11.5px] font-medium transition-colors ${
                      active
                        ? "bg-white/[0.09] text-[#F5F5F5]"
                        : "text-[#F5F5F5]/50 hover:text-[#F5F5F5]/80"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {activeTab === "Assets" && (
                <div className="grid grid-cols-2 gap-2.5">
                  {CANVAS_LABELS.assetItems.map((asset) => (
                    <div
                      key={asset.id}
                      className="group cursor-pointer rounded-lg border border-white/[0.06] bg-[#3A3A3A] p-2 transition-colors hover:border-[#CADCF9]/45"
                    >
                      <div className="mb-2 flex h-16 items-center justify-center rounded-md bg-black/20 text-[10.5px] uppercase tracking-wider text-[#F5F5F5]/35">
                        {asset.tag}
                      </div>
                      <p className="truncate text-[11.5px] text-[#F5F5F5]/85">
                        {asset.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "Dialogue" && (
                <div className="space-y-2.5">
                  {CANVAS_LABELS.dialogueEntries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-white/[0.06] bg-[#3A3A3A] p-3"
                    >
                      <div className="mb-1 text-[11px] font-semibold text-[#CADCF9]">
                        {entry.speaker}
                      </div>
                      <p className="text-[12px] leading-relaxed text-[#F5F5F5]/80">
                        “{entry.line}”
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "Data Sheet" && (
                <div className="space-y-2 text-[12px]">
                  <div className="flex justify-between rounded-md bg-[#3A3A3A] px-3 py-2">
                    <span className="text-[#F5F5F5]/55">Dimensions</span>
                    <span className="tabular-nums text-[#F5F5F5]/90">1440 × 1024 px</span>
                  </div>
                  <div className="flex justify-between rounded-md bg-[#3A3A3A] px-3 py-2">
                    <span className="text-[#F5F5F5]/55">Active Spread</span>
                    <span className="text-[#F5F5F5]/90">{CANVAS_LABELS.spreadLabel}</span>
                  </div>
                  <div className="flex justify-between rounded-md bg-[#3A3A3A] px-3 py-2">
                    <span className="text-[#F5F5F5]/55">Status</span>
                    <span className="text-[#CADCF9]">{CANVAS_LABELS.statusLabel}</span>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Bottom Story Strip */}
        <footer className="flex h-11 shrink-0 items-center justify-between border-t border-white/[0.08] bg-[#2D2D2D] px-4 text-[12px]">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-[#F5F5F5]/50">
              {CANVAS_LABELS.storyStripTitle}:
            </span>

            {CANVAS_LABELS.pages.map((page) => {
              const isActive = page.id === activePageId;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setActivePageId(page.id)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] transition-colors ${
                    isActive
                      ? "bg-[#CADCF9]/20 font-medium text-[#CADCF9]"
                      : "text-[#F5F5F5]/70 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <span>{page.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#CADCF9]" />
                  )}
                  {!isActive && page.state === "drafting" && (
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" className="text-[#CADCF9]/80">
                      <path d="M8 1.5l1.6 4.4 4.4 1.6-4.4 1.6L8 13.5 6.4 9.1 2 7.5l4.4-1.6L8 1.5Z" />
                    </svg>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              className="ml-1 rounded-md border border-dashed border-white/20 px-2.5 py-1 text-[11.5px] text-[#F5F5F5]/70 transition-colors hover:border-[#CADCF9]/50 hover:text-[#CADCF9]"
            >
              {CANVAS_LABELS.addPageLabel}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11.5px] text-[#F5F5F5]/65">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5L14 14" />
            </svg>
            <span className="tabular-nums">{zoom}%</span>
          </div>
        </footer>
      </div>
    </AIPointerProvider>
  );
};

export default CoCreationCanvas;

