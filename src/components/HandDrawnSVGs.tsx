import React, { useId } from 'react';
import { CardSticker, ItemType } from '../types';
import { ExtraDecorSVG } from './ExtraDecorSVGs';

const INK = '#2C1E16';

interface DecorationSVGProps {
  type: ItemType;
  className?: string;
  photoDataUrl?: string;
}

/**
 * Complete custom hand-drawn 2D storybook SVG illustration renderer
 * for every ornament, light prop, and cozy room decoration.
 * Every SVG uses warm espresso ink outlines (#2C1E16), soft gouache gradients,
 * and unique React useId() prefixes so multiple instances never clash.
 */
export const DecorationSVG: React.FC<DecorationSVGProps> = React.memo(
  ({ type, className = 'w-full h-full', photoDataUrl }) => {
    const rawId = useId();
    const uid = rawId.replace(/:/g, '');

    switch (type) {
      case 'star-topper':
        return (
          <svg viewBox="0 0 100 100" className={className} fill="none">
            <defs>
              <radialGradient id={`starGlow-${uid}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE98A" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#FFD166" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`starFill-${uid}`} x1="20%" y1="15%" x2="80%" y2="85%">
                <stop offset="0%" stopColor="#FFF0A8" />
                <stop offset="50%" stopColor="#FFD166" />
                <stop offset="100%" stopColor="#F09D35" />
              </linearGradient>
            </defs>
            {/* Warm outer halo */}
            <circle cx="50" cy="48" r="46" fill={`url(#starGlow-${uid})`} />
            {/* Little hand-drawn sparkle rays */}
            <path
              d="M50 3V10 M50 86V93 M10 48H17 M83 48H90 M20 20L25 25 M80 20L75 25 M21 76L26 71 M79 76L74 71"
              stroke="#FFD166"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Coiled brass base spring */}
            <path
              d="M44 74 C44 82, 56 82, 56 74 M45 81 C45 88, 55 88, 55 81 M47 87 L53 87"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Hand-drawn chubby 5-point star */}
            <path
              d="M50 13 C52.2 13 56.8 29.5 59.4 33.4 C62.3 37.7 80 35.8 82.4 39.2 C84.5 42.1 69.8 52.8 68.5 56.8 C67.1 61.2 73.5 76.5 70.3 78.9 C67.2 81.2 54.4 71.2 50 71.2 C45.6 71.2 32.8 81.2 29.7 78.9 C26.5 76.5 32.9 61.2 31.5 56.8 C30.2 52.8 15.5 42.1 17.6 39.2 C20 35.8 37.7 37.7 40.6 33.4 C43.2 29.5 47.8 13 50 13 Z"
              fill={`url(#starFill-${uid})`}
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Inner painted facet & highlight */}
            <path
              d="M50 22 L54.5 39 L71 42 L58 52 L62 67 L50 58"
              stroke="#FFF9D6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />
            <circle cx="44" cy="40" r="3" fill="#FFFDF4" opacity="0.85" />
          </svg>
        );

      case 'bauble-red-stripe':
        return (
          <svg viewBox="0 0 80 92" className={className} fill="none">
            <defs>
              <clipPath id={`baubleClip-${uid}`}>
                <circle cx="40" cy="52" r="29" />
              </clipPath>
              <radialGradient id={`redGrad-${uid}`} cx="35%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#F26E5B" />
                <stop offset="65%" stopColor="#C84B31" />
                <stop offset="100%" stopColor="#942C1B" />
              </radialGradient>
            </defs>
            {/* Hanging string & gold cap */}
            <path d="M40 4 C34 4 33 13 40 16 C47 13 46 4 40 4 Z" stroke={INK} strokeWidth="2.3" />
            <rect x="31" y="15" width="18" height="10" rx="3" fill="#FFD166" stroke={INK} strokeWidth="2.3" />
            <path d="M35 16 V24 M45 16 V24" stroke="#B57B20" strokeWidth="1.6" />
            {/* Main red bauble body */}
            <circle cx="40" cy="52" r="29" fill={`url(#redGrad-${uid})`} />
            {/* Diagonal hand-painted cream stripes */}
            <g clipPath={`url(#baubleClip-${uid})`}>
              <path
                d="M6 42 L48 16 M8 58 L64 23 M14 73 L74 36 M28 84 L78 53"
                stroke="#FFF5E1"
                strokeWidth="7.5"
                strokeLinecap="round"
                opacity="0.92"
              />
              <path
                d="M12 48 L56 20 M16 64 L70 30 M22 79 L76 45"
                stroke="#FFD166"
                strokeWidth="2.2"
                strokeDasharray="4 4"
              />
              {/* Soft shadow bottom-right */}
              <path d="M55 24 A29 29 0 0 1 19 72 A30 30 0 0 0 55 24 Z" fill="#5E170B" opacity="0.22" />
            </g>
            {/* Crisp hand-drawn outline + glossy highlight */}
            <circle cx="40" cy="52" r="29" stroke={INK} strokeWidth="2.6" />
            <path d="M23 41 C25 34 31 29 37 28" stroke="#FFFDF7" strokeWidth="3.5" strokeLinecap="round" opacity="0.82" />
            <circle cx="21" cy="48" r="2.2" fill="#FFFDF7" opacity="0.82" />
          </svg>
        );

      case 'bauble-pastel':
        return (
          <svg viewBox="0 0 80 92" className={className} fill="none">
            <defs>
              <clipPath id={`pastelClip-${uid}`}>
                <circle cx="40" cy="52" r="29" />
              </clipPath>
              <radialGradient id={`pastelGrad-${uid}`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FFE1EA" />
                <stop offset="55%" stopColor="#FFB5C2" />
                <stop offset="100%" stopColor="#E4889B" />
              </radialGradient>
            </defs>
            <path d="M40 4 C34 4 33 13 40 16 C47 13 46 4 40 4 Z" stroke={INK} strokeWidth="2.3" />
            <rect x="31" y="15" width="18" height="10" rx="3" fill="#FFD166" stroke={INK} strokeWidth="2.3" />
            <circle cx="40" cy="52" r="29" fill={`url(#pastelGrad-${uid})`} />
            <g clipPath={`url(#pastelClip-${uid})`}>
              {/* Soft sage scalloped band */}
              <path
                d="M8 48 Q16 40 24 48 T40 48 T56 48 T72 48 L72 60 Q64 68 56 60 T40 60 T24 60 T8 60 Z"
                fill="#B7E4C7"
                stroke={INK}
                strokeWidth="2"
              />
              {/* Golden stars & cream polka dots */}
              <circle cx="26" cy="35" r="3.2" fill="#FFF6E5" />
              <circle cx="42" cy="31" r="2.6" fill="#FFD166" />
              <circle cx="56" cy="36" r="3.2" fill="#FFF6E5" />
              <circle cx="28" cy="70" r="3" fill="#FFF6E5" />
              <circle cx="44" cy="72" r="2.8" fill="#FFD166" />
              <circle cx="56" cy="69" r="3" fill="#FFF6E5" />
              <circle cx="24" cy="54" r="2.2" fill="#FFF6E5" />
              <circle cx="40" cy="54" r="2.5" fill="#FFD166" />
              <circle cx="56" cy="54" r="2.2" fill="#FFF6E5" />
            </g>
            <circle cx="40" cy="52" r="29" stroke={INK} strokeWidth="2.6" />
            <path d="M24 40 C26 33 32 29 37 28" stroke="#FFFDF7" strokeWidth="3.3" strokeLinecap="round" opacity="0.8" />
          </svg>
        );

      case 'gingerbread':
        return (
          <svg viewBox="0 0 88 98" className={className} fill="none">
            <defs>
              <linearGradient id={`gingerGrad-${uid}`} x1="20%" y1="10%" x2="80%" y2="90%">
                <stop offset="0%" stopColor="#D78E4E" />
                <stop offset="65%" stopColor="#BA7034" />
                <stop offset="100%" stopColor="#9A5622" />
              </linearGradient>
            </defs>
            {/* Hanging ribbon */}
            <path d="M44 4 C39 4 38 11 44 14 C50 11 49 4 44 4 Z" stroke="#C84B31" strokeWidth="2.4" />
            {/* Cookie silhouette */}
            <path
              d="M44 13 C55 13 61 21 61 30 C61 35 58.5 39 56 41 L74 44 C80 45 81 53 75 56 L59 58 L65 82 C67 89 59 93 53 89 L44 74 L35 89 C29 93 21 89 23 82 L29 58 L13 56 C7 53 8 45 14 44 L32 41 C29.5 39 27 35 27 30 C27 21 33 13 44 13 Z"
              fill={`url(#gingerGrad-${uid})`}
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Royal icing zigzags on wrists & ankles */}
            <path d="M16 45 Q19 50 16 55 M72 45 Q69 50 72 55" stroke="#FFF9EE" strokeWidth="3" strokeLinecap="round" />
            <path d="M25 81 Q31 79 36 83 M52 83 Q57 79 63 81" stroke="#FFF9EE" strokeWidth="3" strokeLinecap="round" />
            {/* Cute face */}
            <circle cx="37" cy="27" r="2.7" fill={INK} />
            <circle cx="51" cy="27" r="2.7" fill={INK} />
            <circle cx="36" cy="26" r="1" fill="#FFFDF7" />
            <circle cx="50" cy="26" r="1" fill="#FFFDF7" />
            <ellipse cx="32" cy="32" rx="3.5" ry="2.1" fill="#F28C8C" opacity="0.8" />
            <ellipse cx="56" cy="32" rx="3.5" ry="2.1" fill="#F28C8C" opacity="0.8" />
            <path d="M38 34 Q44 39 50 34" stroke="#FFF9EE" strokeWidth="2.5" strokeLinecap="round" />
            {/* Red bowtie */}
            <path d="M44 45 L36 41 V49 Z M44 45 L52 41 V49 Z" fill="#C84B31" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <circle cx="44" cy="45" r="2.5" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
            {/* Gumdrop buttons */}
            <circle cx="44" cy="56" r="3.8" fill="#5D9C59" stroke={INK} strokeWidth="1.9" />
            <circle cx="44" cy="66" r="3.8" fill="#D9534F" stroke={INK} strokeWidth="1.9" />
          </svg>
        );

      case 'candy-cane':
        return (
          <svg viewBox="0 0 76 98" className={className} fill="none">
            <defs>
              <clipPath id={`caneClip-${uid}`}>
                <path d="M26 34 C26 17 50 17 50 34 V83 C50 89 37 89 37 83 V34 C37 29 39 29 39 34 V38 C39 44 26 44 26 38 Z" />
              </clipPath>
            </defs>
            {/* Cream cane base */}
            <path
              d="M20 35 C20 11 55 11 55 35 V83 C55 90 41 90 41 83 V35 C41 26 34 26 34 35 V39 C34 45 20 45 20 39 Z"
              fill="#FFF7EA"
            />
            {/* Hand-painted peppermint stripes */}
            <path d="M21 37 L34 31" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            <path d="M23 23 L36 27" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            <path d="M39 14 L44 27" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            <path d="M41 37 L54 31" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            <path d="M41 51 L54 45" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            <path d="M41 65 L54 59" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            <path d="M41 79 L54 73" stroke="#D9453B" strokeWidth="6" strokeLinecap="round" />
            {/* Ink outline */}
            <path
              d="M20 35 C20 11 55 11 55 35 V83 C55 90 41 90 41 83 V35 C41 26 34 26 34 35 V39 C34 45 20 45 20 39 Z"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Cute sage green ribbon bow */}
            <path d="M47 46 C38 38 31 45 36 52 C40 54 45 50 47 48 Z" fill="#7A9E65" stroke={INK} strokeWidth="2.1" />
            <path d="M49 46 C58 38 65 45 60 52 C56 54 51 50 49 48 Z" fill="#7A9E65" stroke={INK} strokeWidth="2.1" />
            <path d="M45 50 L39 62 M51 50 L57 62" stroke="#7A9E65" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M45 50 L39 62 M51 50 L57 62" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="48" cy="48" r="3.5" fill="#FFD166" stroke={INK} strokeWidth="2" />
          </svg>
        );

      case 'mini-snowman':
        return (
          <svg viewBox="0 0 84 98" className={className} fill="none">
            {/* Hanging loop */}
            <path d="M42 4 C38 4 38 11 42 13 C46 11 46 4 42 4 Z" stroke={INK} strokeWidth="2.1" />
            {/* Twig arms */}
            <path d="M23 62 L8 53 M13 56 L10 49 M61 62 L76 53 M71 56 L74 49" stroke="#6E472B" strokeWidth="2.8" strokeLinecap="round" />
            {/* Lower snowball */}
            <ellipse cx="42" cy="70" rx="23" ry="20" fill="#FFFDF8" stroke={INK} strokeWidth="2.6" />
            <path d="M58 61 A21 18 0 0 1 28 84" stroke="#DCE8F2" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
            {/* Head snowball */}
            <circle cx="42" cy="40" r="15" fill="#FFFDF8" stroke={INK} strokeWidth="2.6" />
            {/* Cozy knit red scarf */}
            <path d="M28 49 Q42 56 56 49 Q57 55 54 57 Q42 62 30 57 Q27 55 28 49 Z" fill="#C84B31" stroke={INK} strokeWidth="2.2" />
            <path d="M48 54 L53 71 L45 72 L42 56 Z" fill="#D9534F" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M45 65 L51 64" stroke="#FFD166" strokeWidth="2" strokeLinecap="round" />
            {/* Top hat */}
            <rect x="30" y="13" width="24" height="14" rx="3" fill="#3E3532" stroke={INK} strokeWidth="2.3" />
            <rect x="30" y="22" width="24" height="4.5" fill="#C84B31" stroke={INK} strokeWidth="1.6" />
            <path d="M24 27 H60" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
            {/* Face & carrot nose */}
            <circle cx="37" cy="38" r="2.2" fill={INK} />
            <circle cx="47" cy="38" r="2.2" fill={INK} />
            <ellipse cx="33" cy="42" rx="3" ry="1.8" fill="#FFB5C2" />
            <ellipse cx="51" cy="42" rx="3" ry="1.8" fill="#FFB5C2" />
            <path d="M42 40 L52 42 L42 44 Z" fill="#F28C38" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
            {/* Coal buttons */}
            <circle cx="42" cy="67" r="2.4" fill={INK} />
            <circle cx="42" cy="76" r="2.4" fill={INK} />
          </svg>
        );

      case 'mini-stocking':
        return (
          <svg viewBox="0 0 80 94" className={className} fill="none">
            {/* Hanging loop */}
            <path d="M30 8 C23 5 19 13 26 18" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
            <path d="M30 8 C23 5 19 13 26 18" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            {/* Sock body */}
            <path
              d="M27 25 H55 V55 C55 69 44 82 26 83 C14 84 10 74 14 66 C18 59 27 57 27 49 Z"
              fill="#C84B31"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Heel & toe patches */}
            <path d="M55 54 C48 54 45 60 47 67" fill="#7A9E65" stroke={INK} strokeWidth="2.1" />
            <path d="M16 64 C22 65 24 75 21 82 C13 82 10 73 16 64 Z" fill="#FFD166" stroke={INK} strokeWidth="2.1" />
            {/* Cream stitched stripes */}
            <path d="M29 38 H53 M29 46 H53" stroke="#FFF6E5" strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
            {/* Fluffy cream knit cuff */}
            <rect x="23" y="13" width="36" height="15" rx="6" fill="#FFF6E5" stroke={INK} strokeWidth="2.5" />
            <path d="M30 16 V25 M38 16 V25 M46 16 V25 M53 16 V25" stroke="#DEC9A7" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'velvet-bow':
        return (
          <svg viewBox="0 0 96 84" className={className} fill="none">
            <defs>
              <linearGradient id={`bowGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E35A4B" />
                <stop offset="55%" stopColor="#B83227" />
                <stop offset="100%" stopColor="#851E17" />
              </linearGradient>
            </defs>
            {/* Flowing tails */}
            <path
              d="M44 41 L22 76 L32 71 L38 78 L48 45 Z"
              fill={`url(#bowGrad-${uid})`}
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M52 41 L74 76 L64 71 L58 78 L48 45 Z"
              fill={`url(#bowGrad-${uid})`}
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Left plush velvet loop */}
            <path
              d="M46 36 C30 14 7 18 11 38 C14 52 33 50 46 41 Z"
              fill={`url(#bowGrad-${uid})`}
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Right plush velvet loop */}
            <path
              d="M50 36 C66 14 89 18 85 38 C82 52 63 50 50 41 Z"
              fill={`url(#bowGrad-${uid})`}
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Inner folds & golden edge trim */}
            <path d="M40 38 C29 31 22 33 19 37 M56 38 C67 31 74 33 77 37" stroke="#5E110C" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M18 28 C25 23 33 25 39 30 M78 28 C71 23 63 25 57 30" stroke="#F8A195" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
            {/* Center knot */}
            <rect x="41" y="31" width="14" height="15" rx="6" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
            <circle cx="48" cy="38" r="2.2" fill="#FFD166" />
          </svg>
        );

      case 'mini-teddy':
        return (
          <svg viewBox="0 0 86 96" className={className} fill="none">
            {/* Hanging ribbon */}
            <path d="M43 4 C38 4 38 11 43 13 C48 11 48 4 43 4 Z" stroke="#FFD166" strokeWidth="2.4" />
            {/* Ears */}
            <circle cx="28" cy="24" r="9" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <circle cx="28" cy="24" r="4.5" fill="#E6BE98" />
            <circle cx="58" cy="24" r="9" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <circle cx="58" cy="24" r="4.5" fill="#E6BE98" />
            {/* Arms & legs */}
            <ellipse cx="22" cy="60" rx="9" ry="7" transform="rotate(-24 22 60)" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="64" cy="60" rx="9" ry="7" transform="rotate(24 64 60)" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="30" cy="81" rx="10" ry="8" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="30" cy="82" rx="5.5" ry="4.5" fill="#E6BE98" />
            <ellipse cx="56" cy="81" rx="10" ry="8" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="56" cy="82" rx="5.5" ry="4.5" fill="#E6BE98" />
            {/* Body */}
            <ellipse cx="43" cy="67" rx="19" ry="18" fill="#C48958" stroke={INK} strokeWidth="2.6" />
            <ellipse cx="43" cy="69" rx="11" ry="10.5" fill="#EBD0B2" />
            {/* Head */}
            <circle cx="43" cy="37" r="18" fill="#C48958" stroke={INK} strokeWidth="2.6" />
            {/* Snout */}
            <ellipse cx="43" cy="43" rx="8.5" ry="6.5" fill="#F2DFC6" stroke={INK} strokeWidth="1.8" />
            <ellipse cx="43" cy="40.5" rx="3.5" ry="2.5" fill={INK} />
            <path d="M43 43 V45.5 M40 46 Q43 48 46 46" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
            {/* Eyes & cheeks */}
            <circle cx="35.5" cy="34" r="2.4" fill={INK} />
            <circle cx="50.5" cy="34" r="2.4" fill={INK} />
            <circle cx="34.8" cy="33.2" r="0.9" fill="#FFFDF7" />
            <circle cx="49.8" cy="33.2" r="0.9" fill="#FFFDF7" />
            <ellipse cx="30" cy="39" rx="3" ry="1.8" fill="#F28C8C" opacity="0.7" />
            <ellipse cx="56" cy="39" rx="3" ry="1.8" fill="#F28C8C" opacity="0.7" />
            {/* Cozy red scarf */}
            <path d="M27 50 Q43 57 59 50 Q60 55 56 58 Q43 62 30 58 Q26 55 27 50 Z" fill="#C84B31" stroke={INK} strokeWidth="2.2" />
            <path d="M49 55 L54 68 L47 69 L44 56 Z" fill="#D9534F" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );

      case 'mini-polaroid':
        return (
          <svg viewBox="0 0 88 106" className={className} fill="none">
            <defs>
              <clipPath id={`polaroidPhoto-${uid}`}>
                <rect x="17" y="27" width="54" height="50" rx="2" />
              </clipPath>
            </defs>
            {/* Hanging twine */}
            <path d="M44 2 V14" stroke="#8C6239" strokeWidth="2.2" strokeLinecap="round" />
            {/* Wooden clothespin */}
            <rect x="38" y="8" width="12" height="19" rx="2.5" fill="#DFA76A" stroke={INK} strokeWidth="2.1" />
            <path d="M44 10 V25" stroke="#8C592B" strokeWidth="1.4" />
            {/* Polaroid frame */}
            <rect
              x="11"
              y="21"
              width="66"
              height="78"
              rx="4"
              fill="#FFFDF7"
              stroke={INK}
              strokeWidth="2.6"
            />
            {/* Photo window */}
            <rect x="17" y="27" width="54" height="50" rx="2" fill="#FDE8DC" stroke={INK} strokeWidth="1.8" />
            {photoDataUrl ? (
              <image
                href={photoDataUrl}
                x="17"
                y="27"
                width="54"
                height="50"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#polaroidPhoto-${uid})`}
              />
            ) : (
              <g clipPath={`url(#polaroidPhoto-${uid})`}>
                {/* Default romantic couple illustration inside mini Polaroid */}
                <rect x="17" y="27" width="54" height="50" fill="#FFE8D6" />
                <circle cx="34" cy="52" r="9" fill="#F8C8A4" stroke={INK} strokeWidth="1.9" />
                <circle cx="54" cy="53" r="8.5" fill="#FAD2B4" stroke={INK} strokeWidth="1.9" />
                <path d="M24 77 C24 65 44 65 44 77" fill="#7A9E65" stroke={INK} strokeWidth="1.9" />
                <path d="M44 77 C44 66 64 66 64 77" fill="#E36D7A" stroke={INK} strokeWidth="1.9" />
                {/* Cute floating heart between couple */}
                <path
                  d="M44 41 C44 37.5 39 36 39 40 C39 43 44 46 44 46 C44 46 49 43 49 40 C49 36 44 37.5 44 41 Z"
                  fill="#D9534F"
                  stroke={INK}
                  strokeWidth="1.5"
                />
                {/* Little winter hats */}
                <path d="M26 48 C28 38 40 38 42 48 Z" fill="#2D5A27" stroke={INK} strokeWidth="1.6" />
                <path d="M46 49 C48 40 60 40 62 49 Z" fill="#C84B31" stroke={INK} strokeWidth="1.6" />
              </g>
            )}
            {/* Re-stroke inner photo frame */}
            <rect x="17" y="27" width="54" height="50" rx="2" stroke={INK} strokeWidth="1.8" />
            {/* Cute doodle hearts on bottom margin */}
            <path
              d="M32 88 H56"
              stroke="#B89B84"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="12 4 6 4"
            />
            <path
              d="M64 88 C64 86.2 61.5 85.5 61.5 87.3 C61.5 88.8 64 90.5 64 90.5 C64 90.5 66.5 88.8 66.5 87.3 C66.5 85.5 64 86.2 64 88 Z"
              fill="#D9534F"
            />
          </svg>
        );

      case 'fairy-jar':
        return (
          <svg viewBox="0 0 84 96" className={className} fill="none">
            <defs>
              <radialGradient id={`jarGlow-${uid}`} cx="50%" cy="58%" r="48%">
                <stop offset="0%" stopColor="#FFF0A8" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FFD166" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="42" cy="58" r="40" fill={`url(#jarGlow-${uid})`} />
            {/* Mason jar glass body */}
            <path
              d="M27 25 H57 L62 35 V78 C62 84 56 88 50 88 H34 C28 88 22 84 22 78 V35 Z"
              fill="#FFF9E6"
              fillOpacity="0.78"
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Wooden/tin lid & red ribbon */}
            <rect x="26" y="14" width="32" height="11" rx="3" fill="#C9945B" stroke={INK} strokeWidth="2.4" />
            <path d="M26 26 H58" stroke="#C84B31" strokeWidth="4" strokeLinecap="round" />
            {/* Fairy light wire & glowing fireflies inside */}
            <path d="M35 35 C48 45 29 58 46 68 C55 73 32 80 44 82" stroke="#9C7B47" strokeWidth="1.4" />
            <circle cx="35" cy="42" r="4.5" fill="#FFD166" className="animate-twinkle-slow" />
            <circle cx="50" cy="49" r="5" fill="#FFF4B8" className="animate-twinkle-sparkle" />
            <circle cx="33" cy="60" r="4.8" fill="#FFAE42" className="animate-twinkle-sparkle" />
            <circle cx="48" cy="69" r="5.2" fill="#FFD166" className="animate-twinkle-slow" />
            <circle cx="38" cy="76" r="4" fill="#FFF4B8" className="animate-twinkle-slow" />
            {/* Glass shine */}
            <path d="M27 40 V74" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </svg>
        );

      case 'glowing-star':
        return (
          <svg viewBox="0 0 88 100" className={className} fill="none">
            <defs>
              <radialGradient id={`gStar-${uid}`} cx="50%" cy="58%" r="48%">
                <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#FFD166" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="44" cy="58" r="42" fill={`url(#gStar-${uid})`} />
            {/* Hanging wire */}
            <path d="M44 2 V26" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            {/* Origami paper star lantern */}
            <path
              d="M44 24 L52 46 L75 48 L57 62 L63 85 L44 72 L25 85 L31 62 L13 48 L36 46 Z"
              fill="#FFF3C4"
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M44 24 V72 M13 48 L57 62 M75 48 L31 62" stroke="#E0A646" strokeWidth="1.6" opacity="0.7" />
            <circle cx="44" cy="56" r="6" fill="#FFD166" className="animate-twinkle-slow" />
          </svg>
        );

      case 'gift-red':
        return (
          <svg viewBox="0 0 96 92" className={className} fill="none">
            {/* Ground shadow */}
            <ellipse cx="48" cy="84" rx="38" ry="6" fill={INK} opacity="0.16" />
            {/* Box body */}
            <rect x="16" y="36" width="64" height="46" rx="5" fill="#C84B31" stroke={INK} strokeWidth="2.6" />
            {/* Lid */}
            <rect x="12" y="25" width="72" height="15" rx="4" fill="#DC583D" stroke={INK} strokeWidth="2.6" />
            {/* Vertical gold ribbon */}
            <rect x="42" y="25" width="12" height="57" fill="#FFD166" stroke={INK} strokeWidth="2.2" />
            {/* Horizontal ribbon */}
            <rect x="16" y="54" width="64" height="10" fill="#FFD166" stroke={INK} strokeWidth="2" />
            <rect x="42" y="53" width="12" height="12" fill="#FFD166" />
            {/* Fluffy bow loops */}
            <path d="M48 25 C34 8 20 15 27 25 Z" fill="#FFD166" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M48 25 C62 8 76 15 69 25 Z" fill="#FFD166" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="48" cy="24" r="4.5" fill="#FFAE42" stroke={INK} strokeWidth="2.1" />
            {/* Cute kraft paper gift tag */}
            <path d="M56 30 L70 39 L65 46 L52 37 Z" fill="#FFF6E5" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        );

      case 'gift-green':
        return (
          <svg viewBox="0 0 96 92" className={className} fill="none">
            <ellipse cx="48" cy="84" rx="37" ry="6" fill={INK} opacity="0.16" />
            <rect x="18" y="34" width="60" height="48" rx="5" fill="#3B6E36" stroke={INK} strokeWidth="2.6" />
            {/* Subtle hand-drawn polka dots */}
            <circle cx="28" cy="48" r="2.8" fill="#89B376" />
            <circle cx="31" cy="68" r="2.8" fill="#89B376" />
            <circle cx="67" cy="48" r="2.8" fill="#89B376" />
            <circle cx="65" cy="69" r="2.8" fill="#89B376" />
            <rect x="14" y="23" width="68" height="15" rx="4" fill="#4C8244" stroke={INK} strokeWidth="2.6" />
            {/* Crimson ribbon */}
            <rect x="42" y="23" width="12" height="59" fill="#D9534F" stroke={INK} strokeWidth="2.2" />
            <path d="M48 23 C33 7 21 15 28 23 Z" fill="#D9534F" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M48 23 C63 7 75 15 68 23 Z" fill="#D9534F" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="48" cy="22" r="4.5" fill="#C84B31" stroke={INK} strokeWidth="2.1" />
          </svg>
        );

      case 'gift-gold':
        return (
          <svg viewBox="0 0 92 88" className={className} fill="none">
            <ellipse cx="46" cy="80" rx="36" ry="6" fill={INK} opacity="0.16" />
            <rect x="15" y="35" width="62" height="43" rx="5" fill="#F2B84B" stroke={INK} strokeWidth="2.6" />
            {/* Cream stars pattern */}
            <circle cx="27" cy="50" r="3" fill="#FFF7DF" />
            <circle cx="29" cy="67" r="2.5" fill="#FFF7DF" />
            <circle cx="64" cy="49" r="3" fill="#FFF7DF" />
            <circle cx="63" cy="66" r="2.5" fill="#FFF7DF" />
            <rect x="11" y="24" width="70" height="14" rx="4" fill="#FFD166" stroke={INK} strokeWidth="2.6" />
            {/* Berry ribbon */}
            <rect x="40" y="24" width="12" height="54" fill="#C84B31" stroke={INK} strokeWidth="2.2" />
            <path d="M46 24 C32 8 20 16 28 24 Z" fill="#C84B31" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M46 24 C60 8 72 16 64 24 Z" fill="#C84B31" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="46" cy="23" r="4.2" fill="#9E3223" stroke={INK} strokeWidth="2" />
          </svg>
        );

      case 'gift-striped':
        return (
          <svg viewBox="0 0 88 98" className={className} fill="none">
            <defs>
              <clipPath id={`stripeBox-${uid}`}>
                <rect x="18" y="32" width="52" height="56" rx="4" />
              </clipPath>
            </defs>
            <ellipse cx="44" cy="90" rx="30" ry="5.5" fill={INK} opacity="0.16" />
            <rect x="18" y="32" width="52" height="56" rx="4" fill="#FFF5E1" />
            <g clipPath={`url(#stripeBox-${uid})`}>
              <path d="M24 30 V90 M36 30 V90 M48 30 V90 M60 30 V90" stroke="#D9534F" strokeWidth="6" />
            </g>
            <rect x="18" y="32" width="52" height="56" rx="4" stroke={INK} strokeWidth="2.6" />
            <rect x="14" y="21" width="60" height="14" rx="4" fill="#FFF5E1" stroke={INK} strokeWidth="2.6" />
            {/* Pine sage ribbon */}
            <rect x="39" y="21" width="10" height="67" fill="#527D44" stroke={INK} strokeWidth="2.1" />
            <path d="M44 21 C31 6 20 14 27 21 Z" fill="#7A9E65" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
            <path d="M44 21 C57 6 68 14 61 21 Z" fill="#7A9E65" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
            <circle cx="44" cy="20" r="4" fill="#FFD166" stroke={INK} strokeWidth="2" />
          </svg>
        );

      case 'stocking-red':
        return (
          <svg viewBox="0 0 84 104" className={className} fill="none">
            <path d="M26 7 C18 4 14 14 23 19" stroke="#FFD166" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M26 7 C18 4 14 14 23 19" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M26 27 H58 V63 C58 78 46 93 26 95 C12 96 7 84 13 74 C18 66 26 64 26 54 Z"
              fill="#C84B31"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Snowflake stitch */}
            <path d="M42 42 V56 M35 49 H49 M37 44 L47 54 M47 44 L37 54" stroke="#FFF6E5" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M14 73 C21 75 23 85 19 94 C11 93 8 83 14 73 Z" fill="#FFF6E5" stroke={INK} strokeWidth="2.1" />
            <path d="M58 62 C50 62 47 69 49 77" fill="#FFF6E5" stroke={INK} strokeWidth="2.1" />
            {/* Fluffy wool cuff */}
            <rect x="21" y="13" width="42" height="17" rx="7" fill="#FFF8EB" stroke={INK} strokeWidth="2.6" />
            {/* Little holly decoration on cuff */}
            <ellipse cx="53" cy="22" rx="6" ry="3.5" transform="rotate(-25 53 22)" fill="#4C8244" stroke={INK} strokeWidth="1.6" />
            <circle cx="57" cy="24" r="2.6" fill="#D9534F" stroke={INK} strokeWidth="1.4" />
          </svg>
        );

      case 'stocking-green':
        return (
          <svg viewBox="0 0 84 104" className={className} fill="none">
            <path d="M26 7 C18 4 14 14 23 19" stroke="#D9534F" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M26 7 C18 4 14 14 23 19" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M26 27 H58 V63 C58 78 46 93 26 95 C12 96 7 84 13 74 C18 66 26 64 26 54 Z"
              fill="#3A6E36"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M28 41 H56 M28 51 H56" stroke="#FFD166" strokeWidth="2.6" strokeDasharray="5 4" strokeLinecap="round" />
            <path d="M14 73 C21 75 23 85 19 94 C11 93 8 83 14 73 Z" fill="#C84B31" stroke={INK} strokeWidth="2.1" />
            <path d="M58 62 C50 62 47 69 49 77" fill="#C84B31" stroke={INK} strokeWidth="2.1" />
            <rect x="21" y="13" width="42" height="17" rx="7" fill="#FFF8EB" stroke={INK} strokeWidth="2.6" />
            <path d="M29 17 V26 M37 17 V26 M45 17 V26 M53 17 V26" stroke="#DFCAA8" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'stocking-patterned':
        return (
          <svg viewBox="0 0 84 104" className={className} fill="none">
            <path d="M26 7 C18 4 14 14 23 19" stroke="#7A9E65" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M26 7 C18 4 14 14 23 19" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M26 27 H58 V63 C58 78 46 93 26 95 C12 96 7 84 13 74 C18 66 26 64 26 54 Z"
              fill="#FFF3DC"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Fair-isle Nordic bands */}
            <path d="M27 38 H57 M27 56 H57" stroke="#C84B31" strokeWidth="4.5" />
            <path d="M29 47 L35 42 L41 47 L47 42 L53 47" stroke="#2D5A27" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="35" cy="49" r="2" fill="#D9534F" />
            <circle cx="47" cy="49" r="2" fill="#D9534F" />
            <path d="M14 73 C21 75 23 85 19 94 C11 93 8 83 14 73 Z" fill="#C84B31" stroke={INK} strokeWidth="2.1" />
            <path d="M58 62 C50 62 47 69 49 77" fill="#7A9E65" stroke={INK} strokeWidth="2.1" />
            <rect x="21" y="13" width="42" height="17" rx="7" fill="#C84B31" stroke={INK} strokeWidth="2.6" />
            <circle cx="31" cy="21" r="2.2" fill="#FFF6E5" />
            <circle cx="42" cy="21" r="2.2" fill="#FFF6E5" />
            <circle cx="53" cy="21" r="2.2" fill="#FFF6E5" />
          </svg>
        );

      case 'hot-cocoa':
        return (
          <svg viewBox="0 0 92 94" className={className} fill="none">
            {/* Animated rising cozy steam wisps */}
            <path
              d="M32 32 C28 24 36 18 32 10"
              stroke="#FFF8EB"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="animate-steam"
            />
            <path
              d="M46 29 C42 20 51 14 46 6"
              stroke="#FFF8EB"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="animate-steam"
              style={{ animationDelay: '0.7s' }}
            />
            <path
              d="M58 33 C55 26 62 21 58 13"
              stroke="#FFF8EB"
              strokeWidth="2.8"
              strokeLinecap="round"
              className="animate-steam"
              style={{ animationDelay: '1.3s' }}
            />
            {/* Shadow */}
            <ellipse cx="43" cy="84" rx="28" ry="5.5" fill={INK} opacity="0.16" />
            {/* Mug handle */}
            <path
              d="M65 49 C80 49 80 73 64 73"
              stroke="#C84B31"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M65 45 C84 45 84 77 64 77 M65 53 C75 53 75 69 64 69"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Cinnamon stick poking out */}
            <path d="M51 39 L63 23 L68 27 L56 43 Z" fill="#9E5B2D" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
            {/* Mug body */}
            <path
              d="M19 42 H67 V68 C67 78 58 84 43 84 C28 84 19 78 19 68 Z"
              fill="#C84B31"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Festive cream sweater band & heart */}
            <rect x="20" y="55" width="46" height="14" fill="#FFF6E5" stroke={INK} strokeWidth="1.8" />
            <path
              d="M43 61 C43 58 38.5 57.5 38.5 60.5 C38.5 63.2 43 66 43 66 C43 66 47.5 63.2 47.5 60.5 C47.5 57.5 43 58 43 61 Z"
              fill="#D9534F"
              stroke={INK}
              strokeWidth="1.5"
            />
            {/* Rich chocolate rim */}
            <ellipse cx="43" cy="42" rx="24" ry="7.5" fill="#63361F" stroke={INK} strokeWidth="2.5" />
            {/* Cute floating marshmallows */}
            <rect x="28" y="36" width="11" height="8" rx="3.5" fill="#FFFDF7" stroke={INK} strokeWidth="1.9" />
            <rect x="40" y="34" width="11" height="8.5" rx="3.5" fill="#FFFDF7" stroke={INK} strokeWidth="1.9" />
            <rect x="49" y="37" width="10" height="7.5" rx="3.5" fill="#FFF8EC" stroke={INK} strokeWidth="1.9" />
          </svg>
        );

      case 'scented-candle':
        return (
          <svg viewBox="0 0 96 98" className={className} fill="none">
            <defs>
              <radialGradient id={`candleHalo-${uid}`} cx="50%" cy="28%" r="42%">
                <stop offset="0%" stopColor="#FFE98A" stopOpacity="0.88" />
                <stop offset="55%" stopColor="#FFAE42" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Warm candlelight halo */}
            <circle cx="48" cy="30" r="38" fill={`url(#candleHalo-${uid})`} className="animate-hearth-glow" />
            {/* Saucer plate & holly leaves */}
            <ellipse cx="48" cy="84" rx="38" ry="9" fill="#5D874B" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="48" cy="82" rx="31" ry="6" fill="#E8D3B0" stroke={INK} strokeWidth="2" />
            {/* Tall cream candle */}
            <rect x="25" y="34" width="24" height="47" rx="4" fill="#FFF6E2" stroke={INK} strokeWidth="2.5" />
            {/* Melting wax drips */}
            <path d="M25 38 C29 45 33 38 37 47 C40 42 45 43 49 38" fill="#FFFDF7" stroke={INK} strokeWidth="1.8" />
            {/* Shorter crimson candle */}
            <rect x="47" y="47" width="23" height="35" rx="4" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
            <path d="M47 51 C51 56 56 52 59 58 C63 54 67 55 70 51" fill="#E66953" stroke={INK} strokeWidth="1.8" />
            {/* Wicks */}
            <path d="M37 34 V28 M58 47 V42" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            {/* Animated flickering candle flames */}
            <g className="animate-flame">
              <path d="M37 13 C42 20 43 27 37 29 C31 27 32 20 37 13 Z" fill="#FFAE42" stroke={INK} strokeWidth="1.8" />
              <path d="M37 19 C39.5 23 39.5 27 37 28 C34.5 27 34.5 23 37 19 Z" fill="#FFF5B8" />
            </g>
            <g className="animate-flame-inner">
              <path d="M58 29 C62.5 35 63.5 41 58 43 C52.5 41 53.5 35 58 29 Z" fill="#FFAE42" stroke={INK} strokeWidth="1.8" />
              <path d="M58 34 C60 37.5 60 41 58 42 C56 41 56 37.5 58 34 Z" fill="#FFF5B8" />
            </g>
            {/* Holly berries at base */}
            <circle cx="30" cy="84" r="3.8" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            <circle cx="37" cy="86" r="3.5" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            <circle cx="65" cy="84" r="3.8" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
          </svg>
        );

      case 'cozy-plushie':
        return (
          <svg viewBox="0 0 100 104" className={className} fill="none">
            <ellipse cx="50" cy="95" rx="34" ry="6.5" fill={INK} opacity="0.18" />
            {/* Ears */}
            <circle cx="31" cy="30" r="10" fill="#B57B4C" stroke={INK} strokeWidth="2.6" />
            <circle cx="31" cy="30" r="5" fill="#E8C39E" />
            <circle cx="69" cy="30" r="10" fill="#B57B4C" stroke={INK} strokeWidth="2.6" />
            <circle cx="69" cy="30" r="5" fill="#E8C39E" />
            {/* Seated body */}
            <ellipse cx="50" cy="72" rx="26" ry="23" fill="#C48958" stroke={INK} strokeWidth="2.6" />
            <ellipse cx="50" cy="74" rx="15" ry="14" fill="#F0D8BD" />
            {/* Cute stitched heart patch on tummy */}
            <path
              d="M50 71 C50 67.5 44.5 66.5 44.5 70.5 C44.5 74 50 77.5 50 77.5 C50 77.5 55.5 74 55.5 70.5 C55.5 66.5 50 67.5 50 71 Z"
              fill="#D9534F"
              stroke={INK}
              strokeWidth="1.7"
            />
            {/* Chubby arms & feet */}
            <ellipse cx="24" cy="67" rx="10" ry="8" transform="rotate(-22 24 67)" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="76" cy="67" rx="10" ry="8" transform="rotate(22 76 67)" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="33" cy="88" rx="13" ry="9" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="33" cy="89" rx="7.5" ry="5" fill="#EBD0B2" />
            <ellipse cx="67" cy="88" rx="13" ry="9" fill="#B57B4C" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="67" cy="89" rx="7.5" ry="5" fill="#EBD0B2" />
            {/* Head */}
            <circle cx="50" cy="43" r="21" fill="#C48958" stroke={INK} strokeWidth="2.6" />
            {/* Knit Santa hat */}
            <path d="M31 32 C37 11 61 9 72 28 L66 32 C56 26 42 26 31 32 Z" fill="#C84B31" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="29" y="25" width="40" height="9" rx="4.5" fill="#FFF8EC" stroke={INK} strokeWidth="2.3" />
            <circle cx="74" cy="29" r="6" fill="#FFF8EC" stroke={INK} strokeWidth="2.2" />
            {/* Snout & smiling face */}
            <ellipse cx="50" cy="49" rx="10" ry="7.5" fill="#F4E2CB" stroke={INK} strokeWidth="1.9" />
            <ellipse cx="50" cy="46.5" rx="4" ry="2.8" fill={INK} />
            <path d="M50 49.5 V52 M46.5 52.5 Q50 55 53.5 52.5" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="41" cy="41" r="2.7" fill={INK} />
            <circle cx="59" cy="41" r="2.7" fill={INK} />
            <circle cx="40.2" cy="40" r="1" fill="#FFFDF7" />
            <circle cx="58.2" cy="40" r="1" fill="#FFFDF7" />
            <ellipse cx="35" cy="46" rx="3.5" ry="2.1" fill="#F28C8C" opacity="0.72" />
            <ellipse cx="65" cy="46" rx="3.5" ry="2.1" fill="#F28C8C" opacity="0.72" />
          </svg>
        );

      case 'holiday-wreath':
        return (
          <svg viewBox="0 0 100 100" className={className} fill="none">
            {/* Lush hand-drawn pine foliage ring */}
            <circle cx="50" cy="50" r="34" stroke="#264D22" strokeWidth="22" />
            <circle cx="50" cy="50" r="34" stroke="#3B6E36" strokeWidth="16" strokeDasharray="11 6" />
            <circle cx="50" cy="50" r="35" stroke="#5A8D4E" strokeWidth="8" strokeDasharray="7 9" />
            {/* Outer & inner organic ink strokes */}
            <circle cx="50" cy="50" r="44" stroke={INK} strokeWidth="2.6" strokeDasharray="18 5 12 4" />
            <circle cx="50" cy="50" r="23" stroke={INK} strokeWidth="2.5" strokeDasharray="14 4 10 3" />
            {/* Berry clusters & gold beads */}
            <circle cx="23" cy="36" r="4" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            <circle cx="19" cy="43" r="3.5" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            <circle cx="77" cy="38" r="4" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            <circle cx="80" cy="45" r="3.5" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            <circle cx="30" cy="76" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.7" />
            <circle cx="70" cy="76" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.7" />
            <circle cx="50" cy="84" r="4.2" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
            {/* Top red velvet bow */}
            <path d="M47 18 C34 5 22 12 27 23 C31 28 42 25 47 21 Z" fill="#C84B31" stroke={INK} strokeWidth="2.3" />
            <path d="M53 18 C66 5 78 12 73 23 C69 28 58 25 53 21 Z" fill="#C84B31" stroke={INK} strokeWidth="2.3" />
            <path d="M46 22 L38 38 M54 22 L62 38" stroke="#C84B31" strokeWidth="5" strokeLinecap="round" />
            <path d="M46 22 L38 38 M54 22 L62 38" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="50" cy="20" r="5" fill="#D9534F" stroke={INK} strokeWidth="2.2" />
          </svg>
        );

      case 'festive-cushion':
        return (
          <svg viewBox="0 0 98 92" className={className} fill="none">
            <defs>
              <clipPath id={`cushionClip-${uid}`}>
                <path d="M16 20 Q49 11 82 20 Q90 48 82 76 Q49 85 16 76 Q8 48 16 20 Z" />
              </clipPath>
            </defs>
            <ellipse cx="49" cy="84" rx="35" ry="5.5" fill={INK} opacity="0.16" />
            {/* Plump pillow silhouette */}
            <path d="M16 20 Q49 11 82 20 Q90 48 82 76 Q49 85 16 76 Q8 48 16 20 Z" fill="#C84B31" />
            {/* Cozy tartan plaid pattern */}
            <g clipPath={`url(#cushionClip-${uid})`}>
              <path d="M31 10 V88 M67 10 V88" stroke="#2D5A27" strokeWidth="10" opacity="0.82" />
              <path d="M8 36 H92 M8 62 H92" stroke="#2D5A27" strokeWidth="10" opacity="0.72" />
              <path d="M49 10 V88 M8 49 H92" stroke="#FFD166" strokeWidth="3" opacity="0.85" />
              <path d="M31 10 V88 M67 10 V88" stroke="#FFF6E5" strokeWidth="1.8" opacity="0.7" />
              {/* Center cozy knitted snowflake patch */}
              <circle cx="49" cy="49" r="15" fill="#FFF6E5" stroke={INK} strokeWidth="2.2" />
              <path d="M49 40 V58 M40 49 H58 M43 43 L55 55 M55 43 L43 55" stroke="#C84B31" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            {/* Sketch outline & corner tassels */}
            <path d="M16 20 Q49 11 82 20 Q90 48 82 76 Q49 85 16 76 Q8 48 16 20 Z" stroke={INK} strokeWidth="2.7" strokeLinejoin="round" />
            <circle cx="15" cy="20" r="4" fill="#FFD166" stroke={INK} strokeWidth="2" />
            <circle cx="83" cy="20" r="4" fill="#FFD166" stroke={INK} strokeWidth="2" />
            <circle cx="15" cy="76" r="4" fill="#FFD166" stroke={INK} strokeWidth="2" />
            <circle cx="83" cy="76" r="4" fill="#FFD166" stroke={INK} strokeWidth="2" />
          </svg>
        );

      default:
        return (
          <ExtraDecorSVG
            type={type}
            uid={uid}
            className={className}
            photoDataUrl={photoDataUrl}
          />
        );
    }
  }
);

