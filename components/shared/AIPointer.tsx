import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type AIPointerMode = "default" | "image" | "text" | "active";
export type AIPointerVariant = "dark" | "light";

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

export interface AIPointerProviderProps {
  children: React.ReactNode;
  /** "dark" = solid black (matches reference); "light" = white fill with dark border */
  variant?: AIPointerVariant;
}

export const AIPointerProvider: React.FC<AIPointerProviderProps> = ({
  children,
  variant = "dark",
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
    document.documentElement.classList.add("hai-hide-native-cursor");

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
      <div className="relative min-h-screen w-full" style={{ cursor: "none" }}>
        {children}
        <AIPointerLayer mode={mode} variant={variant} />
      </div>
    </AIPointerContext.Provider>
  );
};

// Rounded compact dart matching image_d47d3d.png (0.82 width/height ratio, concave bottom sweep)
const POINTER_PATH =
  "M 3.09 3.60 Q 3.0 1.2 4.87 2.70 L 18.48 13.62 Q 20.2 15.0 18.00 15.00 L 14.50 15.00 Q 10.5 15.0 7.93 18.07 L 5.41 21.08 Q 3.8 23.0 3.71 20.50 Z";

const AIPointerLayer: React.FC<{
  mode: AIPointerMode;
  variant: AIPointerVariant;
}> = ({ mode, variant }) => {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const visibleRef = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showCursor = (show: boolean) => {
      if (visibleRef.current !== show) {
        visibleRef.current = show;
        setVisible(show);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        showCursor(false);
        return;
      }

      if (!document.documentElement.classList.contains("hai-hide-native-cursor")) {
        document.documentElement.classList.add("hai-hide-native-cursor");
      }

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      showCursor(true);
    };

    const onLeave = () => showCursor(false);
    const onEnter = () => showCursor(true);

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  const isLight = variant === "light";
  const isActive = mode === "active";

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 select-none"
      style={{
        zIndex: 9999,
        opacity: visible ? 1 : 0,
        transition: "opacity 100ms ease",
        willChange: "transform",
        transform: "translate3d(-120px, -120px, 0)",
      }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{
          position: "absolute",
          left: "-3.5px",
          top: "-2.2px",
          transform: isActive ? "scale(0.92)" : "scale(1)",
          transformOrigin: "3.5px 2.2px",
          filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.14))",
          transition: "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <path
          d={POINTER_PATH}
          fill={isLight ? "#FFFFFF" : "#0A0A0A"}
          stroke={isLight ? "#0A0A0A" : "none"}
          strokeWidth={isLight ? 1.3 : 0}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};