import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CURSOR_COLOR_META,
  CursorColor,
  CursorState,
  FloatingReaction,
  GreetingCard,
  ItemType,
  LightsConfig,
  PlacedItem,
  PlayerProfile,
  RoomState,
  SparkleBurst,
  TabId,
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
import { useDemoPartner } from './hooks/useDemoPartner';

/** Resize an uploaded local photo into a compact 180x180 square data URL for hanging Polaroid sync */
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
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Visual effects
  const [sparkles, setSparkles] = useState<SparkleBurst[]>([]);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);

  // Active drawer drag state (floating preview under finger/cursor)
  const [drawerDrag, setDrawerDrag] = useState<{
    type: ItemType;
    pointerId: number;
    pointerType: string;
    clientX: number;
    clientY: number;
  } | null>(null);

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

  // Commit room state locally + broadcast over Firebase / BroadcastChannel
  const commitRoomState = useCallback(
    (updater: (prev: RoomState) => RoomState, recordUndo = false) => {
      setRoomState((prev) => {
        if (recordUndo) {
          setHistoryStack((h) => [...h.slice(-19), prev.items]);
        }
        const next = { ...updater(prev), updatedAt: Date.now() };
        syncRef.current?.updateRoomState(next);
        return next;
      });
    },
    []
  );

  // Connect real-time multiplayer sync once player enters a room
  useEffect(() => {
    if (!roomId || !myPlayer) return;

    const service = new RoomSyncService(roomId, myPlayer, {
      onRoomState: (incoming) => {
        setRoomState(incoming);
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
      onStatusChange: setSyncStatus,
    });

    syncRef.current = service;
    service.connect();

    return () => {
      service.disconnect();
      syncRef.current = null;
    };
  }, [roomId, myPlayer, spawnReactionVisual]);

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
      commitRoomState((prev) => ({ ...prev, items: [...prev.items, item] }), false);
    },
    onSendDemoCard: (card) => {
      soundEngine.playPaperRustle();
      commitRoomState((prev) => ({ ...prev, cards: [...prev.cards, card] }), false);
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

  // Place a new decoration item onto the room canvas
  const addDecorationAt = useCallback(
    (type: ItemType, x: number, y: number) => {
      if (!myPlayer) return;
      const maxZ = roomStateRef.current.items.reduce((m, it) => Math.max(m, it.zIndex), 10);
      const newItem: PlacedItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        x,
        y,
        scale: 1,
        rotation: 0,
        flipX: false,
        zIndex: maxZ + 1,
        placedBy: myPlayer.id,
      };
      commitRoomState((prev) => ({ ...prev, items: [...prev.items, newItem] }), true);
      setSelectedItemId(newItem.id);
      spawnSparkle(x, y);
      soundEngine.playChime();
      broadcastMyCursor(x, y, false, null, true);

      if (type === 'mini-polaroid') {
        showToast('แตะปุ่ม 📷 บนโพลารอยด์ เพื่อใส่รูปคู่ของเราได้เลย!');
      }
    },
    [myPlayer, commitRoomState, spawnSparkle, broadcastMyCursor, showToast]
  );

  // Window-level pointer listeners while dragging a new item from the Bottom Drawer
  useEffect(() => {
    if (!drawerDrag) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerId !== drawerDrag.pointerId) return;
      setDrawerDrag((prev) =>
        prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : null
      );

      const stageRect = stageRef.current?.getBoundingClientRect();
      if (stageRect) {
        const touchOffset = drawerDrag.pointerType === 'touch' ? 56 : 0;
        const dropY = e.clientY - touchOffset;
        if (
          e.clientX >= stageRect.left &&
          e.clientX <= stageRect.right &&
          dropY >= stageRect.top &&
          dropY <= stageRect.bottom
        ) {
          const nx = ((e.clientX - stageRect.left) / stageRect.width) * 100;
          const ny = ((dropY - stageRect.top) / stageRect.height) * 100;
          broadcastMyCursor(nx, ny, true, drawerDrag.type);
        }
      }
    };

    const handleUp = (e: PointerEvent) => {
      if (e.pointerId !== drawerDrag.pointerId) return;
      const stageRect = stageRef.current?.getBoundingClientRect();
      const touchOffset = drawerDrag.pointerType === 'touch' ? 56 : 0;
      const dropY = e.clientY - touchOffset;

      if (
        stageRect &&
        e.clientX >= stageRect.left - 18 &&
        e.clientX <= stageRect.right + 18 &&
        dropY >= stageRect.top - 18 &&
        dropY <= stageRect.bottom + 18
      ) {
        const nx = Math.max(4, Math.min(96, ((e.clientX - stageRect.left) / stageRect.width) * 100));
        const ny = Math.max(5, Math.min(95, ((dropY - stageRect.top) / stageRect.height) * 100));
        addDecorationAt(drawerDrag.type, nx, ny);
      }
      setDrawerDrag(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [drawerDrag, addDecorationAt, broadcastMyCursor]);

  const handleStartDragFromDrawer = (type: ItemType, e: React.PointerEvent) => {
    soundEngine.playPop(540);
    setSelectedItemId(null);
    setDrawerDrag({
      type,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      clientX: e.clientX,
      clientY: e.clientY,
    });
  };

  const handleQuickPlaceFromDrawer = (type: ItemType) => {
    const pos = getSmartDropPosition(type, roomStateRef.current.items.length);
    addDecorationAt(type, pos.x, pos.y);
  };

  // Placed item actions
  const handleMovePlacedItem = useCallback(
    (id: string, x: number, y: number, finished: boolean) => {
      setRoomState((prev) => {
        const nextItems = prev.items.map((it) => (it.id === id ? { ...it, x, y } : it));
        const next: RoomState = { ...prev, items: nextItems, updatedAt: Date.now() };
        if (finished) {
          syncRef.current?.updateRoomState(next);
          spawnSparkle(x, y);
          soundEngine.playPop(680);
        } else {
          // Throttle live item drag sync smoothly (the transport queues updates)
          if (Date.now() - lastCursorSentRef.current >= 33) {
            syncRef.current?.updateRoomState(next, { live: true });
          }
        }
        return next;
      });
    },
    [spawnSparkle]
  );

  const handleUpdateItem = useCallback(
    (id: string, patch: Partial<PlacedItem>) => {
      soundEngine.playPop(640);
      commitRoomState(
        (prev) => ({
          ...prev,
          items: prev.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
        }),
        true
      );
    },
    [commitRoomState]
  );

  const handleDeleteItem = useCallback(
    (id: string) => {
      soundEngine.playPop(420);
      setSelectedItemId(null);
      commitRoomState(
        (prev) => ({
          ...prev,
          items: prev.items.filter((it) => it.id !== id),
        }),
        true
      );
    },
    [commitRoomState]
  );

  const handleBringToFront = useCallback(
    (id: string) => {
      soundEngine.playPop(720);
      commitRoomState((prev) => {
        const maxZ = prev.items.reduce((m, it) => Math.max(m, it.zIndex), 10);
        return {
          ...prev,
          items: prev.items.map((it) => (it.id === id ? { ...it, zIndex: maxZ + 1 } : it)),
        };
      }, false);
    },
    [commitRoomState]
  );

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    soundEngine.playPop(480);
    const previousItems = historyStack[historyStack.length - 1];
    setHistoryStack((h) => h.slice(0, -1));
    setSelectedItemId(null);
    commitRoomState((prev) => ({ ...prev, items: previousItems }), false);
    showToast('ย้อนกลับการตกแต่งล่าสุดแล้ว ↩️');
  };

  const handleClearRoom = () => {
    soundEngine.playPop(380);
    setSelectedItemId(null);
    setShowClearConfirm(false);
    setShowSettingsMenu(false);
    commitRoomState((prev) => ({ ...prev, items: [] }), true);
    showToast('เคลียร์ของตกแต่งเรียบร้อย เริ่มแต่งใหม่ได้เลย ✨');
  };

  const handleUpdateLights = (patch: Partial<LightsConfig>) => {
    soundEngine.playSparkle();
    commitRoomState((prev) => ({ ...prev, lights: { ...prev.lights, ...patch } }), false);
  };

  // Mini Polaroid custom photo upload handler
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
      showToast('ใส่รูปคู่ในโพลารอยด์เรียบร้อยแล้ว 💖📷');
    } catch {
      showToast('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้ กรุณาลองรูปอื่นนะ');
    }
  };

  // Invite link share / copy handler
  const handleShareInviteLink = async () => {
    if (!roomId) return;
    soundEngine.playPop(700);
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomId)}`;

    // Try native mobile share sheet on touch devices first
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

    // Rock-solid fallback copy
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

  // Greeting Cards handlers
  const handleSaveCard = (card: GreetingCard) => {
    soundEngine.playPaperRustle();
    soundEngine.playChime();
    setShowCardComposer(false);
    commitRoomState((prev) => ({ ...prev, cards: [...prev.cards, card] }), false);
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
      commitRoomState((prev) => ({
        ...prev,
        cards: prev.cards.map((c) => {
          if (c.id !== cardId) return c;
          const opened = c.openedBy || [];
          if (opened.includes(myPlayer.id)) return c;
          return { ...c, openedBy: [...opened, myPlayer.id] };
        }),
      }));
    },
    [myPlayer, commitRoomState]
  );

  const handleDeleteCard = (cardId: string) => {
    soundEngine.playPop(420);
    setViewingCard(null);
    commitRoomState((prev) => ({
      ...prev,
      cards: prev.cards.filter((c) => c.id !== cardId),
    }));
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
      {/* Hidden photo upload input for Mini Polaroid ornament */}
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
                title="ตั้งค่าห้อง • ระดับเสียง • โหมดจำลองแฟน • เคลียร์ห้อง"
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
              className="absolute right-3 top-12 z-50 w-64 sketch-card paper-grain p-3 space-y-2.5 text-xs"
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
          cards={roomState.cards}
          myPlayerId={myPlayer?.id || ''}
          selectedItemId={selectedItemId}
          partnerCursors={partnerCursors}
          sparkles={sparkles}
          reactions={reactions}
          isDraggingFromDrawer={Boolean(drawerDrag)}
          onSelectItem={setSelectedItemId}
          onMoveItem={handleMovePlacedItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onBringToFront={handleBringToFront}
          onRequestPolaroidPhoto={handleRequestPolaroidPhoto}
          onOpenCard={handleOpenCard}
          onPointerMoveNormalized={broadcastMyCursor}
          captureMode={showPolaroidExport}
        />

        {/* Quick Floating Undo & Demo Hint Chips on Stage Corner */}
        {roomId && !showPolaroidExport && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-20 flex items-start justify-between">
            <div className="pointer-events-auto flex items-center gap-1.5">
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
        onUpdateLights={handleUpdateLights}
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
            onClose={() => setShowPolaroidExport(false)}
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