DecorationSVG.displayName = 'DecorationSVG';

/** Hand-drawn wax-stamped envelope placed under the Christmas tree */
export const WaxEnvelopeSVG: React.FC<{
  sealed: boolean;
  unread: boolean;
  paperStyle: 'cream' | 'plaid' | 'snowy';
  className?: string;
}> = ({ sealed, unread, paperStyle, className = 'w-full h-full' }) => {
  const fill =
    paperStyle === 'snowy' ? '#EDF5FA' : paperStyle === 'plaid' ? '#FCE7DF' : '#FFF6E2';
  const flapFill =
    paperStyle === 'snowy' ? '#DCEBF5' : paperStyle === 'plaid' ? '#F8D4C7' : '#F6E4C2';

  return (
    <svg viewBox="0 0 96 70" className={className} fill="none">
      {/* Unread golden sparkle aura */}
      {unread && (
        <g>
          <path d="M12 10 L15 16 L21 19 L15 22 L12 28 L9 22 L3 19 L9 16 Z" fill="#FFD166" stroke={INK} strokeWidth="1.2" />
          <path d="M84 5 L86 10 L91 12 L86 14 L84 19 L82 14 L77 12 L82 10 Z" fill="#FFD166" stroke={INK} strokeWidth="1.1" />
        </g>
      )}
      {/* Ground shadow */}
      <ellipse cx="48" cy="64" rx="38" ry="5" fill={INK} opacity="0.18" />
      {/* Envelope body */}
      <rect x="10" y="14" width="76" height="48" rx="6" fill={fill} stroke={INK} strokeWidth="2.6" />
      {/* Diagonal bottom folds */}
      <path d="M12 60 L40 38 M84 60 L56 38" stroke="#CBB18D" strokeWidth="2" strokeLinecap="round" />
      {/* Top triangle flap */}
      <path d="M11 16 L48 43 L85 16" fill={flapFill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {/* Festive plaid or snowy trim stripe */}
      {paperStyle === 'plaid' && (
        <path d="M16 56 H80" stroke="#C84B31" strokeWidth="3.5" strokeDasharray="7 5" strokeLinecap="round" />
      )}
      {paperStyle === 'snowy' && (
        <path d="M18 55 H78" stroke="#7BA7C9" strokeWidth="3" strokeDasharray="4 6" strokeLinecap="round" />
      )}
      {/* Crimson wax seal stamp */}
      <circle
        cx="48"
        cy="40"
        r="10.5"
        fill={sealed ? '#B52B27' : '#D9534F'}
        stroke={INK}
        strokeWidth="2.2"
      />
      <circle cx="48" cy="40" r="7.5" stroke="#F49A8E" strokeWidth="1.2" opacity="0.7" />
      {sealed ? (
        /* Cute heart emblem inside wax seal */
        <path
          d="M48 39 C48 36.5 43.8 36 43.8 38.8 C43.8 41.3 48 44 48 44 C48 44 52.2 41.3 52.2 38.8 C52.2 36 48 36.5 48 39 Z"
          fill="#FFD166"
        />
      ) : (
        <path
          d="M48 39 C48 36.8 44.3 36.3 44.3 38.8 C44.3 41 48 43.5 48 43.5 C48 43.5 51.7 41 51.7 38.8 C51.7 36.3 48 36.8 48 39 Z"
          fill="#FFF6E5"
        />
      )}
    </svg>
  );
};

/** Hand-drawn cartoon pointing hand cursor for live multiplayer presence */
export const HandCursorSVG: React.FC<{ fill?: string; className?: string }> = ({
  fill = '#FFF6E5',
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 42 46" className={className} fill="none">
    <path
      d="M14 4 C14 1.8 18.8 1.8 18.8 4 V19.5 C20.4 18 23.6 18.2 24.4 20.6 C26.2 19.2 29.5 19.8 30.1 22.3 C32 21.4 35 22.5 35 25.4 V31.5 C35 38 30 43 22.5 43 C15.8 43 11.4 39.2 9.4 33.4 L6.4 25.2 C5.4 22.4 9.5 20.2 11.4 22.8 L14 26.2 V4 Z"
      fill={fill}
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Little warm sleeve cuff */}
    <path d="M15 38 C18 40.5 26 40.5 29 38" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
  </svg>
);

/** Hand-drawn stationery corner sticker */
export const CardStickerSVG: React.FC<{ sticker: CardSticker; className?: string }> = ({
  sticker,
  className = 'w-8 h-8',
}) => {
  switch (sticker) {
    case 'holly':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M23 26 C11 26 6 19 10 12 C16 14 23 15 24 23 Z" fill="#3B6E36" stroke={INK} strokeWidth="2.2" />
          <path d="M25 26 C37 26 42 19 38 12 C32 14 25 15 24 23 Z" fill="#528A48" stroke={INK} strokeWidth="2.2" />
          <path d="M24 27 C19 37 22 43 29 41 C30 35 28 29 24 27 Z" fill="#3B6E36" stroke={INK} strokeWidth="2.2" />
          <circle cx="24" cy="24" r="4.2" fill="#D9534F" stroke={INK} strokeWidth="1.9" />
          <circle cx="19" cy="28" r="3.6" fill="#C84B31" stroke={INK} strokeWidth="1.9" />
          <circle cx="29" cy="28" r="3.6" fill="#D9534F" stroke={INK} strokeWidth="1.9" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path
            d="M24 16 C24 9 11 7 11 18 C11 27 24 38 24 38 C24 38 37 27 37 18 C37 7 24 9 24 16 Z"
            fill="#E36570"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M16 16 C16 13.5 18 12.5 20 13" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'snowman':
      return <DecorationSVG type="mini-snowman" className={className} />;
    case 'mistletoe':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M24 10 V24" stroke="#527D44" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="16" cy="27" rx="8" ry="4.5" transform="rotate(-35 16 27)" fill="#6E9959" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="27" rx="8" ry="4.5" transform="rotate(35 32 27)" fill="#527D44" stroke={INK} strokeWidth="2" />
          <ellipse cx="24" cy="34" rx="4.5" ry="7.5" fill="#6E9959" stroke={INK} strokeWidth="2" />
          <circle cx="21" cy="24" r="3.2" fill="#FFFDF7" stroke={INK} strokeWidth="1.7" />
          <circle cx="27" cy="24" r="3.2" fill="#FFFDF7" stroke={INK} strokeWidth="1.7" />
          <circle cx="24" cy="28" r="3.2" fill="#FFFDF7" stroke={INK} strokeWidth="1.7" />
          {/* Tiny red bow */}
          <path d="M24 12 L17 8 V16 Z M24 12 L31 8 V16 Z" fill="#C84B31" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
  }
};

/** Small hand-drawn UI icons so even header chrome matches the storybook style */
export const MiniTreeIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 44" className={className} fill="none">
    <rect x="17" y="34" width="6" height="7" rx="1.5" fill="#8C5630" stroke={INK} strokeWidth="2" />
    <path d="M20 7 L8 22 H14 L6 34 H34 L26 22 H32 Z" fill="#3B6E36" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="20" cy="6" r="3.5" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
    <circle cx="17" cy="20" r="2" fill="#D9534F" />
    <circle cx="24" cy="27" r="2" fill="#FFD166" />
    <circle cx="15" cy="30" r="2" fill="#FFB5C2" />
  </svg>
);

