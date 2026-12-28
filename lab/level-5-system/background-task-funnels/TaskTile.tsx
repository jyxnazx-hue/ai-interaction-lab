import React from "react";
import { motion } from "framer-motion";
import { CalendarAppIcon, MailAppIcon, NotionAppIcon } from "./AppIcons";
import type { MailChoice, TaskTileItem } from "./types";

interface TaskTileProps {
  item: TaskTileItem;
  isActivePreview: boolean;
  mailChoice: MailChoice;
  onSelectMailChoice: (choice: "85" | "110") => void;
  onOpenPreview: () => void;
}

export const TaskTile: React.FC<TaskTileProps> = ({
  item,
  isActivePreview,
  mailChoice,
  onSelectMailChoice,
  onOpenPreview,
}) => {
  const isMailNeedsChoice = item.id === "mail" && item.status === "needs_choice";
  const hoverBorder = isMailNeedsChoice
    ? "rgba(186, 117, 23, 0.45)"
    : "rgba(47, 95, 196, 0.3)";

  const renderIcon = () => {
    if (item.id === "calendar") return <CalendarAppIcon size={20} />;
    if (item.id === "notion") return <NotionAppIcon size={20} />;
    return <MailAppIcon size={20} needsChoice={isMailNeedsChoice} />;
  };

  const renderPill = () => {
    if (item.status === "done") {
      return (
        <span className="rounded-full bg-[#EAF4EE] px-2 py-0.5 text-[10px] font-semibold text-[#1E6A43]">
          Done
        </span>
      );
    }
    if (item.status === "working") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#2452A8]">
          <motion.span
            className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]"
            animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.15, 0.85] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          />
          {item.statusLabel}
        </span>
      );
    }
    return (
      <span className="rounded-full bg-[#FDF3E3] px-2 py-0.5 text-[10px] font-semibold text-[#9A5F10]">
        Needs choice
      </span>
    );
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={onOpenPreview}
      whileHover={{ borderColor: hoverBorder, y: -1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className={`group relative flex w-full flex-col gap-2 rounded-2xl border bg-white/95 p-3.5 text-left transition-shadow ${
        isActivePreview
          ? "border-[#2F5FC4]/45 shadow-[0_8px_22px_-10px_rgba(47,95,196,0.22)]"
          : "border-black/[0.06] shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:shadow-[0_10px_24px_-12px_rgba(15,23,42,0.14)]"
      }`}
    >
      {/* Subtle Open window ↗ pill on hover */}
      <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-black/[0.08] bg-white px-2 py-0.5 text-[9.5px] font-semibold text-[#2F5FC4] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100">
        Open window ↗
      </span>

      {/* Header Row */}
      <div className="flex items-center justify-between transition-[padding] group-hover:pr-24">
        <div className="flex items-center gap-2">
          {renderIcon()}
          <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#111827]">
            {item.appName}
          </span>
        </div>
        <div className="transition-opacity duration-150 group-hover:opacity-0">
          {renderPill()}
        </div>
      </div>

      {/* Preview sentence */}
      <p className="text-[12px] leading-relaxed text-[#374151]">
        {item.preview}
      </p>

      {/* Inline Decision Choices — Mail */}
      {item.id === "mail" && (
        <div
          className="mt-0.5 space-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectMailChoice("85")}
              className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                mailChoice === "85"
                  ? "border-[#BA7517] bg-[#FDF3E3]/80"
                  : "border-black/[0.08] bg-[#F8FAFC] hover:bg-[#F1F5F9]"
              }`}
            >
              <span className="text-[11px] font-semibold text-[#111827]">
                £85 · Reading Copy
              </span>
              <span className="text-[10px] text-[#6B7280]">Torn diagram</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMailChoice("110")}
              className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                mailChoice === "110"
                  ? "border-[#2F5FC4] bg-[#EBF3FF]"
                  : "border-[#2F5FC4]/40 bg-[#F5F9FF] hover:bg-[#EBF3FF]"
              }`}
            >
              <span className="text-[11px] font-semibold text-[#0F2D66]">
                £110 · Clean Plates
              </span>
              <span className="text-[10px] text-[#2F5FC4]">★ Recommended</span>
            </button>
          </div>
          {!mailChoice && (
            <div className="text-[10.5px] font-medium text-[#9A5F10]">
              Paused for your choice
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};