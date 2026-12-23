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
  /** "dark" = solid black (matches reference); "light" = white fill with dark outline */
  variant?: AIPointerVariant;
}

const TEXT_TARGET_SELECTOR =
  '.hai-text-block, [data-hai-cursor="text"], input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

export const AIPointerProvider: React.FC<AIPointerProviderProps> = ({
  children,
  variant = "dark",
}) => {
  const [imageCount, setImageCount] = useState(0);
  const [textCount, setTextCount] = useState(0);
  const [domOverText, setDomOverText] = useState(false);
  const [lockedDragMode, setLockedDragMode] = useState<"text" | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  const domOverTextRef = useRef(false);

  const setHoveredImage = useCallback((active: boolean) => {
    setImageCount((c) => Math.max(0, c + (active ? 1 : -1)));
  }, []);

  const setHoveredText = useCallback((active: boolean) => {
    setTextCount((c) => Math.max(0, c + (active ? 1 : -1)));
  }, []);

  const isText = lockedDragMode === "text" || textCount > 0 || domOverText;
  const mode: AIPointerMode = isText
    ? "text"
    : isPressed
    ? "active"
    : imageCount > 0
    ? "image"
    : "default";

  useEffect(() => {
    document.documentElement.classList.add("hai-hide-native-cursor");

    const checkTextTarget = (target: EventTarget | null) => {
      const el = target instanceof HTMLElement ? target : null;
      return Boolean(el?.closest(TEXT_TARGET_SELECTOR));
    };

    const onMove = (e: PointerEvent) => {
      const overText = checkTextTarget(e.target);
      if (domOverTextRef.current !== overText) {
        domOverTextRef.current = overText;
        setDomOverText(overText);
      }
    };

    const onDown = (e: PointerEvent) => {
      setIsPressed(true);
      if (checkTextTarget(e.target)) {
        setLockedDragMode("text");
      }
    };

    const onUp = () => {
      setIsPressed(false);
      setLockedDragMode(null);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("blur", onUp);

    return () => {
      window.removeEventListener("pointermove", onMove);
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
        <AIPointerLayer mode={mode} isPressed={isPressed} variant={variant} />
      </div>
    </AIPointerContext.Provider>
  );
};

// Solid rounded dart silhouette matching your reference
const POINTER_PATH =
  "M 3.09 3.60 Q 3.0 1.2 4.87 2.70 L 18.48 13.62 Q 20.2 15.0 18.00 15.00 L 14.50 15.00 Q 10.5 15.0 7.93 18.07 L 5.41 21.08 Q 3.8 23.0 3.71 20.50 Z";

const AIPointerLayer: React.FC<{
  mode: AIPointerMode;
  isPressed: boolean;
  variant: AIPointerVariant;
}> = ({ mode, isPressed, variant }) => {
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
  const isText = mode === "text";
  const ink = isLight ? "#FFFFFF" : "#0A0A0A";
  const outline = isLight ? "#0A0A0A" : "none";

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
      {/* Rounded Arrow Dart (tip anchored at 0,0) */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{
          position: "absolute",
          left: "-3.5px",
          top: "-2.2px",
          opacity: isText ? 0 : 1,
          transform: isText
            ? "scaleX(0.28) scaleY(0.92) rotate(-14deg)"
            : isPressed
            ? "scale(0.92)"
            : "scale(1)",
          transformOrigin: "3.5px 2.2px",
          filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.14))",
          transition:
            "opacity 120ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <path
          d={POINTER_PATH}
          fill={ink}
          stroke={outline}
          strokeWidth={isLight ? 1.3 : 0}
          strokeLinejoin="round"
        />
      </svg>

      {/* Matching Rounded I-Beam Text Cursor (centered precisely at 0,0) */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{
          position: "absolute",
          left: "-12px",
          top: "-12px",
          opacity: isText ? 1 : 0,
          transform: isText
            ? isPressed
              ? "scale(0.95, 0.92)"
              : "scale(1, 1)"
            : "scale(1.45, 0.62)",
          transformOrigin: "12px 12px",
          filter: isLight
            ? "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2))"
            : "drop-shadow(0 0 1px rgba(255, 255, 255, 0.95))",
          transition:
            "opacity 120ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {isLight && (
          <path
            d="M 12 4.9 L 12 19.1 M 8 3.8 Q 12 5.5 16 3.8 M 8 20.2 Q 12 18.5 16 20.2"
            stroke="#0A0A0A"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        )}
        <path
          d="M 12 4.9 L 12 19.1 M 8 3.8 Q 12 5.5 16 3.8 M 8 20.2 Q 12 18.5 16 20.2"
          stroke={ink}
          strokeWidth="1.95"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
