import React, { useEffect, useId, useRef, useState } from "react";

export interface GeneratingImageProps {
  generating: boolean;
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}

export const GeneratingImage: React.FC<GeneratingImageProps> = ({
  generating,
  src,
  alt,
  className = "",
  style,
}) => {
  const canvasRef = useRef(null as HTMLCanvasElement | null);

  useEffect(() => {
    if (!generating) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    // Light & mid-tone blues + crisp white drifting pools
    const blobs = [
      { rx: 0.44, ry: 0.36, sx: 0.92, sy: 0.65, px: 0.0, py: 0.5, r: 0.52, color: "146, 186, 250", a: 0.85 }, // mid-tone blue
      { rx: 0.46, ry: 0.40, sx: -0.76, sy: 0.80, px: 2.0, py: 1.4, r: 0.56, color: "255, 255, 255", a: 0.98 }, // crisp white
      { rx: 0.42, ry: 0.38, sx: 0.66, sy: -0.90, px: 3.9, py: 2.6, r: 0.48, color: "184, 207, 254", a: 0.86 }, // light periwinkle blue
      { rx: 0.38, ry: 0.42, sx: -0.82, sy: -0.60, px: 1.1, py: 4.1, r: 0.44, color: "202, 220, 249", a: 0.72 }, // #CADCF9
    ];

    // Broad wavy silk ribbons crossing the frame
    const waves = [
      { yBase: 0.34, amp: 0.14, freq: 1.65, speed: 1.1, phase: 0.0, color: "rgba(202, 220, 249, 0.58)", thickness: 0.28 },
      { yBase: 0.56, amp: 0.16, freq: 1.35, speed: -0.9, phase: 2.1, color: "rgba(255, 255, 255, 0.82)", thickness: 0.32 },
      { yBase: 0.74, amp: 0.12, freq: 2.0, speed: 1.3, phase: 4.2, color: "rgba(170, 202, 252, 0.46)", thickness: 0.26 },
    ];

    // Spaced, barely visible whitish-blue dither grid synced to the motion
    const dotStep = 10;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      t += 0.022;

      // Soft light-blue to white base
      const base = ctx.createLinearGradient(0, 0, w, h);
      base.addColorStop(0, "#E4EEFF");
      base.addColorStop(0.5, "#F6F9FF");
      base.addColorStop(1, "#D6E5FC");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // 1. Drifting pools & wavy ribbons
      ctx.save();
      ctx.filter = "blur(24px)";

      const blobPositions = blobs.map((b) => {
        const cx = (0.5 + Math.sin(t * b.sx + b.px) * b.rx) * w;
        const cy = (0.5 + Math.cos(t * b.sy + b.py) * b.ry) * h;
        const radius = Math.max(w, h) * b.r;

        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, `rgba(${b.color}, ${b.a})`);
        g.addColorStop(0.55, `rgba(${b.color}, ${(b.a * 0.35).toFixed(2)})`);
        g.addColorStop(1, `rgba(${b.color}, 0)`);

        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        return { cx, cy, radius };
      });

      waves.forEach((wv) => {
        ctx.beginPath();
        const yCenter = wv.yBase * h;
        const bandH = wv.thickness * h;
        const steps = 28;

        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * (w + 80) - 40;
          const nx = i / steps;
          const y =
            yCenter +
            Math.sin(nx * Math.PI * 2 * wv.freq + t * wv.speed + wv.phase) *
              (wv.amp * h);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.lineWidth = bandH;
        ctx.lineCap = "round";
        ctx.strokeStyle = wv.color;
        ctx.stroke();
      });

      ctx.restore();

      // 2. Spaced whitish-blue dither dots synced directly to the wave & pool motion
      const primaryPool = blobPositions[0];
      for (let y = dotStep / 2; y < h; y += dotStep) {
        for (let x = dotStep / 2; x < w; x += dotStep) {
          const nx = x / w;
          // Wave influence synced to the exact same speed/frequency as the silk ribbons
          const wv =
            0.5 +
            0.5 * Math.sin(nx * Math.PI * 2 * 1.65 + t * 1.1 + y * 0.012);
          // Distance influence from the drifting mid-blue pool
          const dist = Math.hypot(x - primaryPool.cx, y - primaryPool.cy);
          const poolInfluence = Math.max(0, 1 - dist / (primaryPool.radius * 0.9));

          const energy = wv * 0.55 + poolInfluence * 0.45;
          if (energy < 0.38) continue;

          const alpha = (energy - 0.38) * 0.36; // whisper-light, barely visible
          const dotRadius = 0.85 + energy * 0.65;

          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle =
            energy > 0.72
              ? `rgba(255, 255, 255, ${(alpha * 1.15).toFixed(3)})`
              : `rgba(214, 232, 255, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [generating]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-[#F4F8FF] ${className}`}
      style={{
        aspectRatio: "4 / 3",
        boxShadow:
          "0 14px 36px -14px rgba(15, 45, 102, 0.14), 0 4px 12px -4px rgba(15, 45, 102, 0.05)",
        border: "1px solid rgba(202, 220, 249, 0.65)",
        ...style,
      }}
    >
      {/* Final resolved image / interactive UI underneath */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="h-full w-full bg-white object-contain p-2 transition-all duration-700 ease-out"
        style={{
          opacity: generating ? 0 : 1,
          filter: generating ? "blur(14px)" : "blur(0px)",
          transform: generating ? "scale(1.03)" : "scale(1)",
        }}
      />

      {/* Live 60fps light/mid blue & white fluid mesh + motion-synced dither */}
      <div
        aria-hidden={!generating}
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out"
        style={{ opacity: generating ? 1 : 0 }}
      >
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="h-full w-full object-cover"
        />

        {/* Soft inner white rim */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.92)",
          }}
        />
      </div>
    </div>
  );
};

export interface GeneratingTextProps {
  text: string;
  generating: boolean;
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
              settled ? undefined : { animationDelay: `${idx * wordDelayMs}ms` }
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