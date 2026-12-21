import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAIPointer } from "./AIPointer";

const PULL_MAX_X = 3.5;
const PULL_MAX_Y = 2.0;
const SKEW_MAX_DEG = 3.5;

const HIGHLIGHT_STOPS = {
  light: "#E8F1FE",
  base: "#CADCF9",
  rich: "#B9D3FA",
  tail: "#DDEAFE",
};

interface LineBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface HighlightRegistryValue {
  setPhraseNode: (id: string, node: HTMLElement | null) => void;
}

const HighlightRegistryContext = createContext<HighlightRegistryValue | null>(null);

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function seededUnit(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

/** Collects line rects strictly from text nodes so cross-paragraph drags stay tight */
function getSelectedTextLineBoxes(range: Range, container: HTMLElement): LineBox[] {
  const box = container.getBoundingClientRect();
  const raw: LineBox[] = [];

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();

  while (node) {
    const content = node.textContent ?? "";
    if (content.length > 0 && range.intersectsNode(node)) {
      const start = node === range.startContainer ? range.startOffset : 0;
      const end = node === range.endContainer ? range.endOffset : content.length;

      if (end > start) {
        const sub = document.createRange();
        sub.setStart(node, start);
        sub.setEnd(node, end);

        if (sub.toString().replace(/[\r\n]+/g, "").length > 0) {
          for (const r of Array.from(sub.getClientRects())) {
            if (r.width > 0.5 && r.height > 0.5) {
              raw.push({
                x: r.left - box.left,
                y: r.top - box.top,
                width: r.width,
                height: r.height,
              });
            }
          }
        }
      }
    }
    node = walker.nextNode();
  }

  return mergeLineBoxes(raw);
}

function mergeLineBoxes(raw: LineBox[]): LineBox[] {
  const sorted = [...raw].sort((a, b) =>
    Math.abs(a.y - b.y) < 6 ? a.x - b.x : a.y - b.y
  );

  const merged: LineBox[] = [];
  for (const r of sorted) {
    const prev = merged[merged.length - 1];
    const sameLine =
      prev && Math.abs(prev.y - r.y) < Math.min(prev.height, r.height) * 0.65;
    const nearby = prev && r.x - (prev.x + prev.width) < 14;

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

function buildImperfectHighlightPath(
  rect: LineBox,
  seed: number,
  extraPad = 0,
  biasX = 0
): string {
  const padL = 4 + extraPad + (biasX < 0 ? Math.abs(biasX) * 0.45 : 0);
  const padR = 4 + extraPad + (biasX > 0 ? Math.abs(biasX) * 0.45 : 0);
  const padT = 1.2 + extraPad * 0.5;
  const padB = 1.2 + extraPad * 0.5;

  const x0 = rect.x - padL;
  const x1 = rect.x + rect.width + padR;
  const y0 = rect.y - padT;
  const y1 = rect.y + rect.height + padB;
  const w = Math.max(10, x1 - x0);
  const h = Math.max(10, y1 - y0);
  const r = Math.min(8.5, h * 0.34, w * 0.25);
  const midX = (x0 + x1) / 2;

  const jTopMid = seededUnit(seed + 1) * 1.15;
  const jBotMid = seededUnit(seed + 2) * 1.15;
  const jTopL = seededUnit(seed + 3) * 0.7;
  const jTopR = seededUnit(seed + 4) * 0.8;
  const jBotL = seededUnit(seed + 5) * 0.7;
  const jBotR = seededUnit(seed + 6) * 0.8;
  const slant = 1.2 + seededUnit(seed + 7) * 0.7;

  return [
    `M ${(x0 + slant).toFixed(1)} ${(y0 + r + jTopL).toFixed(1)}`,
    `Q ${(x0 + slant).toFixed(1)} ${(y0 + jTopL).toFixed(1)} ${(x0 + r + slant).toFixed(1)} ${(y0 + jTopL).toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${(y0 + jTopMid).toFixed(1)} ${(x1 - r + slant).toFixed(1)} ${(y0 + jTopR).toFixed(1)}`,
    `Q ${(x1 + slant).toFixed(1)} ${(y0 + jTopR).toFixed(1)} ${(x1 + slant).toFixed(1)} ${(y0 + r + jTopR).toFixed(1)}`,
    `L ${(x1 - slant * 0.65).toFixed(1)} ${(y1 - r + jBotR).toFixed(1)}`,
    `Q ${(x1 - slant * 0.65).toFixed(1)} ${(y1 + jBotR).toFixed(1)} ${(x1 - r - slant * 0.65).toFixed(1)} ${(y1 + jBotR).toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${(y1 + jBotMid).toFixed(1)} ${(x0 + r - slant * 0.65).toFixed(1)} ${(y1 + jBotL).toFixed(1)}`,
    `Q ${(x0 - slant * 0.65).toFixed(1)} ${(y1 + jBotL).toFixed(1)} ${(x0 - slant * 0.65).toFixed(1)} ${(y1 - r + jBotL).toFixed(1)}`,
    "Z",
  ].join(" ");
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/* ------------------------------------------------------------------ */
/* Optional inline clickable phrase (kept exported for reuse)         */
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
  const registry = useContext(HighlightRegistryContext);
  const { setHoveredText } = useAIPointer();
  const uid = useId().replace(/:/g, "");
  const spanRef = useRef(null as HTMLSpanElement | null);
  const [hovered, setHovered] = useState(false);

  useLayoutEffect(() => {
    if (!registry) return;
    registry.setPhraseNode(uid, selected ? spanRef.current : null);
    return () => registry.setPhraseNode(uid, null);
  }, [registry, uid, selected]);

  return (
    <span
      ref={spanRef}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      data-hovered={hovered ? "true" : "false"}
      data-selected={selected ? "true" : "false"}
      className="hai-phrase"
      style={
        !registry && selected
          ? {
              backgroundImage:
                "linear-gradient(108deg, rgba(232,241,254,0.72) 0%, rgba(202,220,249,0.72) 55%, rgba(185,211,250,0.68) 100%)",
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
            }
          : undefined
      }
      onMouseEnter={() => {
        setHovered(true);
        setHoveredText(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setHoveredText(false);
      }}
      onClick={(e) => {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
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
  );
};

/* ------------------------------------------------------------------ */
/* Selectable prose block — highlight strictly BEHIND real live text  */
/* ------------------------------------------------------------------ */
export interface SelectableTextBlockProps {
  className?: string;
  style?: React.CSSProperties;
  onSelectionText?: (text: string) => void;
  children: React.ReactNode;
}

export const SelectableTextBlock: React.FC<SelectableTextBlockProps> = ({
  className = "",
  style,
  onSelectionText,
  children,
}) => {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const { setHoveredText } = useAIPointer();

  const rootRef = useRef(null as HTMLDivElement | null);
  const textRef = useRef(null as HTMLDivElement | null);
  const dragGroupRef = useRef(null as SVGGElement | null);
  const phraseGroupRef = useRef(null as SVGGElement | null);
  const gradRef = useRef(null as SVGLinearGradientElement | null);
  const phraseNodesRef = useRef({} as { [key: string]: HTMLElement });
  const allBoxesRef = useRef([] as LineBox[]);

  const [dragRects, setDragRects] = useState<LineBox[]>([]);
  const [phraseRects, setPhraseRects] = useState<
    Array<{ key: string; boxes: LineBox[] }>
  >([]);
  const [cursorBiasX, setCursorBiasX] = useState(0);

  const pointerRef = useRef({
    prevX: 0,
    down: false,
    inside: false,
  });

  allBoxesRef.current = [
    ...dragRects,
    ...phraseRects.flatMap((p) => p.boxes),
  ];

  const recomputePhrases = useCallback(() => {
    const container = textRef.current;
    if (!container) return;

    const next: Array<{ key: string; boxes: LineBox[] }> = [];
    const map = phraseNodesRef.current;
    Object.keys(map).forEach((key) => {
      const node = map[key];
      if (!node || !container.contains(node)) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      const boxes = getSelectedTextLineBoxes(range, container);
      if (boxes.length > 0) next.push({ key, boxes });
    });

    setPhraseRects((prev) =>
      prev.length === 0 && next.length === 0 ? prev : next
    );
  }, []);

  const setPhraseNode = useCallback(
    (id: string, node: HTMLElement | null) => {
      const map = phraseNodesRef.current;
      const current = map[id] ?? null;
      if (current === node) return;

      if (node) {
        map[id] = node;
      } else {
        delete map[id];
      }
      recomputePhrases();
    },
    [recomputePhrases]
  );

  const registryValue = useMemo(
    () => ({ setPhraseNode }),
    [setPhraseNode]
  );

  const syncDragSelection = useCallback(() => {
    const container = textRef.current;
    if (!container) return;

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setDragRects((prev) => (prev.length === 0 ? prev : []));
      onSelectionText?.("");
      return;
    }

    const range = sel.getRangeAt(0);
    if (
      !container.contains(range.commonAncestorContainer) &&
      !range.intersectsNode(container)
    ) {
      setDragRects((prev) => (prev.length === 0 ? prev : []));
      onSelectionText?.("");
      return;
    }

    const text = sel.toString();
    if (!text.trim()) {
      setDragRects((prev) => (prev.length === 0 ? prev : []));
      onSelectionText?.("");
      return;
    }

    setDragRects(getSelectedTextLineBoxes(range, container));
    onSelectionText?.(text);
  }, [onSelectionText]);

  useEffect(() => {
    let raf = 0;
    const onSelectionChange = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncDragSelection);
    };

    const onDown = () => {
      pointerRef.current.down = true;
    };

    const onUp = () => {
      pointerRef.current.down = false;
      setCursorBiasX(0);
      syncDragSelection();
    };

    const onResize = () => {
      syncDragSelection();
      recomputePhrases();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        window.getSelection()?.removeAllRanges();
        setDragRects([]);
        onSelectionText?.("");
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("resize", onResize);
    document.addEventListener("keydown", onKeyDown);

    document.fonts?.ready.then(() => {
      recomputePhrases();
      syncDragSelection();
    });

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("selectionchange", onSelectionChange);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [syncDragSelection, recomputePhrases, onSelectionText]);

  const hasAnyHighlight = dragRects.length > 0 || phraseRects.length > 0;

  // Continuous cursor-direction drift + momentum skew (does NOT restart while dragging)
  useEffect(() => {
    if (!hasAnyHighlight || reducedMotion) return;

    let raf = 0;
    const curr = { x: 0, y: 0, skew: 0, grad: 50 };
    const target = { x: 0, y: 0, skew: 0, grad: 50 };

    const onMove = (e: PointerEvent) => {
      const box = rootRef.current?.getBoundingClientRect();
      const boxes = allBoxesRef.current;
      if (!box || boxes.length === 0) return;

      const minX = Math.min(...boxes.map((r) => r.x));
      const maxX = Math.max(...boxes.map((r) => r.x + r.width));
      const minY = Math.min(...boxes.map((r) => r.y));
      const maxY = Math.max(...boxes.map((r) => r.y + r.height));
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const width = Math.max(40, maxX - minX);

      const lx = e.clientX - box.left;
      const ly = e.clientY - box.top;
      const vx = clamp(lx - pointerRef.current.prevX, -24, 24);
      pointerRef.current.prevX = lx;

      const dx = lx - cx;
      const dy = ly - cy;
      const dist = Math.hypot(dx, dy);
      const radius = pointerRef.current.down ? 380 : 190;

      if (dist < radius || pointerRef.current.inside) {
        const falloff = pointerRef.current.down
          ? 1
          : clamp(1 - dist / radius, 0, 1);
        target.x = clamp((dx / (width * 0.6)) * PULL_MAX_X * falloff, -PULL_MAX_X, PULL_MAX_X);
        target.y = clamp((dy / 90) * PULL_MAX_Y * falloff, -PULL_MAX_Y, PULL_MAX_Y);
        target.skew = clamp(
          vx * (pointerRef.current.down ? 0.2 : 0.12),
          -SKEW_MAX_DEG,
          SKEW_MAX_DEG
        );
        target.grad = clamp(50 + (dx / (width * 0.65)) * 35, 14, 86);
      } else {
        target.x = 0;
        target.y = 0;
        target.skew = 0;
        target.grad = 50;
      }
    };

    const tick = () => {
      const ease = pointerRef.current.down ? 0.2 : 0.14;
      curr.x += (target.x - curr.x) * ease;
      curr.y += (target.y - curr.y) * ease;
      curr.skew += (target.skew - curr.skew) * 0.16;
      curr.grad += (target.grad - curr.grad) * 0.1;
      target.skew *= 0.86;

      const tf = `translate3d(${curr.x.toFixed(2)}px, ${curr.y.toFixed(2)}px, 0) skewX(${curr.skew.toFixed(2)}deg)`;
      if (dragGroupRef.current) dragGroupRef.current.style.transform = tf;
      if (phraseGroupRef.current) phraseGroupRef.current.style.transform = tf;

      if (gradRef.current) {
        gradRef.current.setAttribute("x1", `${(curr.grad - 58).toFixed(1)}%`);
        gradRef.current.setAttribute("x2", `${(curr.grad + 58).toFixed(1)}%`);
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [hasAnyHighlight, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerRef.current.down || dragRects.length === 0) return;
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    const last = dragRects[dragRects.length - 1];
    const lx = e.clientX - box.left;
    setCursorBiasX(clamp((lx - (last.x + last.width / 2)) / 42, -4, 4));
  };

  return (
    <HighlightRegistryContext.Provider value={registryValue}>
      <div
        ref={rootRef}
        data-hai-state={hasAnyHighlight ? "selecting" : "idle"}
        data-hai-cursor="text"
        className={`hai-text-block select-text ${className}`}
        style={{
          ...style,
          position: "relative",
          isolation: "isolate",
          userSelect: "text",
          WebkitUserSelect: "text",
          cursor: "none",
        }}
        onMouseEnter={() => {
          pointerRef.current.inside = true;
          setHoveredText(true);
        }}
        onMouseLeave={() => {
          pointerRef.current.inside = false;
          setHoveredText(false);
          setCursorBiasX(0);
        }}
        onPointerMove={handlePointerMove}
      >
        {/* Highlight layer — strictly BEHIND prose */}
        {hasAnyHighlight && (
          <svg
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              zIndex: 0,
              pointerEvents: "none",
              overflow: "visible",
            }}
          >
            <defs>
              <linearGradient
                ref={gradRef}
                id={`hai-hl-grad-${uid}`}
                x1="-8%"
                y1="0%"
                x2="108%"
                y2="14%"
              >
                <stop offset="0%" stopColor={HIGHLIGHT_STOPS.light} />
                <stop offset="44%" stopColor={HIGHLIGHT_STOPS.base} />
                <stop offset="76%" stopColor={HIGHLIGHT_STOPS.rich} />
                <stop offset="100%" stopColor={HIGHLIGHT_STOPS.tail} />
              </linearGradient>
              <filter
                id={`hai-hl-bloom-${uid}`}
                x="-16%"
                y="-36%"
                width="132%"
                height="172%"
              >
                <feGaussianBlur stdDeviation="2.8" />
              </filter>
              <filter
                id={`hai-hl-soft-${uid}`}
                x="-8%"
                y="-16%"
                width="116%"
                height="132%"
              >
                <feGaussianBlur stdDeviation="0.55" />
              </filter>
            </defs>

            <g
              ref={phraseGroupRef}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              {phraseRects.map((entry, pIdx) =>
                entry.boxes.map((r, i) => (
                  <g key={`${entry.key}-${i}`}>
                    <path
                      d={buildImperfectHighlightPath(
                        r,
                        (pIdx + 1) * 11.3 + i * 7.1,
                        1.8
                      )}
                      fill={`url(#hai-hl-grad-${uid})`}
                      opacity="0.34"
                      filter={`url(#hai-hl-bloom-${uid})`}
                    />
                    <path
                      d={buildImperfectHighlightPath(
                        r,
                        (pIdx + 1) * 11.3 + i * 7.1,
                        0
                      )}
                      fill={`url(#hai-hl-grad-${uid})`}
                      opacity="0.68"
                      filter={`url(#hai-hl-soft-${uid})`}
                    />
                  </g>
                ))
              )}
            </g>

            <g
              ref={dragGroupRef}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              {dragRects.map((r, i) => {
                const bias = i === dragRects.length - 1 ? cursorBiasX : 0;
                return (
                  <g key={`drag-${i}`}>
                    <path
                      d={buildImperfectHighlightPath(r, i * 19.3 + 2.7, 2.0, bias)}
                      fill={`url(#hai-hl-grad-${uid})`}
                      opacity="0.38"
                      filter={`url(#hai-hl-bloom-${uid})`}
                    />
                    <path
                      d={buildImperfectHighlightPath(r, i * 19.3 + 2.7, 0, bias)}
                      fill={`url(#hai-hl-grad-${uid})`}
                      opacity="0.74"
                      filter={`url(#hai-hl-soft-${uid})`}
                    />
                  </g>
                );
              })}
            </g>
          </svg>
        )}

        {/* Real selectable DOM prose — strictly IN FRONT of highlight */}
        <div
          ref={textRef}
          style={{
            position: "relative",
            zIndex: 2,
            userSelect: "text",
            WebkitUserSelect: "text",
            cursor: "none",
          }}
        >
          {children}
        </div>
      </div>
    </HighlightRegistryContext.Provider>
  );
};