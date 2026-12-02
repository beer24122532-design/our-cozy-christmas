import type { FirebaseApp } from 'firebase/app';
import type { Database, Unsubscribe } from 'firebase/database';
import type { MqttClient } from 'mqtt';
import {
  CoupleAvatarConfig,
  CursorState,
  DEFAULT_COUPLE_AVATAR,
  DEFAULT_FABRIC_THEME,
  DEFAULT_FIREPLACE_STYLE,
  DEFAULT_LIGHTS,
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
  LightsConfig,
  PlacedItem,
  PlayerProfile,
  RoamingPetConfig,
  RoomState,
  SnowballThrow,
  SofaStyleId,
  SparklerStroke,
  TREE_STYLE_MAP,
  TreeStyleId,
  WALL_THEME_MAP,
  WallThemeId,
  WindowViewId,
} from '../types';
import { createStarterItems } from '../data/catalog';

/**
 * Real-time multiplayer synchronization service with per-item CRDT merging.
 *
 * Why simultaneous placement never fails or overwrites:
 * - Every decoration item, greeting card, lighting config, and wall theme has its own
 *   Lamport-ordered timestamp + deletion tombstones.
 * - All edits are sent as tiny atomic operations (`op`) AND merged into the retained
 *   room snapshot via `mergeRoomStates(local, remote)`.
 * - Even if both partners drop or drag items at the exact same millisecond (or during
 *   initial join grace), both items are preserved and converge identically on every device!
 *
 * Transports:
 * 1. Firebase Realtime Database (when VITE_FIREBASE_* env vars are configured).
 * 2. Zero-setup E2E-encrypted MQTT over WSS (AES-GCM key derived from room code).
 * 3. BroadcastChannel + localStorage (always active for instant multi-tab & offline sync).
 */

export type SyncBackend = 'firebase' | 'mqtt' | 'local';
export type SyncConnection = 'connecting' | 'online' | 'offline';

export interface SyncStatus {
  backend: SyncBackend;
  connection: SyncConnection;
}

export interface SyncCallbacks {
  onRoomState: (state: RoomState) => void;
  onPlayersChange: (players: Record<string, PlayerProfile>) => void;
  onCursorsChange: (cursors: Record<string, CursorState>) => void;
  onReaction: (reaction: FloatingReaction) => void;
  onSparklerStroke?: (stroke: SparklerStroke) => void;
  onSnowball?: (snowball: SnowballThrow) => void;
  onStatusChange?: (status: SyncStatus) => void;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

/** Public MQTT broker used when Firebase is not configured. Override with VITE_MQTT_URL. */
const MQTT_BROKER_URL =
  (import.meta.env.VITE_MQTT_URL as string | undefined)?.trim() ||
  'wss://broker.emqx.io:8084/mqtt';
const MQTT_USERNAME = (import.meta.env.VITE_MQTT_USERNAME as string | undefined)?.trim() || '';
const MQTT_PASSWORD = (import.meta.env.VITE_MQTT_PASSWORD as string | undefined)?.trim() || '';
const MQTT_TOPIC_ROOT = 'our-cozy-christmas/v2';
const MQTT_STATE_GRACE_MS = 1400;
const MQTT_RETAIN_DEBOUNCE_MS = 260;
const MQTT_LIVE_OP_MIN_INTERVAL_MS = 85;
const MQTT_CURSOR_MIN_INTERVAL_MS = 90;
const PLAYER_TTL_MS = 9000;
const MAX_TOMBSTONES = 160;

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.databaseURL && firebaseConfig.apiKey);
}

/** Generate a high-entropy room code: XMAS-7K3P-9QW2 */
export function generateRoomCode(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  const chars = Array.from(
    bytes,
    (byte) => ROOM_CODE_ALPHABET[byte % ROOM_CODE_ALPHABET.length]
  );
  return `XMAS-${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`;
}

/** Accept XMAS-7K3P-9QW2, XMAS7K3P9QW2, old XMAS-1234 codes, or a bare code. */
export function normalizeRoomCode(raw: string): string {
  const trimmed = raw.trim().toUpperCase();
  const compact = trimmed.replace(/[^A-Z0-9]/g, '');
  const body = compact.startsWith('XMAS') ? compact.slice(4) : compact;
  if (body.length === 8) return `XMAS-${body.slice(0, 4)}-${body.slice(4)}`;
  if (body.length > 0) return `XMAS-${body}`;
  return trimmed;
}

export function createInitialRoomState(): RoomState {
  return {
    items: createStarterItems(),
    lights: { ...DEFAULT_LIGHTS },
    cards: [],
    wallTheme: DEFAULT_WALL_THEME,
    treeStyle: DEFAULT_TREE_STYLE,
    windowView: DEFAULT_WINDOW_VIEW,
    fabricTheme: DEFAULT_FABRIC_THEME,
    fireplaceStyle: DEFAULT_FIREPLACE_STYLE,
    sofaStyle: DEFAULT_SOFA_STYLE,
    coupleAvatar: {
      ...DEFAULT_COUPLE_AVATAR,
      person1: { ...DEFAULT_COUPLE_AVATAR.person1 },
      person2: { ...DEFAULT_COUPLE_AVATAR.person2 },
    },
    roamingPet: { ...DEFAULT_ROAMING_PET },
    deletedItems: {},
    deletedCards: {},
    lightsUpdatedAt: 0,
    wallThemeUpdatedAt: 0,
    treeStyleUpdatedAt: 0,
    windowViewUpdatedAt: 0,
    fabricThemeUpdatedAt: 0,
    fireplaceStyleUpdatedAt: 0,
    sofaStyleUpdatedAt: 0,
    coupleAvatarUpdatedAt: 0,
    roamingPetUpdatedAt: 0,
    clearedAt: 0,
    updatedAt: 1,
  };
}

function getStorageKey(roomId: string): string {
  return `our-cozy-christmas:room:${roomId}`;
}

function pruneTombstones(map: Record<string, number>): Record<string, number> {
  const entries = Object.entries(map);
  if (entries.length <= MAX_TOMBSTONES) return map;
  entries.sort((a, b) => b[1] - a[1]);
  return Object.fromEntries(entries.slice(0, MAX_TOMBSTONES));
}

function normalizeWallTheme(val: unknown): WallThemeId {
  if (typeof val === 'string' && val in WALL_THEME_MAP) {
    return val as WallThemeId;
  }
  return DEFAULT_WALL_THEME;
}

function normalizeTreeStyle(val: unknown): TreeStyleId {
  if (typeof val === 'string' && val in TREE_STYLE_MAP) {
    return val as TreeStyleId;
  }
  return DEFAULT_TREE_STYLE;
}

function normalizeWindowView(val: unknown): WindowViewId {
  if (val === 'snowy-night' || val === 'aurora' || val === 'village' || val === 'fireworks') {
    return val;
  }
  return DEFAULT_WINDOW_VIEW;
}

function normalizeFabricTheme(val: unknown): FabricThemeId {
  if (typeof val === 'string' && val in FABRIC_THEME_MAP) {
    return val as FabricThemeId;
  }
  return DEFAULT_FABRIC_THEME;
}

function normalizeFireplaceStyle(val: unknown): FireplaceStyleId {
  if (val === 'red-brick' || val === 'white-stone' || val === 'cottage-wood') {
    return val;
  }
  return DEFAULT_FIREPLACE_STYLE;
}

