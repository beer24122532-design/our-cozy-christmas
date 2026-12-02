import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CanvasPlayMode,
  CoupleAvatarConfig,
  CursorState,
  DEFAULT_COUPLE_AVATAR,
  DEFAULT_FABRIC_THEME,
  DEFAULT_FIREPLACE_STYLE,
  DEFAULT_ROAMING_PET,
  DEFAULT_SOFA_STYLE,
  DEFAULT_TREE_STYLE,
  DEFAULT_WALL_THEME,
  DEFAULT_WINDOW_VIEW,
  FABRIC_THEME_MAP,
  FabricThemeId,
  FireplaceStyleId,
  FloatingReaction,
  GreetingCard,
  InteractiveBubble,
  ItemType,
  LightsConfig,
  PlacedItem,
  RoamingPetConfig,
  SnowballThrow,
  SofaStyleId,
  SparkleBurst,
  SparklerStroke,
  TREE_STYLE_MAP,
  TreeStyleId,
  WALL_THEME_MAP,
  WallThemeId,
  WindowViewId,
} from '../types';
import { CATALOG_MAP } from '../data/catalog';
import {
  DecorationSVG,
  FloatingHeartSVG,
  SparkleStarSVG,
  WaxEnvelopeSVG,
} from './HandDrawnSVGs';
import { ChibiCoupleSVG } from './ChibiCoupleSVG';
import { RoamingPet } from './RoamingPet';
import { MultiplayerCursors } from './MultiplayerCursors';

const INTERACTIVE_ACTION_LABEL: Partial<Record<ItemType, string>> = {
  'sleeping-cat': '🐾 ลูบน้องแมว',
  'cozy-corgi': '🐾 เล่นกับคอร์กี้',
  'vinyl-player': '🎵 สลับเพลง',
  'hot-cocoa': '☕ จิบโกโก้',
  'cookies-milk': '🍪 ชิมคุกกี้',
  'snow-globe': '❄️ เขย่าหิมะ',
};

const COUPLE_POS_MAP = {
  fireplace: { x: 25.5, y: 80.5 },
  'rug-center': { x: 50, y: 84.5 },
  'tree-right': { x: 70, y: 81.5 },
} as const;

const INK = '#2C1E16';

/** Precomputed hand-placed warm fairy lights draped across the 5 tree bough tiers */
const WARM_TREE_BULBS: Array<{ cx: number; cy: number; delay: string }> = [
  { cx: 400, cy: 245, delay: '0s' },
  { cx: 432, cy: 258, delay: '0.4s' },
  { cx: 465, cy: 246, delay: '0.8s' },

  { cx: 356, cy: 335, delay: '0.2s' },
  { cx: 392, cy: 354, delay: '0.6s' },
  { cx: 434, cy: 360, delay: '1.0s' },
  { cx: 474, cy: 350, delay: '1.4s' },
  { cx: 506, cy: 332, delay: '0.3s' },

  { cx: 318, cy: 436, delay: '0.5s' },
  { cx: 360, cy: 458, delay: '0.9s' },
  { cx: 406, cy: 470, delay: '0.1s' },
  { cx: 454, cy: 468, delay: '0.7s' },
  { cx: 500, cy: 456, delay: '1.2s' },
  { cx: 542, cy: 434, delay: '0.4s' },

  { cx: 280, cy: 545, delay: '0.8s' },
  { cx: 325, cy: 568, delay: '0.2s' },
  { cx: 374, cy: 582, delay: '1.1s' },
  { cx: 428, cy: 586, delay: '0.5s' },
  { cx: 482, cy: 580, delay: '1.3s' },
  { cx: 534, cy: 566, delay: '0.3s' },
  { cx: 580, cy: 544, delay: '0.9s' },

  { cx: 246, cy: 656, delay: '0.1s' },
  { cx: 298, cy: 676, delay: '0.6s' },
  { cx: 358, cy: 690, delay: '1.0s' },
  { cx: 425, cy: 695, delay: '0.4s' },
  { cx: 492, cy: 688, delay: '1.2s' },
  { cx: 552, cy: 674, delay: '0.7s' },
  { cx: 610, cy: 652, delay: '0.2s' },
];

/** Precomputed vintage multicolor C9 tree string bulbs */
const MULTICOLOR_BULBS: Array<{ cx: number; cy: number; color: string; delay: string }> = [
  { cx: 416, cy: 224, color: '#E8534A', delay: '0.1s' },
  { cx: 450, cy: 235, color: '#FFD166', delay: '0.5s' },
  { cx: 372, cy: 318, color: '#58B368', delay: '0.9s' },
  { cx: 412, cy: 332, color: '#5FA8D3', delay: '0.3s' },
  { cx: 454, cy: 334, color: '#F2849E', delay: '0.7s' },
  { cx: 492, cy: 318, color: '#FFD166', delay: '1.1s' },
  { cx: 334, cy: 420, color: '#E8534A', delay: '0.2s' },
  { cx: 382, cy: 440, color: '#FFD166', delay: '0.6s' },
  { cx: 432, cy: 446, color: '#58B368', delay: '1.0s' },
  { cx: 482, cy: 438, color: '#5FA8D3', delay: '0.4s' },
  { cx: 528, cy: 418, color: '#F2849E', delay: '0.8s' },
  { cx: 296, cy: 526, color: '#5FA8D3', delay: '0.5s' },
  { cx: 348, cy: 548, color: '#E8534A', delay: '0.9s' },
  { cx: 404, cy: 560, color: '#FFD166', delay: '0.1s' },
  { cx: 460, cy: 558, color: '#F2849E', delay: '0.7s' },
  { cx: 516, cy: 545, color: '#58B368', delay: '1.2s' },
  { cx: 566, cy: 522, color: '#E8534A', delay: '0.3s' },
  { cx: 264, cy: 638, color: '#FFD166', delay: '0.8s' },
  { cx: 324, cy: 660, color: '#F2849E', delay: '0.2s' },
  { cx: 388, cy: 672, color: '#5FA8D3', delay: '0.6s' },
  { cx: 454, cy: 672, color: '#E8534A', delay: '1.0s' },
  { cx: 522, cy: 660, color: '#FFD166', delay: '0.4s' },
  { cx: 586, cy: 636, color: '#58B368', delay: '0.9s' },
];

/** Precomputed window snowflakes */
const SNOWFLAKES = [
  { x: 642, r: 3.1, dur: '6.2s', delay: '0s' },
  { x: 662, r: 2.2, dur: '7.8s', delay: '-2.1s' },
  { x: 684, r: 3.5, dur: '5.6s', delay: '-1.3s' },
  { x: 704, r: 2.0, dur: '8.4s', delay: '-4.2s' },
  { x: 726, r: 3.2, dur: '6.8s', delay: '-0.8s' },
  { x: 748, r: 2.5, dur: '7.1s', delay: '-3.5s' },
  { x: 768, r: 3.4, dur: '5.9s', delay: '-2.6s' },
  { x: 788, r: 2.1, dur: '8.2s', delay: '-5.1s' },
  { x: 808, r: 3.0, dur: '6.5s', delay: '-1.7s' },
  { x: 652, r: 2.6, dur: '9.0s', delay: '-4.8s' },
  { x: 715, r: 2.8, dur: '6.0s', delay: '-3.0s' },
  { x: 758, r: 2.2, dur: '7.5s', delay: '-0.4s' },
  { x: 796, r: 2.7, dur: '6.7s', delay: '-3.9s' },
  { x: 674, r: 1.9, dur: '8.8s', delay: '-6.0s' },
];

interface RoomCanvasProps {
  stageRef: React.RefObject<HTMLDivElement>;
  items: PlacedItem[];
  lights: LightsConfig;
  wallTheme?: WallThemeId;
  treeStyle?: TreeStyleId;
  windowView?: WindowViewId;
  fabricTheme?: FabricThemeId;
  fireplaceStyle?: FireplaceStyleId;
  sofaStyle?: SofaStyleId;
  coupleAvatar?: CoupleAvatarConfig;
  roamingPet?: RoamingPetConfig;
  cards: GreetingCard[];
  myPlayerId: string;
  selectedItemId: string | null;
  partnerCursors: CursorState[];
  sparkles: SparkleBurst[];
  reactions: FloatingReaction[];
  bubbles?: InteractiveBubble[];
  sparklerStrokes?: SparklerStroke[];
  snowballs?: SnowballThrow[];
  playMode?: CanvasPlayMode;
  sparklerColor?: string;
  fireBoosted?: boolean;
  shakeTick?: number;
  isDraggingFromDrawer: boolean;
  onSelectItem: (id: string | null) => void;
  onMoveItem: (id: string, x: number, y: number, finished: boolean) => void;
  onActiveDragChange?: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<PlacedItem>) => void;
  onDeleteItem: (id: string) => void;
  onBringToFront: (id: string) => void;
  onRequestPolaroidPhoto: (itemId: string) => void;
  onInteractItem?: (item: PlacedItem) => void;
  onStokeFire?: () => void;
  onTapCouple?: () => void;
  onTapRoamingPet?: (x: number, y: number, petType: 'cat' | 'corgi', petName: string) => void;
  onCommitSparklerStroke?: (points: Array<{ x: number; y: number }>, color: string) => void;
  onThrowSnowball?: (toX: number, toY: number) => void;
  onOpenCard: (card: GreetingCard) => void;
  onPointerMoveNormalized: (
    x: number,
    y: number,
    isDragging?: boolean,
    draggingType?: ItemType | null
  ) => void;
  captureMode?: boolean;
}

