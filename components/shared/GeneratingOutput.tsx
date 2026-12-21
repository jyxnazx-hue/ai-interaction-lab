import React, { useEffect, useState } from "react";

/* ------------------------------------------------------------------ */
/* Image output generating state (soft drifting bluish mesh, no %)    */
/* ------------------------------------------------------------------ */
export interface GeneratingImageProps {
  /** When true, displays the drifting bluish gradient mesh */
  generating: boolean;
  /** Final image URL to fade in once generating becomes false */
  src: string;
  alt: string;
  /** Optional subtle caption in the bottom-left corner */
  caption?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const GeneratingImage: React.FC<GeneratingImageProps> = ({
  generating,
  src,
  alt,
  caption,
  className = "",
  style,
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-[#E8F1FE] ${className}`}
      style={{
        aspectRatio: "4 / 3",
        boxShadow: "0 10px 28px -12px rgba(15, 45, 102, 0.14)",
        ...style,
      }}
    >
      {/* Resolved image underneath — gently unblurs & fades in when done */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="h-full w-full object-contain bg-white p-2 transition-all duration-700 ease-out"
        style={{
          opacity: generating ? 0 : 1,
          filter: generating ? "blur(14px)" : "blur(0px)",
          transform: generating ? "scale(1.04)" : "scale(1)",
        }}
      />

      {/* Soft drifting bluish mesh overlay (no percentages) */}
      <div
        aria-hidden={!generating}
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out"
        style={{
          opacity: generating ? 1 : 0,
          background:
            "linear-gradient(135deg, #DDEAFE 0%, #CADCF9 48%, #9EBFF5 100%)",
        }}
      >
        <div
          className="hai-gen-blob-a absolute -left-1/4 -top-1/4 h-[90%] w-[90%] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(202,220,249,0.5) 45%, rgba(202,220,249,0) 72%)",
            filter: "blur(34px)",
          }}
        />
        <div
          className="hai-gen-blob-b absolute -bottom-1/4 -right-1/4 h-[95%] w-[95%] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(15,45,102,0.38) 0%, rgba(62,118,216,0.28) 42%, rgba(202,220,249,0) 72%)",
            filter: "blur(42px)",
          }}
        />
      </div>

      {/* Optional subtle bottom-left label matching video layout */}
      {caption && (
        <div
          className="pointer-events-none absolute bottom-3 left-3.5 flex items-center gap-2 text-[12px] transition-opacity duration-500"
          style={{
            color: generating ? "#0F2D66" : "rgba(15, 45, 102, 0.55)",
            opacity: generating ? 0.85 : 0,
          }}
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0F2D66]" />
          <span className="truncate max-w-[200px]">{caption}</span>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Text output generating state (dark blue wavy reveal → full prose)  */
/* ------------------------------------------------------------------ */
export interface GeneratingTextProps {
  /** Full text to reveal word by word */
  text: string;
  /** Toggle to trigger or replay the wavy dark-blue reveal */
  generating: boolean;
  /** Delay between words in ms (default 65ms) */
  wordDelayMs?: number;
  className?: string;
}

export const GeneratingText: React.FC<GeneratingTextProps> = ({
  text,
  generating,
  wordDelayMs = 65,
  className = "",
}) => {
  const words = text.split(" ");
  const [settled, setSettled] = useState(!generating);

  useEffect(() => {
    if (!generating) {
      setSettled(true);
      return;
    }
    setSettled(false);
    const totalMs = words.length * wordDelayMs + 780;
    const timer = window.setTimeout(() => setSettled(true), totalMs);
    return () => window.clearTimeout(timer);
  }, [generating, text, words.length, wordDelayMs]);

  return (
    <p
      className={`hai-serif text-[20px] leading-[1.78] text-[#222731] ${className}`}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <span
            className={settled ? "hai-gen-word-settled" : "hai-gen-word"}
            style={
              settled
                ? undefined
                : { animationDelay: `${idx * wordDelayMs}ms` }
            }
          >
            {word}
          </span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </p>
  );
};