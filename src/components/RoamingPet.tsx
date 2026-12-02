import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CursorState, RoamingPetConfig } from '../types';

const INK = '#2C1E16';

interface RoamingPetProps {
  config: RoamingPetConfig;
  partnerCursors: CursorState[];
  captureMode?: boolean;
  onPetTap: (x: number, y: number, petType: 'cat' | 'corgi', petName: string) => void;
}

const WalkingCatSVG: React.FC<{ sleeping: boolean }> = ({ sleeping }) => (
  <svg viewBox="0 0 96 74" className="w-full h-auto" fill="none">
    <ellipse cx="48" cy="67" rx="34" ry="5.5" fill={INK} opacity="0.18" />
    {/* Wagging tail */}
    <path
      d="M72 47 C86 43 90 25 81 20"
      stroke="#E69B56"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M72 47 C86 43 90 25 81 20"
      stroke={INK}
      strokeWidth="2.3"
      strokeLinecap="round"
      fill="none"
    />
    {/* Little paws */}
    <ellipse cx="32" cy="62" rx="6.5" ry="4.5" fill="#FFF6E5" stroke={INK} strokeWidth="2.1" />
    <ellipse cx="62" cy="62" rx="6.5" ry="4.5" fill="#FFF6E5" stroke={INK} strokeWidth="2.1" />
    {/* Plump ginger body */}
    <ellipse cx="50" cy="49" rx="25" ry="16" fill="#E69B56" stroke={INK} strokeWidth="2.5" />
    <path d="M44 34 Q47 41 43 46 M54 34 Q57 41 53 46 M64 36 Q66 42 63 47" stroke="#BA6827" strokeWidth="3" strokeLinecap="round" />
    {/* Cute cat head facing left */}
    <path d="M16 32 L14 16 L27 24 Z M37 24 L47 16 L45 32 Z" fill="#E69B56" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    <circle cx="31" cy="39" r="16" fill="#EEA764" stroke={INK} strokeWidth="2.5" />
    {sleeping ? (
      <path d="M22 39 Q25 42 28 39 M34 39 Q37 42 40 39" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
    ) : (
      <>
        <circle cx="25" cy="38" r="2.5" fill={INK} />
        <circle cx="37" cy="38" r="2.5" fill={INK} />
        <circle cx="24.2" cy="37.2" r="0.9" fill="#FFFDF7" />
        <circle cx="36.2" cy="37.2" r="0.9" fill="#FFFDF7" />
      </>
    )}
    <ellipse cx="20" cy="43" rx="3" ry="1.8" fill="#F28C8C" opacity="0.72" />
    <ellipse cx="42" cy="43" rx="3" ry="1.8" fill="#F28C8C" opacity="0.72" />
    <path d="M29 43 Q31 45.5 33 43" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
    {/* Red holiday scarf */}
    <path d="M22 52 Q33 57 45 52" stroke="#C84B31" strokeWidth="5.5" strokeLinecap="round" />
    <circle cx="31" cy="56" r="3.5" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
    {sleeping && (
      <text x="52" y="18" fill="#4A3222" fontSize="13" fontWeight="700" fontFamily="Fredoka, sans-serif">
        zZ
      </text>
    )}
  </svg>
);

const WalkingCorgiSVG: React.FC<{ sleeping: boolean }> = ({ sleeping }) => (
  <svg viewBox="0 0 100 78" className="w-full h-auto" fill="none">
    <ellipse cx="50" cy="70" rx="36" ry="5.5" fill={INK} opacity="0.18" />
    {/* Fluffy corgi butt nub tail */}
    <circle cx="79" cy="45" r="7" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
    {/* Short stubby corgi legs */}
    <rect x="28" y="54" width="10" height="14" rx="5" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
    <rect x="60" y="54" width="10" height="14" rx="5" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
    {/* Loaf body */}
    <rect x="24" y="34" width="54" height="28" rx="14" fill="#E39950" stroke={INK} strokeWidth="2.5" />
    <path d="M28 56 Q50 63 72 56" fill="#FFFDF7" />
    {/* Big corgi ears */}
    <path d="M18 28 L12 8 L31 19 Z" fill="#DF954B" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M40 22 L49 8 L49 27 Z" fill="#DF954B" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
    {/* Head */}
    <circle cx="31" cy="36" r="17" fill="#E69E56" stroke={INK} strokeWidth="2.5" />
    <ellipse cx="26" cy="41" rx="11" ry="9" fill="#FFFDF7" />
    {sleeping ? (
      <path d="M20 35 Q23 38 26 35 M33 35 Q36 38 39 35" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
    ) : (
      <>
        <circle cx="23" cy="34" r="2.5" fill={INK} />
        <circle cx="36" cy="34" r="2.5" fill={INK} />
      </>
    )}
    <ellipse cx="26" cy="40" rx="3.8" ry="2.6" fill={INK} />
    <ellipse cx="26" cy="45.5" rx="2.6" ry="3" fill="#F2849E" stroke={INK} strokeWidth="1.4" />
    {/* Festive green bowtie */}
    <path d="M35 51 L27 47 V55 Z M35 51 L43 47 V55 Z" fill="#2D5A27" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="35" cy="51" r="2.6" fill="#FFD166" stroke={INK} strokeWidth="1.4" />
  </svg>
);