export const RoomCanvas: React.FC<RoomCanvasProps> = ({
  stageRef,
  items,
  lights,
  wallTheme = DEFAULT_WALL_THEME,
  treeStyle = DEFAULT_TREE_STYLE,
  windowView = DEFAULT_WINDOW_VIEW,
  fabricTheme = DEFAULT_FABRIC_THEME,
  fireplaceStyle = DEFAULT_FIREPLACE_STYLE,
  sofaStyle = DEFAULT_SOFA_STYLE,
  coupleAvatar = DEFAULT_COUPLE_AVATAR,
  roamingPet = DEFAULT_ROAMING_PET,
  cards,
  myPlayerId,
  selectedItemId,
  partnerCursors,
  sparkles,
  reactions,
  bubbles = [],
  sparklerStrokes = [],
  snowballs = [],
  playMode = 'decorate',
  sparklerColor = '#FFD166',
  fireBoosted = false,
  shakeTick = 0,
  isDraggingFromDrawer,
  onSelectItem,
  onMoveItem,
  onActiveDragChange,
  onUpdateItem,
  onDeleteItem,
  onBringToFront,
  onRequestPolaroidPhoto,
  onInteractItem,
  onStokeFire,
  onTapCouple,
  onTapRoamingPet,
  onCommitSparklerStroke,
  onThrowSnowball,
  onOpenCard,
  onPointerMoveNormalized,
  captureMode = false,
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const [stageDims, setStageDims] = useState<{ width: number; height: number }>({
    width: 390,
    height: 435,
  });

  // Track active dragging of an already-placed item
  const dragStateRef = useRef<{
    itemId: string;
    itemType: ItemType;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [liveSparklerPts, setLiveSparklerPts] = useState<Array<{ x: number; y: number }>>([]);
  const sparklerDrawingRef = useRef<{ active: boolean; pointerId: number }>({
    active: false,
    pointerId: -1,
  });

  // Measure available center-stage height & width cleanly to keep canonical 860:960 aspect ratio
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ratio = 860 / 960;
      let width = rect.width;
      let height = width / ratio;
      if (height > rect.height) {
        height = rect.height;
        width = height * ratio;
      }
      setStageDims({ width: Math.floor(width), height: Math.floor(height) });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const twinkleClass =
    lights.twinkleMode === 'steady'
      ? ''
      : lights.twinkleMode === 'sparkle'
        ? 'animate-twinkle-sparkle'
        : 'animate-twinkle-slow';

  const toNormalized = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 50, y: 50 };
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(3, Math.min(97, x)),
      y: Math.max(4, Math.min(96, y)),
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pos = toNormalized(e.clientX, e.clientY);

    if (playMode === 'sparkler' && sparklerDrawingRef.current.active && sparklerDrawingRef.current.pointerId === e.pointerId) {
      setLiveSparklerPts((prev) => {
        const last = prev[prev.length - 1];
        if (last && Math.hypot(pos.x - last.x, pos.y - last.y) < 1.1) return prev;
        return [...prev.slice(-65), pos];
      });
      onPointerMoveNormalized(pos.x, pos.y, false, null);
      return;
    }

    const active = dragStateRef.current;

    if (active && active.pointerId === e.pointerId) {
      const dist = Math.hypot(e.clientX - active.startClientX, e.clientY - active.startClientY);
      if (!active.moved && dist > 5) {
        active.moved = true;
        setDraggingId(active.itemId);
        onActiveDragChange?.(active.itemId);
      }
      if (active.moved) {
        const rect = stageRef.current?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          const dxPct = ((e.clientX - active.startClientX) / rect.width) * 100;
          const dyPct = ((e.clientY - active.startClientY) / rect.height) * 100;
          const nx = Math.max(4, Math.min(96, active.originX + dxPct));
          const ny = Math.max(5, Math.min(95, active.originY + dyPct));
          onMoveItem(active.itemId, nx, ny, false);
          onPointerMoveNormalized(nx, ny, true, active.itemType);
          return;
        }
      }
    }

    onPointerMoveNormalized(pos.x, pos.y, false, null);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (sparklerDrawingRef.current.active && sparklerDrawingRef.current.pointerId === e.pointerId) {
      sparklerDrawingRef.current = { active: false, pointerId: -1 };
      if (liveSparklerPts.length >= 2) {
        onCommitSparklerStroke?.(liveSparklerPts, sparklerColor);
      }
      setLiveSparklerPts([]);
      return;
    }

    const active = dragStateRef.current;
    if (!active || active.pointerId !== e.pointerId) return;

    if (active.moved) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        const dxPct = ((e.clientX - active.startClientX) / rect.width) * 100;
        const dyPct = ((e.clientY - active.startClientY) / rect.height) * 100;
        const nx = Math.max(4, Math.min(96, active.originX + dxPct));
        const ny = Math.max(5, Math.min(95, active.originY + dyPct));
        onMoveItem(active.itemId, nx, ny, true);
      }
    } else {
      // Clean tap selects/toggles selection AND triggers playful interaction if item is interactive!
      const tappedItem = items.find((i) => i.id === active.itemId);
      if (tappedItem && INTERACTIVE_ACTION_LABEL[tappedItem.type]) {
        onInteractItem?.(tappedItem);
      }
      onSelectItem(selectedItemId === active.itemId ? null : active.itemId);
    }

    dragStateRef.current = null;
    setDraggingId(null);
    onActiveDragChange?.(null);
  };

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) || null,
    [items, selectedItemId]
  );

  const wallPalette = WALL_THEME_MAP[wallTheme] || WALL_THEME_MAP[DEFAULT_WALL_THEME];
  const treePalette = TREE_STYLE_MAP[treeStyle] || TREE_STYLE_MAP[DEFAULT_TREE_STYLE];
  const fabricPalette = FABRIC_THEME_MAP[fabricTheme] || FABRIC_THEME_MAP[DEFAULT_FABRIC_THEME];
  const couplePos = COUPLE_POS_MAP[coupleAvatar.position] || COUPLE_POS_MAP.fireplace;

  // Outer backdrop wall/wainscot/floor horizons mirror the room's exact 62.5% & 74.1% seams seamlessly!
  const ambientWallTint =
    lights.ambiance === 'dim'
      ? wallPalette.outerWallDim
      : lights.ambiance === 'snowy'
        ? wallPalette.outerWallSnowy
        : wallPalette.outerWall;

  const ambientWainscotTint = wallPalette.outerWainscot;

  const ambientFloorTint =
    lights.ambiance === 'dim'
      ? '#7B4D28'
      : lights.ambiance === 'snowy'
        ? '#9B6C45'
        : '#C2844C';

  return (
    <div
      ref={outerRef}
      className="relative flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden select-none transition-colors duration-300"
      style={{
        background: `linear-gradient(to bottom, ${ambientWallTint} 0%, ${ambientWallTint} 61.9%, ${wallPalette.chairRailFill} 61.9%, ${wallPalette.chairRailFill} 63.2%, ${ambientWainscotTint} 63.2%, ${ambientWainscotTint} 72.7%, ${wallPalette.baseboardFill} 72.7%, ${wallPalette.baseboardFill} 74.4%, ${ambientFloorTint} 74.4%, #945B2D 100%)`,
      }}
    >
      {/* Subtle decorative outer wall framing on wide desktop screens */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(44,30,22,0.06) 0px, rgba(44,30,22,0.06) 2px, transparent 2px, transparent 48px)',
        }}
      />

      {/* Aspect-locked Canonical Living Room Stage (normalized 0..100% coordinates!) */}
      <motion.div
        ref={stageRef}
        data-room-stage="true"
        key={shakeTick > 0 ? `stage` : 'stage'}
        animate={shakeTick > 0 ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.32 }}
        onPointerDown={(e) => {
          if (playMode === 'sparkler') {
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = toNormalized(e.clientX, e.clientY);
            sparklerDrawingRef.current = { active: true, pointerId: e.pointerId };
            setLiveSparklerPts([pt]);
            onSelectItem(null);
            return;
          }
          if (playMode === 'snowball') {
            const pt = toNormalized(e.clientX, e.clientY);
            onThrowSnowball?.(pt.x, pt.y);
            onSelectItem(null);
            return;
          }
          // Deselect when tapping empty room background
          if (
            (e.target as HTMLElement).closest(
              '[data-placed-item],[data-floating-bar],[data-envelope],[data-couple-avatar],[data-roaming-pet],[data-fireplace-hotspot]'
            )
          ) {
            return;
          }
          onSelectItem(null);
        }}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        className={`relative overflow-hidden touch-none transition-shadow duration-200 ${
          playMode === 'sparkler'
            ? 'cursor-crosshair ring-4 ring-fairy-gold/90 ring-inset'
            : playMode === 'snowball'
              ? 'cursor-crosshair ring-4 ring-sky-300/90 ring-inset'
              : isDraggingFromDrawer
                ? 'ring-4 ring-fairy-gold/90 ring-inset shadow-[0_0_28px_rgba(255,209,102,0.55)]'
                : 'shadow-[0_0_40px_rgba(44,30,22,0.18)]'
        }`}
        style={{
          width: stageDims.width,
          height: stageDims.height,
        }}
      >
        {/* ============================================================
            LAYER 1: HAND-DRAWN 2D STORYBOOK LIVING ROOM ILLUSTRATION
           ============================================================ */}
        <svg
          viewBox="0 0 860 960"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Warm cozy plastered wall watercolor wash (customizable wall color!) */}
            <linearGradient id="roomWallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={wallPalette.wallTop} />
              <stop offset="48%" stopColor={wallPalette.wallMid} />
              <stop offset="100%" stopColor={wallPalette.wallBottom} />
            </linearGradient>

            {/* Hardwood oak floor gradient */}
            <linearGradient id="woodFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C88B53" />
              <stop offset="55%" stopColor="#B5753F" />
              <stop offset="100%" stopColor="#945B2D" />
            </linearGradient>

            {/* Deep winter night sky outside window */}
            <linearGradient id="nightSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#121E36" />
              <stop offset="55%" stopColor="#21385D" />
              <stop offset="100%" stopColor="#355582" />
            </linearGradient>

            {/* Warm fireplace glow radiating across hearth & rug */}
            <radialGradient id="hearthGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFBA49" stopOpacity="0.68" />
              <stop offset="48%" stopColor="#FF8C3B" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FF8C3B" stopOpacity="0" />
            </radialGradient>

            {/* Soft golden fairy bulb glow */}
            <radialGradient id="fairyBulbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7C0" stopOpacity="0.95" />
              <stop offset="42%" stopColor="#FFD166" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFAE42" stopOpacity="0" />
            </radialGradient>

            {/* Window snow clipping */}
            <clipPath id="windowGlassClip">
              <rect x="634" y="138" width="184" height="300" rx="6" />
            </clipPath>

            {/* Subtle paper watercolor noise filter */}
            <filter id="softPaper" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" result="noise" />
              <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
              <feComponentTransfer in="gray" result="faint">
                <feFuncA type="linear" slope="0.05" />
              </feComponentTransfer>
              <feBlend mode="multiply" in="SourceGraphic" in2="faint" />
            </filter>
          </defs>

          {/* 1. WALL & WAINSCOTING */}
          <rect x="0" y="0" width="860" height="712" fill="url(#roomWallGrad)" />
          {/* Subtle hand-painted wallpaper vertical stripes */}
          <g opacity="0.2" stroke={wallPalette.stripeColor} strokeWidth="2.5">
            {[240, 290, 340, 390, 440, 490, 540, 590].map((x) => (
              <line key={x} x1={x} y1="22" x2={x} y2="600" />
            ))}
          </g>

          {/* Wooden wainscot panel wall (y: 600..712) */}
          <rect x="0" y="600" width="860" height="112" fill={wallPalette.wainscotFill} stroke={INK} strokeWidth="2.4" />
          <rect x="0" y="594" width="860" height="12" fill={wallPalette.chairRailFill} stroke={INK} strokeWidth="2.4" />
          {/* Wainscot wood slats */}
          <g stroke={wallPalette.wainscotSlat} strokeWidth="2" opacity="0.6">
            {[220, 265, 310, 355, 400, 445, 490, 535, 580, 625, 670, 715, 760, 805, 845].map((x) => (
              <line key={x} x1={x} y1="606" x2={x} y2="710" />
            ))}
          </g>
          {/* Baseboard trim */}
          <rect x="0" y="698" width="860" height="16" fill={wallPalette.baseboardFill} stroke={INK} strokeWidth="2.5" />

          {/* 2. HARDWOOD OAK FLOORBOARDS (y: 712..960) */}
          <rect x="0" y="712" width="860" height="248" fill="url(#woodFloorGrad)" />
          <g stroke={INK} strokeWidth="1.9" opacity="0.48">
            <line x1="0" y1="744" x2="860" y2="744" />
            <line x1="0" y1="782" x2="860" y2="782" />
            <line x1="0" y1="824" x2="860" y2="824" />
            <line x1="0" y1="868" x2="860" y2="868" />
            <line x1="0" y1="916" x2="860" y2="916" />
            {/* Staggered vertical plank joints */}
            <line x1="170" y1="712" x2="150" y2="744" />
            <line x1="480" y1="712" x2="488" y2="744" />
            <line x1="720" y1="712" x2="742" y2="744" />
            <line x1="290" y1="744" x2="270" y2="782" />
            <line x1="615" y1="744" x2="635" y2="782" />
            <line x1="120" y1="782" x2="90" y2="824" />
            <line x1="765" y1="782" x2="795" y2="824" />
            <line x1="240" y1="868" x2="215" y2="916" />
            <line x1="650" y1="868" x2="675" y2="916" />
            <line x1="430" y1="916" x2="430" y2="960" />
          </g>

          {/* 3. COZY WOVEN ROUND BRAIDED RUG UNDER THE TREE (Matches fabricTheme!) */}
          <g>
            <ellipse cx="430" cy="844" rx="288" ry="78" fill="#5A331A" opacity="0.22" />
            <ellipse cx="430" cy="838" rx="284" ry="74" fill={fabricPalette.rugOuter} stroke={INK} strokeWidth="2.8" />
            <ellipse cx="430" cy="838" rx="258" ry="65" fill="none" stroke={fabricPalette.rugRing1} strokeWidth="14" opacity="0.88" />
            <ellipse cx="430" cy="838" rx="232" ry="56" fill="none" stroke="#FFF4DF" strokeWidth="11" />
            <ellipse cx="430" cy="838" rx="205" ry="48" fill="none" stroke={fabricPalette.rugRing2} strokeWidth="12" opacity="0.85" />
            <ellipse cx="430" cy="838" rx="178" ry="40" fill={fabricPalette.rugInner} stroke={INK} strokeWidth="1.8" strokeDasharray="10 7" />
            <ellipse cx="430" cy="838" rx="140" ry="30" fill="none" stroke="#D9A35C" strokeWidth="8" opacity="0.7" />
            <ellipse cx="430" cy="838" rx="284" ry="74" fill="none" stroke={INK} strokeWidth="2.6" />
          </g>

          {/* 4. CUSTOMIZABLE WINTER WINDOW (Snowy Night / Aurora / Village / Fireworks) */}
          <g>
            {/* Outer window shadow */}
            <rect x="626" y="132" width="206" height="324" rx="8" fill={INK} opacity="0.14" />
            {/* Night sky glass */}
            <rect x="634" y="138" width="184" height="300" rx="6" fill="url(#nightSkyGrad)" />

            <g clipPath="url(#windowGlassClip)">
              {/* WINDOW VIEW: AURORA BOREALIS NORTHERN LIGHTS */}
              {windowView === 'aurora' && (
                <g opacity="0.72" className="animate-hearth-glow">
                  <path
                    d="M624 238 Q678 166 728 216 T828 188 L828 274 Q766 296 716 258 T624 294 Z"
                    fill="#34D399"
                    opacity="0.45"
                  />
                  <path
                    d="M624 210 Q690 148 746 196 T830 162 L830 228 Q768 248 720 218 T624 252 Z"
                    fill="#38BDF8"
                    opacity="0.38"
                  />
                  <path
                    d="M640 182 Q705 142 768 176 T826 150 L826 196 Q765 215 712 190 T640 212 Z"
                    fill="#C084FC"
                    opacity="0.34"
                  />
                </g>
              )}

              {/* WINDOW VIEW: FESTIVE NEW YEAR FIREWORKS */}
              {windowView === 'fireworks' && (
                <g>
                  {/* Golden burst top-left */}
                  <g className="animate-twinkle-sparkle">
                    <circle cx="680" cy="196" r="24" fill="#FFD166" opacity="0.22" />
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <line
                        key={`fw1-${deg}`}
                        x1="680"
                        y1="196"
                        x2="680"
                        y2="170"
                        stroke="#FFD166"
                        strokeWidth="2.4"
                        strokeDasharray="4 4"
                        strokeLinecap="round"
                        transform={`rotate(${deg} 680 196)`}
                      />
                    ))}
                  </g>
                  {/* Rose pink burst top-right */}
                  <g className="animate-twinkle-sparkle" style={{ animationDelay: '0.45s' }}>
                    <circle cx="766" cy="236" r="22" fill="#FF85A1" opacity="0.24" />
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <line
                        key={`fw2-${deg}`}
                        x1="766"
                        y1="236"
                        x2="766"
                        y2="213"
                        stroke="#FF9EB5"
                        strokeWidth="2.3"
                        strokeDasharray="3 4"
                        strokeLinecap="round"
                        transform={`rotate(${deg} 766 236)`}
                      />
                    ))}
                  </g>
                  {/* Sky blue burst mid-left */}
                  <g className="animate-twinkle-slow" style={{ animationDelay: '0.8s' }}>
                    {[0, 60, 120, 180, 240, 300].map((deg) => (
                      <line
                        key={`fw3-${deg}`}
                        x1="670"
                        y1="278"
                        x2="670"
                        y2="260"
                        stroke="#7DD3FC"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        transform={`rotate(${deg} 670 278)`}
                      />
                    ))}
                  </g>
                </g>
              )}

              {/* Crescent moon & twinkling winter stars */}
              <path
                d="M778 166 C766 168 762 184 771 194 C778 201 790 199 794 191 C784 193 777 185 777 175 C777 171 778 168 778 166 Z"
                fill="#FFF4C2"
              />
              <circle cx="672" cy="172" r="2.2" fill="#FFF8D6" className="animate-twinkle-slow" />
              <circle cx="716" cy="162" r="2.6" fill="#FFF8D6" className="animate-twinkle-sparkle" />
              <circle cx="745" cy="196" r="1.9" fill="#FFF8D6" className="animate-twinkle-slow" />
              <circle cx="662" cy="224" r="1.8" fill="#FFF8D6" />
              <circle cx="798" cy="228" r="2.3" fill="#FFF8D6" className="animate-twinkle-slow" />

              {/* Snowy hills & pine silhouettes outside */}
              <path d="M625 405 Q690 368 755 395 T835 388 V445 H625 Z" fill="#C7DCEF" opacity="0.88" />
              <path d="M630 422 Q720 392 830 420 V445 H630 Z" fill="#EDF5FC" />

              {/* WINDOW VIEW: COZY GLOWING CHRISTMAS VILLAGE COTTAGES */}
              {windowView === 'village' ? (
                <g>
                  {/* Left cozy cottage */}
                  <rect x="652" y="368" width="38" height="32" fill="#7D4E3B" stroke={INK} strokeWidth="1.8" />
                  <path d="M646 370 L671 348 L696 370 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                  <rect x="661" y="378" width="10" height="10" rx="1.5" fill="#FFE680" />
                  <rect x="675" y="378" width="9" height="10" rx="1.5" fill="#FFD166" />
                  {/* Center tall chapel/house */}
                  <rect x="708" y="352" width="36" height="48" fill="#6B3F31" stroke={INK} strokeWidth="1.8" />
                  <path d="M703 354 L726 328 L749 354 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                  <rect x="719" y="366" width="14" height="13" rx="2" fill="#FFE680" />
                  {/* Right cottage */}
                  <rect x="760" y="372" width="42" height="28" fill="#8C5840" stroke={INK} strokeWidth="1.8" />
                  <path d="M754 374 L781 352 L808 374 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                  <rect x="770" y="382" width="9" height="9" rx="1.5" fill="#FFD166" />
                  <rect x="784" y="382" width="9" height="9" rx="1.5" fill="#FFE680" />
                </g>
              ) : (
                <g>
                  {/* Outside snowy pine silhouettes */}
                  <path d="M666 340 L646 392 H686 Z" fill="#1B3647" />
                  <path d="M666 340 L656 365 Q666 370 676 365 Z" fill="#E3F0FA" opacity="0.85" />
                  <path d="M788 326 L764 394 H812 Z" fill="#183042" />
                  <path d="M788 326 L776 356 Q788 362 800 356 Z" fill="#E3F0FA" opacity="0.85" />
                  <path d="M744 356 L728 400 H760 Z" fill="#234257" />
                </g>
              )}

              {/* Animated falling snow particles inside window */}
              {SNOWFLAKES.map((sf, idx) => (
                <circle
                  key={idx}
                  cx={sf.x}
                  cy="145"
                  r={sf.r}
                  fill="#FFFFFF"
                  className="animate-snow"
                  style={{ animationDuration: sf.dur, animationDelay: sf.delay }}
                />
              ))}

              {/* Toggleable Window Curtain Fairy Lights */}
              {lights.windowCurtainLights && (
                <g>
                  {[654, 682, 710, 738, 766, 794].map((sx, strandIdx) => (
                    <g key={sx}>
                      <line
                        x1={sx}
                        y1="142"
                        x2={sx}
                        y2={335 + (strandIdx % 2) * 32}
                        stroke="#FFE79E"
                        strokeWidth="1.2"
                        opacity="0.55"
                      />
                      {[172, 214, 256, 298, 336].map((sy, bIdx) => (
                        <g
                          key={sy}
                          className={twinkleClass}
                          style={{ animationDelay: `${(strandIdx * 0.25 + bIdx * 0.18).toFixed(2)}s` }}
                        >
                          <circle cx={sx} cy={sy} r="10" fill="url(#fairyBulbGlow)" />
                          <circle cx={sx} cy={sy} r="3" fill="#FFF8CC" />
                        </g>
                      ))}
                    </g>
                  ))}
                </g>
              )}

              {/* Subtle frosted snow corner accents */}
              <path d="M634 438 C646 420 668 424 680 438 Z" fill="#FFFFFF" opacity="0.72" />
              <path d="M770 438 C786 422 804 422 818 438 Z" fill="#FFFFFF" opacity="0.72" />
            </g>

            {/* Wooden window mullions & outer frame */}
            <line x1="726" y1="138" x2="726" y2="438" stroke="#7A4B2A" strokeWidth="10" />
            <line x1="726" y1="138" x2="726" y2="438" stroke={INK} strokeWidth="2.2" />
            <line x1="634" y1="286" x2="818" y2="286" stroke="#7A4B2A" strokeWidth="10" />
            <line x1="634" y1="286" x2="818" y2="286" stroke={INK} strokeWidth="2.2" />

            {/* Outer wooden frame */}
            <rect
              x="626"
              y="130"
              width="200"
              height="316"
              rx="8"
              fill="none"
              stroke="#8B5732"
              strokeWidth="15"
            />
            <rect x="619" y="123" width="214" height="330" rx="10" fill="none" stroke={INK} strokeWidth="2.8" />
            <rect x="633" y="137" width="186" height="302" rx="5" fill="none" stroke={INK} strokeWidth="2.3" />

            {/* Windowsill ledge */}
            <rect x="608" y="446" width="236" height="20" rx="5" fill="#9E653B" stroke={INK} strokeWidth="2.6" />

            {/* Cozy curtains matching fabricTheme & wooden curtain rod */}
            <line x1="596" y1="112" x2="856" y2="112" stroke="#6E4021" strokeWidth="9" strokeLinecap="round" />
            <line x1="596" y1="112" x2="856" y2="112" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="596" cy="112" r="7.5" fill="#FFD166" stroke={INK} strokeWidth="2.2" />
            {/* Left drape */}
            <path
              d="M604 116 H654 C644 210 644 275 628 338 L646 472 H600 C606 365 604 240 604 116 Z"
              fill={fabricPalette.curtainFill}
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M618 122 C618 220 614 315 612 466" stroke={fabricPalette.curtainFold} strokeWidth="2.2" opacity="0.55" />
            <path d="M602 336 H634" stroke="#FFD166" strokeWidth="5" strokeLinecap="round" />
            {/* Right drape */}
            <path
              d="M852 116 H802 C812 210 812 275 828 338 L810 472 H856 C850 365 852 240 852 116 Z"
              fill={fabricPalette.curtainFill}
              stroke={INK}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M838 122 C838 220 842 315 844 466" stroke={fabricPalette.curtainFold} strokeWidth="2.2" opacity="0.55" />
            <path d="M822 336 H854" stroke="#FFD166" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* 5. RUSTIC BRICK FIREPLACE & ANIMATED CRACKLING HEARTH (LEFT) */}
          <g>
            {/* Chimney breast rising to ceiling */}
            <rect x="0" y="18" width="194" height="456" fill={wallPalette.chimneyFill} stroke={INK} strokeWidth="2.6" />
            {/* Subtle exposed watercolor bricks on chimney */}
            <g fill="#C96B4B" stroke={INK} strokeWidth="1.7" opacity="0.62">
              <rect x="18" y="96" width="38" height="17" rx="3" />
              <rect x="62" y="96" width="32" height="17" rx="3" />
              <rect x="34" y="118" width="40" height="17" rx="3" />
              <rect x="132" y="388" width="42" height="17" rx="3" />
              <rect x="114" y="410" width="38" height="17" rx="3" />
            </g>

            {/* Built-in hand-drawn pine wreath hanging above fireplace */}
            <g transform="translate(52, 232) scale(1.08)">
              <circle cx="48" cy="48" r="32" stroke="#285024" strokeWidth="20" fill="none" />
              <circle cx="48" cy="48" r="32" stroke="#3F7439" strokeWidth="13" strokeDasharray="10 6" fill="none" />
              <circle cx="48" cy="48" r="41" stroke={INK} strokeWidth="2.2" strokeDasharray="16 5 11 4" fill="none" />
              <circle cx="48" cy="48" r="21" stroke={INK} strokeWidth="2.1" strokeDasharray="12 4" fill="none" />
              <circle cx="24" cy="37" r="3.6" fill="#D9534F" stroke={INK} strokeWidth="1.5" />
              <circle cx="72" cy="40" r="3.6" fill="#D9534F" stroke={INK} strokeWidth="1.5" />
              <circle cx="32" cy="74" r="3.6" fill="#FFD166" stroke={INK} strokeWidth="1.5" />
              <circle cx="64" cy="74" r="3.6" fill="#FFD166" stroke={INK} strokeWidth="1.5" />
              {/* Wreath crimson bow */}
              <path d="M46 18 C34 7 24 14 29 22 C33 26 42 24 46 20 Z" fill="#C84B31" stroke={INK} strokeWidth="2" />
              <path d="M50 18 C62 7 72 14 67 22 C63 26 54 24 50 20 Z" fill="#C84B31" stroke={INK} strokeWidth="2" />
              <circle cx="48" cy="20" r="4.5" fill="#D9534F" stroke={INK} strokeWidth="1.9" />
            </g>

            {/* Main fireplace surround body (Red Brick / White Stone / Cottage Wood) */}
            {fireplaceStyle === 'white-stone' ? (
              <g>
                <rect x="0" y="492" width="204" height="254" fill="#F4EFE6" stroke={INK} strokeWidth="2.8" />
                {/* Soft Nordic whitewashed cobblestone blocks */}
                <g stroke={INK} strokeWidth="1.8">
                  <rect x="5" y="502" width="46" height="22" rx="7" fill="#FAF7F0" />
                  <rect x="56" y="502" width="54" height="22" rx="7" fill="#EAE2D3" />
                  <rect x="115" y="502" width="44" height="22" rx="7" fill="#F7F2E8" />
                  <rect x="164" y="502" width="35" height="22" rx="7" fill="#E4DAC9" />
                  <rect x="5" y="530" width="34" height="22" rx="7" fill="#E8DFCF" />
                  <rect x="44" y="530" width="52" height="22" rx="7" fill="#FAF7F0" />
                  <rect x="101" y="530" width="48" height="22" rx="7" fill="#ECE4D5" />
                  <rect x="154" y="530" width="45" height="22" rx="7" fill="#F7F2E8" />
                  {[558, 586, 614, 642, 670, 698, 722].map((by, idx) => (
                    <React.Fragment key={by}>
                      <rect
                        x="5"
                        y={by}
                        width={idx % 2 === 0 ? 30 : 25}
                        height="22"
                        rx="7"
                        fill={idx % 2 === 0 ? '#FAF7F0' : '#E6DDCC'}
                      />
                      <rect
                        x="164"
                        y={by}
                        width="35"
                        height="22"
                        rx="7"
                        fill={idx % 2 === 0 ? '#EBE3D4' : '#FAF7F0'}
                      />
                    </React.Fragment>
                  ))}
                </g>
                {/* Light Scandinavian birch wood mantle */}
                <rect x="0" y="466" width="222" height="28" rx="6" fill="#D4B083" stroke={INK} strokeWidth="2.8" />
                <path d="M8 475 H212" stroke="#ECD1AA" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
              </g>
            ) : fireplaceStyle === 'cottage-wood' ? (
              <g>
                {/* Carved warm timber cottage fireplace surround */}
                <rect x="0" y="492" width="204" height="254" fill="#9A6136" stroke={INK} strokeWidth="2.8" />
                {/* Decorative carved wood header molding & side pilasters */}
                <rect x="10" y="504" width="184" height="36" rx="4" fill="#824E29" stroke={INK} strokeWidth="2.1" />
                <rect x="20" y="512" width="164" height="20" rx="3" fill="#AA7043" stroke={INK} strokeWidth="1.6" />
                <circle cx="102" cy="522" r="5" fill="#FFD166" stroke={INK} strokeWidth="1.6" />
                {/* Left & right fluted wood columns */}
                <rect x="6" y="552" width="28" height="186" rx="3" fill="#85512B" stroke={INK} strokeWidth="2" />
                <line x1="15" y1="562" x2="15" y2="728" stroke="#62381A" strokeWidth="2.2" />
                <line x1="25" y1="562" x2="25" y2="728" stroke="#62381A" strokeWidth="2.2" />
                <rect x="168" y="552" width="28" height="186" rx="3" fill="#85512B" stroke={INK} strokeWidth="2" />
                <line x1="177" y1="562" x2="177" y2="728" stroke="#62381A" strokeWidth="2.2" />
                <line x1="187" y1="562" x2="187" y2="728" stroke="#62381A" strokeWidth="2.2" />
                {/* Deep walnut carved mantle */}
                <rect x="0" y="464" width="224" height="30" rx="6" fill="#6B3D1F" stroke={INK} strokeWidth="2.8" />
                <path d="M8 474 H214" stroke="#9B633B" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
              </g>
            ) : (
              <g>
                {/* Classic terracotta red-brick fireplace */}
                <rect x="0" y="492" width="204" height="254" fill="#BA543A" stroke={INK} strokeWidth="2.8" />
                <g stroke={INK} strokeWidth="1.9">
                  <rect x="4" y="502" width="48" height="22" rx="3" fill="#C86043" />
                  <rect x="57" y="502" width="52" height="22" rx="3" fill="#B24A32" />
                  <rect x="114" y="502" width="46" height="22" rx="3" fill="#CE6D4E" />
                  <rect x="165" y="502" width="34" height="22" rx="3" fill="#A9442D" />
                  <rect x="4" y="530" width="32" height="22" rx="3" fill="#AD4730" />
                  <rect x="41" y="530" width="54" height="22" rx="3" fill="#C76346" />
                  <rect x="100" y="530" width="48" height="22" rx="3" fill="#B74E35" />
                  <rect x="153" y="530" width="46" height="22" rx="3" fill="#CD6C4D" />
                  {[558, 586, 614, 642, 670, 698, 722].map((by, idx) => (
                    <React.Fragment key={by}>
                      <rect
                        x="4"
                        y={by}
                        width={idx % 2 === 0 ? 32 : 24}
                        height="22"
                        rx="3"
                        fill={idx % 2 === 0 ? '#C65F43' : '#A9442E'}
                      />
                      <rect
                        x="164"
                        y={by}
                        width="36"
                        height="22"
                        rx="3"
                        fill={idx % 2 === 0 ? '#B54D35' : '#CE6A4C'}
                      />
                    </React.Fragment>
                  ))}
                </g>
                {/* Chunky wooden mantle shelf */}
                <rect x="0" y="466" width="222" height="28" rx="6" fill="#8C532C" stroke={INK} strokeWidth="2.8" />
                <path d="M8 475 H212" stroke="#B67847" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
              </g>
            )}
            {/* Mantle pine sprig trim */}
            <path
              d="M12 496 Q58 514 106 496 Q156 514 206 495"
              stroke="#2D5A27"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M12 496 Q58 514 106 496 Q156 514 206 495"
              stroke="#4D7E43"
              strokeWidth="4.5"
              strokeDasharray="6 8"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="58" cy="505" r="3.8" fill="#D9534F" stroke={INK} strokeWidth="1.5" />
            <circle cx="155" cy="505" r="3.8" fill="#D9534F" stroke={INK} strokeWidth="1.5" />

            {/* Arched dark firebox hearth */}
            <path
              d="M38 746 V614 C38 564 162 564 162 614 V746 Z"
              fill="#271915"
              stroke={INK}
              strokeWidth="3"
            />
            {/* Warm inner firebox glow */}
            <ellipse cx="100" cy="698" rx="56" ry="50" fill="url(#hearthGlowGrad)" className="animate-hearth-glow" />

            {/* Stacked burning wooden logs */}
            <g>
              <rect x="55" y="715" width="90" height="19" rx="8" transform="rotate(-7 100 724)" fill="#6C3D21" stroke={INK} strokeWidth="2.3" />
              <rect x="52" y="719" width="94" height="19" rx="8" transform="rotate(8 100 728)" fill="#593019" stroke={INK} strokeWidth="2.3" />
              <ellipse cx="144" cy="730" rx="6" ry="8" fill="#B57544" stroke={INK} strokeWidth="2" />
            </g>

            {/* Animated multi-layer 2D flames! (grows brighter when user stokes fire!) */}
            <g transform={fireBoosted ? 'translate(100 722) scale(1.18) translate(-100 -722)' : undefined}>
              {/* Outer crimson-orange dancing flame */}
              <path
                d="M64 720 C56 686 74 662 84 645 C88 666 98 630 105 616 C115 642 132 652 135 684 C138 708 124 722 100 724 C78 725 68 725 64 720 Z"
                fill="#E8562A"
                stroke={INK}
                strokeWidth="2.2"
                strokeLinejoin="round"
                className="animate-flame"
              />
              {/* Mid golden-amber flame */}
              <path
                d="M76 720 C73 696 86 675 99 646 C111 671 124 686 122 716 C116 724 84 724 76 720 Z"
                fill="#FFA933"
                className="animate-flame-inner"
              />
              {/* Bright buttercream core flame */}
              <path
                d="M88 720 C88 702 95 686 101 674 C108 688 113 702 111 719 Z"
                fill="#FFF1A8"
                className="animate-flame"
              />
              {/* Rising animated embers */}
              <circle cx="88" cy="656" r="2.8" fill="#FFD166" className="animate-ember" />
              <circle cx="112" cy="648" r="2.4" fill="#FF9E44" className="animate-ember" style={{ animationDelay: '0.8s' }} />
              <circle cx="99" cy="638" r="2.2" fill="#FFF3B0" className="animate-ember" style={{ animationDelay: '1.5s' }} />
            </g>

            {/* Stone hearth slab */}
            <rect
              x="0"
              y="742"
              width="222"
              height="26"
              rx="5"
              fill={
                fireplaceStyle === 'white-stone'
                  ? '#EFEAE0'
                  : fireplaceStyle === 'cottage-wood'
                    ? '#7D4D2B'
                    : '#C9B7A2'
              }
              stroke={INK}
              strokeWidth="2.7"
            />
            <line x1="72" y1="742" x2="72" y2="768" stroke={INK} strokeWidth="1.9" opacity="0.45" />
            <line x1="148" y1="742" x2="148" y2="768" stroke={INK} strokeWidth="1.9" opacity="0.45" />

            {/* Warm ambient orange hearth firelight spilling across left rug & floor */}
            <ellipse
              cx="148"
              cy="795"
              rx={fireBoosted ? 245 : 195}
              ry={fireBoosted ? 120 : 92}
              fill="url(#hearthGlowGrad)"
              className="animate-hearth-glow"
            />
          </g>

          {/* 6. COZY SEATING ON LOWER RIGHT (Plaid Armchair / Wooden Rocking Chair / Cozy Daybed!) */}
          {sofaStyle === 'rocking-chair' ? (
            <g>
              <ellipse cx="784" cy="842" rx="88" ry="14" fill={INK} opacity="0.18" />
              {/* Curved wooden rocker runner */}
              <path
                d="M686 814 Q778 860 866 822"
                stroke="#7A4926"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M686 814 Q778 860 866 822"
                stroke={INK}
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              {/* Wooden legs & slatted high backrest */}
              <path d="M730 762 L716 826 M822 762 L836 828" stroke="#8C532C" strokeWidth="11" strokeLinecap="round" />
              <path d="M730 762 L716 826 M822 762 L836 828" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
              {/* Carved spindle backrest */}
              <rect x="742" y="544" width="106" height="196" rx="14" fill="#9E6236" stroke={INK} strokeWidth="2.7" />
              <g stroke="#6B3D1F" strokeWidth="6" strokeLinecap="round">
                <line x1="764" y1="564" x2="764" y2="720" />
                <line x1="786" y1="564" x2="786" y2="720" />
                <line x1="808" y1="564" x2="808" y2="720" />
                <line x1="830" y1="564" x2="830" y2="720" />
              </g>
              {/* Soft tie-on backrest cushion */}
              <rect x="752" y="618" width="90" height="92" rx="16" fill={fabricPalette.sofaBack} stroke={INK} strokeWidth="2.5" />
              <path d="M768 664 H828 M798 634 V694" stroke={fabricPalette.sofaAccent} strokeWidth="2.5" opacity="0.65" />
              {/* Plush seat cushion & wooden seat base */}
              <rect x="702" y="726" width="154" height="38" rx="14" fill={fabricPalette.sofaSeat} stroke={INK} strokeWidth="2.6" />
              <rect x="698" y="754" width="160" height="16" rx="6" fill="#8C532C" stroke={INK} strokeWidth="2.5" />
              {/* Curved wooden armrest */}
              <path
                d="M700 684 C700 672 746 672 752 686 V748 H738 V694 H700 Z"
                fill="#9E6236"
                stroke={INK}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </g>
          ) : sofaStyle === 'cozy-daybed' ? (
            <g>
              <ellipse cx="776" cy="838" rx="102" ry="17" fill={INK} opacity="0.2" />
              {/* Short rounded wooden bun feet */}
              <circle cx="712" cy="824" r="11" fill="#6E4021" stroke={INK} strokeWidth="2.4" />
              <circle cx="834" cy="824" r="11" fill="#6E4021" stroke={INK} strokeWidth="2.4" />
              {/* Soft low curved velvet headboard/back */}
              <path
                d="M694 654 C716 616 820 612 862 630 V744 H692 Z"
                fill={fabricPalette.sofaBack}
                stroke={INK}
                strokeWidth="2.7"
                strokeLinejoin="round"
              />
              {/* Tufted button dimples */}
              <circle cx="744" cy="672" r="4" fill={fabricPalette.sofaAccent} stroke={INK} strokeWidth="1.6" />
              <circle cx="798" cy="668" r="4" fill={fabricPalette.sofaAccent} stroke={INK} strokeWidth="1.6" />
              <circle cx="844" cy="672" r="4" fill={fabricPalette.sofaAccent} stroke={INK} strokeWidth="1.6" />
              {/* Extra-squishy daybed mattress & scalloped fabric skirt */}
              <rect x="678" y="724" width="184" height="58" rx="22" fill={fabricPalette.sofaSeat} stroke={INK} strokeWidth="2.7" />
              <path
                d="M684 776 H860 V816 Q836 826 812 816 Q788 826 764 816 Q740 826 716 816 Q698 826 684 816 Z"
                fill={fabricPalette.sofaArm}
                stroke={INK}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Cute round bolster pillow on left arm */}
              <ellipse cx="708" cy="706" rx="22" ry="26" fill={fabricPalette.sofaPlaid} stroke={INK} strokeWidth="2.5" />
              <circle cx="708" cy="706" r="5" fill={fabricPalette.sofaAccent} stroke={INK} strokeWidth="1.6" />
              {/* Cozy cream knit blanket folded over foot */}
              <path
                d="M792 724 H844 C850 752 848 784 842 806 H788 C786 780 788 748 792 724 Z"
                fill="#FFF4DE"
                stroke={INK}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path d="M795 752 H840 M794 780 H840" stroke="#D9B68C" strokeWidth="2.6" strokeDasharray="6 5" />
            </g>
          ) : (
            <g>
              <ellipse cx="788" cy="836" rx="90" ry="18" fill={INK} opacity="0.2" />
              {/* Wooden chair legs */}
              <path d="M726 792 L718 836 H734 L740 792 Z" fill="#6E4021" stroke={INK} strokeWidth="2.4" />
              <path d="M824 792 L830 836 H846 L840 792 Z" fill="#6E4021" stroke={INK} strokeWidth="2.4" />
              {/* High cozy chair backrest */}
              <path
                d="M724 576 C734 548 824 542 862 562 V746 H716 Z"
                fill={fabricPalette.sofaBack}
                stroke={INK}
                strokeWidth="2.7"
                strokeLinejoin="round"
              />
              {/* Tartan plaid accent lines on armchair */}
              <g stroke={fabricPalette.sofaPlaid} strokeWidth="9" opacity="0.65">
                <line x1="762" y1="556" x2="762" y2="740" />
                <line x1="816" y1="554" x2="816" y2="740" />
                <line x1="724" y1="622" x2="860" y2="622" />
                <line x1="722" y1="684" x2="860" y2="684" />
              </g>
              <g stroke={fabricPalette.sofaAccent} strokeWidth="2.2" opacity="0.65">
                <line x1="788" y1="555" x2="788" y2="740" />
                <line x1="724" y1="652" x2="860" y2="652" />
              </g>
              {/* Seat cushion & rolled front armrest */}
              <rect x="706" y="728" width="156" height="68" rx="18" fill={fabricPalette.sofaSeat} stroke={INK} strokeWidth="2.7" />
              <path
                d="M708 666 C688 666 686 716 706 724 H742 C754 714 752 666 730 666 Z"
                fill={fabricPalette.sofaArm}
                stroke={INK}
                strokeWidth="2.7"
              />
              {/* Soft cream fleece throw blanket casually draped over armrest */}
              <path
                d="M694 676 C706 664 734 666 742 680 C748 708 752 752 742 786 L700 790 C692 754 686 708 694 676 Z"
                fill="#FFF4DE"
                stroke={INK}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path d="M702 706 H740 M702 746 H741" stroke="#D9B68C" strokeWidth="2.5" strokeDasharray="6 5" />
            </g>
          )}

          {/* 7. CEILING WOODEN BEAM, PINE GARLAND & FAIRY LIGHTS */}
          <g>
            <rect x="0" y="0" width="860" height="24" fill="#7D4A26" stroke={INK} strokeWidth="2.5" />
            {/* Draped ceiling fairy string & pine swags */}
            <path
              d="M0 24 Q145 84 290 26 Q430 88 570 26 Q715 84 860 24"
              stroke="#2C4F26"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M0 24 Q145 84 290 26 Q430 88 570 26 Q715 84 860 24"
              stroke="#4C7D42"
              strokeWidth="5.5"
              strokeDasharray="8 8"
              strokeLinecap="round"
              fill="none"
            />
            {/* Ceiling fairy bulbs */}
            {[
              { x: 74, y: 49 },
              { x: 145, y: 55 },
              { x: 218, y: 48 },
              { x: 358, y: 50 },
              { x: 430, y: 57 },
              { x: 502, y: 50 },
              { x: 642, y: 48 },
              { x: 715, y: 55 },
              { x: 786, y: 49 },
            ].map((b, i) => (
              <g
                key={i}
                className={twinkleClass}
                style={{ animationDelay: `${(i * 0.27).toFixed(2)}s` }}
              >
                <circle cx={b.x} cy={b.y + 5} r="13" fill="url(#fairyBulbGlow)" />
                <circle cx={b.x} cy={b.y + 5} r="3.6" fill="#FFF7C2" stroke={INK} strokeWidth="1.2" />
              </g>
            ))}
          </g>

          {/* 8. CENTERPIECE HAND-DRAWN CHRISTMAS TREE (Customizable treeStyle!) */}
          <g>
            {/* Tree base shadow on woven rug */}
            <ellipse cx="430" cy="792" rx="135" ry="28" fill={INK} opacity="0.2" />
            {/* Quilted festive tree skirt matching fabricTheme */}
            <ellipse cx="430" cy="784" rx="124" ry="26" fill={fabricPalette.treeSkirt} stroke={INK} strokeWidth="2.6" />
            <ellipse cx="430" cy="782" rx="98" ry="18" fill="none" stroke="#FFF4DE" strokeWidth="3" strokeDasharray="8 6" />
            {/* Sturdy pine trunk */}
            <path
              d="M402 706 H458 L466 782 C446 790 414 790 394 782 Z"
              fill="#7A4928"
              stroke={INK}
              strokeWidth="2.7"
              strokeLinejoin="round"
            />
            <path d="M418 718 V776 M442 722 V776" stroke="#573118" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />

            {/* TIER 5 (Widest Bottom Pine Boughs) */}
            <path
              d="M430 520 L212 694 C228 712 260 704 282 722 C310 712 340 732 372 722 C400 736 460 736 488 722 C520 732 550 712 578 722 C600 704 632 712 648 694 Z"
              fill={treePalette.tierDark[0]}
              stroke={INK}
              strokeWidth="2.9"
              strokeLinejoin="round"
            />
            <path
              d="M430 526 L236 686 C265 696 312 710 375 708 C438 714 504 714 556 702 C595 696 616 686 626 684 Z"
              fill={treePalette.tierMid[0]}
            />
            <path d="M276 686 Q304 696 322 678 M494 692 Q524 700 548 680 M378 698 Q404 708 430 694" stroke={treePalette.highlight} strokeWidth="4" strokeLinecap="round" />

            {/* TIER 4 */}
            <path
              d="M430 422 L246 588 C266 602 296 596 320 612 C348 604 378 620 412 612 C446 622 480 606 510 614 C536 598 564 606 588 594 C600 594 608 592 614 588 Z"
              fill={treePalette.tierDark[1]}
              stroke={INK}
              strokeWidth="2.9"
              strokeLinejoin="round"
            />
            <path
              d="M430 428 L266 580 C306 594 366 602 430 600 C494 602 554 594 594 580 Z"
              fill={treePalette.tierMid[1]}
            />
            <path d="M304 574 Q326 584 346 568 M482 576 Q510 584 532 568" stroke={treePalette.highlight} strokeWidth="4" strokeLinecap="round" />

            {/* TIER 3 */}
            <path
              d="M430 326 L282 478 C302 490 328 484 352 498 C380 488 408 504 436 496 C466 504 494 488 518 498 C542 484 562 490 578 478 Z"
              fill={treePalette.tierDark[2]}
              stroke={INK}
              strokeWidth="2.9"
              strokeLinejoin="round"
            />
            <path
              d="M430 332 L302 470 C342 484 396 488 430 486 C474 488 524 484 558 470 Z"
              fill={treePalette.tierMid[2]}
            />
            <path d="M336 462 Q360 472 378 456 M476 462 Q500 472 522 456" stroke={treePalette.highlight} strokeWidth="3.8" strokeLinecap="round" />

            {/* TIER 2 */}
            <path
              d="M430 232 L320 370 C340 382 362 376 382 388 C406 378 430 392 454 384 C478 392 500 378 520 384 C530 378 536 374 540 370 Z"
              fill={treePalette.tierDark[3]}
              stroke={INK}
              strokeWidth="2.9"
              strokeLinejoin="round"
            />
            <path
              d="M430 238 L338 364 C376 376 418 378 456 374 C490 374 510 368 522 364 Z"
              fill={treePalette.tierMid[3]}
            />

            {/* TIER 1 (Crown Top Pine Boughs) */}
            <path
              d="M430 156 L364 268 C380 278 398 274 414 282 C430 274 448 282 464 276 C478 278 488 274 496 268 Z"
              fill={treePalette.tierDark[4]}
              stroke={INK}
              strokeWidth="2.9"
              strokeLinejoin="round"
            />
            <path d="M430 166 L386 254 Q430 264 474 254 Z" fill={treePalette.tierMid[4]} opacity="0.78" />

            {/* Flocked snow bough drifts when Snowy Pine tree style is active! */}
            {treePalette.snowFrosted && (
              <g stroke="#FFFDF8" strokeWidth="7" strokeLinecap="round" opacity="0.92">
                <path d="M376 266 Q400 274 422 269 M444 271 Q468 274 488 265" />
                <path d="M332 368 Q365 379 398 374 M464 375 Q498 380 528 368" />
                <path d="M294 476 Q336 489 378 484 M482 484 Q524 488 564 475" />
                <path d="M260 584 Q314 600 364 596 M496 596 Q546 600 598 584" />
                <path d="M230 692 Q284 712 346 708 M514 708 Q576 712 630 692" />
              </g>
            )}

            {/* Cozy hand-drawn pine needle accents */}
            <g stroke={treePalette.needleShadow} strokeWidth="2.1" strokeLinecap="round" opacity="0.55">
              <path d="M412 226 L402 238 M448 228 L458 240" />
              <path d="M380 326 L368 340 M478 326 L490 340" />
              <path d="M342 430 L328 446 M514 432 L528 448" />
              <path d="M308 538 L294 554 M546 538 L560 554" />
              <path d="M276 646 L262 662 M580 646 L594 662" />
            </g>

            {/* 9. TOGGLEABLE WARM FAIRY LIGHTS DRAPED ACROSS TREE */}
            {lights.warmTreeLights && (
              <g>
                {/* Delicate dark-gold draped garland wires */}
                <path
                  d="M392 242 Q430 268 468 242 M350 332 Q430 374 510 330 M312 434 Q430 488 548 432 M276 542 Q430 606 584 540 M242 652 Q430 718 614 650"
                  stroke="#5E4625"
                  strokeWidth="2.1"
                  fill="none"
                  opacity="0.65"
                />
                {WARM_TREE_BULBS.map((b, idx) => (
                  <g key={idx} className={twinkleClass} style={{ animationDelay: b.delay }}>
                    <circle cx={b.cx} cy={b.cy} r={lights.ambiance === 'dim' ? 18 : 13} fill="url(#fairyBulbGlow)" />
                    <circle cx={b.cx} cy={b.cy} r="4.3" fill="#FFF4B5" stroke={INK} strokeWidth="1.3" />
                  </g>
                ))}
              </g>
            )}

            {/* 10. TOGGLEABLE MULTICOLOR VINTAGE BULB STRING LIGHTS */}
            {lights.multicolorTreeLights && (
              <g>
                <path
                  d="M404 222 Q432 244 458 232 M368 316 Q432 346 496 316 M330 418 Q432 458 532 416 M292 524 Q432 574 570 520 M260 636 Q432 690 590 634"
                  stroke="#2B3624"
                  strokeWidth="2.2"
                  fill="none"
                  opacity="0.72"
                />
                {MULTICOLOR_BULBS.map((b, idx) => (
                  <g key={idx} className={twinkleClass} style={{ animationDelay: b.delay }}>
                    <circle
                      cx={b.cx}
                      cy={b.cy}
                      r={lights.ambiance === 'dim' ? 16 : 11}
                      fill={b.color}
                      opacity={lights.ambiance === 'dim' ? 0.48 : 0.34}
                    />
                    {/* Vintage C9 teardrop bulb */}
                    <ellipse
                      cx={b.cx}
                      cy={b.cy}
                      rx="4.6"
                      ry="6.6"
                      fill={b.color}
                      stroke={INK}
                      strokeWidth="1.5"
                    />
                    <circle cx={b.cx - 1.2} cy={b.cy - 2} r="1.4" fill="#FFFFFF" opacity="0.85" />
                  </g>
                ))}
              </g>
            )}
          </g>

          {/* 11. AMBIENT ROOM LIGHTING OVERLAY */}
          {lights.ambiance === 'warm' && (
            <rect x="0" y="0" width="860" height="960" fill="#FFB84D" opacity="0.06" />
          )}
          {lights.ambiance === 'dim' && (
            <g>
              <rect x="0" y="0" width="860" height="960" fill="#1B1028" opacity="0.33" />
              {/* Re-boost warm cozy firelight & tree glow in dim romantic mode */}
              <ellipse cx="145" cy="730" rx="220" ry="150" fill="url(#hearthGlowGrad)" opacity="0.75" />
              {(lights.warmTreeLights || lights.multicolorTreeLights) && (
                <ellipse cx="430" cy="480" rx="220" ry="260" fill="url(#fairyBulbGlow)" opacity="0.28" />
              )}
            </g>
          )}
          {lights.ambiance === 'snowy' && (
            <g>
              <rect x="0" y="0" width="860" height="960" fill="#3B6EA5" opacity="0.16" />
              {/* Soft silvery moonlight beam streaming from window */}
              <polygon points="634,138 818,440 530,860 360,720" fill="#D8ECFF" opacity="0.13" />
            </g>
          )}

          {/* Subtle paper grain & vignette frame */}
          <rect x="0" y="0" width="860" height="960" fill="transparent" filter="url(#softPaper)" />
        </svg>

        {/* ============================================================
            LAYER 2: INTERACTIVE PLACED DECORATIONS & ORNAMENTS
           ============================================================ */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <AnimatePresence>
            {items.map((item) => {
              const def = CATALOG_MAP[item.type];
              if (!def) return null;
              const isSelected = !captureMode && selectedItemId === item.id;
              const isDraggingThis = draggingId === item.id;

              return (
                <motion.div
                  key={item.id}
                  data-placed-item={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onPointerDown={(e) => {
                    if (captureMode) return;
                    e.stopPropagation();
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    dragStateRef.current = {
                      itemId: item.id,
                      itemType: item.type,
                      pointerId: e.pointerId,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      originX: item.x,
                      originY: item.y,
                      moved: false,
                    };
                  }}
                  className="pointer-events-auto absolute touch-none cursor-grab active:cursor-grabbing -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    width: `${def.baseWidthPct}%`,
                    zIndex: isSelected || isDraggingThis ? 90 : item.zIndex,
                  }}
                >
                  <motion.div
                    initial={{ scale: 0.35 }}
                    animate={{
                      scale: isDraggingThis ? item.scale * 1.1 : item.scale,
                      rotate: item.rotation,
                    }}
                    exit={{ scale: 0.25 }}
                    transition={{
                      scale: { type: 'spring', stiffness: 420, damping: 20 },
                      rotate: { type: 'spring', stiffness: 360, damping: 24 },
                    }}
                    className={`w-full h-full ${
                      isSelected
                        ? 'outline outline-2 outline-dashed outline-espresso rounded-xl bg-fairy-gold/20 p-0.5'
                        : ''
                    }`}
                  >
                    <div
                      className="w-full h-full pointer-events-none"
                      style={{
                        transform: item.flipX ? 'scaleX(-1)' : undefined,
                        filter: isDraggingThis
                          ? 'drop-shadow(0px 6px 8px rgba(44,30,22,0.35))'
                          : 'drop-shadow(1px 2px 1.5px rgba(44,30,22,0.22))',
                      }}
                    >
                      <DecorationSVG type={item.type} photoDataUrl={item.photoDataUrl} />
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* ============================================================
            LAYER 3: SECRET WAX-STAMPED GREETING CARD ENVELOPES UNDER TREE
           ============================================================ */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          <AnimatePresence>
            {cards.map((card) => {
              const isUnread =
                card.senderId !== myPlayerId && !(card.openedBy || []).includes(myPlayerId);

              return (
                <div
                  key={card.id}
                  data-envelope={card.id}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${card.x}%`,
                    top: `${card.y}%`,
                    width: '12.5%',
                  }}
                >
                  <motion.button
                    type="button"
                    initial={{ scale: 0.2, y: -20, opacity: 0, rotate: card.rotation }}
                    animate={{ scale: 1, y: 0, opacity: 1, rotate: card.rotation }}
                    exit={{ scale: 0.3, opacity: 0 }}
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCard(card);
                    }}
                    title={`การ์ดจาก ${card.sender}`}
                    className={`relative w-full cursor-pointer focus:outline-none group ${
                      isUnread && !captureMode ? 'animate-envelope-bob' : ''
                    }`}
                  >
                    <WaxEnvelopeSVG
                      sealed={card.sealed}
                      unread={isUnread && !captureMode}
                      paperStyle={card.paperStyle}
                      className="w-full h-auto drop-shadow-[1px_2px_2px_rgba(44,30,22,0.3)]"
                    />
                    {!captureMode && (
                      <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-cream-100/95 border border-espresso rounded-full text-[9px] sm:text-[10px] font-bold text-espresso whitespace-nowrap shadow-sm leading-none">
                        {isUnread ? '💌 ใหม่!' : `ถึง ${card.recipient.slice(0, 8)}`}
                      </span>
                    )}
                  </motion.button>
                </div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* ============================================================
            LAYER 4: GOLDEN SPARKLE BURSTS & LIVE FLOATING HEARTS
           ============================================================ */}
        {!captureMode && (
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
            <AnimatePresence>
              {sparkles.map((burst) => (
                <div
                  key={burst.id}
                  className="absolute"
                  style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
                >
                  {[
                    { dx: -26, dy: -24, s: 1.05, c: '#FFD166' },
                    { dx: 24, dy: -26, s: 0.9, c: '#FFF3B0' },
                    { dx: -30, dy: 12, s: 0.85, c: '#FFB5C2' },
                    { dx: 28, dy: 16, s: 1.0, c: '#FFD166' },
                    { dx: 0, dy: -36, s: 0.95, c: '#FFAE42' },
                    { dx: 6, dy: 26, s: 0.8, c: '#FFF3B0' },
                  ].map((p, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                      animate={{
                        x: p.dx,
                        y: p.dy,
                        scale: [0.3, p.s * 1.25, 0],
                        opacity: [1, 1, 0],
                        rotate: idx % 2 === 0 ? 75 : -75,
                      }}
                      transition={{ duration: 0.72, ease: 'easeOut' }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4"
                    >
                      <SparkleStarSVG color={p.c} />
                    </motion.div>
                  ))}
                </div>
              ))}

              {reactions.map((react) => (
                <motion.div
                  key={react.id}
                  initial={{ left: `${react.x}%`, top: `${react.y}%`, scale: 0.4, opacity: 0 }}
                  animate={{
                    top: `${Math.max(8, react.y - 42)}%`,
                    scale: [0.5, 1.25, 1, 0.8],
                    opacity: [0, 1, 1, 0],
                    x: [0, -14, 14, -8],
                  }}
                  transition={{ duration: 2.3, ease: 'easeOut' }}
                  className="absolute -translate-x-1/2 flex flex-col items-center"
                >
                  <FloatingHeartSVG className="w-8 h-8 drop-shadow-sm" />
                  <span className="mt-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-cream-100/95 border border-espresso rounded-full shadow-sm whitespace-nowrap">
                    {react.senderName}
                  </span>
                </motion.div>
              ))}

              {/* Floating Interactive Speech Bubbles (Pet cat/corgi, stoke fireplace, vinyl, cocoa!) */}
              {bubbles.map((b) => (
                <div
                  key={b.id}
                  className="absolute -translate-x-1/2 -translate-y-full"
                  style={{ left: `${Math.max(18, Math.min(82, b.x))}%`, top: `${Math.max(14, b.y)}%` }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.75 }}
                    animate={{ opacity: [0, 1, 1, 0], y: -26, scale: [0.75, 1.05, 1, 0.95] }}
                    transition={{ duration: 1.85, ease: 'easeOut' }}
                    className="px-2.5 py-1 bg-cream-50/96 border-2 border-espresso rounded-2xl shadow-sketch-sm text-[11px] sm:text-xs font-bold text-espresso whitespace-nowrap"
                  >
                    {b.text}
                  </motion.div>
                </div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* ============================================================
            LAYER 3.5: INTERACTIVE FIREPLACE HOTSPOT & CHIBI COUPLE AVATAR
           ============================================================ */}
        {!captureMode && (
          <button
            type="button"
            data-fireplace-hotspot="true"
            aria-label="แตะเตาผิงเพื่อเติมฟืน"
            title="แตะเตาผิงเพื่อเติมฟืนให้ไฟอุ่นขึ้น 🔥"
            onClick={(e) => {
              e.stopPropagation();
              onStokeFire?.();
            }}
            className="absolute z-[9] cursor-pointer rounded-t-full focus:outline-none hover:bg-fairy-gold/10 transition-colors"
            style={{ left: '4%', top: '59%', width: '15.5%', height: '19%' }}
          />
        )}

        {coupleAvatar.enabled && (
          <div
            data-couple-avatar="true"
            className="absolute z-[18] -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${couplePos.x}%`,
              top: `${couplePos.y}%`,
              width: '25.5%',
            }}
          >
            <motion.button
              type="button"
              whileHover={captureMode ? undefined : { scale: 1.06 }}
              whileTap={captureMode ? undefined : { scale: 0.94 }}
              onClick={(e) => {
                if (captureMode) return;
                e.stopPropagation();
                onTapCouple?.();
              }}
              title="แตะเพื่อแต่งตัวคู่รักของเรา 👩‍❤️‍👨"
              className="relative w-full cursor-pointer focus:outline-none group"
            >
              <ChibiCoupleSVG
                config={coupleAvatar}
                className="w-full h-auto drop-shadow-[1px_2px_2px_rgba(44,30,22,0.26)]"
              />
              {!captureMode && (
                <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-cream-100/95 border border-espresso rounded-full text-[9px] font-bold text-espresso whitespace-nowrap shadow-sm">
                  แต่งตัวเรา 👩‍❤️‍👨
                </span>
              )}
            </motion.button>
          </div>
        )}

        {/* Roaming Animated Room Pet (Cat or Corgi!) */}
        <RoamingPet
          config={roamingPet}
          partnerCursors={partnerCursors}
          captureMode={captureMode}
          onPetTap={(x, y, petType, petName) => onTapRoamingPet?.(x, y, petType, petName)}
        />

        {/* ============================================================
            LAYER 4.5: SPARKLER DOODLE TRAILS & SNOWBALL FIGHT OVERLAY
           ============================================================ */}
        {!captureMode && (sparklerStrokes.length > 0 || liveSparklerPts.length > 0) && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-30 w-full h-full overflow-visible"
          >
            {sparklerStrokes.map((st) => {
              const d = st.points
                .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                .join(' ');
              return (
                <motion.g
                  key={st.id}
                  initial={{ opacity: 1 }}
                  animate={{ opacity: [1, 1, 0] }}
                  transition={{ duration: 4.2, times: [0, 0.72, 1], ease: 'easeOut' }}
                >
                  <path
                    d={d}
                    fill="none"
                    stroke={st.color}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.45"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="#FFFDF4"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.g>
              );
            })}
            {liveSparklerPts.length >= 2 && (
              <g>
                <path
                  d={liveSparklerPts
                    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                    .join(' ')}
                  fill="none"
                  stroke={sparklerColor}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.55"
                />
                <path
                  d={liveSparklerPts
                    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
          </svg>
        )}

        {!captureMode && snowballs.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-35 overflow-hidden">
            <AnimatePresence>
              {snowballs.map((sb) => (
                <React.Fragment key={sb.id}>
                  {/* Flying snowball arcing across the room */}
                  <motion.div
                    initial={{ left: `${sb.fromX}%`, top: `${sb.fromY}%`, scale: 1.4, opacity: 1 }}
                    animate={{
                      left: `${sb.toX}%`,
                      top: `${sb.toY}%`,
                      scale: [1.4, 1.1, 0.75, 0],
                      opacity: [1, 1, 1, 0],
                    }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8"
                  >
                    <svg viewBox="0 0 36 36" className="w-full h-full" fill="none">
                      <circle cx="18" cy="18" r="14" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
                      <path d="M10 13 C12 9 16 8 20 9" stroke="#C5E4FA" strokeWidth="2.6" strokeLinecap="round" />
                    </svg>
                  </motion.div>

                  {/* Snowflake splat burst at landing spot */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [0, 1.35, 1.1], opacity: [0, 1, 0] }}
                    transition={{ delay: 0.36, duration: 0.95, ease: 'easeOut' }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16"
                    style={{ left: `${sb.toX}%`, top: `${sb.toY}%` }}
                  >
                    <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
                      <circle cx="32" cy="32" r="12" fill="#FFFFFF" fillOpacity="0.85" stroke="#9CCAE8" strokeWidth="2" />
                      <circle cx="15" cy="20" r="4.5" fill="#FFFDF8" stroke="#9CCAE8" strokeWidth="1.5" />
                      <circle cx="50" cy="22" r="4" fill="#FFFDF8" stroke="#9CCAE8" strokeWidth="1.5" />
                      <circle cx="18" cy="48" r="3.5" fill="#FFFDF8" stroke="#9CCAE8" strokeWidth="1.5" />
                      <circle cx="48" cy="46" r="4.5" fill="#FFFDF8" stroke="#9CCAE8" strokeWidth="1.5" />
                      <circle cx="32" cy="11" r="3.2" fill="#FFFDF8" stroke="#9CCAE8" strokeWidth="1.5" />
                    </svg>
                  </motion.div>
                </React.Fragment>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* ============================================================
            LAYER 5: FLOATING ITEM EDIT ACTION BAR
           ============================================================ */}
        <AnimatePresence>
          {!captureMode && selectedItem && !draggingId && (
            <div
              key={`bar-wrap-${selectedItem.id}`}
              data-floating-bar="true"
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute z-50 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${Math.max(28, Math.min(72, selectedItem.x))}%`,
                top: `${selectedItem.y < 22 ? selectedItem.y + 13 : selectedItem.y - 11}%`,
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.14 }}
                className="flex items-center gap-1 px-2 py-1.5 bg-cream-100/98 border-2 border-espresso rounded-full shadow-sketch"
              >
              <button
                type="button"
                title="ย่อขนาด"
                onClick={() =>
                  onUpdateItem(selectedItem.id, {
                    scale: Math.max(0.55, Number((selectedItem.scale - 0.15).toFixed(2))),
                  })
                }
                className="w-7 h-7 flex items-center justify-center rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso text-sm font-bold active:scale-90"
              >
                −
              </button>
              <button
                type="button"
                title="ขยายขนาด"
                onClick={() =>
                  onUpdateItem(selectedItem.id, {
                    scale: Math.min(1.85, Number((selectedItem.scale + 0.15).toFixed(2))),
                  })
                }
                className="w-7 h-7 flex items-center justify-center rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso text-sm font-bold active:scale-90"
              >
                +
              </button>
              <button
                type="button"
                title="หมุนซ้าย"
                onClick={() =>
                  onUpdateItem(selectedItem.id, { rotation: selectedItem.rotation - 15 })
                }
                className="w-7 h-7 flex items-center justify-center rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso text-sm font-bold active:scale-90"
              >
                ↺
              </button>
              <button
                type="button"
                title="หมุนขวา"
                onClick={() =>
                  onUpdateItem(selectedItem.id, { rotation: selectedItem.rotation + 15 })
                }
                className="w-7 h-7 flex items-center justify-center rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso text-sm font-bold active:scale-90"
              >
                ↻
              </button>
              <button
                type="button"
                title="กลับด้านซ้าย-ขวา"
                onClick={() => onUpdateItem(selectedItem.id, { flipX: !selectedItem.flipX })}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso text-xs font-bold active:scale-90"
              >
                ⇄
              </button>
              <button
                type="button"
                title="นำมาไว้ด้านหน้า"
                onClick={() => onBringToFront(selectedItem.id)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso text-xs font-bold active:scale-90"
              >
                ⬆
              </button>
              {INTERACTIVE_ACTION_LABEL[selectedItem.type] && (
                <button
                  type="button"
                  title={INTERACTIVE_ACTION_LABEL[selectedItem.type]}
                  onClick={() => onInteractItem?.(selectedItem)}
                  className="px-2 h-7 flex items-center justify-center rounded-full bg-fairy-gold/85 hover:bg-fairy-gold border border-espresso text-[10.5px] font-bold whitespace-nowrap active:scale-90"
                >
                  {INTERACTIVE_ACTION_LABEL[selectedItem.type]}
                </button>
              )}
              {(selectedItem.type === 'mini-polaroid' || selectedItem.type === 'photo-frame') && (
                <button
                  type="button"
                  title="อัปโหลดรูปคู่ลงกรอบรูป"
                  onClick={() => onRequestPolaroidPhoto(selectedItem.id)}
                  className="px-2 h-7 flex items-center justify-center rounded-full bg-partner-love/80 hover:bg-partner-love border border-espresso text-[11px] font-bold active:scale-90"
                >
                  📷
                </button>
              )}
              <button
                type="button"
                title="ลบชิ้นนี้"
                onClick={() => onDeleteItem(selectedItem.id)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-crimson/20 hover:bg-crimson/40 border border-espresso text-xs font-bold active:scale-90"
              >
                🗑️
              </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ============================================================
            LAYER 6: LIVE PARTNER CURSORS
           ============================================================ */}
        <MultiplayerCursors cursors={partnerCursors} hidden={captureMode} />
      </motion.div>
    </div>
  );
};
