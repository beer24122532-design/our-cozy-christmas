import { CatalogItemDef, ItemType, PlacedItem } from '../types';

export const CATALOG_ITEMS: CatalogItemDef[] = [
  // ============================================================
  // TAB 1: ของตกแต่ง (28 Tree Ornaments)
  // ============================================================
  { type: 'star-topper', label: 'ดาวทอง', tab: 'ornaments', category: 'toppers', baseWidthPct: 11.5, defaultZone: 'tree-top' },
  { type: 'angel-topper', label: 'นางฟ้าทอง', tab: 'ornaments', category: 'toppers', baseWidthPct: 11.5, defaultZone: 'tree-top' },
  { type: 'bow-topper', label: 'โบว์ยอดต้น', tab: 'ornaments', category: 'toppers', baseWidthPct: 12.2, defaultZone: 'tree-top' },
  { type: 'bauble-red-stripe', label: 'บอลลายทาง', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'bauble-pastel', label: 'บอลพาสเทล', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'bauble-gold-star', label: 'บอลดาวทอง', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'bauble-snow', label: 'บอลหิมะ', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'bauble-heart', label: 'บอลหัวใจ', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.6, defaultZone: 'tree' },
  { type: 'jingle-bells', label: 'กระดิ่งทอง', tab: 'ornaments', category: 'baubles', baseWidthPct: 8.6, defaultZone: 'tree' },
  { type: 'pinecone', label: 'ลูกสนหิมะ', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'snowflake-crystal', label: 'เกล็ดหิมะ', tab: 'ornaments', category: 'baubles', baseWidthPct: 7.8, defaultZone: 'tree' },
  { type: 'icicle-charm', label: 'แท่งน้ำแข็ง', tab: 'ornaments', category: 'baubles', baseWidthPct: 5.8, defaultZone: 'tree' },
  { type: 'holly-sprig', label: 'ใบฮอลลี่', tab: 'ornaments', category: 'baubles', baseWidthPct: 8.4, defaultZone: 'tree' },
  { type: 'velvet-bow', label: 'โบว์กำมะหยี่', tab: 'ornaments', category: 'baubles', baseWidthPct: 9.0, defaultZone: 'tree' },
  { type: 'gingerbread', label: 'ขนมปังขิง', tab: 'ornaments', category: 'treats', baseWidthPct: 8.2, defaultZone: 'tree' },
  { type: 'candy-cane', label: 'แคนดี้เคน', tab: 'ornaments', category: 'treats', baseWidthPct: 7.2, defaultZone: 'tree' },
  { type: 'donut-ornament', label: 'โดนัทจิ๋ว', tab: 'ornaments', category: 'treats', baseWidthPct: 7.8, defaultZone: 'tree' },
  { type: 'cupcake-ornament', label: 'คัพเค้กจิ๋ว', tab: 'ornaments', category: 'treats', baseWidthPct: 7.8, defaultZone: 'tree' },
  { type: 'mini-snowman', label: 'สโนว์แมน', tab: 'ornaments', category: 'characters', baseWidthPct: 8.2, defaultZone: 'tree' },
  { type: 'santa-ornament', label: 'ซานต้าจิ๋ว', tab: 'ornaments', category: 'characters', baseWidthPct: 8.4, defaultZone: 'tree' },
  { type: 'reindeer-ornament', label: 'เรนเดียร์', tab: 'ornaments', category: 'characters', baseWidthPct: 8.6, defaultZone: 'tree' },
  { type: 'penguin-ornament', label: 'เพนกวินจิ๋ว', tab: 'ornaments', category: 'characters', baseWidthPct: 8.0, defaultZone: 'tree' },
  { type: 'owl-ornament', label: 'นกฮูกหิมะ', tab: 'ornaments', category: 'characters', baseWidthPct: 8.2, defaultZone: 'tree' },
  { type: 'mini-teddy', label: 'น้องหมีจิ๋ว', tab: 'ornaments', category: 'characters', baseWidthPct: 8.4, defaultZone: 'tree' },
  { type: 'mini-stocking', label: 'ถุงเท้าจิ๋ว', tab: 'ornaments', category: 'characters', baseWidthPct: 7.2, defaultZone: 'tree' },
  { type: 'mitten-ornament', label: 'ถุงมือไหม', tab: 'ornaments', category: 'characters', baseWidthPct: 7.6, defaultZone: 'tree' },
  { type: 'mini-drum', label: 'กลองของเล่น', tab: 'ornaments', category: 'characters', baseWidthPct: 8.2, defaultZone: 'tree' },
  { type: 'mini-polaroid', label: 'โพลารอยด์คู่', tab: 'ornaments', category: 'characters', baseWidthPct: 9.4, defaultZone: 'tree' },
  { type: 'diy-cookie', label: 'คุกกี้ทำเอง', tab: 'ornaments', category: 'treats', baseWidthPct: 9.4, defaultZone: 'tree' },

  // ============================================================
  // TAB 2: ไฟวิบวับ (10 Draggable Glowing Lights & Lamps)
  // ============================================================
  { type: 'fairy-jar', label: 'โหลไฟวิบวับ', tab: 'lights', category: 'lights', baseWidthPct: 8.4, defaultZone: 'mantle' },
  { type: 'glowing-star', label: 'ดาวเรืองแสง', tab: 'lights', category: 'lights', baseWidthPct: 8.8, defaultZone: 'room-wall' },
  { type: 'snow-globe', label: 'ลูกแก้วหิมะ', tab: 'lights', category: 'lights', baseWidthPct: 9.6, defaultZone: 'mantle' },
  { type: 'vintage-lantern', label: 'ตะเกียงอุ่น', tab: 'lights', category: 'lights', baseWidthPct: 9.2, defaultZone: 'under-tree' },
  { type: 'neon-heart-light', label: 'นีออนหัวใจ', tab: 'lights', category: 'lights', baseWidthPct: 11.0, defaultZone: 'room-wall' },
  { type: 'moon-lamp', label: 'โคมจันทร์', tab: 'lights', category: 'lights', baseWidthPct: 10.2, defaultZone: 'room-wall' },
  { type: 'string-flag-lights', label: 'ธงไฟประดับ', tab: 'lights', category: 'lights', baseWidthPct: 18.0, defaultZone: 'room-wall' },
  { type: 'candle-ring', label: 'เชิงเทียนทอง', tab: 'lights', category: 'lights', baseWidthPct: 8.2, defaultZone: 'mantle' },
  { type: 'glowing-snowflake', label: 'ไฟเกล็ดหิมะ', tab: 'lights', category: 'lights', baseWidthPct: 9.6, defaultZone: 'room-wall' },
  { type: 'firefly-bottle', label: 'ขวดหิ่งห้อย', tab: 'lights', category: 'lights', baseWidthPct: 8.0, defaultZone: 'mantle' },

  // ============================================================
  // TAB 3: ตกแต่งห้อง (26 Room Decor, Pets, Treats & Furniture)
  // ============================================================
  { type: 'gift-red', label: 'ของขวัญแดง', tab: 'room', category: 'gifts', baseWidthPct: 11.5, defaultZone: 'under-tree' },
  { type: 'gift-green', label: 'ของขวัญเขียว', tab: 'room', category: 'gifts', baseWidthPct: 11.2, defaultZone: 'under-tree' },
  { type: 'gift-gold', label: 'ของขวัญทอง', tab: 'room', category: 'gifts', baseWidthPct: 10.8, defaultZone: 'under-tree' },
  { type: 'gift-striped', label: 'กล่องลายทาง', tab: 'room', category: 'gifts', baseWidthPct: 10.5, defaultZone: 'under-tree' },
  { type: 'gift-bag', label: 'ถุงของขวัญ', tab: 'room', category: 'gifts', baseWidthPct: 11.2, defaultZone: 'under-tree' },
  { type: 'stocking-red', label: 'ถุงเท้าแดง', tab: 'room', category: 'gifts', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'stocking-green', label: 'ถุงเท้าเขียว', tab: 'room', category: 'gifts', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'stocking-patterned', label: 'ถุงเท้าลาย', tab: 'room', category: 'gifts', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'sleeping-cat', label: 'แมวหลับปุ๋ย', tab: 'room', category: 'pets', baseWidthPct: 14.5, defaultZone: 'under-tree' },
  { type: 'cozy-corgi', label: 'น้องคอร์กี้', tab: 'room', category: 'pets', baseWidthPct: 14.0, defaultZone: 'under-tree' },
  { type: 'cozy-plushie', label: 'น้องหมีกอด', tab: 'room', category: 'pets', baseWidthPct: 13.0, defaultZone: 'sofa' },
  { type: 'hot-cocoa', label: 'โกโก้ร้อน', tab: 'room', category: 'treats', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'cookies-milk', label: 'คุกกี้กับนม', tab: 'room', category: 'treats', baseWidthPct: 11.0, defaultZone: 'mantle' },
  { type: 'christmas-cake', label: 'เค้กขอนไม้', tab: 'room', category: 'treats', baseWidthPct: 12.2, defaultZone: 'under-tree' },
  { type: 'gingerbread-house', label: 'บ้านขนมปัง', tab: 'room', category: 'treats', baseWidthPct: 13.8, defaultZone: 'mantle' },
  { type: 'scented-candle', label: 'เทียนหอม', tab: 'room', category: 'cozy', baseWidthPct: 9.2, defaultZone: 'mantle' },
  { type: 'holiday-wreath', label: 'พวงหรีดสน', tab: 'room', category: 'cozy', baseWidthPct: 13.2, defaultZone: 'room-wall' },
  { type: 'festive-cushion', label: 'หมอนสก็อต', tab: 'room', category: 'cozy', baseWidthPct: 12.6, defaultZone: 'sofa' },
  { type: 'nutcracker', label: 'ทหารไม้', tab: 'room', category: 'cozy', baseWidthPct: 9.6, defaultZone: 'mantle' },
  { type: 'mini-train', label: 'รถไฟของเล่น', tab: 'room', category: 'cozy', baseWidthPct: 15.6, defaultZone: 'under-tree' },
  { type: 'rocking-horse', label: 'ม้าโยกไม้', tab: 'room', category: 'cozy', baseWidthPct: 14.5, defaultZone: 'under-tree' },
  { type: 'vinyl-player', label: 'แผ่นเสียง', tab: 'room', category: 'cozy', baseWidthPct: 13.5, defaultZone: 'under-tree' },
  { type: 'book-stack', label: 'กองนิทาน', tab: 'room', category: 'cozy', baseWidthPct: 11.4, defaultZone: 'under-tree' },
  { type: 'poinsettia-pot', label: 'ดอกคริสต์มาส', tab: 'room', category: 'cozy', baseWidthPct: 11.6, defaultZone: 'under-tree' },
  { type: 'photo-frame', label: 'กรอบรูปคู่', tab: 'room', category: 'cozy', baseWidthPct: 9.4, defaultZone: 'mantle' },
  { type: 'advent-calendar', label: 'ปฏิทินลับ', tab: 'room', category: 'cozy', baseWidthPct: 12.0, defaultZone: 'room-wall' },
];

