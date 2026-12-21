import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAIPointer } from "./AIPointer";

const OverlayContext = createContext(false);

interface LineClipRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function mergeLineRects(range: Range, container: HTMLElement): LineClipRect[] {
  const box = container.getBoundingClientRect();
  const raw = Array.from(range.getClientRects())
    .filter((r) => r.width > 1 && r.height > 1)
    .map((r) => ({
      x: r.left - box.left,
      y: r.top - box.top,
      width: r.width,
      height: r.height,
    }))
    .sort((a, b) => (Math.abs(a.y - b.y) < 6 ? a.x - b.x : a.y - b.y));

  const merged: LineClipRect[] = [];
  for (const r of raw) {
    const prev = merged[merged.length - 1];
    const sameLine =
      prev && Math.abs(prev.y - r.y) < Math.min(prev.height, r.height) * 0.65;
    const nearby = prev && r.x - (prev.x + prev.width) < 12;

    if (prev && sameLine && nearby) {
      const right = Math.max(prev.x + prev.width, r.x + r.width);
      const bottom = Math.max(prev.y + prev.height, r.y + r.height);
      prev.x = Math.min(prev.x, r.x);
      prev.y = Math.min(prev.y, r.y);
      prev.width = right - prev.x;
      prev.height = bottom - prev.y;
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

/* ------------------------------------------------------------------ */
/* Pre-mapped inline phrase — gradient glyphs + soft edge-free haze   */
/* ------------------------------------------------------------------ */
export interface SemanticPhraseProps {
  selected?: boolean;
  onToggle?: () => void;
  children: React.ReactNode;
}

export const SemanticPhrase: React.FC<SemanticPhraseProps> = ({
  selected = false,
  onToggle,
  children,
}) => {
  const isOverlay = useContext(OverlayContext);
  const { setHoveredText } = useAIPointer();
  const [hovered, setHovered] = useState(false);

  // Inside the clipped gradient-ink overlay, render inert matching text only
  if (isOverlay) {
    return <span className="inline">{children}</span>;
  }

  return (
    <span
      className="hai-phrase-wrap"
      data-selected={selected ? "true" : "false"}
    >
      <span
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        data-hovered={hovered ? "true" : "false"}
        data-selected={selected ? "true" : "false"}
        className="hai-phrase relative z-10"
        onMouseEnter={() => {
          setHovered(true);
          setHoveredText(true);
        }}
        onMouseLeave={() => {
          setHovered(false);
          setHoveredText(false);
        }}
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
      >
        {children}
      </span>
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Drag-to-select prose — real gradient text clipped per line         */
/* ------------------------------------------------------------------ */
export interface SelectableTextBlockProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const SelectableTextBlock: React.FC<SelectableTextBlockProps> = ({
  className = "",
  style,
  children,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const { setHoveredText } = useAIPointer();
  const [lineRects, setLineRects] = useState<LineClipRect[]>([]);
  const [boxSize, setBoxSize] = useState({ w: 0, h: 0 });

  const syncSelection = useCallback(() => {
    const el = baseRef.current;
    if (!el) return;

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setLineRects([]);
      return;
    }

    const range = sel.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) {
      return;
    }

    if (!sel.toString().trim()) {
      setLineRects([]);
      return;
    }

    setBoxSize({ w: el.offsetWidth, h: el.offsetHeight });
    setLineRects(mergeLineRects(range, el));
  }, []);

  useEffect(() => {
    let raf = 0;
    const onSelectionChange = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncSelection);
    };

    const onResize = () => syncSelection();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        window.getSelection()?.removeAllRanges();
        setLineRects([]);
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [syncSelection]);

  const hasDrag = lineRects.length > 0;

  return (
    <div
      data-has-drag={hasDrag ? "true" : "false"}
      data-hai-state={hasDrag ? "selecting" : "idle"}
      className={`hai-text-block relative select-text ${className}`}
      style={style}
      onMouseEnter={() => setHoveredText(true)}
      onMouseLeave={() => setHoveredText(false)}
    >
      {/* Layer 0: Ultra-soft diffused #CADCF9 haze behind dragged lines (no borders) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: 0 }}
      >
        {lineRects.map((r, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${r.x - 6}px`,
              top: `${r.y - 2}px`,
              width: `${r.width + 12}px`,
              height: `${r.height + 4}px`,
              borderRadius: "9999px",
              background:
                "linear-gradient(105deg, rgba(202,220,249,0.12) 0%, rgba(202,220,249,0.38) 50%, rgba(165,198,246,0.14) 100%)",
              filter: "blur(7px)",
            }}
          />
        ))}
      </div>

      {/* Layer 1: Live selectable DOM text (no padding on this box for 0px overlay drift) */}
      <div ref={baseRef} className="relative" style={{ zIndex: 1 }}>
        {children}
      </div>

      {/* Layer 2: Pixel-matched gradient-colored glyphs clipped to exact selected lines */}
      {hasDrag && (
        <OverlayContext.Provider value={true}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 select-none"
            style={{ zIndex: 2 }}
          >
            {lineRects.map((r, i) => {
              const top = Math.max(0, r.y - 2);
              const right = Math.max(0, boxSize.w - (r.x + r.width + 2));
              const bottom = Math.max(0, boxSize.h - (r.y + r.height + 2));
              const left = Math.max(0, r.x - 2);
              return (
                <div
                  key={i}
                  className="hai-gradient-ink absolute inset-0"
                  style={{
                    clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px)`,
                  }}
                >
                  {children}
                </div>
              );
            })}
          </div>
        </OverlayContext.Provider>
      )}
    </div>
  );
};