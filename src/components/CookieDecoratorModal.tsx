import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

type CookieShape = 'gingerbread' | 'tree' | 'heart';

interface CookieDecoratorModalProps {
  onClose: () => void;
  onSaveCookie: (pngDataUrl: string) => void;
}

const ICING_COLORS = [
  { hex: '#FFFDF7', label: 'ครีมขาว' },
  { hex: '#D9453B', label: 'แดงเบอร์รี่' },
  { hex: '#3B8240', label: 'เขียวสน' },
  { hex: '#FFD166', label: 'เหลืองทอง' },
  { hex: '#FF9EB5', label: 'ชมพูพาสเทล' },
  { hex: '#2C1E16', label: 'ช็อกโกแลต' },
];

const SHAPES: Array<{ id: CookieShape; label: string }> = [
  { id: 'gingerbread', label: '🍪 ขนมปังขิง' },
  { id: 'tree', label: '🎄 ต้นคริสต์มาส' },
  { id: 'heart', label: '💖 คุกกี้หัวใจ' },
];

/** Draw the hand-drawn baked gingerbread biscuit base onto a 260x260 canvas */
function drawCookieBase(ctx: CanvasRenderingContext2D, shape: CookieShape, size: number) {
  ctx.save();
  const s = size / 100;
  ctx.scale(s, s);

  // Warm baked biscuit gradient
  const grad = ctx.createLinearGradient(15, 10, 85, 92);
  grad.addColorStop(0, '#D99152');
  grad.addColorStop(0.65, '#BE7235');
  grad.addColorStop(1, '#9E5823');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#2C1E16';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  if (shape === 'gingerbread') {
    ctx.moveTo(50, 9);
    ctx.bezierCurveTo(62, 9, 69, 18, 69, 28);
    ctx.bezierCurveTo(69, 34, 66, 38, 63, 40);
    ctx.lineTo(85, 43);
    ctx.bezierCurveTo(92, 44, 93, 53, 86, 56);
    ctx.lineTo(66, 59);
    ctx.lineTo(74, 85);
    ctx.bezierCurveTo(76, 93, 67, 97, 60, 92);
    ctx.lineTo(50, 76);
    ctx.lineTo(40, 92);
    ctx.bezierCurveTo(33, 97, 24, 93, 26, 85);
    ctx.lineTo(34, 59);
    ctx.lineTo(14, 56);
    ctx.bezierCurveTo(7, 53, 8, 44, 15, 43);
    ctx.lineTo(37, 40);
    ctx.bezierCurveTo(34, 38, 31, 34, 31, 28);
    ctx.bezierCurveTo(31, 18, 38, 9, 50, 9);
    ctx.closePath();
  } else if (shape === 'tree') {
    ctx.moveTo(50, 8);
    ctx.lineTo(75, 36);
    ctx.lineTo(64, 36);
    ctx.lineTo(83, 60);
    ctx.lineTo(70, 60);
    ctx.lineTo(89, 82);
    ctx.lineTo(58, 82);
    ctx.lineTo(58, 94);
    ctx.lineTo(42, 94);
    ctx.lineTo(42, 82);
    ctx.lineTo(11, 82);
    ctx.lineTo(30, 60);
    ctx.lineTo(17, 60);
    ctx.lineTo(36, 36);
    ctx.lineTo(25, 36);
    ctx.closePath();
  } else {
    // Plump Christmas heart cookie
    ctx.moveTo(50, 27);
    ctx.bezierCurveTo(50, 11, 10, 10, 10, 40);
    ctx.bezierCurveTo(10, 67, 50, 91, 50, 91);
    ctx.bezierCurveTo(50, 91, 90, 67, 90, 40);
    ctx.bezierCurveTo(90, 10, 50, 11, 50, 27);
    ctx.closePath();
  }

  ctx.fill();
  ctx.stroke();

  // Subtle toasted biscuit inner rim highlight
  ctx.strokeStyle = 'rgba(255, 242, 214, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export const CookieDecoratorModal: React.FC<CookieDecoratorModalProps> = ({
  onClose,
  onSaveCookie,
}) => {
  const [shape, setShape] = useState<CookieShape>('gingerbread');
  const [icingColor, setIcingColor] = useState<string>('#FFFDF7');
  const [brushSize, setBrushSize] = useState<number>(7);
  const [tool, setTool] = useState<'pipe' | 'gumdrop'>('pipe');

  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Render cookie base whenever shape changes
  useEffect(() => {
    const base = baseCanvasRef.current;
    if (!base) return;
    const ctx = base.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, base.width, base.height);
    drawCookieBase(ctx, shape, base.width);
  }, [shape]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    if (tool === 'gumdrop') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize + 3.5, 0, Math.PI * 2);
      ctx.fillStyle = icingColor;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#2C1E16';
      ctx.stroke();
      // Little shiny gumdrop highlight
      ctx.beginPath();
      ctx.arc(pt.x - 2.5, pt.y - 2.5, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
      ctx.restore();
      return;
    }

    drawingRef.current = { active: true, lastX: pt.x, lastY: pt.y };
    ctx.save();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = icingColor;
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current.active) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);

    ctx.save();
    ctx.strokeStyle = icingColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(drawingRef.current.lastX, drawingRef.current.lastY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    drawingRef.current.lastX = pt.x;
    drawingRef.current.lastY = pt.y;
  };

  const handlePointerUp = () => {
    drawingRef.current.active = false;
  };

  const handleClearIcing = () => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleBakeAndHang = () => {
    const base = baseCanvasRef.current;
    const draw = drawCanvasRef.current;
    if (!base || !draw) return;

    const out = document.createElement('canvas');
    out.width = 192;
    out.height = 192;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(base, 0, 0, 192, 192);
    ctx.drawImage(draw, 0, 0, 192, 192);
    onSaveCookie(out.toDataURL('image/png'));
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
        initial={{ scale: 0.9, y: 22, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto sketch-card paper-grain p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-espresso leading-tight">
              อบ & แต่งหน้าคุกกี้เอง 🍪🎨
            </h2>
            <p className="text-[11px] text-espresso-muted">
              บีบครีมไอซิ่งแต่งคุกกี้แล้วเอาขึ้นไปแขวนบนต้นคริสต์มาสของเรา!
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

        {/* Shape Selector */}
        <div className="grid grid-cols-3 gap-1.5">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setShape(s.id);
                handleClearIcing();
              }}
              className={`py-1.5 px-2 text-xs font-bold rounded-xl border-2 border-espresso transition-all ${
                shape === s.id
                  ? 'bg-fairy-gold text-espresso shadow-sketch-sm'
                  : 'bg-cream-50 text-espresso-soft hover:bg-cream-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Baking Tray Canvas */}
        <div className="relative mx-auto w-[240px] h-[240px] sm:w-[260px] sm:h-[260px] rounded-2xl border-2 border-espresso bg-[#F7E5C8] shadow-inner overflow-hidden">
          {/* Subtle parchment baking paper dots */}
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(#9E683B 1.2px, transparent 1.2px)',
              backgroundSize: '18px 18px',
            }}
          />
          <canvas
            ref={baseCanvasRef}
            width={260}
            height={260}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
          <canvas
            ref={drawCanvasRef}
            width={260}
            height={260}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
          />
        </div>

        {/* Icing Colors + Tools */}
        <div className="p-2.5 rounded-2xl bg-cream-50 border-2 border-espresso space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              {ICING_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setIcingColor(c.hex)}
                  className={`w-7 h-7 rounded-full border-2 border-espresso transition-transform ${
                    icingColor === c.hex ? 'ring-2 ring-crimson scale-110' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTool('pipe')}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg border-2 border-espresso ${
                  tool === 'pipe' ? 'bg-partner-self text-espresso' : 'bg-cream-200/70'
                }`}
              >
                ✏️ บีบครีม
              </button>
              <button
                type="button"
                onClick={() => setTool('gumdrop')}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg border-2 border-espresso ${
                  tool === 'gumdrop' ? 'bg-partner-love text-espresso' : 'bg-cream-200/70'
                }`}
              >
                🍬 ลูกกวาด
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-espresso-soft">ขนาดหัวบีบ:</span>
              {[5, 8, 12].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  className={`w-7 h-6 rounded-lg border border-espresso flex items-center justify-center ${
                    brushSize === sz ? 'bg-fairy-gold' : 'bg-cream-200/60'
                  }`}
                >
                  <span
                    className="rounded-full bg-espresso"
                    style={{ width: sz * 0.85, height: sz * 0.85 }}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleClearIcing}
              className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-cream-200 border border-espresso hover:bg-crimson/20"
            >
              ล้างหน้าคุกกี้
            </button>
          </div>
        </div>

        {/* Save & Hang CTA */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs sm:text-sm font-bold bg-cream-200 text-espresso sketch-pill"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleBakeAndHang}
            className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-bold bg-crimson text-cream-50 sketch-pill"
          >
            อบเสร็จแล้ว แขวนบนต้นไม้เลย! 🎄🍪
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
