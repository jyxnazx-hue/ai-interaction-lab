import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "../tokens";

export interface TranscriptTimestamp {
  text: string;
  startMs: number;
  endMs: number;
}

export interface UseVoiceOptions {
  onFinalSilence?: (finalText: string) => void;
  silenceMs?: number;
}

export function useVoice(options: UseVoiceOptions = {}) {
  const { onFinalSilence, silenceMs = motion.silenceCommitMs } = options;

  const [listening, setListening] = useState(false);
  const [amp, setAmp] = useState(0);
  const [interim, setInterim] = useState("");
  const [final, setFinal] = useState("");
  const [simulated, setSimulated] = useState(false);
  const [timestamps, setTimestamps] = useState<TranscriptTimestamp[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedAmpRef = useRef(0);
  const lastFrameTimeRef = useRef<number>(performance.now());
  const silenceTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const sessionStartRef = useRef<number>(0);
  const phraseStartRef = useRef<number>(0);
  const finalBufferRef = useRef("");

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearSilenceTimer();
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore already stopped
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    smoothedAmpRef.current = 0;
    setAmp(0);
    setListening(false);
  }, [clearSilenceTimer]);

  const scheduleSilenceCommit = useCallback(
    (latestFinal: string) => {
      clearSilenceTimer();
      silenceTimerRef.current = window.setTimeout(() => {
        if (onFinalSilence && latestFinal.trim()) {
          onFinalSilence(latestFinal.trim());
        }
      }, silenceMs);
    },
    [clearSilenceTimer, onFinalSilence, silenceMs]
  );

  const start = useCallback(async () => {
    stop();
    setInterim("");
    setFinal("");
    finalBufferRef.current = "";
    sessionStartRef.current = performance.now();
    phraseStartRef.current = 0;
    setListening(true);

    // 1. Real Microphone Amplitude via Web Audio API
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setSimulated(false);

      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.25;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      lastFrameTimeRef.current = performance.now();

      const tick = (now: number) => {
        if (!analyserRef.current) return;
        const dt = Math.max(1, now - lastFrameTimeRef.current);
        lastFrameTimeRef.current = now;

        analyserRef.current.getByteTimeDomainData(dataArray);
        let sumSquares = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const centered = (dataArray[i] - 128) / 128;
          sumSquares += centered * centered;
        }
        const rms = Math.min(1, Math.sqrt(sumSquares / dataArray.length) * 3.2);

        // Fast attack (~60ms), slow release (~220ms)
        const tau = rms > smoothedAmpRef.current ? 60 : 220;
        const alpha = 1 - Math.exp(-dt / tau);
        smoothedAmpRef.current += (rms - smoothedAmpRef.current) * alpha;
        setAmp(Number(smoothedAmpRef.current.toFixed(3)));

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Mic denied or unavailable — mark simulated cleanly
      setSimulated(true);
      setAmp(0);
    }

    // 2. SpeechRecognition with interimResults
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        let interimTranscript = "";
        let newlyFinalized = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? "";
          if (result.isFinal) {
            newlyFinalized += text;
          } else {
            interimTranscript += text;
          }
        }

        if (interimTranscript) {
          if (phraseStartRef.current === 0) {
            phraseStartRef.current = performance.now() - sessionStartRef.current;
          }
          setInterim(interimTranscript.trim());
          clearSilenceTimer();
        }

        if (newlyFinalized) {
          const nowOffset = performance.now() - sessionStartRef.current;
          const clean = newlyFinalized.trim();
          finalBufferRef.current = `${finalBufferRef.current} ${clean}`.trim();
          setFinal(finalBufferRef.current);
          setInterim("");
          setTimestamps((prev) => [
            ...prev,
            {
              text: clean,
              startMs: Math.round(phraseStartRef.current || Math.max(0, nowOffset - 800)),
              endMs: Math.round(nowOffset),
            },
          ]);
          phraseStartRef.current = 0;
          scheduleSilenceCommit(finalBufferRef.current);
        }
      };

      rec.onerror = () => {
        // Keep fallback active without crashing
      };

      try {
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // ignore start race
      }
    }
  }, [clearSilenceTimer, scheduleSilenceCommit, stop]);

  // Text-input fallback for retakes / mic-denied environments
  const submitFallbackText = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const nowOffset = performance.now() - (sessionStartRef.current || performance.now());
      finalBufferRef.current = clean;
      setFinal(clean);
      setInterim("");
      setSimulated(true);
      setTimestamps((prev) => [
        ...prev,
        { text: clean, startMs: Math.max(0, Math.round(nowOffset - 600)), endMs: Math.round(nowOffset) },
      ]);
      scheduleSilenceCommit(clean);
    },
    [scheduleSilenceCommit]
  );

  const exportSrt = useCallback(() => {
    const fmt = (ms: number) => {
      const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
      const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
      const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
      const rem = String(ms % 1000).padStart(3, "0");
      return `${h}:${m}:${s},${rem}`;
    };
    return timestamps
      .map((item, idx) => `${idx + 1}\n${fmt(item.startMs)} --> ${fmt(item.endMs)}\n${item.text}\n`)
      .join("\n");
  }, [timestamps]);

  useEffect(() => stop, [stop]);

  return {
    amp,
    interim,
    final,
    listening,
    simulated,
    timestamps,
    start,
    stop,
    submitFallbackText,
    exportSrt,
  };
}