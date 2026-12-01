import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CardPaperStyle, CardSticker, GreetingCard } from '../types';
import { CardStickerSVG, WaxEnvelopeSVG } from './HandDrawnSVGs';

interface CardModalProps {
  defaultSender: string;
  defaultRecipient: string;
  senderId: string;
  existingCardCount: number;
  onClose: () => void;
  onSaveCard: (card: GreetingCard) => void;
}

const PAPER_STYLES: Array<{ id: CardPaperStyle; label: string; bg: string; borderClass: string }> = [
  { id: 'cream', label: 'กระดาษครีม', bg: '#FFF9EC', borderClass: 'border-espresso' },
  { id: 'plaid', label: 'ขอบสก็อตแดง', bg: '#FFF2EB', borderClass: 'border-crimson' },
  { id: 'snowy', label: 'ขอบสนหิมะ', bg: '#F0F7FC', borderClass: 'border-pine' },
];

const STICKERS: Array<{ id: CardSticker; label: string }> = [
  { id: 'holly', label: 'ใบฮอลลี่' },
  { id: 'heart', label: 'หัวใจ' },
  { id: 'snowman', label: 'สโนว์แมน' },
  { id: 'mistletoe', label: 'มิสเซิลโท' },
];

export const CardModal: React.FC<CardModalProps> = ({
  defaultSender,
  defaultRecipient,
  senderId,
  existingCardCount,
  onClose,
  onSaveCard,
}) => {
  const [paperStyle, setPaperStyle] = useState<CardPaperStyle>('cream');
  const [stickers, setStickers] = useState<CardSticker[]>(['holly', 'heart']);
  const [recipient, setRecipient] = useState(defaultRecipient || 'แฟนที่รัก 💖');
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState(defaultSender || 'คุณ');
  const [sealed, setSealed] = useState(true);

  const toggleSticker = (st: CardSticker) => {
    setStickers((prev) =>
      prev.includes(st) ? prev.filter((item) => item !== st) : [...prev, st].slice(-4)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Spread envelopes nicely across the woven rug under the Christmas tree so none overlap
    const envelopeSpots = [
      { x: 35, y: 88, rot: -5 },
      { x: 64, y: 88.5, rot: 5 },
      { x: 49, y: 90.5, rot: -2 },
      { x: 24, y: 89.5, rot: -7 },
      { x: 74, y: 89.5, rot: 7 },
      { x: 42, y: 92.5, rot: 3 },
    ];
    const spot = envelopeSpots[existingCardCount % envelopeSpots.length];

    const newCard: GreetingCard = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recipient: recipient.trim() || 'คนพิเศษ',
      message: message.trim(),
      sender: sender.trim() || defaultSender,
      senderId,
      paperStyle,
      stickers,
      sealed,
      openedBy: [senderId],
      createdAt: Date.now(),
      x: spot.x,
      y: spot.y,
      rotation: spot.rot,
    };

    onSaveCard(newCard);
  };

  const stationeryFrameStyle =
    paperStyle === 'plaid'
      ? {
          backgroundColor: '#FFF5EF',
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(200,75,49,0.16) 0px, rgba(200,75,49,0.16) 8px, transparent 8px, transparent 16px)',
        }
      : paperStyle === 'snowy'
        ? {
            backgroundColor: '#EFF7FC',
            backgroundImage:
              'radial-gradient(rgba(104,154,196,0.22) 2px, transparent 2px)',
            backgroundSize: '18px 18px',
          }
        : {
            backgroundColor: '#F7E7C8',
          };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto sketch-card paper-grain p-4 sm:p-5"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-7">
              <WaxEnvelopeSVG sealed={sealed} unread={false} paperStyle={paperStyle} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-espresso leading-tight">
                เขียนการ์ดอวยพรคริสต์มาส 💌
              </h2>
              <p className="text-[11px] text-espresso-muted">
                การ์ดจะวางเป็นซองประทับครั่งไว้ใต้ต้นคริสต์มาสของเรา
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-200 border-2 border-espresso flex items-center justify-center font-bold hover:bg-crimson/20"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Paper Style Selector */}
          <div>
            <label className="block text-xs font-bold text-espresso-soft mb-1.5">
              ลายกระดาษการ์ด
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PAPER_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPaperStyle(st.id)}
                  className={`py-1.5 px-2 text-xs font-bold rounded-xl border-2 transition-all ${
                    paperStyle === st.id
                      ? 'border-espresso shadow-sketch-sm -translate-y-0.5 ring-2 ring-fairy-gold'
                      : 'border-espresso/40 opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: st.bg }}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Corner Sticker Picker */}
          <div>
            <label className="block text-xs font-bold text-espresso-soft mb-1.5">
              สติกเกอร์ติดมุมการ์ด (เลือกได้หลายอัน)
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {STICKERS.map((st) => {
                const selected = stickers.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleSticker(st.id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full border-2 text-xs font-bold transition-all ${
                      selected
                        ? 'bg-fairy-gold/55 border-espresso shadow-sketch-sm'
                        : 'bg-cream-50 border-espresso/40 text-espresso-soft'
                    }`}
                  >
                    <CardStickerSVG sticker={st.id} className="w-5 h-5" />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Vintage Stationery Card Composer Area */}
          <div
            className="p-2.5 rounded-2xl border-2 border-espresso shadow-sketch-sm"
            style={stationeryFrameStyle}
          >
            <div className="relative bg-cream-50/95 border-2 border-dashed border-espresso/55 rounded-xl p-3.5 space-y-2.5">
              {/* Live Corner Stickers */}
              {stickers[0] && (
                <CardStickerSVG
                  sticker={stickers[0]}
                  className="w-7 h-7 absolute -top-2.5 -left-2.5 pointer-events-none"
                />
              )}
              {stickers[1] && (
                <CardStickerSVG
                  sticker={stickers[1]}
                  className="w-7 h-7 absolute -top-2.5 -right-2.5 pointer-events-none"
                />
              )}
              {stickers[2] && (
                <CardStickerSVG
                  sticker={stickers[2]}
                  className="w-7 h-7 absolute -bottom-2.5 -left-2.5 pointer-events-none"
                />
              )}
              {stickers[3] && (
                <CardStickerSVG
                  sticker={stickers[3]}
                  className="w-7 h-7 absolute -bottom-2.5 -right-2.5 pointer-events-none"
                />
              )}

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-crimson shrink-0">ถึง:</span>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  maxLength={32}
                  placeholder="ชื่อแฟนที่รัก..."
                  className="w-full bg-transparent border-b-2 border-espresso/30 focus:border-crimson outline-none text-sm font-hand font-semibold text-espresso py-0.5"
                />
              </div>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={420}
                required
                placeholder="เขียนคำอวยพรคริสต์มาสหรือความในใจถึงแฟนตรงนี้ได้เลย... ✨"
                className="w-full bg-transparent outline-none resize-none text-sm sm:text-base font-hand leading-relaxed text-espresso placeholder:text-espresso-muted/60"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(transparent, transparent 27px, rgba(44,30,22,0.12) 28px)',
                  lineHeight: '28px',
                }}
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <span className="text-xs font-bold text-pine shrink-0">ด้วยรักจาก:</span>
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  maxLength={28}
                  placeholder="ชื่อของคุณ..."
                  className="w-36 bg-transparent border-b-2 border-espresso/30 focus:border-pine outline-none text-sm font-hand font-semibold text-right text-espresso py-0.5"
                />
              </div>
            </div>
          </div>

          {/* Secret Seal Toggle */}
          <label className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-cream-200/80 border-2 border-espresso cursor-pointer">
            <div>
              <div className="text-xs sm:text-sm font-bold text-espresso">
                ซ่อนไว้เปิดอ่านพร้อมกัน (Seal Envelope)
              </div>
              <div className="text-[11px] text-espresso-muted">
                ผนึกครั่งสีแดงให้แฟนแตะแกะซองลุ้นเปิดอ่านการ์ด
              </div>
            </div>
            <input
              type="checkbox"
              checked={sealed}
              onChange={(e) => setSealed(e.target.checked)}
              className="w-5 h-5 accent-crimson cursor-pointer shrink-0"
            />
          </label>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-bold bg-cream-200 text-espresso sketch-btn"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={!message.trim()}
              className="px-5 py-2 text-xs sm:text-sm font-bold bg-crimson text-cream-50 disabled:opacity-45 sketch-btn"
            >
              วางซองการ์ดใต้ต้นไม้ 🎄
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
