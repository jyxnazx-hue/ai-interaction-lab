import React from "react";
import { motion as framerMotion } from "framer-motion";
import {
  EnvelopeSimple,
  Tray,
  PaperPlaneTilt,
  Archive,
  Warning,
  CheckCircle,
  Star,
} from "@phosphor-icons/react";
import {
  HAIState,
  colors,
  haiGradient,
  motion,
  radius,
  space,
} from "../../../tokens";
import { HAICursor } from "../../../components/shared/HAICursor";
import { BookChoice } from "./types";

export interface MailAppPreviewProps {
  /** Normalized tick 0..100 prior to choice */
  tick: number;
  /** Post-choice tick 0..40 after user selects edition */
  postChoiceTick: number;
  bookChoice: BookChoice;
  haiState: HAIState;
  onSelectBook: (choice: "85" | "110") => void;
}

export const MailAppPreview: React.FC<MailAppPreviewProps> = ({
  tick,
  postChoiceTick,
  bookChoice,
  haiState,
  onSelectBook,
}) => {
  const isSearching = tick < 28;
  const isPaused = tick >= 46 && !bookChoice;
  const isSending = Boolean(bookChoice) && postChoiceTick < 26;
  const isSent = Boolean(bookChoice) && postChoiceTick >= 26;

  const fullChosenLine =
    bookChoice === "110"
      ? "Please place a 48-hour hold on the £110 (1920 Clean Plates) edition with all diagrams complete & intact."
      : bookChoice === "85"
      ? "Please place a 48-hour hold on the £85 (1918 Reading Copy) edition."
      : "";

  const postRatio = Math.max(0, Math.min(1, postChoiceTick / 20));
  const typedChosenLine = isSent
    ? fullChosenLine
    : fullChosenLine.slice(0, Math.floor(fullChosenLine.length * postRatio));

  let cursorX = 240;
  let cursorY = 165;
  let cursorLabel = "Opening Adelphi catalog";
  let cursorClicking = false;

  if (isSearching) {
    cursorX = 250;
    cursorY = 175;
    cursorLabel = "Checking Adelphi catalog";
  } else if (isPaused) {
    cursorX = 560;
    cursorY = 445;
    cursorLabel = "Waiting on edition choice";
  } else if (isSending) {
    if (postChoiceTick < 21) {
      cursorX = 590;
      cursorY = 472;
      cursorLabel = `Drafting £${bookChoice} hold request`;
    } else {
      cursorX = 768;
      cursorY = 548;
      cursorLabel = "Clicking Send";
      cursorClicking = true;
    }
  }

  return (
    <div
      data-hai-surface="light"
      data-hai-state={haiState}
      className="relative flex h-full w-full overflow-hidden"
      style={{
        backgroundColor: colors.surface.light.surface1,
        color: colors.surface.light.textPrimary,
      }}
    >
      {/* Live Agent Cursor */}
      <HAICursor
        x={cursorX}
        y={cursorY}
        mode="agent"
        state={haiState}
        surface="light"
        progress={isSent ? 1 : isSending ? 0.85 : tick / 100}
        agentLabel={cursorLabel}
        clicking={cursorClicking}
        visible={!isSent}
      />

      {/* Left Webmail Rail */}
      <aside
        className="hidden w-46 shrink-0 flex-col justify-between border-r md:flex"
        style={{
          padding: space[2],
          backgroundColor: colors.surface.light.surface2,
          borderColor: colors.surface.light.borderHairline,
        }}
      >
        <div className="space-y-1" style={{ fontSize: "12.5px" }}>
          <div
            className="mb-3 flex items-center gap-2 px-2 font-semibold"
            style={{ fontSize: "13px" }}
          >
            <EnvelopeSimple size={16} weight="duotone" />
            <span>Academic Mail</span>
          </div>

          <div
            className="flex items-center justify-between px-2.5 py-1.5 font-medium"
            style={{
              borderRadius: radius.chip,
              backgroundColor: colors.surface.light.surface1,
              border: `1px solid ${colors.surface.light.borderHairline}`,
            }}
          >
            <span className="inline-flex items-center gap-2">
              <Tray size={14} />
              <span>Inbox</span>
            </span>
            <span style={{ fontSize: "11px", color: colors.blue.deep }}>3</span>
          </div>

          <div
            className="flex items-center gap-2 px-2.5 py-1.5"
            style={{
              borderRadius: radius.chip,
              backgroundColor: isSent ? colors.orange.fill : "transparent",
              color: isSent
                ? colors.orange.deep
                : colors.surface.light.textMuted,
            }}
          >
            <PaperPlaneTilt size={14} />
            <span>Sent</span>
          </div>

          <div
            className="flex items-center gap-2 px-2.5 py-1.5"
            style={{ color: colors.surface.light.textMuted }}
          >
            <Archive size={14} />
            <span>Rare Books</span>
          </div>
        </div>

        <div
          style={{
            borderRadius: radius.chip,
            padding: "10px",
            fontSize: "11px",
            backgroundColor: colors.surface.light.surface1,
            border: `1px solid ${colors.surface.light.borderHairline}`,
            color: colors.surface.light.textMuted,
          }}
        >
          Connected:{" "}
          <strong style={{ color: colors.surface.light.textPrimary }}>
            adelphibooks.co.uk
          </strong>
        </div>
      </aside>

      {/* Thread List Column */}
      <div
        className="hidden w-59 shrink-0 flex-col border-r lg:flex"
        style={{ borderColor: colors.surface.light.borderHairline }}
      >
        <div
          className="border-b font-semibold"
          style={{
            padding: `12px ${space[2]}`,
            fontSize: "13px",
            borderColor: colors.surface.light.borderHairline,
          }}
        >
          Inbox · Rare Books
        </div>

        <div
          className="divide-y"
          style={{ borderColor: colors.surface.light.borderHairline }}
        >
          <div
            style={{
              padding: space[2],
              backgroundColor: colors.surface.light.surface2,
              borderLeft: `3px solid ${
                isSent ? colors.orange.deep : colors.blue.deep
              }`,
            }}
          >
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-semibold">Adelphi Rare Books</span>
              <span style={{ color: colors.surface.light.textMuted }}>
                9:42 AM
              </span>
            </div>
            <div className="mt-0.5 truncate text-[12px] font-medium">
              Re: Kaye’s 1918/1920 Survey
            </div>
            <div
              className="mt-0.5 line-clamp-2 text-[11px]"
              style={{ color: colors.surface.light.textMuted }}
            >
              We currently hold two copies in our London catalog...
            </div>
          </div>

          <div style={{ padding: space[2], opacity: 0.65 }}>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-medium">Bodleian Desk</span>
              <span style={{ color: colors.surface.light.textMuted }}>
                Yesterday
              </span>
            </div>
            <div className="mt-0.5 truncate text-[12px]">
              Reading Room Pass Renewal
            </div>
          </div>
        </div>
      </div>

      {/* Message Thread & Agent Reply Composer */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div
          className="flex items-center justify-between border-b"
          style={{
            padding: `12px ${space[3]}`,
            borderColor: colors.surface.light.borderHairline,
          }}
        >
          <div>
            <h2 className="font-semibold" style={{ fontSize: "15px" }}>
              Re: Kaye’s 1918/1920 Survey — Catalog Availability
            </h2>
            <span
              style={{
                fontSize: "11.5px",
                color: colors.surface.light.textMuted,
              }}
            >
              Adelphi Rare Books {"<orders@adelphibooks.co.uk>"}
            </span>
          </div>

          <span
            className="font-medium"
            style={{
              borderRadius: radius.pill,
              padding: `2px ${space[1]}`,
              fontSize: "11px",
              backgroundColor: isSent
                ? colors.orange.fill
                : isPaused
                ? colors.orange.fill
                : colors.blue.fill,
              color: isSent
                ? colors.orange.deep
                : isPaused
                ? colors.orange.deep
                : colors.blue.deep,
            }}
          >
            {isSent
              ? "Hold request sent"
              : isPaused
              ? "Paused for your choice"
              : "Preparing reply"}
          </span>
        </div>

        <div className="flex-1 space-y-4" style={{ padding: space[3] }}>
          {/* Incoming Vendor Email */}
          <div
            style={{
              borderRadius: radius.card,
              padding: space[2],
              backgroundColor: colors.surface.light.surface2,
              border: `1px solid ${colors.surface.light.borderHairline}`,
              fontSize: "13px",
              lineHeight: 1.5,
            }}
          >
            <p className="mb-2">Dear Researcher,</p>
            <p className="mb-3">
              We checked our catalog for Kaye’s survey and have two copies
              available for immediate 48-hour hold:
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div
                style={{
                  borderRadius: radius.chip,
                  padding: "10px",
                  backgroundColor: colors.surface.light.surface1,
                  border: `1px solid ${colors.surface.light.borderHairline}`,
                  fontSize: "12px",
                }}
              >
                <div className="font-semibold">£85 · 1918 Reading Copy</div>
                <div style={{ color: colors.surface.light.textMuted }}>
                  Torn fold-out diagram, sound binding.
                </div>
              </div>
              <div
                style={{
                  borderRadius: radius.chip,
                  padding: "10px",
                  backgroundColor: colors.surface.light.surface1,
                  border: `1px solid ${colors.surface.light.borderHairline}`,
                  fontSize: "12px",
                }}
              >
                <div className="font-semibold">£110 · 1920 Clean Plates</div>
                <div style={{ color: colors.surface.light.textMuted }}>
                  All diagrams complete & intact.
                </div>
              </div>
            </div>
          </div>

          {/* Agent Inline Reply Composer */}
          {tick >= 26 && (
            <framerMotion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={motion.reveal}
              style={{
                borderRadius: radius.card,
                padding: space[2],
                backgroundColor: colors.surface.light.surface1,
                border: `1.5px solid ${
                  isSent
                    ? colors.orange.stroke
                    : haiGradient(0.55, "stroke", "light")
                }`,
              }}
            >
              <div
                className="mb-2 flex items-center justify-between border-b pb-2"
                style={{
                  borderColor: colors.surface.light.borderHairline,
                  fontSize: "12px",
                }}
              >
                <span>
                  <span style={{ color: colors.surface.light.textMuted }}>
                    To:{" "}
                  </span>
                  <strong>orders@adelphibooks.co.uk</strong>
                </span>
                <span style={{ color: colors.surface.light.textMuted }}>
                  Agent Draft
                </span>
              </div>

              <div
                className="space-y-2"
                style={{ fontSize: "13px", lineHeight: 1.55 }}
              >
                <p>Hello Adelphi Books,</p>

                {!bookChoice ? (
                  <div
                    className="flex flex-col gap-2"
                    style={{
                      borderRadius: radius.chip,
                      padding: space[2],
                      backgroundColor: colors.orange.fill,
                      border: `1px solid ${colors.orange.stroke}`,
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 font-medium"
                      style={{ fontSize: "12px", color: colors.orange.deep }}
                    >
                      <Warning size={14} weight="fill" />
                      <span>
                        Agent paused — choose which edition to insert:
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectBook("85")}
                        className="font-medium transition-transform hover:scale-[1.02]"
                        style={{
                          borderRadius: radius.chip,
                          padding: `6px ${space[2]}`,
                          fontSize: "12px",
                          backgroundColor: colors.surface.light.surface1,
                          border: `1px solid ${colors.surface.light.borderHairline}`,
                        }}
                      >
                        Hold £85 · 1918 Reading Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectBook("110")}
                        className="inline-flex items-center gap-1 font-semibold transition-transform hover:scale-[1.02]"
                        style={{
                          borderRadius: radius.chip,
                          padding: `6px ${space[2]}`,
                          fontSize: "12px",
                          backgroundColor: colors.orange.deep,
                          color: "#FFFFFF",
                        }}
                      >
                        <Star size={12} weight="fill" />
                        <span>Hold £110 · 1920 Clean Plates</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="font-medium">
                    {typedChosenLine}
                    {!isSent && (
                      <span
                        className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse"
                        style={{ backgroundColor: colors.orange.deep }}
                      />
                    )}
                  </p>
                )}

                <p>Thank you.</p>
              </div>

              <div className="mt-4 flex items-center justify-end">
                <div
                  className="inline-flex items-center gap-1.5 font-medium"
                  style={{
                    borderRadius: radius.pill,
                    padding: `6px ${space[2]}`,
                    fontSize: "12px",
                    backgroundColor: isSent
                      ? colors.orange.deep
                      : bookChoice
                      ? colors.blue.deep
                      : colors.surface.light.surface2,
                    color:
                      isSent || bookChoice
                        ? "#FFFFFF"
                        : colors.surface.light.textMuted,
                  }}
                >
                  {isSent ? (
                    <>
                      <CheckCircle size={14} weight="fill" />
                      <span>Sent Hold Request</span>
                    </>
                  ) : (
                    <>
                      <PaperPlaneTilt size={14} weight="fill" />
                      <span>Send</span>
                    </>
                  )}
                </div>
              </div>
            </framerMotion.div>
          )}
        </div>
      </div>
    </div>
  );
};