export const CATALOG_MAP: Record<ItemType, CatalogItemDef> = CATALOG_ITEMS.reduce(
  (acc, item) => {
    acc[item.type] = item;
    return acc;
  },
  {} as Record<ItemType, CatalogItemDef>
);

/** Compute a natural smart drop spot inside the canonical room (0..100%) */
export function getSmartDropPosition(type: ItemType, existingCount: number): { x: number; y: number } {
  const def = CATALOG_MAP[type];
  const jitterX = ((existingCount * 37) % 13) - 6;
  const jitterY = ((existingCount * 23) % 9) - 4;

  switch (def.defaultZone) {
    case 'tree-top':
      return { x: 50, y: 15.5 };
    case 'tree': {
      // Triangular cone distribution matching the centerpiece Christmas tree (x: 32..68, y: 24..69)
      const tier = existingCount % 4;
      const yBase = 30 + tier * 11.5;
      const spread = 5 + tier * 4.5;
      const side = existingCount % 2 === 0 ? -1 : 1;
      const offset = side * (spread * (0.45 + ((existingCount * 17) % 55) / 100));
      return {
        x: Math.max(32, Math.min(68, 50 + offset)),
        y: Math.max(24, Math.min(69, yBase + jitterY * 0.6)),
      };
    }
    case 'mantle': {
      const slot = existingCount % 3;
      if (type.startsWith('stocking-')) {
        return { x: 9 + slot * 7.5, y: 55.5 };
      }
      return { x: 10 + slot * 6.5, y: 46.5 };
    }
    case 'under-tree': {
      const slots = [
        { x: 38, y: 80.5 },
        { x: 61, y: 81.5 },
        { x: 47, y: 84.5 },
        { x: 30, y: 84.5 },
        { x: 68, y: 84.5 },
        { x: 24, y: 80.5 },
      ];
      const spot = slots[existingCount % slots.length];
      return { x: spot.x + jitterX * 0.4, y: spot.y + jitterY * 0.3 };
    }
    case 'sofa':
      return { x: 85 + jitterX * 0.5, y: 74 + jitterY * 0.5 };
    case 'room-wall':
    default: {
      const wallSlots = [
        { x: 32, y: 20 },
        { x: 66, y: 18 },
        { x: 50, y: 10 },
        { x: 28, y: 34 },
      ];
      const spot = wallSlots[existingCount % wallSlots.length];
      return { x: spot.x + jitterX * 0.5, y: spot.y + jitterY * 0.5 };
    }
  }
}

