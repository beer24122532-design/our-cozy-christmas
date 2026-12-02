import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CanvasPlayMode,
  CoupleAvatarConfig,
  CURSOR_COLOR_META,
  CursorColor,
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
  FIREPLACE_STYLES,
  FireplaceStyleId,
  FloatingReaction,
  GreetingCard,
  InteractiveBubble,
  ItemType,
  LightsConfig,
  PlacedItem,
  PlayerProfile,
  RoamingPetConfig,
  RoomState,
  SnowballThrow,
  SOFA_STYLES,
  SofaStyleId,
  SparkleBurst,
  SparklerStroke,
  TabId,
  TREE_STYLE_MAP,
  TreeStyleId,
  WALL_THEME_MAP,
  WALL_THEMES,
  WallThemeId,
  WINDOW_VIEWS,
  WindowViewId,
} from './types';
import { getSmartDropPosition } from './data/catalog';
import {
  createInitialRoomState,
  generateRoomCode,
  normalizeRoomCode,
  RoomSyncService,
} from './services/syncService';
import type { SyncStatus } from './services/syncService';
import { soundEngine } from './services/soundEngine';
import {
  CameraIcon,
  DecorationSVG,
  LetterPillIcon,
  LinkPillIcon,
  MiniTreeIcon,
  SettingsIcon,
  SoundIcon,
} from './components/HandDrawnSVGs';
import { RoomCanvas } from './components/RoomCanvas';
import { DecorationDrawer } from './components/DecorationDrawer';
import { OnboardingModal } from './components/OnboardingModal';
import { CardModal } from './components/CardModal';
import { EnvelopeViewer } from './components/EnvelopeViewer';
import { PolaroidExport } from './components/PolaroidExport';
import { AvatarModal } from './components/AvatarModal';
import { CookieDecoratorModal } from './components/CookieDecoratorModal';
import { useDemoPartner } from './hooks/useDemoPartner';

/** Resize an uploaded local photo into a compact 180x180 square data URL for hanging Polaroid / Frame sync */
function resizeImageFileToSquareDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 180;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getInitialRoomParam(): string | null {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('room');
  return code ? normalizeRoomCode(code) : null;
}

interface ActiveDrawerDrag {
  type: ItemType;
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
}