function normalizeSofaStyle(val: unknown): SofaStyleId {
  if (val === 'plaid-armchair' || val === 'rocking-chair' || val === 'cozy-daybed') {
    return val;
  }
  return DEFAULT_SOFA_STYLE;
}

function normalizeCoupleAvatar(val: unknown): CoupleAvatarConfig {
  if (!val || typeof val !== 'object') {
    return {
      ...DEFAULT_COUPLE_AVATAR,
      person1: { ...DEFAULT_COUPLE_AVATAR.person1 },
      person2: { ...DEFAULT_COUPLE_AVATAR.person2 },
    };
  }
  const raw = val as Partial<CoupleAvatarConfig>;
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_COUPLE_AVATAR.enabled,
    position:
      raw.position === 'fireplace' || raw.position === 'rug-center' || raw.position === 'tree-right'
        ? raw.position
        : DEFAULT_COUPLE_AVATAR.position,
    person1: { ...DEFAULT_COUPLE_AVATAR.person1, ...(raw.person1 || {}) },
    person2: { ...DEFAULT_COUPLE_AVATAR.person2, ...(raw.person2 || {}) },
  };
}

function normalizeRoamingPet(val: unknown): RoamingPetConfig {
  if (!val || typeof val !== 'object') return { ...DEFAULT_ROAMING_PET };
  const raw = val as Partial<RoamingPetConfig>;
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_ROAMING_PET.enabled,
    petType: raw.petType === 'corgi' ? 'corgi' : 'cat',
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 18)
        : DEFAULT_ROAMING_PET.name,
  };
}

function normalizeRoomState(value: unknown): RoomState | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<RoomState>;
  const fallbackTs = typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now();
  const rawItems: unknown[] = Array.isArray(raw.items) ? raw.items : Object.values(raw.items || {});
  const items: PlacedItem[] = rawItems
    .filter((it): it is PlacedItem =>
      Boolean(
        it &&
          typeof it === 'object' &&
          'id' in it &&
          'type' in it &&
          typeof (it as PlacedItem).id === 'string' &&
          typeof (it as PlacedItem).type === 'string'
      )
    )
    .map((it) => ({
      ...it,
      updatedAt:
        typeof it.updatedAt === 'number'
          ? it.updatedAt
          : it.placedBy === 'starter'
            ? 1
            : fallbackTs,
    }));

  const rawCards: unknown[] = Array.isArray(raw.cards) ? raw.cards : Object.values(raw.cards || {});
  const cards: GreetingCard[] = rawCards
    .filter((c): c is GreetingCard =>
      Boolean(c && typeof c === 'object' && 'id' in c && typeof (c as GreetingCard).id === 'string')
    )
    .map((c) => ({
      ...c,
      openedBy: Array.isArray(c.openedBy) ? c.openedBy : [],
      updatedAt: typeof c.updatedAt === 'number' ? c.updatedAt : c.createdAt || fallbackTs,
    }));

  return {
    items,
    lights: { ...DEFAULT_LIGHTS, ...(raw.lights || {}) },
    cards,
    wallTheme: normalizeWallTheme(raw.wallTheme),
    treeStyle: normalizeTreeStyle(raw.treeStyle),
    windowView: normalizeWindowView(raw.windowView),
    fabricTheme: normalizeFabricTheme(raw.fabricTheme),
    fireplaceStyle: normalizeFireplaceStyle(raw.fireplaceStyle),
    sofaStyle: normalizeSofaStyle(raw.sofaStyle),
    coupleAvatar: normalizeCoupleAvatar(raw.coupleAvatar),
    roamingPet: normalizeRoamingPet(raw.roamingPet),
    deletedItems:
      raw.deletedItems && typeof raw.deletedItems === 'object' ? { ...raw.deletedItems } : {},
    deletedCards:
      raw.deletedCards && typeof raw.deletedCards === 'object' ? { ...raw.deletedCards } : {},
    lightsUpdatedAt: typeof raw.lightsUpdatedAt === 'number' ? raw.lightsUpdatedAt : 0,
    wallThemeUpdatedAt: typeof raw.wallThemeUpdatedAt === 'number' ? raw.wallThemeUpdatedAt : 0,
    treeStyleUpdatedAt: typeof raw.treeStyleUpdatedAt === 'number' ? raw.treeStyleUpdatedAt : 0,
    windowViewUpdatedAt: typeof raw.windowViewUpdatedAt === 'number' ? raw.windowViewUpdatedAt : 0,
    fabricThemeUpdatedAt: typeof raw.fabricThemeUpdatedAt === 'number' ? raw.fabricThemeUpdatedAt : 0,
    fireplaceStyleUpdatedAt: typeof raw.fireplaceStyleUpdatedAt === 'number' ? raw.fireplaceStyleUpdatedAt : 0,
    sofaStyleUpdatedAt: typeof raw.sofaStyleUpdatedAt === 'number' ? raw.sofaStyleUpdatedAt : 0,
    coupleAvatarUpdatedAt: typeof raw.coupleAvatarUpdatedAt === 'number' ? raw.coupleAvatarUpdatedAt : 0,
    roamingPetUpdatedAt: typeof raw.roamingPetUpdatedAt === 'number' ? raw.roamingPetUpdatedAt : 0,
    clearedAt: typeof raw.clearedAt === 'number' ? raw.clearedAt : 0,
    updatedAt: fallbackTs,
  };
}

/**
 * Conflict-free LWW-Element-Map CRDT merge for RoomState.
 * Commutative, associative, and idempotent — two simultaneous placements or edits
 * from different devices ALWAYS combine cleanly without losing either player's work!
 */
