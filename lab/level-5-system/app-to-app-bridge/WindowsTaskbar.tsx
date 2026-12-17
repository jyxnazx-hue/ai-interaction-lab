import React, { useEffect, useState } from "react";
import { AnimatePresence, motion as framerMotion } from "framer-motion";
import {
  BatteryFull,
  MagnifyingGlass,
  SpeakerHigh,
  WifiHigh,
  X,
} from "@phosphor-icons/react";
import { colors, layers, radius } from "../../../tokens";
import {
  IndexFluentIcon,
  ObsidianFluentIcon,
  PhotosFluentIcon,
  WindowsStartIcon,
} from "./FluentIcons";
import { WindowId, WindowMeta } from "./types";

export interface WindowsTaskbarProps {
  windows: Record<WindowId, WindowMeta>;
  focusedWindow: WindowId;
  isListening: boolean;
  onTaskbarClick: (id: WindowId) => void;
  onCloseFromPreview: (id: WindowId) => void;
}

export const WindowsTaskbar: React.FC<WindowsTaskbarProps> = ({
  windows,
  focusedWindow,
  isListening,
  onTaskbarClick,
  onCloseFromPreview,
}) => {
  const [clock, setClock] = useState(() => new Date());
  const [hoveredApp, setHoveredApp] = useState<WindowId | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [startOpen, setStartOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = clock.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  const dateStr = clock.toLocaleDateString([], {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });

  const appItems: Array<{
    id: WindowId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    previewImg?: string;
  }> = [
    {
      id: "photos",
      title: "Observational_Instruments.png",
      subtitle: "Photos",
      icon: <PhotosFluentIcon size={20} />,
      previewImg: "/app-to-app-bridge/observational-instruments.png",
    },
    {
      id: "obsidian",
      title: "Scientific Enquiry",
      subtitle: "Obsidian",
      icon: <ObsidianFluentIcon size={20} />,
      previewImg: "/app-to-app-bridge/astrolabe-plate.png",
    },
    {
      id: "index",
      title: "Index",
      subtitle: "System AI",
      icon: (
        <IndexFluentIcon
          size={20}
          active={windows.index.open && !windows.index.minimized}
        />
      ),
      previewImg: "/app-to-app-bridge/equinoctial-gnomon.png",
    },
  ];

  return (
    <footer
      aria-label="Windows 11 Taskbar"
      className="relative flex h-[48px] shrink-0 items-center justify-between border-t px-3.5 select-none"
      style={{
        zIndex: layers.dock + 20,
        backgroundColor: "rgba(243, 246, 251, 0.78)",
        backdropFilter: "blur(28px) saturate(1.4)",
        WebkitBackdropFilter: "blur(28px) saturate(1.4)",
        borderColor: "rgba(255, 255, 255, 0.68)",
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 -1px 12px rgba(0, 0, 0, 0.05)",
        color: colors.surface.light.textPrimary,
      }}
    >
      {/* Left spacer to keep Windows 11 icons dead-center */}
      <div className="hidden min-w-[144px] sm:flex" />

      {/* Center: Windows 11 Start, Search, and Running App Icons */}
      <div className="relative mx-auto flex items-center gap-1">
        {/* Start Menu Popover */}
        <AnimatePresence>
          {startOpen && (
            <framerMotion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute bottom-[56px] left-1/2 w-[288px] -translate-x-1/2 rounded-xl border p-3.5 shadow-2xl"
              style={{
                backgroundColor: "rgba(248, 250, 253, 0.92)",
                backdropFilter: "blur(28px) saturate(1.3)",
                borderColor: "rgba(255, 255, 255, 0.72)",
                boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.06), 0 18px 40px rgba(15, 23, 42, 0.18)",
              }}
            >
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#212121]/55">
                Pinned
              </div>
              <div className="grid grid-cols-3 gap-2">
                {appItems.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    data-hai-cursor="control"
                    onClick={() => {
                      onTaskbarClick(app.id);
                      setStartOpen(false);
                    }}
                    className="flex flex-col items-center gap-1.5 rounded-lg p-2 text-[11.5px] font-medium transition-colors hover:bg-black/5"
                  >
                    {app.icon}
                    <span className="w-full truncate text-center">{app.subtitle}</span>
                  </button>
                ))}
              </div>
            </framerMotion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          data-hai-cursor="control"
          title="Start"
          aria-label="Start"
          onClick={() => setStartOpen((s) => !s)}
          className="flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-white/60"
        >
          <WindowsStartIcon size={18} />
        </button>

        {/* Fluent Acrylic Search Pill */}
        <div
          className="hidden h-7 items-center gap-2 border px-3 text-[12px] sm:flex"
          style={{
            borderRadius: radius.pill,
            backgroundColor: "rgba(255, 255, 255, 0.72)",
            borderColor: "rgba(0, 0, 0, 0.06)",
            width: "160px",
          }}
        >
          <MagnifyingGlass size={12.5} className="shrink-0 text-[#212121]/60" />
          <input
            type="text"
            data-hai-cursor="input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                if (q.includes("obs") || q.includes("scien")) onTaskbarClick("obsidian");
                else if (q.includes("ind") || q.includes("ai")) onTaskbarClick("index");
                else onTaskbarClick("photos");
                setSearchQuery("");
              }
            }}
            placeholder="Search"
            className="w-full bg-transparent text-[12px] text-[#212121] outline-none placeholder:text-[#212121]/55"
          />
        </div>

        {/* Running App Buttons with Windows 11 Hover Previews */}
        {appItems.map((item) => {
          const meta = windows[item.id];
          const isRunning = meta.open;
          const isFocused = isRunning && !meta.minimized && focusedWindow === item.id;
          const accentGlow = item.id === "index" && isListening;

          return (
            <div
              key={item.id}
              className="relative"
              onMouseEnter={() => setHoveredApp(item.id)}
              onMouseLeave={() =>
                setHoveredApp((prev) => (prev === item.id ? null : prev))
              }
            >
              {/* Windows 11 Hover Thumbnail Preview */}
              <AnimatePresence>
                {hoveredApp === item.id && isRunning && (
                  <framerMotion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="absolute bottom-[50px] left-1/2 w-[184px] -translate-x-1/2 overflow-hidden rounded-xl border p-2 shadow-xl"
                    style={{
                      backgroundColor: "rgba(248, 250, 253, 0.92)",
                      backdropFilter: "blur(24px)",
                      borderColor: "rgba(255, 255, 255, 0.72)",
                      boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.06), 0 12px 30px rgba(15, 23, 42, 0.16)",
                    }}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-1.5">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="shrink-0 scale-75">{item.icon}</span>
                        <span className="truncate text-[11px] font-medium text-[#212121]">
                          {item.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-hai-cursor="control"
                        aria-label={`Close ${item.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloseFromPreview(item.id);
                          setHoveredApp(null);
                        }}
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded hover:bg-black/10"
                      >
                        <X size={10} />
                      </button>
                    </div>
                    <button
                      type="button"
                      data-hai-cursor="control"
                      onClick={() => {
                        onTaskbarClick(item.id);
                        setHoveredApp(null);
                      }}
                      className="block h-[92px] w-full overflow-hidden rounded-md border border-black/[0.06] bg-white"
                    >
                      {item.previewImg && (
                        <img
                          src={item.previewImg}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  </framerMotion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                data-hai-cursor="control"
                aria-label={item.title}
                onClick={() => onTaskbarClick(item.id)}
                className="relative flex h-9 w-10 items-center justify-center rounded-md transition-colors hover:bg-white/60"
                style={{
                  backgroundColor: isFocused
                    ? "rgba(255, 255, 255, 0.78)"
                    : "transparent",
                  boxShadow: isFocused
                    ? "inset 0 0 0 1px rgba(255, 255, 255, 0.65), 0 1px 2px rgba(0,0,0,0.05)"
                    : "none",
                }}
              >
                {item.icon}
                {isRunning && (
                  <framerMotion.span
                    layout
                    className="absolute bottom-[2px] left-1/2 -translate-x-1/2 rounded-full"
                    animate={{
                      width: isFocused ? 16 : 6,
                      backgroundColor: accentGlow
                        ? "#7FB2FF"
                        : isFocused
                        ? "#2F5FC4"
                        : "rgba(26, 26, 26, 0.36)",
                    }}
                    transition={{ duration: 0.2 }}
                    style={{ height: "2.5px" }}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Right: Windows 11 System Tray */}
      <div className="flex min-w-[144px] items-center justify-end gap-2">
        <div
          className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-white/50"
          style={{ color: colors.surface.light.textPrimary }}
        >
          <WifiHigh size={13.5} weight="regular" />
          <SpeakerHigh size={13.5} weight="regular" />
          <BatteryFull size={14.5} weight="regular" />
        </div>
        <div className="rounded-md px-2 py-0.5 text-right leading-[1.12] hover:bg-white/50">
          <div className="text-[11px] font-medium text-[#212121]">
            {timeStr}
          </div>
          <div className="text-[10px] text-[#212121]/60">{dateStr}</div>
        </div>
      </div>
    </footer>
  );
};
