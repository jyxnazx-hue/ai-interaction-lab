import React from "react";
import { AnimatePresence, motion as framerMotion } from "framer-motion";
import { HAISurface, colors, motion, radius, space } from "../../tokens";

export interface LiveCaptionProps {
  listening: boolean;
  interim: string;
  final: string;
  surface?: HAISurface;
}

export const LiveCaption: React.FC<LiveCaptionProps> = ({
  listening,
  interim,
  final,
  surface = "light",
}) => {
  const hasWords = Boolean(interim.trim() || final.trim());
  const visible = listening || hasWords;

  return (
    <AnimatePresence>
      {visible && (
        <framerMotion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={motion.fade}
          className="line-clamp-2 max-w-full"
          style={{
            borderRadius: radius.pill,
            padding: `${space[1]} ${space[2]}`,
            fontSize: "13px",
            lineHeight: 1.4,
            backgroundColor: colors.surface[surface].surface2,
            border: `1px solid ${colors.surface[surface].borderHairline}`,
          }}
        >
          {final && (
            <span style={{ color: colors.surface[surface].textPrimary }}>
              {final}{" "}
            </span>
          )}
          {interim && (
            <span style={{ color: colors.surface[surface].textMuted }}>
              {interim}
            </span>
          )}
          {!final && !interim && (
            <span style={{ color: colors.surface[surface].textMuted }}>
              Listening...
            </span>
          )}
        </framerMotion.div>
      )}
    </AnimatePresence>
  );
};
