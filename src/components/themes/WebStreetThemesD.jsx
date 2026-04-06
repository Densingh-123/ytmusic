import React, { useRef, useMemo } from 'react';
import { useCanvas } from './WebSpaceThemes';

// ─── 71. TRAIN BRIDGE ─────────────────────────────────────────────────────────
export const TrainBridge = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // 1. SKY & CLOUDS
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    sky.addColorStop(0, '#0a0a1a'); sky.addColorStop(0.6, '#1e1b4b'); sky.addColorStop(1, '#312e81');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // 2. THE WATER (Reflective)
    const riverY = h * 0.55;
    const river = ctx.createLinearGradient(0, riverY, 0, h);
    river.addColorStop(0, '#1e293b'); river.addColorStop(0.5, '#0f172a'); river.addColorStop(1, '#020617');
    ctx.fillStyle = river; ctx.fillRect(0, riverY, w, h - riverY);

    // Water Shimmer
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.05)'; ctx.lineWidth = 1;
    for(let i=0; i<10; i++) {
        const wy = riverY + i*25 + Math.sin(t*0.05 + i)*5;
        ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(w, wy); ctx.stroke();
    }

    // 3. THE SUSPENSION BRIDGE
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    const bridgeY = h * 0.48;
    // Suspension Cables
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.bezierCurveTo(w*0.3, h*0.4, w*0.7, h*0.4, w, 50);
    ctx.stroke();
    
    // Vertical hangers
    for(let lx=100; lx<w; lx+=80) {
        ctx.beginPath(); ctx.moveTo(lx, bridgeY); ctx.lineTo(lx, h*0.25);
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.3)'; ctx.stroke();
    }
    
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, bridgeY, w, 15);

    // 4. THE BULLET TRAIN (Innovation)
    const trainSpeed = (t * 2.5) % (w * 3);
    const tx = -500 + trainSpeed;
    const tw = 450;

    ctx.save();
    ctx.translate(tx, bridgeY - 30);
    
    // Train Body (Sleek aerodynamic)
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.roundRect(0, 0, tw, 25, [10, 30, 5, 5]); ctx.fill();
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(0, 15, tw, 4); // Blue stripe
    
    // Glowing Windows
    ctx.fillStyle = 'rgba(254, 243, 199, 0.8)';
    for(let j=0; j<8; j++) ctx.fillRect(40 + j*50, 4, 30, 8);
    
    // Nose reflection
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(tw-20, 10, 15, 8, 0, 0, Math.PI*2); ctx.fill();
    
    ctx.restore();

    // Reflection in Water
    ctx.globalAlpha = 0.2;
    ctx.save(); ctx.translate(tx, riverY + 30); ctx.scale(1, -1);
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(0, 0, tw, 25, [10, 30, 5, 5]); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 72. RAILWAY PLATFORM ─────────────────────────────────────────────────────
export const RailwayPlatform = () => {
  const particles = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background: Dark Tunnel
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    // Speeding Train (Motion Blur)
    const trainCycle = 400; // frames
    const trainTime = t % trainCycle;
    const isTrainPassing = trainTime < 100;
    
    if (isTrainPassing) {
      const tx = -w + (trainTime / 100) * (w * 3);
      ctx.save();
      // Motion Blur smear
      for(let i=0; i<10; i++) {
        ctx.globalAlpha = 0.1 - i*0.01;
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(tx - i*30, h*0.2, w, h*0.45);
      }
      // Flickering Interior lights seen through blur
      ctx.globalAlpha = 0.3 * (Math.random() > 0.5 ? 1 : 0.5);
      ctx.fillStyle = '#fef3c7';
      for(let j=0; j<10; j++) {
        ctx.fillRect(tx + j*150, h*0.25, 80, 100);
      }
      ctx.restore();

      // Wind particles (debris)
      if (particles.current.length < 30) {
        particles.current.push({ x: w, y: h*0.7 + Math.random()*h*0.2, v: -15 - Math.random()*10, s: 2 + Math.random()*4 });
      }
    }

    // Platform
    const platY = h * 0.65;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, platY, w, h - platY);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(0, platY + 10, w, 8); // Yellow safety line

    // Flickering Overhead Lights
    const flicker = Math.random() > 0.98 ? 0.2 : 1;
    for(let lx=100; lx<w; lx+=300) {
      ctx.fillStyle = `rgba(254, 243, 199, ${0.1 * flicker})`;
      ctx.beginPath(); ctx.moveTo(lx-40, 0); ctx.lineTo(lx+40, 0); ctx.lineTo(lx+150, platY); ctx.lineTo(lx-150, platY); ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * flicker})`;
      ctx.fillRect(lx-30, 0, 60, 10);
    }

    // Debris Particles Update
    particles.current.forEach(p => {
      p.x += p.v; 
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(p.x, p.y, p.s, p.s);
    });
    particles.current = particles.current.filter(p => p.x > -50);

    // Global Ripple Shimmer
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for(let y=0; y<h; y+=20) {
      const shift = Math.sin(t*0.05 + y*0.1) * 2;
      ctx.moveTo(0, y + shift); ctx.lineTo(w, y - shift);
    }
    ctx.stroke();
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 73. TRUCK NIGHT ──────────────────────────────────────────────────────────
export const TruckNight = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    // Distant highway lights (twinkling)
    for (let i = 0; i < 20; i++) {
        const lx = (Math.sin(i * 123) * 0.5 + 0.5) * w;
        const ly = h * 0.5 + Math.cos(i) * 20;
        ctx.fillStyle = `rgba(251,191,36, ${0.2 + Math.sin(t * 0.05 + i) * 0.2})`;
        ctx.beginPath(); ctx.arc(lx, ly, 2, 0, Math.PI * 2); ctx.fill();
    }

    // Road and fast-moving markers
    ctx.fillStyle = '#0a0f1a';
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.55); ctx.lineTo(w * 0.55, h * 0.55);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    const markerSpeed = t * 25;
    for (let i = 0; i < 8; i++) {
        const prog = ((i * 120 + markerSpeed) % 1000) / 1000;
        const mw = 10 + prog * 100;
        const my = h * 0.55 + (h * 0.45) * prog;
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(w / 2 - mw / 2, my, mw, 5);
    }

    // Innovative Idea: The Truck ahead
    const truckX = w * 0.5;
    const truckY = h * 0.7 + Math.sin(t * 0.03) * 10;
    const tw = 240;
    const th = 180;

    // Truck Body (Rear view)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(truckX - tw / 2, truckY - th, tw, th, 12);
    ctx.fill();

    // Brake Lights (Glow)
    const glow = 0.7 + Math.sin(t * 0.08) * 0.3;
    ctx.fillStyle = '#ef4444';
    ctx.shadowBlur = 40 * glow;
    ctx.shadowColor = '#ef4444';
    ctx.fillRect(truckX - tw / 2 + 20, truckY - 60, 40, 20);
    ctx.fillRect(truckX + tw / 2 - 60, truckY - 60, 40, 20);
    ctx.shadowBlur = 0;

    // License Plate
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(truckX - 25, truckY - 30, 50, 20);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText('MELODIFY', truckX, truckY - 15);
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 74. BOAT RIDE ──────────────────────────────────────────────────────────
export const BoatRide = () => {
  const boats = useRef([
    { x: 0.2, y: 0.6, speed: 0.0005, size: 1.2, phase: 0 },
    { x: 0.5, y: 0.75, speed: 0.0008, size: 0.8, phase: 2 },
    { x: 0.8, y: 0.65, speed: 0.0004, size: 1.0, phase: 4 }
  ]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Water
    const blue = ctx.createLinearGradient(0, 0, 0, h);
    blue.addColorStop(0, '#0ea5e9'); blue.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = blue; ctx.fillRect(0, 0, w, h);

    // Sun reflection
    const rx = w * 0.5;
    for (let i = 0; i < 15; i++) {
        const ry = h * 0.3 + i * 40;
        const rw = 100 + Math.sin(t * 0.05 + i) * 50;
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath(); ctx.ellipse(rx, ry, rw, 10, 0, 0, Math.PI * 2); ctx.fill();
    }

    const drawBoat = (bx, by, size, tPhase) => {
        const bob = Math.sin(t * 0.02 + tPhase) * 8;
        ctx.save();
        ctx.translate(bx, by + bob);
        ctx.scale(size, size);
        
        // Hull
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.moveTo(-60, -10);
        ctx.lineTo(60, -10);
        ctx.quadraticCurveTo(50, 20, 0, 25);
        ctx.quadraticCurveTo(-50, 20, -60, -10);
        ctx.fill();

        // Reflections in water
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 30, 70, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Oar/Details
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(Math.sin(t * 0.04 + tPhase) * 60, 40); ctx.stroke();
        
        ctx.restore();
    };

    boats.current.forEach(b => {
        b.x = (b.x + b.speed) % 1.2;
        const realX = (b.x - 0.1) * w;
        drawBoat(realX, b.y * h, b.size, b.phase);
    });
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 75. LO-FI WINDOW ─────────────────────────────────────────────────────────
export const LoFiWindow = () => {
  const drops = useRef([]);
  const steam = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background: Rainy City Night (Blurred)
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    for(let i=0; i<30; i++) {
      const bx = (Math.sin(i*77)*w*0.5 + w/2), by = (Math.cos(i*99)*h*0.4 + h/2);
      ctx.fillStyle = `rgba(${i%2?255:100},${i%3?100:255},255,0.05)`;
      ctx.beginPath(); ctx.arc(bx, by, 100, 0, Math.PI*2); ctx.fill();
    }

    // THE WINDOW FRAME
    const fx = w*0.1, fy = h*0.1, fw = w*0.8, fh = h*0.7;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.4)'; ctx.fillRect(fx, fy, fw, fh);
    
    // External Physics Rain on Glass
    if(drops.current.length < 60) {
      drops.current.push({ x: fx + Math.random()*fw, y: fy, v: 2 + Math.random()*4, l: 20 + Math.random()*30 });
    }
    drops.current.forEach(d => {
      d.y += d.v; 
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y + d.l); ctx.stroke();
      if(d.y > fy + fh) { d.y = fy; d.x = fx + Math.random()*fw; }
    });

    // INTERIOR SILL
    const sillY = fy + fh;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, sillY, w, h - sillY);
    
    // Steaming Mug (Innovation)
    const mx = w*0.3, my = sillY - 5;
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(mx-20, my-40, 40, 40, [0,0,10,10]); ctx.fill();
    
    if(steam.current.length < 15) steam.current.push({ x: mx, y: my-45, vy: -0.5, life: 1 });
    steam.current.forEach(s => {
      s.y += s.vy; s.life -= 0.01; s.x += Math.sin(t*0.05 + s.y*0.1)*0.5;
      if(s.life <= 0) { s.y = my-45; s.x = mx; s.life = 1; }
      ctx.fillStyle = `rgba(255,255,255,${s.life * 0.15})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, 10 * (1.5-s.life), 0, Math.PI*2); ctx.fill();
    });

    // Potted Planet (Swaying)
    const px = w*0.7, py = sillY - 5;
    ctx.fillStyle = '#3f6212';
    const sway = Math.sin(t*0.02)*5;
    for(let i=0; i<3; i++) {
      ctx.beginPath(); ctx.ellipse(px + (i-1)*15 + sway, py-40 + Math.abs(sway), 12, 30, sway*0.02, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = '#451a03'; ctx.fillRect(px-15, py-15, 30, 15); // Pot

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 76. NEON ALLEY ──────────────────────────────────────────────────────────
export const NeonAlley = () => {
  const steam = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background: Dark Narrow Alley
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    
    const groundY = h * 0.75;
    
    // High-Fidelity Wet Ground (Mirror)
    const groundG = ctx.createLinearGradient(0, groundY, 0, h);
    groundG.addColorStop(0, '#0f172a'); groundG.addColorStop(1, '#020617');
    ctx.fillStyle = groundG; ctx.fillRect(0, groundY, w, h - groundY);

    // NEON SIGNS (RAMEN / BAR)
    const signs = [
        { x: w*0.1, y: h*0.3, w: 80, h: 40, color: '#f43f5e', text: 'RAMEN' },
        { x: w*0.8, y: h*0.2, w: 90, h: 45, color: '#38bdf8', text: 'MELODIFY' },
        { x: w*0.12, y: h*0.55, w: 60, h: 30, color: '#fbbf24', text: 'BAR' }
    ];

    signs.forEach(s => {
        const flicker = Math.random() > 0.98 ? 0.3 : 1;
        ctx.shadowBlur = 15 * flicker; ctx.shadowColor = s.color;
        ctx.strokeStyle = s.color; ctx.lineWidth = 2;
        ctx.strokeRect(s.x, s.y, s.w, s.h);
        
        ctx.fillStyle = s.color;
        ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(s.text, s.x + s.w/2, s.y + s.h/2 + 5);
        
        // GROUND REFLECTIONS
        ctx.globalAlpha = 0.2 * flicker;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, groundY + (s.y-h/2)*0.2, s.w, 10);
        ctx.globalAlpha = 1;
    });
    ctx.shadowBlur = 0;

    // Atmospheric Steam from vent
    if (steam.current.length < 20) {
        steam.current.push({ x: w*0.7, y: groundY, vy: -0.4, life: 1 });
    }
    steam.current.forEach(s => {
        s.y += s.vy; s.life -= 0.01; s.x += Math.sin(t*0.05 + s.y*0.1)*0.5;
        if(s.life <= 0) { s.y = groundY; s.x = w*0.7; s.life = 1; }
        ctx.fillStyle = `rgba(200, 200, 220, ${s.life * 0.1})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, 20 * (1.5-s.life), 0, Math.PI*2); ctx.fill();
    });

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 77. FOG STREET ──────────────────────────────────────────────────────────
export const FogStreet = () => {
  const mist = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Deep Noir Background
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    const gx = w * 0.35, gy = h * 0.2; // Lamp position

    // Distant Silhouettes
    ctx.fillStyle = '#080a12';
    ctx.fillRect(w * 0.1, h * 0.4, w * 0.15, h * 0.6);
    ctx.fillRect(w * 0.7, h * 0.3, w * 0.2, h * 0.7);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.8); ctx.lineTo(w * 0.55, h * 0.75); ctx.lineTo(w * 0.6, h * 0.8); ctx.fill();

    // Ground Reflections
    const groundY = h * 0.75;
    const roadG = ctx.createLinearGradient(0, groundY, 0, h);
    roadG.addColorStop(0, '#0f172a'); roadG.addColorStop(1, '#020617');
    ctx.fillStyle = roadG; ctx.fillRect(0, groundY, w, h - groundY);

    // Volumetric Lamp Beam
    const flicker = 0.8 + Math.random() * 0.2;
    const beamG = ctx.createRadialGradient(gx, gy, 0, gx, gy + 300, 500);
    beamG.addColorStop(0, `rgba(251,191,36,${0.3 * flicker})`);
    beamG.addColorStop(0.4, `rgba(251,191,36,${0.1 * flicker})`);
    beamG.addColorStop(1, 'transparent');
    
    ctx.save();
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(gx - 20, gy);
    ctx.lineTo(gx + 20, gy);
    ctx.lineTo(gx + 200, h);
    ctx.lineTo(gx - 200, h);
    ctx.fill();
    ctx.restore();

    // Mist/Fog Particles
    if (mist.current.length < 120) {
      mist.current.push({
        x: Math.random() * w, 
        y: h * 0.4 + Math.random() * h * 0.6,
        vx: Math.random() * 0.5 + 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        r: 30 + Math.random() * 60,
        op: 0.05 + Math.random() * 0.15
      });
    }

    mist.current.forEach(m => {
      m.x = (m.x + m.vx) % (w + 100);
      m.y += m.vy + Math.sin(t * 0.01 + m.x) * 0.1;
      
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
      g.addColorStop(0, `rgba(148,163,184,${m.op})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    });

    // Street Lamp Post
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(gx - 4, gy, 8, h - gy);
    ctx.fillRect(gx - 30, gy, 60, 10);
    // Glowing bulb
    ctx.shadowBlur = 20; ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = `rgba(255,255,255,${flicker})`;
    ctx.beginPath(); ctx.arc(gx, gy + 5, 8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 78. FESTIVAL LIGHTS ──────────────────────────────────────────────────────
export const FestivalLights = () => {
  const ref = useCanvas((ctx,w,h,t)=>{
    ctx.clearRect(0,0,w,h); ctx.fillStyle='#0f172a'; ctx.fillRect(0,0,w,h);
    const festColors=['#f43f5e','#f97316','#fbbf24','#22c55e','#3b82f6'];
    for(let row=0;row<6;row++){
      const rowY=h*(0.12+row*0.1);
      for(let lx=15+row*8;lx<w;lx+=55){
        const ly=rowY+Math.sin(lx*0.06+row)*18;
        const c=festColors[(lx+row)%festColors.length];
        ctx.beginPath(); ctx.arc(lx,ly,6,0,Math.PI*2); ctx.fillStyle=c; ctx.fill();
      }
    }
  });
  return <canvas ref={ref} style={{position:'absolute',inset:0,width:'100%',height:'100%'}} />;
};

// ─── 79. FERRIS WHEEL ─────────────────────────────────────────────────────────
export const FerrisWheel = () => {
  const lights = useMemo(() => Array.from({ length: 40 }, () => ({
    x: Math.random(), y: Math.random() * 0.4 + 0.5,
    r: Math.random() * 4 + 2,
    c: ['#f87171', '#60a5fa', '#fbbf24', '#c084fc'][Math.floor(Math.random() * 4)],
    op: Math.random() * 0.5 + 0.2
  })), []);

  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Night Sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#020617'); sky.addColorStop(0.5, '#0f172a'); sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Distant lights (Bokeh)
    lights.forEach(l => {
      ctx.beginPath(); ctx.arc(l.x * w, l.y * h, l.r, 0, Math.PI * 2);
      ctx.fillStyle = l.c; ctx.globalAlpha = l.op * (0.6 + Math.sin(t * 0.02 + l.x * 10) * 0.4);
      ctx.shadowBlur = 10; ctx.shadowColor = l.c; ctx.fill();
    });
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;

    const cx = w * 0.5, cy = h * 0.45;
    const R = Math.min(w, h) * 0.35;
    const rot = t * 0.008;

    // Support structure
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 60, h * 0.95);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 60, h * 0.95);
    ctx.stroke();

    // Wheel Main Structure
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Spokes
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke();
    }

    // Double Rims
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R - 15, 0, Math.PI * 2); ctx.stroke();

    // Neon Lights on Rim
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const hue = (i * 15 + t * 0.5) % 360;
      ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
      ctx.beginPath(); ctx.arc(Math.cos(a) * R, Math.sin(a) * R, 4, 0, Math.PI * 2);
      ctx.shadowBlur = 15; ctx.shadowColor = `hsl(${hue}, 80%, 60%)`;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    // Pods (Must stay upright)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rot;
      const px = cx + Math.cos(a) * R;
      const py = cy + Math.sin(a) * R;
      
      ctx.save();
      ctx.translate(px, py);
      // Pod cabin
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(-12, 0, 24, 20, 4);
      ctx.fill();
      // Support pin
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      // Glow from within pod
      ctx.fillStyle = 'rgba(251,191,36,0.3)';
      ctx.fillRect(-8, 4, 16, 8);
      ctx.restore();
    }

    // Central hub
    const hubG = ctx.createRadialGradient(cx, cy, 0, cx, cy, 25);
    hubG.addColorStop(0, '#fff'); hubG.addColorStop(1, '#3b82f6');
    ctx.fillStyle = hubG;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.shadowBlur = 20; ctx.shadowColor = '#3b82f6'; ctx.fill();
    ctx.shadowBlur = 0;
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 80. SLOW TRAFFIC ─────────────────────────────────────────────────────────
export const SlowTraffic = () => {
  const trails = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    const roadY = h * 0.55;
    
    // Draw distant city bokeh
    for (let i = 0; i < 30; i++) {
        const bx = (Math.sin(i * 157) * 0.5 + 0.5) * w;
        const by = h * 0.35 + Math.cos(i * 200) * 40;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(59,130,246,0.2)' : 'rgba(245,158,11,0.2)';
        ctx.beginPath(); ctx.arc(bx, by, Math.random() * 15 + 5, 0, Math.PI * 2); ctx.fill();
    }

    // Wet Road Surface
    const roadG = ctx.createLinearGradient(0, roadY, 0, h);
    roadG.addColorStop(0, '#0f172a'); roadG.addColorStop(1, '#020617');
    ctx.fillStyle = roadG; ctx.fillRect(0, roadY, w, h - roadY);

    // Trailing logic
    if (Math.random() < 0.15) {
        const isRight = Math.random() > 0.4; // Most are going right (into the distance or side)
        trails.current.push({
            x: isRight ? -100 : w + 100,
            y: roadY + 30 + Math.random() * (h - roadY - 60),
            speed: (Math.random() * 1.5 + 0.8) * (isRight ? 1 : -1),
            len: 120 + Math.random() * 180,
            color: isRight ? '#3b82f6' : '#ef4444' // Blue headlights, Red tail lights
        });
    }

    trails.current = trails.current.filter(trail => trail.x > -400 && trail.x < w + 400);
    
    trails.current.forEach(tr => {
        tr.x += tr.speed;
        
        const grad = ctx.createLinearGradient(tr.x, tr.y, tr.x - tr.len * Math.sign(tr.speed), tr.y);
        grad.addColorStop(0, tr.color);
        grad.addColorStop(1, 'transparent');
        
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.lineTo(tr.x - tr.len * Math.sign(tr.speed), tr.y); ctx.stroke();

        // Wet Reflection
        ctx.globalAlpha = 0.25;
        const reflectGrad = ctx.createLinearGradient(tr.x, tr.y + 10, tr.x, tr.y + 40);
        reflectGrad.addColorStop(0, tr.color);
        reflectGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = reflectGrad;
        ctx.beginPath(); ctx.moveTo(tr.x, tr.y + 5); ctx.lineTo(tr.x - tr.len * 0.5 * Math.sign(tr.speed), tr.y + 45); ctx.stroke();
        ctx.globalAlpha = 1;

        // Bloom
        ctx.shadowBlur = 15; ctx.shadowColor = tr.color;
        ctx.beginPath(); ctx.arc(tr.x, tr.y, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.shadowBlur = 0;
    });

    // Dark foreground overlay
    const overlay = ctx.createLinearGradient(0, 0, 0, h);
    overlay.addColorStop(0.4, 'rgba(0,0,0,0.6)');
    overlay.addColorStop(0.55, 'rgba(0,0,0,0.1)');
    overlay.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = overlay; ctx.fillRect(0, 0, w, h);
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
