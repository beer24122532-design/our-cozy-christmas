import React, { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { AmbianceMode, ItemType, LightsConfig, TabId, TwinkleMode } from '../types';
import { CATALOG_ITEMS } from '../data/catalog';
import { DecorationSVG } from './HandDrawnSVGs';

interface DecorationDrawerProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  lights: LightsConfig;
  onUpdateLights: (patch: Partial<LightsConfig>) => void;
  onStartDragItem: (type: ItemType, e: React.PointerEvent) => void;
  onQuickPlaceItem: (type: ItemType) => void;
}

const TABS: Array<{ id: TabId; label: string; badge: string }> = [
  { id: 'ornaments', label: 'ของตกแต่ง', badge: '🎄' },
  { id: 'lights', label: 'ไฟวิบวับ', badge: '✨' },
  { id: 'room', label: 'ตกแต่งห้อง', badge: '🎁' },
];

export const DecorationDrawer: React.FC<DecorationDrawerProps> = ({
  activeTab,
  onTabChange,
  lights,
  onUpdateLights,
  onStartDragItem,
  onQuickPlaceItem,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pointerTrackRef = useRef<{
    type: ItemType;
    pointerId: number;
    startX: number;
    startY: number;
    startScrollLeft: number;
    mode: 'pending' | 'scroll' | 'drag';
  } | null>(null);

  const visibleItems = useMemo(
    () => CATALOG_ITEMS.filter((item) => item.tab === activeTab),
    [activeTab]
  );

  // Reset horizontal scroll cleanly whenever switching tabs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
  }, [activeTab]);

  const scrollTray = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  const handleCardPointerDown = (type: ItemType, e: React.PointerEvent) => {
    // Only primary touch/mouse button
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore if browser disallows capture
    }
    pointerTrackRef.current = {
      type,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: scrollRef.current?.scrollLeft ?? 0,
      mode: 'pending',
    };
  };

  const handleCardPointerMove = (e: React.PointerEvent) => {
    const track = pointerTrackRef.current;
    if (!track || track.pointerId !== e.pointerId) return;
    if (track.mode === 'drag') return;

    const dx = e.clientX - track.startX;
    const dy = e.clientY - track.startY;
    const dist = Math.hypot(dx, dy);

    if (track.mode === 'pending' && dist > 8) {
      // Predominantly horizontal swipe on touch scrolls tray cleanly; upward or mouse drag picks up item!
      if (e.pointerType === 'touch' && Math.abs(dx) > Math.abs(dy) * 1.25 && dy > -14) {
        track.mode = 'scroll';
      } else {
        track.mode = 'drag';
        try {
          (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        onStartDragItem(track.type, e);
        return;
      }
    }

    if (track.mode === 'scroll' && scrollRef.current) {
      scrollRef.current.scrollLeft = track.startScrollLeft - dx;
    }
  };

  const handleCardPointerUp = (e: React.PointerEvent) => {
    const track = pointerTrackRef.current;
    if (!track || track.pointerId !== e.pointerId) return;

    // Clean quick tap without dragging places the item in a cozy default spot!
    if (track.mode === 'pending') {
      onQuickPlaceItem(track.type);
    }
    pointerTrackRef.current = null;
  };

  return (
    <section
      aria-label="ถาดของตกแต่ง"
      className="relative z-30 w-full bg-cream-100 border-t-[2.5px] border-espresso paper-grain shrink-0 pb-[env(safe-area-inset-bottom)]"
    >
      {/* Hand-drawn Tab Header Strip */}
      <div className="flex items-end justify-center gap-1.5 sm:gap-2.5 px-3 -mt-3.5 pt-0.5">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative px-3.5 sm:px-5 py-1.5 text-xs sm:text-sm font-bold border-2 border-espresso rounded-t-2xl transition-all ${
                active
                  ? 'bg-cream-100 text-espresso -mb-[2px] pb-2 z-10 shadow-[0_-2px_0_rgba(44,30,22,0.06)]'
                  : 'bg-cream-200 text-espresso-soft hover:bg-cream-300/80 mb-0.5'
              }`}
            >
              <span className="mr-1">{tab.badge}</span>
              {tab.label}
              {active && (
                <span className="absolute left-3 right-3 bottom-0.5 h-[3px] rounded-full bg-crimson/70" />
              )}
            </button>
          );
        })}
      </div>

      {/* Border divider line behind tabs */}
      <div className="w-full h-[2px] bg-espresso/20" />

      {/* Tray Container with Left/Right Arrows */}
      <div className="relative flex items-center px-1.5 sm:px-3 py-2 sm:py-2.5">
        {/* Left scroll arrow */}
        <button
          type="button"
          aria-label="เลื่อนซ้าย"
          onClick={() => scrollTray(-1)}
          className="shrink-0 w-7 h-12 sm:w-8 sm:h-14 flex items-center justify-center rounded-xl bg-cream-200 hover:bg-fairy-gold/50 border-2 border-espresso shadow-sketch-sm text-lg font-bold text-espresso active:translate-y-0.5 mr-1"
        >
          ‹
        </button>

        {/* Horizontally Scrollable Tray */}
        <div
          ref={scrollRef}
          className="flex-1 flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar py-1 px-1"
        >
          {/* TAB 2 SPECIAL CONTROLS: Toggleable Lights, Twinkle Mode & Room Ambiance */}
          {activeTab === 'lights' && (
            <>
              {/* Toggle: Warm Tree Fairy Lights */}
              <button
                type="button"
                onClick={() => onUpdateLights({ warmTreeLights: !lights.warmTreeLights })}
                className={`shrink-0 w-[86px] sm:w-[96px] h-[82px] sm:h-[88px] flex flex-col items-center justify-center gap-1 px-1.5 rounded-2xl border-2 border-espresso shadow-sketch-sm transition-transform active:scale-95 ${
                  lights.warmTreeLights ? 'bg-fairy-gold/55' : 'bg-cream-50'
                }`}
              >
                <svg viewBox="0 0 48 36" className="w-10 h-8" fill="none">
                  <path d="M4 12 Q24 24 44 12" stroke="#2C1E16" strokeWidth="2.2" />
                  {[11, 24, 37].map((cx, i) => (
                    <g key={i}>
                      {lights.warmTreeLights && (
                        <circle cx={cx} cy={i === 1 ? 21 : 17} r="8" fill="#FFD166" opacity="0.55" />
                      )}
                      <circle
                        cx={cx}
                        cy={i === 1 ? 21 : 17}
                        r="4.2"
                        fill={lights.warmTreeLights ? '#FFF2A6' : '#E5D5BC'}
                        stroke="#2C1E16"
                        strokeWidth="1.9"
                      />
                    </g>
                  ))}
                </svg>
                <span className="text-[10px] sm:text-[11px] font-bold leading-tight text-center">
                  ไฟวอร์มต้นไม้
                </span>
                <span className="text-[9px] font-bold px-1.5 rounded-full border border-espresso bg-cream-50">
                  {lights.warmTreeLights ? 'เปิดอยู่' : 'ปิด'}
                </span>
              </button>

              {/* Toggle: Multicolor Vintage String Lights */}
              <button
                type="button"
                onClick={() =>
                  onUpdateLights({ multicolorTreeLights: !lights.multicolorTreeLights })
                }
                className={`shrink-0 w-[86px] sm:w-[96px] h-[82px] sm:h-[88px] flex flex-col items-center justify-center gap-1 px-1.5 rounded-2xl border-2 border-espresso shadow-sketch-sm transition-transform active:scale-95 ${
                  lights.multicolorTreeLights ? 'bg-partner-love/55' : 'bg-cream-50'
                }`}
              >
                <svg viewBox="0 0 48 36" className="w-10 h-8" fill="none">
                  <path d="M4 11 Q24 23 44 11" stroke="#2C1E16" strokeWidth="2.2" />
                  <ellipse cx="12" cy="17" rx="3.8" ry="5.5" fill="#E8534A" stroke="#2C1E16" strokeWidth="1.8" />
                  <ellipse cx="24" cy="21" rx="3.8" ry="5.5" fill="#58B368" stroke="#2C1E16" strokeWidth="1.8" />
                  <ellipse cx="36" cy="17" rx="3.8" ry="5.5" fill="#5FA8D3" stroke="#2C1E16" strokeWidth="1.8" />
                </svg>
                <span className="text-[10px] sm:text-[11px] font-bold leading-tight text-center">
                  ไฟสีวินเทจ
                </span>
                <span className="text-[9px] font-bold px-1.5 rounded-full border border-espresso bg-cream-50">
                  {lights.multicolorTreeLights ? 'เปิดอยู่' : 'ปิด'}
                </span>
              </button>

              {/* Toggle: Window Curtain Fairy Lights */}
              <button
                type="button"
                onClick={() =>
                  onUpdateLights({ windowCurtainLights: !lights.windowCurtainLights })
                }
                className={`shrink-0 w-[86px] sm:w-[96px] h-[82px] sm:h-[88px] flex flex-col items-center justify-center gap-1 px-1.5 rounded-2xl border-2 border-espresso shadow-sketch-sm transition-transform active:scale-95 ${
                  lights.windowCurtainLights ? 'bg-partner-sky/65' : 'bg-cream-50'
                }`}
              >
                <svg viewBox="0 0 48 36" className="w-10 h-8" fill="none">
                  <rect x="7" y="4" width="34" height="28" rx="3" fill="#21385D" stroke="#2C1E16" strokeWidth="2" />
                  {[16, 24, 32].map((sx) => (
                    <g key={sx}>
                      <line x1={sx} y1="6" x2={sx} y2="27" stroke="#FFD166" strokeWidth="1.3" />
                      <circle cx={sx} cy="13" r="2.2" fill={lights.windowCurtainLights ? '#FFF5B8' : '#7C8BA1'} />
                      <circle cx={sx} cy="22" r="2.2" fill={lights.windowCurtainLights ? '#FFD166' : '#7C8BA1'} />
                    </g>
                  ))}
                </svg>
                <span className="text-[10px] sm:text-[11px] font-bold leading-tight text-center">
                  ไฟม่านหน้าต่าง
                </span>
                <span className="text-[9px] font-bold px-1.5 rounded-full border border-espresso bg-cream-50">
                  {lights.windowCurtainLights ? 'เปิดอยู่' : 'ปิด'}
                </span>
              </button>

              {/* Twinkle Mode Selector Card */}
              <div className="shrink-0 h-[82px] sm:h-[88px] flex flex-col justify-between px-2.5 py-1.5 rounded-2xl border-2 border-espresso bg-cream-50 shadow-sketch-sm">
                <span className="text-[10px] font-bold text-espresso-soft text-center">
                  จังหวะไฟกระพริบ
                </span>
                <div className="flex gap-1">
                  {(
                    [
                      { id: 'steady', label: 'นิ่ง' },
                      { id: 'slow', label: 'ช้าๆ' },
                      { id: 'sparkle', label: 'วิบวับ' },
                    ] as Array<{ id: TwinkleMode; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateLights({ twinkleMode: m.id })}
                      className={`px-2 py-1 text-[10px] sm:text-[11px] font-bold rounded-xl border-[1.8px] border-espresso transition-colors ${
                        lights.twinkleMode === m.id
                          ? 'bg-fairy-gold text-espresso'
                          : 'bg-cream-200/70 text-espresso-soft hover:bg-cream-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Room Lighting Ambiance Selector Card */}
              <div className="shrink-0 h-[82px] sm:h-[88px] flex flex-col justify-between px-2.5 py-1.5 rounded-2xl border-2 border-espresso bg-cream-50 shadow-sketch-sm">
                <span className="text-[10px] font-bold text-espresso-soft text-center">
                  บรรยากาศแสงห้อง
                </span>
                <div className="flex gap-1">
                  {(
                    [
                      { id: 'warm', label: 'สีทอง' },
                      { id: 'dim', label: 'ไฟสลัว' },
                      { id: 'snowy', label: 'คืนหิมะ' },
                    ] as Array<{ id: AmbianceMode; label: string }>
                  ).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => onUpdateLights({ ambiance: a.id })}
                      className={`px-2 py-1 text-[10px] sm:text-[11px] font-bold rounded-xl border-[1.8px] border-espresso transition-colors ${
                        lights.ambiance === a.id
                          ? 'bg-partner-self text-espresso'
                          : 'bg-cream-200/70 text-espresso-soft hover:bg-cream-200'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Small vertical separator before draggable light props */}
              <div className="shrink-0 w-[2px] h-12 bg-espresso/20 rounded-full mx-0.5" />
            </>
          )}

          {/* DRAGGABLE ILLUSTRATED DECORATION CARDS */}
          {visibleItems.map((item) => (
            <motion.div
              key={item.type}
              whileHover={{ rotate: [-2, 2, -1, 0], scale: 1.04 }}
              whileTap={{ scale: 0.94, rotate: -3 }}
              transition={{ duration: 0.25 }}
              onPointerDown={(e) => handleCardPointerDown(item.type, e)}
              onPointerMove={handleCardPointerMove}
              onPointerUp={handleCardPointerUp}
              onPointerCancel={() => {
                pointerTrackRef.current = null;
              }}
              className="shrink-0 touch-none cursor-grab active:cursor-grabbing w-[84px] sm:w-[92px] h-[82px] sm:h-[88px] flex flex-col items-center justify-center gap-0.5 px-1 py-1 rounded-2xl bg-cream-50 hover:bg-fairy-gold/25 border-2 border-espresso shadow-sketch-sm"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 pointer-events-none flex items-center justify-center">
                <DecorationSVG type={item.type} />
              </div>
              <span className="text-[9.5px] sm:text-[10.5px] font-bold text-espresso leading-tight text-center whitespace-nowrap pointer-events-none">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Right scroll arrow */}
        <button
          type="button"
          aria-label="เลื่อนขวา"
          onClick={() => scrollTray(1)}
          className="shrink-0 w-7 h-12 sm:w-8 sm:h-14 flex items-center justify-center rounded-xl bg-cream-200 hover:bg-fairy-gold/50 border-2 border-espresso shadow-sketch-sm text-lg font-bold text-espresso active:translate-y-0.5 ml-1"
        >
          ›
        </button>
      </div>
    </section>
  );
};