/** Cozy starter items so a newly created room already feels warm and inviting, ready to customize! */
export function createStarterItems(): PlacedItem[] {
  const baseTs = 1;
  return [
    {
      id: 'starter-star',
      type: 'star-topper',
      x: 50,
      y: 15.5,
      scale: 1.05,
      rotation: 0,
      flipX: false,
      zIndex: 12,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
    {
      id: 'starter-bauble-1',
      type: 'bauble-red-stripe',
      x: 45,
      y: 35,
      scale: 0.95,
      rotation: -5,
      flipX: false,
      zIndex: 10,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
    {
      id: 'starter-bauble-2',
      type: 'bauble-pastel',
      x: 56,
      y: 44,
      scale: 0.95,
      rotation: 6,
      flipX: false,
      zIndex: 10,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
    {
      id: 'starter-bow',
      type: 'velvet-bow',
      x: 42,
      y: 54,
      scale: 0.95,
      rotation: -6,
      flipX: false,
      zIndex: 11,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
    {
      id: 'starter-gift-1',
      type: 'gift-red',
      x: 38.5,
      y: 80.5,
      scale: 1,
      rotation: -2,
      flipX: false,
      zIndex: 14,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
    {
      id: 'starter-stocking-1',
      type: 'stocking-red',
      x: 10.5,
      y: 55.5,
      scale: 0.95,
      rotation: -3,
      flipX: false,
      zIndex: 13,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
    {
      id: 'starter-cocoa',
      type: 'hot-cocoa',
      x: 19,
      y: 46.2,
      scale: 0.9,
      rotation: 0,
      flipX: false,
      zIndex: 13,
      placedBy: 'starter',
      updatedAt: baseTs,
    },
  ];
}