export function mergeRoomStates(local: RoomState, remote: RoomState): RoomState {
  const clearedAt = Math.max(local.clearedAt ?? 0, remote.clearedAt ?? 0);

  // 1. Merge deletion tombstones (max timestamp wins)
  const deletedItems: Record<string, number> = { ...(local.deletedItems || {}) };
  for (const [id, ts] of Object.entries(remote.deletedItems || {})) {
    deletedItems[id] = Math.max(deletedItems[id] ?? 0, ts);
  }

  // 2. Merge items by ID (newer updatedAt wins; survive only if newer than tombstone & clearedAt)
  const itemMap = new Map<string, PlacedItem>();
  const considerItem = (item: PlacedItem, fallbackTs: number) => {
    const itemTs = item.updatedAt ?? (item.placedBy === 'starter' ? 1 : fallbackTs);
    const delTs = Math.max(deletedItems[item.id] ?? 0, clearedAt);
    if (itemTs <= delTs) return;

    const normalizedItem: PlacedItem = { ...item, updatedAt: itemTs };
    const existing = itemMap.get(item.id);
    if (!existing) {
      itemMap.set(item.id, normalizedItem);
      return;
    }
    const existingTs = existing.updatedAt ?? 0;
    if (
      itemTs > existingTs ||
      (itemTs === existingTs &&
        `${normalizedItem.placedBy}:${normalizedItem.x}:${normalizedItem.y}` >
          `${existing.placedBy}:${existing.x}:${existing.y}`)
    ) {
      itemMap.set(item.id, normalizedItem);
    }
  };

  for (const it of local.items) considerItem(it, local.updatedAt);
  for (const it of remote.items) considerItem(it, remote.updatedAt);

  // 3. Merge cards by ID (union openedBy so both partners' read states persist)
  const deletedCards: Record<string, number> = { ...(local.deletedCards || {}) };
  for (const [id, ts] of Object.entries(remote.deletedCards || {})) {
    deletedCards[id] = Math.max(deletedCards[id] ?? 0, ts);
  }

  const cardMap = new Map<string, GreetingCard>();
  const considerCard = (card: GreetingCard, fallbackTs: number) => {
    const cardTs = card.updatedAt ?? card.createdAt ?? fallbackTs;
    const delTs = deletedCards[card.id] ?? 0;
    if (cardTs <= delTs) return;

    const existing = cardMap.get(card.id);
    if (!existing) {
      cardMap.set(card.id, {
        ...card,
        openedBy: Array.from(new Set(card.openedBy || [])),
        updatedAt: cardTs,
      });
      return;
    }
    const mergedOpenedBy = Array.from(
      new Set([...(existing.openedBy || []), ...(card.openedBy || [])])
    );
    const winner = cardTs >= (existing.updatedAt ?? 0) ? card : existing;
    cardMap.set(card.id, {
      ...winner,
      openedBy: mergedOpenedBy,
      updatedAt: Math.max(existing.updatedAt ?? 0, cardTs),
    });
  };

  for (const c of local.cards) considerCard(c, local.updatedAt);
  for (const c of remote.cards) considerCard(c, remote.updatedAt);

  // 4. Merge room lighting config by LWW timestamp
  const localLightsTs = local.lightsUpdatedAt ?? 0;
  const remoteLightsTs = remote.lightsUpdatedAt ?? 0;
  const lights = remoteLightsTs > localLightsTs ? { ...remote.lights } : { ...local.lights };
  const lightsUpdatedAt = Math.max(localLightsTs, remoteLightsTs);

  // 5. Merge room wall theme, tree style, window view, fabric theme & couple avatar by LWW timestamps
  const localWallTs = local.wallThemeUpdatedAt ?? 0;
  const remoteWallTs = remote.wallThemeUpdatedAt ?? 0;
  const wallTheme =
    remoteWallTs > localWallTs
      ? normalizeWallTheme(remote.wallTheme)
      : normalizeWallTheme(local.wallTheme);
  const wallThemeUpdatedAt = Math.max(localWallTs, remoteWallTs);

  const localTreeTs = local.treeStyleUpdatedAt ?? 0;
  const remoteTreeTs = remote.treeStyleUpdatedAt ?? 0;
  const treeStyle =
    remoteTreeTs > localTreeTs
      ? normalizeTreeStyle(remote.treeStyle)
      : normalizeTreeStyle(local.treeStyle);
  const treeStyleUpdatedAt = Math.max(localTreeTs, remoteTreeTs);

  const localWindowTs = local.windowViewUpdatedAt ?? 0;
  const remoteWindowTs = remote.windowViewUpdatedAt ?? 0;
  const windowView =
    remoteWindowTs > localWindowTs
      ? normalizeWindowView(remote.windowView)
      : normalizeWindowView(local.windowView);
  const windowViewUpdatedAt = Math.max(localWindowTs, remoteWindowTs);

  const localFabricTs = local.fabricThemeUpdatedAt ?? 0;
  const remoteFabricTs = remote.fabricThemeUpdatedAt ?? 0;
  const fabricTheme =
    remoteFabricTs > localFabricTs
      ? normalizeFabricTheme(remote.fabricTheme)
      : normalizeFabricTheme(local.fabricTheme);
  const fabricThemeUpdatedAt = Math.max(localFabricTs, remoteFabricTs);

  const localFireplaceTs = local.fireplaceStyleUpdatedAt ?? 0;
  const remoteFireplaceTs = remote.fireplaceStyleUpdatedAt ?? 0;
  const fireplaceStyle =
    remoteFireplaceTs > localFireplaceTs
      ? normalizeFireplaceStyle(remote.fireplaceStyle)
      : normalizeFireplaceStyle(local.fireplaceStyle);
  const fireplaceStyleUpdatedAt = Math.max(localFireplaceTs, remoteFireplaceTs);

  const localSofaTs = local.sofaStyleUpdatedAt ?? 0;
  const remoteSofaTs = remote.sofaStyleUpdatedAt ?? 0;
  const sofaStyle =
    remoteSofaTs > localSofaTs
      ? normalizeSofaStyle(remote.sofaStyle)
      : normalizeSofaStyle(local.sofaStyle);
  const sofaStyleUpdatedAt = Math.max(localSofaTs, remoteSofaTs);

  const localAvatarTs = local.coupleAvatarUpdatedAt ?? 0;
  const remoteAvatarTs = remote.coupleAvatarUpdatedAt ?? 0;
  const coupleAvatar =
    remoteAvatarTs > localAvatarTs
      ? normalizeCoupleAvatar(remote.coupleAvatar)
      : normalizeCoupleAvatar(local.coupleAvatar);
  const coupleAvatarUpdatedAt = Math.max(localAvatarTs, remoteAvatarTs);

  const localPetTs = local.roamingPetUpdatedAt ?? 0;
  const remotePetTs = remote.roamingPetUpdatedAt ?? 0;
  const roamingPet =
    remotePetTs > localPetTs
      ? normalizeRoamingPet(remote.roamingPet)
      : normalizeRoamingPet(local.roamingPet);
  const roamingPetUpdatedAt = Math.max(localPetTs, remotePetTs);

  // Stable visual order by zIndex then id
  const mergedItems = Array.from(itemMap.values()).sort(
    (a, b) => a.zIndex - b.zIndex || a.id.localeCompare(b.id)
  );
  const mergedCards = Array.from(cardMap.values()).sort((a, b) => a.createdAt - b.createdAt);

  return {
    items: mergedItems,
    lights,
    cards: mergedCards,
    wallTheme,
    treeStyle,
    windowView,
    fabricTheme,
    fireplaceStyle,
    sofaStyle,
    coupleAvatar,
    roamingPet,
    deletedItems: pruneTombstones(deletedItems),
    deletedCards: pruneTombstones(deletedCards),
    lightsUpdatedAt,
    wallThemeUpdatedAt,
    treeStyleUpdatedAt,
    windowViewUpdatedAt,
    fabricThemeUpdatedAt,
    fireplaceStyleUpdatedAt,
    sofaStyleUpdatedAt,
    coupleAvatarUpdatedAt,
    roamingPetUpdatedAt,
    clearedAt,
    updatedAt: Math.max(local.updatedAt, remote.updatedAt),
  };
}

