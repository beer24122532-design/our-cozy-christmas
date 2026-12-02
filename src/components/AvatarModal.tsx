import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChibiPersonConfig,
  CoupleAvatarConfig,
  CouplePositionId,
  HairStyleId,
  HatStyleId,
  RoamingPetConfig,
} from '../types';
import { ChibiCoupleSVG } from './ChibiCoupleSVG';

interface AvatarModalProps {
  config: CoupleAvatarConfig;
  petConfig: RoamingPetConfig;
  myName: string;
  partnerName: string;
  onChange: (next: CoupleAvatarConfig) => void;
  onChangePet: (next: RoamingPetConfig) => void;
  onClose: () => void;
}

const HAIR_STYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'short', label: 'ผมสั้น' },
  { id: 'bob', label: 'ผมบ๊อบ' },
  { id: 'long', label: 'ผมยาว' },
  { id: 'ponytail', label: 'มัดผม' },
  { id: 'curly', label: 'ผมฟูหยิก' },
];

const HAIR_COLORS = [
  { hex: '#2C1E16', label: 'น้ำตาลเข้ม' },
  { hex: '#6E4326', label: 'คาราเมล' },
  { hex: '#D6A15C', label: 'บลอนด์' },
  { hex: '#3A3A42', label: 'ดำเทา' },
  { hex: '#B85A4B', label: 'น้ำตาลแดง' },
];

const SWEATER_COLORS = [
  { hex: '#C84B31', label: 'แดง' },
  { hex: '#2D5A27', label: 'เขียวสน' },
  { hex: '#E8AC44', label: 'เหลือง' },
  { hex: '#E68DA0', label: 'ชมพู' },
  { hex: '#4F7CA8', label: 'ฟ้า' },
];

const HAT_STYLES: Array<{ id: HatStyleId; label: string }> = [
  { id: 'santa', label: '🎅 ซานต้า' },
  { id: 'antlers', label: '🦌 เขากวาง' },
  { id: 'beanie', label: '🧶 หมวกไหม' },
  { id: 'none', label: 'ไม่ใส่' },
];

const SKIN_TONES = ['#FDE2C8', '#F2C59E', '#D49A6E'];

const POSITIONS: Array<{ id: CouplePositionId; label: string }> = [
  { id: 'fireplace', label: '🔥 หน้าเตาผิง' },
  { id: 'rug-center', label: '🎄 กลางพรมใต้ต้นไม้' },
  { id: 'tree-right', label: '🛋️ ข้างโซฟา' },
];

