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
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 290, damping: 28 }}
      className="flex h-[680px] w-[760px] flex-col overflow-hidden rounded-2xl border border-black/15 bg-white shadow-[0_32px_72px_-16px_rgba(15,23,42,0.38)]"
    >
      {/* Gmail Header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-black/[0.07] bg-[#F6F8FC] px-4">
        <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#1F1F1F]">
          <MailAppIcon size={19} needsChoice={needsChoice} />
          <span>Gmail</span>
        </div>

        <div className="hidden h-7 w-64 items-center rounded-full bg-[#EAF1FB] px-3 text-[11px] text-[#444746] md:flex">
          Search mail
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-[11px] font-medium text-[#5F6368] hover:bg-black/5"
        >
          Close
        </button>
      </div>

      {/* Pause Gate / Sent Banner */}
      <div
        className={`flex shrink-0 items-center justify-between border-b px-4 py-2 text-[11px] font-medium ${
          needsChoice
            ? "border-[#BA7517]/20 bg-[#FDF3E3] text-[#9A5F10]"
            : "border-[#1E6A43]/15 bg-[#EAF4EE] text-[#1E6A43]"
        }`}
      >
        <span>
          {needsChoice
            ? "Agent Decision / Pause Gate: Found 2 editions matching \"Kaye's 1918 survey\" — waiting for your pick."
            : `Updated draft → Sent hold request (£${choice} edition) to Adelphi Books.`}
        </span>
      </div>

      {/* Gmail Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left Rail */}
        <aside className="flex w-[164px] shrink-0 flex-col gap-1 border-r border-black/[0.06] bg-[#F6F8FC] p-3 text-[11.5px] text-[#444746]">
          <div className="mb-2 inline-flex w-fit items-center rounded-xl bg-[#C2E7FF] px-4 py-2 text-[11.5px] font-semibold text-[#001D35]">
            Compose
          </div>
          <div className="rounded-full bg-[#D3E3FD] px-3 py-1.5 font-semibold text-[#041E49]">
            Inbox
          </div>
          <div className="rounded-full px-3 py-1.5">Starred</div>
          <div className="rounded-full px-3 py-1.5">Sent</div>
          <div className="rounded-full px-3 py-1.5">Drafts</div>
        </aside>

        {/* Thread & Live Compose Area */}
        <div className="flex flex-1 flex-col justify-between overflow-hidden bg-white p-6">
          <div className="space-y-4">
            {/* Incoming Thread Message */}
            <div className="rounded-xl border border-black/[0.07] bg-[#F8FAFC] p-4">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-semibold text-[#1F1F1F]">
                  Adelphi Rare Books {"<orders@adelphibooks.co.uk>"}Adelphi Rare Books {"<orders@adelphibooks.co.uk>"}
                </span>
                <span className="text-[10.5px] text-[#5F6368]">10:42 AM</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[#3C4043]">
                Hello — we currently have two copies of Kaye's 1918 survey in stock: a{" "}
                <strong>£85 reading copy</strong> (minor tear on folding diagram) and a{" "}
                <strong>£110 clean-plates copy</strong>. Let us know which you'd like us to hold for Lay.
              </p>
            </div>

            {/* Live AI Reply Composer */}
            <div className="overflow-hidden rounded-xl border border-black/10 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)]">
              <div className="border-b border-black/[0.06] bg-[#F2F6FC] px-4 py-2 text-[11.5px] font-semibold text-[#1F1F1F]">
                Hold Request — Kaye (1918) Survey
              </div>
              <div className="divide-y divide-black/[0.06] px-4 text-[11.5px]">
                <div className="flex gap-2 py-2">
                  <span className="w-12 text-[#5F6368]">To</span>
                  <span className="font-medium text-[#1F1F1F]">orders@adelphibooks.co.uk</span>
                </div>
                <div className="py-3.5 text-[12.5px] leading-relaxed text-[#202124]">
                  {draftBody}
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between border-t border-black/[0.06] bg-[#FAFBFD] px-4 py-3">
                {needsChoice ? (
                  <div className="flex w-full items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectChoice("85")}
                      className="flex-1 rounded-full border border-[#DADCE0] bg-white px-4 py-1.5 text-[11.5px] font-semibold text-[#1F1F1F] hover:bg-[#F1F3F4]"
                    >
                      Hold £85 · Reading Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectChoice("110")}
                      className="flex-1 rounded-full bg-[#0B57D0] px-4 py-1.5 text-[11.5px] font-semibold text-white hover:opacity-95"
                    >
                      Hold £110 · Clean Plates ★
                    </button>
                  </div>
                ) : (
                  <div className="flex w-full items-center justify-between text-[11.5px]">
                    <span className="font-semibold text-[#1E6A43]">
                      ✓ Sent to orders@adelphibooks.co.uk
                    </span>
                    <span className="text-[#5F6368]">Just now</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};