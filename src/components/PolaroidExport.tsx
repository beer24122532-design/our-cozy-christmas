import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DEFAULT_WALL_THEME, WALL_THEME_MAP, WallThemeId } from '../types';

interface PolaroidExportProps {
  stageRef: React.RefObject<HTMLDivElement>;
  coupleLabel: string;
  wallTheme?: WallThemeId;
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
  wallTheme = DEFAULT_WALL_THEME,
  onClose,
}) => {
  const [mode, setMode] = useState<'photo' | 'video'>('photo');
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoExt, setVideoExt] = useState<'webm' | 'mp4'>('webm');
  const baseCanvasRef = React.useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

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

        // 1. Cozy festive background behind Polaroid matching selected wall color!
        const palette = WALL_THEME_MAP[wallTheme] || WALL_THEME_MAP[DEFAULT_WALL_THEME];
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, palette.polaroidBgTop);
        bgGrad.addColorStop(1, palette.polaroidBgBottom);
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

        // 3c. Draw Chibi Couple avatar if visible in the room
        const coupleEl = stageEl.querySelector('[data-couple-avatar]') as HTMLElement | null;
        if (coupleEl) {
          const svg = coupleEl.querySelector('svg') as SVGSVGElement | null;
          if (svg) {
            const cRect = coupleEl.getBoundingClientRect();
            const cx = ((cRect.left + cRect.width / 2 - stageRect.left) / stageRect.width) * photoW;
            const cy = ((cRect.top + cRect.height / 2 - stageRect.top) / stageRect.height) * photoH;
            const drawW = (cRect.width / stageRect.width) * photoW;
            const drawH = (drawW * 110) / 162;

            const img = await svgElementToImage(svg, 360, 244);
            ctx.save();
            ctx.translate(photoX + cx, photoY + cy);
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
          }
        }

        // 3c-2. Draw Roaming Pet if visible in the room
        const petEl = stageEl.querySelector('[data-roaming-pet]') as HTMLElement | null;
        if (petEl) {
          const svg = petEl.querySelector('svg') as SVGSVGElement | null;
          if (svg) {
            const pRect = petEl.getBoundingClientRect();
            const cx = ((pRect.left + pRect.width / 2 - stageRect.left) / stageRect.width) * photoW;
            const cy = ((pRect.top + pRect.height / 2 - stageRect.top) / stageRect.height) * photoH;
            const drawW = (pRect.width / stageRect.width) * photoW;
            const vb = svg.viewBox.baseVal;
            const aspect = vb && vb.width > 0 ? vb.height / vb.width : 0.78;
            const drawH = drawW * aspect;

            const img = await svgElementToImage(svg, 240, Math.round(240 * aspect));
            ctx.save();
            ctx.translate(photoX + cx, photoY + cy);
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
          }
        }

        // 3d. Draw greeting card envelopes under the tree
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
          baseCanvasRef.current = canvas;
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
  }, [stageRef, coupleLabel, wallTheme]);

  const handleRecordAnimatedVideo = async () => {
    const baseCanvas = baseCanvasRef.current;
    if (!baseCanvas || recording) return;
    if (typeof MediaRecorder === 'undefined' || typeof baseCanvas.captureStream !== 'function') {
      setError('เบราว์เซอร์นี้ยังไม่รองรับการบันทึกคลิปวิดีโออัตโนมัติ (สามารถบันทึกภาพ PNG ได้เลยนะ!)');
      return;
    }

    setError(null);
    setRecording(true);
    setRecordProgress(0);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }

    try {
      const VW = 720;
      const VH = 1280;
      const animCanvas = document.createElement('canvas');
      animCanvas.width = VW;
      animCanvas.height = VH;
      const ctx = animCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const palette = WALL_THEME_MAP[wallTheme] || WALL_THEME_MAP[DEFAULT_WALL_THEME];

      // Pre-generate animated snow & twinkling fairy sparkle particles
      const flakes = Array.from({ length: 42 }, (_, i) => ({
        x: ((i * 73) % VW),
        y: ((i * 119) % VH),
        r: 2 + (i % 4),
        speed: 45 + (i % 5) * 18,
        drift: (i % 2 === 0 ? 1 : -1) * (12 + (i % 3) * 8),
      }));

      const twinkles = [
        { x: 360, y: 268 },
        { x: 328, y: 345 },
        { x: 392, y: 356 },
        { x: 295, y: 425 },
        { x: 358, y: 438 },
        { x: 422, y: 422 },
        { x: 272, y: 505 },
        { x: 344, y: 520 },
        { x: 418, y: 512 },
        { x: 455, y: 500 },
        { x: 520, y: 310 },
        { x: 556, y: 360 },
      ];

      // Pick best supported MediaRecorder MIME type
      const candidates = [
        { mime: 'video/mp4', ext: 'mp4' as const },
        { mime: 'video/webm;codecs=vp9', ext: 'webm' as const },
        { mime: 'video/webm;codecs=vp8', ext: 'webm' as const },
        { mime: 'video/webm', ext: 'webm' as const },
      ];
      const chosen = candidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) || {
        mime: '',
        ext: 'webm' as const,
      };
      setVideoExt(chosen.ext);

      const stream = animCanvas.captureStream(30);
      const recorder = chosen.mime
        ? new MediaRecorder(stream, { mimeType: chosen.mime, videoBitsPerSecond: 2_600_000 })
        : new MediaRecorder(stream);

      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: chosen.mime || 'video/webm' }));
        };
      });

      recorder.start();

      const durationMs = 5000;
      const startTime = performance.now();

      await new Promise<void>((resolve) => {
        const drawFrame = (now: number) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / durationMs);
          setRecordProgress(Math.round(t * 100));

          // 1. Cozy gradient backdrop
          const grad = ctx.createLinearGradient(0, 0, VW, VH);
          grad.addColorStop(0, palette.polaroidBgTop);
          grad.addColorStop(1, palette.polaroidBgBottom);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, VW, VH);

          // 2. Centered Polaroid base card (scaled gently with subtle breathe)
          const cardW = 640;
          const cardH = Math.round((cardW * 1350) / 1080); // 800px
          const cardX = (VW - cardW) / 2;
          const cardY = (VH - cardH) / 2 - 12;
          ctx.drawImage(baseCanvas, cardX, cardY, cardW, cardH);

          // 3. Pulsing warm fireplace glow inside photo
          const hearthAlpha = 0.22 + 0.12 * Math.sin(elapsed * 0.008);
          const hearthGrad = ctx.createRadialGradient(cardX + 125, cardY + 510, 8, cardX + 125, cardY + 510, 115);
          hearthGrad.addColorStop(0, `rgba(255, 190, 75, ${hearthAlpha})`);
          hearthGrad.addColorStop(1, 'rgba(255, 140, 45, 0)');
          ctx.fillStyle = hearthGrad;
          ctx.fillRect(cardX + 30, cardY + 380, 220, 240);

          // 4. Twinkling fairy light halos across tree & window
          twinkles.forEach((tw, idx) => {
            const pulse = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 0.004 + idx * 0.9));
            const r = 10 + pulse * 8;
            const g = ctx.createRadialGradient(tw.x, tw.y, 1, tw.x, tw.y, r);
            g.addColorStop(0, `rgba(255, 248, 196, ${0.85 * pulse})`);
            g.addColorStop(0.5, `rgba(255, 209, 102, ${0.42 * pulse})`);
            g.addColorStop(1, 'rgba(255, 174, 66, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(tw.x, tw.y, r, 0, Math.PI * 2);
            ctx.fill();
          });

          // 5. Gently falling animated winter snow across the whole IG Story frame
          ctx.fillStyle = 'rgba(255, 253, 248, 0.85)';
          const sec = elapsed / 1000;
          for (const f of flakes) {
            const fy = (f.y + sec * f.speed) % VH;
            const fx = (f.x + Math.sin(sec * 1.4 + f.y) * f.drift + VW) % VW;
            ctx.beginPath();
            ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
            ctx.fill();
          }

          if (elapsed < durationMs) {
            requestAnimationFrame(drawFrame);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(drawFrame);
      });

      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างคลิปวิดีโอได้');
    } finally {
      setRecording(false);
    }
  };

  const handleDownloadVideo = () => {
    if (!videoUrl) return;
    const link = document.createElement('a');
    link.download = `our-cozy-christmas-story-${new Date().toISOString().slice(0, 10)}.${videoExt}`;
    link.href = videoUrl;
    link.click();
  };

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
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-base font-bold text-espresso">บันทึกความทรงจำของเรา 📸🎬</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-cream-200 border-2 border-espresso flex items-center justify-center font-bold hover:bg-crimson/20"
          >
            ✕
          </button>
        </div>

        {/* Mode Switcher: Photo PNG vs 5-sec Animated IG Story Video */}
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`py-1.5 px-2 text-xs font-bold rounded-xl border-2 border-espresso transition-all ${
              mode === 'photo'
                ? 'bg-fairy-gold text-espresso shadow-sketch-sm'
                : 'bg-cream-200/70 text-espresso-soft'
            }`}
          >
            📸 ภาพโพลารอยด์ PNG
          </button>
          <button
            type="button"
            onClick={() => setMode('video')}
            className={`py-1.5 px-2 text-xs font-bold rounded-xl border-2 border-espresso transition-all ${
              mode === 'video'
                ? 'bg-partner-love text-espresso shadow-sketch-sm'
                : 'bg-cream-200/70 text-espresso-soft'
            }`}
          >
            🎬 คลิป 5 วิ (IG Story)
          </button>
        </div>

        {mode === 'photo' ? (
          <>
            <div className="relative rounded-2xl overflow-hidden border-2 border-espresso bg-cream-200 min-h-[320px] flex items-center justify-center">
              {error ? (
                <p className="text-xs font-bold text-crimson p-4">{error}</p>
              ) : dataUrl ? (
                <motion.img
                  src={dataUrl}
                  alt="Our Cozy Christmas Polaroid"
                  initial={{ opacity: 0.15, filter: 'brightness(1.8) saturate(0.2)' }}
                  animate={{ opacity: 1, filter: 'brightness(1) saturate(1)' }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  className="w-full h-auto max-h-[54dvh] object-contain"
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
          </>
        ) : (
          <>
            <div className="relative rounded-2xl overflow-hidden border-2 border-espresso bg-cream-200 min-h-[320px] flex flex-col items-center justify-center p-4">
              {error && <p className="text-xs font-bold text-crimson mb-2">{error}</p>}
              {videoUrl ? (
                <video
                  src={videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="w-full max-h-[52dvh] rounded-xl border border-espresso"
                />
              ) : recording ? (
                <div className="w-full space-y-3 py-10 px-4">
                  <div className="text-3xl animate-pulse">🎬✨</div>
                  <p className="text-xs font-bold text-espresso">
                    กำลังบันทึกคลิปห้องคริสต์มาสขยับได้ ({recordProgress}%)
                  </p>
                  <div className="w-full h-3 rounded-full bg-cream-50 border-2 border-espresso overflow-hidden">
                    <div
                      className="h-full bg-crimson transition-all duration-100"
                      style={{ width: `${recordProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 py-8">
                  <div className="text-4xl">🎬❄️🎄</div>
                  <p className="text-sm font-bold text-espresso">
                    สร้างคลิปสั้น 5 วินาที (9:16)
                  </p>
                  <p className="text-xs text-espresso-muted leading-relaxed">
                    มีหิมะโปรย แสงไฟวิบวับ และเตาผิงกะพริบ พร้อมชื่อคู่เรา เอาไปลง IG Story หรือ TikTok ได้เลย!
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              {videoUrl ? (
                <>
                  <button
                    type="button"
                    onClick={handleDownloadVideo}
                    className="flex-1 py-2.5 px-4 text-sm font-bold bg-partner-self text-espresso sketch-pill"
                  >
                    ดาวน์โหลดคลิป 🎬
                  </button>
                  <button
                    type="button"
                    disabled={recording}
                    onClick={handleRecordAnimatedVideo}
                    className="py-2.5 px-3 text-xs font-bold bg-cream-200 text-espresso sketch-pill"
                  >
                    อัดใหม่
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!dataUrl || recording}
                  onClick={handleRecordAnimatedVideo}
                  className="w-full py-2.5 px-4 text-sm font-bold bg-crimson text-cream-50 disabled:opacity-50 sketch-pill"
                >
                  {recording ? 'กำลังบันทึกคลิป...' : 'เริ่มอัดคลิป 5 วินาที 🎬✨'}
                </button>
              )}
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};
