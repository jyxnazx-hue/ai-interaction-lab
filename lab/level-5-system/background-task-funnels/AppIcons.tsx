import React from "react";

export const CalendarAppIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="2" y="3" width="20" height="19" rx="5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
    <path d="M2 8C2 5.23858 4.23858 3 7 3H17C19.7614 3 22 5.23858 22 8V8.5H2V8Z" fill="#EA4335" />
    <rect x="6.5" y="1.5" width="2" height="3.2" rx="1" fill="#334155" />
    <rect x="15.5" y="1.5" width="2" height="3.2" rx="1" fill="#334155" />
    <text
      x="12"
      y="17.8"
      textAnchor="middle"
      fill="#1E293B"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="Inter, system-ui, sans-serif"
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
      <defs>
        <linearGradient id="mail-grad" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <rect x="2" y="4" width="20" height="16" rx="4.5" fill="url(#mail-grad)" />
      <path
        d="M3.5 6.5L11.2 12.2C11.68 12.55 12.32 12.55 12.8 12.2L20.5 6.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {needsChoice && (
      <span
        className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#BA7517]"
        aria-label="Needs choice"
      />
    )}
  </div>
);