import React from "react";

export const WindowsStartIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="8.5" height="8.5" rx="1.5" fill="#2F5FC4" />
    <rect x="12.5" y="3" width="8.5" height="8.5" rx="1.5" fill="#4B84E8" />
    <rect x="3" y="12.5" width="8.5" height="8.5" rx="1.5" fill="#4B84E8" />
    <rect x="12.5" y="12.5" width="8.5" height="8.5" rx="1.5" fill="#7FB2FF" />
  </svg>
);

export const PhotosFluentIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2.5" y="4" width="19" height="16" rx="3" fill="#27272A" />
    <circle cx="8.5" cy="9.5" r="2" fill="#F2A878" />
    <path
      d="M4.5 17.5L9.5 12.2C9.9 11.8 10.5 11.8 10.9 12.2L14 15.4L16.2 13.2C16.6 12.8 17.2 12.8 17.6 13.2L19.8 15.5V17.5C19.8 18.1 19.3 18.5 18.8 18.5H5.5C4.9 18.5 4.5 18.1 4.5 17.5Z"
      fill="#7FB2FF"
    />
  </svg>
);

export const ObsidianFluentIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12.6 2.3L6.2 6.6L4.5 14.3L10.3 21.5L16.8 19.4L19.5 11.2L12.6 2.3Z"
      fill="#6C47C4"
    />
    <path
      d="M12.6 2.3L10.3 12.5L16.8 19.4L19.5 11.2L12.6 2.3Z"
      fill="#9D7BF2"
    />
    <path
      d="M10.3 12.5L4.5 14.3L10.3 21.5L16.8 19.4L10.3 12.5Z"
      fill="#5231A3"
    />
  </svg>
);

export const IndexFluentIcon: React.FC<{ size?: number; active?: boolean }> = ({
  size = 18,
  active = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="9"
      fill={active ? "#C9E0FF" : "#EEF4FF"}
      stroke="#2F5FC4"
      strokeWidth="1.6"
    />
    <path
      d="M12 6.5L13.5 10.5L17.5 12L13.5 13.5L12 17.5L10.5 13.5L6.5 12L10.5 10.5L12 6.5Z"
      fill="#2F5FC4"
    />
  </svg>
);
