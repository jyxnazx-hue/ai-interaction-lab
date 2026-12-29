import React from "react";

/* Curved tray-arrow mark matching your Figma Task Funnel header & pill */
export const FunnelArrowIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 15,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M10.5 4.2C6.8 4.2 5 6.8 5 10.2C5 13 6.6 15.1 9 15.8" />
    <path d="M6.8 14.3L9.3 15.9L7.6 18" />
  </svg>
);

export const MicSvgIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 15,
  className = "",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="7" y="2.8" width="6" height="9.2" rx="3" />
    <path d="M4.5 9.8C4.5 12.8 7 15 10 15C13 15 15.5 12.8 15.5 9.8" />
    <path d="M10 15V17.6" />
  </svg>
);

export const ReplaySvgIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 10a6 6 0 1 1 1.76 4.24" />
    <path d="M4 6v4h4" />
  </svg>
);

export const AnimatedWaveform: React.FC<{
  active?: boolean;
  bars?: number;
  className?: string;
}> = ({ active = true, bars = 5, className = "" }) => (
  <div className={`inline-flex items-center gap-[3px] ${className}`}>
    {Array.from({ length: bars }).map((_, i) => (
      <span
        key={i}
        className={`w-[2px] rounded-full bg-current ${
          active ? "funnel-wave-bar" : "h-[4px]"
        }`}
        style={{
          animationDelay: `${i * 0.12}s`,
          height: active ? undefined : 4,
        }}
      />
    ))}
  </div>
);

export const CalendarAppIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="2" y="3" width="20" height="19" rx="5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
    <path d="M2 8C2 5.23858 4.23858 3 7 3H17C19.7614 3 22 5.23858 22 8V8.5H2V8Z" fill="#FF3B30" />
    <rect x="6.5" y="1.5" width="2" height="3.2" rx="1" fill="#334155" />
    <rect x="15.5" y="1.5" width="2" height="3.2" rx="1" fill="#334155" />
    <text
      x="12"
      y="17.8"
      textAnchor="middle"
      fill="#1E293B"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="Roboto Flex, Inter, system-ui, sans-serif"
    >
      16
    </text>
  </svg>
);

export const NotionAppIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M4.6 4.4L16.3 3.5C17.2 3.4 17.9 3.9 18.6 4.4L20.5 5.8C20.8 6 20.9 6.2 20.9 6.5V19.6C20.9 20.4 20.4 20.9 19.6 20.9L6.4 21.7C5.6 21.7 5.1 21.3 4.6 20.7L3.4 19C3.1 18.6 3 18.2 3 17.7V5.9C3 5.1 3.7 4.5 4.6 4.4Z"
      fill="#FFFFFF"
      stroke="#111111"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M5.5 6.4L19.4 5.6V19.4L5.5 20.2V6.4Z" fill="#FFFFFF" />
    <path
      d="M8.3 17.5V9.3H10.2L14.1 15.1V9.3H16V17.5H14.2L10.2 11.5V17.5H8.3Z"
      fill="#111111"
    />
  </svg>
);

export const MailAppIcon: React.FC<{ size?: number; needsChoice?: boolean }> = ({
  size = 20,
  needsChoice = false,
}) => (
  <div className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="4" width="20" height="16" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <path d="M2.5 7.5L12 13.8L21.5 7.5" stroke="#EA4335" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 7.5V18C3 19.1 3.9 20 5 20H19C20.1 20 21 19.1 21 18V7.5" stroke="#4285F4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
    {needsChoice && (
      <span
        className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-[1.5px] border-white bg-[#D97706]"
        aria-label="Needs choice"
      />
    )}
  </div>
);