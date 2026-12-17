import React, { useEffect, useState } from "react";
import { motion as framerMotion, useMotionValue, useSpring } from "framer-motion";

export type CursorTargetKind =
  | "default"
  | "selectable"
  | "notes-slot"
  | "control"
  | "grab"
  | "input";

export interface DesktopPointerProps {
  activeSelectionFlow: boolean;
}

export const DesktopPointer: React.FC<DesktopPointerProps> = ({
  activeSelectionFlow,
}) => {
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [targetKind, setTargetKind] = useState<CursorTargetKind>("default");

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const springConfig = { stiffness: 620, damping: 38, mass: 0.32 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);

  useEffect(() => {
    // Only enable custom pointer on fine-pointer devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const handleMove = (e: PointerEvent) => {
      setVisible(true);
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-hai-cursor]"
      );
      const kind = (el?.dataset.haiCursor as CursorTargetKind | undefined) ?? "default";
      setTargetKind(kind);

      // Subtle magnetic pull toward interactive controls / selectable centers
      if (el && (kind === "control" || kind === "selectable")) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const pull = kind === "control" ? 0.14 : 0.04;
        const dx = Math.max(-5, Math.min(5, (cx - e.clientX) * pull));
        const dy = Math.max(-5, Math.min(5, (cy - e.clientY) * pull));
        rawX.set(e.clientX + dx);
        rawY.set(e.clientY + dy);
      } else {
        rawX.set(e.clientX);
        rawY.set(e.clientY);
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [rawX, rawY]);

  if (!visible) return null;

  const isSelectMode =
    targetKind === "selectable" || targetKind === "notes-slot";
  const isControl = targetKind === "control";
  const isGrab = targetKind === "grab";
  const isInput = targetKind === "input";
  const isBlueActive = activeSelectionFlow || isSelectMode || isControl;

  return (
    <framerMotion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999]"
      style={{
        x: smoothX,
        y: smoothY,
      }}
    >
      <framerMotion.div
        animate={{
          scale: pressed ? 0.84 : isControl ? 1.06 : 1,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
        className="relative"
      >
        {isSelectMode ? (
          /* Tactile sky-blue point-and-talk reticle when hovering selectable/notes target */
          <div className="-translate-x-1/2 -translate-y-1/2">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <path
                d="M 15 2.6 C 21.9 2.2, 27.3 7.8, 26.9 15.1 C 26.5 22.1, 20.9 27.1, 14.3 26.7 C 7.7 26.3, 3.0 21.0, 3.4 14.3 C 3.8 8.2, 8.8 3.3, 15.8 3.0"
                stroke="#2F5FC4"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="rgba(201, 224, 255, 0.28)"
              />
              <circle cx="15" cy="15" r="2.6" fill="#2F5FC4" />
            </svg>
          </div>
        ) : isInput ? (
          /* Subtle sky-blue I-beam caret for text inputs */
          <div className="-translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <span className="h-[2px] w-[7px] rounded-full bg-[#2F5FC4]" />
            <span className="h-[14px] w-[1.75px] bg-[#2F5FC4]" />
            <span className="h-[2px] w-[7px] rounded-full bg-[#2F5FC4]" />
          </div>
        ) : (
          /* Minimal DeepMind-style spring OS arrow with subtle sky-blue accent */
          <div className="-translate-x-[3px] -translate-y-[2px]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                filter: isBlueActive
                  ? "drop-shadow(0 2px 6px rgba(47, 95, 196, 0.32))"
                  : "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.22))",
              }}
            >
              <path
                d="M4.2 3.2L19.1 10.6C19.9 11.0 19.8 12.2 18.9 12.4L12.7 13.9L9.8 19.4C9.4 20.2 8.2 20.1 8.0 19.2L3.5 4.2C3.3 3.5 3.6 2.9 4.2 3.2Z"
                fill={isBlueActive ? "#EFF6FF" : "#FFFFFF"}
                stroke={isBlueActive ? "#2F5FC4" : "#1A1A1A"}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {isGrab && (
                <circle cx="15" cy="17" r="2.2" fill="#7FB2FF" opacity="0.9" />
              )}
              {isControl && (
                <circle cx="10.2" cy="10.8" r="1.8" fill="#7FB2FF" />
              )}
            </svg>
          </div>
        )}
      </framerMotion.div>
    </framerMotion.div>
  );
};
