import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MailChoice, TaskTileItem } from "./types";

interface TaskTileProps {
  item: TaskTileItem;
  /** Current single-line sub-agent rolling thought/action */
  subAgentLine: string;
  /** Whether this sub-agent is still actively working */
  isWorking: boolean;
  isActivePreview: boolean;
  mailChoice: MailChoice;
  onSelectMailChoice: (choice: "85" | "110") => void;
  onOpenPreview: () => void;
}

export const TaskTile: React.FC<TaskTileProps> = ({
  item,
  subAgentLine,
  isWorking,
  isActivePreview,
  mailChoice,
  onSelectMailChoice,
  onOpenPreview,
}) => {
  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={onOpenPreview}
      whileHover={{ y: -1, backgroundColor: "rgba(255, 255, 255, 0.92)" }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`flex w-full flex-col gap-2 rounded-[18px] px-4 py-3.5 text-left transition-colors ${
        isActivePreview
          ? "bg-white/95 shadow-[0_6px_20px_-8px_rgba(15,23,42,0.12)]"
          : "bg-white/75 hover:shadow-[0_6px_18px_-8px_rgba(15,23,42,0.1)]"
      }`}
    >
      {/* Top row: uppercase app label + single-line rolling sub-agent status */}
      <div className="flex items-center justify-between gap-3">
        <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.06em] text-[#3F3F46]">
          {item.appName}
        </span>

        <div className="relative h-4 flex-1 overflow-hidden text-right">
          <AnimatePresence mode="wait">
            <motion.span
              key={subAgentLine}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`block truncate font-mono text-[10px] ${
                isWorking ? "text-[#2563EB]" : "text-[#71717A]"
              }`}
            >
              {subAgentLine}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Operational task description */}
      <p className="text-[12.5px] leading-[1.45] text-[#18181B]">
        {item.id === "mail" && !mailChoice ? (
          <>
            <span className="mr-1.5 text-[#CA8A04]">▲</span>
            {item.preview}
          </>
        ) : (
          item.preview
        )}
      </p>

      {/* Inline Decision Choices — Mail */}
      {item.id === "mail" && (
        <div
          className="mt-1 space-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSelectMailChoice("85")}
              className={`rounded-xl px-3.5 py-2.5 text-left text-[12px] leading-snug transition-colors ${
                mailChoice === "85"
                  ? "bg-[#E4E4E8] font-medium text-[#111827] ring-1 ring-[#111827]/20"
                  : "bg-white text-[#18181B] shadow-[0_1px_4px_rgba(15,23,42,0.06)] hover:bg-[#F4F4F5]"
              }`}
            >
              £85 · Reading Copy (Torn diagram)
            </button>

            <button
              type="button"
              onClick={() => onSelectMailChoice("110")}
              className={`rounded-xl px-3.5 py-2.5 text-left text-[12px] leading-snug transition-colors ${
                mailChoice === "110"
                  ? "bg-[#E4E4E8] font-medium text-[#111827] ring-1 ring-[#111827]/20"
                  : "bg-white text-[#18181B] shadow-[0_1px_4px_rgba(15,23,42,0.06)] hover:bg-[#F4F4F5]"
              }`}
            >
              £110 · Clean Plates ★ (Recommended)
            </button>
          </div>

          {!mailChoice && (
            <div className="text-[11px] text-[#52525B]">
              Paused for your choice
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};