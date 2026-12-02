import { useEffect, useRef } from 'react';
import {
  CursorState,
  FloatingReaction,
  GreetingCard,
  ItemType,
  PlacedItem,
  PlayerProfile,
} from '../types';

interface UseDemoPartnerOptions {
  enabled: boolean;
  roomId: string;
  myName: string;
  hasRealPartner: boolean;
  onDemoCursor: (cursor: CursorState | null) => void;
  onDemoPlayer: (player: PlayerProfile | null) => void;
  onPlaceItem: (item: PlacedItem) => void;
  onSendDemoCard: (card: GreetingCard) => void;
  onSendReaction: (reaction: FloatingReaction) => void;
  onSparkle: (x: number, y: number) => void;
}

const DEMO_PLAN: Array<{ type: ItemType; x: number; y: number; scale?: number; rot?: number }> = [
  { type: 'santa-ornament', x: 52, y: 31, scale: 0.95, rot: 7 },
  { type: 'reindeer-ornament', x: 39, y: 43, scale: 0.95, rot: -10 },
  { type: 'penguin-ornament', x: 58, y: 54, scale: 0.95, rot: 5 },
  { type: 'sleeping-cat', x: 26, y: 84, scale: 1.0, rot: 0 },
  { type: 'gingerbread-house', x: 11, y: 44.5, scale: 0.9, rot: 0 },
  { type: 'stocking-patterned', x: 17.5, y: 55.5, scale: 0.95, rot: 2 },
  { type: 'cozy-corgi', x: 67, y: 83, scale: 0.96, rot: 0 },
  { type: 'bauble-heart', x: 36, y: 63, scale: 0.95, rot: -6 },
  { type: 'mini-train', x: 48.5, y: 85.5, scale: 0.96, rot: -2 },
  { type: 'festive-cushion', x: 84, y: 71, scale: 1.0, rot: -8 },
];

export function useDemoPartner({
  enabled,
  myName,
  hasRealPartner,
  onDemoCursor,
  onDemoPlayer,
  onPlaceItem,
  onSendDemoCard,
  onSendReaction,
  onSparkle,
}: UseDemoPartnerOptions): void {
  const stepRef = useRef(0);
  const cardSentRef = useRef(false);
  const posRef = useRef({ x: 74, y: 58 });

  // Keep latest callbacks in refs so intervals stay super smooth
  const cbRef = useRef({
    onDemoCursor,
    onDemoPlayer,
    onPlaceItem,
    onSendDemoCard,
    onSendReaction,
    onSparkle,
    myName,
  });
  cbRef.current = {
    onDemoCursor,
    onDemoPlayer,
    onPlaceItem,
    onSendDemoCard,
    onSendReaction,
    onSparkle,
    myName,
  };

  useEffect(() => {
    if (!enabled || hasRealPartner) {
      cbRef.current.onDemoPlayer(null);
      cbRef.current.onDemoCursor(null);
      return;
    }

    const demoPlayer: PlayerProfile = {
      id: 'demo-partner',
      name: 'แฟน 💖',
      color: 'pink',
      isDemo: true,
      lastSeen: Date.now(),
    };
    cbRef.current.onDemoPlayer(demoPlayer);

    const emitCursor = (
      x: number,
      y: number,
      isDragging = false,
      draggingType: ItemType | null = null,
      sparkleAt?: number
    ) => {
      posRef.current = { x, y };
      cbRef.current.onDemoCursor({
        playerId: demoPlayer.id,
        name: demoPlayer.name,
        color: 'pink',
        x,
        y,
        isDragging,
        draggingType,
        sparkleAt,
        updatedAt: Date.now(),
      });
    };

    emitCursor(74, 58, false, null);

    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const glideTo = async (
      tx: number,
      ty: number,
      durationMs: number,
      isDragging = false,
      draggingType: ItemType | null = null
    ) => {
      const startX = posRef.current.x;
      const startY = posRef.current.y;
      const steps = Math.max(8, Math.round(durationMs / 45));
      for (let i = 1; i <= steps; i++) {
        if (cancelled) return;
        const t = i / steps;
        // Ease in-out cubic
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const arc = Math.sin(t * Math.PI) * 3.5;
        emitCursor(
          startX + (tx - startX) * ease,
          startY + (ty - startY) * ease - arc,
          isDragging,
          draggingType
        );
        await wait(45);
      }
    };

    const runLoop = async () => {
      await wait(900);

      while (!cancelled) {
        const action = DEMO_PLAN[stepRef.current % DEMO_PLAN.length];
        stepRef.current += 1;

        // Move down toward drawer as if picking an ornament
        await glideTo(45 + ((stepRef.current * 13) % 30), 91, 900, false, null);
        if (cancelled) return;
        await wait(450);

        // Drag the ornament gracefully to its cozy target spot
        await glideTo(action.x, action.y, 1300, true, action.type);
        if (cancelled) return;

        // Drop ornament with sparkle!
        const jitterX = (Math.random() - 0.5) * 2.5;
        const jitterY = (Math.random() - 0.5) * 2.0;
        const finalX = Math.max(6, Math.min(94, action.x + jitterX));
        const finalY = Math.max(10, Math.min(92, action.y + jitterY));

        cbRef.current.onPlaceItem({
          id: `demo-item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: action.type,
          x: finalX,
          y: finalY,
          scale: action.scale ?? 0.95,
          rotation: action.rot ?? 0,
          flipX: false,
          zIndex: 15 + stepRef.current,
          placedBy: demoPlayer.id,
        });
        cbRef.current.onSparkle(finalX, finalY);
        emitCursor(finalX, finalY, false, null, Date.now());

        await wait(1200);

        // After placing 2 items, send a sweet secret Christmas card under the tree once!
        if (!cardSentRef.current && stepRef.current === 2) {
          cardSentRef.current = true;
          await glideTo(63, 88, 900, false, null);
          if (cancelled) return;

          cbRef.current.onSendDemoCard({
            id: `demo-card-${Date.now()}`,
            recipient: cbRef.current.myName || 'คุณ',
            message:
              'Merry Christmas นะค้าบ 🎄✨\nขอบคุณที่อยู่ข้างๆ กันตลอดปีนี้เลยนะ\nขอให้คริสต์มาสปีนี้อบอุ่นเหมือนโกโก้ร้อนข้างเตาผิง และอยู่แต่งต้นคริสต์มาสด้วยกันไปทุกๆ ปีเลยนะ 💖',
            sender: 'แฟน 💖',
            senderId: demoPlayer.id,
            paperStyle: 'plaid',
            stickers: ['holly', 'heart'],
            sealed: true,
            openedBy: [],
            createdAt: Date.now(),
            x: 63,
            y: 88,
            rotation: 5,
          });
          cbRef.current.onSparkle(63, 88);
          await wait(1100);
        }

        // Occasionally send a loving floating heart reaction
        if (stepRef.current % 3 === 0) {
          cbRef.current.onSendReaction({
            id: `demo-heart-${Date.now()}`,
            senderId: demoPlayer.id,
            senderName: demoPlayer.name,
            x: 42 + Math.random() * 20,
            y: 65,
            createdAt: Date.now(),
          });
        }

        // Wander curiously around the room admiring decorations
        await glideTo(28 + Math.random() * 44, 34 + Math.random() * 34, 1500, false, null);
        await wait(3200);
      }
    };

    runLoop();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      cbRef.current.onDemoPlayer(null);
      cbRef.current.onDemoCursor(null);
    };
  }, [enabled, hasRealPartner]);
}
