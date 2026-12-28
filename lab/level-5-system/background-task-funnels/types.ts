import { HAIState } from "../../../tokens";

export type TaskAppId = "calendar" | "notion" | "mail";

export type TaskStatus = "done" | "working" | "needs_choice";

export type FunnelMode = "collapsed" | "minimal" | "expanded";

export type MailChoice = "85" | "110" | null;

export interface TaskTileItem {
  id: TaskAppId;
  appName: string;
  status: TaskStatus;
  statusLabel: string;
  preview: string;
}