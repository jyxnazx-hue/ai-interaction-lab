import { HAIState } from "../../../tokens";

export type AppId = "calendar" | "notion" | "mail";
export type BookChoice = "85" | "110" | null;

export interface DroppedFile {
  id: string;
  name: string;
  size: string;
  sourceType: "audio" | "document";
}

export interface AgentStepLog {
  id: string;
  label: string;
  done: boolean;
  active: boolean;
}

export interface TaskRuntimeState {
  id: AppId;
  title: string;
  haiState: HAIState;
  progress: number; // 0..1
  headline: string;
  subline: string;
  steps: AgentStepLog[];
  needsUserChoice?: boolean;
}