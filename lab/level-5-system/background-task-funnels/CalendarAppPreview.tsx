import React from "react";
import { motion as framerMotion } from "framer-motion";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  MapPin,
  Check,
  Plus,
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

export interface CalendarAppPreviewProps {
  /** Normalized tick 0..100 for Calendar task */
  tick: number;
  haiState: HAIState;
}

const DAYS = [
  { key: "mon", label: "MON", date: "14" },
  { key: "tue", label: "TUE", date: "15", isToday: true },
  { key: "wed", label: "WED", date: "16" },
  { key: "thu", label: "THU", date: "17" },
  { key: "fri", label: "FRI", date: "18" },
];

const HOURS = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"];

export const CalendarAppPreview: React.FC<CalendarAppPreviewProps> = ({
  tick,
  haiState,
}) => {
  // Timeline breakdown (0..100):
  // 0..22: Parsing 14-min audio memo dates
  // 23..56: Agent navigates to WED 16 10:00 AM, drags 1.5h block, types details, clicks Save
  // 57..88: Agent navigates to FRI 18 2:30 PM, drags 1.5h block, types details, clicks Save
  // 89..100: Completed & settled
  const isParsing = tick < 23;
  const isBlockingEvt1 = tick >= 23 && tick < 57;
  const evt1Committed = tick >= 57;

  const isBlockingEvt2 = tick >= 57 && tick < 89;
  const evt2Committed = tick >= 89;

  // Typing progress inside Event 1 popover (tick 32..50)
  const evt1TitleFull = "Guest Lecture: Embodied Cognition";
  const evt1RoomFull = "Auditorium B · Prof. Kaye";
  const evt1TypeRatio = Math.max(0, Math.min(1, (tick - 32) / 16));
  const evt1TypedTitle = evt1Committed
    ? evt1TitleFull
    : evt1TitleFull.slice(0, Math.floor(evt1TitleFull.length * evt1TypeRatio));
  const evt1TypedRoom = evt1Committed
    ? evt1RoomFull
    : evt1RoomFull.slice(
        0,
        Math.floor(evt1RoomFull.length * Math.max(0, (tick - 40) / 10))
      );

  // Typing progress inside Event 2 popover (tick 64..82)
  const evt2TitleFull = "Seminar: Spatial Interfaces Review";
  const evt2RoomFull = "Design Lab 4";
  const evt2TypeRatio = Math.max(0, Math.min(1, (tick - 64) / 16));
  const evt2TypedTitle = evt2Committed
    ? evt2TitleFull
    : evt2TitleFull.slice(0, Math.floor(evt2TitleFull.length * evt2TypeRatio));
  const evt2TypedRoom = evt2Committed
    ? evt2RoomFull
    : evt2RoomFull.slice(
        0,
        Math.floor(evt2RoomFull.length * Math.max(0, (tick - 72) / 10))
      );

  // Agent cursor coordinates within the Calendar workspace
  let cursorX = 340;
  let cursorY = 140;
  let cursorLabel = "Scanning audio timestamps";
  let cursorClicking = false;

  if (isParsing) {
    cursorX = 290;
    cursorY = 128;
    cursorLabel = "Extracting 2 dates from memo";
  } else if (isBlockingEvt1) {
    if (tick < 31) {
      cursorX = 520;
      cursorY = 235;
      cursorLabel = "Time-blocking Wed 10:00–11:30";
      cursorClicking = tick >= 25 && tick <= 28;
    } else if (tick < 51) {
      cursorX = 635;
      cursorY = 278;
      cursorLabel = "Adding lecture title & room";
    } else {
      cursorX = 724;
      cursorY = 362;
      cursorLabel = "Saving event";
      cursorClicking = true;
    }
  } else if (isBlockingEvt2) {
    if (tick < 63) {
      cursorX = 785;
      cursorY = 445;
      cursorLabel = "Time-blocking Fri 2:30–4:00";
      cursorClicking = tick >= 59 && tick <= 62;
    } else if (tick < 83) {
      cursorX = 640;
      cursorY = 468;
      cursorLabel = "Adding seminar details";
    } else {
      cursorX = 724;
      cursorY = 548;
      cursorLabel = "Saving event";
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
        progress={tick / 100}
        agentLabel={cursorLabel}
        clicking={cursorClicking}
        visible={tick < 92}
      />

      {/* Left Calendar Sidebar */}
      <aside
        className="hidden w-54 shrink-0 flex-col justify-between border-r md:flex"
        style={{
          padding: space[2],
          backgroundColor: colors.surface.light.surface2,
          borderColor: colors.surface.light.borderHairline,
        }}
      >
        <div>
          <div
            className="flex items-center justify-between font-medium"
            style={{
              borderRadius: radius.card,
              padding: `10px ${space[2]}`,
              fontSize: "13px",
              backgroundColor: colors.surface.light.surface1,
              border: `1px solid ${colors.surface.light.borderHairline}`,
              marginBottom: space[3],
            }}
          >
            <span className="inline-flex items-center gap-2">
              <Plus size={14} weight="bold" />
              <span>Create</span>
            </span>
            <span
              style={{ fontSize: "11px", color: colors.surface.light.textMuted }}
            >
              C
            </span>
          </div>

          {/* Mini Month Grid */}
          <div style={{ marginBottom: space[3] }}>
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="font-semibold" style={{ fontSize: "12px" }}>
                December 2026
              </span>
              <div
                className="flex items-center gap-1"
                style={{ color: colors.surface.light.textMuted }}
              >
                <CaretLeft size={12} />
                <CaretRight size={12} />
              </div>
            </div>
            <div
              className="grid grid-cols-7 gap-y-1.5 text-center"
              style={{ fontSize: "10.5px" }}
            >
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span
                  key={i}
                  style={{ color: colors.surface.light.textMuted }}
                >
                  {d}
                </span>
              ))}
              {Array.from({ length: 21 }, (_, idx) => {
                const dayNum = idx + 7;
                const isToday = dayNum === 15;
                const hasNewEvent =
                  (dayNum === 16 && (isBlockingEvt1 || evt1Committed)) ||
                  (dayNum === 18 && (isBlockingEvt2 || evt2Committed));
                return (
                  <span
                    key={dayNum}
                    className="mx-auto flex h-5 w-5 items-center justify-center rounded-full font-medium"
                    style={{
                      backgroundColor: isToday
                        ? colors.blue.deep
                        : hasNewEvent
                        ? colors.orange.fill
                        : "transparent",
                      color: isToday
                        ? "#FFFFFF"
                        : hasNewEvent
                        ? colors.orange.deep
                        : colors.surface.light.textPrimary,
                    }}
                  >
                    {dayNum}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Calendars List */}
          <div>
            <div
              className="mb-2 px-1 font-semibold uppercase tracking-wider"
              style={{
                fontSize: "10.5px",
                color: colors.surface.light.textMuted,
              }}
            >
              My Calendars
            </div>
            <div className="space-y-1.5" style={{ fontSize: "12px" }}>
              {[
                { name: "Academic & Lectures", color: colors.orange.deep },
                { name: "Design Research Lab", color: colors.blue.deep },
                { name: "Personal", color: colors.blue.stroke },
              ].map((cal) => (
                <div key={cal.name} className="flex items-center gap-2 px-1">
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{ backgroundColor: cal.color }}
                  />
                  <span>{cal.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agent Activity Footnote */}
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
          Source: <strong style={{ color: colors.surface.light.textPrimary }}>Lecture_Memo_14m.m4a</strong>
        </div>
      </aside>

      {/* Main Weekly Schedule Grid */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Calendar Top Toolbar */}
        <div
          className="flex items-center justify-between border-b"
          style={{
            padding: `12px ${space[3]}`,
            borderColor: colors.surface.light.borderHairline,
          }}
        >
          <div className="flex items-center gap-3">
            <CalendarBlank size={18} weight="duotone" />
            <span className="font-semibold" style={{ fontSize: "15px" }}>
              December 14 – 18, 2026
            </span>
            <span
              style={{
                borderRadius: radius.pill,
                padding: `2px ${space[1]}`,
                fontSize: "11px",
                backgroundColor: colors.blue.fill,
                color: colors.blue.deep,
              }}
            >
              Week 51
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="font-medium"
              style={{
                borderRadius: radius.chip,
                padding: `4px ${space[1]}`,
                fontSize: "12px",
                backgroundColor: colors.surface.light.surface2,
              }}
            >
              {evt2Committed
                ? "2 of 2 events scheduled"
                : evt1Committed
                ? "1 of 2 events scheduled"
                : "Analyzing memo..."}
            </span>
          </div>
        </div>

        {/* Day Column Headers */}
        <div
          className="grid grid-cols-[56px_repeat(5,1fr)] border-b"
          style={{
            borderColor: colors.surface.light.borderHairline,
            backgroundColor: colors.surface.light.surface2,
          }}
        >
          <div className="p-2" />
          {DAYS.map((d) => (
            <div
              key={d.key}
              className="flex flex-col items-center border-l py-2"
              style={{ borderColor: colors.surface.light.borderHairline }}
            >
              <span
                className="font-semibold"
                style={{
                  fontSize: "10px",
                  color: d.isToday
                    ? colors.blue.deep
                    : colors.surface.light.textMuted,
                }}
              >
                {d.label}
              </span>
              <span
                className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full font-semibold"
                style={{
                  fontSize: "13px",
                  backgroundColor: d.isToday ? colors.blue.deep : "transparent",
                  color: d.isToday
                    ? "#FFFFFF"
                    : colors.surface.light.textPrimary,
                }}
              >
                {d.date}
              </span>
            </div>
          ))}
        </div>

        {/* Scrollable Hourly Grid */}
        <div className="relative flex-1 overflow-y-auto">
          <div className="grid grid-cols-[56px_repeat(5,1fr)]">
            {HOURS.map((hour) => (
              <React.Fragment key={hour}>
                <div
                  className="border-b pr-2 pt-1 text-right"
                  style={{
                    height: "56px",
                    fontSize: "10.5px",
                    borderColor: colors.surface.light.borderHairline,
                    color: colors.surface.light.textMuted,
                  }}
                >
                  {hour}
                </div>
                {DAYS.map((d) => (
                  <div
                    key={`${hour}-${d.key}`}
                    className="border-b border-l"
                    style={{
                      height: "56px",
                      borderColor: colors.surface.light.borderHairline,
                    }}
                  />
                ))}
              </React.Fragment>
            ))}
          </div>

          {/* Existing Baseline Event on Mon 14 */}
          <div
            className="absolute"
            style={{
              left: "calc(56px + 4px)",
              top: "60px",
              width: "calc((100% - 56px) / 5 - 8px)",
              height: "50px",
              borderRadius: radius.chip,
              padding: "6px 8px",
              backgroundColor: colors.surface.light.surface2,
              borderLeft: `3px solid ${colors.blue.stroke}`,
              fontSize: "11px",
            }}
          >
            <div className="font-semibold">Faculty Sync</div>
            <div style={{ color: colors.surface.light.textMuted }}>10:00 AM</div>
          </div>

          {/* AGENT TIME-BLOCK 1: WED 16, 10:00 – 11:30 AM */}
          {(isBlockingEvt1 || evt1Committed) && (
            <framerMotion.div
              initial={{ opacity: 0, height: 24 }}
              animate={{ opacity: 1, height: 82 }}
              transition={motion.reveal}
              className="absolute"
              style={{
                left: "calc(56px + ((100% - 56px) / 5) * 2 + 4px)",
                top: "58px",
                width: "calc((100% - 56px) / 5 - 8px)",
                borderRadius: radius.chip,
                padding: "8px",
                backgroundColor: evt1Committed
                  ? colors.orange.fill
                  : colors.blue.fill,
                borderLeft: `3px solid ${
                  evt1Committed ? colors.orange.deep : colors.blue.deep
                }`,
                color: colors.surface.light.textPrimary,
                fontSize: "11.5px",
              }}
            >
              <div className="flex items-center justify-between font-semibold leading-tight">
                <span className="truncate">
                  {evt1TypedTitle || "New Event"}
                </span>
                {evt1Committed && (
                  <Check
                    size={12}
                    weight="bold"
                    style={{ color: colors.orange.deep }}
                  />
                )}
              </div>
              <div
                className="mt-1 flex items-center gap-1"
                style={{
                  fontSize: "10.5px",
                  color: colors.surface.light.textMuted,
                }}
              >
                <Clock size={11} />
                <span>10:00 – 11:30 AM</span>
              </div>
              {evt1TypedRoom && (
                <div
                  className="mt-0.5 flex items-center gap-1 truncate"
                  style={{
                    fontSize: "10.5px",
                    color: colors.surface.light.textMuted,
                  }}
                >
                  <MapPin size={11} />
                  <span>{evt1TypedRoom}</span>
                </div>
              )}
            </framerMotion.div>
          )}

          {/* Event 1 Inline Creation Popover (while agent is filling details) */}
          {isBlockingEvt1 && tick >= 28 && (
            <framerMotion.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={motion.reveal}
              className="hai-floating-panel absolute z-20"
              style={{
                left: "calc(56px + ((100% - 56px) / 5) * 2 - 40px)",
                top: "146px",
                width: "260px",
                padding: space[2],
                border: `1px solid ${haiGradient(0.6, "stroke", "light")}`,
              }}
            >
              <div
                className="mb-1.5 font-semibold uppercase tracking-wider"
                style={{ fontSize: "10px", color: colors.blue.deep }}
              >
                New Calendar Event
              </div>
              <div
                className="mb-2 border-b pb-1 font-medium"
                style={{
                  fontSize: "13px",
                  borderColor: colors.blue.stroke,
                }}
              >
                {evt1TypedTitle}
                <span className="ml-0.5 inline-block h-3.5 w-[1.5px] bg-current animate-pulse" />
              </div>
              <div
                className="space-y-1"
                style={{
                  fontSize: "11.5px",
                  color: colors.surface.light.textMuted,
                }}
              >
                <div>Wed, Dec 16 · 10:00 – 11:30 AM</div>
                <div>Room: {evt1TypedRoom || "..."}</div>
              </div>
              <div className="mt-3 flex justify-end">
                <span
                  className="font-medium"
                  style={{
                    borderRadius: radius.chip,
                    padding: `4px ${space[2]}`,
                    fontSize: "11.5px",
                    backgroundColor:
                      tick >= 51 ? colors.orange.deep : colors.blue.deep,
                    color: "#FFFFFF",
                  }}
                >
                  Save
                </span>
              </div>
            </framerMotion.div>
          )}

          {/* AGENT TIME-BLOCK 2: FRI 18, 2:30 – 4:00 PM */}
          {(isBlockingEvt2 || evt2Committed) && (
            <framerMotion.div
              initial={{ opacity: 0, height: 24 }}
              animate={{ opacity: 1, height: 82 }}
              transition={motion.reveal}
              className="absolute"
              style={{
                left: "calc(56px + ((100% - 56px) / 5) * 4 + 4px)",
                top: "310px",
                width: "calc((100% - 56px) / 5 - 8px)",
                borderRadius: radius.chip,
                padding: "8px",
                backgroundColor: evt2Committed
                  ? colors.orange.fill
                  : colors.blue.fill,
                borderLeft: `3px solid ${
                  evt2Committed ? colors.orange.deep : colors.blue.deep
                }`,
                color: colors.surface.light.textPrimary,
                fontSize: "11.5px",
              }}
            >
              <div className="flex items-center justify-between font-semibold leading-tight">
                <span className="truncate">
                  {evt2TypedTitle || "New Event"}
                </span>
                {evt2Committed && (
                  <Check
                    size={12}
                    weight="bold"
                    style={{ color: colors.orange.deep }}
                  />
                )}
              </div>
              <div
                className="mt-1 flex items-center gap-1"
                style={{
                  fontSize: "10.5px",
                  color: colors.surface.light.textMuted,
                }}
              >
                <Clock size={11} />
                <span>2:30 – 4:00 PM</span>
              </div>
              {evt2TypedRoom && (
                <div
                  className="mt-0.5 flex items-center gap-1 truncate"
                  style={{
                    fontSize: "10.5px",
                    color: colors.surface.light.textMuted,
                  }}
                >
                  <MapPin size={11} />
                  <span>{evt2TypedRoom}</span>
                </div>
              )}
            </framerMotion.div>
          )}

          {/* Event 2 Inline Creation Popover */}
          {isBlockingEvt2 && tick >= 61 && (
            <framerMotion.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={motion.reveal}
              className="hai-floating-panel absolute z-20"
              style={{
                right: "24px",
                top: "215px",
                width: "260px",
                padding: space[2],
                border: `1px solid ${haiGradient(0.8, "stroke", "light")}`,
              }}
            >
              <div
                className="mb-1.5 font-semibold uppercase tracking-wider"
                style={{ fontSize: "10px", color: colors.blue.deep }}
              >
                New Calendar Event
              </div>
              <div
                className="mb-2 border-b pb-1 font-medium"
                style={{
                  fontSize: "13px",
                  borderColor: colors.blue.stroke,
                }}
              >
                {evt2TypedTitle}
                <span className="ml-0.5 inline-block h-3.5 w-[1.5px] bg-current animate-pulse" />
              </div>
              <div
                className="space-y-1"
                style={{
                  fontSize: "11.5px",
                  color: colors.surface.light.textMuted,
                }}
              >
                <div>Fri, Dec 18 · 2:30 – 4:00 PM</div>
                <div>Room: {evt2TypedRoom || "..."}</div>
              </div>
              <div className="mt-3 flex justify-end">
                <span
                  className="font-medium"
                  style={{
                    borderRadius: radius.chip,
                    padding: `4px ${space[2]}`,
                    fontSize: "11.5px",
                    backgroundColor:
                      tick >= 83 ? colors.orange.deep : colors.blue.deep,
                    color: "#FFFFFF",
                  }}
                >
                  Save
                </span>
              </div>
            </framerMotion.div>
          )}
        </div>
      </div>
    </div>
  );
};