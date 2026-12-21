import React, { useRef, useState } from "react";
import { useAIPointer } from "./AIPointer";

export interface ImageSelectionProps {
  selected?: boolean;
  onToggle?: () => void;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const ImageSelection: React.FC<ImageSelectionProps> = ({
  selected = false,
  onToggle,
  className = "",
  style,
  children,
}) => {
  const { setHoveredImage } = useAIPointer();
  const innerRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = innerRef.current?.getBoundingClientRect();
    const sheen = sheenRef.current;
    if (!box || !sheen) return;
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    sheen.style.background = `radial-gradient(240px circle at ${x}px ${y}px, rgba(202, 220, 249, 0.16) 0%, rgba(168, 198, 247, 0.06) 44%, transparent 74%)`;
  };

  return (
    <div
      className={`relative ${className}`}
      style={{
        ...style,
        padding: "2px",
        borderRadius: "18px",
      }}
    >
      {/* Layer 0: Wide, airy ambient bloom around all four sides */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute transition-opacity duration-300 ${
          selected ? "hai-image-aura-outer" : ""
        }`}
        style={{
          inset: "-16px",
          borderRadius: "32px",
          filter: "blur(30px)",
          opacity: selected ? 0.78 : hovered ? 0.42 : 0,
          backgroundImage: selected
            ? undefined
            : "linear-gradient(130deg, #CADCF9 0%, #B8D2F8 50%, #DCE8FD 100%)",
          zIndex: 0,
        }}
      />

      {/* Layer 1: Mid diffused light cushion directly beneath the card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute transition-opacity duration-300 ${
          selected ? "hai-image-aura-mid" : ""
        }`}
        style={{
          inset: "-6px",
          borderRadius: "24px",
          filter: "blur(13px)",
          opacity: selected ? 0.72 : hovered ? 0.36 : 0,
          backgroundImage: selected
            ? undefined
            : "linear-gradient(115deg, #DCE8FD 0%, #C2D7F9 50%, #CADCF9 100%)",
          zIndex: 1,
        }}
      />

      {/* Layer 2: Softened 2px feathered rim (no hard blue line) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          selected ? "hai-image-aura-mid" : ""
        }`}
        style={{
          borderRadius: "18px",
          filter: "blur(1.2px)",
          opacity: selected ? 0.54 : hovered ? 0.30 : 0,
          backgroundImage: selected
            ? undefined
            : "linear-gradient(125deg, #E3EEFE 0%, #CADCF9 55%, #BDD5FA 100%)",
          zIndex: 2,
        }}
      />

      {/* Layer 3: Crisp Image Surface — glow persists on mouse leave when selected */}
      <div
        ref={innerRef}
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        data-hai-state={selected || hovered ? "selecting" : "idle"}
        onMouseEnter={() => {
          setHovered(true);
          setHoveredImage(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
          setHoveredImage(false);
        }}
        onPointerMove={handleMove}
        onClick={(e) => {
          e.stopPropagation();
          onToggle?.();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle?.();
          }
        }}
        className="relative h-full w-full overflow-hidden rounded-[16px] bg-white select-none transition-all duration-300 focus:outline-none"
        style={{
          zIndex: 3,
          transform: selected ? "scale(1.004)" : "scale(1)",
          boxShadow: selected
            ? "0 12px 34px rgba(154, 187, 240, 0.28), 0 2px 12px rgba(132, 171, 236, 0.14)"
            : hovered
            ? "0 8px 22px rgba(154, 187, 240, 0.16)"
            : "0 1px 3px rgba(31, 36, 45, 0.05)",
        }}
      >
        {children}

        {/* Subtle pointer-tracking hover sheen */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-250"
          style={{
            opacity: hovered ? 1 : 0,
            mixBlendMode: "multiply",
          }}
        />

        {/* Whisper-soft inner edge tint that stays lit after mouse leave when selected */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: selected ? 1 : 0,
            background:
              "linear-gradient(135deg, rgba(202,220,249,0.08) 0%, transparent 32%, transparent 68%, rgba(168,198,247,0.08) 100%)",
            boxShadow: "inset 0 0 18px rgba(202, 220, 249, 0.22)",
          }}
        />
      </div>
    </div>
  );
};