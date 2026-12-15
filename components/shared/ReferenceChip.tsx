import React from "react";
import {
  FileText,
  CalendarBlank,
  EnvelopeSimple,
  Microphone,
  Image as ImageIcon,
  LinkSimple,
} from "@phosphor-icons/react";
import { HAISurface, colors, radius, space } from "../../tokens";

export type ReferenceSourceType =
  | "document"
  | "calendar"
  | "mail"
  | "audio"
  | "image"
  | "link";

export interface ReferenceChipProps {
  sourceType: ReferenceSourceType;
  label: string;
  surface?: HAISurface;
  onClick?: () => void;
}

export const ReferenceChip: React.FC<ReferenceChipProps> = ({
  sourceType,
  label,
  surface = "light",
  onClick,
}) => {
  const iconProps = { size: 12, weight: "regular" as const };

  const icon =
    sourceType === "document" ? (
      <FileText {...iconProps} />
    ) : sourceType === "calendar" ? (
      <CalendarBlank {...iconProps} />
    ) : sourceType === "mail" ? (
      <EnvelopeSimple {...iconProps} />
    ) : sourceType === "audio" ? (
      <Microphone {...iconProps} />
    ) : sourceType === "image" ? (
      <ImageIcon {...iconProps} />
    ) : (
      <LinkSimple {...iconProps} />
    );

  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 font-medium transition-opacity hover:opacity-85"
      style={{
        borderRadius: radius.chip,
        padding: `3px ${space[1]}`,
        fontSize: "12px",
        lineHeight: 1.3,
        backgroundColor: colors.surface[surface].surface2,
        color: colors.surface[surface].textMuted,
        border: `1px solid ${colors.surface[surface].borderHairline}`,
      }}
    >
      <span style={{ color: colors.surface[surface].textPrimary }}>{icon}</span>
      <span>{label}</span>
    </Tag>
  );
};