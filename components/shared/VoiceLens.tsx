import React, { useId } from "react";
import { motion } from "framer-motion";

export interface VoiceLensProps {
  /** Current transcript text (scrolls as ticker when long) */
  transcript?: string;
  /** Placeholder when idle */
  placeholder?: string;
  /** Activates waveform dots + SVG displacement wave */
  listening?: boolean;
  /** Triggered when clicking the pill/bar */
  onClick?: () => void;
  /** Extra container classes */
  className?: string;
}

const WAVE_BARS = [0.45, 0.85, 0.6, 1, 0.7, 0.9, 0.5, 0.8, 0.45];

export const VoiceLens: React.FC<VoiceLensProps> = ({
  transcript = "",
  placeholder = "Ask a follow-up or refine...",
  listening = false,
  onClick,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `voice-lens-grad-${uid}`;
  const filterId = `voice-lens-disp-${uid}`;

  const displayText = transcript.trim() || placeholder;
  const shouldScroll = listening && transcript.trim().length > 26;

  return (
    <motion.div
      onClick={onClick}
      className={`relative flex h-[52px] w-full items-center justify-between overflow-hidden rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-4 shadow-[0_6px_20px_-8px_rgba(15,23,42,0.12)] ${className}`}
    >
      {/* Audio Displacement Gradient Field (visible during listening) */}
      <svg
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
          listening ? "opacity-100" : "opacity-0"
        }`}
        viewBox="0 0 320 52"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FAE8DF" />
            <stop offset="35%" stopColor="#E6E1EC" />
            <stop offset="68%" stopColor="#DCE6F9" />
            <stop offset="100%" stopColor="#C9E0FF" />
          </linearGradient>
          <filter id={filterId} x="-20%" y="-40%" width="140%" height="180%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.025 0.09"
              numOctaves="2"
              result="wave"
            >
              <animate
                attributeName="baseFrequency"
                dur="1.8s"
                values="0.02 0.07;0.04 0.13;0.02 0.07"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="wave"
              scale="18"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        <rect
          x="10"
          y="10"
          width="300"
          height="32"
          rx="16"
          fill={`url(#${gradId})`}
          opacity="0.72"
          filter={`url(#${filterId})`}
        />
      </svg>

      {/* Left: Live Ticker Text */}
      <div className="relative z-10 mr-3 flex-1 overflow-hidden">
        {shouldScroll ? (
          <motion.div
            className="whitespace-nowrap text-[12px] font-medium text-[#1F2937]"
            animate={{ x: ["0%", "-55%"] }}
            transition={{ repeat: Infinity, duration: 7, ease: "linear" }}
          >
            <span>{displayText}   •   </span>
            <span>{displayText}</span>
          </motion.div>
        ) : (
          <div
            className={`truncate text-[12px] font-medium ${
              transcript.trim() ? "text-[#1F2937]" : "text-[#6B7280]"
            }`}
          >
            {displayText}
          </div>
        )}
      </div>

      {/* Right: Audio Waveform Dots */}
      <div className="relative z-10 flex shrink-0 items-center gap-[3px]">
        {WAVE_BARS.map((amp, idx) => (
          <motion.span
            key={idx}
            className="w-[3px] rounded-full"
            style={{
              background:
                idx < 3
                  ? "#D9B9AE"
                  : idx < 6
                  ? "#9BB5E0"
                  : "#6B9BF0",
            }}
            animate={
              listening
                ? {
                    height: [
                      4,
                      Math.round(6 + amp * 14),
                      Math.round(4 + amp * 6),
                      4,
                    ],
                  }
                : { height: 4 }
            }
            transition={
              listening
                ? {
                    repeat: Infinity,
                    duration: 0.9,
                    delay: idx * 0.06,
                    ease: "easeInOut",
                  }
                : { duration: 0.2 }
            }
          />
        ))}
      </div>
    </motion.div>
  );
};

export default VoiceLens;