import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type AIPointerMode = "default" | "image" | "text" | "active";

interface AIPointerContextValue {
  setHoveredImage: (active: boolean) => void;
  setHoveredText: (active: boolean) => void;
}

const AIPointerContext = createContext<AIPointerContextValue>({
  setHoveredImage: () => {},
  setHoveredText: () => {},
});

export function useAIPointer() {
  return useContext(AIPointerContext);
}

export const AIPointerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [imageCount, setImageCount] = useState(0);
  const [textCount, setTextCount] = useState(0);
  const [isPressed, setIsPressed] = useState(false);

  const setHoveredImage = useCallback((active: boolean) => {
    setImageCount((c) => Math.max(0, c + (active ? 1 : -1)));
  }, []);

  const setHoveredText = useCallback((active: boolean) => {
    setTextCount((c) => Math.max(0, c + (active ? 1 : -1)));
  }, []);

  const mode: AIPointerMode = isPressed
    ? "active"
    : imageCount > 0
    ? "image"
    : textCount > 0
    ? "text"
    : "default";

  useEffect(() => {
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("blur", onUp);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onUp);
      document.documentElement.classList.remove("hai-hide-native-cursor");
    };
  }, []);

  return (
    <AIPointerContext.Provider value={{ setHoveredImage, setHoveredText }}>
      <div className="relative min-h-screen w-full">
        {children}
        <AIPointerLayer mode={mode} />
      </div>
    </AIPointerContext.Provider>
  );
};

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

const TRAIL_LIFETIME_MS = 240;

const AIPointerLayer: React.FC<{ mode: AIPointerMode }> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const pulseRef = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(false);

  const posRef = useRef({ x: -120, y: -120 });
  const trailRef = useRef<TrailPoint[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;

    const resize = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") {
        document.documentElement.classList.remove("hai-hide-native-cursor");
        setVisible(false);
        return;
      }

      document.documentElement.classList.add("hai-hide-native-cursor");
      setVisible(true);
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      trailRef.current.push({
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
      });
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (!pulseRef.current) return;
      pulseRef.current.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.35)", opacity: 0.55 },
          { transform: "translate(-50%, -50%) scale(2.4)", opacity: 0 },
        ],
        { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    const draw = (now: number) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        const pts = trailRef.current.filter((p) => now - p.t < TRAIL_LIFETIME_MS);
        trailRef.current = pts;

        if (pts.length > 2) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const age = (now - p1.t) / TRAIL_LIFETIME_MS;
            const life = Math.max(0, 1 - age);
            const alpha = life * life * 0.42;
            const width = life * 6;

            if (alpha <= 0.005 || width <= 0.3) continue;

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(202, 220, 249, ${alpha.toFixed(3)})`;
            ctx.lineWidth = width * 1.9;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(92, 145, 227, ${(alpha * 0.65).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.7, width * 0.45);
            ctx.stroke();
          }
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const isImage = mode === "image";
  const isActive = mode === "active";

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ zIndex: 9998 }}
      />

      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 select-none"
        style={{
          zIndex: 9999,
          opacity: visible ? 1 : 0,
          transition: "opacity 120ms ease",
          willChange: "transform",
        }}
      >
        {/* Subtle click pulse */}
        <span
          ref={pulseRef}
          style={{
            position: "absolute",
            left: "0px",
            top: "0px",
            width: "18px",
            height: "18px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(92,145,227,0.45) 0%, rgba(202,220,249,0.18) 55%, transparent 78%)",
            opacity: 0,
            transform: "translate(-50%, -50%) scale(0.35)",
          }}
        />

        {/* Single sculpted frosted cobalt-to-#CADCF9 AI pointer */}
        <svg
          width="26"
          height="26"
          viewBox="0 0 28 28"
          fill="none"
          style={{
            position: "absolute",
            left: "-3px",
            top: "-2px",
            transform: isActive
              ? "scale(0.9)"
              : isImage
              ? "scale(1.05)"
              : "scale(1)",
            transformOrigin: "3px 2px",
            filter: isImage
              ? "drop-shadow(0 3px 10px rgba(74, 128, 214, 0.36))"
              : "drop-shadow(0 2px 6px rgba(56, 108, 196, 0.24))",
            transition:
              "transform 160ms cubic-bezier(0.22,1,0.36,1), filter 180ms ease",
          }}
        >
          <defs>
            <linearGradient
              id="hai-ai-ptr-grad"
              x1="3"
              y1="2"
              x2="21"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#2654A4" />
              <stop offset="48%" stopColor="#5C91E3" />
              <stop offset="100%" stopColor="#CADCF9" />
            </linearGradient>
            <linearGradient
              id="hai-ai-ptr-sheen"
              x1="4"
              y1="3"
              x2="14"
              y2="16"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          <path
            d="M 3.2 2.4 C 3.1 1.6 3.9 1.1 4.6 1.6 L 21.8 12.6 C 22.8 13.2 22.5 14.8 21.3 15.1 L 13.5 16.9 C 12.8 17.1 12.3 17.5 12.0 18.2 L 8.9 24.4 C 8.3 25.5 6.7 25.3 6.4 24.1 L 3.2 2.4 Z"
            fill="url(#hai-ai-ptr-grad)"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M 4.6 3.6 L 18.2 12.3 L 12.1 13.8 L 4.6 3.6 Z"
            fill="url(#hai-ai-ptr-sheen)"
            opacity="0.55"
          />
        </svg>
      </div>
    </>
  );
};