export const LinkPillIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 28 28" className={className} fill="none">
    <path
      d="M11.5 16.5 L16.5 11.5 M14.5 8.5 L17 6 C19 4 22.2 4 24 6 C25.8 7.8 25.8 11 24 13 L21.5 15.5 M13.5 19.5 L11 22 C9 24 5.8 24 4 22 C2.2 20.2 2.2 17 4 15 L6.5 12.5"
      stroke={INK}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

export const LetterPillIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 30 24" className={className} fill="none">
    <rect x="2" y="3" width="26" height="18" rx="3.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
    <path d="M3 5 L15 14 L27 5" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <circle cx="15" cy="13" r="3.2" fill="#D9534F" stroke={INK} strokeWidth="1.5" />
  </svg>
);

export const CameraIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 28 26" className={className} fill="none">
    <path
      d="M4 9 C4 7.3 5.3 6 7 6 H9.5 L11.5 3.5 H16.5 L18.5 6 H21 C22.7 6 24 7.3 24 9 V20 C24 21.7 22.7 23 21 23 H7 C5.3 23 4 21.7 4 20 Z"
      fill="#FFF6E5"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="14.5" r="4.5" fill="#FFD166" stroke={INK} strokeWidth="2" />
    <circle cx="20" cy="10" r="1.3" fill="#D9534F" />
  </svg>
);

