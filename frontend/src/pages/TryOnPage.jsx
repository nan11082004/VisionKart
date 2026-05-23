import { useState, useRef, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { HiOutlineCamera, HiOutlineX, HiOutlineDownload, HiOutlineChevronLeft, HiOutlineEye } from 'react-icons/hi';
import { products } from '@/data/products';

export default function TryOnPage() {
  const [searchParams] = useSearchParams();
  const [cameraOn, setCameraOn] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState(null);
  const [frameScale, setFrameScale] = useState(1.0);
  const frameScaleRef = useRef(1.0);
  useEffect(() => { frameScaleRef.current = frameScale; }, [frameScale]);

  const [screenshot, setScreenshot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const animRef = useRef(null);
  const frameImgRef = useRef(null);
  const templateImgRef = useRef(null);
  const landmarksRef = useRef(null);
  const fmRef = useRef(null);

  const tryOnProducts = products.filter(p => p.category === 'eyeglasses' || p.category === 'sunglasses').slice(0, 20);

  useEffect(() => {
    const pid = searchParams.get('product');
    if (pid) {
      const p = products.find(x => x.id === pid);
      if (p) setSelectedFrame(p);
    }
    return () => stopAll();
  }, []);

  // Load frame image
  useEffect(() => {
    if (!selectedFrame) return;
    templateImgRef.current = null;
    
    const templateSrc = selectedFrame.tryOnImage || '/frames/frame_clear.png';
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Auto-crop the transparent padding so scaling perfectly matches the face!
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
          if (d[i+3] > 10) { // If pixel is not fully transparent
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
          if (cData[i+3] > 200) { 
            rTotal += cData[i];
            gTotal += cData[i+1];
            bTotal += cData[i+2];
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
          croppedImg.frameHexColor = hexColor;
          templateImgRef.current = croppedImg; 
        };
        croppedImg.src = cropped.toDataURL();
      } else {
        templateImgRef.current = img; // Fallback if empty image
      }
    };
    img.src = templateSrc;
  }, [selectedFrame]);

  function stopAll() {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    animRef.current = null;
    setCameraOn(false);
  }

  async function startCamera() {
    setLoading(true);
    setStatus('Starting camera...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await new Promise(r => { video.onloadedmetadata = r; });
      await video.play();
      setCameraOn(true);
      setLoading(false);
      setStatus('Camera ready');

      // Start drawing
      drawLoop();

      // Load face mesh in background
      setStatus('Loading face detection...');
      loadFaceMesh();
    } catch (e) {
      setLoading(false);
      setStatus('Camera denied - please allow access');
    }
  }

  function drawLoop() {
    function draw() {
      const video = videoRef.current, canvas = overlayRef.current;
      if (!video || !canvas || video.readyState < 2) { animRef.current = requestAnimationFrame(draw); return; }
      const w = video.videoWidth, h = video.videoHeight;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      const lm = landmarksRef.current;
      const templateImg = templateImgRef.current;

      if (!lm || !templateImg || !templateImg.complete) { 
        animRef.current = requestAnimationFrame(draw); 
        return; 
      }

      const le = lm[33], re = lm[263];
      const lt = lm[234], rt = lm[454];
      
      const lx = le.x*w, ly = le.y*h, rx = re.x*w, ry = re.y*h;

      const fdx = (rt.x - lt.x) * w;
      const fdy = (rt.y - lt.y) * h;
      const faceW = Math.sqrt(fdx*fdx + fdy*fdy);

      const centerX = (lx + rx) / 2;
      const centerY = (ly + ry) / 2;

      const ang = Math.atan2(ry - ly, rx - lx);

      const gw = faceW * 0.92 * frameScaleRef.current;
      const gh = gw * (templateImg.height / templateImg.width);

      const colorMap = {
        'black':'#1a1a1a','gold':'#D4AF37','silver':'#C0C0C0','tortoise':'#8B5A2B',
        'blue':'#2563EB','red':'#DC2626','rose gold':'#B76E79','gunmetal':'#536878',
        'clear':'#9CA3AF','brown':'#6B3A2A',
      };
      const col = (selectedFrame?.color?.toLowerCase()) || 'black';
      const frameColor = templateImg.frameHexColor || colorMap[col] || '#1a1a1a';

                  // --- Advanced Hue Tinting for High-Quality Templates ---
      const offscreen = document.createElement('canvas');
      offscreen.width = templateImg.width;
      offscreen.height = templateImg.height;
      const octx = offscreen.getContext('2d');
      
      // 1. Draw original template
      octx.drawImage(templateImg, 0, 0);
      
      // Only apply color tint if it's a colored frame (not black, clear, or tortoise which are natively perfect)
      if (col !== 'black' && col !== 'clear' && col !== 'tortoise' && templateImg.src.includes('frame_clear')) {
        // 'color' blend mode applies the hue without destroying the glossy highlights and shadows
        octx.globalCompositeOperation = "color";
        octx.fillStyle = frameColor;
        octx.fillRect(0, 0, offscreen.width, offscreen.height);
        
        // Boost vibrancy slightly
        octx.globalCompositeOperation = "overlay";
        octx.globalAlpha = 0.6;
        octx.fillRect(0, 0, offscreen.width, offscreen.height);
        octx.globalAlpha = 1.0;
        
        // Clip back to the frame boundary so lenses remain transparent
        octx.globalCompositeOperation = "destination-in";
        octx.drawImage(templateImg, 0, 0);
      }
      
      if (col !== 'clear' && col !== 'black') {
        octx.globalCompositeOperation = "color";
        octx.fillStyle = frameColor;
        octx.fillRect(0, 0, offscreen.width, offscreen.height);
        
        octx.globalCompositeOperation = "overlay";
        octx.globalAlpha = 0.5;
        octx.fillRect(0, 0, offscreen.width, offscreen.height);
        octx.globalAlpha = 1.0;
        
        octx.globalCompositeOperation = "destination-in";
        octx.drawImage(templateImg, 0, 0);
      }

      // Draw Temple Arms (Behind the front frame)
      // Target "Ear" points (Using cheek width for X, and Eye level for Y)
      const earLx = lt.x * w - gw * 0.05;
      const earLy = ly - gh * 0.1; 
      
      const earRx = rt.x * w + gw * 0.05;
      const earRy = ry - gh * 0.1;
      
      // Calculate hinge points in global coordinates
      // Hinges are at the top corners of the frame
      const hx = gw * 0.48;
      const hy = -gh * 0.35;
      
      const hingeLx = centerX + Math.cos(ang)*(-hx) - Math.sin(ang)*(hy);
      const hingeLy = centerY + Math.sin(ang)*(-hx) + Math.cos(ang)*(hy);
      
      const hingeRx = centerX + Math.cos(ang)*(hx) - Math.sin(ang)*(hy);
      const hingeRy = centerY + Math.sin(ang)*(hx) + Math.cos(ang)*(hy);

      ctx.save();
      ctx.lineWidth = gw * 0.025; // Arm thickness scales with face width
      ctx.lineCap = 'round';
      
      // Create a slight gradient for the arms to simulate lighting/depth
      const leftGrad = ctx.createLinearGradient(hingeLx, hingeLy, earLx, earLy);
      leftGrad.addColorStop(0, frameColor);
      leftGrad.addColorStop(1, '#111'); // Fade to dark behind ear
      
      ctx.strokeStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(hingeLx, hingeLy);
      ctx.lineTo(earLx, earLy);
      ctx.stroke();

      const rightGrad = ctx.createLinearGradient(hingeRx, hingeRy, earRx, earRy);
      rightGrad.addColorStop(0, frameColor);
      rightGrad.addColorStop(1, '#111'); // Fade to dark behind ear
      
      ctx.strokeStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(hingeRx, hingeRy);
      ctx.lineTo(earRx, earRy);
      ctx.stroke();
      ctx.restore();

      // Draw the front frame template on top of the arms
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(ang);
      ctx.drawImage(offscreen, -gw/2, -gh * 0.46, gw, gh);
      ctx.restore();

      animRef.current = requestAnimationFrame(draw);
    }
    draw();
  }

  function drawFrame(ctx, lcx, lcy, rcx, rcy, lW, lH, shape, ang, thick, fc, lix, liy, rix, riy, nbx, nby, lx, ly, rx, ry, ltx, lty, rtx, rty) {
    ctx.strokeStyle = fc;
    ctx.lineWidth = thick;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // Left lens
    drawOneLens(ctx, lcx, lcy, lW, lH, shape, ang, thick, fc);
    // Right lens
    drawOneLens(ctx, rcx, rcy, lW, lH, shape, ang, thick, fc);

    // Bridge
    ctx.beginPath();
    ctx.lineWidth = thick * 0.7;
    ctx.strokeStyle = fc;
    ctx.moveTo(lix, liy);
    ctx.quadraticCurveTo(nbx, nby + lH * 0.2, rix, riy);
    ctx.stroke();

    // Temple arms
    ctx.lineWidth = thick * 1.3;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(ltx, lty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rtx, rty); ctx.stroke();
  }

  function drawOneLens(ctx, cx, cy, w, h, shape, ang, thick, fc) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    const hw = w / 2, hh = h / 2;
    const pad = thick * 1.2;

    // SOLID FRAME using evenodd
    ctx.beginPath();
    lensPath(ctx, hw + pad, hh + pad, shape);
    lensPath(ctx, hw - pad * 0.3, hh - pad * 0.3, shape);
    ctx.fillStyle = fc;
    ctx.fill('evenodd');

    // Lens tint
    ctx.beginPath();
    lensPath(ctx, hw - pad * 0.3, hh - pad * 0.3, shape);
    ctx.fillStyle = 'rgba(140,170,200,0.12)';
    ctx.fill();

    // Top highlight
    ctx.save();
    ctx.beginPath();
    lensPath(ctx, hw + pad, hh + pad, shape);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(0, -hh * 0.6, hw * 1.2, hh * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.restore();

    // Lens glare
    ctx.beginPath();
    ctx.ellipse(-hw * 0.2, -hh * 0.25, hw * 0.3, hh * 0.12, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();

    ctx.restore();
  }

  function lensPath(ctx, hw, hh, shape) {
    if (shape==='round'||shape==='oval') {
      ctx.ellipse(0,0,hw,hh,0,0,Math.PI*2);
    } else if (shape==='cat eye') {
      ctx.moveTo(-hw,hh*0.2);
      ctx.bezierCurveTo(-hw,-hh*0.8,-hw*0.4,-hh*1.2,0,-hh);
      ctx.bezierCurveTo(hw*0.5,-hh*0.8,hw,-hh*0.4,hw,hh*0.1);
      ctx.bezierCurveTo(hw,hh*0.8,hw*0.3,hh,0,hh);
      ctx.bezierCurveTo(-hw*0.4,hh,-hw,hh*0.7,-hw,hh*0.2);
    } else if (shape==='aviator') {
      ctx.moveTo(-hw*0.8,-hh);
      ctx.bezierCurveTo(0,-hh*1.05,hw*0.5,-hh*0.8,hw,-hh*0.2);
      ctx.bezierCurveTo(hw*1.05,hh*0.3,hw*0.6,hh,0,hh*0.95);
      ctx.bezierCurveTo(-hw*0.5,hh*0.9,-hw*1.05,hh*0.2,-hw*0.8,-hh);
    } else if (shape==='clubmaster'||shape==='wayfarer') {
      ctx.roundRect(-hw,-hh,hw*2,hh*2,[hh*0.15,hh*0.15,hh*0.3,hh*0.3]);
    } else if (shape==='geometric') {
      ctx.moveTo(-hw*0.3,-hh); ctx.lineTo(hw*0.3,-hh); ctx.lineTo(hw,-hh*0.3);
      ctx.lineTo(hw,hh*0.5); ctx.lineTo(hw*0.3,hh); ctx.lineTo(-hw*0.3,hh);
      ctx.lineTo(-hw,hh*0.5); ctx.lineTo(-hw,-hh*0.3); ctx.closePath();
    } else {
      ctx.roundRect(-hw,-hh,hw*2,hh*2,[Math.min(hw,hh)*0.2]);
    }
  }

  function drawLens(ctx, cx, cy, w, h, shape, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const hw = w/2, hh = h/2;

    function makePath() {
      ctx.beginPath();
      if (shape === 'round' || shape === 'oval') {
        ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI*2);
      } else if (shape === 'cat eye') {
        ctx.moveTo(-hw, hh*0.2);
        ctx.bezierCurveTo(-hw, -hh*0.8, -hw*0.4, -hh*1.2, 0, -hh);
        ctx.bezierCurveTo(hw*0.5, -hh*0.8, hw, -hh*0.4, hw, hh*0.1);
        ctx.bezierCurveTo(hw, hh*0.8, hw*0.3, hh, 0, hh);
        ctx.bezierCurveTo(-hw*0.4, hh, -hw, hh*0.7, -hw, hh*0.2);
      } else if (shape === 'aviator') {
        ctx.moveTo(-hw*0.8, -hh);
        ctx.bezierCurveTo(0, -hh*1.05, hw*0.5, -hh*0.8, hw, -hh*0.2);
        ctx.bezierCurveTo(hw*1.05, hh*0.3, hw*0.6, hh, 0, hh*0.95);
        ctx.bezierCurveTo(-hw*0.5, hh*0.9, -hw*1.05, hh*0.2, -hw*0.8, -hh);
      } else if (shape === 'clubmaster' || shape === 'wayfarer') {
        const r = Math.min(hw, hh) * 0.18;
        ctx.roundRect(-hw, -hh, w, h, [r, r, r*2, r*2]);
      } else if (shape === 'geometric') {
        ctx.moveTo(-hw*0.3, -hh);
        ctx.lineTo(hw*0.3, -hh);
        ctx.lineTo(hw, -hh*0.3);
        ctx.lineTo(hw, hh*0.5);
        ctx.lineTo(hw*0.3, hh);
        ctx.lineTo(-hw*0.3, hh);
        ctx.lineTo(-hw, hh*0.5);
        ctx.lineTo(-hw, -hh*0.3);
        ctx.closePath();
      } else {
        // Rectangle / Square / Oversized
        const r = Math.min(hw, hh) * 0.22;
        ctx.roundRect(-hw, -hh, w, h, [r]);
      }
    }

    // Layer 1: Shadow (depth effect)
    ctx.save();
    ctx.translate(2, 3);
    makePath();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();
    ctx.restore();

    // Layer 2: Lens fill with gradient
    makePath();
    const grad = ctx.createRadialGradient(-hw*0.3, -hh*0.3, 0, 0, 0, hw);
    grad.addColorStop(0, 'rgba(255,255,255,0.15)');
    grad.addColorStop(0.5, 'rgba(200,210,220,0.08)');
    grad.addColorStop(1, 'rgba(150,160,170,0.12)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Layer 3: Outer frame stroke (thick)
    makePath();
    const savedLW = ctx.lineWidth;
    ctx.lineWidth = savedLW * 1.8;
    ctx.stroke();

    // Layer 4: Inner highlight (3D depth)
    makePath();
    ctx.lineWidth = savedLW * 0.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.stroke();
    ctx.strokeStyle = ctx._frameColor || ctx.strokeStyle;

    // Clubmaster thick top bar
    if (shape === 'clubmaster') {
      ctx.beginPath();
      ctx.lineWidth = savedLW * 3;
      ctx.strokeStyle = ctx._frameColor || '#1a1a1a';
      const r = Math.min(hw, hh) * 0.18;
      ctx.moveTo(-hw, -hh * 0.15);
      ctx.lineTo(hw, -hh * 0.15);
      ctx.stroke();
    }

    // Lens glare highlight
    ctx.beginPath();
    ctx.ellipse(-hw*0.25, -hh*0.35, hw*0.3, hh*0.15, -0.3, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();

    ctx.restore();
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
      if (!window.FaceMesh) { setStatus('Face detection unavailable'); return; }

      const fm = new window.FaceMesh({
        locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${f}`,
      });
      fm.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      fm.onResults(r => {
        landmarksRef.current = r.multiFaceLandmarks?.[0] || null;
      });
      fmRef.current = fm;
      setStatus('Face detection active ✓');

      // Send frames
      const detect = async () => {
        if (!streamRef.current) return;
        const v = videoRef.current;
        if (v && v.readyState >= 2) {
          try { await fm.send({ image: v }); } catch (e) {}
        }
        if (streamRef.current) setTimeout(detect, 80);
      };
      detect();
    } catch (e) {
      setStatus('Using basic overlay mode');
    }
  }

  function takePhoto() {
    const v = videoRef.current, o = overlayRef.current, c = canvasRef.current;
    if (!v || !c) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    ctx.save(); ctx.scale(-1, 1);
    ctx.drawImage(v, -c.width, 0, c.width, c.height);
    ctx.restore();
    if (o) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(o, -c.width, 0, c.width, c.height); ctx.restore(); }
    setScreenshot(c.toDataURL('image/png'));
  }

  return (
    <>
      <Helmet><title>Virtual Try-On — VisionKart</title></Helmet>
      <div className="bg-neutral-900 min-h-screen text-white">
        {/* Header */}
        <div className="border-b border-white/10 bg-black/60 backdrop-blur-xl sticky top-0 z-50">
          <div className="container-vk py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/" className="p-2 rounded-lg hover:bg-white/10"><HiOutlineChevronLeft className="w-5 h-5" /></Link>
              <div>
                <h1 className="font-display font-bold text-lg">Virtual Try-On</h1>
                <p className="text-[11px] text-white/40">AI-Powered Face Detection</p>
              </div>
            </div>
            {status && (
              <span className="text-xs text-white/60 bg-white/5 px-3 py-1.5 rounded-full">{status}</span>
            )}
          </div>
        </div>

        <div className="container-vk py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-white/10">

                {/* Start screen */}
                {!cameraOn && !loading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-5 border border-white/10">
                      <HiOutlineEye className="w-10 h-10 text-blue-400" />
                    </div>
                    <h2 className="font-display text-xl font-bold mb-2">Virtual Try-On</h2>
                    <p className="text-white/50 text-sm text-center max-w-sm mb-6">
                      {selectedFrame
                        ? `Try on "${selectedFrame.name}" using your camera`
                        : 'Select a frame from the panel, then start camera'}
                    </p>
                    {selectedFrame && (
                      <button onClick={startCamera}
                        className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-500 transition-colors flex items-center gap-2 text-lg">
                        <HiOutlineCamera className="w-6 h-6" />
                        Start Try-On
                      </button>
                    )}
                  </div>
                )}

                {/* Loading */}
                {loading && (
                  <div className="absolute inset-0 bg-neutral-900 flex flex-col items-center justify-center z-30">
                    <div className="w-12 h-12 border-4 border-white/20 border-t-blue-400 rounded-full animate-spin mb-4" />
                    <p className="text-white/70">Starting camera...</p>
                  </div>
                )}

                {/* Video */}
                <video ref={videoRef} autoPlay playsInline muted
                  className={`w-full h-full object-cover ${cameraOn && !screenshot ? '' : 'hidden'}`}
                  style={{ transform: 'scaleX(-1)' }} />

                {/* Glasses overlay */}
                <canvas ref={overlayRef}
                  className={`absolute inset-0 w-full h-full pointer-events-none ${cameraOn && !screenshot ? '' : 'hidden'}`}
                  style={{ transform: 'scaleX(-1)' }} />

                <canvas ref={canvasRef} className="hidden" />

                {/* Live controls */}
                {cameraOn && !screenshot && (
                  <>
                    <button onClick={() => { stopAll(); setStatus(''); }}
                      className="absolute top-4 right-4 flex items-center gap-2 text-white/80 hover:text-white text-sm z-10">
                      Exit
                      <span className="w-8 h-8 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center"><HiOutlineX className="w-4 h-4" /></span>
                    </button>
                    
                    {/* Size Adjustment Slider */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 w-64 bg-black/60 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 flex flex-col items-center">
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

                    <div className="absolute right-4 bottom-1/3 flex flex-col gap-4 z-10">
                      <button onClick={takePhoto} className="flex flex-col items-center gap-1 group">
                        <span className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/40 group-hover:bg-white/30">
                          <HiOutlineCamera className="w-6 h-6" />
                        </span>
                        <span className="text-[11px] font-medium">Take Photo</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Screenshot */}
                {screenshot && (
                  <div className="absolute inset-0 bg-black z-20">
                    <img src={screenshot} alt="Screenshot" className="w-full h-full object-cover" />
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button onClick={() => {
                        const a = document.createElement('a');
                        a.href = screenshot; a.download = `visionkart-tryon-${Date.now()}.png`; a.click();
                      }} className="flex items-center gap-2 px-4 py-2.5 bg-white text-black font-medium rounded-xl text-sm">
                        <HiOutlineDownload className="w-4 h-4" /> Save
                      </button>
                      <button onClick={() => setScreenshot(null)} className="px-4 py-2.5 bg-white/20 text-white rounded-xl text-sm">Try Again</button>
                      <button onClick={() => { stopAll(); setScreenshot(null); setStatus(''); }} className="p-2.5 bg-white/20 rounded-xl">
                        <HiOutlineX className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Selected frame info */}
              {selectedFrame && (
                <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
                  <div className="w-20 h-20 bg-white rounded-xl flex-shrink-0 flex items-center justify-center p-2 shadow-md">
                    <img
                      src={selectedFrame.thumbnail}
                      alt={selectedFrame.name}
                      className="w-full h-full object-contain object-center"
                      onError={e => { e.target.src = selectedFrame.images?.[0] || ''; }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-white truncate">{selectedFrame.name}</p>
                    <p className="text-xs text-white/50 mt-0.5 capitalize">{selectedFrame.brand.name} · {selectedFrame.shape} · {selectedFrame.color}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-extrabold text-[#00bac6] text-base">{selectedFrame.currency}{selectedFrame.price.toLocaleString()}</p>
                    {selectedFrame.discount > 0 && (
                      <p className="text-[10px] text-white/40 line-through">{selectedFrame.currency}{selectedFrame.originalPrice?.toLocaleString()}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ── Frame Selector Panel ── */}
            <div className="lg:w-80 flex-shrink-0">
              <div className="sticky top-[80px]">
                {/* Panel Header */}
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-base text-white tracking-wide">Choose Frame</h2>
                  <span className="text-xs text-white/30 bg-white/5 px-2.5 py-1 rounded-full">{tryOnProducts.length} styles</span>
                </div>

                {/* Frame cards */}
                <div className="space-y-2 max-h-[72vh] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.15) transparent' }}>
                  {tryOnProducts.map(p => {
                    const isActive = selectedFrame?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setSelectedFrame(p)}
                        className={`
                          w-full flex items-center gap-3 p-3 rounded-2xl border transition-all duration-200 text-left group
                          ${isActive
                            ? 'border-[#00bac6] bg-[#00bac6]/10 shadow-[0_0_0_1px_rgba(0,186,198,0.3)]'
                            : 'border-white/10 hover:border-white/25 bg-white/5 hover:bg-white/8'
                          }
                        `}
                      >
                        {/* Thumbnail */}
                        <div className={`
                          w-[72px] h-[72px] rounded-xl flex-shrink-0 flex items-center justify-center p-1.5 transition-all
                          ${isActive ? 'bg-white shadow-lg' : 'bg-white/90 group-hover:bg-white'}
                        `}>
                          <img
                            src={p.thumbnail}
                            alt={p.name}
                            loading="lazy"
                            onError={e => { e.target.src = p.images?.[0] || ''; }}
                            className="w-full h-full object-contain object-center"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate leading-snug ${isActive ? 'text-white' : 'text-white/85'}`}>
                            {p.name}
                          </p>
                          <p className="text-[11px] text-white/40 mt-0.5 capitalize truncate">
                            {p.shape} · {p.color}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className={`text-sm font-extrabold ${isActive ? 'text-[#00bac6]' : 'text-white/70 group-hover:text-white'}`}>
                              {p.currency}{p.price.toLocaleString()}
                            </span>
                            {p.discount > 0 && (
                              <span className="text-[10px] text-emerald-400 font-bold">{p.discount}% off</span>
                            )}
                          </div>
                        </div>

                        {/* Active check */}
                        {isActive && (
                          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#00bac6] flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                            </svg>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