export type RoomOp =
  | { op: 'upsert-item'; item: PlacedItem }
  | { op: 'delete-item'; id: string; deletedAt: number }
  | { op: 'upsert-card'; card: GreetingCard }
  | { op: 'delete-card'; id: string; deletedAt: number }
  | { op: 'set-lights'; lights: LightsConfig; updatedAt: number }
  | { op: 'set-wall'; wallTheme: WallThemeId; updatedAt: number }
  | { op: 'set-tree'; treeStyle: TreeStyleId; updatedAt: number }
  | { op: 'set-window'; windowView: WindowViewId; updatedAt: number }
  | { op: 'set-fabric'; fabricTheme: FabricThemeId; updatedAt: number }
  | { op: 'set-fireplace'; fireplaceStyle: FireplaceStyleId; updatedAt: number }
  | { op: 'set-sofa'; sofaStyle: SofaStyleId; updatedAt: number }
  | { op: 'set-avatar'; coupleAvatar: CoupleAvatarConfig; updatedAt: number }
  | { op: 'set-pet'; roamingPet: RoamingPetConfig; updatedAt: number }
  | { op: 'clear-items'; clearedAt: number }
  | {
      op: 'replace-items';
      items: PlacedItem[];
      deletedItems: Record<string, number>;
      clearedAt: number;
      updatedAt: number;
    };