export default function App() {
  const [invitedRoomId] = useState<string | null>(() => getInitialRoomParam());
  const [roomId, setRoomId] = useState<string | null>(null);
  const [myPlayer, setMyPlayer] = useState<PlayerProfile | null>(null);

  const [roomState, setRoomState] = useState<RoomState>(() => createInitialRoomState());
  const [historyStack, setHistoryStack] = useState<PlacedItem[][]>([]);

  const [players, setPlayers] = useState<Record<string, PlayerProfile>>({});
  const [remoteCursors, setRemoteCursors] = useState<Record<string, CursorState>>({});
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    backend: 'local',
    connection: 'connecting',
  });
  const [demoPlayer, setDemoPlayer] = useState<PlayerProfile | null>(null);
  const [demoCursor, setDemoCursor] = useState<CursorState | null>(null);
  const [demoMode, setDemoMode] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<TabId>('ornaments');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [musicVolume, setMusicVolume] = useState<number>(() => soundEngine.getMusicVolume());
  const [showVolumePopover, setShowVolumePopover] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals & Popovers
  const [showCardComposer, setShowCardComposer] = useState(false);
  const [viewingCard, setViewingCard] = useState<GreetingCard | null>(null);
  const [showPolaroidExport, setShowPolaroidExport] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showCookieModal, setShowCookieModal] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Visual effects & lively room interactivity
  const [sparkles, setSparkles] = useState<SparkleBurst[]>([]);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [bubbles, setBubbles] = useState<InteractiveBubble[]>([]);
  const [sparklerStrokes, setSparklerStrokes] = useState<SparklerStroke[]>([]);
  const [snowballs, setSnowballs] = useState<SnowballThrow[]>([]);
  const [playMode, setPlayMode] = useState<CanvasPlayMode>('decorate');
  const [sparklerColor, setSparklerColor] = useState<string>('#FFD166');
  const [shakeTick, setShakeTick] = useState<number>(0);
  const [fireBoosted, setFireBoosted] = useState(false);
  const fireTimerRef = useRef<number | null>(null);

  // Active drawer drag state (floating preview under finger/cursor)
  const [drawerDrag, setDrawerDrag] = useState<ActiveDrawerDrag | null>(null);
  const drawerDragRef = useRef<ActiveDrawerDrag | null>(null);
  const isDraggingDrawer = drawerDrag !== null;

  // Track which placed item the local player is mid-drag on, so partner updates never snap it back!
  const activeDragItemIdRef = useRef<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const syncRef = useRef<RoomSyncService | null>(null);
  const roomStateRef = useRef<RoomState>(roomState);
  roomStateRef.current = roomState;

  const lastCursorSentRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const volumePopoverTimerRef = useRef<number | null>(null);
  const photoTargetIdRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bumpVolumePopover = useCallback(() => {
    setShowVolumePopover(true);
    setShowSettingsMenu(false);
    if (volumePopoverTimerRef.current) window.clearTimeout(volumePopoverTimerRef.current);
    volumePopoverTimerRef.current = window.setTimeout(() => {
      setShowVolumePopover(false);
    }, 2800);
  }, []);

  const handleSetMusicVolume = useCallback(
    (nextVol: number, showPopover = true) => {
      const applied = soundEngine.setMusicVolume(nextVol);
      setMusicVolume(applied);
      setMuted(soundEngine.isMuted());
      if (showPopover) bumpVolumePopover();
    },
    [bumpVolumePopover]
  );

  const handleAdjustMusicVolume = useCallback(
    (delta: number) => {
      soundEngine.playPop(delta < 0 ? 520 : 660);
      const applied = soundEngine.adjustMusicVolume(delta);
      setMusicVolume(applied);
      setMuted(soundEngine.isMuted());
      bumpVolumePopover();
    },
    [bumpVolumePopover]
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
    setMusicVolume(soundEngine.getMusicVolume());
    bumpVolumePopover();
  }, [bumpVolumePopover]);

  // Unlock cozy Web Audio on first user interaction anywhere in the app
  useEffect(() => {
    const unlockOnce = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  const spawnSparkle = useCallback((x: number, y: number) => {
    const id = `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setSparkles((prev) => [...prev.slice(-10), { id, x, y, createdAt: Date.now() }]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== id));
    }, 850);
  }, []);

  const spawnReactionVisual = useCallback((reaction: FloatingReaction) => {
    setReactions((prev) => [...prev.slice(-14), reaction]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== reaction.id));
    }, 2400);
  }, []);

  const spawnBubble = useCallback((x: number, y: number, text: string) => {
    const id = `bb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setBubbles((prev) => [...prev.slice(-6), { id, x, y, text, createdAt: Date.now() }]);
    window.setTimeout(() => {
      setBubbles((prev) => prev.filter((b) => b.id !== id));
    }, 1900);
  }, []);

  const addSparklerVisual = useCallback((stroke: SparklerStroke) => {
    setSparklerStrokes((prev) => [...prev.slice(-12), stroke]);
    window.setTimeout(() => {
      setSparklerStrokes((prev) => prev.filter((s) => s.id !== stroke.id));
    }, 4300);
  }, []);

  const addSnowballVisual = useCallback(
    (sb: SnowballThrow, hitPartner: boolean) => {
      setSnowballs((prev) => [...prev.slice(-8), sb]);
      window.setTimeout(() => {
        soundEngine.playPop(hitPartner ? 420 : 560);
        spawnSparkle(sb.toX, sb.toY);
        if (hitPartner) {
          setShakeTick((n) => n + 1);
          spawnBubble(sb.toX, sb.toY - 4, `❄️ โดนบอลหิมะจาก ${sb.senderName}! ⛄`);
        }
      }, 360);
      window.setTimeout(() => {
        setSnowballs((prev) => prev.filter((item) => item.id !== sb.id));
      }, 1450);
    },
    [spawnSparkle, spawnBubble]
  );

  const pushUndoSnapshot = useCallback(() => {
    setHistoryStack((h) => [...h.slice(-19), roomStateRef.current.items]);
  }, []);

  // Connect real-time CRDT multiplayer sync once player enters a room
  useEffect(() => {
    if (!roomId || !myPlayer) return;

    const service = new RoomSyncService(roomId, myPlayer, {
      onRoomState: (incoming) => {
        setRoomState((prev) => {
          const draggingId = activeDragItemIdRef.current;
          if (!draggingId) return incoming;
          // Preserve the local user's actively dragged item position while merging all partner updates!
          const localDragged = prev.items.find((it) => it.id === draggingId);
          if (!localDragged) return incoming;
          const existsInIncoming = incoming.items.some((it) => it.id === draggingId);
          const mergedItems = existsInIncoming
            ? incoming.items.map((it) =>
                it.id === draggingId ? { ...it, x: localDragged.x, y: localDragged.y } : it
              )
            : [...incoming.items, localDragged];
          return { ...incoming, items: mergedItems };
        });
      },
      onPlayersChange: (nextPlayers) => {
        setPlayers(nextPlayers);
      },
      onCursorsChange: (nextCursors) => {
        setRemoteCursors(nextCursors);
      },
      onReaction: (reaction) => {
        soundEngine.playPop(740);
        spawnReactionVisual(reaction);
      },
      onSparklerStroke: (stroke) => {
        soundEngine.playSparkle();
        addSparklerVisual(stroke);
      },
      onSnowball: (sb) => {
        addSnowballVisual(sb, true);
      },
      onStatusChange: setSyncStatus,
    });

    syncRef.current = service;
    service.connect();

    return () => {
      service.disconnect();
      syncRef.current = null;
    };
  }, [roomId, myPlayer, spawnReactionVisual, addSparklerVisual, addSnowballVisual]);

  // Identify connected real partner(s)
  const realPartners = useMemo(() => {
    if (!myPlayer) return [];
    return Object.values(players).filter((p) => p.id !== myPlayer.id);
  }, [players, myPlayer]);

  const activePartner: PlayerProfile | null = realPartners[0] || demoPlayer;

  // Demo AI Partner controller (auto-pauses cleanly if a real partner joins!)
  useDemoPartner({
    enabled: Boolean(roomId && myPlayer && demoMode),
    roomId: roomId || '',
    myName: myPlayer?.name || 'คุณ',
    hasRealPartner: realPartners.length > 0,
    onDemoCursor: setDemoCursor,
    onDemoPlayer: setDemoPlayer,
    onPlaceItem: (item) => {
      soundEngine.playChime();
      const next = syncRef.current?.upsertItem(item);
      if (next) setRoomState(next);
    },
    onSendDemoCard: (card) => {
      soundEngine.playPaperRustle();
      const next = syncRef.current?.upsertCard(card);
      if (next) setRoomState(next);
      showToast('แฟน 💖 แอบวางการ์ดลับไว้ใต้ต้นคริสต์มาส! 💌');
    },
    onSendReaction: (reaction) => {
      soundEngine.playPop(760);
      spawnReactionVisual(reaction);
    },
    onSparkle: spawnSparkle,
  });

  // Combine remote real partner cursors + optional demo cursor
  const partnerCursors = useMemo(() => {
    const list = Object.values(remoteCursors).filter(
      (c) => myPlayer && c.playerId !== myPlayer.id && Date.now() - c.updatedAt < 10000
    );
    if (demoCursor && realPartners.length === 0) {
      list.push(demoCursor);
    }
    return list;
  }, [remoteCursors, demoCursor, myPlayer, realPartners.length]);

  // Throttled live cursor broadcaster (~30fps)
  const broadcastMyCursor = useCallback(
    (
      x: number,
      y: number,
      isDragging = false,
      draggingType: ItemType | null = null,
      forceSparkle = false
    ) => {
      if (!myPlayer || !syncRef.current) return;
      const now = Date.now();
      if (!forceSparkle && now - lastCursorSentRef.current < 33) return;
      lastCursorSentRef.current = now;

      syncRef.current.broadcastCursor({
        playerId: myPlayer.id,
        name: myPlayer.name,
        color: myPlayer.color,
        x,
        y,
        isDragging,
        draggingType,
        sparkleAt: forceSparkle ? now : undefined,
        updatedAt: now,
      });
    },
    [myPlayer]
  );

  // Place a new decoration item onto the room canvas (CRDT atomic upsert — never overwrites partner!)
  const addDecorationAt = useCallback(
    (type: ItemType, x: number, y: number) => {
      if (!myPlayer) return;
      pushUndoSnapshot();
      const maxZ = roomStateRef.current.items.reduce((m, it) => Math.max(m, it.zIndex), 10);
      const uniquePlayerTag = myPlayer.id.slice(-6);
      const newItem: PlacedItem = {
        id: `item-${uniquePlayerTag}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        x,
        y,
        scale: 1,
        rotation: 0,
        flipX: false,
        zIndex: maxZ + 1,
        placedBy: myPlayer.id,
      };

      const next = syncRef.current?.upsertItem(newItem);
      if (next) {
        setRoomState(next);
      } else {
        setRoomState((prev) => ({
          ...prev,
          items: [...prev.items, { ...newItem, updatedAt: Date.now() }],
        }));
      }

      setSelectedItemId(newItem.id);
      spawnSparkle(x, y);
      soundEngine.playChime();
      broadcastMyCursor(x, y, false, null, true);

      if (type === 'mini-polaroid' || type === 'photo-frame') {
        showToast('แตะปุ่ม 📷 บนกรอบรูป เพื่ออัปโหลดรูปคู่ของเราได้เลย!');
      }
    },
    [myPlayer, pushUndoSnapshot, spawnSparkle, broadcastMyCursor, showToast]
  );

  // Keep fresh refs for stable window drag listeners so partner updates NEVER drop a pointerup!
  const addDecorationAtRef = useRef(addDecorationAt);
  addDecorationAtRef.current = addDecorationAt;
  const broadcastMyCursorRef = useRef(broadcastMyCursor);
  broadcastMyCursorRef.current = broadcastMyCursor;

  // Attach window pointer listeners ONCE when starting a drawer drag (zero churn per frame!)
  useEffect(() => {
    if (!isDraggingDrawer) return;

    const handleMove = (e: PointerEvent) => {
      const current = drawerDragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;
      const updated: ActiveDrawerDrag = { ...current, clientX: e.clientX, clientY: e.clientY };
      drawerDragRef.current = updated;
      setDrawerDrag(updated);

      const stageRect = stageRef.current?.getBoundingClientRect();
      if (stageRect) {
        const touchOffset = current.pointerType === 'touch' ? 56 : 0;
        const dropY = e.clientY - touchOffset;
        if (
          e.clientX >= stageRect.left &&
          e.clientX <= stageRect.right &&
          dropY >= stageRect.top &&
          dropY <= stageRect.bottom
        ) {
          const nx = ((e.clientX - stageRect.left) / stageRect.width) * 100;
          const ny = ((dropY - stageRect.top) / stageRect.height) * 100;
          broadcastMyCursorRef.current(nx, ny, true, current.type);
        }
      }
    };

    const handleUp = (e: PointerEvent) => {
      const current = drawerDragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;

      drawerDragRef.current = null;
      setDrawerDrag(null);

      const stageRect = stageRef.current?.getBoundingClientRect();
      const touchOffset = current.pointerType === 'touch' ? 56 : 0;
      const dropY = e.clientY - touchOffset;

      if (
        stageRect &&
        e.clientX >= stageRect.left - 24 &&
        e.clientX <= stageRect.right + 24 &&
        dropY >= stageRect.top - 24 &&
        dropY <= stageRect.bottom + 24
      ) {
        const nx = Math.max(4, Math.min(96, ((e.clientX - stageRect.left) / stageRect.width) * 100));
        const ny = Math.max(5, Math.min(95, ((dropY - stageRect.top) / stageRect.height) * 100));
        addDecorationAtRef.current(current.type, nx, ny);
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDraggingDrawer]);

  const handleStartDragFromDrawer = (type: ItemType, e: React.PointerEvent) => {
    soundEngine.playPop(540);
    setSelectedItemId(null);
    const nextDrag: ActiveDrawerDrag = {
      type,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      clientX: e.clientX,
      clientY: e.clientY,
    };
    drawerDragRef.current = nextDrag;
    setDrawerDrag(nextDrag);
  };

  const handleQuickPlaceFromDrawer = (type: ItemType) => {
    if (type === 'diy-cookie') {
      soundEngine.playPop(660);
      setShowCookieModal(true);
      return;
    }
    const pos = getSmartDropPosition(type, roomStateRef.current.items.length);
    addDecorationAt(type, pos.x, pos.y);
  };

  // Placed item actions (all atomic CRDT ops so simultaneous edits merge cleanly!)
  const handleActiveDragChange = useCallback((itemId: string | null) => {
    activeDragItemIdRef.current = itemId;
  }, []);

  const handleMovePlacedItem = useCallback(
    (id: string, x: number, y: number, finished: boolean) => {
      const existing = roomStateRef.current.items.find((it) => it.id === id);
      if (!existing) return;

      const movedItem: PlacedItem = { ...existing, x, y };
      if (finished) {
        activeDragItemIdRef.current = null;
        const next = syncRef.current?.upsertItem(movedItem, { live: false });
        if (next) setRoomState(next);
        spawnSparkle(x, y);
        soundEngine.playPop(680);
      } else {
        // Optimistic 60fps local move + throttled atomic live op
        setRoomState((prev) => ({
          ...prev,
          items: prev.items.map((it) => (it.id === id ? { ...it, x, y } : it)),
        }));
        if (Date.now() - lastCursorSentRef.current >= 33) {
          syncRef.current?.upsertItem(movedItem, { live: true });
        }
      }
    },
    [spawnSparkle]
  );

  const handleUpdateItem = useCallback(
    (id: string, patch: Partial<PlacedItem>) => {
      const existing = roomStateRef.current.items.find((it) => it.id === id);
      if (!existing) return;
      soundEngine.playPop(640);
      pushUndoSnapshot();
      const next = syncRef.current?.upsertItem({ ...existing, ...patch });
      if (next) setRoomState(next);
    },
    [pushUndoSnapshot]
  );

  const handleDeleteItem = useCallback(
    (id: string) => {
      soundEngine.playPop(420);
      setSelectedItemId(null);
      pushUndoSnapshot();
      const next = syncRef.current?.deleteItem(id);
      if (next) setRoomState(next);
    },
    [pushUndoSnapshot]
  );

  const handleBringToFront = useCallback((id: string) => {
    const existing = roomStateRef.current.items.find((it) => it.id === id);
    if (!existing) return;
    soundEngine.playPop(720);
    const maxZ = roomStateRef.current.items.reduce((m, it) => Math.max(m, it.zIndex), 10);
    const next = syncRef.current?.upsertItem({ ...existing, zIndex: maxZ + 1 });
    if (next) setRoomState(next);
  }, []);

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    soundEngine.playPop(480);
    const previousItems = historyStack[historyStack.length - 1];
    setHistoryStack((h) => h.slice(0, -1));
    setSelectedItemId(null);
    const next = syncRef.current?.restoreItems(previousItems);
    if (next) setRoomState(next);
    showToast('ย้อนกลับการตกแต่งล่าสุดแล้ว ↩️');
  };

  const handleClearRoom = () => {
    soundEngine.playPop(380);
    setSelectedItemId(null);
    setShowClearConfirm(false);
    setShowSettingsMenu(false);
    pushUndoSnapshot();
    const next = syncRef.current?.clearItems();
    if (next) setRoomState(next);
    showToast('เคลียร์ของตกแต่งเรียบร้อย เริ่มแต่งใหม่ได้เลย ✨');
  };

  const handleUpdateLights = (patch: Partial<LightsConfig>) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateLights(patch);
    if (next) setRoomState(next);
  };

  const handleUpdateWallTheme = (theme: WallThemeId) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateWallTheme(theme);
    if (next) setRoomState(next);
    const meta = WALL_THEME_MAP[theme];
    if (meta) {
      showToast(`เปลี่ยนสีผนังห้องเป็น "${meta.label}" แล้ว 🎨`);
    }
  };

  const handleUpdateTreeStyle = (style: TreeStyleId) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateTreeStyle(style);
    if (next) setRoomState(next);
    const meta = TREE_STYLE_MAP[style];
    if (meta) showToast(`เปลี่ยนต้นคริสต์มาสเป็น "${meta.label}" แล้ว 🌲`);
  };

  const handleUpdateWindowView = (view: WindowViewId) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateWindowView(view);
    if (next) setRoomState(next);
    const meta = WINDOW_VIEWS.find((v) => v.id === view);
    if (meta) showToast(`เปลี่ยนวิวหน้าต่างเป็น "${meta.label}" แล้ว ${meta.icon}`);
  };

  const handleUpdateFabricTheme = (fabric: FabricThemeId) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateFabricTheme(fabric);
    if (next) setRoomState(next);
    const meta = FABRIC_THEME_MAP[fabric];
    if (meta) showToast(`เปลี่ยนสีพรม ผ้าม่าน และโซฟาเป็น "${meta.label}" แล้ว 🧶`);
  };

  const handleUpdateFireplaceStyle = (style: FireplaceStyleId) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateFireplaceStyle(style);
    if (next) setRoomState(next);
    const meta = FIREPLACE_STYLES.find((f) => f.id === style);
    if (meta) showToast(`เปลี่ยนเตาผิงเป็น "${meta.label}" แล้ว ${meta.icon}`);
  };

  const handleUpdateSofaStyle = (style: SofaStyleId) => {
    soundEngine.playSparkle();
    const next = syncRef.current?.updateSofaStyle(style);
    if (next) setRoomState(next);
    const meta = SOFA_STYLES.find((s) => s.id === style);
    if (meta) showToast(`เปลี่ยนโซฟาเป็น "${meta.label}" แล้ว ${meta.icon}`);
  };

  const handleUpdateCoupleAvatar = (avatar: CoupleAvatarConfig) => {
    soundEngine.playPop(680);
    const next = syncRef.current?.updateCoupleAvatar(avatar);
    if (next) setRoomState(next);
  };

  const handleUpdateRoamingPet = (pet: RoamingPetConfig) => {
    soundEngine.playPop(680);
    const next = syncRef.current?.updateRoamingPet(pet);
    if (next) setRoomState(next);
  };

  const handleTapRoamingPet = useCallback(
    (x: number, y: number, petType: 'cat' | 'corgi', petName: string) => {
      if (petType === 'corgi') {
        soundEngine.playWoof();
        spawnBubble(x, y - 7, `${petName}: โฮ่ง! รักนะ 🐾💛`);
      } else {
        soundEngine.playMeow();
        spawnBubble(x, y - 7, `${petName}: เมี้ยว~ อ้อนจัง 🐱💕`);
      }
      spawnSparkle(x, y - 3);
    },
    [spawnBubble, spawnSparkle]
  );

  const handleCommitSparklerStroke = useCallback(
    (points: Array<{ x: number; y: number }>, color: string) => {
      if (!myPlayer) return;
      soundEngine.playSparkle();
      const stroke: SparklerStroke = {
        id: `spk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderId: myPlayer.id,
        color,
        points,
        createdAt: Date.now(),
      };
      addSparklerVisual(stroke);
      syncRef.current?.sendSparklerStroke(stroke);
    },
    [myPlayer, addSparklerVisual]
  );

  const handleThrowSnowball = useCallback(
    (toX: number, toY: number) => {
      if (!myPlayer) return;
      const hitPartner = partnerCursors.some(
        (c) => Math.hypot(c.x - toX, c.y - toY) <= 15
      );
      const sb: SnowballThrow = {
        id: `sb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderId: myPlayer.id,
        senderName: myPlayer.name,
        fromX: 25 + Math.random() * 50,
        fromY: 102,
        toX,
        toY,
        createdAt: Date.now(),
      };
      addSnowballVisual(sb, hitPartner);
      syncRef.current?.sendSnowball(sb);
    },
    [myPlayer, partnerCursors, addSnowballVisual]
  );

  const handleSaveDiyCookie = (pngDataUrl: string) => {
    if (!myPlayer) return;
    setShowCookieModal(false);
    pushUndoSnapshot();
    const pos = getSmartDropPosition('diy-cookie', roomStateRef.current.items.length);
    const maxZ = roomStateRef.current.items.reduce((m, it) => Math.max(m, it.zIndex), 10);
    const newItem: PlacedItem = {
      id: `item-${myPlayer.id.slice(-6)}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'diy-cookie',
      x: pos.x,
      y: pos.y,
      scale: 1,
      rotation: 0,
      flipX: false,
      zIndex: maxZ + 1,
      placedBy: myPlayer.id,
      photoDataUrl: pngDataUrl,
    };
    const next = syncRef.current?.upsertItem(newItem);
    if (next) setRoomState(next);
    setSelectedItemId(newItem.id);
    spawnSparkle(pos.x, pos.y);
    soundEngine.playChime();
    showToast('แขวนคุกกี้ฝีมือเราบนต้นคริสต์มาสแล้ว! 🍪🎄');
  };

  // Interactive Room Play Handlers (Fireplace, Pets, Vinyl, Cocoa, Snow Globe, Chibi Couple!)
  const handleStokeFire = useCallback(() => {
    soundEngine.playFireStoke();
    setFireBoosted(true);
    spawnSparkle(11.5, 68);
    spawnBubble(14, 59, '🔥 เติมฟืนแล้ว อุ่นจังเลย~');
    if (fireTimerRef.current) window.clearTimeout(fireTimerRef.current);
    fireTimerRef.current = window.setTimeout(() => setFireBoosted(false), 3400);
  }, [spawnSparkle, spawnBubble]);

  const handleInteractItem = useCallback(
    (item: PlacedItem) => {
      switch (item.type) {
        case 'sleeping-cat':
          soundEngine.playMeow();
          spawnSparkle(item.x, item.y - 4);
          spawnBubble(item.x, item.y - 6, 'เมี้ยว~ 💤💕');
          break;
        case 'cozy-corgi':
          soundEngine.playWoof();
          spawnSparkle(item.x, item.y - 5);
          spawnBubble(item.x, item.y - 7, 'โฮ่ง! ดีใจจัง 🐾💛');
          break;
        case 'vinyl-player':
          soundEngine.skipPlaylistSegment();
          spawnSparkle(item.x, item.y - 5);
          spawnBubble(item.x, item.y - 7, '🎵 สลับท่อนเพลงแล้ว~ ♪');
          break;
        case 'hot-cocoa':
          soundEngine.playPop(720);
          spawnBubble(item.x, item.y - 6, 'โกโก้อุ่นจัง~ ☕✨');
          break;
        case 'cookies-milk':
          soundEngine.playPop(660);
          spawnBubble(item.x, item.y - 6, 'งั่มๆ อร่อย~ 🍪🥛');
          break;
        case 'snow-globe':
          soundEngine.playSparkle();
          spawnSparkle(item.x, item.y - 4);
          spawnBubble(item.x, item.y - 7, '❄️ เขย่าหิมะวิบวับ!');
          break;
      }
    },
    [spawnSparkle, spawnBubble]
  );

  const handleTapCouple = useCallback(() => {
    soundEngine.playPop(780);
    setSelectedItemId(null);
    setShowAvatarModal(true);
  }, []);

  // Mini Polaroid / Photo Frame custom photo upload handler
  const handleRequestPolaroidPhoto = (itemId: string) => {
    photoTargetIdRef.current = itemId;
    fileInputRef.current?.click();
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = photoTargetIdRef.current;
    e.target.value = '';
    if (!file || !targetId) return;

    try {
      const dataUrl = await resizeImageFileToSquareDataUrl(file);
      handleUpdateItem(targetId, { photoDataUrl: dataUrl });
      showToast('ใส่รูปคู่เรียบร้อยแล้ว 💖📷');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้ กรุณาลองรูปอื่นนะ');
    }
  };

  // Invite link share / copy handler
  const handleShareInviteLink = async () => {
    if (!roomId) return;
    soundEngine.playPop(700);
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomId)}`;

    const isMobileLike = window.matchMedia('(pointer: coarse)').matches;
    if (isMobileLike && navigator.share) {
      try {
        await navigator.share({
          title: 'Our Cozy Christmas 🎄',
          text: `มาแต่งต้นคริสต์มาสและเขียนการ์ดด้วยกันในห้อง ${roomId} นะ 💖`,
          url: shareUrl,
        });
        showToast('แชร์ลิงก์ห้องให้แฟนแล้ว! 💌');
        return;
      } catch {
        // Fallback smoothly to clipboard below
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('คัดลอกลิงก์แล้ว! ส่งให้แฟนเลย 💌');
        return;
      }
    } catch {
      // Fallback to legacy copy below
    }

    try {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('คัดลอกลิงก์แล้ว! ส่งให้แฟนเลย 💌');
    } catch {
      showToast(`รหัสห้องของเรา: ${roomId}`);
    }
  };

  // Greeting Cards handlers (CRDT atomic ops)
  const handleSaveCard = (card: GreetingCard) => {
    soundEngine.playPaperRustle();
    soundEngine.playChime();
    setShowCardComposer(false);
    const next = syncRef.current?.upsertCard(card);
    if (next) setRoomState(next);
    spawnSparkle(card.x, card.y);
    showToast('วางซองการ์ดลับไว้ใต้ต้นคริสต์มาสแล้ว 💌✨');
  };

  const handleOpenCard = (card: GreetingCard) => {
    soundEngine.playPaperRustle();
    setSelectedItemId(null);
    setViewingCard(card);
  };

  const handleMarkCardOpened = useCallback(
    (cardId: string) => {
      if (!myPlayer) return;
      const existing = roomStateRef.current.cards.find((c) => c.id === cardId);
      if (!existing) return;
      const opened = existing.openedBy || [];
      if (opened.includes(myPlayer.id)) return;
      const next = syncRef.current?.upsertCard({
        ...existing,
        openedBy: [...opened, myPlayer.id],
      });
      if (next) setRoomState(next);
    },
    [myPlayer]
  );

  const handleDeleteCard = (cardId: string) => {
    soundEngine.playPop(420);
    setViewingCard(null);
    const next = syncRef.current?.deleteCard(cardId);
    if (next) setRoomState(next);
  };

  const handleSendHeartReaction = () => {
    if (!myPlayer) return;
    soundEngine.playPop(780);
    const reaction: FloatingReaction = {
      id: `heart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: myPlayer.id,
      senderName: myPlayer.name,
      x: 34 + Math.random() * 32,
      y: 72,
      createdAt: Date.now(),
    };
    spawnReactionVisual(reaction);
    syncRef.current?.sendReaction(reaction);
  };

  // Enter room from onboarding modal
  const enterRoom = (targetRoomId: string, name: string, color: CursorColor) => {
    soundEngine.unlock();
    soundEngine.playSparkle();
    const playerId = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const nextUrl = `${window.location.pathname}?room=${encodeURIComponent(targetRoomId)}`;
    window.history.replaceState({}, '', nextUrl);
    setRoomId(targetRoomId);
    setMyPlayer({ id: playerId, name, color });
  };

  const unreadCardCount = useMemo(() => {
    if (!myPlayer) return 0;
    return roomState.cards.filter(
      (c) => c.senderId !== myPlayer.id && !(c.openedBy || []).includes(myPlayer.id)
    ).length;
  }, [roomState.cards, myPlayer]);

  const myBadgeColor = myPlayer ? CURSOR_COLOR_META[myPlayer.color] : CURSOR_COLOR_META.green;
  const partnerBadgeColor = activePartner
    ? CURSOR_COLOR_META[activePartner.color]
    : CURSOR_COLOR_META.pink;

  const coupleLabel = `${myPlayer?.name || 'คุณ'} & ${activePartner?.name || 'แฟน 💖'}`;
  const currentWallTheme: WallThemeId = roomState.wallTheme || DEFAULT_WALL_THEME;
  const currentTreeStyle: TreeStyleId = roomState.treeStyle || DEFAULT_TREE_STYLE;
  const currentWindowView: WindowViewId = roomState.windowView || DEFAULT_WINDOW_VIEW;
  const currentFabricTheme: FabricThemeId = roomState.fabricTheme || DEFAULT_FABRIC_THEME;
  const currentFireplaceStyle: FireplaceStyleId = roomState.fireplaceStyle || DEFAULT_FIREPLACE_STYLE;
  const currentSofaStyle: SofaStyleId = roomState.sofaStyle || DEFAULT_SOFA_STYLE;
  const currentCoupleAvatar: CoupleAvatarConfig = roomState.coupleAvatar || DEFAULT_COUPLE_AVATAR;
  const currentRoamingPet: RoamingPetConfig = roomState.roamingPet || DEFAULT_ROAMING_PET;

  const syncLabel =
    syncStatus.backend === 'firebase'
      ? 'Firebase Live'
      : syncStatus.backend === 'mqtt'
        ? syncStatus.connection === 'online'
          ? 'Online Live 🌐'
          : syncStatus.connection === 'connecting'
            ? 'กำลังเชื่อมต่อ...'
            : 'เล่นในเครื่องนี้'
        : 'Multi-Tab Sync';

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col bg-cream-100 text-espresso">
      {/* Hidden photo upload input for Mini Polaroid / Photo Frame */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoFileChange}
        className="hidden"
      />

      {/* ============================================================
          ZONE 1: TOP HEADER BAR (3-Row Warm Cream Paper Strip)
         ============================================================ */}
      <header className="relative z-30 w-full bg-cream-100 border-b-[2.5px] border-espresso paper-grain shrink-0 px-2.5 sm:px-4 pt-[max(6px,env(safe-area-inset-top))] pb-2">
        <div className="max-w-3xl mx-auto flex flex-col gap-1.5">
          {/* ROW 1: Presence Bar + Audio / Polaroid / Settings buttons */}
          <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-bold">
            {/* Left: Current User Badge */}
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border-2 border-espresso shadow-sketch-sm truncate max-w-[98px] sm:max-w-[175px]"
                style={{ backgroundColor: myBadgeColor.bg, color: myBadgeColor.text }}
              >
                <span className="truncate">{myPlayer?.name || 'คุณ'}</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-espresso shrink-0" />
              </span>
              {roomId && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-cream-200 border border-espresso/50 text-[10px] text-espresso-soft">
                  {roomId}
                </span>
              )}
            </div>

            {/* Right: Partner Status + Audio Volume Pill + Polaroid + Settings */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {activePartner ? (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border-2 border-espresso shadow-sketch-sm max-w-[115px] sm:max-w-[195px]"
                  style={{
                    backgroundColor: partnerBadgeColor.bg,
                    color: partnerBadgeColor.text,
                  }}
                >
                  <span className="truncate">{activePartner.name}</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-espresso shrink-0" />
                  <span className="hidden sm:inline">ออนไลน์</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowVolumePopover(false);
                    setShowSettingsMenu((s) => !s);
                  }}
                  title="คลิกเพื่อเปิดโหมดจำลองแฟนหรือดูรหัสห้อง"
                  className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full bg-cream-200 border-2 border-espresso/80 text-espresso-soft hover:bg-fairy-gold/40 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                  <span className="truncate">
                    <span className="sm:hidden">รอแฟน...</span>
                    <span className="hidden sm:inline">รอแฟนเข้าห้อง...</span>
                  </span>
                </button>
              )}

              {/* Audio Volume Down / Mute / Volume Up Pill */}
              <div className="relative flex items-center h-7 sm:h-8 rounded-full bg-cream-50 border-2 border-espresso shadow-sketch-sm">
                <button
                  type="button"
                  aria-label="ลดเสียงเพลง"
                  title="ลดเสียงเพลง (-10%)"
                  disabled={!muted && musicVolume <= 0}
                  onClick={() => handleAdjustMusicVolume(-0.1)}
                  className="w-6 sm:w-7 h-full flex items-center justify-center rounded-l-full hover:bg-fairy-gold/50 active:bg-fairy-gold/80 disabled:opacity-35 text-espresso font-bold text-sm leading-none select-none transition-colors"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={muted ? 'เปิดเสียงเพลง' : 'ปิดเสียงเพลง'}
                  title={
                    muted
                      ? 'เปิดเสียงเพลงและเตาผิง'
                      : `เสียงเพลง ${Math.round(musicVolume * 100)}% (แตะเพื่อปิดเสียง)`
                  }
                  onClick={handleToggleMute}
                  className="w-7 sm:w-8 h-full flex items-center justify-center border-x-[1.5px] border-espresso/25 hover:bg-fairy-gold/50 active:bg-fairy-gold/80 transition-colors"
                >
                  <SoundIcon muted={muted} volume={musicVolume} className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="เพิ่มเสียงเพลง"
                  title="เพิ่มเสียงเพลง (+10%)"
                  disabled={!muted && musicVolume >= 1}
                  onClick={() => handleAdjustMusicVolume(0.1)}
                  className="w-6 sm:w-7 h-full flex items-center justify-center rounded-r-full hover:bg-fairy-gold/50 active:bg-fairy-gold/80 disabled:opacity-35 text-espresso font-bold text-sm leading-none select-none transition-colors"
                >
                  +
                </button>

                {/* Floating Mini Volume Slider Popover */}
                <AnimatePresence>
                  {showVolumePopover && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.95 }}
                      onPointerDown={bumpVolumePopover}
                      className="absolute right-0 top-9 sm:top-10 z-50 w-48 sketch-card paper-grain p-2.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-espresso">🎵 เสียงเพลง</span>
                        <span className="px-2 py-0.5 rounded-full bg-fairy-gold/60 border border-espresso text-[10px] font-bold text-espresso">
                          {muted ? 'ปิดเสียง' : `${Math.round(musicVolume * 100)}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        aria-label="ปรับระดับเสียงเพลง"
                        min={0}
                        max={100}
                        step={5}
                        value={muted ? 0 : Math.round(musicVolume * 100)}
                        onChange={(e) => handleSetMusicVolume(Number(e.target.value) / 100, true)}
                        className="w-full h-2 accent-crimson cursor-pointer"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Polaroid Snapshot */}
              <button
                type="button"
                aria-label="ถ่ายภาพโพลารอยด์"
                title="ถ่ายภาพโพลารอยด์เก็บไว้แชร์ 📸"
                onClick={() => {
                  soundEngine.playCameraShutter();
                  setShowVolumePopover(false);
                  setSelectedItemId(null);
                  setShowPolaroidExport(true);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full bg-cream-50 hover:bg-partner-love/50 border-2 border-espresso shadow-sketch-sm active:translate-y-0.5"
              >
                <CameraIcon className="w-4 h-4" />
              </button>

              {/* Settings / Tools Menu */}
              <button
                type="button"
                aria-label="ตั้งค่าห้อง"
                title="ตั้งค่าห้อง • สีผนัง • ระดับเสียง • โหมดจำลองแฟน"
                onClick={() => {
                  setShowVolumePopover(false);
                  setShowSettingsMenu((s) => !s);
                }}
                className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full border-2 border-espresso shadow-sketch-sm active:translate-y-0.5 ${
                  demoMode ? 'bg-partner-love/70' : 'bg-cream-50 hover:bg-cream-200'
                }`}
              >
                <SettingsIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ROW 2: Centered Hand-Lettered Logo */}
          <div className="flex items-center justify-center gap-1.5 -my-0.5">
            <MiniTreeIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <h1 className="font-title text-lg sm:text-2xl font-bold text-espresso tracking-tight leading-none">
              Our Cozy Christmas
            </h1>
            <MiniTreeIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          </div>

          {/* ROW 3: Two Side-by-Side Hand-Drawn Action Pills */}
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleShareInviteLink}
              className="flex-1 max-w-[205px] flex items-center justify-center gap-1.5 py-1.5 px-3 bg-partner-self hover:bg-[#A6DFBA] text-espresso text-xs sm:text-sm font-bold sketch-pill"
            >
              <LinkPillIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">ส่งลิงก์ให้แฟน</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPaperRustle();
                setShowVolumePopover(false);
                setSelectedItemId(null);
                setShowCardComposer(true);
              }}
              className="relative flex-1 max-w-[205px] flex items-center justify-center gap-1.5 py-1.5 px-3 bg-[#FFE5EC] hover:bg-partner-love/80 text-espresso text-xs sm:text-sm font-bold sketch-pill"
            >
              <LetterPillIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">เขียนการ์ด</span>
              {unreadCardCount > 0 && (
                <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 text-[10px] font-bold bg-crimson text-cream-50 border-2 border-espresso rounded-full leading-none">
                  {unreadCardCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Settings Dropdown Popover */}
        <AnimatePresence>
          {showSettingsMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              className="absolute right-3 top-12 z-50 w-68 max-w-[90vw] sketch-card paper-grain p-3 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2 border-b border-espresso/20 pb-1.5">
                <span className="font-bold text-espresso truncate">
                  ห้อง: <span className="text-crimson">{roomId || '—'}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cream-200 border border-espresso/40 text-[10px] font-bold whitespace-nowrap">
                  {syncLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowSettingsMenu(false);
                  void handleShareInviteLink();
                }}
                className="w-full py-1.5 px-2 font-bold bg-partner-self/80 hover:bg-partner-self sketch-btn"
              >
                🔗 คัดลอกลิงก์ชวนแฟน
              </button>

              {/* Quick Wall Color Picker inside Settings */}
              <div className="p-2 rounded-xl bg-cream-50 border-2 border-espresso space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-espresso">🎨 สีผนังห้อง</span>
                  <span className="text-[10px] font-bold text-espresso-soft">
                    {WALL_THEME_MAP[currentWallTheme]?.label}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {WALL_THEMES.map((t) => {
                    const active = currentWallTheme === t.id;
                    const isDark = t.id === 'midnight-pine';
                    return (
                      <button
                        key={t.id}
                        type="button"
                        title={t.label}
                        onClick={() => handleUpdateWallTheme(t.id)}
                        className={`w-6 h-6 rounded-full border-2 border-espresso flex items-center justify-center text-[10px] font-bold transition-transform active:scale-90 ${
                          active ? 'ring-2 ring-crimson scale-110' : ''
                        }`}
                        style={{
                          backgroundColor: t.swatch,
                          color: isDark ? '#FFFDF7' : '#2C1E16',
                        }}
                      >
                        {active ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Music Volume Control inside Settings */}
              <div className="p-2 rounded-xl bg-cream-50 border-2 border-espresso space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-espresso">🎵 ระดับเสียงเพลง</span>
                  <span className="text-[11px] font-bold text-crimson">
                    {muted ? 'ปิดเสียง' : `${Math.round(musicVolume * 100)}%`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="ลดเสียงเพลง"
                    disabled={!muted && musicVolume <= 0}
                    onClick={() => {
                      soundEngine.playPop(520);
                      const applied = soundEngine.adjustMusicVolume(-0.1);
                      setMusicVolume(applied);
                      setMuted(soundEngine.isMuted());
                    }}
                    className="w-6 h-6 rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso font-bold text-sm leading-none flex items-center justify-center disabled:opacity-35 shrink-0"
                  >
                    −
                  </button>
                  <input
                    type="range"
                    aria-label="ปรับระดับเสียงเพลง"
                    min={0}
                    max={100}
                    step={5}
                    value={muted ? 0 : Math.round(musicVolume * 100)}
                    onChange={(e) => handleSetMusicVolume(Number(e.target.value) / 100, false)}
                    className="flex-1 h-2 accent-crimson cursor-pointer"
                  />
                  <button
                    type="button"
                    aria-label="เพิ่มเสียงเพลง"
                    disabled={!muted && musicVolume >= 1}
                    onClick={() => {
                      soundEngine.playPop(660);
                      const applied = soundEngine.adjustMusicVolume(0.1);
                      setMusicVolume(applied);
                      setMuted(soundEngine.isMuted());
                    }}
                    className="w-6 h-6 rounded-full bg-cream-200 hover:bg-fairy-gold/60 border border-espresso font-bold text-sm leading-none flex items-center justify-center disabled:opacity-35 shrink-0"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Demo Partner AI Toggle */}
              <label className="flex items-center justify-between gap-2 p-2 rounded-xl bg-cream-50 border-2 border-espresso cursor-pointer">
                <div>
                  <div className="font-bold text-espresso">โหมดจำลองแฟน (Demo)</div>
                  <div className="text-[10px] text-espresso-muted">
                    จำลองแฟน 💖 มาช่วยแต่งต้นไม้
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={demoMode}
                  onChange={(e) => {
                    setDemoMode(e.target.checked);
                    soundEngine.playSparkle();
                    if (e.target.checked) {
                      showToast('เปิดโหมดจำลองแฟนแล้ว! เดี๋ยวแฟน 💖 เข้ามาช่วยแต่งห้องนะ');
                    }
                  }}
                  className="w-4 h-4 accent-crimson cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={historyStack.length === 0}
                  onClick={() => {
                    handleUndo();
                    setShowSettingsMenu(false);
                  }}
                  className="py-1.5 px-2 font-bold bg-cream-200 disabled:opacity-40 sketch-btn"
                >
                  ↩️ ย้อนกลับ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsMenu(false);
                    setShowClearConfirm(true);
                  }}
                  className="py-1.5 px-2 font-bold bg-crimson/20 text-crimson sketch-btn"
                >
                  🧹 เคลียร์ห้อง
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ============================================================
          ZONE 2: CENTER STAGE (Interactive 2D Illustrated Living Room)
         ============================================================ */}
      <main
        onPointerDown={() => {
          if (showSettingsMenu) setShowSettingsMenu(false);
          if (showVolumePopover) setShowVolumePopover(false);
        }}
        className="relative flex-1 min-h-0 w-full flex flex-col"
      >
        <RoomCanvas
          stageRef={stageRef}
          items={roomState.items}
          lights={roomState.lights}
          wallTheme={currentWallTheme}
          treeStyle={currentTreeStyle}
          windowView={currentWindowView}
          fabricTheme={currentFabricTheme}
          fireplaceStyle={currentFireplaceStyle}
          sofaStyle={currentSofaStyle}
          coupleAvatar={currentCoupleAvatar}
          roamingPet={currentRoamingPet}
          cards={roomState.cards}
          myPlayerId={myPlayer?.id || ''}
          selectedItemId={selectedItemId}
          partnerCursors={partnerCursors}
          sparkles={sparkles}
          reactions={reactions}
          bubbles={bubbles}
          sparklerStrokes={sparklerStrokes}
          snowballs={snowballs}
          playMode={playMode}
          sparklerColor={sparklerColor}
          fireBoosted={fireBoosted}
          shakeTick={shakeTick}
          isDraggingFromDrawer={isDraggingDrawer}
          onSelectItem={setSelectedItemId}
          onMoveItem={handleMovePlacedItem}
          onActiveDragChange={handleActiveDragChange}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onBringToFront={handleBringToFront}
          onRequestPolaroidPhoto={handleRequestPolaroidPhoto}
          onInteractItem={handleInteractItem}
          onStokeFire={handleStokeFire}
          onTapCouple={handleTapCouple}
          onTapRoamingPet={handleTapRoamingPet}
          onCommitSparklerStroke={handleCommitSparklerStroke}
          onThrowSnowball={handleThrowSnowball}
          onOpenCard={handleOpenCard}
          onPointerMoveNormalized={broadcastMyCursor}
          captureMode={showPolaroidExport}
        />

        {/* Quick Floating Play Mode Bar (Sparkler, Snowball, DIY Cookie, Undo) & Demo Hint */}
        {roomId && !showPolaroidExport && (
          <div className="pointer-events-none absolute top-2 left-2 right-2 z-20 flex items-start justify-between gap-1.5">
            <div className="pointer-events-auto flex items-center flex-wrap gap-1.5">
              {/* Sparkler Doodle Mode Toggle */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSparkle();
                  setSelectedItemId(null);
                  setPlayMode((m) => (m === 'sparkler' ? 'decorate' : 'sparkler'));
                }}
                className={`px-2.5 py-1 text-[11px] font-bold sketch-pill ${
                  playMode === 'sparkler'
                    ? 'bg-fairy-gold text-espresso'
                    : 'bg-cream-100/95 hover:bg-fairy-gold/50 text-espresso'
                }`}
              >
                🎇 {playMode === 'sparkler' ? 'หยุดวาด' : 'ไฟเย็น'}
              </button>

              {playMode === 'sparkler' && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-cream-100/95 border-2 border-espresso shadow-sketch-sm">
                  {['#FFD166', '#FF85A1', '#7DD3FC'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`สีไฟเย็น ${c}`}
                      onClick={() => setSparklerColor(c)}
                      className={`w-4 h-4 rounded-full border border-espresso ${
                        sparklerColor === c ? 'ring-2 ring-crimson scale-110' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              )}

              {/* Snowball Fight Mode Toggle */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop(620);
                  setSelectedItemId(null);
                  setPlayMode((m) => (m === 'snowball' ? 'decorate' : 'snowball'));
                }}
                className={`px-2.5 py-1 text-[11px] font-bold sketch-pill ${
                  playMode === 'snowball'
                    ? 'bg-partner-sky text-espresso'
                    : 'bg-cream-100/95 hover:bg-partner-sky/60 text-espresso'
                }`}
              >
                ⛄ {playMode === 'snowball' ? 'หยุดปา' : 'ปาหิมะ'}
              </button>

              {/* DIY Gingerbread Cookie Baker */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop(660);
                  setPlayMode('decorate');
                  setSelectedItemId(null);
                  setShowCookieModal(true);
                }}
                className="px-2.5 py-1 text-[11px] font-bold bg-cream-100/95 hover:bg-partner-love/50 text-espresso sketch-pill"
              >
                🍪 อบคุกกี้
              </button>

              {historyStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="px-2.5 py-1 text-[11px] font-bold bg-cream-100/95 hover:bg-fairy-gold/60 text-espresso sketch-pill"
                >
                  ↩️ ย้อนกลับ
                </button>
              )}
            </div>

            {/* Helpful subtle Demo button if user is alone in room */}
            {!activePartner && !demoMode && (
              <button
                type="button"
                onClick={() => {
                  setDemoMode(true);
                  soundEngine.playSparkle();
                  showToast('เปิดโหมดจำลองแฟนแล้ว! ดูแฟน 💖 ช่วยแต่งต้นไม้ได้เลย ✨');
                }}
                className="pointer-events-auto px-2.5 py-1 text-[11px] font-bold bg-cream-100/95 hover:bg-partner-love/60 text-espresso sketch-pill"
              >
                ✨ ลองโหมดจำลองแฟน
              </button>
            )}
          </div>
        )}

        {/* Toast Notification Banner — cleanly centered inside flex wrapper for mobile & desktop */}
        <div className="pointer-events-none absolute top-3 inset-x-3 z-50 flex justify-center">
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.92 }}
                className="px-4 py-1.5 bg-cream-100 border-2 border-espresso rounded-2xl shadow-sketch text-xs sm:text-sm font-bold text-espresso text-center max-w-full leading-snug"
              >
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ============================================================
          ZONE 3: BOTTOM TOUCH-FRIENDLY DECORATION DRAWER
         ============================================================ */}
      <DecorationDrawer
        activeTab={activeTab}
        onTabChange={(t) => {
          soundEngine.playPop(580);
          setActiveTab(t);
        }}
        lights={roomState.lights}
        wallTheme={currentWallTheme}
        treeStyle={currentTreeStyle}
        windowView={currentWindowView}
        fabricTheme={currentFabricTheme}
        fireplaceStyle={currentFireplaceStyle}
        sofaStyle={currentSofaStyle}
        coupleAvatar={currentCoupleAvatar}
        onUpdateLights={handleUpdateLights}
        onUpdateWallTheme={handleUpdateWallTheme}
        onUpdateTreeStyle={handleUpdateTreeStyle}
        onUpdateWindowView={handleUpdateWindowView}
        onUpdateFabricTheme={handleUpdateFabricTheme}
        onUpdateFireplaceStyle={handleUpdateFireplaceStyle}
        onUpdateSofaStyle={handleUpdateSofaStyle}
        onOpenAvatarModal={() => {
          soundEngine.playPop(680);
          setSelectedItemId(null);
          setShowAvatarModal(true);
        }}
        onStartDragItem={handleStartDragFromDrawer}
        onQuickPlaceItem={handleQuickPlaceFromDrawer}
      />

      {/* ============================================================
          GLOBAL FLOATING DRAG PREVIEW (Thumb-Offset on Touch Screens!)
         ============================================================ */}
      {drawerDrag && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20"
          style={{
            left: drawerDrag.clientX,
            top: drawerDrag.clientY - (drawerDrag.pointerType === 'touch' ? 56 : 0),
            filter: 'drop-shadow(0px 8px 10px rgba(44,30,22,0.35))',
          }}
        >
          <motion.div
            initial={{ scale: 0.75 }}
            animate={{ scale: 1.15, rotate: [-4, 4, -4] }}
            transition={{ rotate: { repeat: Infinity, duration: 0.7 } }}
            className="w-full h-full"
          >
            <DecorationSVG type={drawerDrag.type} />
          </motion.div>
        </div>
      )}

      {/* ============================================================
          MODALS: Onboarding, Card Composer, Envelope Viewer, Polaroid, Clear Confirm
         ============================================================ */}
      {(!roomId || !myPlayer) && (
        <OnboardingModal
          invitedRoomId={invitedRoomId}
          onCreateRoom={(name, color) => enterRoom(generateRoomCode(), name, color)}
          onJoinRoom={(code, name, color) => enterRoom(code, name, color)}
        />
      )}

      <AnimatePresence>
        {showCardComposer && myPlayer && (
          <CardModal
            defaultSender={myPlayer.name}
            defaultRecipient={activePartner?.name || 'แฟนที่รัก 💖'}
            senderId={myPlayer.id}
            existingCardCount={roomState.cards.length}
            onClose={() => setShowCardComposer(false)}
            onSaveCard={handleSaveCard}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingCard && myPlayer && (
          <EnvelopeViewer
            card={viewingCard}
            myPlayerId={myPlayer.id}
            onClose={() => setViewingCard(null)}
            onMarkOpened={handleMarkCardOpened}
            onSendHeart={handleSendHeartReaction}
            onDeleteCard={handleDeleteCard}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPolaroidExport && (
          <PolaroidExport
            stageRef={stageRef}
            coupleLabel={coupleLabel}
            wallTheme={currentWallTheme}
            onClose={() => setShowPolaroidExport(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAvatarModal && (
          <AvatarModal
            config={currentCoupleAvatar}
            petConfig={currentRoamingPet}
            myName={myPlayer?.name || 'คุณ'}
            partnerName={activePartner?.name || 'แฟน 💖'}
            onChange={handleUpdateCoupleAvatar}
            onChangePet={handleUpdateRoamingPet}
            onClose={() => setShowAvatarModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCookieModal && (
          <CookieDecoratorModal
            onClose={() => setShowCookieModal(false)}
            onSaveCookie={handleSaveDiyCookie}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowClearConfirm(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 backdrop-blur-[2px] p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs sketch-card paper-grain p-5 text-center space-y-3"
            >
              <div className="text-3xl">🧹🎄</div>
              <h3 className="text-base font-bold text-espresso">เก็บของตกแต่งทั้งหมดเลยไหม?</h3>
              <p className="text-xs text-espresso-muted">
                ของตกแต่งบนต้นไม้และในห้องจะถูกเก็บออกทั้งหมด (แต่สามารถกดย้อนกลับได้นะ)
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2 text-xs font-bold bg-cream-200 sketch-pill"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleClearRoom}
                  className="flex-1 py-2 text-xs font-bold bg-crimson text-cream-50 sketch-pill"
                >
                  เคลียร์เลย
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
