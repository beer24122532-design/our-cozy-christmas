import { CatalogItemDef, ItemType, PlacedItem } from '../types';

export const CATALOG_ITEMS: CatalogItemDef[] = [
  // Tab 1: ของตกแต่ง (Tree Ornaments)
  { type: 'star-topper', label: 'ดาวทอง', tab: 'ornaments', baseWidthPct: 11.5, defaultZone: 'tree-top' },
  { type: 'bauble-red-stripe', label: 'บอลลายทาง', tab: 'ornaments', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'bauble-pastel', label: 'บอลพาสเทล', tab: 'ornaments', baseWidthPct: 7.4, defaultZone: 'tree' },
  { type: 'gingerbread', label: 'ขนมปังขิง', tab: 'ornaments', baseWidthPct: 8.2, defaultZone: 'tree' },
  { type: 'candy-cane', label: 'แคนดี้เคน', tab: 'ornaments', baseWidthPct: 7.2, defaultZone: 'tree' },
  { type: 'mini-snowman', label: 'สโนว์แมน', tab: 'ornaments', baseWidthPct: 8.2, defaultZone: 'tree' },
  { type: 'mini-stocking', label: 'ถุงเท้าจิ๋ว', tab: 'ornaments', baseWidthPct: 7.2, defaultZone: 'tree' },
  { type: 'velvet-bow', label: 'โบว์กำมะหยี่', tab: 'ornaments', baseWidthPct: 9.0, defaultZone: 'tree' },
  { type: 'mini-teddy', label: 'น้องหมีจิ๋ว', tab: 'ornaments', baseWidthPct: 8.4, defaultZone: 'tree' },
  { type: 'mini-polaroid', label: 'โพลารอยด์คู่', tab: 'ornaments', baseWidthPct: 9.4, defaultZone: 'tree' },

  // Tab 2: ไฟวิบวับ (Draggable light props — toggleable lights live in drawer controls too)
  { type: 'fairy-jar', label: 'โหลไฟวิบวับ', tab: 'lights', baseWidthPct: 8.4, defaultZone: 'mantle' },
  { type: 'glowing-star', label: 'ดาวเรืองแสง', tab: 'lights', baseWidthPct: 8.8, defaultZone: 'room-wall' },

  // Tab 3: ตกแต่งห้อง (Room Decor & Props)
  { type: 'gift-red', label: 'ของขวัญแดง', tab: 'room', baseWidthPct: 11.5, defaultZone: 'under-tree' },
  { type: 'gift-green', label: 'ของขวัญเขียว', tab: 'room', baseWidthPct: 11.2, defaultZone: 'under-tree' },
  { type: 'gift-gold', label: 'ของขวัญทอง', tab: 'room', baseWidthPct: 10.8, defaultZone: 'under-tree' },
  { type: 'gift-striped', label: 'กล่องลายทาง', tab: 'room', baseWidthPct: 10.5, defaultZone: 'under-tree' },
  { type: 'stocking-red', label: 'ถุงเท้าแดง', tab: 'room', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'stocking-green', label: 'ถุงเท้าเขียว', tab: 'room', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'stocking-patterned', label: 'ถุงเท้าลาย', tab: 'room', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'hot-cocoa', label: 'โกโก้ร้อน', tab: 'room', baseWidthPct: 8.6, defaultZone: 'mantle' },
  { type: 'scented-candle', label: 'เทียนหอม', tab: 'room', baseWidthPct: 9.2, defaultZone: 'mantle' },
  { type: 'cozy-plushie', label: 'น้องหมีกอด', tab: 'room', baseWidthPct: 13.0, defaultZone: 'sofa' },
  { type: 'holiday-wreath', label: 'พวงหรีดสน', tab: 'room', baseWidthPct: 13.2, defaultZone: 'room-wall' },
  { type: 'festive-cushion', label: 'หมอนสก็อต', tab: 'room', baseWidthPct: 12.6, defaultZone: 'sofa' },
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
      // Triangular cone distribution matching the centerpiece Christmas tree (x: 33..67, y: 26..69)
      const tier = existingCount % 4;
      const yBase = 30 + tier * 11.5;
      const spread = 5 + tier * 4.5;
      const side = existingCount % 2 === 0 ? -1 : 1;
      const offset = side * (spread * (0.45 + ((existingCount * 17) % 55) / 100));
      return {
        x: Math.max(32, Math.min(68, 50 + offset)),
        y: Math.max(24, Math.min(69, yBase + (jitterY * 0.6))),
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
        { x: 32, y: 84 },
        { x: 67, y: 84 },
      ];
      const spot = slots[existingCount % slots.length];
      return { x: spot.x + jitterX * 0.4, y: spot.y + jitterY * 0.3 };
    }
    case 'sofa':
      return { x: 85 + jitterX * 0.5, y: 74 + jitterY * 0.5 };
    case 'room-wall':
    default:
      return { x: 50 + jitterX * 2, y: 22 + jitterY };
  }
}

/** Cozy starter items so a newly created room already feels warm and inviting, ready to customize! */
export function createStarterItems(): PlacedItem[] {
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
    },
  ];
}
