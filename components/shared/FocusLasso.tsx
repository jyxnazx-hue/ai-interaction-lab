import React, { useId } from "react";
import { motion } from "framer-motion";

export interface FocusLassoProps {
  /** Whether the region is actively locked/selected */
  active?: boolean;
  /** Optional subtle label shown when hovered or active */
  label?: string;
  /** Corner radius of the traced SVG outline */
  radius?: number;
  /** Extra positioning classes (e.g., absolute inset/left/top/width/height) */
  className?: string;
  /** Triggered when the user clicks the region */
  onClick?: () => void;
  /** Optional displacement filter during voice listening */
  listening?: boolean;
}

export const FocusLasso: React.FC<FocusLassoProps> = ({
  active = false,
  label,
  radius = 14,
  className = "",
  onClick,
  listening = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `focus-lasso-grad-${uid}`;
  const filterId = `focus-lasso-disp-${uid}`;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label || "Select region"}
      whileHover={{ opacity: 1 }}
      animate={{
        opacity: active ? 1 : 0.01,
        scale: active ? 1.015 : 1,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={`group absolute cursor-none focus:outline-none ${className}`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAE8DF" />
            <stop offset="50%" stopColor="#E2E4EF" />
            <stop offset="100%" stopColor="#C9E0FF" />
          </linearGradient>

          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={listening ? "0.04 0.06" : "0.015 0.015"}
              numOctaves="2"
              result="noise"
            >
              {listening && (
                <animate
                  attributeName="baseFrequency"
                  dur="1.4s"
                  values="0.03 0.05;0.06 0.09;0.03 0.05"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={listening ? "5.5" : "1.8"}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        {/* Soft ambient aura behind the stroke */}
        <rect
          x="1"
          y="1"
          width="98"
          height="98"
          rx={radius}
          ry={radius}
          fill="rgba(201, 224, 255, 0.08)"
          stroke={`url(#${gradId})`}
          strokeWidth={listening ? "3.5" : "2.4"}
          strokeOpacity={active || listening ? "0.55" : "0.35"}
          filter={`url(#${filterId})`}
        />

        {/* Crisp animated contour stroke */}
        <motion.rect
          x="1"
          y="1"
          width="98"
          height="98"
          rx={radius}
          ry={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.6"
          strokeDasharray="10 6"
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: active || listening ? -64 : 0 }}
          transition={{
            repeat: active || listening ? Infinity : 0,
            duration: listening ? 1.6 : 3.2,
            ease: "linear",
          }}
        />
      </svg>
    </motion.button>
  );
};

export default FocusLasso;