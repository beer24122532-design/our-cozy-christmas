import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CURSOR_COLOR_META, CursorState } from '../types';
import { DecorationSVG, HandCursorSVG, SparkleStarSVG } from './HandDrawnSVGs';

interface MultiplayerCursorsProps {
  cursors: CursorState[];
  hidden?: boolean;
}

export const MultiplayerCursors: React.FC<MultiplayerCursorsProps> = ({ cursors, hidden }) => {
  if (hidden) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      <AnimatePresence>
        {cursors.map((cursor) => {
          const palette = CURSOR_COLOR_META[cursor.color] || CURSOR_COLOR_META.pink;
          const showSparkles =
            cursor.isDragging || (cursor.sparkleAt && Date.now() - cursor.sparkleAt < 1400);

          return (
            <motion.div
              key={cursor.playerId}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{
                opacity: 1,
                scale: 1,
                left: `${cursor.x}%`,
                top: `${cursor.y}%`,
              }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{
                left: { type: 'spring', stiffness: 320, damping: 28, mass: 0.45 },
                top: { type: 'spring', stiffness: 320, damping: 28, mass: 0.45 },
                opacity: { duration: 0.2 },
              }}
              className="absolute -translate-x-2 -translate-y-1 will-change-transform"
            >
              {/* Subtle item ghost if partner is actively dragging a decoration */}
              {cursor.isDragging && cursor.draggingType && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.88, rotate: [-4, 4, -4] }}
                  transition={{ rotate: { repeat: Infinity, duration: 1.2 } }}
                  className="absolute -top-11 -left-5 w-11 h-11 drop-shadow-md"
                >
                  <DecorationSVG type={cursor.draggingType} />
                </motion.div>
              )}

              {/* Twinkling sparkles around cursor when dragging or dropping */}
              {showSparkles && (
                <>
                  <motion.div
                    animate={{ scale: [0.6, 1.2, 0.6], rotate: [0, 35, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 0.85 }}
                    className="absolute -top-4 -left-4 w-4 h-4"
                  >
                    <SparkleStarSVG color="#FFD166" />
                  </motion.div>
                  <motion.div
                    animate={{ scale: [0.7, 1.15, 0.7], rotate: [0, -30, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 0.95, delay: 0.25 }}
                    className="absolute -top-3 left-6 w-3.5 h-3.5"
                  >
                    <SparkleStarSVG color="#FFB5C2" />
                  </motion.div>
                </>
              )}

              {/* Hand-drawn cartoon pointing hand */}
              <div className="relative flex items-start">
                <HandCursorSVG
                  fill="#FFF8EC"
                  className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-[1px_2px_0px_rgba(44,30,22,0.45)] -rotate-12"
                />

                {/* Cute pastel pill name badge */}
                <div
                  className="ml-0.5 mt-3.5 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold whitespace-nowrap rounded-full border-2 border-espresso shadow-sketch-sm leading-tight"
                  style={{
                    backgroundColor: palette.bg,
                    color: palette.text,
                  }}
                >
                  {cursor.name}
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
