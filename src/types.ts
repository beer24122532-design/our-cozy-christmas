export type TabId = 'ornaments' | 'lights' | 'room';

export type ItemCategory =
  | 'toppers'
  | 'baubles'
  | 'characters'
  | 'treats'
  | 'lights'
  | 'gifts'
  | 'pets'
  | 'cozy';

export type WallThemeId =
  | 'warm-cream'
  | 'sage-pine'
  | 'blush-rose'
  | 'berry-red'
  | 'cocoa-latte'
  | 'winter-sky'
  | 'lavender-mist'
  | 'midnight-pine';

export interface WallThemeDef {
  id: WallThemeId;
  label: string;
  swatch: string;
  wallTop: string;
  wallMid: string;
  wallBottom: string;
  stripeColor: string;
  chimneyFill: string;
  wainscotFill: string;
  chairRailFill: string;
  wainscotSlat: string;
  baseboardFill: string;
  outerWall: string;
  outerWallDim: string;
  outerWallSnowy: string;
  outerWainscot: string;
  polaroidBgTop: string;
  polaroidBgBottom: string;
}

export const WALL_THEMES: WallThemeDef[] = [
  {
    id: 'warm-cream',
    label: 'ครีมอบอุ่น',
    swatch: '#F5DCB8',
    wallTop: '#FBE9CC',
    wallMid: '#F5DCB8',
    wallBottom: '#E6C59C',
    stripeColor: '#C89B6E',
    chimneyFill: '#EBD0AC',
    wainscotFill: '#DFB889',
    chairRailFill: '#C7925B',
    wainscotSlat: '#9A683B',
    baseboardFill: '#A66D3C',
    outerWall: '#F4DAB5',
    outerWallDim: '#C39F7B',
    outerWallSnowy: '#DBD4CD',
    outerWainscot: '#DFB889',
    polaroidBgTop: '#F5DEC0',
    polaroidBgBottom: '#E6C399',
  },
  {
    id: 'sage-pine',
    label: 'เขียวเซจ',
    swatch: '#C8DEC0',
    wallTop: '#E2EEDB',
    wallMid: '#CCE0C2',
    wallBottom: '#B4CEA8',
    stripeColor: '#84A77A',
    chimneyFill: '#D4E2CA',
    wainscotFill: '#D6B78E',
    chairRailFill: '#BA8C5B',
    wainscotSlat: '#8F643A',
    baseboardFill: '#9B683B',
    outerWall: '#CAE0C0',
    outerWallDim: '#97AE8E',
    outerWallSnowy: '#C5D8CD',
    outerWainscot: '#D6B78E',
    polaroidBgTop: '#DCEBD4',
    polaroidBgBottom: '#B9D1AE',
  },
  {
    id: 'blush-rose',
    label: 'ชมพูโรส',
    swatch: '#F6CFD8',
    wallTop: '#FCE8EC',
    wallMid: '#F6D3DC',
    wallBottom: '#E7B9C5',
    stripeColor: '#CE8C9E',
    chimneyFill: '#F1CDD5',
    wainscotFill: '#E7C5B3',
    chairRailFill: '#C9987B',
    wainscotSlat: '#A17156',
    baseboardFill: '#A87456',
    outerWall: '#F4D1DA',
    outerWallDim: '#BD949F',
    outerWallSnowy: '#DFCCD8',
    outerWainscot: '#E7C5B3',
    polaroidBgTop: '#FAE1E7',
    polaroidBgBottom: '#E8BFC9',
  },
  {
    id: 'berry-red',
    label: 'แดงเบอร์รี่',
    swatch: '#DF9F92',
    wallTop: '#EDC1B6',
    wallMid: '#DF9F92',
    wallBottom: '#CC8173',
    stripeColor: '#AA594B',
    chimneyFill: '#E5B4A8',
    wainscotFill: '#E7CFAF',
    chairRailFill: '#C49461',
    wainscotSlat: '#9B6C3E',
    baseboardFill: '#9E683B',
    outerWall: '#DD9E91',
    outerWallDim: '#A86E63',
    outerWallSnowy: '#C99BA0',
    outerWainscot: '#E7CFAF',
    polaroidBgTop: '#EBC2B7',
    polaroidBgBottom: '#D39285',
  },
  {
    id: 'cocoa-latte',
    label: 'โกโก้ลาเต้',
    swatch: '#D8BCA0',
    wallTop: '#EAD7C2',
    wallMid: '#DAC0A4',
    wallBottom: '#C7A585',
    stripeColor: '#9E7B59',
    chimneyFill: '#DEC6AE',
    wainscotFill: '#B68557',
    chairRailFill: '#926037',
    wainscotSlat: '#704523',
    baseboardFill: '#7D4D28',
    outerWall: '#D9BFA3',
    outerWallDim: '#A4896E',
    outerWallSnowy: '#C6B9B4',
    outerWainscot: '#B68557',
    polaroidBgTop: '#E8D3BE',
    polaroidBgBottom: '#CCA98A',
  },
  {
    id: 'winter-sky',
    label: 'ฟ้าหิมะ',
    swatch: '#C5DFF0',
    wallTop: '#E4F1FA',
    wallMid: '#CBE2F2',
    wallBottom: '#B0CFE5',
    stripeColor: '#7EA5C4',
    chimneyFill: '#D4E4F0',
    wainscotFill: '#E5D5BE',
    chairRailFill: '#C4A682',
    wainscotSlat: '#9C7F5D',
    baseboardFill: '#A3815B',
    outerWall: '#C9E1F1',
    outerWallDim: '#91ABBE',
    outerWallSnowy: '#BCD8EE',
    outerWainscot: '#E5D5BE',
    polaroidBgTop: '#DFEEF8',
    polaroidBgBottom: '#B8D4E8',
  },
  {
    id: 'lavender-mist',
    label: 'ลาเวนเดอร์',
    swatch: '#DBD0EF',
    wallTop: '#EFE8FA',
    wallMid: '#DFD4F2',
    wallBottom: '#C9BBE3',
    stripeColor: '#9C8BBF',
    chimneyFill: '#E2D9F0',
    wainscotFill: '#E3CCB8',
    chairRailFill: '#C29D7D',
    wainscotSlat: '#997559',
    baseboardFill: '#9F775A',
    outerWall: '#DDD2F0',
    outerWallDim: '#A599BA',
    outerWallSnowy: '#CBC8E6',
    outerWainscot: '#E3CCB8',
    polaroidBgTop: '#EBE3F8',
    polaroidBgBottom: '#CEC1E6',
  },
  {
    id: 'midnight-pine',
    label: 'กรมท่าอบอุ่น',
    swatch: '#354D6B',
    wallTop: '#3C5678',
    wallMid: '#2D4361',
    wallBottom: '#21334C',
    stripeColor: '#5B7BA3',
    chimneyFill: '#344C6B',
    wainscotFill: '#8F5B37',
    chairRailFill: '#6E4123',
    wainscotSlat: '#532F17',
    baseboardFill: '#5E361B',
    outerWall: '#2C425F',
    outerWallDim: '#1D2D44',
    outerWallSnowy: '#2C476B',
    outerWainscot: '#8F5B37',
    polaroidBgTop: '#3A5373',
    polaroidBgBottom: '#23354E',
  },
];

