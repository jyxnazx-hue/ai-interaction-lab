import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion as framerMotion,
  useDragControls,
} from "framer-motion";
import {
  BookmarkSimple,
  FolderOpen,
  Gear,
  Graph,
  MagnifyingGlass,
  Minus,
  Plus,
  Square,
  X,
} from "@phosphor-icons/react";
import { colors } from "../../../tokens";
import { BridgeState } from "./types";

export interface ObsidianWindowProps {
  state: BridgeState;
  zIndex: number;
  maximized: boolean;
  dimmed?: boolean;
  hasFormula: boolean;
  simplified: boolean;
  cardSelected: boolean;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onPointAndPlace: () => void;
}

const NOTES_SPRING = { type: "spring" as const, stiffness: 170, damping: 22 };

export const ObsidianWindow: React.FC<ObsidianWindowProps> = ({
  state,
  zIndex,
  maximized,
  dimmed = false,
  hasFormula,
  simplified,
  cardSelected,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onPointAndPlace,
}) => {
  const dragControls = useDragControls();
  const [activeTool, setActiveTool] = useState<string>("files");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tabs, setTabs] = useState<string[]>(["Scientific Enquiry"]);
  const [activeTab, setActiveTab] = useState(0);
  const [hoveringTarget, setHoveringTarget] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const targetAnchorRef = useRef<HTMLDivElement | null>(null);

  const canPointAndPlace =
    (state === "generated" || state === "output-selected") && cardSelected;
  const isPlacing = state === "placing";
  const isPlaced = state === "placed";

  // Smoothly scroll down to reveal Figure 1 + insertion space when output is selected / placing / placed
  useEffect(() => {
    if (
      state === "output-selected" ||
      state === "placing" ||
      state === "placed"
    ) {
      targetAnchorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [state]);

  const handleAddTab = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextIdx = tabs.length + 1;
    setTabs((prev) => [...prev, `Working Note 0${nextIdx}`]);
    setActiveTab(tabs.length);
  };

  const sidebarItems = [
    { id: "files", label: "Files", icon: FolderOpen },
    { id: "search", label: "Search", icon: MagnifyingGlass },
    { id: "graph", label: "Graph view", icon: Graph },
    { id: "bookmarks", label: "Bookmarks", icon: BookmarkSimple },
  ];

  return (
    <framerMotion.section
      aria-label="Obsidian — Scientific Enquiry"
      drag={!maximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0.08}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{
        opacity: dimmed ? 0.52 : 1,
        scale: 1,
        width: maximized ? "calc(100vw - 32px)" : "min(758px, 52.6vw)",
        height: maximized ? "calc(100vh - 80px)" : "min(916px, calc(100vh - 80px))",
      }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      className="relative flex min-w-[440px] overflow-hidden"
      style={{
        zIndex,
        borderRadius: "14px",
        fontFamily: '"Newsreader", Georgia, serif',
        backgroundColor: "rgba(252, 252, 253, 0.94)",
        backdropFilter: "blur(24px) saturate(1.2)",
        WebkitBackdropFilter: "blur(24px) saturate(1.2)",
        border: "1px solid rgba(255, 255, 255, 0.72)",
        boxShadow:
          "0 0 0 1px rgba(0, 0, 0, 0.06), 0 16px 44px rgba(15, 23, 42, 0.14)",
      }}
    >
      {/* Left 40px Vertical Obsidian Fluent Ribbon */}
      <aside
        aria-label="Obsidian Toolbar"
        className="flex w-[40px] shrink-0 flex-col items-center justify-between border-r py-3"
        style={{
          backgroundColor: "rgba(238, 241, 247, 0.88)",
          borderColor: "rgba(0, 0, 0, 0.06)",
        }}
      >
        <div className="flex flex-col items-center gap-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-hai-cursor="control"
                title={item.label}
                aria-label={item.label}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTool(item.id);
                  if (item.id === "search") {
                    setSearchOpen((s) => !s);
                  } else {
                    setSearchOpen(false);
                  }
                }}
                className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
                style={{
                  color: active ? colors.blue.deep : "rgba(33, 33, 33, 0.58)",
                  backgroundColor: active ? colors.blue.fill : "transparent",
                }}
              >
                <Icon size={16} weight={active ? "fill" : "regular"} />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-hai-cursor="control"
          title="Settings"
          aria-label="Settings"
          onClick={(e) => {
            e.stopPropagation();
            setActiveTool("settings");
          }}
          className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
          style={{ color: "rgba(33, 33, 33, 0.6)" }}
        >
          <Gear size={16} weight="regular" />
        </button>
      </aside>

      {/* Notes Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#FCFCFC]">
        {/* Consistent Fluent Mica Tab Bar */}
        <div
          data-hai-cursor={maximized ? "default" : "grab"}
          onPointerDown={(e) => {
            if (!maximized) dragControls.start(e);
          }}
          className="flex h-[38px] shrink-0 items-center justify-between border-b pr-3 select-none"
          style={{
            backgroundColor: "rgba(244, 246, 250, 0.88)",
            borderColor: "rgba(0, 0, 0, 0.06)",
          }}
        >
          <div
            className="hai-no-scrollbar flex h-full items-center overflow-x-auto"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {tabs.map((tab, idx) => {
              const selected = idx === activeTab;
              return (
                <button
                  key={`${tab}-${idx}`}
                  type="button"
                  data-hai-cursor="control"
                  onClick={() => setActiveTab(idx)}
                  className="flex h-full shrink-0 items-center px-3.5 text-[15.5px] transition-colors"
                  style={{
                    backgroundColor: selected ? "#FCFCFC" : "transparent",
                    borderBottom: selected
                      ? "2px solid #7FB2FF"
                      : "2px solid transparent",
                    color: selected ? "#212121" : "rgba(33, 33, 33, 0.55)",
                  }}
                >
                  {tab}
                </button>
              );
            })}
            <button
              type="button"
              data-hai-cursor="control"
              title="New tab"
              aria-label="New tab"
              onClick={handleAddTab}
              className="ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-black/5"
              style={{ color: "#212121" }}
            >
              <Plus size={14} weight="regular" />
            </button>
          </div>

          <div
            className="flex items-center gap-1.5 text-[#212121]"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              data-hai-cursor="control"
              aria-label="Minimize Obsidian"
              onClick={onMinimize}
              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/5"
            >
              <Minus size={12} />
            </button>
            <button
              type="button"
              data-hai-cursor="control"
              aria-label="Maximize Obsidian"
              onClick={onToggleMaximize}
              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/5"
            >
              <Square size={10} />
            </button>
            <button
              type="button"
              data-hai-cursor="control"
              aria-label="Close Obsidian"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/5"
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Inline Find Bar when Search icon clicked */}
        <AnimatePresence>
          {searchOpen && (
            <framerMotion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-b border-black/[0.06] bg-[#F5F7FA] px-4 py-1.5"
              style={{ fontFamily: '"Roboto Flex", sans-serif' }}
            >
              <div className="flex items-center gap-2">
                <MagnifyingGlass size={13} className="text-[#212121]/60" />
                <input
                  type="text"
                  data-hai-cursor="input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Find in Scientific Enquiry..."
                  className="flex-1 bg-transparent text-[12.5px] text-[#212121] outline-none"
                />
                <button
                  type="button"
                  data-hai-cursor="control"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchTerm("");
                  }}
                  className="text-[#212121]/60 hover:text-[#212121]"
                >
                  <X size={12} />
                </button>
              </div>
            </framerMotion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Document Content (native scrollbar hidden) */}
        <div
          ref={scrollAreaRef}
          onMouseLeave={() => setHoveringTarget(false)}
          className="hai-no-scrollbar relative flex-1 overflow-y-auto px-5 pt-6 pb-8"
        >
          <framerMotion.div
            layout
            transition={NOTES_SPRING}
            className="mx-auto flex w-full max-w-[686px] flex-col gap-4 text-[#212121]"
          >
            {/* Heading */}
            <framerMotion.div layout transition={NOTES_SPRING} className="flex flex-col gap-3">
              <h1 className="text-[20px] font-bold leading-normal text-[#212121]">
                Gnomonic Trigonometry and Observational Geometry in Early Indian Astronomy
              </h1>
              <p className="text-[18px] font-medium italic leading-normal text-[#666666]">
                Department of Ancient Science &amp; Epigraphy — Working Monograph 04
              </p>
            </framerMotion.div>

            {/* Main Content */}
            <framerMotion.div
              layout
              transition={NOTES_SPRING}
              className="flex flex-col gap-2 text-[16px] leading-[20px] text-[#212121]"
            >
              <div>
                <ol className="mb-2 list-decimal" start={1}>
                  <li className="ms-6">
                    <span>Foundations of Gnomonic Trigonometry</span>
                  </li>
                </ol>
                <p>
                  The development of classical Indian observational astronomy—from the foundational
                  axioms of the Surya Siddhanta through the treatises of Aryabhata, Varahamihira,
                  and Bhaskara II—depended on the geometric analysis of shadows cast upon a leveled
                  horizon. The central apparatus, the vertical gnomon (shanku), measured twelve equal
                  divisions (angulas) and functioned as an analog trigonometric converter.
                </p>
              </div>

              <p>
                By registering the progression of solar shadow endpoints, observers solved
                fundamental spherical coordinates without optical glass:
              </p>

              <ul className="list-disc space-y-4">
                <li className="ms-6">
                  <span>
                    The equinoctial noon shadow (vishuvad-bha) establishes the exact geodetic
                    latitude (akshamsha) of the observation node.
                  </span>
                </li>
                <li className="ms-6">
                  <span>
                    Shadow endpoints inscribed across circular base horizons (mahendra-mandala)
                    generate true cardinal axes, canceling local magnetic variation.
                  </span>
                </li>
                <li className="ms-6">
                  <span>
                    The ratio between the gnomon height and shadow length translates directly to
                    Rsine (jya) and Rcosine (kotijya) values for solar zenith distance.
                  </span>
                </li>
              </ul>

              <p>
                Structural Scaling from Portable Instruments to Masonry Quadrants While handheld
                quadrants such as the Dhanur Yantra and calculation tablets like the Phalaka Yantra
                allowed mobile field calculations, mechanical flexure and small scale constrained
                angular precision.
              </p>

              <p>
                To overcome reading tolerances, classical observatories translated these principles
                into fixed monumental masonry:
              </p>

              <ul className="list-disc space-y-4">
                <li className="ms-6">
                  <span>
                    The vertical gnomon became a massive triangular wall with a hypotenuse sloped
                    precisely to the local latitude, pointing directly toward the celestial pole.
                  </span>
                </li>
                <li className="ms-6">
                  <span>
                    Radial sighting scales transformed into masonry arcs curved in the plane of the
                    celestial equator.
                  </span>
                </li>
                <li className="ms-6">
                  <span>
                    This equatorial orientation ensured the shadow cast by the central gnomon moved
                    across the graduated arcs at a constant velocity, translating celestial motion
                    into units of ghatikas (24 minutes) and palas (24 seconds).
                  </span>
                </li>
              </ul>
            </framerMotion.div>

            {/* Figure 1 */}
            <framerMotion.div
              layout
              transition={NOTES_SPRING}
              className={`mx-auto flex flex-col gap-4 pt-2 transition-all ${
                isPlacing || isPlaced ? "w-full max-w-[600px]" : "w-full max-w-[455px]"
              }`}
            >
              <div className="aspect-[1448/1086] w-full overflow-hidden">
                <img
                  src="/app-to-app-bridge/astrolabe-plate.png"
                  alt="Figure 1: Planispheric Astrolabe Plate — Calibrated Sighting Dial & Coordinate Grid"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-2 text-[16px] leading-[20px] text-[#212121]">
                <p className="font-semibold">
                  Figure 1: Planispheric Astrolabe Plate — Calibrated Sighting Dial &amp; Coordinate
                  Grid (Specimen P-01)
                </p>
                <p className="max-w-[455px]">
                  Archival documentation verifies that the masonry quadrant&apos;s division standards
                  descend directly from portable sighting rings (Dhanur Yantra) and gnomonic boards
                  (Phalaka Yantra). By using a suspended plumb-bob to ensure true verticality,
                  astronomers prevented settlement distortion from corrupting solar altitude
                  calculations.
                </p>
              </div>
            </framerMotion.div>

            {/* Point-and-Talk Target Zone / Placing Skeleton / Bridged Figure 2 */}
            <framerMotion.div
              layout
              transition={NOTES_SPRING}
              ref={targetAnchorRef}
              className="mx-auto w-full max-w-[600px] pt-2"
            >
              <AnimatePresence mode="wait">
                {canPointAndPlace && (
                  <framerMotion.div
                    key="point-target"
                    data-hai-cursor="notes-slot"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onMouseEnter={() => setHoveringTarget(true)}
                    onMouseLeave={() => setHoveringTarget(false)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPointAndPlace();
                    }}
                    className="relative flex min-h-[120px] w-full items-center justify-center rounded-xl transition-colors"
                    style={{
                      backgroundColor: hoveringTarget
                        ? "rgba(201, 224, 255, 0.20)"
                        : "rgba(201, 224, 255, 0.05)",
                    }}
                  >
                    <framerMotion.div
                      animate={{
                        opacity: hoveringTarget ? 1 : 0.45,
                        scaleX: hoveringTarget ? 1 : 0.94,
                      }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="h-[2px] w-full rounded-full"
                      style={{
                        backgroundColor: "#7FB2FF",
                        boxShadow: hoveringTarget
                          ? "0 0 14px 3px rgba(127, 178, 255, 0.55)"
                          : "0 0 6px 1px rgba(127, 178, 255, 0.25)",
                      }}
                    />
                  </framerMotion.div>
                )}

                {isPlacing && (
                  <framerMotion.div
                    key="placing-skeleton"
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={NOTES_SPRING}
                    className="flex flex-col gap-4 rounded-xl p-2"
                  >
                    <div
                      className="relative aspect-[1672/941] w-full overflow-hidden rounded-md"
                      style={{ backgroundColor: "rgba(201, 224, 255, 0.34)" }}
                    >
                      <ObsidianAtmosphericShimmer />
                    </div>
                    <div className="space-y-2.5">
                      <div
                        className="relative h-5 w-2/3 overflow-hidden rounded"
                        style={{ backgroundColor: "rgba(201, 224, 255, 0.42)" }}
                      >
                        <ObsidianAtmosphericShimmer delay={0.1} />
                      </div>
                      <div
                        className="relative h-4 w-full overflow-hidden rounded"
                        style={{ backgroundColor: "rgba(201, 224, 255, 0.28)" }}
                      >
                        <ObsidianAtmosphericShimmer delay={0.16} />
                      </div>
                      <div
                        className="relative h-4 w-5/6 overflow-hidden rounded"
                        style={{ backgroundColor: "rgba(201, 224, 255, 0.28)" }}
                      >
                        <ObsidianAtmosphericShimmer delay={0.22} />
                      </div>
                    </div>
                  </framerMotion.div>
                )}

                {isPlaced && (
                  <framerMotion.div
                    key="placed-figure-2"
                    layout
                    initial={{ opacity: 0, y: 14, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={NOTES_SPRING}
                    className="rounded-xl"
                  >
                    {/* Soft sky-blue arrival glow dissolving smoothly to transparent over 1.2s */}
                    <framerMotion.div
                      initial={{
                        backgroundColor: "rgba(201, 224, 255, 0.48)",
                        boxShadow: "0 0 28px rgba(127, 178, 255, 0.36)",
                      }}
                      animate={{
                        backgroundColor: "rgba(201, 224, 255, 0)",
                        boxShadow: "0 0 0px rgba(127, 178, 255, 0)",
                      }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="flex flex-col gap-4 rounded-xl p-2"
                    >
                      <framerMotion.div
                        initial={{ opacity: 0, filter: "blur(3px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                        className="aspect-[1672/941] w-full overflow-hidden rounded-sm"
                      >
                        <img
                          src="/app-to-app-bridge/equinoctial-gnomon.png"
                          alt="Figure 2: Empirical Reconstruction — Equinoctial Gnomon Complex"
                          className="h-full w-full object-cover"
                        />
                      </framerMotion.div>

                      <framerMotion.div
                        initial={{ opacity: 0, filter: "blur(4px)", y: 4 }}
                        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                        transition={{
                          duration: 0.4,
                          delay: 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="flex flex-col gap-2 text-[16px] leading-[20px] text-[#212121]"
                      >
                        <p className="font-semibold">
                          Figure 2: Empirical Reconstruction — Equinoctial Gnomon Complex
                        </p>
                        <p>
                          {simplified
                            ? "Calibrated to Ujjain baseline (23° 10′ N): polar-sloped central sandstone gnomon paired with coplanar equatorial marble quadrant arcs for uniform diurnal shadow velocity."
                            : "Archival documentation verifies that the masonry quadrant's division standards descend directly from portable sighting rings (Dhanur Yantra) and gnomonic boards (Phalaka Yantra). By using a suspended plumb-bob to ensure true verticality, astronomers prevented settlement distortion from corrupting solar altitude calculations."}
                        </p>
                        {hasFormula && (
                          <p
                            className="font-mono text-[13px]"
                            style={{ color: colors.blue.deep }}
                          >
                            sin(α) = h / √(h² + s²) · jya(θ) = R·sin(θ)
                          </p>
                        )}
                      </framerMotion.div>
                    </framerMotion.div>
                  </framerMotion.div>
                )}
              </AnimatePresence>
            </framerMotion.div>
          </framerMotion.div>
        </div>
      </div>
    </framerMotion.section>
  );
};

const ObsidianAtmosphericShimmer: React.FC<{ delay?: number }> = ({
  delay = 0,
}) => (
  <framerMotion.div
    aria-hidden="true"
    className="absolute inset-0"
    initial={{ x: "-100%" }}
    animate={{ x: "100%" }}
    transition={{
      duration: 1.25,
      repeat: Infinity,
      ease: "easeInOut",
      delay,
    }}
    style={{
      background:
        "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.85) 42%, rgba(201, 224, 255, 0.62) 64%, transparent 100%)",
    }}
  />
);