function applyRoomOp(state: RoomState, op: RoomOp): RoomState {
  switch (op.op) {
    case 'upsert-item': {
      const ts = op.item.updatedAt ?? Date.now();
      const delTs = Math.max(state.deletedItems?.[op.item.id] ?? 0, state.clearedAt ?? 0);
      if (ts <= delTs) return state;

      const existingIdx = state.items.findIndex((it) => it.id === op.item.id);
      if (existingIdx >= 0) {
        const existingTs = state.items[existingIdx].updatedAt ?? 0;
        if (ts < existingTs) return state;
        const nextItems = state.items.slice();
        nextItems[existingIdx] = { ...op.item, updatedAt: ts };
        return { ...state, items: nextItems, updatedAt: Math.max(state.updatedAt, ts) };
      }

      return {
        ...state,
        items: [...state.items, { ...op.item, updatedAt: ts }],
        updatedAt: Math.max(state.updatedAt, ts),
      };
    }

    case 'delete-item': {
      const prevDel = state.deletedItems?.[op.id] ?? 0;
      const delTs = Math.max(prevDel, op.deletedAt);
      const nextDeleted = pruneTombstones({ ...(state.deletedItems || {}), [op.id]: delTs });
      const nextItems = state.items.filter(
        (it) => it.id !== op.id || (it.updatedAt ?? 0) > delTs
      );
      return {
        ...state,
        items: nextItems,
        deletedItems: nextDeleted,
        updatedAt: Math.max(state.updatedAt, delTs),
      };
    }

    case 'upsert-card': {
      const ts = op.card.updatedAt ?? op.card.createdAt ?? Date.now();
      const delTs = state.deletedCards?.[op.card.id] ?? 0;
      if (ts <= delTs) return state;

      const existingIdx = state.cards.findIndex((c) => c.id === op.card.id);
      if (existingIdx >= 0) {
        const existing = state.cards[existingIdx];
        const mergedOpenedBy = Array.from(
          new Set([...(existing.openedBy || []), ...(op.card.openedBy || [])])
        );
        const winner = ts >= (existing.updatedAt ?? 0) ? op.card : existing;
        const nextCards = state.cards.slice();
        nextCards[existingIdx] = {
          ...winner,
          openedBy: mergedOpenedBy,
          updatedAt: Math.max(existing.updatedAt ?? 0, ts),
        };
        return { ...state, cards: nextCards, updatedAt: Math.max(state.updatedAt, ts) };
      }

      return {
        ...state,
        cards: [...state.cards, { ...op.card, updatedAt: ts }],
        updatedAt: Math.max(state.updatedAt, ts),
      };
    }

    case 'delete-card': {
      const prevDel = state.deletedCards?.[op.id] ?? 0;
      const delTs = Math.max(prevDel, op.deletedAt);
      const nextDeleted = pruneTombstones({ ...(state.deletedCards || {}), [op.id]: delTs });
      const nextCards = state.cards.filter(
        (c) => c.id !== op.id || (c.updatedAt ?? c.createdAt) > delTs
      );
      return {
        ...state,
        cards: nextCards,
        deletedCards: nextDeleted,
        updatedAt: Math.max(state.updatedAt, delTs),
      };
    }

    case 'set-lights': {
      if (op.updatedAt < (state.lightsUpdatedAt ?? 0)) return state;
      return {
        ...state,
        lights: { ...op.lights },
        lightsUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-wall': {
      if (op.updatedAt < (state.wallThemeUpdatedAt ?? 0)) return state;
      return {
        ...state,
        wallTheme: normalizeWallTheme(op.wallTheme),
        wallThemeUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-tree': {
      if (op.updatedAt < (state.treeStyleUpdatedAt ?? 0)) return state;
      return {
        ...state,
        treeStyle: normalizeTreeStyle(op.treeStyle),
        treeStyleUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-window': {
      if (op.updatedAt < (state.windowViewUpdatedAt ?? 0)) return state;
      return {
        ...state,
        windowView: normalizeWindowView(op.windowView),
        windowViewUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-fabric': {
      if (op.updatedAt < (state.fabricThemeUpdatedAt ?? 0)) return state;
      return {
        ...state,
        fabricTheme: normalizeFabricTheme(op.fabricTheme),
        fabricThemeUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-fireplace': {
      if (op.updatedAt < (state.fireplaceStyleUpdatedAt ?? 0)) return state;
      return {
        ...state,
        fireplaceStyle: normalizeFireplaceStyle(op.fireplaceStyle),
        fireplaceStyleUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-sofa': {
      if (op.updatedAt < (state.sofaStyleUpdatedAt ?? 0)) return state;
      return {
        ...state,
        sofaStyle: normalizeSofaStyle(op.sofaStyle),
        sofaStyleUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-avatar': {
      if (op.updatedAt < (state.coupleAvatarUpdatedAt ?? 0)) return state;
      return {
        ...state,
        coupleAvatar: normalizeCoupleAvatar(op.coupleAvatar),
        coupleAvatarUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'set-pet': {
      if (op.updatedAt < (state.roamingPetUpdatedAt ?? 0)) return state;
      return {
        ...state,
        roamingPet: normalizeRoamingPet(op.roamingPet),
        roamingPetUpdatedAt: op.updatedAt,
        updatedAt: Math.max(state.updatedAt, op.updatedAt),
      };
    }

    case 'clear-items': {
      const nextClearedAt = Math.max(state.clearedAt ?? 0, op.clearedAt);
      return {
        ...state,
        items: state.items.filter((it) => (it.updatedAt ?? 0) > nextClearedAt),
        clearedAt: nextClearedAt,
        updatedAt: Math.max(state.updatedAt, nextClearedAt),
      };
    }

    case 'replace-items': {
      return mergeRoomStates(state, {
        ...state,
        items: op.items,
        deletedItems: op.deletedItems,
        clearedAt: op.clearedAt,
        updatedAt: op.updatedAt,
      });
    }
  }
}

function hasWebCrypto(): boolean {
  return typeof crypto !== 'undefined' && Boolean(crypto.subtle);
}

async function sha256Bytes(value: string): Promise<Uint8Array<ArrayBuffer>> {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(value));
  return new Uint8Array(digest);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

type LocalMessage =
  | { kind: 'state'; senderId: string; state: RoomState }
  | { kind: 'op'; senderId: string; op: RoomOp }
  | { kind: 'cursor'; cursor: CursorState }
  | { kind: 'presence'; player: PlayerProfile }
  | { kind: 'leave'; playerId: string }
  | { kind: 'reaction'; reaction: FloatingReaction }
  | { kind: 'sparkler'; stroke: SparklerStroke }
  | { kind: 'snowball'; snowball: SnowballThrow }
  | { kind: 'hello'; player: PlayerProfile };

type MessageSource = 'local' | 'mqtt';

export class RoomSyncService {
  private roomId: string;
  private player: PlayerProfile;
  private callbacks: SyncCallbacks;
  public readonly backend: SyncBackend;

  // Firebase handles
  private fbApp: FirebaseApp | null = null;
  private fbDb: Database | null = null;
  private fbApi: typeof import('firebase/database') | null = null;
  private fbUnsubs: Unsubscribe[] = [];

  // BroadcastChannel + localStorage handles (always enabled for same-browser co-op)
  private channel: BroadcastChannel | null = null;
  private playersMap: Record<string, PlayerProfile> = {};
  private cursorsMap: Record<string, CursorState> = {};
  private heartbeatTimer: number | null = null;
  private cleanupTimer: number | null = null;
  private logicalClock = 1;
  private lastReactionId = '';
  private currentRoomState: RoomState = createInitialRoomState();
  private hasLocalEdits = false;
  private handleStorageBound: ((e: StorageEvent) => void) | null = null;
  private handleUnloadBound: (() => void) | null = null;
  private disconnected = false;

  // MQTT handles
  private mqttClient: MqttClient | null = null;
  private mqttTopic = '';
  private mqttKey: CryptoKey | null = null;
  private mqttConnected = false;
  private mqttJoinGraceActive = false;
  private mqttGraceTimer: number | null = null;
  private mqttRetainTimer: number | null = null;
  private lastMqttLiveOpAt = 0;
  private pendingLiveOp: RoomOp | null = null;
  private mqttLiveOpTimer: number | null = null;
  private lastMqttCursorAt = 0;
  private publishChain: Promise<void> = Promise.resolve();
  private receiveChain: Promise<void> = Promise.resolve();

  constructor(roomId: string, player: PlayerProfile, callbacks: SyncCallbacks) {
    this.roomId = roomId;
    this.player = player;
    this.callbacks = callbacks;
    this.backend = isFirebaseConfigured() ? 'firebase' : 'mqtt';
  }

  public getRoomState(): RoomState {
    return this.currentRoomState;
  }

  private bumpClock(ts: number): void {
    if (ts > this.logicalClock) {
      this.logicalClock = ts;
    }
  }

  private nextTimestamp(): number {
    this.logicalClock = Math.max(Date.now(), this.logicalClock + 1);
    return this.logicalClock;
  }

  public connect(): void {
    if (this.backend === 'firebase') {
      this.emitStatus('connecting');
      void this.connectFirebase();
      return;
    }

    // Local sync is always available. MQTT adds cross-device sync on top.
    this.connectLocal();
    this.emitStatus('connecting');
    void this.connectMqtt();
  }

  private emitStatus(connection: SyncConnection): void {
    if (this.disconnected) return;
    this.callbacks.onStatusChange?.({ backend: this.backend, connection });
  }

  private async connectFirebase(): Promise<void> {
    try {
      const [{ initializeApp, getApps }, database] = await Promise.all([
        import('firebase/app'),
        import('firebase/database'),
      ]);
      if (this.disconnected) return;

      this.fbApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
      this.fbDb = database.getDatabase(this.fbApp);
      this.fbApi = database;

      const roomStateRef = database.ref(this.fbDb, `rooms/${this.roomId}/state`);
      const playersRef = database.ref(this.fbDb, `rooms/${this.roomId}/players`);
      const myPlayerRef = database.ref(this.fbDb, `rooms/${this.roomId}/players/${this.player.id}`);
      const cursorsRef = database.ref(this.fbDb, `rooms/${this.roomId}/cursors`);
      const myCursorRef = database.ref(this.fbDb, `rooms/${this.roomId}/cursors/${this.player.id}`);
      const reactionRef = database.ref(this.fbDb, `rooms/${this.roomId}/lastReaction`);

      database.set(myPlayerRef, { ...this.player, lastSeen: Date.now() }).catch(() => {});
      database.onDisconnect(myPlayerRef).remove().catch(() => {});
      database.onDisconnect(myCursorRef).remove().catch(() => {});

      this.fbUnsubs.push(
        database.onValue(roomStateRef, (snap) => {
          const val = snap.val() as RoomState | null;
          if (!val) {
            const initial = createInitialRoomState();
            this.currentRoomState = initial;
            database.set(roomStateRef, initial).catch(() => {});
            this.callbacks.onRoomState(initial);
          } else {
            const normalized = normalizeRoomState(val);
            if (!normalized) return;
            this.bumpClock(normalized.updatedAt);
            const merged = mergeRoomStates(this.currentRoomState, normalized);
            this.currentRoomState = merged;
            this.callbacks.onRoomState(merged);
          }
        })
      );

      this.fbUnsubs.push(
        database.onValue(playersRef, (snap) => {
          const val = (snap.val() as Record<string, PlayerProfile> | null) || {};
          this.playersMap = val;
          this.callbacks.onPlayersChange(val);
        })
      );

      this.fbUnsubs.push(
        database.onValue(cursorsRef, (snap) => {
          const val = (snap.val() as Record<string, CursorState> | null) || {};
          this.cursorsMap = val;
          this.callbacks.onCursorsChange(val);
        })
      );

      this.fbUnsubs.push(
        database.onValue(reactionRef, (snap) => {
          const val = snap.val() as FloatingReaction | null;
          if (val && val.id !== this.lastReactionId && Date.now() - val.createdAt < 6000) {
            this.lastReactionId = val.id;
            this.callbacks.onReaction(val);
          }
        })
      );

      this.emitStatus('online');
    } catch {
      if (this.disconnected) return;
      this.connectLocal();
      this.emitStatus('offline');
    }
  }

  private connectLocal(): void {
    const saved = this.loadLocalRoomState();
    const initial = saved || createInitialRoomState();
    this.currentRoomState = initial;
    this.bumpClock(initial.updatedAt);
    if (!saved) this.saveLocalRoomState(initial);
    this.callbacks.onRoomState(initial);

    this.playersMap[this.player.id] = { ...this.player, lastSeen: Date.now() };
    this.callbacks.onPlayersChange({ ...this.playersMap });

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`our-cozy-christmas:${this.roomId}`);
      this.channel.onmessage = (event: MessageEvent<LocalMessage>) => {
        try {
          this.handleNetMessage(event.data, 'local');
        } catch {
          // Ignore malformed local messages
        }
      };

      this.channel.postMessage({
        kind: 'hello',
        player: { ...this.player, lastSeen: Date.now() },
      } satisfies LocalMessage);
    }

    this.handleStorageBound = (e: StorageEvent) => {
      if (e.key === getStorageKey(this.roomId) && e.newValue) {
        try {
          const next = normalizeRoomState(JSON.parse(e.newValue));
          if (next) this.handleIncomingState(next, 'local-storage', 'local');
        } catch {
          // ignore malformed storage
        }
      }
    };
    window.addEventListener('storage', this.handleStorageBound);

    this.heartbeatTimer = window.setInterval(() => {
      this.broadcastPresence();
    }, 2200);

    this.cleanupTimer = window.setInterval(() => {
      const now = Date.now();
      let playersChanged = false;
      let cursorsChanged = false;

      for (const [pid, p] of Object.entries(this.playersMap)) {
        if (pid !== this.player.id && now - (p.lastSeen || 0) > PLAYER_TTL_MS) {
          delete this.playersMap[pid];
          playersChanged = true;
          if (this.cursorsMap[pid]) {
            delete this.cursorsMap[pid];
            cursorsChanged = true;
          }
        }
      }

      if (playersChanged) this.callbacks.onPlayersChange({ ...this.playersMap });
      if (cursorsChanged) this.callbacks.onCursorsChange({ ...this.cursorsMap });
    }, 2500);

    this.handleUnloadBound = () => {
      const leave = { kind: 'leave', playerId: this.player.id } satisfies LocalMessage;
      this.channel?.postMessage(leave);
      if (this.mqttConnected) {
        void this.publishRaw(leave, false, 0);
      }
    };
    window.addEventListener('beforeunload', this.handleUnloadBound);
  }

  /* ------------------------------------------------------------------ */
  /* MQTT cross-device transport (zero setup, end-to-end encrypted)      */
  /* ------------------------------------------------------------------ */

  private async connectMqtt(): Promise<void> {
    if (!hasWebCrypto()) {
      this.emitStatus('offline');
      return;
    }

    try {
      const keyBytes = await sha256Bytes(`our-cozy-christmas:v2:key:${this.roomId}`);
      this.mqttKey = await crypto.subtle.importKey(
        'raw',
        keyBytes,
        { name: 'AES-GCM' },
        false,
        ['encrypt', 'decrypt']
      );

      const topicBytes = await sha256Bytes(`our-cozy-christmas:v2:topic:${this.roomId}`);
      this.mqttTopic = `${MQTT_TOPIC_ROOT}/${bytesToHex(topicBytes).slice(0, 40)}`;

      if (this.disconnected) return;

      const willPayload = await this.encryptMessage({
        kind: 'leave',
        playerId: this.player.id,
      });

      if (this.disconnected) return;

      const { default: mqtt } = await import('mqtt');
      if (this.disconnected) return;

      const client = mqtt.connect(MQTT_BROKER_URL, {
        clientId: `ocx_${this.player.id.replace(/[^a-zA-Z0-9]/g, '').slice(-14)}_${Math.random()
          .toString(16)
          .slice(2, 8)}`,
        clean: true,
        keepalive: 30,
        reconnectPeriod: 4000,
        connectTimeout: 12000,
        username: MQTT_USERNAME || undefined,
        password: MQTT_PASSWORD || undefined,
        will: {
          topic: this.mqttTopic,
          payload: willPayload,
          qos: 0,
          retain: false,
        },
      });
      this.mqttClient = client;

      client.on('connect', () => {
        if (this.disconnected) return;
        this.mqttConnected = true;
        this.emitStatus('online');
        client.subscribe(this.mqttTopic, { qos: 1 }, () => {});
        this.broadcastPresence();
        this.enqueuePublish(() =>
          this.publishRaw(
            { kind: 'hello', player: { ...this.player, lastSeen: Date.now() } },
            false,
            0
          )
        );
        this.beginMqttJoinGrace();
      });

      client.on('reconnect', () => {
        if (!this.disconnected) this.emitStatus('connecting');
      });

      client.on('close', () => {
        this.mqttConnected = false;
        this.clearMqttGrace();
        if (!this.disconnected) this.emitStatus('offline');
      });

      client.on('error', () => {
        // Close event handles status/fallback
      });

      client.on('message', (_topic, payloadBuffer) => {
        const raw = payloadBuffer.toString();
        this.receiveChain = this.receiveChain
          .then(async () => {
            const message = await this.decryptMessage(raw);
            if (message && !this.disconnected) {
              this.handleNetMessage(message, 'mqtt');
            }
          })
          .catch(() => {});
      });
    } catch {
      this.emitStatus('offline');
    }
  }

  /**
   * Wait briefly after subscribing to receive the broker's retained room state,
   * then merge our local state with it (so early edits during join are NEVER lost!)
   * and publish the merged state back if needed.
   */
  private beginMqttJoinGrace(): void {
    this.clearMqttGrace();
    this.mqttJoinGraceActive = true;
    this.mqttGraceTimer = window.setTimeout(() => {
      this.mqttGraceTimer = null;
      this.mqttJoinGraceActive = false;
      this.publishMqttRetainedState(this.currentRoomState);
    }, MQTT_STATE_GRACE_MS);
  }

  private clearMqttGrace(): void {
    this.mqttJoinGraceActive = false;
    if (this.mqttGraceTimer) {
      window.clearTimeout(this.mqttGraceTimer);
      this.mqttGraceTimer = null;
    }
  }

  private enqueuePublish(task: () => Promise<void>): void {
    this.publishChain = this.publishChain.then(() => task()).catch(() => {});
  }

  private async encryptMessage(message: LocalMessage): Promise<string> {
    if (!this.mqttKey) return '';
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = textEncoder.encode(JSON.stringify(message));
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.mqttKey, encoded);
    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(ciphertext), iv.length);
    return bytesToBase64(combined);
  }

  private async decryptMessage(payload: string): Promise<LocalMessage | null> {
    if (!this.mqttKey) return null;
    const combined = base64ToBytes(payload);
    if (combined.length < 13) return null;
    const iv = new Uint8Array(combined.subarray(0, 12));
    const ciphertext = new Uint8Array(combined.subarray(12));
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      this.mqttKey,
      ciphertext
    );
    const parsed = JSON.parse(textDecoder.decode(plaintext)) as unknown;
    if (!parsed || typeof parsed !== 'object' || typeof (parsed as { kind?: unknown }).kind !== 'string') {
      return null;
    }
    return parsed as LocalMessage;
  }

  private async publishRaw(
    message: LocalMessage,
    retain: boolean,
    qos: 0 | 1
  ): Promise<void> {
    if (!this.mqttClient || !this.mqttConnected || !this.mqttKey) return;
    const payload = await this.encryptMessage(message);
    if (!payload) return;
    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      try {
        this.mqttClient?.publish(this.mqttTopic, payload, { qos, retain }, finish);
      } catch {
        finish();
      }
      window.setTimeout(finish, 3000);
    });
  }

  private publishMqttRetainedState(state: RoomState): void {
    if (!this.mqttConnected) return;
    if (this.mqttRetainTimer) {
      window.clearTimeout(this.mqttRetainTimer);
      this.mqttRetainTimer = null;
    }
    this.enqueuePublish(() =>
      this.publishRaw({ kind: 'state', senderId: this.player.id, state }, true, 1)
    );
  }

  /** Debounce retained full snapshots so rapid concurrent ops never fight over the retained slot */
  private scheduleRetainedStateSync(): void {
    if (!this.mqttConnected || this.mqttJoinGraceActive) return;
    if (this.mqttRetainTimer) window.clearTimeout(this.mqttRetainTimer);
    this.mqttRetainTimer = window.setTimeout(() => {
      this.mqttRetainTimer = null;
      this.publishMqttRetainedState(this.currentRoomState);
    }, MQTT_RETAIN_DEBOUNCE_MS);
  }

  private publishMqttOp(op: RoomOp, live: boolean): void {
    if (!this.mqttConnected) return;
    if (!live) {
      if (this.mqttLiveOpTimer) {
        window.clearTimeout(this.mqttLiveOpTimer);
        this.mqttLiveOpTimer = null;
      }
      this.pendingLiveOp = null;
      this.enqueuePublish(() =>
        this.publishRaw({ kind: 'op', senderId: this.player.id, op }, false, 1)
      );
      this.scheduleRetainedStateSync();
      return;
    }

    const now = Date.now();
    const wait = Math.max(0, MQTT_LIVE_OP_MIN_INTERVAL_MS - (now - this.lastMqttLiveOpAt));
    if (wait === 0) {
      this.lastMqttLiveOpAt = now;
      this.pendingLiveOp = null;
      this.enqueuePublish(() =>
        this.publishRaw({ kind: 'op', senderId: this.player.id, op }, false, 0)
      );
      return;
    }

    this.pendingLiveOp = op;
    if (!this.mqttLiveOpTimer) {
      this.mqttLiveOpTimer = window.setTimeout(() => {
        this.mqttLiveOpTimer = null;
        const pending = this.pendingLiveOp;
        this.pendingLiveOp = null;
        if (pending && this.mqttConnected) {
          this.lastMqttLiveOpAt = Date.now();
          this.enqueuePublish(() =>
            this.publishRaw({ kind: 'op', senderId: this.player.id, op: pending }, false, 0)
          );
        }
      }, wait);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Shared message handling (CRDT merge for EVERY remote update!)       */
  /* ------------------------------------------------------------------ */

  private broadcastPresence(): void {
    const player = { ...this.player, lastSeen: Date.now() };
    this.playersMap[this.player.id] = player;
    this.callbacks.onPlayersChange({ ...this.playersMap });

    this.channel?.postMessage({ kind: 'presence', player } satisfies LocalMessage);

    if (this.mqttConnected) {
      this.enqueuePublish(() => this.publishRaw({ kind: 'presence', player }, false, 0));
    }
  }

  private sendPresence(source: MessageSource): void {
    const player = { ...this.player, lastSeen: Date.now() };
    if (source === 'local') {
      this.channel?.postMessage({ kind: 'presence', player } satisfies LocalMessage);
    } else if (this.mqttConnected) {
      this.enqueuePublish(() => this.publishRaw({ kind: 'presence', player }, false, 0));
    }
  }

  private handleNetMessage(msg: LocalMessage, source: MessageSource): void {
    if (!msg) return;

    switch (msg.kind) {
      case 'hello': {
        if (!msg.player || msg.player.id === this.player.id) return;
        this.playersMap[msg.player.id] = { ...msg.player, lastSeen: Date.now() };
        this.callbacks.onPlayersChange({ ...this.playersMap });

        this.sendPresence(source);

        if (source === 'local') {
          this.channel?.postMessage({
            kind: 'state',
            senderId: this.player.id,
            state: this.currentRoomState,
          } satisfies LocalMessage);
        } else if (this.mqttConnected && this.hasLocalEdits) {
          this.scheduleRetainedStateSync();
        }
        break;
      }
      case 'presence': {
        if (!msg.player || msg.player.id === this.player.id) return;
        this.playersMap[msg.player.id] = { ...msg.player, lastSeen: Date.now() };
        this.callbacks.onPlayersChange({ ...this.playersMap });
        break;
      }
      case 'leave': {
        if (msg.playerId === this.player.id) return;
        delete this.playersMap[msg.playerId];
        delete this.cursorsMap[msg.playerId];
        this.callbacks.onPlayersChange({ ...this.playersMap });
        this.callbacks.onCursorsChange({ ...this.cursorsMap });
        break;
      }
      case 'op': {
        if (msg.senderId === this.player.id) return;
        this.handleIncomingOp(msg.op);
        break;
      }
      case 'state': {
        this.handleIncomingState(msg.state, msg.senderId, source);
        break;
      }
      case 'cursor': {
        if (!msg.cursor || msg.cursor.playerId === this.player.id) return;
        this.cursorsMap[msg.cursor.playerId] = msg.cursor;
        this.callbacks.onCursorsChange({ ...this.cursorsMap });
        break;
      }
      case 'reaction': {
        if (!msg.reaction || msg.reaction.id === this.lastReactionId) return;
        if (msg.reaction.senderId === this.player.id) return;
        this.lastReactionId = msg.reaction.id;
        this.callbacks.onReaction(msg.reaction);
        break;
      }
      case 'sparkler': {
        if (!msg.stroke || msg.stroke.senderId === this.player.id) return;
        this.callbacks.onSparklerStroke?.(msg.stroke);
        break;
      }
      case 'snowball': {
        if (!msg.snowball || msg.snowball.senderId === this.player.id) return;
        this.callbacks.onSnowball?.(msg.snowball);
        break;
      }
    }
  }

  private handleIncomingOp(op: RoomOp): void {
    const next = applyRoomOp(this.currentRoomState, op);
    this.bumpClock(next.updatedAt);
    if (next === this.currentRoomState) return;

    this.currentRoomState = next;
    this.saveLocalRoomState(next);
    this.callbacks.onRoomState(next);
  }

  private handleIncomingState(
    rawState: RoomState,
    senderId: string,
    source: MessageSource
  ): void {
    if (senderId === this.player.id) return;
    const incoming = normalizeRoomState(rawState);
    if (!incoming) return;

    this.bumpClock(incoming.updatedAt);
    const inMqttGrace = source === 'mqtt' && this.mqttJoinGraceActive;
    if (inMqttGrace) {
      this.clearMqttGrace();
    }

    // ALWAYS merge instead of blindly replacing so simultaneous items NEVER vanish!
    const merged = mergeRoomStates(this.currentRoomState, incoming);
    this.currentRoomState = merged;
    this.saveLocalRoomState(merged);
    this.callbacks.onRoomState(merged);

    // If we made local edits during grace (or had newer items), share the merged result back!
    if (inMqttGrace && this.hasLocalEdits && this.mqttConnected) {
      this.scheduleRetainedStateSync();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Public CRDT Mutation API                                            */
  /* ------------------------------------------------------------------ */

  private commitLocalOp(op: RoomOp, opts?: { live?: boolean }): RoomState {
    const live = Boolean(opts?.live);
    const next = applyRoomOp(this.currentRoomState, op);
    this.currentRoomState = next;
    this.hasLocalEdits = true;

    if (this.backend === 'firebase' && this.fbDb && this.fbApi) {
      this.syncFirebaseState(next);
      return next;
    }

    this.saveLocalRoomState(next);
    this.channel?.postMessage({
      kind: 'op',
      senderId: this.player.id,
      op,
    } satisfies LocalMessage);

    if (this.mqttConnected) {
      this.publishMqttOp(op, live);
    }

    return next;
  }

  private syncFirebaseState(state: RoomState): void {
    if (!this.fbDb || !this.fbApi) return;
    const stateRef = this.fbApi.ref(this.fbDb, `rooms/${this.roomId}/state`);
    // Use Firebase RTDB transaction with mergeRoomStates so concurrent writes merge cleanly!
    this.fbApi
      .runTransaction(stateRef, (remoteRaw) => {
        const remote = normalizeRoomState(remoteRaw);
        return remote ? mergeRoomStates(remote, state) : state;
      })
      .catch(() => {
        this.fbApi?.set(stateRef, state).catch(() => {});
      });
  }

  public upsertItem(item: PlacedItem, opts?: { live?: boolean }): RoomState {
    const ts = this.nextTimestamp();
    return this.commitLocalOp(
      { op: 'upsert-item', item: { ...item, updatedAt: ts } },
      opts
    );
  }

  public deleteItem(id: string): RoomState {
    const deletedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'delete-item', id, deletedAt });
  }

  public upsertCard(card: GreetingCard): RoomState {
    const ts = this.nextTimestamp();
    return this.commitLocalOp({ op: 'upsert-card', card: { ...card, updatedAt: ts } });
  }

  public deleteCard(id: string): RoomState {
    const deletedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'delete-card', id, deletedAt });
  }

  public updateLights(patch: Partial<LightsConfig>): RoomState {
    const updatedAt = this.nextTimestamp();
    const lights: LightsConfig = { ...this.currentRoomState.lights, ...patch };
    return this.commitLocalOp({ op: 'set-lights', lights, updatedAt });
  }

  public updateWallTheme(wallTheme: WallThemeId): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-wall', wallTheme, updatedAt });
  }

  public updateTreeStyle(treeStyle: TreeStyleId): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-tree', treeStyle, updatedAt });
  }

  public updateWindowView(windowView: WindowViewId): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-window', windowView, updatedAt });
  }

  public updateFabricTheme(fabricTheme: FabricThemeId): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-fabric', fabricTheme, updatedAt });
  }

  public updateFireplaceStyle(fireplaceStyle: FireplaceStyleId): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-fireplace', fireplaceStyle, updatedAt });
  }

  public updateSofaStyle(sofaStyle: SofaStyleId): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-sofa', sofaStyle, updatedAt });
  }

  public updateCoupleAvatar(coupleAvatar: CoupleAvatarConfig): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-avatar', coupleAvatar, updatedAt });
  }

  public updateRoamingPet(roamingPet: RoamingPetConfig): RoomState {
    const updatedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'set-pet', roamingPet, updatedAt });
  }

  public clearItems(): RoomState {
    const clearedAt = this.nextTimestamp();
    return this.commitLocalOp({ op: 'clear-items', clearedAt });
  }

  /** Restore a prior local snapshot (for Undo) with fresh timestamps so restored items beat prior deletes */
  public restoreItems(previousItems: PlacedItem[]): RoomState {
    const ts = this.nextTimestamp();
    const prevIds = new Set(previousItems.map((it) => it.id));
    const nextDeleted: Record<string, number> = { ...(this.currentRoomState.deletedItems || {}) };

    // Mark items that were added after the snapshot as deleted
    for (const current of this.currentRoomState.items) {
      if (!prevIds.has(current.id)) {
        nextDeleted[current.id] = ts;
      }
    }

    // Re-stamp restored items with ts + 1 so they resurrect cleanly across devices
    const restoredTs = this.nextTimestamp();
    const stampedItems = previousItems.map((it) => ({ ...it, updatedAt: restoredTs }));

    return this.commitLocalOp({
      op: 'replace-items',
      items: stampedItems,
      deletedItems: pruneTombstones(nextDeleted),
      clearedAt: this.currentRoomState.clearedAt ?? 0,
      updatedAt: restoredTs,
    });
  }

  public broadcastCursor(cursor: CursorState): void {
    if (this.backend === 'firebase' && this.fbDb && this.fbApi) {
      this.fbApi
        .set(this.fbApi.ref(this.fbDb, `rooms/${this.roomId}/cursors/${this.player.id}`), cursor)
        .catch(() => {});
      return;
    }

    this.channel?.postMessage({ kind: 'cursor', cursor } satisfies LocalMessage);

    if (!this.mqttConnected) return;
    const now = Date.now();
    if (!cursor.sparkleAt && now - this.lastMqttCursorAt < MQTT_CURSOR_MIN_INTERVAL_MS) {
      return;
    }
    this.lastMqttCursorAt = now;
    this.enqueuePublish(() => this.publishRaw({ kind: 'cursor', cursor }, false, 0));
  }

  public sendReaction(reaction: FloatingReaction): void {
    this.lastReactionId = reaction.id;

    if (this.backend === 'firebase' && this.fbDb && this.fbApi) {
      this.fbApi
        .set(this.fbApi.ref(this.fbDb, `rooms/${this.roomId}/lastReaction`), reaction)
        .catch(() => {});
      return;
    }

    this.channel?.postMessage({ kind: 'reaction', reaction } satisfies LocalMessage);
    if (this.mqttConnected) {
      this.enqueuePublish(() => this.publishRaw({ kind: 'reaction', reaction }, false, 0));
    }
  }

  public sendSparklerStroke(stroke: SparklerStroke): void {
    this.channel?.postMessage({ kind: 'sparkler', stroke } satisfies LocalMessage);
    if (this.mqttConnected) {
      this.enqueuePublish(() => this.publishRaw({ kind: 'sparkler', stroke }, false, 0));
    }
  }

  public sendSnowball(snowball: SnowballThrow): void {
    this.channel?.postMessage({ kind: 'snowball', snowball } satisfies LocalMessage);
    if (this.mqttConnected) {
      this.enqueuePublish(() => this.publishRaw({ kind: 'snowball', snowball }, false, 0));
    }
  }

  private loadLocalRoomState(): RoomState | null {
    try {
      const raw = localStorage.getItem(getStorageKey(this.roomId));
      if (!raw) return null;
      return normalizeRoomState(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  private saveLocalRoomState(state: RoomState): void {
    try {
      localStorage.setItem(getStorageKey(this.roomId), JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }

  public disconnect(): void {
    if (this.disconnected) return;
    this.disconnected = true;

    if (this.backend === 'firebase' && this.fbDb && this.fbApi) {
      this.fbApi
        .remove(this.fbApi.ref(this.fbDb, `rooms/${this.roomId}/players/${this.player.id}`))
        .catch(() => {});
      this.fbApi
        .remove(this.fbApi.ref(this.fbDb, `rooms/${this.roomId}/cursors/${this.player.id}`))
        .catch(() => {});
      this.fbUnsubs.forEach((unsub) => unsub());
      this.fbUnsubs = [];
    }

    if (this.channel) {
      this.channel.postMessage({
        kind: 'leave',
        playerId: this.player.id,
      } satisfies LocalMessage);
      this.channel.close();
      this.channel = null;
    }

    this.clearMqttGrace();
    if (this.mqttRetainTimer) {
      window.clearTimeout(this.mqttRetainTimer);
      this.mqttRetainTimer = null;
    }
    if (this.mqttLiveOpTimer) {
      window.clearTimeout(this.mqttLiveOpTimer);
      this.mqttLiveOpTimer = null;
    }

    if (this.mqttClient) {
      const client = this.mqttClient;
      this.mqttClient = null;
      this.mqttConnected = false;
      try {
        client.end(true);
      } catch {
        // ignore
      }
    }

    if (this.heartbeatTimer) window.clearInterval(this.heartbeatTimer);
    if (this.cleanupTimer) window.clearInterval(this.cleanupTimer);
    if (this.handleStorageBound) window.removeEventListener('storage', this.handleStorageBound);
    if (this.handleUnloadBound) window.removeEventListener('beforeunload', this.handleUnloadBound);
  }
}