export const WALL_THEME_MAP: Record<WallThemeId, WallThemeDef> = WALL_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<WallThemeId, WallThemeDef>
);

export const DEFAULT_WALL_THEME: WallThemeId = 'warm-cream';

export type TreeStyleId = 'classic-pine' | 'snowy-pine' | 'pastel-pink' | 'golden-champagne';

export interface TreeStyleDef {
  id: TreeStyleId;
  label: string;
  swatch: string;
  tierDark: string[];
  tierMid: string[];
  highlight: string;
  needleShadow: string;
  snowFrosted?: boolean;
}

export const TREE_STYLES: TreeStyleDef[] = [
  {
    id: 'classic-pine',
    label: 'สนเขียวคลาสสิก',
    swatch: '#2D5A27',
    tierDark: ['#22481F', '#265023', '#2A5826', '#2E602A', '#3A7233'],
    tierMid: ['#2E5D28', '#33662C', '#386E31', '#3E7836', '#4E8745'],
    highlight: '#578A4B',
    needleShadow: '#1C3D19',
  },
  {
    id: 'snowy-pine',
    label: 'สนหิมะขาว',
    swatch: '#DCEBF5',
    tierDark: ['#4E7268', '#597F75', '#648C82', '#70998F', '#7FA89E'],
    tierMid: ['#739B91', '#85ACA3', '#96BBB2', '#A8CAC2', '#BCDAD3'],
    highlight: '#FFFDF8',
    needleShadow: '#3A5850',
    snowFrosted: true,
  },
  {
    id: 'pastel-pink',
    label: 'สนชมพูพาสเทล',
    swatch: '#F6B8C9',
    tierDark: ['#D98299', '#E08FA5', '#E89CB1', '#EFABC0', '#F5B9CB'],
    tierMid: ['#ECA3B7', '#F2B0C2', '#F6BDCD', '#F9C9D7', '#FCD7E2'],
    highlight: '#FFF2F6',
    needleShadow: '#A6546A',
  },
  {
    id: 'golden-champagne',
    label: 'สนทองแชมเปญ',
    swatch: '#EAD09C',
    tierDark: ['#C29A52', '#CCA55C', '#D6B067', '#E0BC75', '#E8C884'],
    tierMid: ['#D8B46E', '#E2C07B', '#EACC8A', '#F1D69B', '#F7E2B0'],
    highlight: '#FFF9E3',
    needleShadow: '#8F6A2B',
  },
];

