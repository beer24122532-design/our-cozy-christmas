import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GreetingCard } from '../types';
import { CardStickerSVG, FloatingHeartSVG } from './HandDrawnSVGs';

interface EnvelopeViewerProps {
  card: GreetingCard;
  myPlayerId: string;
  onClose: () => void;
  onMarkOpened: (cardId: string) => void;
  onSendHeart: () => void;
  onDeleteCard: (cardId: string) => void;
}

export const EnvelopeViewer: React.FC<EnvelopeViewerProps> = ({
  card,
  myPlayerId,
  onClose,
  onMarkOpened,
  onSendHeart,
  onDeleteCard,
}) => {
  const alreadyOpened = (card.openedBy || []).includes(myPlayerId);
  const [stage, setStage] = useState<'sealed' | 'opening' | 'revealed'>(
    card.sealed && !alreadyOpened ? 'sealed' : 'opening'
  );
  const [heartPulse, setHeartPulse] = useState(0);

  useEffect(() => {
    if (stage === 'opening') {
      const t = window.setTimeout(() => {
        setStage('revealed');
        onMarkOpened(card.id);
      }, 650);
      return () => window.clearTimeout(t);
    }
  }, [stage, card.id, onMarkOpened]);

  const handleBreakSeal = () => {
    setStage('opening');
  };

  const formattedDate = new Date(card.createdAt).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const outerFrameStyle =
    card.paperStyle === 'plaid'
      ? {
          backgroundColor: '#FCE4DA',
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(200,75,49,0.22) 0px, rgba(200,75,49,0.22) 9px, transparent 9px, transparent 18px), repeating-linear-gradient(-45deg, rgba(45,90,39,0.12) 0px, rgba(45,90,39,0.12) 9px, transparent 9px, transparent 18px)',
        }
      : card.paperStyle === 'snowy'
        ? {
            backgroundColor: '#E5F2FA',
            backgroundImage: 'radial-gradient(rgba(82,135,180,0.25) 2.2px, transparent 2.2px)',
            backgroundSize: '18px 18px',
          }
        : {
            backgroundColor: '#F3E0BE',
          };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 backdrop-blur-[2px] p-4"
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md relative">
        <AnimatePresence mode="wait">
          {stage !== 'revealed' ? (
            <motion.div
              key="envelope-anim"
              initial={{ scale: 0.78, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: -18, opacity: 0 }}
              className="flex flex-col items-center"
            >
              {/* Animated Wax-Stamped Envelope */}
              <div className="relative w-72 sm:w-80 h-48 sm:h-52">
                {/* Envelope Back */}
                <div className="absolute inset-0 rounded-2xl bg-cream-200 border-[2.5px] border-espresso shadow-sketch-lg overflow-hidden">
                  {/* Sliding Card Preview peeking out during opening */}
                  <motion.div
                    initial={{ y: 40 }}
                    animate={{ y: stage === 'opening' ? -44 : 30 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="mx-5 mt-4 h-36 rounded-xl bg-cream-50 border-2 border-espresso p-3 text-center"
                  >
                    <p className="text-xs font-bold text-crimson">Merry Christmas 🎄</p>
                    <p className="text-sm font-hand text-espresso mt-1">ถึง {card.recipient}</p>
                  </motion.div>
                </div>

                {/* Envelope Bottom Pocket SVG */}
                <svg viewBox="0 0 320 208" className="absolute inset-0 w-full h-full pointer-events-none" fill="none">
                  <path
                    d="M4 18 L160 118 L316 18 V192 C316 199 310 204 303 204 H17 C10 204 4 199 4 192 Z"
                    fill="#FFF6E5"
                    stroke="#2C1E16"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  <path d="M10 198 L126 108 M310 198 L194 108" stroke="#D7BE96" strokeWidth="3" />
                </svg>

                {/* Animated Top Flap Flipping Open */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: stage === 'opening' ? 165 : 0 }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                  style={{ transformOrigin: 'top center', perspective: 800 }}
                  className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
                >
                  <svg viewBox="0 0 320 128" className="w-full h-full" fill="none">
                    <path
                      d="M4 12 C4 6 9 3 16 3 H304 C311 3 316 6 316 12 L160 116 Z"
                      fill="#F4E2C1"
                      stroke="#2C1E16"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>

                {/* Wax Seal Tap Button */}
                {stage === 'sealed' && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleBreakSeal}
                    className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-crimson border-[2.5px] border-espresso shadow-sketch flex flex-col items-center justify-center text-cream-50 cursor-pointer"
                  >
                    <span className="text-xl leading-none">💖</span>
                    <span className="text-[9px] font-bold leading-none mt-0.5">แกะซอง</span>
                  </motion.button>
                )}
              </div>

              {stage === 'sealed' && (
                <div className="mt-5 text-center sketch-card px-5 py-3">
                  <p className="text-sm font-bold text-espresso">
                    การ์ดลับจาก <span className="text-crimson">{card.sender}</span> 💌
                  </p>
                  <p className="text-xs text-espresso-muted mt-0.5">
                    แตะที่ครั่งหัวใจสีแดงเพื่อเปิดอ่านความในใจ
                  </p>
                  <button
                    type="button"
                    onClick={handleBreakSeal}
                    className="mt-2.5 px-4 py-1.5 text-xs font-bold bg-partner-love text-espresso sketch-pill"
                  >
                    เปิดอ่านเลย ✨
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="card-revealed"
              initial={{ scale: 0.86, y: 34, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="p-3.5 rounded-[24px] border-[2.5px] border-espresso shadow-sketch-lg"
              style={outerFrameStyle}
            >
              <div className="relative bg-cream-50/96 border-2 border-dashed border-espresso/60 rounded-2xl p-5 sm:p-6 paper-grain">
                {/* Corner Stickers */}
                {card.stickers[0] && (
                  <CardStickerSVG sticker={card.stickers[0]} className="w-9 h-9 absolute -top-3 -left-3" />
                )}
                {card.stickers[1] && (
                  <CardStickerSVG sticker={card.stickers[1]} className="w-9 h-9 absolute -top-3 -right-3" />
                )}
                {card.stickers[2] && (
                  <CardStickerSVG sticker={card.stickers[2]} className="w-9 h-9 absolute -bottom-3 -left-3" />
                )}
                {card.stickers[3] && (
                  <CardStickerSVG sticker={card.stickers[3]} className="w-9 h-9 absolute -bottom-3 -right-3" />
                )}

                {/* Card Header */}
                <div className="flex items-start justify-between gap-2 pb-2 border-b-2 border-espresso/15">
                  <div>
                    <p className="font-title text-xs uppercase tracking-wider text-crimson font-semibold">
                      Merry Christmas • {formattedDate}
                    </p>
                    <h3 className="text-lg font-hand font-bold text-espresso mt-0.5">
                      ถึง {card.recipient}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-full bg-cream-200 border-2 border-espresso flex items-center justify-center font-bold text-sm hover:bg-crimson/20 shrink-0"
                  >
                    ✕
                  </button>
                </div>

                {/* Handwritten Message */}
                <div className="my-4 max-h-56 overflow-y-auto pr-1">
                  <p className="text-base sm:text-lg font-hand text-espresso whitespace-pre-wrap leading-relaxed">
                    {card.message}
                  </p>
                </div>

                {/* Signature */}
                <div className="text-right pt-2 border-t-2 border-espresso/15">
                  <p className="text-xs text-espresso-muted">ด้วยรักเสมอ,</p>
                  <p className="text-base sm:text-lg font-hand font-bold text-pine">
                    {card.sender}
                  </p>
                </div>

                {/* Interactive Live Heart Reaction & Controls */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  <motion.button
                    key={heartPulse}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    animate={heartPulse > 0 ? { scale: [1, 1.15, 1] } : undefined}
                    onClick={() => {
                      setHeartPulse((n) => n + 1);
                      onSendHeart();
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-partner-love hover:bg-partner-love/90 text-espresso font-bold text-sm sketch-pill"
                  >
                    <FloatingHeartSVG className="w-5 h-5" />
                    <span>ส่งหัวใจให้แฟน ❤️</span>
                  </motion.button>

                  {card.senderId === myPlayerId && (
                    <button
                      type="button"
                      title="ลบการ์ดใบนี้"
                      onClick={() => onDeleteCard(card.id)}
                      className="px-3 py-2.5 text-xs font-bold bg-cream-200 hover:bg-crimson/25 text-espresso sketch-pill"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