export const RoamingPet: React.FC<RoamingPetProps> = ({
  config,
  partnerCursors,
  captureMode = false,
  onPetTap,
}) => {
  const [pos, setPos] = useState({ x: 34, y: 88 });
  const [facingRight, setFacingRight] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [sleeping, setSleeping] = useState(false);

  const posRef = useRef(pos);
  posRef.current = pos;
  const cursorsRef = useRef(partnerCursors);
  cursorsRef.current = partnerCursors;

  useEffect(() => {
    if (!config.enabled) return;

    const pickNextMove = () => {
      // Check if a partner cursor is near the floor -> playfully trot over toward it!
      const floorCursor = cursorsRef.current.find((c) => c.y >= 62 && c.y <= 96);
      let targetX: number;
      let targetY: number;

      if (floorCursor) {
        targetX = Math.max(16, Math.min(78, floorCursor.x));
        targetY = Math.max(79, Math.min(92, floorCursor.y));
        setSleeping(false);
      } else {
        // 25% chance to take a cozy little nap
        if (Math.random() < 0.25) {
          setIsWalking(false);
          setSleeping(true);
          return;
        }
        setSleeping(false);
        targetX = 18 + Math.random() * 60;
        targetY = 80 + Math.random() * 12;
      }

      const dx = targetX - posRef.current.x;
      if (Math.abs(dx) > 2) {
        setFacingRight(dx > 0);
      }
      setIsWalking(true);
      setPos({ x: targetX, y: targetY });

      window.setTimeout(() => {
        setIsWalking(false);
      }, 2200);
    };

    const timer = window.setInterval(pickNextMove, 4400);
    return () => window.clearInterval(timer);
  }, [config.enabled]);

  if (!config.enabled) return null;

  return (
    <motion.div
      data-roaming-pet="true"
      animate={{ left: `${pos.x}%`, top: `${pos.y}%` }}
      transition={{ duration: 2.2, ease: 'easeInOut' }}
      className="pointer-events-auto absolute z-[19] -translate-x-1/2 -translate-y-1/2"
      style={{ width: '13.5%' }}
    >
      <motion.button
        type="button"
        animate={
          isWalking && !captureMode
            ? { y: [0, -4, 0, -4, 0], rotate: [-3, 3, -3, 3, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={isWalking ? { duration: 0.75, repeat: Infinity } : { duration: 0.2 }}
        whileTap={captureMode ? undefined : { scale: 1.15 }}
        onClick={(e) => {
          if (captureMode) return;
          e.stopPropagation();
          setSleeping(false);
          onPetTap(pos.x, pos.y, config.petType, config.name);
        }}
        title={`แตะเล่นกับ ${config.name}`}
        className="relative w-full cursor-pointer focus:outline-none"
      >
        <div
          className="w-full drop-shadow-[1px_2px_2px_rgba(44,30,22,0.25)] transition-transform duration-300"
          style={{ transform: facingRight ? 'scaleX(-1)' : undefined }}
        >
          {config.petType === 'corgi' ? (
            <WalkingCorgiSVG sleeping={sleeping} />
          ) : (
            <WalkingCatSVG sleeping={sleeping} />
          )}
        </div>
        {!captureMode && config.name && (
          <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-cream-100/95 border border-espresso rounded-full text-[9px] font-bold text-espresso whitespace-nowrap shadow-sm leading-none">
            {config.name}
          </span>
        )}
      </motion.button>
    </motion.div>
  );
};
