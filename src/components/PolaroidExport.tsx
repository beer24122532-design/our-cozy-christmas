import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface PolaroidExportProps {
  stageRef: React.RefObject<HTMLDivElement>;
  coupleLabel: string;
  onClose: () => void;
}

/**
 * Pure SVG-to-Canvas Polaroid Snapshot Composer:
 * Reads the live room background SVG plus every placed decoration SVG and envelope SVG
 * straight from the stage DOM (automatically excluding cursors, toolbars, and selection outlines),
 * wraps it inside a warm hand-drawn Polaroid frame (1080×1350 Instagram Story / Portrait PNG),
 * and hand-letters "Our Cozy Christmas • [Today's Date]" + partner names at the bottom!
 */
async function svgElementToImage(svgEl: SVGSVGElement, width: number, height: number): Promise<HTMLImageElement> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  // Ensure animated opacity/transform states look crisp and visible in the static photo
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    .animate-snow { opacity: 0.85 !important; }
    .animate-steam { opacity: 0.65 !important; }
    .animate-twinkle-slow, .animate-twinkle-sparkle { opacity: 0.96 !important; }
    .animate-hearth-glow { opacity: 0.72 !important; }
  `;
  clone.insertBefore(styleEl, clone.firstChild);

  const xml = new XMLSerializer().serializeToString(clone);
  const encoded = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = encoded;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const PolaroidExport: React.FC<PolaroidExportProps> = ({
  stageRef,
  coupleLabel,
  onClose,
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    const renderPolaroid = async () => {
      try {
        const stageEl = stageRef.current;
        if (!stageEl) throw new Error('ไม่พบพื้นที่ห้องสำหรับถ่ายภาพ');

        // Wait for fonts so Thai + Fredoka captions render crisply on canvas
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        const W = 1080;
        const H = 1350;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas ไม่พร้อมใช้งาน');

        // 1. Cozy festive background behind Polaroid (Instagram Story friendly!)
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, '#F5DEC0');
        bgGrad.addColorStop(1, '#E6C399');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Subtle wallpaper dots
        ctx.fillStyle = 'rgba(200, 75, 49, 0.08)';
        for (let gy = 28; gy < H; gy += 56) {
          for (let gx = 28; gx < W; gx += 56) {
            ctx.beginPath();
            ctx.arc(gx, gy, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Hand-drawn Polaroid paper frame with soft warm drop shadow
        const cardX = 68;
        const cardY = 64;
        const cardW = W - 136;
        const cardH = H - 128;

        ctx.save();
        ctx.fillStyle = '#2C1E16';
        drawRoundedRect(ctx, cardX + 12, cardY + 14, cardW, cardH, 24);
        ctx.fill();

        ctx.fillStyle = '#FFFDF7';
        ctx.strokeStyle = '#2C1E16';
        ctx.lineWidth = 6;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 3. Inner photo window matching canonical 860:960 room aspect ratio
        const photoW = cardW - 84; // 860px exact!
        const photoH = Math.round((photoW * 960) / 860); // 960px exact!
        const photoX = cardX + 42;
        const photoY = cardY + 46;

        ctx.save();
        drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 12);
        ctx.clip();

        // 3a. Draw room background SVG
        const roomSvg = stageEl.querySelector(':scope > svg') as SVGSVGElement | null;
        if (roomSvg) {
          const roomImg = await svgElementToImage(roomSvg, photoW, photoH);
          ctx.drawImage(roomImg, photoX, photoY, photoW, photoH);
        }

        // 3b. Draw all placed decorations in z-index order
        const stageRect = stageEl.getBoundingClientRect();
        const itemEls = Array.from(stageEl.querySelectorAll('[data-placed-item]')) as HTMLElement[];
        const sortedItems = itemEls.sort(
          (a, b) => Number(a.style.zIndex || 0) - Number(b.style.zIndex || 0)
        );

        for (const itemEl of sortedItems) {
          const svg = itemEl.querySelector('svg') as SVGSVGElement | null;
          if (!svg) continue;
          const svgRect = svg.getBoundingClientRect();
          if (svgRect.width <= 0 || svgRect.height <= 0) continue;

          // Center in stage coordinates mapped to photoW x photoH
          const cx = ((svgRect.left + svgRect.width / 2 - stageRect.left) / stageRect.width) * photoW;
          const cy = ((svgRect.top + svgRect.height / 2 - stageRect.top) / stageRect.height) * photoH;

          // Read scale, rotation & flip from inline styles / viewBox
          const motionChild = itemEl.firstElementChild as HTMLElement | null;
          const flipChild = motionChild?.firstElementChild as HTMLElement | null;
          const computedMotion = motionChild ? window.getComputedStyle(motionChild).transform : 'none';
          const isFlipped = flipChild?.style.transform?.includes('scaleX(-1)');

          const drawW = (itemEl.getBoundingClientRect().width / stageRect.width) * photoW;
          const vb = svg.viewBox.baseVal;
          const aspect = vb && vb.width > 0 ? vb.height / vb.width : 1;
          const drawH = drawW * aspect;

          // Parse scale & rotation from matrix if present
          let scale = 1;
          let angleRad = 0;
          if (computedMotion && computedMotion !== 'none') {
            const match = computedMotion.match(/matrix\(([^)]+)\)/);
            if (match) {
              const [a, b] = match[1].split(',').map(Number);
              scale = Math.hypot(a, b) || 1;
              angleRad = Math.atan2(b, a);
            }
          }

          const img = await svgElementToImage(
            svg,
            Math.max(64, Math.round(drawW * 2)),
            Math.max(64, Math.round(drawH * 2))
          );

          ctx.save();
          ctx.translate(photoX + cx, photoY + cy);
          ctx.rotate(angleRad);
          ctx.scale(isFlipped ? -scale : scale, scale);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }

        // 3c. Draw greeting card envelopes under the tree
        const envEls = Array.from(stageEl.querySelectorAll('[data-envelope]')) as HTMLElement[];
        for (const envEl of envEls) {
          const svg = envEl.querySelector('svg') as SVGSVGElement | null;
          if (!svg) continue;
          const envRect = envEl.getBoundingClientRect();
          const cx = ((envRect.left + envRect.width / 2 - stageRect.left) / stageRect.width) * photoW;
          const cy = ((envRect.top + envRect.height / 2 - stageRect.top) / stageRect.height) * photoH;
          const drawW = (envRect.width / stageRect.width) * photoW;
          const drawH = (drawW * 70) / 96;

          const img = await svgElementToImage(svg, 240, 175);
          ctx.save();
          ctx.translate(photoX + cx, photoY + cy);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }

        ctx.restore();

        // Crisp espresso ink border around photo window
        ctx.strokeStyle = '#2C1E16';
        ctx.lineWidth = 5;
        drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 12);
        ctx.stroke();

        // 4. Cute festive washi tape strip at top center of the Polaroid!
        ctx.save();
        ctx.translate(W / 2, cardY + 6);
        ctx.rotate(-0.04);
        ctx.fillStyle = 'rgba(200, 75, 49, 0.82)';
        ctx.strokeStyle = '#2C1E16';
        ctx.lineWidth = 3.5;
        ctx.fillRect(-105, -24, 210, 44);
        ctx.strokeRect(-105, -24, 210, 44);
        // Gold dots on tape
        ctx.fillStyle = '#FFD166';
        for (let tx = -80; tx <= 80; tx += 32) {
          ctx.beginPath();
          ctx.arc(tx, -2, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 5. Hand-lettered Polaroid Caption at the bottom
        const today = new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#2C1E16';
        ctx.font = '700 44px "Fredoka", "Mali", sans-serif';
        ctx.fillText(`Our Cozy Christmas • ${today}`, W / 2, photoY + photoH + 92);

        ctx.fillStyle = '#C84B31';
        ctx.font = '700 36px "Mali", "Itim", sans-serif';
        ctx.fillText(coupleLabel, W / 2, photoY + photoH + 150);

        // Little hand-drawn gold sparkles beside caption
        ctx.fillStyle = '#FFD166';
        ctx.strokeStyle = '#2C1E16';
        ctx.lineWidth = 2.5;
        const drawStar = (sx: number, sy: number, r: number) => {
          ctx.beginPath();
          ctx.moveTo(sx, sy - r);
          ctx.lineTo(sx + r * 0.32, sy - r * 0.32);
          ctx.lineTo(sx + r, sy);
          ctx.lineTo(sx + r * 0.32, sy + r * 0.32);
          ctx.lineTo(sx, sy + r);
          ctx.lineTo(sx - r * 0.32, sy + r * 0.32);
          ctx.lineTo(sx - r, sy);
          ctx.lineTo(sx - r * 0.32, sy - r * 0.32);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        };
        drawStar(162, photoY + photoH + 115, 18);
        drawStar(W - 162, photoY + photoH + 115, 18);

        if (alive) {
          setDataUrl(canvas.toDataURL('image/png'));
        }
      } catch (err) {
        if (alive) {
          setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างภาพโพลารอยด์ได้');
        }
      }
    };

    // Slight delay so captureMode hides toolbars cleanly before snapshot
    const t = window.setTimeout(renderPolaroid, 80);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [stageRef, coupleLabel]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `our-cozy-christmas-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleNativeShare = async () => {
    if (!dataUrl || !navigator.share) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'our-cozy-christmas.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Our Cozy Christmas 🎄',
          text: 'ภาพความทรงจำห้องคริสต์มาสของเราสองคน ✨',
          files: [file],
        });
      }
    } catch {
      // User cancelled share dialog
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/55 backdrop-blur-[3px] p-4"
    >
      <motion.div
        initial={{ scale: 0.88, y: 28, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm sketch-card paper-grain p-4 text-center"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-espresso">ภาพโพลารอยด์ของเรา 📸</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-200 border-2 border-espresso flex items-center justify-center font-bold hover:bg-crimson/20"
          >
            ✕
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden border-2 border-espresso bg-cream-200 min-h-[340px] flex items-center justify-center">
          {error ? (
            <p className="text-xs font-bold text-crimson p-4">{error}</p>
          ) : dataUrl ? (
            <motion.img
              src={dataUrl}
              alt="Our Cozy Christmas Polaroid"
              initial={{ opacity: 0.15, filter: 'brightness(1.8) saturate(0.2)' }}
              animate={{ opacity: 1, filter: 'brightness(1) saturate(1)' }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="w-full h-auto max-h-[58dvh] object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 py-12">
              <span className="text-3xl animate-bounce">📸</span>
              <span className="text-xs font-bold text-espresso-soft">
                กำลังล้างฟิล์มโพลารอยด์...
              </span>
            </div>
          )}
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            disabled={!dataUrl}
            onClick={handleDownload}
            className="flex-1 py-2.5 px-4 text-sm font-bold bg-partner-self text-espresso disabled:opacity-50 sketch-pill"
          >
            บันทึกรูป PNG 📥
          </button>
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              disabled={!dataUrl}
              onClick={handleNativeShare}
              className="py-2.5 px-3.5 text-sm font-bold bg-fairy-gold text-espresso disabled:opacity-50 sketch-pill"
            >
              แชร์ 💌
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
