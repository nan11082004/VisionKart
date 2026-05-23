import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineHeart, HiHeart, HiOutlineShoppingBag, HiOutlineEye,
  HiStar, HiOutlineShare, HiOutlineTruck, HiOutlineRefresh,
  HiOutlineShieldCheck, HiOutlineChevronDown, HiMinus, HiPlus,
  HiCheck,
} from 'react-icons/hi';
import { getProductBySlug, products } from '@/data/products';
import { useCartStore, useWishlistStore } from '@/store';
import ProductCard from '@/components/product/ProductCard';
import { HiX } from 'react-icons/hi';

function InlineTryOn({ product, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState('Starting camera...');
  const [cameraOn, setCameraOn] = useState(false);
  const [frameScale, setFrameScale] = useState(1.0);
  const frameScaleRef = useRef(1.0);
  useEffect(() => { frameScaleRef.current = frameScale; }, [frameScale]);

  const streamRef = useRef(null);
  const animRef = useRef(null);
  const landmarksRef = useRef(null);
  const fmRef = useRef(null);
  const isMounted = useRef(true);

  const templateImgRef = useRef(null);
  const smoothRef = useRef({ init: false });

  useEffect(() => {
    isMounted.current = true;
    startCamera();
    return () => stopAll();
  }, [product]);

  useEffect(() => {
    if (!product) return;
    templateImgRef.current = null;

    const templateSrc = product.tryOnImage || '/frames/frame_clear.png';

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!isMounted.current) return;
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      const d = data.data;

      let minX = c.width, maxX = 0, minY = c.height, maxY = 0;
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          const i = (y * c.width + x) * 4;
          if (d[i + 3] > 10) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      const cropW = maxX - minX + 1;
      const cropH = maxY - minY + 1;

      if (cropW > 10 && cropH > 10) {
        const cropped = document.createElement('canvas');
        cropped.width = cropW; cropped.height = cropH;
        const crx = cropped.getContext('2d', { willReadFrequently: true });
        crx.drawImage(c, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

        let rTotal = 0, gTotal = 0, bTotal = 0, count = 0;
        const scanW = Math.max(1, Math.floor(cropW * 0.25));
        const scanH = Math.max(1, Math.floor(cropH * 0.25));
        const cData = crx.getImageData(0, 0, scanW, scanH).data;
        for (let i = 0; i < cData.length; i += 4) {
          if (cData[i + 3] > 200) {
            rTotal += cData[i];
            gTotal += cData[i + 1];
            bTotal += cData[i + 2];
            count++;
          }
        }
        let hexColor = null;
        if (count > 0) {
          const avgR = Math.round(rTotal / count);
          const avgG = Math.round(gTotal / count);
          const avgB = Math.round(bTotal / count);
          hexColor = "#" + (1 << 24 | avgR << 16 | avgG << 8 | avgB).toString(16).slice(1);
        }

        const croppedImg = new Image();
        croppedImg.onload = () => {
          if (isMounted.current) {
            croppedImg.frameHexColor = hexColor;
            templateImgRef.current = croppedImg;
          }
        };
        croppedImg.src = cropped.toDataURL();
      } else {
        templateImgRef.current = img;
      }
    };
    img.src = templateSrc;
  }, [product]);

  function stopAll() {
    isMounted.current = false;
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    animRef.current = null;
    setCameraOn(false);
  }

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (!isMounted.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await new Promise(r => { video.onloadedmetadata = r; });
      await video.play();
      if (!isMounted.current) return;
      setCameraOn(true);
      setIsLoading(false);
      setStatus('');

      drawLoop();
      loadFaceMesh();
    } catch (e) {
      setIsLoading(false);
      setStatus('Camera denied');
    }
  }

  async function loadFaceMesh() {
    try {
      await new Promise((res, rej) => {
        if (window.FaceMesh) { res(); return; }
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/face_mesh.js';
        s.onload = () => setTimeout(res, 500);
        s.onerror = rej;
        document.head.appendChild(s);
      });
      if (!isMounted.current || !window.FaceMesh) return;

      const fm = new window.FaceMesh({
        locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${f}`,
      });
      fm.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      fm.onResults(r => {
        if (!isMounted.current) return;
        landmarksRef.current = r.multiFaceLandmarks?.[0] || null;
      });
      fmRef.current = fm;

      const detect = async () => {
        if (!isMounted.current || !streamRef.current) return;
        const v = videoRef.current;
        if (v && v.readyState >= 2) {
          try { await fm.send({ image: v }); } catch (e) { }
        }
        if (streamRef.current) setTimeout(detect, 80);
      };
      detect();
    } catch (e) {
      setStatus('Face detection failed');
    }
  }

  function drawLoop() {
    function draw() {
      if (!isMounted.current) return;
      const video = videoRef.current, canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) { animRef.current = requestAnimationFrame(draw); return; }
      const w = video.videoWidth, h = video.videoHeight;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');

      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, w, h);

      const lm = landmarksRef.current;
      const templateImg = templateImgRef.current;

      if (!lm || !templateImg || !templateImg.complete) {
        ctx.restore();
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      const α = 0.2;
      const sm = smoothRef.current;
      const raw = {
        lx: lm[33].x * w, ly: lm[33].y * h,
        rx: lm[263].x * w, ry: lm[263].y * h,
        ltx: lm[234].x * w, lty: lm[234].y * h,
        rtx: lm[454].x * w, rty: lm[454].y * h,
      };

      if (!sm.init) {
        Object.assign(sm, raw, { init: true });
      } else {
        for (const k of Object.keys(raw)) sm[k] = (1 - α) * sm[k] + α * raw[k];
      }

      const fdx = sm.rtx - sm.ltx;
      const fdy = sm.rty - sm.lty;
      const faceW = Math.sqrt(fdx * fdx + fdy * fdy);

      const centerX = (sm.lx + sm.rx) / 2;
      const centerY = (sm.ly + sm.ry) / 2;

      const ang = Math.atan2(sm.ry - sm.ly, sm.rx - sm.lx);

      const gw = faceW * 0.92 * frameScaleRef.current;
      const gh = gw * (templateImg.height / templateImg.width);

      const colorMap = {
        'black': '#1a1a1a', 'gold': '#D4AF37', 'silver': '#C0C0C0', 'tortoise': '#8B5A2B',
        'blue': '#2563EB', 'red': '#DC2626', 'rose gold': '#B76E79', 'gunmetal': '#536878',
        'clear': '#9CA3AF', 'brown': '#6B3A2A',
      };
      const col = (product?.color?.toLowerCase()) || 'black';
      const frameColor = templateImg.frameHexColor || colorMap[col] || '#1a1a1a';

      const offscreen = document.createElement('canvas');
      offscreen.width = templateImg.width;
      offscreen.height = templateImg.height;
      const octx = offscreen.getContext('2d');

      octx.drawImage(templateImg, 0, 0);

      if (col !== 'black' && col !== 'clear' && col !== 'tortoise' && templateImg.src.includes('frame_clear')) {
        octx.globalCompositeOperation = "color";
        octx.fillStyle = frameColor;
        octx.fillRect(0, 0, offscreen.width, offscreen.height);

        octx.globalCompositeOperation = "overlay";
        octx.globalAlpha = 0.6;
        octx.fillRect(0, 0, offscreen.width, offscreen.height);
        octx.globalAlpha = 1.0;

        octx.globalCompositeOperation = "destination-in";
        octx.drawImage(templateImg, 0, 0);
      }

      // Draw Temple Arms
      const earLx = sm.ltx - gw * 0.05;
      const earLy = sm.ly - gh * 0.1;

      const earRx = sm.rtx + gw * 0.05;
      const earRy = sm.ry - gh * 0.1;

      const hx = gw * 0.48;
      const hy = -gh * 0.35;

      const hingeLx = centerX + Math.cos(ang) * (-hx) - Math.sin(ang) * (hy);
      const hingeLy = centerY + Math.sin(ang) * (-hx) + Math.cos(ang) * (hy);
      const hingeRx = centerX + Math.cos(ang) * (hx) - Math.sin(ang) * (hy);
      const hingeRy = centerY + Math.sin(ang) * (hx) + Math.cos(ang) * (hy);

      ctx.save();
      ctx.lineWidth = gw * 0.025;
      ctx.lineCap = 'round';

      const leftGrad = ctx.createLinearGradient(hingeLx, hingeLy, earLx, earLy);
      leftGrad.addColorStop(0, frameColor);
      leftGrad.addColorStop(1, '#111');
      ctx.strokeStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(hingeLx, hingeLy);
      ctx.lineTo(earLx, earLy);
      ctx.stroke();

      const rightGrad = ctx.createLinearGradient(hingeRx, hingeRy, earRx, earRy);
      rightGrad.addColorStop(0, frameColor);
      rightGrad.addColorStop(1, '#111');
      ctx.strokeStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(hingeRx, hingeRy);
      ctx.lineTo(earRx, earRy);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(ang);
      ctx.drawImage(offscreen, -gw / 2, -gh * 0.46, gw, gh);
      ctx.restore();

      ctx.restore();
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
  }

  return (
    <div className="absolute inset-0 bg-neutral-900 z-50 rounded-2xl overflow-hidden flex items-center justify-center">
      {isLoading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-neutral-900/80 backdrop-blur-sm text-white">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
          <p className="font-semibold text-lg tracking-wide">{status || 'Loading...'}</p>
          <p className="text-sm text-white/60">Position your face in the center</p>
        </div>
      )}
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas ref={canvasRef} className="w-full h-full object-cover" />

      <div className="absolute top-4 right-4 z-30">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 backdrop-blur-md text-white rounded-full font-medium transition-colors"
        >
          Exit Virtual Try-On <HiX className="w-5 h-5 bg-white/20 rounded-full p-1 text-white" />
        </button>
      </div>

      {cameraOn && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-64 bg-black/60 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 flex flex-col items-center">
          <span className="text-[11px] font-medium text-white/80 mb-2 uppercase tracking-widest">Adjust Frame Size</span>
          <input
            type="range"
            min="0.7"
            max="1.5"
            step="0.01"
            value={frameScale}
            onChange={(e) => setFrameScale(parseFloat(e.target.value))}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      )}

      <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-4">
        <button className="flex flex-col items-center justify-center w-16 h-16 bg-white text-accent rounded-full font-medium transition-transform hover:scale-105 shadow-xl">
          <HiOutlineRefresh className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">Refit</span>
        </button>
      </div>
    </div>
  );
}

/* ── 360° Modal ──────────────────────────────────────────── */
function View360Modal({ images, productName, onClose }) {
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const dragStartX = useRef(null);
  const autoRef = useRef(null);
  const total = images?.length ?? 0;

  const prev = useCallback(() => setFrameIdx(i => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setFrameIdx(i => (i + 1) % total), [total]);

  /* auto-rotate */
  useEffect(() => {
    if (isPlaying) {
      autoRef.current = setInterval(next, 80);
    } else {
      clearInterval(autoRef.current);
    }
    return () => clearInterval(autoRef.current);
  }, [isPlaying, next]);

  /* keyboard */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, prev, next]);

  /* drag / touch */
  const onPointerDown = (e) => { dragStartX.current = e.clientX ?? e.touches?.[0]?.clientX; setIsDragging(true); };
  const onPointerMove = (e) => {
    if (!isDragging || dragStartX.current === null) return;
    const x = e.clientX ?? e.touches?.[0]?.clientX;
    const delta = x - dragStartX.current;
    if (Math.abs(delta) > 20) {
      delta < 0 ? next() : prev();
      dragStartX.current = x;
    }
  };
  const onPointerUp = () => { setIsDragging(false); dragStartX.current = null; };

  if (!total) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-2xl p-10 text-center shadow-2xl max-w-sm mx-4" onClick={e => e.stopPropagation()}>
          <div className="text-4xl mb-4">🔄</div>
          <h3 className="text-lg font-bold text-[#000042] mb-2">360° Not Available</h3>
          <p className="text-sm text-neutral-500 mb-6">360° view is not available for this product.</p>
          <button onClick={onClose} className="px-6 py-2 bg-[#000042] text-white rounded-xl font-bold text-sm">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative bg-white rounded-2xl shadow-2xl overflow-hidden mx-4"
        style={{ width: 'min(720px, 95vw)', maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Close 360° view"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition-colors"
        >
          <HiX className="w-5 h-5 text-[#000042]" />
        </button>

        {/* Header */}
        <div className="px-6 pt-5 pb-3 border-b border-neutral-100">
          <h3 className="text-sm font-bold text-[#000042] uppercase tracking-wider">360° View — {productName}</h3>
          <p className="text-xs text-neutral-400 mt-0.5">Drag or use arrows to rotate</p>
        </div>

        {/* Viewer */}
        <div
          className="relative bg-neutral-50 select-none cursor-grab active:cursor-grabbing"
          style={{ height: 'min(460px, 60vw)' }}
          onMouseDown={onPointerDown}
          onMouseMove={onPointerMove}
          onMouseUp={onPointerUp}
          onMouseLeave={onPointerUp}
          onTouchStart={onPointerDown}
          onTouchMove={onPointerMove}
          onTouchEnd={onPointerUp}
        >
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-neutral-200 border-t-[#00bac6] rounded-full animate-spin" />
            </div>
          )}
          <img
            key={frameIdx}
            src={images[frameIdx]}
            alt={`${productName} 360° frame ${frameIdx + 1}`}
            onLoad={() => setLoaded(true)}
            draggable={false}
            className={`w-full h-full object-contain p-8 transition-opacity duration-100 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
          {/* Frame counter */}
          <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-black/40 text-white text-[10px] font-bold rounded-full backdrop-blur">
            {frameIdx + 1} / {total}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 px-6 py-4 border-t border-neutral-100 bg-white">
          <button
            onClick={prev}
            aria-label="Rotate left"
            className="w-10 h-10 rounded-full border border-neutral-200 hover:border-[#00bac6] hover:text-[#00bac6] flex items-center justify-center transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={() => setIsPlaying(p => !p)}
            aria-label={isPlaying ? 'Pause auto-rotate' : 'Play auto-rotate'}
            className="px-5 py-2 rounded-xl bg-[#000042] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#00bac6] transition-colors"
          >
            {isPlaying ? (
              <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg> Pause</>
            ) : (
              <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg> Auto Rotate</>
            )}
          </button>

          <button
            onClick={next}
            aria-label="Rotate right"
            className="w-10 h-10 rounded-full border border-neutral-200 hover:border-[#00bac6] hover:text-[#00bac6] flex items-center justify-center transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Toast ───────────────────────────────────────────────── */
function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 bg-[#000042] text-white text-sm font-semibold rounded-2xl shadow-2xl flex items-center gap-2 animate-fade-in">
      <HiCheck className="w-4 h-4 text-[#00bac6]" />
      {message}
    </div>
  );
}

/* ── ImageGallery ────────────────────────────────────────── */
function ImageGallery({ images, productName, product, rating, reviewCount }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [isTryOnActive, setIsTryOnActive] = useState(false);
  const [show360, setShow360] = useState(false);
  const [toast, setToast] = useState(null);

  /* ── Share handler ── */
  const handleShare = useCallback(async () => {
    const shareData = {
      title: productName,
      text: product?.description ?? `Check out ${productName}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setToast('Product link copied to clipboard!');
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setToast('Product link copied to clipboard!');
        } catch {
          setToast('Unable to share this product.');
        }
      }
    }
  }, [productName, product]);

  /* ── 360° data ── */
  const frames360 = useMemo(
    () => product?.images360 ?? product?.threeSixtyImages ?? [],
    [product]
  );

  return (
    <>
      {/* 360° Modal */}
      {show360 && (
        <View360Modal
          images={frames360.length ? frames360 : images}
          productName={productName}
          onClose={() => setShow360(false)}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}

      <div className="flex flex-col gap-5">
        <div className="flex flex-col-reverse md:flex-row gap-4">

          {/* ── Thumbnail Rail ── */}
          <div
            role="tablist"
            aria-label="Product image thumbnails"
            className="flex md:flex-col gap-2.5 overflow-x-auto md:overflow-y-auto md:overflow-x-hidden pb-2 md:pb-0 md:max-h-[520px] flex-shrink-0"
          >
            {images.map((img, index) => (
              <button
                key={index}
                role="tab"
                aria-selected={selectedImage === index && !isTryOnActive}
                aria-label={`${productName} view ${index + 1}`}
                onClick={() => { setSelectedImage(index); setIsTryOnActive(false); }}
                className={`
                  relative flex-shrink-0 rounded-2xl overflow-hidden transition-all duration-300 bg-white
                  w-[84px] h-[84px] p-2
                  border-2
                  ${selectedImage === index && !isTryOnActive
                    ? 'border-sky-400 shadow-[0_0_0_3px_rgba(14,165,233,0.25)] scale-105'
                    : 'border-neutral-200 hover:border-sky-300 hover:scale-[1.03]'
                  }
                `}
              >
                <img
                  src={img}
                  alt={`${productName} view ${index + 1}`}
                  loading="lazy"
                  onError={(e) => { e.target.src = '/placeholder-glass.png'; }}
                  className="w-full h-full object-contain object-center"
                />
              </button>
            ))}

            {/* Try On Thumbnail */}
            <button
              role="tab"
              aria-label="Open virtual try-on"
              aria-selected={isTryOnActive}
              onClick={() => setIsTryOnActive(true)}
              className={`
                flex-shrink-0 w-[84px] h-[84px] rounded-2xl border-2 transition-all duration-300
                flex flex-col items-center justify-center gap-1 bg-white
                ${isTryOnActive
                  ? 'border-[#00bac6] text-[#00bac6] shadow-[0_0_0_3px_rgba(0,186,198,0.2)] scale-105'
                  : 'border-neutral-200 text-neutral-400 hover:border-[#00bac6] hover:text-[#00bac6] hover:scale-[1.03]'
                }
              `}
            >
              <HiOutlineEye className="w-6 h-6" />
              <span className="text-[9px] font-extrabold uppercase tracking-wider">Try On</span>
            </button>
          </div>

          {/* ── Main Image ── */}
          <div className="flex-1 relative min-w-0">
            <motion.div
              className={`aspect-square rounded-2xl overflow-hidden bg-white border border-neutral-100 relative select-none
                ${!isTryOnActive ? 'cursor-zoom-in' : ''}
                ${zoomed && !isTryOnActive ? 'cursor-zoom-out' : ''}
              `}
              onClick={() => !isTryOnActive && setZoomed(z => !z)}
            >
              {isTryOnActive ? (
                <InlineTryOn product={product} onClose={() => setIsTryOnActive(false)} />
              ) : (
                <>
                  {/* Rating Badge */}
                  <div className="absolute top-4 right-4 z-10 px-3 py-1.5 bg-white/80 backdrop-blur text-sm font-bold text-[#000042] rounded-full flex items-center gap-1.5 shadow-sm">
                    <span>{rating}</span>
                    <HiStar className="w-4 h-4 text-[#00bac6]" />
                    <span className="text-neutral-400 text-xs font-normal">{reviewCount}</span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.img
                      key={selectedImage}
                      src={images[selectedImage]}
                      alt={productName}
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: zoomed ? 1.55 : 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      draggable={false}
                      className="w-full h-full object-contain p-8"
                    />
                  </AnimatePresence>
                </>
              )}
            </motion.div>
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex flex-wrap items-center gap-2.5 md:pl-[100px]">
          {/* 360° */}
          <button
            aria-label="Open 360-degree view"
            onClick={() => setShow360(true)}
            className="flex items-center gap-2 px-4 py-2 border border-[#00bac6] text-[#00bac6] rounded-xl font-semibold hover:bg-[#00bac6]/5 transition-all text-sm"
          >
            <HiOutlineRefresh className="w-4 h-4" />
            360°
          </button>

          {/* Try On */}
          {!isTryOnActive && (
            <button
              aria-label="Open virtual try-on"
              onClick={() => setIsTryOnActive(true)}
              className="flex items-center gap-2 px-5 py-2 bg-[#000042] text-white rounded-xl font-bold hover:bg-[#00bac6] transition-colors text-sm"
            >
              <HiOutlineEye className="w-4 h-4" /> Try On
            </button>
          )}

          {/* Share */}
          <button
            aria-label="Share product"
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 border border-neutral-200 text-neutral-600 rounded-xl font-semibold hover:border-[#000042] hover:text-[#000042] transition-all text-sm"
          >
            <HiOutlineShare className="w-4 h-4" /> Share
          </button>
        </div>
      </div>
    </>
  );
}

/* Reviews section removed for cleaner design */

export default function ProductDetailPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState('description');
  const { addItem } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(p => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">👓</div>
          <h1 className="font-display text-2xl font-bold text-accent mb-2">Product Not Found</h1>
          <p className="text-neutral-500 mb-6">The product you're looking for doesn't exist.</p>
          <Link to="/eyeglasses" className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-light transition-colors">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);

  return (
    <>
      <Helmet>
        <title>{product.name} — VisionKart</title>
        <meta name="description" content={product.description} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          brand: { "@type": "Brand", name: product.brand.name },
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: "INR",
            availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        })}</script>
      </Helmet>

      <div className="bg-white">
        {/* Product Section */}
        <div className="container-vk py-10">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-start">
            {/* Gallery */}
            <ImageGallery
              images={product.images}
              productName={product.name}
              product={product}
              rating={product.rating}
              reviewCount={product.reviewCount}
            />

            {/* Info */}
            <div className="space-y-6">
              {/* Brand & Title */}
              <div className="border-b border-neutral-100 pb-5">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <Link to={`/eyeglasses?brand=${product.brand.id}`} className="text-xs font-bold text-teal-600 uppercase tracking-widest hover:text-[#000042] transition-colors">
                    {product.brand.name}
                  </Link>
                  <div className="flex gap-1.5">
                    {product.isNew && <span className="px-2.5 py-0.5 bg-teal-50 text-teal-600 text-[10px] font-extrabold rounded-full border border-teal-200 uppercase tracking-wider">NEW</span>}
                    {product.isBestseller && <span className="px-2.5 py-0.5 bg-amber-50 text-amber-600 text-[10px] font-extrabold rounded-full border border-amber-200 uppercase tracking-wider">BESTSELLER</span>}
                  </div>
                </div>

                <h1 className="text-2xl md:text-3xl font-black text-[#000042] tracking-tight leading-tight mb-2 font-sans">
                  {product.name}
                </h1>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-neutral-500 font-medium">Size: {product.size} | Frame Width: {product.specifications.frameWidth || '138mm'}</span>
                  <span className="text-neutral-300 text-xs">•</span>
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#00bac6]/10 text-xs font-bold text-teal-800 rounded-md">
                    <span>{product.rating}</span>
                    <HiStar className="w-3.5 h-3.5 text-[#00bac6]" />
                    <span className="text-neutral-400 font-normal text-[10px] ml-0.5">({product.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>

              {/* Price Container */}
              <div className="bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100 flex items-center justify-between shadow-sm">
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold text-[#000042] font-sans">
                      {product.currency}{product.price.toLocaleString()}
                    </span>
                    {product.discount > 0 && (
                      <>
                        <span className="text-sm text-neutral-400 line-through font-semibold">
                          {product.currency}{product.originalPrice.toLocaleString()}
                        </span>
                        <span className="text-[#0f8a5f] text-xs font-extrabold uppercase tracking-wider">
                          ({product.discount}% OFF)
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[10px] text-neutral-400 font-medium mt-1 uppercase tracking-wider">Inclusive of all taxes & free shipping</span>
                </div>

                <button
                  onClick={() => {
                    const el = document.getElementById('specifications-section');
                    if (el) {
                      setSelectedTab('specifications');
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 underline transition-colors"
                >
                  View Specs
                </button>
              </div>

              <p className="text-sm text-neutral-500 leading-relaxed font-sans">
                {product.description}
              </p>

              {/* Product Specifications Grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Shape', value: product.shape, icon: '👓' },
                  { label: 'Material', value: product.material, icon: '🛠️' },
                  { label: 'Color', value: product.color, icon: 'color_circle' },
                  { label: 'Size', value: product.size, icon: '📐' },
                ].map(detail => {
                  const isColor = detail.icon === 'color_circle';
                  const colorMap = {
                    'black': '#1a1a1a', 'gold': '#D4AF37', 'silver': '#C0C0C0', 'tortoise': '#8B5A2B',
                    'blue': '#2563EB', 'red': '#DC2626', 'rose gold': '#B76E79', 'gunmetal': '#536878',
                    'clear': '#E5E7EB', 'brown': '#6B3A2A',
                  };
                  const resolvedColor = colorMap[detail.value.toLowerCase()] || '#1a1a1a';

                  return (
                    <div key={detail.label} className="p-3 border border-neutral-100 hover:border-neutral-200 bg-white rounded-xl transition-all flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{detail.label}</p>
                        <p className="text-xs font-extrabold text-[#000042] mt-0.5">{detail.value}</p>
                      </div>
                      {isColor ? (
                        <span
                          className="w-5 h-5 rounded-full border border-neutral-200 shadow-inner flex-shrink-0"
                          style={{ backgroundColor: resolvedColor }}
                          title={detail.value}
                        />
                      ) : (
                        <span className="text-lg opacity-85">{detail.icon}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between py-3 px-4 border border-neutral-100 rounded-xl bg-neutral-50/30">
                <span className="text-xs font-bold text-[#000042] uppercase tracking-wider">Quantity</span>
                <div className="flex items-center border border-neutral-200 bg-white rounded-lg overflow-hidden shadow-sm">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-neutral-500 hover:text-teal-600 hover:bg-neutral-50 transition-colors"
                  >
                    <HiMinus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-extrabold text-[#000042]">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="px-3 py-1.5 text-neutral-500 hover:text-teal-600 hover:bg-neutral-50 transition-colors"
                  >
                    <HiPlus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Primary Actions Area */}
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => { addItem(product, quantity); window.location.href = '/checkout'; }}
                    className="w-full py-4 bg-[#00bac6] hover:bg-[#009ca6] text-white font-bold rounded-xl text-xs uppercase tracking-widest shadow-md hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[0px] transition-all flex items-center justify-center gap-2 border-none cursor-pointer"
                  >
                    Buy Now
                  </button>
                  <button
                    onClick={() => addItem(product, quantity)}
                    className="w-full py-4 bg-white hover:bg-neutral-50 text-[#000042] font-bold rounded-xl text-xs uppercase tracking-widest border-2 border-[#000042] cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    <HiOutlineShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleItem(product)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all border ${wishlisted
                        ? 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100'
                        : 'bg-white text-neutral-500 border-neutral-200 hover:text-red-500 hover:border-red-200 hover:bg-neutral-50'
                      }`}
                  >
                    {wishlisted ? <HiHeart className="w-4 h-4" /> : <HiOutlineHeart className="w-4 h-4" />}
                    {wishlisted ? 'Wishlisted' : 'Save to Wishlist'}
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold bg-white text-neutral-500 border border-neutral-200 hover:text-teal-600 hover:border-teal-200 hover:bg-neutral-50 transition-all">
                    <HiOutlineShare className="w-4 h-4" />
                    Share Details
                  </button>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3 border-t border-neutral-100 pt-6">
                {[
                  { icon: HiOutlineTruck, label: 'Free Delivery', desc: 'On all orders' },
                  { icon: HiOutlineRefresh, label: '14-Day Return', desc: 'No questions asked' },
                  { icon: HiOutlineShieldCheck, label: '1 Year Warranty', desc: '100% Authentic' },
                ].map((badge) => (
                  <div key={badge.label} className="flex flex-col items-center text-center p-2.5 rounded-xl bg-neutral-50/50 border border-neutral-50">
                    <badge.icon className="w-5 h-5 text-teal-600 mb-1" />
                    <p className="text-[10px] font-extrabold text-[#000042] uppercase tracking-wider">{badge.label}</p>
                    <p className="text-[9px] text-neutral-400 mt-0.5 leading-none">{badge.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div> {/* Close container-vk py-10 */}

        {/* Specifications Tab Section (Full-Width Segment) */}
        <div
          id="specifications-section"
          className="w-full bg-neutral-50/60 border-t border-b border-neutral-100 py-24 my-12 scroll-mt-28"
        >
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex justify-center gap-8 border-b border-neutral-200 mb-10">
              {['description', 'specifications', 'features'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`pb-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all relative ${selectedTab === tab
                      ? 'border-teal-600 text-teal-600 font-extrabold'
                      : 'border-transparent text-neutral-400 hover:text-[#000042]'
                    }`}
                >
                  {tab}
                  {selectedTab === tab && (
                    <motion.div
                      layoutId="activeTabUnderline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="px-2">
              {selectedTab === 'description' && (
                <div className="max-w-3xl mx-auto text-center md:text-left">
                  <h3 className="text-sm font-bold text-[#000042] mb-3 uppercase tracking-wider">Product Story</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed">{product.description}</p>
                </div>
              )}

              {selectedTab === 'specifications' && (
                <div className="grid md:grid-cols-2 gap-x-12 gap-y-3 max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-2xl border border-neutral-100 shadow-sm">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-3 border-b border-neutral-100 items-center hover:bg-neutral-50/50 px-2 rounded-lg transition-colors">
                      <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="text-sm font-extrabold text-[#000042]">{value}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedTab === 'features' && (
                <div className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-2xl border border-neutral-100 shadow-sm">
                  <h3 className="text-sm font-bold text-[#000042] mb-4 uppercase tracking-wider">Technical Features</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {product.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-neutral-50/50 rounded-xl border border-neutral-50 hover:bg-neutral-50 transition-colors">
                        <div className="w-5 h-5 bg-teal-50 border border-teal-200 rounded-full flex items-center justify-center text-teal-600">
                          <HiCheck className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-semibold text-neutral-600">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="container-vk py-16">
            <div className="border-t border-neutral-100 pt-12">
              <h2 className="font-display text-2xl font-bold text-accent mb-8">You May Also Like</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {relatedProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
