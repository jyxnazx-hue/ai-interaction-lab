import React from "react";
import { motion } from "framer-motion";
import { MailAppIcon } from "./AppIcons";
import type { MailChoice } from "./types";

interface MailAppPreviewProps {
  choice: MailChoice;
  onSelectChoice: (choice: "85" | "110") => void;
  onClose: () => void;
}

export const MailAppPreview: React.FC<MailAppPreviewProps> = ({
  choice,
  onSelectChoice,
  onClose,
}) => {
  const needsChoice = choice === null;

  const draftBody =
    choice === "110"
      ? "Hi Adelphi team, please hold the £110 Clean Plates copy of Kaye's 1918 survey for Lay. I can pick it up this week."
      : choice === "85"
      ? "Hi Adelphi team, please hold the £85 Reading Copy (torn diagram) of Kaye's 1918 survey for Lay. I can pick it up this week."
      : "Hi Adelphi team, I'd like to place a hold on your copy of Kaye's 1918 survey for Lay. Could you confirm which copy is available: [awaiting choice]?";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="flex w-[560px] flex-col overflow-hidden rounded-xl border border-black/15 bg-white shadow-[0_28px_64px_-16px_rgba(15,23,42,0.32)]"
    >
      {/* Window Bar */}
      <div className="flex h-10 items-center justify-between border-b border-black/[0.06] bg-[#F8FAFC] px-3.5">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0F172A]">
          <MailAppIcon size={18} needsChoice={needsChoice} />
          <span>Mail · Draft Hold Request</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-0.5 text-[11px] font-medium text-[#64748B] hover:bg-black/5"
        >
          Close
        </button>
      </div>

      {/* Pause Gate / Sent Banner */}
      <div
        className={`flex items-center justify-between border-b px-4 py-2.5 text-[11px] font-medium ${
          needsChoice
            ? "border-[#BA7517]/20 bg-[#FDF3E3] text-[#9A5F10]"
            : "border-[#1E6A43]/15 bg-[#EAF4EE] text-[#1E6A43]"
        }`}
      >
        <span>
          {needsChoice
            ? "Agent Decision / Pause Gate: 2 editions match — waiting for your pick before sending."
            : `Updated draft → Sent hold request (£${choice} edition) to Adelphi Books.`}
        </span>
      </div>

      {/* Email Headers */}
      <div className="divide-y divide-black/[0.06] border-b border-black/[0.06] px-5 text-[11.5px]">
        <div className="flex gap-2 py-2">
          <span className="w-14 text-[#64748B]">To</span>
          <span className="font-medium text-[#0F172A]">orders@adelphibooks.co.uk</span>
        </div>
        <div className="flex gap-2 py-2">
          <span className="w-14 text-[#64748B]">Subject</span>
          <span className="font-medium text-[#0F172A]">
            Hold Request — Kaye (1918) Survey
          </span>
        </div>
      </div>

      {/* Draft Body */}
      <div className="space-y-4 p-5">
        <p className="rounded-lg border border-black/[0.06] bg-[#FAFBFD] p-3.5 text-[12.5px] leading-relaxed text-[#1E293B]">
          {draftBody}
        </p>

        {/* Inline Choice Picker inside preview */}
        {needsChoice && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectChoice("85")}
              className="flex-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Hold £85 Reading Copy
            </button>
            <button
              type="button"
              onClick={() => onSelectChoice("110")}
              className="flex-1 rounded-lg bg-[#2F5FC4] px-3 py-2 text-[11.5px] font-semibold text-white hover:opacity-95"
            >
              Hold £110 Clean Plates ★
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};