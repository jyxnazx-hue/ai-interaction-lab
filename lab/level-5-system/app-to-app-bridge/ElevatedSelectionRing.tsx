import React from "react";
import { motion as framerMotion } from "framer-motion";

export interface ElevatedSelectionRingProps {
  selected: boolean;
  hovered?: boolean;
  borderRadius?: number;
  className?: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  dataCursor?: string;
}

export const ElevatedSelectionRing: React.FC<ElevatedSelectionRingProps> = ({
  selected,
  hovered = false,
  borderRadius = 12,
  className = "",
  children,
  onClick,
  onMouseEnter,
  onMouseLeave,
  dataCursor = "selectable",
}) => {
  return (
    <framerMotion.div
      data-hai-cursor={dataCursor}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      animate={{
        scale: selected ? 1.015 : hovered ? 1.005 : 1,
      }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`relative ${className}`}
      style={{
        borderRadius: `${borderRadius}px`,
        boxShadow: selected
          ? "0 16px 40px rgba(47, 95, 196, 0.22), 0 4px 16px rgba(127, 178, 255, 0.28)"
          : hovered
          ? "0 10px 26px rgba(47, 95, 196, 0.12)"
          : "0 2px 8px rgba(0, 0, 0, 0.04)",
      }}
    >
      {/* Soft outer sky-blue bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[3px] transition-opacity duration-300"
        style={{
          borderRadius: `${borderRadius + 3}px`,
          background:
            "linear-gradient(135deg, rgba(201, 224, 255, 0.7), rgba(127, 178, 255, 0.55), rgba(47, 95, 196, 0.35))",
          filter: "blur(10px)",
          opacity: selected ? 0.85 : hovered ? 0.35 : 0,
        }}
      />

      {/* Animated rotating/morphing sky-blue gradient border shell */}
      <div
        className="relative overflow-hidden p-[2.5px]"
        style={{
          borderRadius: `${borderRadius}px`,
        }}
      >
        {/* Rotating conic gradient when selected */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[100%] transition-opacity duration-300"
          style={{
            background:
              "conic-gradient(from 0deg, #C9E0FF 0deg, #7FB2FF 90deg, #2F5FC4 180deg, #7FB2FF 270deg, #C9E0FF 360deg)",
            animation: selected ? "haiSpinGradient 4.5s linear infinite" : undefined,
            opacity: selected ? 1 : 0,
          }}
        />

        {/* Quiet hover halo border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background:
              "linear-gradient(135deg, rgba(201, 224, 255, 0.9), rgba(127, 178, 255, 0.75))",
            opacity: !selected && hovered ? 1 : 0,
          }}
        />

        {/* Neutral hairline when idle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.06)",
            opacity: !selected && !hovered ? 1 : 0,
          }}
        />

        {/* Inner Content Container */}
        <div
          className="relative overflow-hidden"
          style={{
            borderRadius: `${Math.max(4, borderRadius - 2)}px`,
          }}
        >
          {children}
        </div>
      </div>
    </framerMotion.div>
  );
};