export const TREE_STYLE_MAP: Record<TreeStyleId, TreeStyleDef> = TREE_STYLES.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<TreeStyleId, TreeStyleDef>
);

export const DEFAULT_TREE_STYLE: TreeStyleId = 'classic-pine';

export type WindowViewId = 'snowy-night' | 'aurora' | 'village' | 'fireworks';

export const WINDOW_VIEWS: Array<{ id: WindowViewId; label: string; icon: string }> = [
  { id: 'snowy-night', label: 'คืนหิมะ', icon: '❄️' },
  { id: 'aurora', label: 'แสงเหนือ', icon: '🌌' },
  { id: 'village', label: 'หมู่บ้าน', icon: '🏘️' },
  { id: 'fireworks', label: 'ดอกไม้ไฟ', icon: '🎆' },
];

export const DEFAULT_WINDOW_VIEW: WindowViewId = 'snowy-night';

export type FabricThemeId =
  | 'classic-red'
  | 'sage-cottage'
  | 'blush-cream'
  | 'warm-mocha'
  | 'nordic-navy';

export interface FabricThemeDef {
  id: FabricThemeId;
  label: string;
  swatch: string;
  curtainFill: string;
  curtainFold: string;
  sofaBack: string;
  sofaSeat: string;
  sofaArm: string;
  sofaPlaid: string;
  sofaAccent: string;
  rugOuter: string;
  rugRing1: string;
  rugRing2: string;
  rugInner: string;
  treeSkirt: string;
}

export const FABRIC_THEMES: FabricThemeDef[] = [
  {
    id: 'classic-red',
    label: 'แดงสก็อต',
    swatch: '#C84B31',
    curtainFill: '#B9412F',
    curtainFold: '#8C2A1C',
    sofaBack: '#B63F2F',
    sofaSeat: '#C84B31',
    sofaArm: '#A83827',
    sofaPlaid: '#2D5A27',
    sofaAccent: '#FFD166',
    rugOuter: '#E8CFA8',
    rugRing1: '#C84B31',
    rugRing2: '#5D844E',
    rugInner: '#F2DEC0',
    treeSkirt: '#C84B31',
  },
  {
    id: 'sage-cottage',
    label: 'เขียวเซจ',
    swatch: '#5D844E',
    curtainFill: '#5B7F50',
    curtainFold: '#3D5C34',
    sofaBack: '#557A4B',
    sofaSeat: '#678E5B',
    sofaArm: '#496B40',
    sofaPlaid: '#C84B31',
    sofaAccent: '#FFE299',
    rugOuter: '#EFE2C9',
    rugRing1: '#5D844E',
    rugRing2: '#D49A52',
    rugInner: '#F7ECD7',
    treeSkirt: '#4D7544',
  },
  {
    id: 'blush-cream',
    label: 'ชมพูครีม',
    swatch: '#E595A8',
    curtainFill: '#D9859A',
    curtainFold: '#AE5B70',
    sofaBack: '#D68499',
    sofaSeat: '#E497AA',
    sofaArm: '#C47287',
    sofaPlaid: '#FFF4E6',
    sofaAccent: '#FFD166',
    rugOuter: '#FFF3E8',
    rugRing1: '#E38FA3',
    rugRing2: '#9EC4A6',
    rugInner: '#FFF8F2',
    treeSkirt: '#DE8CA0',
  },
  {
    id: 'warm-mocha',
    label: 'มอคค่าอุ่น',
    swatch: '#A46D46',
    curtainFill: '#9B653F',
    curtainFold: '#704528',
    sofaBack: '#94613E',
    sofaSeat: '#A8714A',
    sofaArm: '#825232',
    sofaPlaid: '#FFF3DC',
    sofaAccent: '#FFD166',
    rugOuter: '#F1E1C8',
    rugRing1: '#A36B42',
    rugRing2: '#C88D55',
    rugInner: '#F9EFE0',
    treeSkirt: '#9B643E',
  },
  {
    id: 'nordic-navy',
    label: 'กรมท่านอร์ดิก',
    swatch: '#3E5B82',
    curtainFill: '#3B567C',
    curtainFold: '#263B59',
    sofaBack: '#365075',
    sofaSeat: '#43628D',
    sofaArm: '#2D4466',
    sofaPlaid: '#E8C58E',
    sofaAccent: '#FFD166',
    rugOuter: '#E7EEF5',
    rugRing1: '#3E5B82',
    rugRing2: '#89A9C7',
    rugInner: '#F5F9FC',
    treeSkirt: '#3B567C',
  },
];

