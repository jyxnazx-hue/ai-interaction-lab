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
    sheen.style.background = `radial-gradient(220px circle at ${x}px ${y}px, rgba(202, 220, 249, 0.22) 0%, rgba(145, 184, 244, 0.08) 42%, transparent 72%)`;
  };

  return (
    <div
      className={`relative rounded-[18px] ${className}`}
      style={{
        ...style,
        padding: "2px",
      }}
    >
      {/* Tight soft outer glow (just outside the 2px rim) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[1px] rounded-[19px] transition-opacity duration-250 ${
          selected ? "hai-image-aura" : ""
        }`}
        style={{
          filter: "blur(6px)",
          opacity: selected ? 0.58 : hovered ? 0.26 : 0,
          backgroundImage: selected
            ? undefined
            : "linear-gradient(125deg, #CADCF9 0%, #9EBFF2 55%, #E8F1FE 100%)",
          zIndex: 0,
        }}
      />

      {/* Crisp 2px gradient background backing tightly hugging the image */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[18px] transition-opacity duration-250 ${
          selected ? "hai-image-aura" : ""
        }`}
        style={{
          opacity: selected ? 0.95 : hovered ? 0.52 : 0,
          backgroundImage: selected
            ? undefined
            : "linear-gradient(125deg, #CADCF9 0%, #A9C7F5 55%, #E8F1FE 100%)",
          zIndex: 1,
        }}
      />

      {/* Interactive Image Surface — artwork stays razor-sharp */}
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
        className="relative h-full w-full overflow-hidden rounded-[16px] bg-white select-none focus:outline-none"
        style={{ zIndex: 2 }}
      >
        {children}

        {/* Feather-light hover sheen tracking pointer */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: hovered ? 1 : 0,
            mixBlendMode: "multiply",
          }}
        />

        {/* Barely-there edge tint when selected (leaves image center completely clear) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-250"
          style={{
            opacity: selected ? 1 : 0,
            background:
              "linear-gradient(135deg, rgba(202,220,249,0.12) 0%, transparent 32%, transparent 68%, rgba(145,184,244,0.12) 100%)",
            boxShadow: "inset 0 0 14px rgba(202, 220, 249, 0.24)",
          }}
        />
      </div>
    </div>
  );
};