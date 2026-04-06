import React, { useRef } from 'react';
import { useCanvas } from './WebSpaceThemes';

// ─── 51. BEACH BONFIRE ────────────────────────────────────────────────────────
export const BeachBonfire = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { const sx = (Math.sin(i * 89) * 0.5 + 0.5) * w, sy = (Math.cos(i * 137) * 0.5 + 0.5) * h * 0.45; ctx.beginPath(); ctx.arc(sx, sy, 0.7, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.sin(i + t * 0.01) * 0.3})`; ctx.fill(); }
    ctx.beginPath(); ctx.arc(w * 0.85, h * 0.12, 28, 0, Math.PI * 2); ctx.fillStyle = '#fef3c7'; ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(0, h * (0.5 + i * 0.06));
      for (let x = 0; x <= w; x += 6) ctx.lineTo(x, h * (0.5 + i * 0.06) + Math.sin(x * 0.015 - t * 0.03 + i) * 8);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = `rgba(8,47,73,${0.6 + i * 0.2})`; ctx.fill();
    }
    ctx.fillStyle = '#92400e'; ctx.fillRect(0, h * 0.62, w, h * 0.38);
    const bx = w / 2, by = h * 0.68;
    ctx.fillStyle = '#78350f'; ctx.fillRect(bx - 35, by, 70, 8);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(0.4); ctx.fillStyle = '#7c2d12'; ctx.fillRect(-35, 0, 70, 8); ctx.restore();
    for (let flame = 0; flame < 8; flame++) {
      const fOffset = Math.sin(t * 0.08 + flame * 0.9) * 14;
      const fHeight = h * (0.06 + Math.sin(t * 0.06 + flame) * 0.02);
      const fx = bx + fOffset + (flame - 4) * 10;
      const fg = ctx.createRadialGradient(fx, by - fHeight, 0, fx, by, fHeight);
      fg.addColorStop(0, 'rgba(255,255,200,0.9)');
      fg.addColorStop(0.3, 'rgba(249,115,22,' + (0.8 - flame * 0.05) + ')');
      fg.addColorStop(0.7, 'rgba(220,38,38,0.5)');
      fg.addColorStop(1, 'transparent');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, by - fHeight * 0.5, fHeight * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    const flameGlow = ctx.createRadialGradient(bx, by - 30, 0, bx, by, 200);
    flameGlow.addColorStop(0, 'rgba(249,115,22,0.35)'); flameGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = flameGlow; ctx.beginPath(); ctx.arc(bx, by, 200, 0, Math.PI * 2); ctx.fill();
    [-0.28, -0.18, 0.18, 0.28, -0.08, 0.08].forEach((off, i) => {
      const sx2 = bx + off * w * 0.55, sy2 = by + 18;
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.beginPath(); ctx.arc(sx2, sy2 - 22, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(sx2 - 8, sy2 - 12, 16, 28);
      ctx.beginPath(); ctx.moveTo(sx2, sy2); ctx.lineTo(off < 0 ? sx2 + 20 : sx2 - 20, sy2 - 10);
      ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 4; ctx.stroke();
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 52. COLLEGE WALK ─────────────────────────────────────────────────────────
export const CollegeWalk = () => {
  const walkers = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#fde68a'); bg.addColorStop(0.4, '#fed7aa'); bg.addColorStop(1, '#f0fdf4');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const tx = w * (i / 7), ty = h * 0.35;
      ctx.fillStyle = '#92400e'; ctx.fillRect(tx - 4, ty, 8, h * 0.28);
      ['#dc2626','#ea580c','#d97706','#ca8a04'].forEach((c, ci) => { const r = 38 + ci * 6; ctx.beginPath(); ctx.arc(tx + Math.cos(ci) * 12, ty - 20 + Math.sin(ci) * 10, r, 0, Math.PI * 2); ctx.fillStyle = c + 'bb'; ctx.fill(); });
      for (let li = 0; li < 4; li++) {
        const lx = tx + Math.sin(t * 0.02 + li * 2 + i) * 40;
        const ly = ty + ((t * 0.5 + li * 25 + i * 30) % 120);
        ctx.fillStyle = ['#f97316','#dc2626','#fbbf24'][li % 3]; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#f0fdf4'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
    while (walkers.current.length < 12) walkers.current.push({ x: Math.random() * w, y: h * (0.62 + Math.random() * 0.2), sp: (Math.random() * 1.5 + 0.8) * (Math.random() > 0.5 ? 1 : -1), color: ['#7c3aed','#0284c7','#be185d','#166534','#92400e'][Math.floor(Math.random() * 5)], phase: Math.random() * Math.PI * 2 });
    walkers.current = walkers.current.filter(w2 => w2.x > -60 && w2.x < w + 60);
    walkers.current.forEach(wk => {
      wk.x += wk.sp;
      const leg = Math.sin(t * 0.18 + wk.phase) * 12;
      ctx.fillStyle = wk.color;
      ctx.beginPath(); ctx.arc(wk.x, wk.y - 22, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(wk.x - 7, wk.y - 13, 14, 22);
      ctx.beginPath(); ctx.moveTo(wk.x, wk.y + 9); ctx.lineTo(wk.x - leg, wk.y + 32); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wk.x, wk.y + 9); ctx.lineTo(wk.x + leg, wk.y + 32); ctx.stroke();
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 53. ROOFTOP PARTY ────────────────────────────────────────────────────────
export const RooftopParty = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55); sky.addColorStop(0, '#020617'); sky.addColorStop(1, '#0f172a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.55);
    [[0.05,0.5,60],[0.12,0.42,80],[0.22,0.55,55],[0.32,0.38,100],[0.45,0.6,70],[0.58,0.45,90],[0.7,0.52,65],[0.8,0.4,85],[0.9,0.58,60]].forEach(([bx,bh,bw]) => {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(+bx*w, h*+bh, +bw, h*(0.55-+bh));
      for(let wi=+bx*w+8;wi<+bx*w+ +bw-8;wi+=15) for(let hy=h*+bh+10;hy<h*0.55;hy+=18) { if(Math.sin(wi*0.3+hy*0.2+t*0.008)>0.3) {ctx.fillStyle='rgba(251,191,36,0.4)';ctx.fillRect(wi,hy,7,9);} }
    });
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, h * 0.62, w, h * 0.38);
    const flicker = 0.85 + Math.sin(t * 0.07) * 0.12;
    for (let li = 0; li < 4; li++) {
      const y1 = h * (0.55 + li * 0.015);
      ctx.beginPath(); ctx.moveTo(0, y1);
      for (let lx = 0; lx <= w; lx += 6) ctx.lineTo(lx, y1 + Math.sin(lx * 0.06 + li) * 15);
      ctx.strokeStyle = 'rgba(71,85,105,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
      for (let lx = 0; lx < w; lx += 50) {
        ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 18 * flicker;
        ctx.beginPath(); ctx.arc(lx, y1 + Math.sin(lx * 0.06 + li) * 15, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251,191,36,${flicker})`; ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    [[0.18, 0.74], [0.35, 0.76], [0.55, 0.73], [0.72, 0.75], [0.88, 0.74]].forEach(([px, py], i) => {
      const sway = Math.sin(t * 0.04 + i * 1.2) * 4;
      const cx = px * w + sway;
      ctx.fillStyle = ['#818cf8','#f472b6','#22d3ee','#86efac','#fbbf24'][i];
      ctx.beginPath(); ctx.arc(cx, py * h - 30, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 8, py * h - 19, 16, 28);
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 54. RAIN WALK ──────────────────────────────────────────────────────────
export const RainWalk = () => {
  const rainDrops = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#334155'); bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(w * 0.1, h * 0.65, w * 0.8, h * 0.35);
    while (rainDrops.current.length < 150) rainDrops.current.push({ x: Math.random() * w, y: -20, vy: Math.random() * 12 + 8, vx: -2 });
    rainDrops.current = rainDrops.current.filter(d => d.y < h + 20);
    rainDrops.current.forEach(d => {
      d.y += d.vy; d.x += d.vx;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.vx * 2, d.y - d.vy * 3);
      ctx.strokeStyle = 'rgba(147,197,253,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    });
    const px = w * 0.5, py = h * 0.72;
    const bodyBounce = Math.abs(Math.sin(t * 0.12)) * 5;
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(px, py - 58 - bodyBounce, 45, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.fillRect(px - 14, py - 18 - bodyBounce, 28, 42);
    ctx.beginPath(); ctx.arc(px, py - 28 - bodyBounce, 16, 0, Math.PI * 2); ctx.fill();
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 55. SUNSET SILHOUETTE ────────────────────────────────────────────────────
export const SunsetSilhouette = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.3, '#7c3aed'); sky.addColorStop(0.55, '#f97316'); sky.addColorStop(0.7, '#fbbf24'); sky.addColorStop(1, '#fde68a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const sunG = ctx.createRadialGradient(w / 2, h * 0.7, 0, w / 2, h * 0.7, 140);
    sunG.addColorStop(0, 'rgba(255,255,200,1)'); sunG.addColorStop(0.3, 'rgba(251,191,36,0.8)'); sunG.addColorStop(1, 'transparent');
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(w / 2, h * 0.7, 140, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#030712'; ctx.fillRect(0, h * 0.7, w, h * 0.3);
    const wind = Math.sin(t * 0.015) * 3;
    [[0.56, 0.72], [0.64, 0.72]].forEach(([px, py], i) => {
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(px * w, py * h - 28 + wind * (i === 0 ? 1 : -1), 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px * w - 9, py * h - 16, 18, 30);
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 56. STREET FOOD ──────────────────────────────────────────────────────────
export const StreetFood = () => {
  const steam = useRef([]);
  const customers = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    // Subtle cinematic ripple distortion
    const ripple = Math.sin(t * 0.02) * 2;
    
    // Distant blurred city bokeh
    for(let i=0; i<12; i++) {
      const bx = (Math.sin(i*123)*w + t*5)%w, by = h*0.3 + Math.cos(i)*40;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, 80);
      bg.addColorStop(0, `rgba(${i%2?255:100},${i%3?100:255},255,0.1)`);
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 80, 0, Math.PI*2); ctx.fill();
    }

    // Wet Ground Reflections
    const groundY = h * 0.6;
    const roadG = ctx.createLinearGradient(0, groundY, 0, h);
    roadG.addColorStop(0, '#0f172a'); roadG.addColorStop(1, '#020617');
    ctx.fillStyle = roadG; ctx.fillRect(0, groundY, w, h - groundY);

    // THE FOOD VAN (Innovation)
    const vx = w * 0.5 + ripple, vy = h * 0.35;
    const vWidth = 320, vHeight = 180;
    
    // Van Body
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(vx - vWidth/2, vy, vWidth, vHeight, 20); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.fillRect(vx - vWidth/2 + 20, vy + 40, vWidth - 40, 80); // Serving window
    
    // Neon Signage
    const flicker = 0.8 + Math.random() * 0.2;
    ctx.shadowBlur = 15 * flicker; ctx.shadowColor = '#ef4444';
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
    ctx.strokeRect(vx - 60, vy - 40, 120, 30);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NEON BITES', vx, vy - 20);
    ctx.shadowBlur = 0;

    // Steam from Van Window
    if (steam.current.length < 40) {
      steam.current.push({ x: vx, y: vy + 80, vx: (Math.random()-0.5)*0.5, vy: -Math.random()*1, life: 1, s: 10 + Math.random()*20 });
    }
    steam.current.forEach(s => {
      s.x += s.vx; s.y += s.vy; s.life -= 0.01;
      if (s.life <= 0) { s.x = vx + (Math.random()-0.5)*100; s.y = vy + 80; s.life = 1; }
      const sg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.s);
      sg.addColorStop(0, `rgba(200,200,220,${s.life * 0.2})`);
      sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, Math.PI*2); ctx.fill();
    });

    // Customers (Silhouettes)
    if (customers.current.length === 0) {
      customers.current = Array.from({length: 4}, (_, i) => ({ x: vx - 100 + i*60, h: 60 + Math.random()*20 }));
    }
    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
    customers.current.forEach(c => {
      ctx.beginPath(); ctx.ellipse(c.x, groundY - c.h, 15, 15, 0, 0, Math.PI*2); ctx.fill(); // Head
      ctx.fillRect(c.x - 12, groundY - c.h + 5, 24, c.h - 5); // Body
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 57. MARKET CROWD ─────────────────────────────────────────────────────────
export const MarketCrowd = () => {
  const people = useRef([]);
  const lanterns = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    if (lanterns.current.length === 0) {
      lanterns.current = Array.from({ length: 14 }, (_, i) => ({ 
        x: (i / 13) * w, 
        swing: Math.random() * Math.PI * 2, 
        len: 40 + Math.random() * 40,
        color: i % 2 ? '#ef4444' : '#f97316'
      }));
    }

    // 1. SKY GLOW
    const skyG = ctx.createRadialGradient(w/2, h*0.3, 0, w/2, h*0.3, w*0.6);
    skyG.addColorStop(0, 'rgba(251, 146, 60, 0.08)'); skyG.addColorStop(1, 'transparent');
    ctx.fillStyle = skyG; ctx.fillRect(0, 0, w, h);

    // 2. SWAYING LANTERNS (Foreground/Midground)
    lanterns.current.forEach(l => {
      const sway = Math.sin(t * 0.02 + l.swing) * 20;
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(l.x, 0); ctx.lineTo(l.x + sway, l.len); ctx.stroke();
      
      ctx.shadowBlur = 25; ctx.shadowColor = l.color;
      ctx.fillStyle = l.color;
      ctx.beginPath(); ctx.roundRect(l.x + sway - 15, l.len, 30, 45, 8); ctx.fill();
      ctx.shadowBlur = 0;
      
      // Lantern Glow
      const lg = ctx.createRadialGradient(l.x + sway, l.len + 22, 0, l.x + sway, l.len + 22, 60);
      lg.addColorStop(0, l.color + '44'); lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(l.x + sway, l.len + 22, 60, 0, Math.PI*2); ctx.fill();
    });

    // 3. CINEMATIC CROWD (Parallax)
    if (people.current.length === 0) {
      people.current = Array.from({ length: 40 }, () => ({
        x: Math.random() * w, 
        y: h * 0.65 + Math.random() * h * 0.35, 
        speed: 0.3 + Math.random() * 0.7,
        height: 50 + Math.random() * 40,
        depth: Math.random()
      }));
    }

    people.current.sort((a, b) => a.y - b.y).forEach(p => {
      p.x = (p.x + p.speed) % w;
      const scale = 0.5 + p.depth * 0.5;
      const alpha = 0.3 + p.depth * 0.7;
      
      ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
      ctx.beginPath(); ctx.ellipse(p.x, p.y - p.height * scale, 12 * scale, 12 * scale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(p.x - 10 * scale, p.y - p.height * scale + 5, 20 * scale, p.height * scale - 5);
    });

    // Suble Fog / Water Ripple Shimmer
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.sin(t * 0.01) * 0.02 + 0.02})`;
    ctx.fillRect(0, 0, w, h);
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 58. CITY TIMELAPSE ───────────────────────────────────────────────────────
export const CityTimelapse = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Cycle through 4 stages: Village (0), Town (1), City (2), Future (3)
    const stageTime = 1200; // frames per stage
    const totalCycle = stageTime * 4;
    const currentTime = t % totalCycle;
    const stage = Math.floor(currentTime / stageTime);
    const progress = (currentTime % stageTime) / stageTime;
    const nextStage = (stage + 1) % 4;

    // Atmospheric Sky Transition
    const skyColors = [
      ['#38bdf8', '#bae6fd'], // Village - Bright blue
      ['#fdba74', '#fed7aa'], // Town - Sunset orange
      ['#0f172a', '#1e293b'], // City - Night dark
      ['#1e1b4b', '#4338ca']  // Future - Cosmic purple
    ];

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    const mix = (c1, c2, p) => {
       const r1 = parseInt(c1.slice(1,3), 16), r2 = parseInt(c2.slice(1,3), 16);
       const g1 = parseInt(c1.slice(3,5), 16), g2 = parseInt(c2.slice(3,5), 16);
       const b1 = parseInt(c1.slice(5,7), 16), b2 = parseInt(c2.slice(5,7), 16);
       return `rgb(${r1+(r2-r1)*p},${g1+(g2-g1)*p},${b1+(b2-b1)*p})`;
    };

    const topC = mix(skyColors[stage][0], skyColors[nextStage][0], progress);
    const botC = mix(skyColors[stage][1], skyColors[nextStage][1], progress);
    ctx.fillStyle = topC; ctx.fillRect(0, 0, w, h);
    const sg = ctx.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, topC); sg.addColorStop(1, botC);
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);

    const groundY = h * 0.7;
    ctx.fillStyle = stage < 2 ? '#166534' : '#0f172a'; // Grass to Concrete
    ctx.fillRect(0, groundY, w, h - groundY);

    // Evolution Rendering
    const drawStage = (st, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha;
      if (st === 0) { // VILLAGE
        ctx.fillStyle = '#92400e';
        for(let i=0; i<8; i++){
          const hX = w*0.1 + i*w*0.12;
          ctx.fillRect(hX, groundY-30, 40, 30); // Hut body
          ctx.fillStyle='#78350f'; ctx.beginPath(); ctx.moveTo(hX-5, groundY-30); ctx.lineTo(hX+20, groundY-50); ctx.lineTo(hX+45, groundY-30); ctx.fill();
        }
      } else if (st === 1) { // TOWN
        ctx.fillStyle = '#991b1b';
        for(let i=0; i<6; i++){
          const bx = w*0.05 + i*w*0.16;
          ctx.fillRect(bx, groundY-80, 80, 80); // Brick house
          ctx.fillStyle='#450a0a'; ctx.fillRect(bx+20, groundY-40, 20, 40); // Door
        }
      } else if (st === 2) { // CITY
        ctx.fillStyle = '#1e293b';
        for(let i=0; i<12; i++){
           const sw = 40 + Math.sin(i)*20;
           const sh = 150 + Math.cos(i*1.5)*80;
           const sx = i*w*0.09;
           ctx.fillRect(sx, groundY-sh, sw, sh);
           // Window lights
           ctx.fillStyle = Math.random() > 0.5 ? '#fbbf24' : '#1e293b';
           ctx.fillRect(sx+10, groundY-sh+20, 10, 10);
        }
      } else if (st === 3) { // FUTURE
        ctx.fillStyle = '#0f172a';
        for(let i=0; i<10; i++){
           const sw = 30 + Math.random()*20;
           const sh = 250 + Math.sin(i)*100;
           const sx = i*w*0.11;
           ctx.shadowBlur = 20; ctx.shadowColor = '#06b6d4';
           ctx.fillRect(sx, groundY-sh, sw, sh);
           ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.strokeRect(sx, groundY-sh, sw, sh);
           ctx.shadowBlur = 0;
           // Animated light trails
           const trailY = groundY - (t*2 + i*50)%sh;
           ctx.fillStyle = '#f472b6'; ctx.fillRect(sx, trailY, sw, 4);
        }
      }
      ctx.restore();
    };

    drawStage(stage, 1 - progress);
    drawStage(nextStage, progress);

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 59. RAIN REFLECTION ──────────────────────────────────────────────────────
export const RainReflection = () => {
  const drops = useRef([]);
  const rips = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h * 0.45);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, h * 0.45, w, h * 0.55);
    while (drops.current.length < 200) drops.current.push({ x: Math.random() * w, y: -20, vy: Math.random() * 14 + 8, vx: -1.5 });
    drops.current.forEach(d => {
      d.y += d.vy; d.x += d.vx;
      if (d.y >= h * 0.45 && Math.random() < 0.1) rips.current.push({ x: d.x, y: h * 0.455, r: 0, op: 0.8 });
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.vx * 2, d.y - 20);
      ctx.strokeStyle = 'rgba(147,197,253,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    });
    drops.current = drops.current.filter(d => d.y < h * 0.45);
    rips.current = rips.current.filter(r => r.op > 0.02);
    rips.current.forEach(r => { r.r += 1.8; r.op -= 0.022; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(148,163,184,${r.op})`; ctx.lineWidth = 1; ctx.stroke(); });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 60. ZEBRA CROSSING ───────────────────────────────────────────────────────
export const ZebraCrossing = () => {
  const walkers = useRef([]);
  const cars = useRef([]);

  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background: Dark City Alley
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    // Road Section (Wet Bitumen)
    const roadY = h * 0.4;
    const roadG = ctx.createLinearGradient(0, roadY, 0, h);
    roadG.addColorStop(0, '#1e293b'); roadG.addColorStop(1, '#020617');
    ctx.fillStyle = roadG; ctx.fillRect(0, roadY, w, h - roadY);

    // Crossing Markings (High-fidelity)
    ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
    const stripeW = 80;
    for (let i = 0; i < w; i += 160) {
      ctx.fillRect(i, roadY, stripeW, h - roadY);
    }

    // MULTI-DIRECTIONAL WALKERS (Shadows & Lighting)
    if (walkers.current.length < 18) {
      const isRight = Math.random() > 0.5;
      walkers.current.push({
        x: isRight ? -50 : w + 50,
        y: roadY + Math.random() * (h - roadY - 40),
        v: 0.6 + Math.random() * 1.2,
        isRight,
        height: 65 + Math.random() * 15,
        color: `hsl(${Math.random() * 360}, 40%, 15%)`,
        phase: Math.random() * Math.PI
      });
    }

    walkers.current.forEach(wk => {
      wk.x += wk.v * (wk.isRight ? 1 : -1);
      const bob = Math.sin(t * 0.15 + wk.phase) * 3;
      
      ctx.fillStyle = wk.color;
      ctx.beginPath(); ctx.ellipse(wk.x, wk.y + bob - wk.height, 12, 12, 0, 0, Math.PI * 2); ctx.fill(); // Head
      ctx.fillRect(wk.x - 10, wk.y + bob - wk.height + 6, 20, wk.height - 6); // Body
      
      // Reflection on wet road
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(wk.x - 10, wk.y + 5, 20, 20);
    });

    // CARS WITH VOLUMETRIC HEADLIGHTS
    if (Math.random() < 0.02 && cars.current.length < 5) {
      const isRight = Math.random() > 0.5;
      cars.current.push({
        x: isRight ? -250 : w + 250,
        y: isRight ? roadY + 80 : roadY + 280,
        v: (Math.random() * 3 + 4) * (isRight ? 1 : -1),
        isRight,
        color: ['#1e293b', '#334155', '#475569'][Math.floor(Math.random() * 3)]
      });
    }

    cars.current.forEach(c => {
      c.x += c.v;
      
      // HEADLIGHT CONES
      const beamX = c.isRight ? c.x + 100 : c.x - 100;
      const headG = ctx.createRadialGradient(beamX, c.y + 10, 0, beamX, c.y + 10, 250);
      headG.addColorStop(0, 'rgba(255, 255, 240, 0.4)'); headG.addColorStop(1, 'transparent');
      ctx.fillStyle = headG;
      ctx.beginPath();
      ctx.moveTo(beamX, c.y + 10);
      const angle = c.isRight ? 0 : Math.PI;
      ctx.arc(beamX, c.y + 10, 250, angle - 0.2, angle + 0.2);
      ctx.fill();

      // Car Body
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.roundRect(c.x - 100, c.y - 20, 200, 50, 10); ctx.fill();
      ctx.fillStyle = '#020617'; ctx.fillRect(c.x - 80, c.y - 10, 160, 25); // Windows
    });

    cars.current = cars.current.filter(c => c.x > -400 && c.x < w + 400);
    walkers.current = walkers.current.filter(wk => wk.x > -100 && wk.x < w + 100);

    // Subtle Water Ripple / Shimmer effect over everything
    const ripple = Math.sin(t * 0.05) * 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'; ctx.lineWidth = 2;
    for (let j = 0; j < h; j += 40) {
      ctx.beginPath(); ctx.moveTo(0, j + ripple); ctx.lineTo(w, j - ripple); ctx.stroke();
    }
  });

  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