export const FABRIC_THEME_MAP: Record<FabricThemeId, FabricThemeDef> = FABRIC_THEMES.reduce(
  (acc, f) => {
    acc[f.id] = f;
    return acc;
  },
  {} as Record<FabricThemeId, FabricThemeDef>
);

export const DEFAULT_FABRIC_THEME: FabricThemeId = 'classic-red';

export type FireplaceStyleId = 'red-brick' | 'white-stone' | 'cottage-wood';

export const FIREPLACE_STYLES: Array<{ id: FireplaceStyleId; label: string; icon: string }> = [
  { id: 'red-brick', label: 'อิฐแดง', icon: '🧱' },
  { id: 'white-stone', label: 'หินขาว', icon: '🪨' },
  { id: 'cottage-wood', label: 'ไม้คอทเทจ', icon: '🪵' },
];

export const DEFAULT_FIREPLACE_STYLE: FireplaceStyleId = 'red-brick';

export type SofaStyleId = 'plaid-armchair' | 'rocking-chair' | 'cozy-daybed';

export const SOFA_STYLES: Array<{ id: SofaStyleId; label: string; icon: string }> = [
  { id: 'plaid-armchair', label: 'อาร์มแชร์', icon: '🛋️' },
  { id: 'rocking-chair', label: 'เก้าอี้โยก', icon: '🪑' },
  { id: 'cozy-daybed', label: 'เดย์เบดนุ่ม', icon: '🛏️' },
];

export const DEFAULT_SOFA_STYLE: SofaStyleId = 'plaid-armchair';

export type HairStyleId = 'short' | 'bob' | 'long' | 'ponytail' | 'curly';
export type HatStyleId = 'santa' | 'antlers' | 'beanie' | 'none';
export type CouplePositionId = 'rug-center' | 'fireplace' | 'tree-right';

export interface ChibiPersonConfig {
  hairStyle: HairStyleId;
  hairColor: string;
  sweaterColor: string;
  hat: HatStyleId;
  skinTone: string;
}

export interface CoupleAvatarConfig {
  enabled: boolean;
  position: CouplePositionId;
  person1: ChibiPersonConfig;
  person2: ChibiPersonConfig;
}

export const DEFAULT_COUPLE_AVATAR: CoupleAvatarConfig = {
  enabled: true,
  position: 'fireplace',
  person1: {
    hairStyle: 'short',
    hairColor: '#2C1E16',
    sweaterColor: '#2D5A27',
    hat: 'santa',
    skinTone: '#FDE2C8',
  },
  person2: {
    hairStyle: 'long',
    hairColor: '#593722',
    sweaterColor: '#C84B31',
    hat: 'antlers',
    skinTone: '#FDE2C8',
  },
};

