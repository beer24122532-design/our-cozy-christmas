import type { FirebaseApp } from 'firebase/app';
import type { Database, Unsubscribe } from 'firebase/database';
import type { MqttClient } from 'mqtt';
import {
  CursorState,
  DEFAULT_LIGHTS,
  FloatingReaction,
  PlayerProfile,
  RoomState,
} from '../types';
import { createStarterItems } from '../data/catalog';

/**
 * Real-time multiplayer synchronization service.
 *
 * 1. If Firebase Realtime Database env vars are configured, connects to Firebase RTDB.
 * 2. Otherwise connects to a public MQTT broker over secure WebSockets, so two phones on
 *    different networks can decorate together with zero setup. Messages are encrypted
 *    end-to-end with a key derived from the room code (AES-GCM).
 * 3. In parallel, BroadcastChannel + localStorage keeps same-browser tabs in sync and
 *    provides an offline fallback if the online broker is unreachable.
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
const MQTT_STATE_GRACE_MS = 1800;
const MQTT_LIVE_STATE_MIN_INTERVAL_MS = 140;
const MQTT_CURSOR_MIN_INTERVAL_MS = 90;
const PLAYER_TTL_MS = 9000;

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
    updatedAt: Date.now(),
  };
}

function getStorageKey(roomId: string): string {
  return `our-cozy-christmas:room:${roomId}`;
}

function normalizeRoomState(value: unknown): RoomState | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<RoomState>;
  return {
    items: Array.isArray(raw.items) ? raw.items : Object.values(raw.items || {}),
    lights: { ...DEFAULT_LIGHTS, ...(raw.lights || {}) },
    cards: Array.isArray(raw.cards) ? raw.cards : Object.values(raw.cards || {}),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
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
  | { kind: 'cursor'; cursor: CursorState }
  | { kind: 'presence'; player: PlayerProfile }
  | { kind: 'leave'; playerId: string }
  | { kind: 'reaction'; reaction: FloatingReaction }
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
  private lastStateTimestamp = 0;
  private lastReactionId = '';
  private currentRoomState: RoomState | null = null;
  private handleStorageBound: ((e: StorageEvent) => void) | null = null;
  private handleUnloadBound: (() => void) | null = null;
  private disconnected = false;

  // MQTT handles
  private mqttClient: MqttClient | null = null;
  private mqttTopic = '';
  private mqttKey: CryptoKey | null = null;
  private mqttConnected = false;
  private mqttEverReceivedState = false;
  private mqttJoinGraceActive = false;
  private mqttGraceTimer: number | null = null;
  private mqttLiveFlushTimer: number | null = null;
  private pendingLiveState: RoomState | null = null;
  private pendingJoinState: RoomState | null = null;
  private lastMqttStatePublishedAt = 0;
  private lastMqttCursorAt = 0;
  private publishChain: Promise<void> = Promise.resolve();
  private receiveChain: Promise<void> = Promise.resolve();

  constructor(roomId: string, player: PlayerProfile, callbacks: SyncCallbacks) {
    this.roomId = roomId;
    this.player = player;
    this.callbacks = callbacks;
    this.backend = isFirebaseConfigured() ? 'firebase' : 'mqtt';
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
      // Load Firebase only when credentials are configured, keeping the first paint light.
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

      // Register presence with auto-cleanup on disconnect
      database.set(myPlayerRef, { ...this.player, lastSeen: Date.now() }).catch(() => {});
      database.onDisconnect(myPlayerRef).remove().catch(() => {});
      database.onDisconnect(myCursorRef).remove().catch(() => {});

      this.fbUnsubs.push(
        database.onValue(roomStateRef, (snap) => {
          const val = snap.val() as RoomState | null;
          if (!val) {
            const initial = createInitialRoomState();
            database.set(roomStateRef, initial).catch(() => {});
            this.currentRoomState = initial;
            this.lastStateTimestamp = initial.updatedAt;
            this.callbacks.onRoomState(initial);
          } else {
            const normalized = normalizeRoomState(val);
            if (!normalized) return;
            this.currentRoomState = normalized;
            this.lastStateTimestamp = normalized.updatedAt;
            this.callbacks.onRoomState(normalized);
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
      // Fallback cleanly to same-device sync if Firebase init fails
      if (this.disconnected) return;
      this.connectLocal();
      this.emitStatus('offline');
    }
  }

  private connectLocal(): void {
    const saved = this.loadLocalRoomState();
    const initial = saved || createInitialRoomState();
    this.currentRoomState = initial;
    this.lastStateTimestamp = saved ? saved.updatedAt : initial.updatedAt;
    if (!saved) this.saveLocalRoomState(initial);
    this.callbacks.onRoomState(initial);

    // Track our own presence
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

      // Greet any already-open tabs in the same room
      this.channel.postMessage({
        kind: 'hello',
        player: { ...this.player, lastSeen: Date.now() },
      } satisfies LocalMessage);
    }

    // Cross-tab fallback via storage events
    this.handleStorageBound = (e: StorageEvent) => {
      if (e.key === getStorageKey(this.roomId) && e.newValue) {
        try {
          const next = normalizeRoomState(JSON.parse(e.newValue));
          if (next) this.handleState(next, 'local-storage', 'local');
        } catch {
          // ignore malformed storage
        }
      }
    };
    window.addEventListener('storage', this.handleStorageBound);

    // Periodic presence heartbeat
    this.heartbeatTimer = window.setInterval(() => {
      this.broadcastPresence();
    }, 2200);

    // Expire stale disconnected tabs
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

      // Encrypted last-will lets the partner see us leave even if the tab closes abruptly.
      const willPayload = await this.encryptMessage({
        kind: 'leave',
        playerId: this.player.id,
      });

      if (this.disconnected) return;

      // mqtt is only downloaded after someone enters a room.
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
        // The close event above handles status/fallback messaging.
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
   * After subscribing, wait briefly for a retained room state from the broker.
   * If none arrives, publish our local starter/offline state as the room state.
   * This prevents a fresh device from overwriting an already-decorated room.
   */
  private beginMqttJoinGrace(): void {
    this.clearMqttGrace();
    this.pendingJoinState = null;
    this.mqttJoinGraceActive = true;
    this.mqttGraceTimer = window.setTimeout(() => {
      this.mqttGraceTimer = null;
      this.mqttJoinGraceActive = false;
      const stateToPublish = this.pendingJoinState || this.currentRoomState;
      this.pendingJoinState = null;
      if (stateToPublish) this.publishMqttState(stateToPublish);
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

  private publishMqttState(state: RoomState): void {
    if (!this.mqttConnected) return;
    this.lastMqttStatePublishedAt = Date.now();
    this.pendingLiveState = null;
    if (this.mqttLiveFlushTimer) {
      window.clearTimeout(this.mqttLiveFlushTimer);
      this.mqttLiveFlushTimer = null;
    }
    this.enqueuePublish(() =>
      this.publishRaw(
        { kind: 'state', senderId: this.player.id, state },
        true,
        1
      )
    );
  }

  private scheduleLiveMqttState(state: RoomState): void {
    if (!this.mqttConnected) return;
    this.pendingLiveState = state;
    const elapsed = Date.now() - this.lastMqttStatePublishedAt;
    const wait = Math.max(0, MQTT_LIVE_STATE_MIN_INTERVAL_MS - elapsed);

    if (wait === 0) {
      this.publishMqttState(state);
      return;
    }

    if (!this.mqttLiveFlushTimer) {
      this.mqttLiveFlushTimer = window.setTimeout(() => {
        this.mqttLiveFlushTimer = null;
        const pending = this.pendingLiveState;
        this.pendingLiveState = null;
        if (pending) this.publishMqttState(pending);
      }, wait);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Shared message handling                                             */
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

        if (source === 'local' && this.currentRoomState) {
          this.channel?.postMessage({
            kind: 'state',
            senderId: this.player.id,
            state: this.currentRoomState,
          } satisfies LocalMessage);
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
      case 'state': {
        this.handleState(msg.state, msg.senderId, source);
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
    }
  }

  private handleState(
    rawState: RoomState,
    senderId: string,
    source: MessageSource
  ): void {
    if (source === 'mqtt' && senderId === this.player.id) return;
    const next = normalizeRoomState(rawState);
    if (!next) return;

    const inMqttGrace = source === 'mqtt' && this.mqttJoinGraceActive;
    let accept: boolean;

    if (inMqttGrace) {
      // The first state seen after subscribing is the room's retained truth.
      accept = !this.mqttEverReceivedState || next.updatedAt >= this.lastStateTimestamp;
      this.clearMqttGrace();
      this.pendingJoinState = null;
      if (accept) this.mqttEverReceivedState = true;
    } else {
      accept = next.updatedAt >= this.lastStateTimestamp;
    }

    if (!accept) {
      // We kept a newer local state; make sure the room gets it after the grace check.
      if (inMqttGrace && this.mqttConnected) {
        this.publishMqttState(this.currentRoomState || next);
      }
      return;
    }

    this.lastStateTimestamp = next.updatedAt;
    this.currentRoomState = next;
    this.saveLocalRoomState(next);
    this.callbacks.onRoomState(next);
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  public updateRoomState(state: RoomState, opts?: { live?: boolean }): void {
    // Lamport-style timestamp: always move forward, even if the two phones' clocks
    // disagree, so a device with a slow clock can never have its edits ignored.
    const timestamp = Math.max(Date.now(), this.lastStateTimestamp + 1);
    const stamped: RoomState = { ...state, updatedAt: timestamp };
    this.currentRoomState = stamped;
    this.lastStateTimestamp = timestamp;

    if (this.backend === 'firebase' && this.fbDb && this.fbApi) {
      this.fbApi
        .set(this.fbApi.ref(this.fbDb, `rooms/${this.roomId}/state`), stamped)
        .catch(() => {});
      return;
    }

    this.saveLocalRoomState(stamped);
    this.channel?.postMessage({
      kind: 'state',
      senderId: this.player.id,
      state: stamped,
    } satisfies LocalMessage);

    if (!this.mqttConnected) return;

    // Wait for the retained room state before publishing during the initial join.
    if (this.mqttJoinGraceActive) {
      this.pendingJoinState = stamped;
      return;
    }

    if (opts?.live) {
      this.scheduleLiveMqttState(stamped);
    } else {
      this.publishMqttState(stamped);
    }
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
    if (this.mqttLiveFlushTimer) {
      window.clearTimeout(this.mqttLiveFlushTimer);
      this.mqttLiveFlushTimer = null;
    }

    if (this.mqttClient) {
      const client = this.mqttClient;
      this.mqttClient = null;
      this.mqttConnected = false;
      try {
        // Force-close so the broker publishes our encrypted last-will "leave" message.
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
