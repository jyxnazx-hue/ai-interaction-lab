import React, { useEffect, useState } from "react";
import { AIPointerProvider } from "./AIPointer";
import { ImageSelection } from "./ImageSelection";
import { SelectableTextBlock, SemanticPhrase } from "./TextSelection";

const PLATES = [
  { id: "astrolabe", label: "Astrolabe", src: "/idle-state/astrolabe-figure.png" },
  { id: "armillary", label: "Armillary", src: "/idle-state/zebu-armillary.png" },
  { id: "gnomon", label: "Gnomon", src: "/idle-state/zebu-gnomon.png" },
] as const;

export const SelectionLab: React.FC = () => {
  const [plateId, setPlateId] = useState<(typeof PLATES)[number]["id"]>("astrolabe");
  const [imageSelected, setImageSelected] = useState(false);
  const [selectedPhrases, setSelectedPhrases] = useState<string[]>(["p1"]);

  const activePlate = PLATES.find((p) => p.id === plateId) ?? PLATES[0];

  const togglePhrase = (id: string) => {
    setSelectedPhrases((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setImageSelected(false);
        setSelectedPhrases([]);
        window.getSelection()?.removeAllRanges();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const hasSelection = imageSelected || selectedPhrases.length > 0;

  return (
    <AIPointerProvider>
      <main
        className="flex min-h-screen w-full items-center justify-center px-6 py-12 md:px-12"
        style={{ backgroundColor: "var(--hai-bg)" }}
      >
        <div className="relative grid w-full max-w-5xl grid-cols-1 items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
          {/* Quiet Clear button — shown only when active */}
          {hasSelection && (
            <button
              type="button"
              onClick={() => {
                setImageSelected(false);
                setSelectedPhrases([]);
                window.getSelection()?.removeAllRanges();
              }}
              className="fixed right-6 top-5 z-50 px-2 py-1 text-[12px] transition-opacity hover:opacity-100"
              style={{ color: "var(--hai-muted)", opacity: 0.72 }}
            >
              Clear
            </button>
          )}

          {/* LEFT: Image stays softly glowing after click, even on mouse leave */}
          <div className="flex flex-col items-center gap-4">
            <ImageSelection
              selected={imageSelected}
              onToggle={() => setImageSelected((s) => !s)}
              className="w-full"
              style={{ aspectRatio: "4 / 3" }}
            >
              <div className="flex h-full w-full items-center justify-center bg-white p-2">
                <img
                  src={activePlate.src}
                  alt={activePlate.label}
                  draggable={false}
                  className="h-full w-full object-contain"
                />
              </div>
            </ImageSelection>

            {/* Minimal plate switcher */}
            <div className="flex items-center gap-4">
              {PLATES.map((plate) => {
                const active = plate.id === plateId;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => {
                      setPlateId(plate.id);
                      setImageSelected(false);
                    }}
                    className="text-[12px] transition-colors"
                    style={{
                      color: active ? "#2B5CAD" : "rgba(31, 36, 45, 0.42)",
                      fontWeight: active ? 500 : 400,
                    }}
                  >
                    {plate.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Crisp prose — selecting text won't clear the image selection */}
          <SelectableTextBlock className="hai-serif text-[20px] leading-[1.78] text-[#222731]">
            <p className="mb-5">
              In medieval astronomical observation, velocity was rarely described as an abstract number alone. Scholars measured motion across{" "}
              <SemanticPhrase
                selected={selectedPhrases.includes("p1")}
                onToggle={() => togglePhrase("p1")}
              >
                progressively narrower time intervals
              </SemanticPhrase>
              , watching how a sweeping secant chord converges cleanly onto the tangent line at the apogee.
            </p>
            <p>
              Point at an instrument plate or trace across{" "}
              <SemanticPhrase
                selected={selectedPhrases.includes("p2")}
                onToggle={() => togglePhrase("p2")}
              >
                any phrase in this passage
              </SemanticPhrase>{" "}
              to test the soft gradient ink without boxes or borders.
            </p>
          </SelectableTextBlock>
        </div>
      </main>
    </AIPointerProvider>
  );
};

export default SelectionLab;