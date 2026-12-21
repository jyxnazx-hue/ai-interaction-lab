import React, { useCallback, useEffect, useRef, useState } from "react";

export interface VoiceInputProps {
  /** Selected whole-image label/src so the composer reacts to it while listening */
  selectedImage?: { label: string; src: string } | null;
  /** Selected text snippet from SelectableTextBlock */
  selectedText?: string;
  /** Optional callback when the user hits send */
  onSend?: (payload: {
    transcript: string;
    hasImage: boolean;
    selectedText: string;
  }) => void;
  /** Optional callback to tell parent whether the mic is currently active */
  onListeningChange?: (listening: boolean) => void;
  className?: string;
}

const BAR_COUNT = 54;

export const VoiceInput: React.FC<VoiceInputProps> = ({
  selectedImage = null,
  selectedText = "",
  onSend,
  onListeningChange,
  className = "",
}) => {
  const [listening, setListening] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [interim, setInterim] = useState("");
  const [mode, setMode] = useState<"chat" | "cowork">("chat");
  const [levels, setLevels] = useState<number[]>(() =>
    Array.from({ length: BAR_COUNT }, () => 0)
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);
  const recognitionRef = useRef<any>(null);

  const hasContext = Boolean(selectedImage) || selectedText.trim().length > 0;
  const fullTranscript = [...lines, interim].filter(Boolean).join(" ").trim();

  const stopAll = useCallback(() => {
    setListening(false);
    onListeningChange?.(false);
    cancelAnimationFrame(rafRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore if already stopped
      }
      recognitionRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    analyserRef.current = null;
    setLevels(Array.from({ length: BAR_COUNT }, () => 0));
    setInterim("");
  }, [onListeningChange]);

  const startListening = useCallback(async () => {
    setListening(true);
    onListeningChange?.(true);
    setInterim("");

    // 1. Live microphone waveform (falls back smoothly if mic isn't available)
    let usingRealMic = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyserRef.current = analyser;
      usingRealMic = true;
    } catch {
      usingRealMic = false;
    }

    const freqData = new Uint8Array(64);
    let t = 0;

    const tick = () => {
      t += 0.09;
      if (usingRealMic && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        const next = Array.from({ length: BAR_COUNT }, (_, i) => {
          // Mirror center-out for a calmer, balanced waveform
          const centerDist = Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
          const bin = Math.min(
            freqData.length - 1,
            Math.floor(centerDist * 28)
          );
          const v = freqData[bin] / 255;
          return Math.min(1, v * 1.15);
        });
        setLevels(next);
      } else {
        // Gentle simulated wave so demos still look alive without a mic
        const next = Array.from({ length: BAR_COUNT }, (_, i) => {
          const envelope = 1 - Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
          const wave =
            0.35 +
            0.35 * Math.sin(t * 2.1 + i * 0.35) +
            0.2 * Math.sin(t * 3.7 - i * 0.22);
          return Math.max(0.06, wave * envelope * 0.75);
        });
        setLevels(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    // 2. Native Web Speech API live line-by-line transcription
    const SpeechRec =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          let latestInterim = "";
          const newFinals: string[] = [];

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const phrase = event.results[i][0].transcript.trim();
            if (!phrase) continue;
            if (event.results[i].isFinal) {
              newFinals.push(phrase);
            } else {
              latestInterim += (latestInterim ? " " : "") + phrase;
            }
          }

          if (newFinals.length > 0) {
            setLines((prev) => [...prev, ...newFinals]);
          }
          setInterim(latestInterim);
        };

        rec.onerror = () => {
          // Keep waveform alive even if speech recognition isn't supported
        };

        rec.start();
        recognitionRef.current = rec;
      } catch {
        // Ignore startup errors
      }
    }
  }, [onListeningChange]);

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [stopAll]);

  const handleToggleMic = () => {
    if (listening) {
      stopAll();
    } else {
      startListening();
    }
  };

  const handleSend = () => {
    if (!fullTranscript && !hasContext) return;
    onSend?.({
      transcript: fullTranscript,
      hasImage: Boolean(selectedImage),
      selectedText,
    });
    stopAll();
    setLines([]);
    setInterim("");
  };

  const trimmedTextPreview =
    selectedText.trim().length > 42
      ? `${selectedText.trim().slice(0, 42)}…`
      : selectedText.trim();

  return (
    <div
      className={`relative w-full rounded-[22px] bg-white px-5 pb-3.5 pt-4 transition-all duration-300 ${
        listening ? "hai-composer-listening" : ""
      } ${className}`}
      style={{
        border: listening
          ? "1px solid rgba(15, 45, 102, 0.16)"
          : "1px solid rgba(15, 45, 102, 0.10)",
        boxShadow: listening
          ? undefined
          : "0 8px 26px -12px rgba(15, 45, 102, 0.08)",
      }}
    >
      {/* Active context pills — gently breathe when listening to image/text */}
      {hasContext && (
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          {selectedImage && (
            <div
              className={`flex items-center gap-2 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all ${
                listening ? "hai-context-listening" : ""
              }`}
              style={{
                backgroundColor: listening
                  ? "rgba(202, 220, 249, 0.55)"
                  : "rgba(202, 220, 249, 0.34)",
                color: "#0F2D66",
                border: "1px solid rgba(202, 220, 249, 0.9)",
              }}
            >
              <img
                src={selectedImage.src}
                alt={selectedImage.label}
                className="h-4 w-4 rounded-sm object-cover"
              />
              <span>{selectedImage.label}</span>
              {listening && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#0F2D66]" />
              )}
            </div>
          )}

          {trimmedTextPreview && (
            <div
              className={`flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] transition-all ${
                listening ? "hai-context-listening" : ""
              }`}
              style={{
                backgroundColor: listening
                  ? "rgba(202, 220, 249, 0.55)"
                  : "rgba(202, 220, 249, 0.34)",
                color: "#0F2D66",
                border: "1px solid rgba(202, 220, 249, 0.9)",
              }}
            >
              <span className="truncate italic">“{trimmedTextPreview}”</span>
              {listening && (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F2D66]" />
              )}
            </div>
          )}
        </div>
      )}

      {/* Top area: line-by-line live transcript */}
      <div className="min-h-11 space-y-1 text-[15px] leading-relaxed">
        {lines.map((line, i) => (
          <p
            key={`${i}-${line.slice(0, 8)}`}
            className="hai-transcript-line"
            style={{ color: "#0F2D66" }}
          >
            {line}
          </p>
        ))}

        {interim && (
          <p
            className="hai-transcript-line italic"
            style={{ color: "rgba(15, 45, 102, 0.58)" }}
          >
            {interim}
          </p>
        )}

        {!listening && lines.length === 0 && !interim && (
          <p className="italic" style={{ color: "rgba(15, 45, 102, 0.34)" }}>
            {hasContext
              ? "Click the dot line or mic to ask about your selection…"
              : "Tap listen to start speaking…"}
          </p>
        )}

        {listening && lines.length === 0 && !interim && (
          <p className="italic" style={{ color: "rgba(15, 45, 102, 0.48)" }}>
            Listening…
          </p>
        )}
      </div>

      {/* Bottom control bar: + | Chat/Cowork | Dotted line → Waveform | Stop/Mic | Send */}
      <div className="mt-3.5 flex items-center gap-3">
        <button
          type="button"
          onClick={handleToggleMic}
          title="Add or listen"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[18px] transition-colors hover:bg-[#CADCF9]/35"
          style={{ color: "rgba(15, 45, 102, 0.65)" }}
        >
          +
        </button>

        {/* Minimal mode toggle matching reference */}
        <div
          className="flex shrink-0 items-center rounded-full p-0.5 text-[12px]"
          style={{ backgroundColor: "rgba(15, 45, 102, 0.06)" }}
        >
          {(["chat", "cowork"] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className="rounded-full px-2.5 py-0.5 capitalize transition-all"
                style={{
                  backgroundColor: active ? "#FFFFFF" : "transparent",
                  color: active ? "#0F2D66" : "rgba(15, 45, 102, 0.48)",
                  fontWeight: active ? 500 : 400,
                  boxShadow: active
                    ? "0 1px 3px rgba(15, 45, 102, 0.08)"
                    : "none",
                }}
              >
                {m}
              </button>
            );
          })}
        </div>

        {/* Center dotted listening line that lifts into waveform bars */}
        <button
          type="button"
          onClick={handleToggleMic}
          aria-label={listening ? "Stop listening" : "Start listening"}
          className="flex h-8 flex-1 items-center justify-between gap-0.75 overflow-hidden px-1"
        >
          {levels.map((lvl, i) => {
            const barHeight = listening
              ? Math.max(3, Math.round(lvl * 22))
              : 2.5;
            return (
              <span
                key={i}
                className="block rounded-full transition-all duration-75"
                style={{
                  width: "2.5px",
                  height: `${barHeight}px`,
                  backgroundColor: listening
                    ? lvl > 0.45
                      ? "#0F2D66"
                      : "#8AB4F5"
                    : "rgba(15, 45, 102, 0.24)",
                  opacity: listening ? 0.45 + lvl * 0.55 : 0.75,
                }}
              />
            );
          })}
        </button>

        {/* Stop / Listen square button */}
        <button
          type="button"
          onClick={handleToggleMic}
          title={listening ? "Stop listening" : "Start listening"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors"
          style={{
            backgroundColor: listening
              ? "rgba(202, 220, 249, 0.72)"
              : "rgba(15, 45, 102, 0.05)",
          }}
        >
          {listening ? (
            <span
              className="h-2.5 w-2.5 rounded-[2.5px]"
              style={{ backgroundColor: "#0F2D66" }}
            />
          ) : (
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: "#0F2D66" }}
            />
          )}
        </button>

        {/* Send arrow button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!fullTranscript && !hasContext}
          title="Send"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all disabled:opacity-35"
          style={{
            backgroundColor: "#0F2D66",
            color: "#FFFFFF",
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 13V3" />
            <path d="M3.5 7.5L8 3l4.5 4.5" />
          </svg>
        </button>
      </div>
    </div>
  );
};