export const SoundIcon: React.FC<{ muted: boolean; volume?: number; className?: string }> = ({
  muted,
  volume = 1,
  className = 'w-4 h-4',
}) => {
  const isSilent = muted || volume <= 0;
  const isLow = !isSilent && volume < 0.45;
  return (
    <svg viewBox="0 0 28 28" className={className} fill="none">
      <path
        d="M4 11 H9 L15 6 V22 L9 17 H4 Z"
        fill={isSilent ? '#E6D6BE' : '#FFD166'}
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {isSilent ? (
        <path d="M19 10 L25 18 M25 10 L19 18" stroke="#C84B31" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <>
          <path d="M19 10.5 C21 12.2 21 15.8 19 17.5" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          {!isLow && (
            <path d="M22.2 8 C25.3 11 25.3 17 22.2 20" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          )}
        </>
      )}
    </svg>
  );
};

export const SettingsIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 28 28" className={className} fill="none">
    <path
      d="M14 4 L16 7.2 L19.8 6.4 L20.4 10.2 L24 12 L22.2 15.4 L24 18.8 L20.4 20.4 L19.8 24 L16 23.2 L14 26 L12 23.2 L8.2 24 L7.6 20.4 L4 18.8 L5.8 15.4 L4 12 L7.6 10.2 L8.2 6.4 L12 7.2 Z"
      fill="#FFF6E5"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="15" r="4" fill="#FFD166" stroke={INK} strokeWidth="2" />
  </svg>
);

export const SparkleStarSVG: React.FC<{ color?: string; className?: string }> = ({
  color = '#FFD166',
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 28 28" className={className} fill="none">
    <path
      d="M14 2 L16.8 11.2 L26 14 L16.8 16.8 L14 26 L11.2 16.8 L2 14 L11.2 11.2 Z"
      fill={color}
      stroke={INK}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const FloatingHeartSVG: React.FC<{ color?: string; className?: string }> = ({
  color = '#E85D75',
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 36 34" className={className} fill="none">
    <path
      d="M18 10 C18 4.5 7 3.5 7 12 C7 19.5 18 29 18 29 C18 29 29 19.5 29 12 C29 3.5 18 4.5 18 10 Z"
      fill={color}
      stroke={INK}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M11.5 11 C11.5 9 13 8 14.5 8.5" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
