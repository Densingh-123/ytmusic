import React, { useRef } from 'react';
import { useCanvas } from './WebSpaceThemes';

// ─── 41. BUS WINDOW RAIN ─────────────────────────────────────────────────────
export const BusWindowRain = () => {
  const drops = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const lights = [
      [0.1,0.4,'#f97316'],[0.25,0.55,'#fbbf24'],[0.4,0.35,'#ef4444'],[0.55,0.5,'#22d3ee'],
      [0.7,0.4,'#f97316'],[0.85,0.6,'#fbbf24'],[0.15,0.7,'#22c55e'],[0.6,0.65,'#a78bfa'],
      [0.9,0.3,'#f43f5e'],[0.35,0.75,'#fbbf24'],[0.75,0.2,'#38bdf8'],
    ];
    lights.forEach(([lx,ly,c]) => {
      const r = 35 + Math.sin(t * 0.02 + +lx * 5) * 10;
      const g = ctx.createRadialGradient(+lx * w, +ly * h, 0, +lx * w, +ly * h, r);
      g.addColorStop(0, c + 'cc'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(+lx * w, +ly * h, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    const offset = (t * 2.5) % w;
    ['#f97316','#22d3ee','#f43f5e','#fbbf24'].forEach((c, i) => {
      const sx = (i * w * 0.28 - offset + w * 2) % (w * 1.4) - 50;
      ctx.fillStyle = c + '33'; ctx.fillRect(sx, h * (0.2 + i * 0.12), 90, 8);
    });
    ctx.fillStyle = 'rgba(14,20,40,0.3)'; ctx.fillRect(0, 0, w, h);
    while (drops.current.length < 90) drops.current.push({ x: Math.random() * w, y: Math.random() * h, vy: Math.random() * 6 + 4, len: Math.random() * 60 + 25 });
    drops.current = drops.current.filter(d => d.y < h + 80);
    drops.current.forEach(d => {
      d.y += d.vy; d.x += 0.4;
      const g = ctx.createLinearGradient(d.x, d.y, d.x + 1, d.y - d.len);
      g.addColorStop(0, 'rgba(147,197,253,0.7)'); g.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 1, d.y - d.len);
      ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(100,116,139,0.4)'; ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(251,191,36,0.04)'; ctx.fillRect(0, 0, w, h);
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 42. TRAIN WINDOW ────────────────────────────────────────────────────────
export const TrainWindow = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, '#0ea5e9'); sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Distant Mountains (Slow)
    const mtnSpeed = t * 0.5;
    ctx.fillStyle = '#0369a1';
    for (let i = 0; i < 3; i++) {
        const mx = ((i * w * 0.6 - mtnSpeed) % (w * 1.8) + w * 1.8) % (w * 1.8) - w * 0.4;
        ctx.beginPath();
        ctx.moveTo(mx, h * 0.5);
        ctx.lineTo(mx + w * 0.3, h * 0.2);
        ctx.lineTo(mx + w * 0.6, h * 0.5);
        ctx.fill();
    }

    // Rolling Hills (Medium)
    const hillSpeed = t * 2;
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    for (let x = 0; x <= w; x += 20) {
        ctx.lineTo(x, h * 0.5 + Math.sin(x * 0.005 + hillSpeed * 0.01) * 30);
    }
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    // Passing Trees (Fast)
    const treeSpeed = t * 8;
    for (let i = 0; i < 15; i++) {
        const tx = ((i * 250 - treeSpeed) % (w + 400) + w + 400) % (w + 400) - 200;
        const ty = h * 0.6 + Math.sin(i) * 20;
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(tx - 4, ty, 8, 100);
        ctx.beginPath(); ctx.arc(tx, ty, 30, 0, Math.PI * 2); ctx.fill();
    }

    // Window Frame
    ctx.fillStyle = '#1e293b';
    const border = 40;
    ctx.fillRect(0, 0, w, border);
    ctx.fillRect(0, h - border, w, border);
    ctx.fillRect(0, 0, border, h);
    ctx.fillRect(w - border, 0, border, h);
    
    // Glass Reflection
    const reflect = ctx.createLinearGradient(0, 0, w, h);
    reflect.addColorStop(0, 'rgba(255,255,255,0.1)');
    reflect.addColorStop(0.5, 'transparent');
    reflect.addColorStop(1, 'rgba(255,255,255,0.05)');
    ctx.fillStyle = reflect;
    ctx.fillRect(border, border, w - border * 2, h - border * 2);
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 43. METRO RIDE ──────────────────────────────────────────────────────────
export const MetroRide = () => {
  const trainX = useRef(0);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    sky.addColorStop(0, '#0a0a1a'); sky.addColorStop(0.4, '#1a1040'); sky.addColorStop(0.7, '#392060'); sky.addColorStop(1, '#7c3a8a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.55);
    for (let i = 0; i < 80; i++) {
      const sx = (Math.sin(i * 89.7) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 137.5) * 0.5 + 0.5) * h * 0.45;
      const twinkle = 0.4 + Math.sin(t * 0.05 + i) * 0.3;
      ctx.globalAlpha = twinkle;
      ctx.beginPath(); ctx.arc(sx, sy, 0.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    }
    ctx.globalAlpha = 1;
    const moonX = w * 0.85, moonY = h * 0.12;
    const moonG = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 32);
    moonG.addColorStop(0, '#fef9c3'); moonG.addColorStop(0.6, '#fde68a60'); moonG.addColorStop(1, 'transparent');
    ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(moonX, moonY, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(moonX, moonY, 18, 0, Math.PI * 2); ctx.fill();
    const cityBuildings = [
      { x: 0.02, w: 0.04, h: 0.28 }, { x: 0.05, w: 0.03, h: 0.22 },
      { x: 0.09, w: 0.05, h: 0.35 }, { x: 0.14, w: 0.03, h: 0.18 },
      { x: 0.18, w: 0.06, h: 0.30 }, { x: 0.25, w: 0.04, h: 0.42 },
      { x: 0.30, w: 0.03, h: 0.26 }, { x: 0.34, w: 0.05, h: 0.32 },
      { x: 0.40, w: 0.03, h: 0.20 }, { x: 0.44, w: 0.07, h: 0.38 },
      { x: 0.52, w: 0.04, h: 0.29 }, { x: 0.57, w: 0.03, h: 0.22 },
      { x: 0.61, w: 0.06, h: 0.36 }, { x: 0.67, w: 0.04, h: 0.44 },
      { x: 0.72, w: 0.03, h: 0.26 }, { x: 0.76, w: 0.05, h: 0.30 },
      { x: 0.82, w: 0.04, h: 0.24 }, { x: 0.87, w: 0.06, h: 0.34 },
      { x: 0.94, w: 0.04, h: 0.20 }, { x: 0.98, w: 0.03, h: 0.28 },
    ];
    const horizonY = h * 0.55;
    cityBuildings.forEach(b => {
      const bx = b.x * w; const bw = b.w * w; const bh = b.h * h; const by = horizonY - bh;
      ctx.fillStyle = '#1a1535'; ctx.fillRect(bx, by, bw, bh);
      for (let wy = by + 6; wy < horizonY - 4; wy += 9) {
        for (let wx2 = bx + 3; wx2 < bx + bw - 3; wx2 += 7) {
          if (Math.sin(wx2 * 0.8 + wy * 0.5) > 0.1) {
            ctx.globalAlpha = 0.7; ctx.fillStyle = Math.sin(wx2 + wy) > 0.3 ? '#fbbf24' : '#93c5fd'; ctx.fillRect(wx2, wy, 2, 4);
          }
        }
      }
      ctx.globalAlpha = 1;
      if (b.h > 0.35) {
        ctx.fillStyle = '#2d2050'; ctx.fillRect(bx + bw / 2 - 1, by - h * 0.04, 2, h * 0.04);
        if (Math.sin(t * 0.08) > 0) { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(bx + bw / 2, by - h * 0.04, 2.5, 0, Math.PI * 2); ctx.fill(); }
      }
    });
    ctx.fillStyle = '#0d0d0d'; ctx.fillRect(0, horizonY, w, h - horizonY);
    const trackY = h * 0.63;
    const pillarSpacing = 90; const pillarOffset = (t * 1.5) % pillarSpacing;
    for (let i = -1; i < w / pillarSpacing + 2; i++) {
      const px = i * pillarSpacing - pillarOffset;
      ctx.fillStyle = '#1e1e2e'; ctx.fillRect(px - 5, trackY + 8, 10, h - trackY); ctx.fillRect(px - 18, trackY + 6, 36, 8);
    }
    ctx.fillStyle = '#2a2a3a'; ctx.fillRect(0, trackY, w, 8);
    const TRAIN_SPEED = 1.8; trainX.current = (trainX.current + TRAIN_SPEED) % (w + 260);
    const tx = trainX.current - 130; const trainW = 180; const trainH = 24; const tBase = trackY - trainH;
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(tx, tBase, trainW, trainH);
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(tx, tBase + trainH * 0.72, trainW, trainH * 0.12);
    for (let wi = 0; wi < 6; wi++) { ctx.fillStyle = '#fde68a'; ctx.fillRect(tx + 12 + wi * 28, tBase + 4, 16, trainH * 0.5); }
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 44. BIKE RIDE POV ───────────────────────────────────────────────────────
export const BikeRidePOV = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      const lx = ((i * w * 0.25 - t * 3) % (w * 1.3) + w * 1.3) % (w * 1.3) - w * 0.1;
      ctx.fillStyle = '#475569'; ctx.fillRect(lx - 3, h * 0.3, 6, h * 0.45);
      const lg = ctx.createRadialGradient(lx, h * 0.3, 0, lx, h * 0.55, 120);
      lg.addColorStop(0, 'rgba(255,220,100,0.6)'); lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, h * 0.3, 120, 0, Math.PI * 2); ctx.fill();
    }
    const roadGrad = ctx.createLinearGradient(0, h * 0.5, 0, h);
    roadGrad.addColorStop(0, '#1e293b'); roadGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = roadGrad; ctx.fillRect(0, h * 0.5, w, h * 0.5);
    const laneOffset = (t * 8) % 120;
    for (let i = -1; i < w / 120 + 2; i++) {
      const lx = i * 120 + laneOffset; ctx.fillStyle = '#fbbf24'; ctx.fillRect(lx, h * 0.72, 60, 6);
    }
    ctx.fillStyle = '#334155'; ctx.fillRect(w / 2 - 80, h * 0.88, 160, 8);
    [[0.3, 0.58], [0.5, 0.54], [0.7, 0.58]].forEach(([bx, by], i) => {
      ctx.fillStyle = `rgba(100,116,139,${0.7 - i * 0.1})`;
      ctx.beginPath(); ctx.arc(bx * w, by * h - 20, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(bx * w - 5, by * h - 15, 10, 15);
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(bx * w, by * h + 5, 4, 0, Math.PI * 2); ctx.fill();
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 45. HIGHWAY SUNSET ──────────────────────────────────────────────────────
export const HighwaySunset = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.3, '#7c3aed'); sky.addColorStop(0.6, '#f97316'); sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.65);
    const sunG = ctx.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, 90);
    sunG.addColorStop(0, '#fff7ed'); sunG.addColorStop(0.3, '#fbbf24'); sunG.addColorStop(1, 'transparent');
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(w / 2, h * 0.62, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h); ctx.lineTo(w * 0.7, h * 0.6); ctx.lineTo(w * 0.3, h * 0.6); ctx.closePath(); ctx.fill();
    const dashOff = (t * 6) % 80;
    [0.45, 0.55].forEach(lx => {
      for (let i = -1; i < 10; i++) {
        const prog = i / 9; const x = w * 0.3 + (w * 0.4) * lx + prog * (w * (lx - 0.5) * 0.65);
        const y = h * 0.6 + (h * 0.4) * Math.pow(prog, 0.7) + dashOff * prog;
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(x - 2, y, 4, 30 * prog);
      }
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 46. AUTO RICKSHAW ────────────────────────────────────────────────────────
export const AutoRickshaw = () => {
  const autos = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, '#fde68a'); sky.addColorStop(1, '#fb923c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.5);
    ctx.fillStyle = '#78716c'; ctx.fillRect(0, h * 0.48, w, 22);
    if (autos.current.length < 8 && Math.random() < 0.04) {
      autos.current.push({ x: -80, speed: Math.random() * 2 + 1.5, lane: Math.random() > 0.4 ? 0 : 1 });
    }
    autos.current = autos.current.filter(a => a.x < w + 100);
    autos.current.forEach(a => {
      a.x += a.speed; const ay = h * 0.465 - (a.lane === 1 ? 18 : 0);
      ctx.fillStyle = a.lane === 0 ? '#fbbf24' : '#22c55e'; ctx.fillRect(a.x - 28, ay - 22, 58, 22);
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(a.x - 26, ay - 30, 52, 10);
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 47. PLANE TAKEOFF ───────────────────────────────────────────────────────
export const PlaneTakeoff = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // 1. NIGHT SKY & DISTANT HORIZON
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.4);
    sky.addColorStop(0, '#020617'); sky.addColorStop(0.6, '#0f172a'); sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // 2. RUNWAY (Perspective)
    const horizonY = h * 0.4;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(w * 0.48, horizonY); ctx.lineTo(w * 0.52, horizonY);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    // RUNWAY LIGHTS RUSH
    const rushSpeed = t * 15;
    for (let i = 0; i < 15; i++) {
        const prog = ((i * 120 + rushSpeed) % 1000) / 1000;
        const ly = horizonY + (h - horizonY) * prog;
        const lw = 20 + prog * 400;
        const lx = w / 2;
        
        // Center line
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(lx - 2 * prog, ly, 4 * prog, 40 * prog);
        
        // Edge lights (Blue/White)
        ctx.fillStyle = prog > 0.8 ? '#38bdf8' : '#fff';
        ctx.beginPath(); ctx.arc(lx - lw/2, ly, 2 + prog * 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(lx + lw/2, ly, 2 + prog * 5, 0, Math.PI * 2); ctx.fill();
    }

    // 3. THE PLANE (Cinematic Rear View)
    const altitude = Math.max(0, (t * 0.2) % 500 - 50); // Starts lift after a bit
    const py = h * 0.75 - altitude;
    const scale = 1 + altitude * 0.001; 
    
    ctx.save();
    ctx.translate(w/2, py);
    ctx.scale(scale, scale);

    // Engine Heat Distortion (Innovative Idea)
    const shimmer = Math.sin(t * 0.5) * 2;
    for(let i=0; i<3; i++) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.05 - i * 0.01})`;
      ctx.beginPath(); ctx.arc(-80 + shimmer, 20 + i*10, 20 + i*10, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(80 - shimmer, 20 + i*10, 20 + i*10, 0, Math.PI*2); ctx.fill();
    }

    // Wings
    ctx.fillStyle = '#1e293b'; 
    ctx.beginPath(); ctx.moveTo(-200, -10); ctx.lineTo(200, -10); ctx.lineTo(40, 20); ctx.lineTo(-40, 20); ctx.fill();
    
    // Fuselage
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(0, 0, 45, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.moveTo(-15, -20); ctx.lineTo(15, -20); ctx.lineTo(5, -60); ctx.lineTo(-5, -60); ctx.fill(); // Tail fin
    
    // Engine Glow
    ctx.shadowBlur = 20; ctx.shadowColor = '#38bdf8';
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath(); ctx.arc(-80, 15, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(80, 15, 12, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // LANDING GEAR (Retracting animation)
    const gearRetract = Math.min(1, altitude / 100);
    if(gearRetract < 1) {
      ctx.fillStyle = '#020617';
      ctx.fillRect(-5, 25, 10, 15 * (1 - gearRetract)); // Center gear
      ctx.fillRect(-85, 25, 10, 10 * (1 - gearRetract)); // Wing gears
      ctx.fillRect(75, 25, 10, 10 * (1 - gearRetract));
    }

    ctx.restore();
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 48. NEON TAXI ───────────────────────────────────────────────────────────
export const NeonTaxi = () => {
  const vehicles = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0a0f1a'; ctx.fillRect(0, h * 0.74, w, h * 0.26);
    if (vehicles.current.length < 10 && Math.random() < 0.06) {
      vehicles.current.push({ x: -100, y: h * (0.76 + Math.random() * 0.15), speed: Math.random() * 2 + 1.5 });
    }
    vehicles.current = vehicles.current.filter(v => v.x < w + 120);
    vehicles.current.forEach(v => {
      v.x += v.speed; ctx.fillStyle = '#f59e0b'; ctx.fillRect(v.x - 35, v.y - 22, 70, 22);
      const hl = ctx.createRadialGradient(v.x + 35, v.y - 10, 0, v.x + 35, v.y - 10, 50);
      hl.addColorStop(0, 'rgba(255,255,200,0.8)'); hl.addColorStop(1, 'transparent');
      ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(v.x + 35, v.y - 10, 50, 0, Math.PI * 2); ctx.fill();
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 49. TERRACE FRIENDS ─────────────────────────────────────────────────────
export const TerraceF = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#020617'); sky.addColorStop(0.4, '#1e1b4b'); sky.addColorStop(1, '#312e81');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.65);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    for (let lx = 0; lx < w; lx += 55) {
      const hung = h * 0.55 + Math.sin(lx * 0.05) * 30;
      ctx.beginPath(); ctx.arc(lx, hung, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24'; ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0;
    }
    [0.2, 0.4, 0.6, 0.8].forEach((px, i) => {
      ctx.fillStyle = '#818cf8'; ctx.beginPath(); ctx.arc(px * w, h * 0.7, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px * w - 10, h * 0.7, 20, 25);
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 50. ROAD TRIP FRIENDS ───────────────────────────────────────────────────
export const RoadTripFriends = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    // Sunset Scenery (Deep)
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.5, '#f97316'); sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    
    // Sun
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.6, 60, 0, Math.PI * 2); ctx.fill();

    // Road Surface
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.6); ctx.lineTo(w * 0.55, h * 0.6);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    // Moving Lane Dashes
    const dashSpeed = t * 15;
    for (let i = 0; i < 10; i++) {
        const prog = ((i * 100 + dashSpeed) % 1000) / 1000;
        const dw = 10 + prog * 60;
        const dy = h * 0.6 + (h * 0.4) * prog;
        const dx = w / 2;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(dx - dw / 2, dy, dw, 4);
    }

    // Car Interior Dashboard (Foreground)
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.82);
    ctx.bezierCurveTo(w * 0.3, h * 0.75, w * 0.7, h * 0.75, w, h * 0.82);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    // Steering Wheel
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(w * 0.25, h * 0.95, 120, Math.PI, 0); ctx.stroke();
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