export interface InteractiveBubble {
  id: string;
  x: number;
  y: number;
  text: string;
  createdAt: number;
}

export type RoamingPetType = 'cat' | 'corgi';

export interface RoamingPetConfig {
  enabled: boolean;
  petType: RoamingPetType;
  name: string;
}

export const DEFAULT_ROAMING_PET: RoamingPetConfig = {
  enabled: true,
  petType: 'cat',
  name: 'น้องส้มจี๊ด',
};

export interface SparklerStroke {
  id: string;
  senderId: string;
  color: string;
  points: Array<{ x: number; y: number }>;
  createdAt: number;
}

export interface SnowballThrow {
  id: string;
  senderId: string;
  senderName: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  createdAt: number;
}

export type CanvasPlayMode = 'decorate' | 'sparkler' | 'snowball';

export type ItemType =
  // Tab 1: Tree Ornaments (28 items)
  | 'star-topper'
  | 'angel-topper'
  | 'bow-topper'
  | 'bauble-red-stripe'
  | 'bauble-pastel'
  | 'bauble-gold-star'
  | 'bauble-snow'
  | 'bauble-heart'
  | 'jingle-bells'
  | 'pinecone'
  | 'snowflake-crystal'
  | 'icicle-charm'
  | 'holly-sprig'
  | 'velvet-bow'
  | 'gingerbread'
  | 'candy-cane'
  | 'donut-ornament'
  | 'cupcake-ornament'
  | 'mini-snowman'
  | 'santa-ornament'
  | 'reindeer-ornament'
  | 'penguin-ornament'
  | 'owl-ornament'
  | 'mini-teddy'
  | 'mini-stocking'
  | 'mitten-ornament'
  | 'mini-drum'
  | 'mini-polaroid'
  | 'diy-cookie'
  // Tab 2: Draggable Lights & Glow Props (10 items)
  | 'fairy-jar'
  | 'glowing-star'
  | 'snow-globe'
  | 'vintage-lantern'
  | 'neon-heart-light'
  | 'moon-lamp'
  | 'string-flag-lights'
  | 'candle-ring'
  | 'glowing-snowflake'
  | 'firefly-bottle'
  // Tab 3: Room Decor, Pets, Treats & Props (26 items)
  | 'gift-red'
  | 'gift-green'
  | 'gift-gold'
  | 'gift-striped'
  | 'gift-bag'
  | 'stocking-red'
  | 'stocking-green'
  | 'stocking-patterned'
  | 'sleeping-cat'
  | 'cozy-corgi'
  | 'cozy-plushie'
  | 'hot-cocoa'
  | 'cookies-milk'
  | 'christmas-cake'
  | 'gingerbread-house'
  | 'scented-candle'
  | 'holiday-wreath'
  | 'festive-cushion'
  | 'nutcracker'
  | 'mini-train'
  | 'rocking-horse'
  | 'vinyl-player'
  | 'book-stack'
  | 'poinsettia-pot'
  | 'photo-frame'
  | 'advent-calendar';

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
  /** Per-item LWW timestamp for conflict-free simultaneous multiplayer edits */
  updatedAt?: number;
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
  updatedAt?: number;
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
  wallTheme?: WallThemeId;
  treeStyle?: TreeStyleId;
  windowView?: WindowViewId;
  fabricTheme?: FabricThemeId;
  fireplaceStyle?: FireplaceStyleId;
  sofaStyle?: SofaStyleId;
  coupleAvatar?: CoupleAvatarConfig;
  roamingPet?: RoamingPetConfig;
  /** Per-section & tombstone CRDT timestamps so two partners can place/edit at the exact same moment */
  deletedItems?: Record<string, number>;
  deletedCards?: Record<string, number>;
  lightsUpdatedAt?: number;
  wallThemeUpdatedAt?: number;
  treeStyleUpdatedAt?: number;
  windowViewUpdatedAt?: number;
  fabricThemeUpdatedAt?: number;
  fireplaceStyleUpdatedAt?: number;
  sofaStyleUpdatedAt?: number;
  coupleAvatarUpdatedAt?: number;
  roamingPetUpdatedAt?: number;
  clearedAt?: number;
  updatedAt: number;
}

export interface CatalogItemDef {
  type: ItemType;
  label: string;
  tab: TabId;
  category: ItemCategory;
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
