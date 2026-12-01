import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CURSOR_COLOR_META, CursorColor } from '../types';
import { normalizeRoomCode } from '../services/syncService';
import { DecorationSVG, MiniTreeIcon } from './HandDrawnSVGs';

interface OnboardingModalProps {
  invitedRoomId: string | null;
  onCreateRoom: (name: string, color: CursorColor) => void;
  onJoinRoom: (roomId: string, name: string, color: CursorColor) => void;
}

const COLOR_OPTIONS: CursorColor[] = ['green', 'pink', 'gold', 'blue'];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  invitedRoomId,
  onCreateRoom,
  onJoinRoom,
}) => {
  const isJoiningViaLink = Boolean(invitedRoomId);
  const [name, setName] = useState(isJoiningViaLink ? 'แฟน 💖' : 'คุณ');
  const [color, setColor] = useState<CursorColor>(isJoiningViaLink ? 'pink' : 'green');
  const [joinCode, setJoinCode] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  const handlePrimarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || (isJoiningViaLink ? 'แฟน 💖' : 'คุณ');
    if (invitedRoomId) {
      onJoinRoom(invitedRoomId, cleanName, color);
    } else {
      onCreateRoom(cleanName, color);
    }
  };

  const handleJoinExisting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    const cleanName = name.trim() || 'แฟน 💖';
    onJoinRoom(normalizeRoomCode(joinCode), cleanName, color);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 backdrop-blur-[3px] p-4">
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="w-full max-w-md sketch-card paper-grain p-5 sm:p-6 relative overflow-hidden"
      >
        {/* Cute floating corner illustrations */}
        <div className="w-11 h-11 absolute -top-1 -left-1 -rotate-12 opacity-90 pointer-events-none">
          <DecorationSVG type="velvet-bow" />
        </div>
        <div className="w-10 h-10 absolute top-1 right-1 rotate-12 opacity-90 pointer-events-none">
          <DecorationSVG type="star-topper" />
        </div>

        {/* Title Header */}
        <div className="text-center mt-1 mb-4">
          <div className="inline-flex items-center justify-center gap-1.5 mb-1">
            <MiniTreeIcon className="w-7 h-7" />
            <h1 className="font-title text-2xl sm:text-3xl font-bold text-espresso tracking-tight">
              Our Cozy Christmas
            </h1>
            <MiniTreeIcon className="w-7 h-7" />
          </div>

          {isJoiningViaLink ? (
            <div className="mt-1.5 inline-flex flex-col items-center">
              <span className="px-3 py-0.5 rounded-full bg-partner-love/70 border-2 border-espresso text-xs font-bold text-espresso">
                ห้องคริสต์มาส • {invitedRoomId}
              </span>
              <p className="text-xs sm:text-sm text-espresso-soft mt-1.5">
                แฟนชวนมาแต่งต้นคริสต์มาสและเขียนการ์ดด้วยกัน ✨
              </p>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-espresso-soft">
              แต่งต้นคริสต์มาส ห้องนั่งเล่น และเขียนการ์ดลับให้กันแบบเรียลไทม์ 🎄💌
            </p>
          )}
        </div>

        <form onSubmit={handlePrimarySubmit} className="space-y-4">
          {/* Nickname input */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-espresso mb-1">
              ชื่อเล่นของคุณในห้องนี้
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={22}
              placeholder={isJoiningViaLink ? 'แฟน 💖' : 'คุณ'}
              className="w-full px-3.5 py-2.5 text-sm sm:text-base font-bold text-espresso sketch-input"
            />
          </div>

          {/* Cursor color swatch picker (shown cleanly on create, optional compact on invite) */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-espresso mb-1.5">
              สีป้ายชื่อและเคอร์เซอร์ของคุณ
            </label>
            <div className="grid grid-cols-4 gap-2">
              {COLOR_OPTIONS.map((c) => {
                const meta = CURSOR_COLOR_META[c];
                const active = color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border-2 transition-all ${
                      active
                        ? 'border-espresso shadow-sketch-sm -translate-y-0.5 ring-2 ring-fairy-gold'
                        : 'border-espresso/45 opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: meta.bg }}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border-[1.8px] border-espresso"
                      style={{ backgroundColor: meta.bg }}
                    />
                    <span className="text-[10px] sm:text-[11px] font-bold" style={{ color: meta.text }}>
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary CTA */}
          <button
            type="submit"
            className={`w-full py-3 px-4 text-sm sm:text-base font-bold sketch-pill flex items-center justify-center gap-2 ${
              isJoiningViaLink
                ? 'bg-partner-love text-espresso'
                : 'bg-partner-self text-espresso'
            }`}
          >
            <span>
              {isJoiningViaLink
                ? 'เข้าร่วมแต่งห้องกับแฟน 💖'
                : 'สร้างห้องคริสต์มาสของเรา 🎄'}
            </span>
          </button>

          <p className="text-center text-[10px] sm:text-[11px] leading-snug text-espresso-muted">
            ไม่ต้องสมัครหรือติดตั้งอะไร — แชร์ลิงก์ให้แฟนแล้วเปิดพร้อมกันคนละมือถือก็เล่นด้วยกันได้เลย 💞
          </p>
        </form>

        {/* Secondary option: enter an existing room code */}
        {!isJoiningViaLink && (
          <div className="mt-4 pt-3.5 border-t-2 border-dashed border-espresso/25">
            {!showJoinInput ? (
              <button
                type="button"
                onClick={() => setShowJoinInput(true)}
                className="w-full text-center text-xs sm:text-sm font-bold text-espresso-soft hover:text-crimson underline decoration-dashed underline-offset-4"
              >
                มีรหัสห้องที่แฟนส่งมาแล้ว? กดเพื่อเข้าห้อง 🔗
              </button>
            ) : (
              <form onSubmit={handleJoinExisting} className="space-y-2">
                <label className="block text-xs font-bold text-espresso-soft">
                  กรอกรหัสห้อง (เช่น XMAS-7K3P-9QW2)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="XMAS-7K3P-9QW2"
                    className="flex-1 px-3 py-2 text-sm font-bold uppercase sketch-input"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs sm:text-sm font-bold bg-fairy-gold text-espresso sketch-btn shrink-0"
                  >
                    เข้าห้อง
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
