import React from 'react';
import { ItemType } from '../types';

const INK = '#2C1E16';

interface ExtraDecorSVGProps {
  type: ItemType;
  uid: string;
  className: string;
  photoDataUrl?: string;
}

/**
 * 40 additional custom hand-drawn 2D storybook SVG decorations:
 * - 18 new tree ornaments (toppers, baubles, festive characters, holiday treats)
 * - 8 new glowing lights & lamps (snow globe, lantern, neon heart, moon lamp, bunting, candlestick, etc.)
 * - 14 new cozy room decor, pets, treats & toys (sleeping cat, corgi, gingerbread house, train, rocking horse, vinyl player, cake, nutcracker, etc.)
 */
export const ExtraDecorSVG: React.FC<ExtraDecorSVGProps> = ({
  type,
  uid,
  className,
  photoDataUrl,
}) => {
  switch (type) {
    /* ============================================================
       TAB 1: NEW TREE ORNAMENTS (+18)
       ============================================================ */
    case 'angel-topper':
      return (
        <svg viewBox="0 0 100 106" className={className} fill="none">
          <defs>
            <radialGradient id={`angelGlow-${uid}`} cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#FFF5B8" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#FFD166" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#FFD166" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="46" r="46" fill={`url(#angelGlow-${uid})`} />
          {/* Golden halo */}
          <ellipse cx="50" cy="14" rx="14" ry="4.5" stroke="#FFD166" strokeWidth="4" />
          <ellipse cx="50" cy="14" rx="14" ry="4.5" stroke={INK} strokeWidth="1.6" />
          {/* Feathered cream wings */}
          <path
            d="M42 46 C20 26 8 36 14 55 C19 68 35 66 44 58 Z"
            fill="#FFFDF5"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M58 46 C80 26 92 36 86 55 C81 68 65 66 56 58 Z"
            fill="#FFFDF5"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M22 48 Q30 50 38 54 M78 48 Q70 50 62 54" stroke="#E5C99A" strokeWidth="2" strokeLinecap="round" />
          {/* Flowing golden cream gown */}
          <path
            d="M41 44 L25 94 Q50 102 75 94 L59 44 Z"
            fill="#FFF3D4"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M31 86 Q50 93 69 86" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" />
          {/* Golden curls & rosy face */}
          <circle cx="39" cy="34" r="6" fill="#E8B256" stroke={INK} strokeWidth="2" />
          <circle cx="61" cy="34" r="6" fill="#E8B256" stroke={INK} strokeWidth="2" />
          <circle cx="50" cy="32" r="13" fill="#FAD7B9" stroke={INK} strokeWidth="2.4" />
          <path d="M38 28 Q50 16 62 28 Q55 24 50 26 Q44 24 38 28 Z" fill="#E8B256" stroke={INK} strokeWidth="2" />
          <circle cx="45.5" cy="32" r="1.9" fill={INK} />
          <circle cx="54.5" cy="32" r="1.9" fill={INK} />
          <ellipse cx="42" cy="36" rx="2.5" ry="1.4" fill="#F28C8C" opacity="0.7" />
          <ellipse cx="58" cy="36" rx="2.5" ry="1.4" fill="#F28C8C" opacity="0.7" />
          <path d="M47 37 Q50 40 53 37" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
          {/* Little golden star held in hands */}
          <path
            d="M50 51 L52.6 56.5 L58.5 57.2 L54 61.2 L55.2 67 L50 64 L44.8 67 L46 61.2 L41.5 57.2 L47.4 56.5 Z"
            fill="#FFD166"
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'bow-topper':
      return (
        <svg viewBox="0 0 110 104" className={className} fill="none">
          {/* Long festive waving ribbon tails */}
          <path
            d="M50 42 C36 60 22 76 16 96 L28 90 L36 98 C40 78 48 60 54 45 Z"
            fill="#C84B31"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M60 42 C74 60 88 76 94 96 L82 90 L74 98 C70 78 62 60 56 45 Z"
            fill="#C84B31"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Gold stitched trim on tails */}
          <path d="M44 54 C36 67 28 79 25 89 M66 54 C74 67 82 79 85 89" stroke="#FFD166" strokeWidth="2.3" strokeDasharray="4 4" strokeLinecap="round" />
          {/* Huge plush double bow loops */}
          <path
            d="M52 36 C33 7 6 12 10 38 C14 57 38 52 52 42 Z"
            fill="#DC523C"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M58 36 C77 7 104 12 100 38 C96 57 72 52 58 42 Z"
            fill="#DC523C"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Inner pine sprigs & berries */}
          <ellipse cx="42" cy="48" rx="8" ry="4" transform="rotate(-35 42 48)" fill="#3B6E36" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="68" cy="48" rx="8" ry="4" transform="rotate(35 68 48)" fill="#3B6E36" stroke={INK} strokeWidth="1.9" />
          <path d="M22 33 Q34 28 45 36 M88 33 Q76 28 65 36" stroke="#851D13" strokeWidth="2.2" strokeLinecap="round" />
          {/* Center velvet knot & gold charm */}
          <rect x="46" y="29" width="18" height="18" rx="7" fill="#B53324" stroke={INK} strokeWidth="2.5" />
          <circle cx="55" cy="38" r="4.5" fill="#FFD166" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'bauble-gold-star':
      return (
        <svg viewBox="0 0 80 92" className={className} fill="none">
          <defs>
            <radialGradient id={`emGrad-${uid}`} cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#4F934B" />
              <stop offset="65%" stopColor="#265A28" />
              <stop offset="100%" stopColor="#163818" />
            </radialGradient>
          </defs>
          <path d="M40 4 C34 4 33 13 40 16 C47 13 46 4 40 4 Z" stroke={INK} strokeWidth="2.3" />
          <rect x="31" y="15" width="18" height="10" rx="3" fill="#FFD166" stroke={INK} strokeWidth="2.3" />
          <circle cx="40" cy="52" r="29" fill={`url(#emGrad-${uid})`} stroke={INK} strokeWidth="2.6" />
          {/* Painted golden center star & tiny dots */}
          <path
            d="M40 33 L44.2 44.5 L56.5 45.5 L47 53.5 L49.8 65.5 L40 58.8 L30.2 65.5 L33 53.5 L23.5 45.5 L35.8 44.5 Z"
            fill="#FFD166"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="36" r="2.2" fill="#FFF3B8" />
          <circle cx="57" cy="37" r="2.2" fill="#FFF3B8" />
          <circle cx="56" cy="67" r="2" fill="#FFF3B8" />
          <path d="M23 41 C25 34 31 29 37 28" stroke="#FFFDF7" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'bauble-snow':
      return (
        <svg viewBox="0 0 80 92" className={className} fill="none">
          <defs>
            <radialGradient id={`skyGrad-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#A9D6F2" />
              <stop offset="60%" stopColor="#5C9AC7" />
              <stop offset="100%" stopColor="#3B6E96" />
            </radialGradient>
          </defs>
          <path d="M40 4 C34 4 33 13 40 16 C47 13 46 4 40 4 Z" stroke={INK} strokeWidth="2.3" />
          <rect x="31" y="15" width="18" height="10" rx="3" fill="#E9EEF5" stroke={INK} strokeWidth="2.3" />
          <circle cx="40" cy="52" r="29" fill={`url(#skyGrad-${uid})`} stroke={INK} strokeWidth="2.6" />
          {/* Hand-painted snowy crystal */}
          <g stroke="#FFFDF8" strokeWidth="2.7" strokeLinecap="round">
            <path d="M40 33 V71 M21 52 H59 M27 39 L53 65 M53 39 L27 65" />
            <path d="M36 37 L40 41 L44 37 M36 67 L40 63 L44 67 M25 48 L29 52 L25 56 M55 48 L51 52 L55 56" strokeWidth="2" />
          </g>
          <circle cx="40" cy="52" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.5" />
          <path d="M23 40 C25 33 31 29 36 28" stroke="#FFFDF7" strokeWidth="3.2" strokeLinecap="round" opacity="0.75" />
        </svg>
      );

    case 'bauble-heart':
      return (
        <svg viewBox="0 0 86 94" className={className} fill="none">
          <defs>
            <radialGradient id={`heartGrad-${uid}`} cx="36%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FF8FA3" />
              <stop offset="55%" stopColor="#E04F67" />
              <stop offset="100%" stopColor="#A62B41" />
            </radialGradient>
          </defs>
          <path d="M43 4 C38 4 37 12 43 15 C49 12 48 4 43 4 Z" stroke={INK} strokeWidth="2.2" />
          <rect x="36" y="14" width="14" height="9" rx="2.5" fill="#FFD166" stroke={INK} strokeWidth="2.2" />
          <path
            d="M43 32 C43 20 12 17 12 42 C12 63 43 85 43 85 C43 85 74 63 74 42 C74 17 43 20 43 32 Z"
            fill={`url(#heartGrad-${uid})`}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M23 39 C23 31 29 27 35 28" stroke="#FFFDF7" strokeWidth="3.5" strokeLinecap="round" opacity="0.82" />
          <circle cx="23" cy="46" r="2.2" fill="#FFFDF7" opacity="0.82" />
          <path d="M43 49 L45.3 53.5 L50 54 L46.5 57.2 L47.4 62 L43 59.5 L38.6 62 L39.5 57.2 L36 54 L40.7 53.5 Z" fill="#FFD166" />
        </svg>
      );

    case 'jingle-bells':
      return (
        <svg viewBox="0 0 96 92" className={className} fill="none">
          <defs>
            <linearGradient id={`bellGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2A8" />
              <stop offset="55%" stopColor="#F5BD47" />
              <stop offset="100%" stopColor="#C98723" />
            </linearGradient>
          </defs>
          {/* Left golden bell */}
          <g transform="rotate(-18 32 54)">
            <path d="M14 68 C17 50 20 34 32 34 C44 34 47 50 50 68 Z" fill={`url(#bellGold-${uid})`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="32" cy="69" rx="18" ry="5.5" fill="#D9982E" stroke={INK} strokeWidth="2.4" />
            <circle cx="32" cy="74" r="5" fill="#FFD166" stroke={INK} strokeWidth="2.1" />
          </g>
          {/* Right golden bell */}
          <g transform="rotate(18 64 54)">
            <path d="M46 68 C49 50 52 34 64 34 C76 34 79 50 82 68 Z" fill={`url(#bellGold-${uid})`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="64" cy="69" rx="18" ry="5.5" fill="#D9982E" stroke={INK} strokeWidth="2.4" />
            <circle cx="64" cy="74" r="5" fill="#FFD166" stroke={INK} strokeWidth="2.1" />
          </g>
          {/* Holly leaves & red bow */}
          <ellipse cx="35" cy="31" rx="10" ry="5" transform="rotate(-25 35 31)" fill="#3B6E36" stroke={INK} strokeWidth="2" />
          <ellipse cx="61" cy="31" rx="10" ry="5" transform="rotate(25 61 31)" fill="#4D8245" stroke={INK} strokeWidth="2" />
          <path d="M48 25 C34 11 23 18 28 28 C33 32 43 29 48 26 Z" fill="#C84B31" stroke={INK} strokeWidth="2.3" />
          <path d="M48 25 C62 11 73 18 68 28 C63 32 53 29 48 26 Z" fill="#C84B31" stroke={INK} strokeWidth="2.3" />
          <circle cx="48" cy="26" r="4.8" fill="#D9534F" stroke={INK} strokeWidth="2" />
        </svg>
      );

    case 'pinecone':
      return (
        <svg viewBox="0 0 80 96" className={className} fill="none">
          <path d="M40 4 C35 4 35 13 40 16 C45 13 45 4 40 4 Z" stroke={INK} strokeWidth="2.2" />
          {/* Little pine needles at crown */}
          <path d="M40 18 L24 12 M40 18 L56 12 M40 18 L30 24 M40 18 L50 24" stroke="#3B6E36" strokeWidth="4" strokeLinecap="round" />
          {/* Layered pinecone scales */}
          <ellipse cx="40" cy="56" rx="24" ry="32" fill="#8C532C" stroke={INK} strokeWidth="2.6" />
          <path d="M22 42 Q32 50 40 42 Q48 50 58 42" stroke={INK} strokeWidth="2.3" fill="#A6673A" />
          <path d="M18 56 Q29 65 40 56 Q51 65 62 56" stroke={INK} strokeWidth="2.3" fill="#9A5B30" />
          <path d="M21 70 Q31 78 40 70 Q49 78 59 70" stroke={INK} strokeWidth="2.3" fill="#7D4623" />
          {/* Frosted white snow tips on scales */}
          <path d="M26 39 Q32 44 38 39 M44 39 Q50 44 55 39 M23 53 Q30 59 38 53 M44 53 Q52 59 58 53 M28 68 Q35 73 42 68" stroke="#FFFDF7" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
          <circle cx="40" cy="21" r="4" fill="#D9534F" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'snowflake-crystal':
      return (
        <svg viewBox="0 0 92 98" className={className} fill="none">
          <path d="M46 3 V16" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <g stroke={INK} strokeWidth="6.5" strokeLinecap="round">
            <path d="M46 18 V86 M14 52 H78 M23 29 L69 75 M69 29 L23 75" />
            <path d="M38 25 L46 33 L54 25 M38 79 L46 71 L54 79 M21 44 L29 52 L21 60 M71 44 L63 52 L71 60" />
          </g>
          <g stroke="#D9F0FF" strokeWidth="3.6" strokeLinecap="round">
            <path d="M46 18 V86 M14 52 H78 M23 29 L69 75 M69 29 L23 75" />
            <path d="M38 25 L46 33 L54 25 M38 79 L46 71 L54 79 M21 44 L29 52 L21 60 M71 44 L63 52 L71 60" />
          </g>
          <circle cx="46" cy="52" r="7" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
          <circle cx="46" cy="52" r="3" fill="#89C4E8" />
        </svg>
      );

    case 'icicle-charm':
      return (
        <svg viewBox="0 0 60 112" className={className} fill="none">
          <defs>
            <linearGradient id={`iceGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#CBE8FA" />
              <stop offset="100%" stopColor="#89C2E6" />
            </linearGradient>
          </defs>
          <path d="M30 4 C26 4 26 12 30 14 C34 12 34 4 30 4 Z" stroke={INK} strokeWidth="2" />
          <rect x="23" y="13" width="14" height="8" rx="3" fill="#FFD166" stroke={INK} strokeWidth="2" />
          <path
            d="M21 21 H39 C41 34 36 44 37 56 C38 69 34 86 30 106 C26 86 22 69 23 56 C24 44 19 34 21 21 Z"
            fill={`url(#iceGrad-${uid})`}
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M27 28 L29 88" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'holly-sprig':
      return (
        <svg viewBox="0 0 96 86" className={className} fill="none">
          {/* Spiky storybook holly leaves */}
          <path
            d="M46 46 C26 48 11 35 12 20 C24 22 33 17 39 12 C43 24 48 34 46 46 Z"
            fill="#2E632B"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M50 46 C70 48 85 35 84 20 C72 22 63 17 57 12 C53 24 48 34 50 46 Z"
            fill="#437D3D"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M48 48 C36 62 38 78 49 80 C60 76 62 60 48 48 Z"
            fill="#366E31"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M22 28 L42 42 M74 28 L54 42 M48 53 V72" stroke="#7EB86D" strokeWidth="2" strokeLinecap="round" />
          {/* Glossy crimson berries */}
          <circle cx="48" cy="43" r="8" fill="#D9453B" stroke={INK} strokeWidth="2.3" />
          <circle cx="38" cy="51" r="7.5" fill="#C83B32" stroke={INK} strokeWidth="2.3" />
          <circle cx="58" cy="51" r="7.5" fill="#E35349" stroke={INK} strokeWidth="2.3" />
          <circle cx="45" cy="40" r="2.2" fill="#FFFDF7" />
          <circle cx="35" cy="48" r="2" fill="#FFFDF7" />
          <circle cx="55" cy="48" r="2" fill="#FFFDF7" />
        </svg>
      );

    case 'donut-ornament':
      return (
        <svg viewBox="0 0 88 94" className={className} fill="none">
          <path d="M44 4 C39 4 39 12 44 15 C49 12 49 4 44 4 Z" stroke={INK} strokeWidth="2.2" />
          {/* Golden cake donut ring */}
          <circle cx="44" cy="54" r="32" fill="#DF9C5A" stroke={INK} strokeWidth="2.6" />
          {/* Thick scalloped vanilla/pink frosting */}
          <path
            d="M44 23 C63 23 74 37 74 52 C70 57 65 53 60 58 C54 63 48 55 44 60 C39 64 33 56 27 60 C21 63 14 57 14 51 C14 36 26 23 44 23 Z"
            fill="#FFF3E0"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Donut hole */}
          <circle cx="44" cy="54" r="11" fill="#FBE9CC" stroke={INK} strokeWidth="2.5" />
          {/* Festive sprinkles */}
          <path d="M29 36 L34 33 M54 33 L59 37 M23 47 L26 42 M63 45 L67 49 M44 29 H49" stroke="#D9453B" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M36 30 L39 34 M60 39 L56 42 M26 52 L31 53 M51 37 L53 32" stroke="#3B8240" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="41" cy="36" r="2.2" fill="#FFD166" />
          <circle cx="59" cy="50" r="2.2" fill="#FFD166" />
        </svg>
      );

    case 'cupcake-ornament':
      return (
        <svg viewBox="0 0 86 98" className={className} fill="none">
          {/* Striped paper liner */}
          <path d="M21 58 L27 88 H59 L65 58 Z" fill="#C84B31" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 60 L34 86 M43 60 V86 M54 60 L52 86" stroke="#FFF6E5" strokeWidth="2.5" strokeLinecap="round" />
          {/* Swirled pine-green Christmas tree frosting */}
          <path d="M18 59 Q43 65 68 59 Q66 47 56 46 Q60 35 50 34 Q52 24 43 18 Q34 24 36 34 Q26 35 30 46 Q20 47 18 59 Z" fill="#468542" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          {/* Colorful icing dots */}
          <circle cx="33" cy="52" r="3" fill="#FFD166" stroke={INK} strokeWidth="1.3" />
          <circle cx="52" cy="51" r="3" fill="#FFB5C2" stroke={INK} strokeWidth="1.3" />
          <circle cx="43" cy="40" r="3" fill="#D9534F" stroke={INK} strokeWidth="1.3" />
          {/* Tiny golden star on top */}
          <path
            d="M43 5 L45.6 11 L52 11.6 L47 15.8 L48.4 22 L43 18.8 L37.6 22 L39 15.8 L34 11.6 L40.4 11 Z"
            fill="#FFD166"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'santa-ornament':
      return (
        <svg viewBox="0 0 88 98" className={className} fill="none">
          {/* Fluffy white beard */}
          <path
            d="M17 50 C14 71 27 88 44 90 C61 88 74 71 71 50 Z"
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Rosy face */}
          <circle cx="44" cy="48" r="22" fill="#FAD4B8" stroke={INK} strokeWidth="2.5" />
          {/* Big fluffy mustache */}
          <path d="M44 55 C36 52 27 56 26 63 C34 65 41 62 44 59 C47 62 54 65 62 63 C61 56 52 52 44 55 Z" fill="#FFFDF8" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Santa hat */}
          <path d="M21 36 C25 12 58 8 74 28 L66 36 Z" fill="#C84B31" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="29" width="52" height="12" rx="6" fill="#FFFDF8" stroke={INK} strokeWidth="2.4" />
          <circle cx="76" cy="30" r="7" fill="#FFFDF8" stroke={INK} strokeWidth="2.3" />
          {/* Twinkling eyes & button nose */}
          <circle cx="36" cy="46" r="2.6" fill={INK} />
          <circle cx="52" cy="46" r="2.6" fill={INK} />
          <ellipse cx="29" cy="51" rx="4" ry="2.4" fill="#F28C8C" opacity="0.8" />
          <ellipse cx="59" cy="51" rx="4" ry="2.4" fill="#F28C8C" opacity="0.8" />
          <circle cx="44" cy="52" r="4.5" fill="#E36560" stroke={INK} strokeWidth="1.9" />
        </svg>
      );

    case 'reindeer-ornament':
      return (
        <svg viewBox="0 0 94 96" className={className} fill="none">
          {/* Antlers */}
          <path d="M31 32 L21 12 M25 22 L14 21 M28 17 L34 11" stroke="#6E4425" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M63 32 L73 12 M69 22 L80 21 M66 17 L60 11" stroke="#6E4425" strokeWidth="4.2" strokeLinecap="round" />
          {/* Cute ears */}
          <ellipse cx="22" cy="42" rx="10" ry="6" transform="rotate(-24 22 42)" fill="#B57546" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="72" cy="42" rx="10" ry="6" transform="rotate(24 72 42)" fill="#B57546" stroke={INK} strokeWidth="2.4" />
          {/* Head */}
          <ellipse cx="47" cy="55" rx="25" ry="26" fill="#C48452" stroke={INK} strokeWidth="2.6" />
          {/* Cream muzzle */}
          <ellipse cx="47" cy="64" rx="16" ry="12" fill="#F3DEC3" stroke={INK} strokeWidth="2" />
          {/* Eyes & cheeks */}
          <circle cx="37" cy="48" r="2.9" fill={INK} />
          <circle cx="57" cy="48" r="2.9" fill={INK} />
          <circle cx="36" cy="47" r="1" fill="#FFFDF7" />
          <circle cx="56" cy="47" r="1" fill="#FFFDF7" />
          <ellipse cx="30" cy="56" rx="3.8" ry="2.2" fill="#F28C8C" opacity="0.72" />
          <ellipse cx="64" cy="56" rx="3.8" ry="2.2" fill="#F28C8C" opacity="0.72" />
          {/* Glowing Rudolph red nose! */}
          <circle cx="47" cy="59" r="6.5" fill="#E3453E" stroke={INK} strokeWidth="2.2" />
          <circle cx="45" cy="57" r="2" fill="#FFFDF7" opacity="0.85" />
          <path d="M42 69 Q47 73 52 69" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Little bell collar */}
          <path d="M32 79 Q47 85 62 79" stroke="#C84B31" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="47" cy="84" r="4.5" fill="#FFD166" stroke={INK} strokeWidth="1.9" />
        </svg>
      );

    case 'penguin-ornament':
      return (
        <svg viewBox="0 0 84 96" className={className} fill="none">
          {/* Flippers & feet */}
          <ellipse cx="18" cy="61" rx="8" ry="15" transform="rotate(16 18 61)" fill="#374352" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="66" cy="61" rx="8" ry="15" transform="rotate(-16 66 61)" fill="#374352" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="32" cy="87" rx="9" ry="5" fill="#F5A03D" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="52" cy="87" rx="9" ry="5" fill="#F5A03D" stroke={INK} strokeWidth="2.2" />
          {/* Round plump body */}
          <ellipse cx="42" cy="59" rx="24" ry="28" fill="#374352" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="42" cy="64" rx="16" ry="20" fill="#FFFDF7" />
          {/* Cozy pine knit beanie */}
          <path d="M21 38 C24 18 60 18 63 38 Z" fill="#3B6E36" stroke={INK} strokeWidth="2.5" />
          <rect x="19" y="33" width="46" height="9" rx="4.5" fill="#FFD166" stroke={INK} strokeWidth="2.2" />
          <circle cx="42" cy="18" r="6" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
          {/* Face */}
          <circle cx="34" cy="49" r="2.6" fill={INK} />
          <circle cx="50" cy="49" r="2.6" fill={INK} />
          <ellipse cx="28" cy="54" rx="3.4" ry="2" fill="#FFB5C2" />
          <ellipse cx="56" cy="54" rx="3.4" ry="2" fill="#FFB5C2" />
          <path d="M38 52 H46 L42 58 Z" fill="#F5A03D" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          {/* Red scarf */}
          <path d="M24 60 Q42 66 60 60" stroke="#C84B31" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'owl-ornament':
      return (
        <svg viewBox="0 0 88 94" className={className} fill="none">
          {/* Fluffy snowy owl silhouette */}
          <path d="M25 22 L33 28 H55 L63 22 L66 44 C70 67 60 86 44 86 C28 86 18 67 22 44 Z" fill="#FFFBF2" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Wings */}
          <path d="M21 48 C12 56 14 72 24 76" fill="#E9DEC9" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M67 48 C76 56 74 72 64 76" fill="#E9DEC9" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          {/* Tummy feather scallops */}
          <path d="M33 65 Q38 70 43 65 Q48 70 53 65 M36 74 Q44 79 52 74" stroke="#C4B094" strokeWidth="2.2" strokeLinecap="round" />
          {/* Big golden owl eyes */}
          <circle cx="35" cy="43" r="9.5" fill="#FFF3D6" stroke={INK} strokeWidth="2.2" />
          <circle cx="53" cy="43" r="9.5" fill="#FFF3D6" stroke={INK} strokeWidth="2.2" />
          <circle cx="35" cy="43" r="4.2" fill={INK} />
          <circle cx="53" cy="43" r="4.2" fill={INK} />
          <circle cx="33.5" cy="41.5" r="1.5" fill="#FFFFFF" />
          <circle cx="51.5" cy="41.5" r="1.5" fill="#FFFFFF" />
          <path d="M41 47 H47 L44 53 Z" fill="#F29F38" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          {/* Little crimson scarf */}
          <path d="M27 56 Q44 62 61 56" stroke="#C84B31" strokeWidth="5.5" strokeLinecap="round" />
          {/* Claws */}
          <path d="M37 86 V90 M51 86 V90" stroke="#F29F38" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'mitten-ornament':
      return (
        <svg viewBox="0 0 84 96" className={className} fill="none">
          <path d="M44 4 C39 4 39 12 44 15 C49 12 49 4 44 4 Z" stroke={INK} strokeWidth="2.2" />
          {/* Thumb */}
          <path d="M26 52 C14 48 11 60 20 67 L29 70 Z" fill="#C84B31" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          {/* Mitten body */}
          <path
            d="M27 29 H61 V62 C61 78 52 88 42 88 C31 88 24 78 24 62 Z"
            fill="#C84B31"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Cozy fair-isle cream pattern */}
          <path d="M26 46 H60 M26 57 H60" stroke="#FFF6E5" strokeWidth="3.5" />
          <path d="M29 51.5 L34 48 L39 51.5 L44 48 L49 51.5 L54 48 L58 51.5" stroke="#3B6E36" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Fluffy knitted cuff */}
          <rect x="23" y="16" width="42" height="16" rx="6" fill="#FFF8EC" stroke={INK} strokeWidth="2.5" />
          <path d="M31 19 V29 M39 19 V29 M47 19 V29 M55 19 V29" stroke="#DEC9A7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'mini-drum':
      return (
        <svg viewBox="0 0 92 88" className={className} fill="none">
          {/* Drumsticks crossed on top */}
          <path d="M22 14 L68 32 M70 14 L24 32" stroke="#9E6234" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="22" cy="14" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.8" />
          <circle cx="70" cy="14" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.8" />
          {/* Drum cylinder body */}
          <rect x="16" y="31" width="60" height="42" rx="8" fill="#C84B31" stroke={INK} strokeWidth="2.6" />
          {/* Gold zigzag cords */}
          <path d="M18 39 L28 69 L38 39 L46 69 L54 39 L64 69 L74 39" stroke="#FFD166" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Top & bottom rims */}
          <ellipse cx="46" cy="31" rx="30" ry="8" fill="#FFF8EC" stroke={INK} strokeWidth="2.5" />
          <path d="M16 70 Q46 80 76 70" stroke="#FFD166" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M16 70 Q46 80 76 70" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    /* ============================================================
       TAB 2: NEW DRAGGABLE GLOWING LIGHTS & LAMPS (+8)
       ============================================================ */
    case 'snow-globe':
      return (
        <svg viewBox="0 0 96 102" className={className} fill="none">
          <defs>
            <radialGradient id={`globeBg-${uid}`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#D7EEFF" />
              <stop offset="60%" stopColor="#72A4CE" />
              <stop offset="100%" stopColor="#32557A" />
            </radialGradient>
            <clipPath id={`globeClip-${uid}`}>
              <circle cx="48" cy="45" r="33" />
            </clipPath>
          </defs>
          <ellipse cx="48" cy="94" rx="32" ry="5.5" fill={INK} opacity="0.18" />
          {/* Glass sphere */}
          <circle cx="48" cy="45" r="33" fill={`url(#globeBg-${uid})`} />
          <g clipPath={`url(#globeClip-${uid})`}>
            {/* Snowy ground & mini pine tree inside */}
            <path d="M14 66 Q48 58 82 66 V80 H14 Z" fill="#FFFDF8" />
            <path d="M48 25 L34 45 H41 L31 61 H65 L55 45 H62 Z" fill="#2D5A27" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="48" cy="24" r="3.5" fill="#FFD166" />
            {/* Twinkling snow dots */}
            <circle cx="28" cy="35" r="2.2" fill="#FFFFFF" className="animate-twinkle-slow" />
            <circle cx="65" cy="34" r="2.5" fill="#FFFFFF" className="animate-twinkle-sparkle" />
            <circle cx="32" cy="52" r="2" fill="#FFFFFF" className="animate-twinkle-sparkle" />
            <circle cx="67" cy="49" r="2.2" fill="#FFFFFF" className="animate-twinkle-slow" />
            <circle cx="52" cy="19" r="1.8" fill="#FFF4B8" />
          </g>
          <circle cx="48" cy="45" r="33" stroke={INK} strokeWidth="2.6" />
          <path d="M27 33 C30 24 37 19 45 18" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.78" />
          {/* Wooden pedestal base */}
          <path d="M22 73 H74 L79 91 H17 Z" fill="#8C532C" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="35" y="79" width="26" height="7" rx="2.5" fill="#FFD166" stroke={INK} strokeWidth="1.7" />
        </svg>
      );

    case 'vintage-lantern':
      return (
        <svg viewBox="0 0 86 106" className={className} fill="none">
          <defs>
            <radialGradient id={`lanGlow-${uid}`} cx="50%" cy="58%" r="48%">
              <stop offset="0%" stopColor="#FFF5B5" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#FFB84D" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="43" cy="58" r="42" fill={`url(#lanGlow-${uid})`} className="animate-hearth-glow" />
          {/* Hanging ring */}
          <circle cx="43" cy="11" r="6" stroke={INK} strokeWidth="2.4" />
          {/* Dome roof */}
          <path d="M22 33 C25 18 61 18 64 33 Z" fill="#5A3924" stroke={INK} strokeWidth="2.5" />
          <rect x="18" y="31" width="50" height="7" rx="3" fill="#7D5032" stroke={INK} strokeWidth="2.4" />
          {/* Glass lantern box */}
          <rect x="23" y="38" width="40" height="44" rx="4" fill="#FFF7D9" fillOpacity="0.86" stroke={INK} strokeWidth="2.5" />
          <line x1="43" y1="38" x2="43" y2="82" stroke={INK} strokeWidth="1.6" opacity="0.35" />
          {/* Inner pillar candle & flickering flame */}
          <rect x="37" y="61" width="12" height="20" rx="2" fill="#FFFDF7" stroke={INK} strokeWidth="2" />
          <g className="animate-flame">
            <path d="M43 44 C48 51 48 58 43 60 C38 58 38 51 43 44 Z" fill="#FFAE42" stroke={INK} strokeWidth="1.6" />
            <path d="M43 50 C45 54 45 58 43 59 C41 58 41 54 43 50 Z" fill="#FFF7C0" />
          </g>
          {/* Base */}
          <path d="M18 82 H68 L72 93 H14 Z" fill="#5A3924" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'neon-heart-light':
      return (
        <svg viewBox="0 0 100 92" className={className} fill="none">
          <defs>
            <radialGradient id={`neonGlow-${uid}`} cx="50%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#FF9EB5" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#FF6B8B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FF6B8B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="46" r="45" fill={`url(#neonGlow-${uid})`} className="animate-hearth-glow" />
          {/* Outer ink + warm glowing pink neon tube */}
          <path
            d="M50 30 C50 15 16 14 16 39 C16 61 50 81 50 81 C50 81 84 61 84 39 C84 14 50 15 50 30 Z"
            stroke={INK}
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <path
            d="M50 30 C50 15 16 14 16 39 C16 61 50 81 50 81 C50 81 84 61 84 39 C84 14 50 15 50 30 Z"
            stroke="#FF85A1"
            strokeWidth="6.2"
            strokeLinejoin="round"
          />
          <path
            d="M50 30 C50 15 16 14 16 39 C16 61 50 81 50 81 C50 81 84 61 84 39 C84 14 50 15 50 30 Z"
            stroke="#FFF0F5"
            strokeWidth="2.4"
            strokeLinejoin="round"
            className="animate-twinkle-slow"
          />
        </svg>
      );

    case 'moon-lamp':
      return (
        <svg viewBox="0 0 96 102" className={className} fill="none">
          <defs>
            <radialGradient id={`moonGlow-${uid}`} cx="48%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#FFF6B8" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#FFD166" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="50" r="45" fill={`url(#moonGlow-${uid})`} />
          <path d="M48 2 V16" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          {/* Warm golden crescent moon */}
          <path
            d="M56 16 C31 18 18 42 26 65 C34 86 60 92 77 77 C58 78 44 65 44 47 C44 33 49 23 56 16 Z"
            fill="#FFE27A"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Dangling golden star charm */}
          <path d="M62 34 V54" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          <path
            d="M62 49 L65 56 L72 57 L66.5 61.5 L68 68.5 L62 65 L56 68.5 L57.5 61.5 L52 57 L59 56 Z"
            fill="#FFF3B0"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
            className="animate-twinkle-slow"
          />
        </svg>
      );

    case 'string-flag-lights':
      return (
        <svg viewBox="0 0 180 68" className={className} fill="none">
          {/* Draped twine */}
          <path d="M6 12 Q90 42 174 12" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          {/* Colorful holiday bunting flags */}
          <path d="M18 17 L38 23 L25 46 Z" fill="#C84B31" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 25 L68 29 L56 54 Z" fill="#3B6E36" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M78 30 L102 30 L90 56 Z" fill="#FFD166" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M112 29 L134 25 L124 54 Z" fill="#FFB5C2" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M142 23 L162 17 L155 46 Z" fill="#C84B31" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Tiny glowing fairy bulbs along the cord */}
          {[
            { x: 42, y: 24 },
            { x: 73, y: 30 },
            { x: 107, y: 30 },
            { x: 138, y: 24 },
          ].map((b, i) => (
            <g key={i} className="animate-twinkle-sparkle" style={{ animationDelay: `${i * 0.3}s` }}>
              <circle cx={b.x} cy={b.y + 4} r="8" fill="#FFD166" opacity="0.5" />
              <circle cx={b.x} cy={b.y + 4} r="3.4" fill="#FFF7C0" stroke={INK} strokeWidth="1.4" />
            </g>
          ))}
        </svg>
      );

    case 'candle-ring':
      return (
        <svg viewBox="0 0 84 106" className={className} fill="none">
          <defs>
            <radialGradient id={`taperGlow-${uid}`} cx="50%" cy="20%" r="36%">
              <stop offset="0%" stopColor="#FFF4B5" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#FFAE42" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="42" cy="24" r="32" fill={`url(#taperGlow-${uid})`} className="animate-hearth-glow" />
          {/* Tall cream taper candle */}
          <rect x="35" y="34" width="14" height="46" rx="3" fill="#FFF7E4" stroke={INK} strokeWidth="2.4" />
          <path d="M35 38 Q42 44 49 38" stroke="#E8D2AA" strokeWidth="2" />
          <path d="M42 34 V28" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Flickering flame */}
          <g className="animate-flame">
            <path d="M42 10 C47 18 48 26 42 28 C36 26 37 18 42 10 Z" fill="#FFAE42" stroke={INK} strokeWidth="1.8" />
            <path d="M42 17 C44.5 21 44.5 25 42 27 C39.5 25 39.5 21 42 17 Z" fill="#FFF7C2" />
          </g>
          {/* Vintage brass saucer holder with ring handle */}
          <path d="M62 84 C74 84 74 71 62 73" stroke="#E0A63E" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M62 84 C74 84 74 71 62 73" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="42" cy="87" rx="28" ry="8" fill="#E8B24B" stroke={INK} strokeWidth="2.5" />
          <rect x="31" y="76" width="22" height="10" rx="3" fill="#FFD166" stroke={INK} strokeWidth="2.2" />
        </svg>
      );

    case 'glowing-snowflake':
      return (
        <svg viewBox="0 0 96 100" className={className} fill="none">
          <defs>
            <radialGradient id={`gSnow-${uid}`} cx="50%" cy="54%" r="48%">
              <stop offset="0%" stopColor="#FFFCE0" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#B8E1FF" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8CC6F2" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="54" r="44" fill={`url(#gSnow-${uid})`} className="animate-twinkle-slow" />
          <path d="M48 2 V18" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <g stroke={INK} strokeWidth="7" strokeLinecap="round">
            <path d="M48 20 V88 M14 54 H82 M24 30 L72 78 M72 30 L24 78" />
          </g>
          <g stroke="#FFF8D1" strokeWidth="3.8" strokeLinecap="round">
            <path d="M48 20 V88 M14 54 H82 M24 30 L72 78 M72 30 L24 78" />
          </g>
          <circle cx="48" cy="54" r="7" fill="#FFD166" stroke={INK} strokeWidth="2" />
        </svg>
      );

    case 'firefly-bottle':
      return (
        <svg viewBox="0 0 80 104" className={className} fill="none">
          <defs>
            <radialGradient id={`botGlow-${uid}`} cx="50%" cy="62%" r="46%">
              <stop offset="0%" stopColor="#FFF5B8" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#FFD166" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="62" r="38" fill={`url(#botGlow-${uid})`} />
          {/* Cork stopper */}
          <path d="M31 12 H49 L47 26 H33 Z" fill="#C48852" stroke={INK} strokeWidth="2.3" />
          {/* Star wish glass bottle */}
          <path
            d="M32 26 H48 V36 C59 42 66 56 64 74 C62 86 52 93 40 93 C28 93 18 86 16 74 C14 56 21 42 32 36 Z"
            fill="#EBF6FF"
            fillOpacity="0.72"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Twine bow around neck */}
          <path d="M30 33 H50" stroke="#C84B31" strokeWidth="4" strokeLinecap="round" />
          {/* Glowing paper stars inside bottle */}
          <circle cx="34" cy="62" r="4.5" fill="#FFD166" className="animate-twinkle-slow" />
          <circle cx="48" cy="58" r="4" fill="#FFB5C2" className="animate-twinkle-sparkle" />
          <circle cx="41" cy="74" r="5" fill="#FFF4B8" className="animate-twinkle-sparkle" />
          <circle cx="30" cy="78" r="3.8" fill="#B7E4C7" className="animate-twinkle-slow" />
          <circle cx="51" cy="77" r="4.2" fill="#FFD166" className="animate-twinkle-slow" />
          <path d="M24 54 C22 64 23 74 26 80" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    /* ============================================================
       TAB 3: NEW ROOM DECOR, PETS, TREATS & FURNITURE (+14)
       ============================================================ */
    case 'sleeping-cat':
      return (
        <svg viewBox="0 0 116 82" className={className} fill="none">
          {/* Cozy sage green knit mat */}
          <ellipse cx="58" cy="64" rx="50" ry="15" fill="#6F9A62" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="58" cy="64" rx="41" ry="10" fill="none" stroke="#FFF6E5" strokeWidth="2.2" strokeDasharray="6 5" />
          {/* Curled ginger tabby cat body */}
          <ellipse cx="62" cy="51" rx="34" ry="20" fill="#E69B56" stroke={INK} strokeWidth="2.6" />
          {/* Ginger stripes on back */}
          <path d="M52 33 Q55 41 51 46 M63 32 Q66 40 62 46 M74 35 Q76 42 73 47" stroke="#BA6827" strokeWidth="3.5" strokeLinecap="round" />
          {/* Fluffy curled tail */}
          <path d="M92 54 C102 63 86 73 70 67" stroke="#E69B56" strokeWidth="10" strokeLinecap="round" />
          <path d="M92 54 C102 63 86 73 70 67" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Cat head tucked warmly on paws */}
          <path d="M22 39 L19 25 L31 32 Z M43 32 L54 25 L51 39 Z" fill="#E69B56" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="37" cy="48" r="17" fill="#EEA764" stroke={INK} strokeWidth="2.5" />
          {/* Peaceful closed sleepy eyes */}
          <path d="M28 48 Q31 51 34 48 M40 48 Q43 51 46 48" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="26" cy="52" rx="3" ry="1.8" fill="#F28C8C" opacity="0.7" />
          <ellipse cx="48" cy="52" rx="3" ry="1.8" fill="#F28C8C" opacity="0.7" />
          <path d="M35 53 Q37 55 39 53" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          {/* Tiny red collar with bell */}
          <path d="M46 59 Q53 56 56 50" stroke="#C84B31" strokeWidth="4" strokeLinecap="round" />
          {/* Cute floating zZ */}
          <text x="64" y="21" fill="#4A3222" fontSize="13" fontWeight="700" fontFamily="Fredoka, sans-serif">
            zZ
          </text>
        </svg>
      );

    case 'cozy-corgi':
      return (
        <svg viewBox="0 0 108 100" className={className} fill="none">
          <ellipse cx="54" cy="90" rx="36" ry="6.5" fill={INK} opacity="0.18" />
          {/* Reindeer antler headband */}
          <path d="M35 23 L29 8 M31 15 L22 14 M73 23 L79 8 M77 15 L86 14" stroke="#7A4926" strokeWidth="3.6" strokeLinecap="round" />
          {/* Big Corgi ears */}
          <path d="M24 38 L16 14 L39 24 Z" fill="#DF954B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 34 L20 20 L34 26 Z" fill="#F8C8B8" />
          <path d="M84 38 L92 14 L69 24 Z" fill="#DF954B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M84 34 L88 20 L74 26 Z" fill="#F8C8B8" />
          {/* Seated chubby corgi body */}
          <ellipse cx="54" cy="70" rx="26" ry="20" fill="#E39950" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="54" cy="72" rx="16" ry="16" fill="#FFFDF7" />
          {/* Stubby front paws */}
          <ellipse cx="42" cy="86" rx="8" ry="5.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.3" />
          <ellipse cx="66" cy="86" rx="8" ry="5.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.3" />
          {/* Head */}
          <ellipse cx="54" cy="44" rx="25" ry="21" fill="#E69E56" stroke={INK} strokeWidth="2.6" />
          {/* Classic white corgi blaze & muzzle */}
          <path d="M54 25 C50 35 42 44 37 51 C37 60 44 65 54 65 C64 65 71 60 71 51 C66 44 58 35 54 25 Z" fill="#FFFDF7" />
          <circle cx="43" cy="43" r="2.8" fill={INK} />
          <circle cx="65" cy="43" r="2.8" fill={INK} />
          <ellipse cx="37" cy="49" rx="3.8" ry="2.2" fill="#F28C8C" opacity="0.72" />
          <ellipse cx="71" cy="49" rx="3.8" ry="2.2" fill="#F28C8C" opacity="0.72" />
          <ellipse cx="54" cy="50" rx="4.5" ry="3.2" fill={INK} />
          <path d="M49 55 Q54 60 59 55" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="54" cy="59" rx="3.2" ry="3.5" fill="#F2849E" stroke={INK} strokeWidth="1.5" />
          {/* Festive red bowtie */}
          <path d="M54 66 L44 61 V71 Z M54 66 L64 61 V71 Z" fill="#C84B31" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="54" cy="66" r="3" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
        </svg>
      );

    case 'gingerbread-house':
      return (
        <svg viewBox="0 0 108 100" className={className} fill="none">
          <ellipse cx="54" cy="91" rx="44" ry="6.5" fill={INK} opacity="0.18" />
          {/* Chimney */}
          <rect x="70" y="18" width="14" height="24" rx="2" fill="#A65E2E" stroke={INK} strokeWidth="2.3" />
          <path d="M68 18 Q77 12 86 18" stroke="#FFFDF8" strokeWidth="5" strokeLinecap="round" />
          {/* Cookie walls */}
          <path d="M20 48 L54 20 L88 48 V88 H20 Z" fill="#BF763A" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Snow-frosted sloped roof */}
          <path
            d="M10 50 L54 14 L98 50 C92 56 85 52 79 56 C73 59 68 51 62 54 L54 31 L46 54 C40 51 35 59 29 56 C23 52 16 56 10 50 Z"
            fill="#FFFBF2"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Gumdrop candies along roof */}
          <circle cx="34" cy="36" r="4" fill="#D9534F" stroke={INK} strokeWidth="1.6" />
          <circle cx="54" cy="22" r="4.2" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
          <circle cx="74" cy="36" r="4" fill="#5D9C59" stroke={INK} strokeWidth="1.6" />
          {/* Arched icing door */}
          <path d="M44 88 V67 C44 59 64 59 64 67 V88 Z" fill="#8C4920" stroke="#FFFBF2" strokeWidth="3.2" />
          <path d="M44 88 V67 C44 59 64 59 64 67 V88" stroke={INK} strokeWidth="2.2" />
          <circle cx="59" cy="76" r="2.2" fill="#FFD166" />
          {/* Warm glowing icing windows */}
          <rect x="26" y="61" width="13" height="14" rx="3" fill="#FFE680" stroke="#FFFBF2" strokeWidth="2.6" />
          <rect x="26" y="61" width="13" height="14" rx="3" stroke={INK} strokeWidth="1.8" />
          <rect x="69" y="61" width="13" height="14" rx="3" fill="#FFE680" stroke="#FFFBF2" strokeWidth="2.6" />
          <rect x="69" y="61" width="13" height="14" rx="3" stroke={INK} strokeWidth="1.8" />
          {/* Attic candy heart */}
          <circle cx="54" cy="44" r="6" fill="#FFE680" stroke={INK} strokeWidth="2" />
        </svg>
      );

    case 'cookies-milk':
      return (
        <svg viewBox="0 0 104 86" className={className} fill="none">
          <ellipse cx="52" cy="77" rx="44" ry="6" fill={INK} opacity="0.16" />
          {/* Glass of fresh milk */}
          <path d="M64 24 H89 L85 72 H68 Z" fill="#EBF5FC" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M66 35 H87 L84 70 H69 Z" fill="#FFFDF8" />
          <ellipse cx="76.5" cy="35" rx="10.5" ry="3.2" fill="#FFFDF8" stroke={INK} strokeWidth="1.7" />
          {/* Red-striped straw */}
          <path d="M80 35 L88 10" stroke="#C84B31" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M80 35 L88 10" stroke="#FFFDF8" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
          {/* Ceramic saucer plate */}
          <ellipse cx="40" cy="70" rx="32" ry="10" fill="#FFF8EC" stroke={INK} strokeWidth="2.5" />
          {/* Warm chocolate-chip cookies */}
          <circle cx="30" cy="61" r="13" fill="#D99852" stroke={INK} strokeWidth="2.3" />
          <circle cx="26" cy="58" r="2.2" fill="#52301C" />
          <circle cx="34" cy="57" r="2" fill="#52301C" />
          <circle cx="31" cy="65" r="2.2" fill="#52301C" />
          <circle cx="51" cy="63" r="12.5" fill="#CC8844" stroke={INK} strokeWidth="2.3" />
          <circle cx="48" cy="60" r="2.2" fill="#52301C" />
          <circle cx="55" cy="64" r="2.2" fill="#52301C" />
          <circle cx="49" cy="68" r="1.9" fill="#52301C" />
          {/* Star sugar cookie on top */}
          <path
            d="M40 37 L43.5 45 L52 46 L45.5 51.5 L47.2 60 L40 55.8 L32.8 60 L34.5 51.5 L28 46 L36.5 45 Z"
            fill="#FFE28A"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'christmas-cake':
      return (
        <svg viewBox="0 0 110 88" className={className} fill="none">
          {/* Serving platter */}
          <ellipse cx="55" cy="75" rx="48" ry="10" fill="#FFF8EC" stroke={INK} strokeWidth="2.5" />
          {/* Chocolate Yule Log (Bûche de Noël) */}
          <path d="M22 40 H86 C94 40 96 68 86 71 H22 C14 68 14 40 22 40 Z" fill="#6E3D22" stroke={INK} strokeWidth="2.6" />
          {/* Cream swirl log end */}
          <ellipse cx="22" cy="55.5" rx="9" ry="15.5" fill="#F2D7B6" stroke={INK} strokeWidth="2.4" />
          <path d="M22 47 C26 47 26 63 21 63 C17 63 18 52 22 52" stroke="#6E3D22" strokeWidth="2.2" strokeLinecap="round" />
          {/* Bark texture lines */}
          <path d="M36 53 H78 M42 62 H74" stroke="#4D2713" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          {/* Dripping snowy vanilla cream icing on top */}
          <path
            d="M22 40 H86 C86 48 79 45 75 50 C70 54 64 46 58 51 C52 54 46 46 40 50 C34 53 28 45 22 47 Z"
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Fresh strawberries & holly leaves */}
          <path d="M40 38 C36 27 46 25 48 38 Z" fill="#D9453B" stroke={INK} strokeWidth="2" />
          <path d="M64 38 C60 27 70 25 72 38 Z" fill="#D9453B" stroke={INK} strokeWidth="2" />
          <ellipse cx="55" cy="36" rx="8" ry="4" transform="rotate(-15 55 36)" fill="#3B6E36" stroke={INK} strokeWidth="1.8" />
          <circle cx="55" cy="34" r="3.4" fill="#E35349" stroke={INK} strokeWidth="1.6" />
        </svg>
      );

    case 'nutcracker':
      return (
        <svg viewBox="0 0 80 116" className={className} fill="none">
          <ellipse cx="40" cy="109" rx="24" ry="5" fill={INK} opacity="0.18" />
          {/* Wooden base */}
          <rect x="19" y="101" width="42" height="9" rx="3" fill="#8C532C" stroke={INK} strokeWidth="2.3" />
          {/* Boots & blue trousers */}
          <rect x="26" y="75" width="12" height="26" rx="3" fill="#2A4D73" stroke={INK} strokeWidth="2.2" />
          <rect x="42" y="75" width="12" height="26" rx="3" fill="#2A4D73" stroke={INK} strokeWidth="2.2" />
          <rect x="25" y="88" width="13" height="13" rx="2" fill="#2F2623" stroke={INK} strokeWidth="2.1" />
          <rect x="42" y="88" width="13" height="13" rx="2" fill="#2F2623" stroke={INK} strokeWidth="2.1" />
          {/* Crimson royal tunic coat */}
          <rect x="22" y="47" width="36" height="31" rx="5" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
          <rect x="22" y="67" width="36" height="6" fill="#2F2623" />
          <rect x="36" y="66" width="8" height="8" rx="1.5" fill="#FFD166" stroke={INK} strokeWidth="1.5" />
          <path d="M29 54 H51 M29 60 H51" stroke="#FFD166" strokeWidth="2.6" strokeLinecap="round" />
          {/* Arms & shoulder epaulets */}
          <rect x="13" y="49" width="9" height="25" rx="4" fill="#B53D26" stroke={INK} strokeWidth="2.2" />
          <rect x="58" y="49" width="9" height="25" rx="4" fill="#B53D26" stroke={INK} strokeWidth="2.2" />
          <circle cx="20" cy="49" r="5" fill="#FFD166" stroke={INK} strokeWidth="1.8" />
          <circle cx="60" cy="49" r="5" fill="#FFD166" stroke={INK} strokeWidth="1.8" />
          {/* Face & fluffy white mustache/beard */}
          <rect x="27" y="27" width="26" height="21" rx="6" fill="#FAD5B6" stroke={INK} strokeWidth="2.4" />
          <path d="M30 44 L40 56 L50 44 Z" fill="#FFFDF7" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M26 42 Q33 38 40 42 Q47 38 54 42" stroke="#FFFDF7" strokeWidth="4" strokeLinecap="round" />
          <circle cx="34" cy="35" r="2.2" fill={INK} />
          <circle cx="46" cy="35" r="2.2" fill={INK} />
          <circle cx="30" cy="39" r="2.4" fill="#F28C8C" opacity="0.8" />
          <circle cx="50" cy="39" r="2.4" fill="#F28C8C" opacity="0.8" />
          {/* Tall royal black shako hat */}
          <rect x="24" y="8" width="32" height="20" rx="4" fill="#2F2623" stroke={INK} strokeWidth="2.5" />
          <path d="M24 23 H56" stroke="#FFD166" strokeWidth="4" />
          <circle cx="40" cy="15" r="3.5" fill="#FFD166" />
        </svg>
      );

    case 'mini-train':
      return (
        <svg viewBox="0 0 132 76" className={className} fill="none">
          <ellipse cx="66" cy="69" rx="58" ry="5.5" fill={INK} opacity="0.18" />
          {/* Smoke puffs */}
          <circle cx="30" cy="14" r="6" fill="#FFFDF7" stroke={INK} strokeWidth="1.8" opacity="0.85" />
          <circle cx="41" cy="9" r="4.5" fill="#FFFDF7" stroke={INK} strokeWidth="1.6" opacity="0.7" />
          {/* Coupling bar */}
          <line x1="74" y1="53" x2="86" y2="53" stroke={INK} strokeWidth="3.5" />
          {/* Gift wagon car (right) */}
          <rect x="84" y="37" width="38" height="21" rx="4" fill="#3B6E36" stroke={INK} strokeWidth="2.5" />
          {/* Mini gifts stacked inside wagon */}
          <rect x="89" y="23" width="14" height="14" rx="2" fill="#FFD166" stroke={INK} strokeWidth="2" />
          <rect x="104" y="25" width="13" height="12" rx="2" fill="#D9534F" stroke={INK} strokeWidth="2" />
          <line x1="96" y1="23" x2="96" y2="37" stroke="#C84B31" strokeWidth="2.5" />
          <line x1="110.5" y1="25" x2="110.5" y2="37" stroke="#FFD166" strokeWidth="2.5" />
          {/* Steam locomotive engine (left) */}
          <rect x="24" y="20" width="11" height="16" rx="2" fill="#3E3532" stroke={INK} strokeWidth="2.3" />
          <rect x="46" y="21" width="28" height="37" rx="4" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
          <rect x="52" y="27" width="15" height="12" rx="2" fill="#FFE680" stroke={INK} strokeWidth="2" />
          <rect x="18" y="34" width="34" height="24" rx="5" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
          <path d="M18 46 H46" stroke="#FFD166" strokeWidth="4" />
          <path d="M18 57 L9 62 H20 Z" fill="#FFD166" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          {/* Wheels */}
          {[28, 45, 63, 94, 113].map((wx) => (
            <g key={wx}>
              <circle cx={wx} cy="60" r="8.5" fill="#FFD166" stroke={INK} strokeWidth="2.4" />
              <circle cx={wx} cy="60" r="3" fill="#C84B31" />
            </g>
          ))}
        </svg>
      );

    case 'rocking-horse':
      return (
        <svg viewBox="0 0 112 96" className={className} fill="none">
          <ellipse cx="56" cy="89" rx="44" ry="5" fill={INK} opacity="0.15" />
          {/* Curved wooden rockers */}
          <path d="M12 75 Q56 96 100 75" stroke="#8C532C" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M12 75 Q56 96 100 75" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Legs */}
          <path d="M35 58 L28 80 M44 60 L41 82 M70 60 L72 82 M78 58 L84 80" stroke="#C98A54" strokeWidth="7" strokeLinecap="round" />
          <path d="M35 58 L28 80 M78 58 L84 80" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          {/* Fluffy tail */}
          <path d="M84 48 C96 48 98 63 90 67 C85 62 85 55 82 52 Z" fill="#FFF4DE" stroke={INK} strokeWidth="2.3" />
          {/* Horse body & neck */}
          <path
            d="M32 42 C32 25 26 16 18 22 L12 31 C11 36 18 39 24 36 L29 49 C29 61 44 65 62 64 C77 63 86 58 86 48 C86 40 72 39 54 41 Z"
            fill="#DFA269"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Red saddle blanket */}
          <path d="M44 41 H71 V56 Q57 62 44 56 Z" fill="#C84B31" stroke={INK} strokeWidth="2.3" />
          <path d="M46 53 H69" stroke="#FFD166" strokeWidth="3" strokeDasharray="4 4" />
          {/* Mane & cute eye */}
          <path d="M29 20 C35 23 36 33 34 40" stroke="#FFF4DE" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="23" cy="26" r="2.2" fill={INK} />
          <circle cx="20" cy="31" r="2" fill="#F28C8C" opacity="0.8" />
        </svg>
      );

    case 'vinyl-player':
      return (
        <svg viewBox="0 0 106 88" className={className} fill="none">
          <ellipse cx="53" cy="80" rx="44" ry="5.5" fill={INK} opacity="0.16" />
          {/* Floating cozy music notes */}
          <text x="16" y="20" fill="#C84B31" fontSize="15" fontWeight="700">♪</text>
          <text x="80" y="16" fill="#2D5A27" fontSize="14" fontWeight="700">♫</text>
          {/* Open suitcase lid */}
          <rect x="16" y="18" width="74" height="30" rx="6" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
          <rect x="22" y="23" width="62" height="20" rx="3" fill="#FFF4DE" stroke={INK} strokeWidth="1.9" />
          {/* Turntable deck base */}
          <rect x="12" y="42" width="82" height="36" rx="7" fill="#DC583D" stroke={INK} strokeWidth="2.6" />
          <rect x="18" y="47" width="70" height="25" rx="4" fill="#FFF6E5" stroke={INK} strokeWidth="2" />
          {/* Spinning vinyl disc */}
          <ellipse cx="47" cy="59.5" rx="22" ry="10.5" fill="#2D2522" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="47" cy="59.5" rx="14" ry="6.2" fill="none" stroke="#5A4B44" strokeWidth="1.2" />
          <ellipse cx="47" cy="59.5" rx="6.5" ry="3.2" fill="#FFD166" />
          {/* Tonearm & knobs */}
          <path d="M77 52 L61 60" stroke="#7A5C48" strokeWidth="3" strokeLinecap="round" />
          <circle cx="77" cy="52" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.8" />
          <circle cx="79" cy="65" r="3" fill="#3B6E36" stroke={INK} strokeWidth="1.6" />
        </svg>
      );

    case 'book-stack':
      return (
        <svg viewBox="0 0 98 84" className={className} fill="none">
          <ellipse cx="49" cy="76" rx="40" ry="5.5" fill={INK} opacity="0.16" />
          {/* Bottom pine green hardcover */}
          <rect x="12" y="55" width="74" height="18" rx="4" fill="#2D5A27" stroke={INK} strokeWidth="2.5" />
          <rect x="17" y="59" width="64" height="10" rx="2" fill="#FFF8EC" stroke={INK} strokeWidth="1.6" />
          {/* Middle crimson storybook */}
          <rect x="17" y="38" width="66" height="17" rx="4" fill="#C84B31" stroke={INK} strokeWidth="2.5" />
          <path d="M27 46.5 H73" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
          {/* Top cream vintage book */}
          <rect x="22" y="22" width="56" height="16" rx="4" fill="#F2B84B" stroke={INK} strokeWidth="2.5" />
          <rect x="27" y="26" width="46" height="8" rx="2" fill="#FFFDF7" stroke={INK} strokeWidth="1.5" />
          {/* Twine & holly sprig on top */}
          <path d="M49 22 V73" stroke="#8C592B" strokeWidth="3" />
          <ellipse cx="42" cy="18" rx="8" ry="4" transform="rotate(-20 42 18)" fill="#4D8245" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="56" cy="18" rx="8" ry="4" transform="rotate(20 56 18)" fill="#3B6E36" stroke={INK} strokeWidth="1.8" />
          <circle cx="49" cy="20" r="3.8" fill="#D9534F" stroke={INK} strokeWidth="1.7" />
        </svg>
      );

    case 'poinsettia-pot':
      return (
        <svg viewBox="0 0 96 102" className={className} fill="none">
          <ellipse cx="48" cy="94" rx="28" ry="5.5" fill={INK} opacity="0.18" />
          {/* Terracotta pot */}
          <path d="M27 60 H69 L63 92 H33 Z" fill="#C96A43" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="23" y="53" width="50" height="10" rx="4" fill="#D97B54" stroke={INK} strokeWidth="2.5" />
          {/* Green foliage leaves */}
          <ellipse cx="26" cy="48" rx="14" ry="7" transform="rotate(-24 26 48)" fill="#2D5A27" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="70" cy="48" rx="14" ry="7" transform="rotate(24 70 48)" fill="#2D5A27" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="48" cy="24" rx="8" ry="13" fill="#3B6E36" stroke={INK} strokeWidth="2.2" />
          {/* Bright crimson poinsettia petals */}
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="48"
              cy="25"
              rx="8.5"
              ry="16"
              transform={`rotate(${deg} 48 40)`}
              fill={deg % 120 === 0 ? '#D9453B' : '#C83B32'}
              stroke={INK}
              strokeWidth="2.2"
            />
          ))}
          {/* Golden center berries */}
          <circle cx="48" cy="40" r="6" fill="#FFD166" stroke={INK} strokeWidth="2" />
          <circle cx="46" cy="39" r="1.8" fill="#B57B20" />
          <circle cx="51" cy="41" r="1.8" fill="#B57B20" />
        </svg>
      );

    case 'photo-frame':
      return (
        <svg viewBox="0 0 88 94" className={className} fill="none">
          <defs>
            <clipPath id={`framePhoto-${uid}`}>
              <rect x="21" y="19" width="46" height="54" rx="2" />
            </clipPath>
          </defs>
          <ellipse cx="44" cy="87" rx="34" ry="5" fill={INK} opacity="0.16" />
          {/* Wooden desk picture frame */}
          <rect x="12" y="10" width="64" height="74" rx="7" fill="#A66B3C" stroke={INK} strokeWidth="2.6" />
          <rect x="18" y="16" width="52" height="62" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth="2" />
          {photoDataUrl ? (
            <image
              href={photoDataUrl}
              x="21"
              y="19"
              width="46"
              height="54"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#framePhoto-${uid})`}
            />
          ) : (
            <g clipPath={`url(#framePhoto-${uid})`}>
              <rect x="21" y="19" width="46" height="54" fill="#FCE8DC" />
              <circle cx="35" cy="48" r="8" fill="#F8C8A4" stroke={INK} strokeWidth="1.9" />
              <circle cx="53" cy="49" r="7.5" fill="#FAD2B4" stroke={INK} strokeWidth="1.9" />
              <path d="M26 74 C26 61 44 61 44 74" fill="#4C8244" stroke={INK} strokeWidth="1.9" />
              <path d="M44 74 C44 62 62 62 62 74" fill="#D9534F" stroke={INK} strokeWidth="1.9" />
              <path
                d="M44 34 C44 30 38.5 29 38.5 33 C38.5 36.5 44 40 44 40 C44 40 49.5 36.5 49.5 33 C49.5 29 44 30 44 34 Z"
                fill="#E3536B"
                stroke={INK}
                strokeWidth="1.6"
              />
            </g>
          )}
          <rect x="21" y="19" width="46" height="54" rx="2" stroke={INK} strokeWidth="1.9" />
          {/* Tiny holly accent at corner */}
          <circle cx="71" cy="14" r="4" fill="#D9534F" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="64" cy="12" rx="5.5" ry="3" transform="rotate(-25 64 12)" fill="#3B6E36" stroke={INK} strokeWidth="1.5" />
        </svg>
      );

    case 'advent-calendar':
      return (
        <svg viewBox="0 0 96 104" className={className} fill="none">
          {/* Little wooden cabin Advent calendar */}
          <path d="M14 40 L48 12 L82 40 V96 H14 Z" fill="#C84B31" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M8 42 L48 9 L88 42" stroke="#FFFDF8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 42 L48 9 L88 42" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="48" cy="27" r="6" fill="#FFD166" stroke={INK} strokeWidth="2" />
          {/* Numbered gift drawers grid */}
          {[
            { x: 22, y: 42, n: '21', c: '#FFF6E5' },
            { x: 41, y: 42, n: '22', c: '#3B6E36' },
            { x: 60, y: 42, n: '23', c: '#FFF6E5' },
            { x: 22, y: 60, n: '24', c: '#FFD166' },
            { x: 41, y: 60, n: '25', c: '#D9534F' },
            { x: 60, y: 60, n: '🎄', c: '#3B6E36' },
            { x: 22, y: 78, n: '★', c: '#3B6E36' },
            { x: 41, y: 78, n: '♥', c: '#FFF6E5' },
            { x: 60, y: 78, n: '✨', c: '#FFD166' },
          ].map((d) => (
            <g key={`${d.x}-${d.y}`}>
              <rect x={d.x} y={d.y} width="15" height="14" rx="2.5" fill={d.c} stroke={INK} strokeWidth="1.9" />
              <text
                x={d.x + 7.5}
                y={d.y + 10.5}
                textAnchor="middle"
                fill={d.c === '#3B6E36' || d.c === '#D9534F' ? '#FFFDF7' : INK}
                fontSize="8.5"
                fontWeight="700"
                fontFamily="Fredoka, sans-serif"
              >
                {d.n}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'diy-cookie':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none">
          {photoDataUrl ? (
            <>
              {/* Little golden hanging ribbon at top of custom baked cookie */}
              <path d="M50 3 C45 3 45 10 50 13 C55 10 55 3 50 3 Z" stroke="#C84B31" strokeWidth="2.4" />
              <image
                href={photoDataUrl}
                x="6"
                y="11"
                width="88"
                height="86"
                preserveAspectRatio="xMidYMid meet"
              />
            </>
          ) : (
            /* Default cute frosted gingerbread cookie preview in drawer */
            <g>
              <path d="M50 5 C45 5 45 12 50 15 C55 12 55 5 50 5 Z" stroke="#C84B31" strokeWidth="2.4" />
              <path
                d="M50 16 C61 16 67 24 67 33 C67 38 64 42 62 44 L80 47 C86 48 86 56 80 59 L64 61 L70 84 C72 91 64 95 58 90 L50 76 L42 90 C36 95 28 91 30 84 L36 61 L20 59 C14 56 14 48 20 47 L38 44 C36 42 33 38 33 33 C33 24 39 16 50 16 Z"
                fill="#C4793B"
                stroke={INK}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path d="M41 36 Q50 43 59 36" stroke="#FFFDF7" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="43" cy="30" r="2.8" fill="#FFFDF7" />
              <circle cx="57" cy="30" r="2.8" fill="#FFFDF7" />
              <circle cx="50" cy="54" r="4" fill="#FFB5C2" stroke={INK} strokeWidth="1.6" />
              <circle cx="50" cy="65" r="4" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
              {/* Tiny paintbrush badge */}
              <circle cx="78" cy="24" r="11" fill="#FFD166" stroke={INK} strokeWidth="2" />
              <text x="78" y="28" textAnchor="middle" fontSize="11">🎨</text>
            </g>
          )}
        </svg>
      );

    case 'gift-bag':
    default:
      return (
        <svg viewBox="0 0 92 98" className={className} fill="none">
          <ellipse cx="46" cy="90" rx="34" ry="5.5" fill={INK} opacity="0.16" />
          {/* Overflowing festive tissue paper & candy cane peeking out */}
          <path d="M23 33 L32 14 L46 27 L58 13 L69 33 Z" fill="#FFF8EC" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M56 30 V16 C56 10 66 10 66 17" stroke="#D9453B" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M56 30 V16 C56 10 66 10 66 17" stroke="#FFFDF7" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" />
          {/* Kraft festive gift bag body */}
          <path d="M20 31 H72 L77 88 H15 Z" fill="#E3BA86" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Ribbon handles */}
          <path d="M34 36 C34 19 58 19 58 36" stroke="#C84B31" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          {/* Cute printed Christmas tree & heart badge on bag */}
          <path d="M46 44 L34 62 H40 L31 74 H61 L52 62 H58 Z" fill="#2D5A27" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="46" cy="43" r="3.6" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
          <circle cx="42" cy="58" r="2.3" fill="#D9534F" />
          <circle cx="50" cy="67" r="2.3" fill="#FFD166" />
        </svg>
      );
  }
};
