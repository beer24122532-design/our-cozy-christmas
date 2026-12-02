import React from 'react';
import { ChibiPersonConfig, CoupleAvatarConfig } from '../types';

const INK = '#2C1E16';

interface SingleChibiProps {
  person: ChibiPersonConfig;
  offsetX: number;
  tiltDeg: number;
  mugColor: string;
}

const SingleChibi: React.FC<SingleChibiProps> = ({ person, offsetX, tiltDeg, mugColor }) => {
  const { hairStyle, hairColor, sweaterColor, hat, skinTone } = person;

  return (
    <g transform={`translate(${offsetX}, 0) rotate(${tiltDeg} 42 74)`}>
      {/* Back hair layer (behind body/head for long, bob, curly, ponytail) */}
      {hairStyle === 'long' && (
        <path
          d="M14 42 C10 64 13 84 22 92 H62 C71 84 74 64 70 42 C68 20 16 20 14 42 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'bob' && (
        <path
          d="M15 44 C12 58 16 69 24 72 H60 C68 69 72 58 69 44 C66 20 18 20 15 44 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'curly' && (
        <g fill={hairColor} stroke={INK} strokeWidth="2.3">
          <circle cx="17" cy="46" r="10" />
          <circle cx="67" cy="46" r="10" />
          <circle cx="19" cy="60" r="9" />
          <circle cx="65" cy="60" r="9" />
          <circle cx="24" cy="30" r="10" />
          <circle cx="60" cy="30" r="10" />
        </g>
      )}
      {hairStyle === 'ponytail' && (
        <g>
          <path
            d="M60 28 C76 24 82 40 74 56 C69 52 66 44 62 39 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="63" cy="32" r="4.5" fill="#D9534F" stroke={INK} strokeWidth="1.9" />
        </g>
      )}

      {/* Seated cozy legs & warm socks */}
      <ellipse cx="29" cy="95" rx="11" ry="6.5" fill="#4A3D36" stroke={INK} strokeWidth="2.3" />
      <ellipse cx="55" cy="95" rx="11" ry="6.5" fill="#4A3D36" stroke={INK} strokeWidth="2.3" />
      <ellipse cx="24" cy="97" rx="6" ry="4" fill="#FFF6E5" stroke={INK} strokeWidth="2" />
      <ellipse cx="60" cy="97" rx="6" ry="4" fill="#FFF6E5" stroke={INK} strokeWidth="2" />

      {/* Plump knitted Christmas sweater torso */}
      <path
        d="M22 68 C22 59 62 59 62 68 L66 92 C66 97 18 97 18 92 Z"
        fill={sweaterColor}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Cozy fair-isle cream sweater trim */}
      <path
        d="M22 76 Q42 82 62 76"
        stroke="#FFF6E5"
        strokeWidth="3.2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path d="M30 64 Q42 70 54 64" stroke="#FFF6E5" strokeWidth="3.5" strokeLinecap="round" />

      {/* Chibi Head */}
      <circle cx="42" cy="44" r="22" fill={skinTone} stroke={INK} strokeWidth="2.5" />

      {/* Front hair bangs */}
      {hairStyle === 'short' && (
        <path
          d="M19 42 C20 20 64 20 65 42 C61 36 56 32 51 35 C47 30 39 30 34 35 C29 31 23 36 19 42 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'bob' && (
        <path
          d="M19 44 C19 20 65 20 65 44 C59 35 51 34 45 36 C39 34 26 35 19 44 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'long' && (
        <path
          d="M19 45 C19 20 65 20 65 45 C60 35 52 33 44 37 C37 33 25 35 19 45 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'ponytail' && (
        <path
          d="M20 43 C20 20 64 20 64 43 C58 34 48 33 42 36 C35 33 26 35 20 43 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'curly' && (
        <path
          d="M19 42 C20 21 64 21 65 42 C60 36 54 34 50 37 C46 33 38 33 34 37 C29 34 24 36 19 42 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {/* Happy cozy eyes, rosy cheeks & sweet smile */}
      <circle cx="34" cy="46" r="2.6" fill={INK} />
      <circle cx="50" cy="46" r="2.6" fill={INK} />
      <circle cx="33.2" cy="45" r="0.9" fill="#FFFDF7" />
      <circle cx="49.2" cy="45" r="0.9" fill="#FFFDF7" />
      <ellipse cx="28" cy="51" rx="3.8" ry="2.2" fill="#F28C8C" opacity="0.72" />
      <ellipse cx="56" cy="51" rx="3.8" ry="2.2" fill="#F28C8C" opacity="0.72" />
      <path d="M38 52 Q42 56 46 52" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      {/* Festive Headwear */}
      {hat === 'santa' && (
        <g>
          <path
            d="M21 28 C27 7 53 6 65 24 L59 29 C49 23 33 23 21 28 Z"
            fill="#C84B31"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="19" y="22" width="44" height="9" rx="4.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
          <circle cx="67" cy="25" r="5.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.1" />
        </g>
      )}
      {hat === 'antlers' && (
        <g>
          <path d="M23 27 Q42 18 61 27" stroke="#C84B31" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M28 22 L20 6 M24 14 L15 13 M56 22 L64 6 M60 14 L69 13" stroke="#7A4926" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="42" cy="22" r="3.5" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
        </g>
      )}
      {hat === 'beanie' && (
        <g>
          <path
            d="M21 29 C24 10 60 10 63 29 Z"
            fill="#3B6E36"
            stroke={INK}
            strokeWidth="2.3"
          />
          <rect x="19" y="23" width="46" height="8.5" rx="4" fill="#FFD166" stroke={INK} strokeWidth="2.1" />
          <circle cx="42" cy="11" r="5.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.1" />
        </g>
      )}

      {/* Tiny hands holding a warm steaming cocoa mug */}
      <path d="M51 82 C57 82 57 89 51 89" stroke={mugColor} strokeWidth="3.5" strokeLinecap="round" />
      <rect x="34" y="79" width="17" height="14" rx="3.5" fill={mugColor} stroke={INK} strokeWidth="2.1" />
      <path d="M39 76 C37 72 41 70 39 66 M46 76 C44 72 48 70 46 66" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" className="animate-steam" />
      <circle cx="33" cy="86" r="4.2" fill={skinTone} stroke={INK} strokeWidth="2" />
      <circle cx="51" cy="86" r="4.2" fill={skinTone} stroke={INK} strokeWidth="2" />
    </g>
  );
};

interface ChibiCoupleSVGProps {
  config: CoupleAvatarConfig;
  className?: string;
}

export const ChibiCoupleSVG: React.FC<ChibiCoupleSVGProps> = ({
  config,
  className = 'w-full h-full',
}) => {
  return (
    <svg viewBox="0 0 162 110" className={className} fill="none">
      {/* Ground shadow */}
      <ellipse cx="81" cy="101" rx="64" ry="8" fill={INK} opacity="0.18" />

      {/* Person 1 (left) & Person 2 (right) leaning warmly together */}
      <SingleChibi person={config.person1} offsetX={8} tiltDeg={3} mugColor="#C84B31" />
      <SingleChibi person={config.person2} offsetX={70} tiltDeg={-3} mugColor="#FFD166" />

      {/* Sweet floating heart between the couple */}
      <path
        d="M81 26 C81 19 69 18 69 27 C69 34 81 42 81 42 C81 42 93 34 93 27 C93 18 81 19 81 26 Z"
        fill="#E85D75"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
        className="animate-envelope-bob"
      />
      <path d="M74 26 C74 24 76 23 77.5 23.5" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};