export const AvatarModal: React.FC<AvatarModalProps> = ({
  config,
  petConfig,
  myName,
  partnerName,
  onChange,
  onChangePet,
  onClose,
}) => {
  const [section, setSection] = useState<'couple' | 'pet'>('couple');
  const [editing, setEditing] = useState<'person1' | 'person2'>('person1');
  const activePerson = config[editing];

  const updatePerson = (patch: Partial<ChibiPersonConfig>) => {
    onChange({
      ...config,
      [editing]: {
        ...activePerson,
        ...patch,
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto sketch-card paper-grain p-4 sm:p-5 space-y-3"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-espresso leading-tight">
              แต่งตัวคู่รักในห้อง 👩‍❤️‍👨
            </h2>
            <p className="text-[11px] text-espresso-muted">
              เลือกทรงผม ชุดไหมพรม และหมวกคริสต์มาส (ซิงค์กับแฟนสดๆ!)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-200 border-2 border-espresso flex items-center justify-center font-bold hover:bg-crimson/20 shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Top Mode Tabs: Couple vs Roaming Pet */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSection('couple')}
            className={`py-1.5 px-3 rounded-xl border-2 border-espresso text-xs font-bold ${
              section === 'couple' ? 'bg-partner-love text-espresso shadow-sketch-sm' : 'bg-cream-200/70 text-espresso-soft'
            }`}
          >
            👩‍❤️‍👨 คู่รักของเรา
          </button>
          <button
            type="button"
            onClick={() => setSection('pet')}
            className={`py-1.5 px-3 rounded-xl border-2 border-espresso text-xs font-bold ${
              section === 'pet' ? 'bg-fairy-gold text-espresso shadow-sketch-sm' : 'bg-cream-200/70 text-espresso-soft'
            }`}
          >
            🐾 สัตว์เลี้ยงเดินเล่น
          </button>
        </div>

        {section === 'pet' ? (
          <div className="space-y-3 p-3.5 rounded-2xl bg-cream-50 border-2 border-espresso">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <div>
                <div className="text-sm font-bold text-espresso">เปิดน้องสัตว์เลี้ยงเดินเล่นในห้อง</div>
                <div className="text-[11px] text-espresso-muted">
                  น้องจะเดินเตาะแตะ วิ่งตามเคอร์เซอร์ และนอนผิงไฟได้!
                </div>
              </div>
              <input
                type="checkbox"
                checked={petConfig.enabled}
                onChange={(e) => onChangePet({ ...petConfig, enabled: e.target.checked })}
                className="w-5 h-5 accent-crimson cursor-pointer"
              />
            </label>

            <div>
              <span className="block text-xs font-bold text-espresso-soft mb-1.5">เลือกน้องสัตว์เลี้ยง</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangePet({ ...petConfig, petType: 'cat', enabled: true })}
                  className={`py-2.5 px-3 rounded-xl border-2 border-espresso text-xs sm:text-sm font-bold ${
                    petConfig.petType === 'cat'
                      ? 'bg-fairy-gold text-espresso shadow-sketch-sm'
                      : 'bg-cream-200/60 text-espresso-soft'
                  }`}
                >
                  🐱 น้องแมวส้ม
                </button>
                <button
                  type="button"
                  onClick={() => onChangePet({ ...petConfig, petType: 'corgi', enabled: true })}
                  className={`py-2.5 px-3 rounded-xl border-2 border-espresso text-xs sm:text-sm font-bold ${
                    petConfig.petType === 'corgi'
                      ? 'bg-fairy-gold text-espresso shadow-sketch-sm'
                      : 'bg-cream-200/60 text-espresso-soft'
                  }`}
                >
                  🐕 น้องคอร์กี้
                </button>
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-espresso-soft mb-1">ตั้งชื่อให้น้อง</span>
              <input
                type="text"
                value={petConfig.name}
                onChange={(e) => onChangePet({ ...petConfig, name: e.target.value })}
                maxLength={18}
                placeholder="เช่น น้องส้มจี๊ด, น้องปังปอนด์..."
                className="w-full px-3 py-2 text-sm font-bold text-espresso sketch-input"
              />
            </div>
          </div>
        ) : (
        <>
        {/* Live Large Chibi Couple Preview */}
        <div className="relative rounded-2xl border-2 border-espresso bg-gradient-to-b from-[#FBE9CC] to-[#E6C59C] p-3 flex flex-col items-center">
          <div className="w-44 h-30 sm:w-52 sm:h-36">
            <ChibiCoupleSVG config={config} />
          </div>
          <label className="mt-1 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-50/95 border-2 border-espresso text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => onChange({ ...config, enabled: e.target.checked })}
              className="w-4 h-4 accent-crimson"
            />
            <span>แสดงตัวการ์ตูนคู่เราในห้อง</span>
          </label>
        </div>

        {/* Seat Position Selector */}
        <div>
          <span className="block text-xs font-bold text-espresso-soft mb-1">ตำแหน่งนั่งในห้อง</span>
          <div className="grid grid-cols-3 gap-1.5">
            {POSITIONS.map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => onChange({ ...config, position: pos.id, enabled: true })}
                className={`py-1.5 px-1.5 text-[11px] font-bold rounded-xl border-2 border-espresso transition-all ${
                  config.position === pos.id
                    ? 'bg-fairy-gold text-espresso shadow-sketch-sm'
                    : 'bg-cream-50 text-espresso-soft hover:bg-cream-200'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        {/* Toggle between Person 1 & Person 2 */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setEditing('person1')}
            className={`py-2 px-3 rounded-xl border-2 border-espresso text-xs sm:text-sm font-bold transition-all ${
              editing === 'person1'
                ? 'bg-partner-self text-espresso shadow-sketch-sm -translate-y-0.5'
                : 'bg-cream-200/70 text-espresso-soft'
            }`}
          >
            ฝั่งซ้าย: {myName || 'คุณ'}
          </button>
          <button
            type="button"
            onClick={() => setEditing('person2')}
            className={`py-2 px-3 rounded-xl border-2 border-espresso text-xs sm:text-sm font-bold transition-all ${
              editing === 'person2'
                ? 'bg-partner-love text-espresso shadow-sketch-sm -translate-y-0.5'
                : 'bg-cream-200/70 text-espresso-soft'
            }`}
          >
            ฝั่งขวา: {partnerName || 'แฟน 💖'}
          </button>
        </div>

        {/* Customization Controls for Active Character */}
        <div className="space-y-2.5 p-3 rounded-2xl bg-cream-50 border-2 border-espresso">
          {/* Hair Style */}
          <div>
            <span className="block text-[11px] font-bold text-espresso-soft mb-1">ทรงผม</span>
            <div className="flex flex-wrap gap-1.5">
              {HAIR_STYLES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => updatePerson({ hairStyle: h.id })}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-full border-2 border-espresso ${
                    activePerson.hairStyle === h.id
                      ? 'bg-fairy-gold text-espresso'
                      : 'bg-cream-200/60 text-espresso-soft'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hair Color & Skin Tone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[11px] font-bold text-espresso-soft mb-1">สีผม</span>
              <div className="flex items-center gap-1.5">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.label}
                    onClick={() => updatePerson({ hairColor: c.hex })}
                    className={`w-6 h-6 rounded-full border-2 border-espresso ${
                      activePerson.hairColor === c.hex ? 'ring-2 ring-crimson scale-110' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-espresso-soft mb-1">สีผิว</span>
              <div className="flex items-center gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => updatePerson({ skinTone: tone })}
                    className={`w-6 h-6 rounded-full border-2 border-espresso ${
                      activePerson.skinTone === tone ? 'ring-2 ring-crimson scale-110' : ''
                    }`}
                    style={{ backgroundColor: tone }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sweater Color */}
          <div>
            <span className="block text-[11px] font-bold text-espresso-soft mb-1">สีเสื้อไหมพรม</span>
            <div className="flex items-center gap-2">
              {SWEATER_COLORS.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  onClick={() => updatePerson({ sweaterColor: sw.hex })}
                  className={`w-7 h-7 rounded-full border-2 border-espresso flex items-center justify-center text-[10px] font-bold text-white ${
                    activePerson.sweaterColor === sw.hex ? 'ring-2 ring-fairy-gold scale-110' : ''
                  }`}
                  style={{ backgroundColor: sw.hex }}
                >
                  {activePerson.sweaterColor === sw.hex ? '✓' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Hat / Headwear */}
          <div>
            <span className="block text-[11px] font-bold text-espresso-soft mb-1">หมวก & เครื่องประดับ</span>
            <div className="grid grid-cols-4 gap-1.5">
              {HAT_STYLES.map((hat) => (
                <button
                  key={hat.id}
                  type="button"
                  onClick={() => updatePerson({ hat: hat.id })}
                  className={`py-1 px-1 text-[10.5px] font-bold rounded-xl border-2 border-espresso ${
                    activePerson.hat === hat.id
                      ? 'bg-partner-love text-espresso'
                      : 'bg-cream-200/60 text-espresso-soft'
                  }`}
                >
                  {hat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 text-sm font-bold bg-partner-self text-espresso sketch-pill"
        >
          เสร็จเรียบร้อย ✨
        </button>
      </motion.div>
    </motion.div>
  );
};
