export type BridgeState =
  | "idle"
  | "selecting"
  | "listening"
  | "generating"
  | "generated"
  | "output-selected"
  | "placing"
  | "placed";

export type WindowId = "photos" | "obsidian" | "index";

export interface WindowMeta {
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  zIndex: number;
}

export interface GenerationHistoryEntry {
  id: string;
  prompt: string;
  title: string;
  description: string;
  timestamp: string;
  hasFormula: boolean;
  simplified: boolean;
}
