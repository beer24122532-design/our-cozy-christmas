export type TabId = 'ornaments' | 'lights' | 'room';

export type ItemType =
  // Tab 1: Tree Ornaments
  | 'star-topper'
  | 'bauble-red-stripe'
  | 'bauble-pastel'
  | 'gingerbread'
  | 'candy-cane'
  | 'mini-snowman'
  | 'mini-stocking'
  | 'velvet-bow'
  | 'mini-teddy'
  | 'mini-polaroid'
  // Tab 2: Draggable Lights
  | 'fairy-jar'
  | 'glowing-star'
  // Tab 3: Room Decor & Props
  | 'gift-red'
  | 'gift-green'
  | 'gift-gold'
  | 'gift-striped'
  | 'stocking-red'
  | 'stocking-green'
  | 'stocking-patterned'
  | 'hot-cocoa'
  | 'scented-candle'
  | 'cozy-plushie'
  | 'holiday-wreath'
  | 'festive-cushion';

export type TwinkleMode = 'steady' | 'slow' | 'sparkle';
export type AmbianceMode = 'warm' | 'dim' | 'snowy';
export type CursorColor = 'green' | 'pink' | 'gold' | 'blue';
export type CardPaperStyle = 'cream' | 'plaid' | 'snowy';
export type CardSticker = 'holly' | 'heart' | 'snowman' | 'mistletoe';

export interface PlacedItem {
  id: string;
  type: ItemType;
  /** Normalized 0..100 coordinates inside canonical room canvas */
  x: number;
  y: number;
  scale: number;
  rotation: number;
  flipX: boolean;
  zIndex: number;
  placedBy: string;
  photoDataUrl?: string;
}

export interface LightsConfig {
  warmTreeLights: boolean;
  multicolorTreeLights: boolean;
  windowCurtainLights: boolean;
  twinkleMode: TwinkleMode;
  ambiance: AmbianceMode;
}

export interface GreetingCard {
  id: string;
  recipient: string;
  message: string;
  sender: string;
  senderId: string;
  paperStyle: CardPaperStyle;
  stickers: CardSticker[];
  sealed: boolean;
  openedBy: string[];
  createdAt: number;
  /** Normalized coordinates under the tree */
  x: number;
  y: number;
  rotation: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  color: CursorColor;
  isDemo?: boolean;
  lastSeen?: number;
}

export interface CursorState {
  playerId: string;
  name: string;
  color: CursorColor;
  x: number;
  y: number;
  isDragging?: boolean;
  draggingType?: ItemType | null;
  sparkleAt?: number;
  updatedAt: number;
}

export interface SparkleBurst {
  id: string;
  x: number;
  y: number;
  color?: string;
  createdAt: number;
}

export interface FloatingReaction {
  id: string;
  senderId: string;
  senderName: string;
  x: number;
  y: number;
  createdAt: number;
}

export interface RoomState {
  items: PlacedItem[];
  lights: LightsConfig;
  cards: GreetingCard[];
  updatedAt: number;
}

export interface CatalogItemDef {
  type: ItemType;
  label: string;
  tab: TabId;
  /** Base width as % of canonical 860px room width */
  baseWidthPct: number;
  /** Smart default zone when tapped or placed by demo partner */
  defaultZone: 'tree-top' | 'tree' | 'mantle' | 'under-tree' | 'room-wall' | 'sofa';
}

export const CURSOR_COLOR_META: Record<
  CursorColor,
  { label: string; bg: string; border: string; text: string }
> = {
  green: { label: 'เขียวเซจ', bg: '#B7E4C7', border: '#2C1E16', text: '#1E3F1B' },
  pink: { label: 'สีชมพู', bg: '#FFB5C2', border: '#2C1E16', text: '#5E1B2B' },
  gold: { label: 'สีทอง', bg: '#FFE599', border: '#2C1E16', text: '#5A3E0A' },
  blue: { label: 'สีฟ้า', bg: '#BEE3F8', border: '#2C1E16', text: '#1A3E59' },
};

export const DEFAULT_LIGHTS: LightsConfig = {
  warmTreeLights: true,
  multicolorTreeLights: false,
  windowCurtainLights: true,
  twinkleMode: 'slow',
  ambiance: 'warm',
};
