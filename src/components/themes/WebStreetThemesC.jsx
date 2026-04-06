import React, { useRef } from 'react';
import { useCanvas } from './WebSpaceThemes';

// ─── 61. STREET MUSICIAN ──────────────────────────────────────────────────────
export const StreetMusician = () => {
  const notes = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Deep Night Background
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    
    // Distant City Bokeh
    for(let i=0; i<15; i++) {
      ctx.fillStyle = `rgba(${i%2?255:100}, 100, 255, 0.03)`;
      ctx.beginPath(); ctx.arc(Math.sin(i*45)*w*0.5 + w/2, Math.cos(i*77)*h*0.3 + h*0.3, 80, 0, Math.PI*2); ctx.fill();
    }

    // Spotlight
    const lx = w * 0.5, ly = h * 0.85;
    const spot = ctx.createRadialGradient(lx, ly, 0, lx, ly, 400);
    spot.addColorStop(0, 'rgba(254, 243, 199, 0.2)'); spot.addColorStop(1, 'transparent');
    ctx.fillStyle = spot; ctx.fillRect(0, 0, w, h);

    // THE MUSICIAN (Silhouette)
    ctx.fillStyle = '#0f172a';
    const mx = w * 0.5, my = h * 0.85;
    ctx.beginPath(); ctx.arc(mx, my - 85, 15, 0, Math.PI*2); ctx.fill(); // Head
    ctx.fillRect(mx - 15, my - 75, 30, 75); // Body

    // Guitar Silhouette & Animation
    const strum = Math.sin(t * 0.1) * 3;
    ctx.save();
    ctx.translate(mx + 10, my - 40); ctx.rotate(0.3 + strum * 0.02);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(0, 0, 35, 20, 0, 0, Math.PI*2); ctx.fill(); // Guitar body
    ctx.fillRect(20, -5, 60, 10); // Neck
    ctx.restore();

    // INNOVATIVE IDEA: Rising Music Aura
    if(notes.current.length < 12) {
      notes.current.push({ x: mx + 20, y: my - 40, vy: -1 - Math.random(), char: ['♩','♪','♫','♬'][Math.floor(Math.random()*4)], life: 1, rot: Math.random()*Math.PI });
    }
    notes.current.forEach(n => {
      n.y += n.vy; n.life -= 0.01; n.x += Math.sin(t*0.05 + n.y*0.1)*1;
      if(n.life <= 0) { n.y = my - 40; n.x = mx + 20; n.life = 1; }
      ctx.save();
      ctx.translate(n.x, n.y); ctx.rotate(n.rot);
      ctx.fillStyle = `rgba(251, 191, 36, ${n.life * 0.8})`;
      ctx.font = '20px serif'; ctx.fillText(n.char, 0, 0);
      ctx.restore();
    });

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 62. EMPTY NIGHT ROAD ─────────────────────────────────────────────────────
export const EmptyNightRoad = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    sky.addColorStop(0, '#020617'); sky.addColorStop(1, '#0f172a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h * 0.55);
    for (let i = 0; i < 90; i++) { const sx = (Math.sin(i * 89) * 0.5 + 0.5) * w, sy = (Math.cos(i * 137) * 0.5 + 0.5) * h * 0.52; ctx.beginPath(); ctx.arc(sx, sy, 0.8, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.sin(i + t * 0.01) * 0.25})`; ctx.fill(); }
    ctx.beginPath(); ctx.arc(w * 0.8, h * 0.12, 32, 0, Math.PI * 2); ctx.fillStyle = '#fef9c3'; ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.8 + 8, h * 0.12 - 5, 28, 0, Math.PI * 2); ctx.fillStyle = '#020617'; ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h); ctx.lineTo(w * 0.7, h * 0.55); ctx.lineTo(w * 0.3, h * 0.55); ctx.closePath(); ctx.fill();
    const dashOff = (t * 4) % 80;
    for (let i = -1; i < 12; i++) {
      const prog = Math.pow(i / 10, 1.2);
      const lx = w / 2; const ly = h * 0.55 + (h * 0.45) * prog + dashOff * prog;
      const lw = 30 * prog; const lh = 22 * prog;
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(lx - lw / 2, ly, lw, lh);
    }
    for (let fi = 0; fi < 5; fi++) {
      const fx = (fi * w * 0.25 - t * 0.8 + w * 2) % (w * 2) - w * 0.4;
      const fg = ctx.createRadialGradient(fx, h * 0.72, 0, fx, h * 0.72, 180);
      fg.addColorStop(0, 'rgba(148,163,184,0.18)'); fg.addColorStop(1, 'transparent');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx, h * 0.72, 180, 0, Math.PI * 2); ctx.fill();
    }
    for (let side = 0; side < 2; side++) {
      const baseX = side === 0 ? 0 : w * 0.85;
      for (let ti = 0; ti < 5; ti++) {
        const tx = baseX + (side === 0 ? ti * w * 0.06 : -ti * w * 0.06);
        const ty = h * 0.5 + ti * h * 0.04;
        const sz = 18 + ti * 6;
        ctx.fillStyle = 'rgba(0,10,5,0.95)';
        ctx.fillRect(tx - 3, ty, 6, h * 0.3);
        ctx.beginPath(); ctx.arc(tx, ty, sz, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 63. DELIVERY RIDE ────────────────────────────────────────────────────────
export const DeliveryRide = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background City (Long exposure / Motion blur)
    const blurSpeed = t * 10;
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    for(let i=0; i<10; i++) {
        const bx = (i*400 - blurSpeed) % (w*2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
        ctx.fillRect(bx, h*0.2, 300, h*0.5);
        // Windows blurred
        ctx.fillStyle = 'rgba(147, 197, 253, 0.05)';
        for(let j=0; j<5; j++) ctx.fillRect(bx + 20, h*0.25 + j*60, 260, 30);
    }

    // Road Ground-rush
    const roadY = h * 0.7;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, roadY, w, h-roadY);
    ctx.fillStyle = '#fbbf24'; 
    for(let i=0; i<10; i++) {
        const lx = (i*200 - blurSpeed*2) % (w*1.5);
        ctx.fillRect(lx, roadY + 20, 80, 5);
    }

    // THE DELIVERY SCOOTER
    const sx = w * 0.25, sy = roadY - 40;
    const bounce = Math.sin(t * 0.5) * 2;
    
    ctx.save();
    ctx.translate(sx, sy + bounce);
    
    // Scooter Body
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(-40, -10, 80, 20, 10); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(-30, 20, 18, 0, Math.PI*2); ctx.fill(); // Back wheel
    ctx.beginPath(); ctx.arc(30, 20, 18, 0, Math.PI*2); ctx.fill(); // Front wheel
    
    // THE GLOWING BOX
    ctx.shadowBlur = 20; ctx.shadowColor = '#fb923c';
    ctx.fillStyle = '#fb923c'; ctx.fillRect(-50, -60, 40, 50); 
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('HOT',-45,-25);
    ctx.shadowBlur = 0;

    // Driver (Silhouette)
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.arc(-5, -70, 12, 0, Math.PI*2); ctx.fill(); // Helmet
    ctx.fillRect(-15, -60, 25, 50); // Torso

    ctx.restore();

    // RAIN ON LENS EYE (Innovative)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    for(let i=0; i<5; i++) {
        const rx = (Math.sin(i*222)*w*0.5 + w/2);
        const ry = (Math.cos(i*333)*h*0.5 + h/2);
        ctx.beginPath(); ctx.arc(rx, ry, 2*i + 1, 0, Math.PI*2); ctx.stroke();
    }

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 64. STREET DOGS ──────────────────────────────────────────────────────────
export const StreetDogs = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    const bgPan = (t * 0.5) % w;
    for(let i = -1; i < 4; i++) {
      const bx = i * (w * 0.4) - bgPan * 0.2;
      ctx.fillStyle = '#1e293b'; 
      ctx.fillRect(bx, h * 0.3, w * 0.35, h * 0.7);
      ctx.fillStyle = 'rgba(251,191,36,0.15)';
      for(let r=0; r<5; r++) for(let c=0; c<3; c++) {
        if(Math.sin((i+r+c)*123) > 0.5) ctx.fillRect(bx + 20 + c*40, h * 0.4 + r*50, 20, 25);
      }
    }
    for(let i=-1; i<5; i++) {
        const mx = i * 300 - bgPan * 0.5;
        ctx.fillStyle = '#334155'; ctx.fillRect(mx, h * 0.55, 280, h * 0.45);
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
        for(let r=0; r<6; r++) {
           ctx.beginPath(); ctx.moveTo(mx, h * 0.55 + r*25); ctx.lineTo(mx+280, h * 0.55 + r*25); ctx.stroke();
           for(let c=0; c<5; c++) { ctx.beginPath(); ctx.moveTo(mx + c*56 + (r%2)*28, h * 0.55 + r*25); ctx.lineTo(mx + c*56 + (r%2)*28, h * 0.55 + r*25 + 25); ctx.stroke(); }
        }
        if (i % 2 === 0) {
            ctx.fillStyle = '#0f172a'; ctx.fillRect(mx + 140, h * 0.2, 8, h * 0.7);
            const spot = ctx.createRadialGradient(mx+144, h*0.25, 0, mx+144, h*0.7, 180);
            spot.addColorStop(0, 'rgba(251,191,36,0.8)'); spot.addColorStop(1, 'transparent');
            ctx.fillStyle = spot; ctx.beginPath(); ctx.arc(mx+144, h*0.25, 180, 0, Math.PI*2); ctx.fill();
        }
    }
    ctx.fillStyle = '#020617'; ctx.fillRect(0, h * 0.75, w, h * 0.25);
    const cycle = (t * 5) % 100;
    let isSniffing = cycle > 40 && cycle <= 55;
    let isLooking = cycle > 65 && cycle <= 80;
    let isWalking = !isSniffing && !isLooking;
    const dogX = w * 0.45;
    const dogY = h * 0.82;
    const bounce = isWalking ? Math.sin(t * 15) * 3 : 0;
    ctx.save();
    ctx.translate(dogX, dogY + bounce);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.ellipse(0, -20, 35, 18, 0, 0, Math.PI * 2); ctx.fill();
    let headX = 45; let headY = -35;
    if (isSniffing) { headX = 48; headY = -5; }
    else if (isLooking) { headX = 42; headY = -45; }
    ctx.beginPath(); ctx.moveTo(15, -25); ctx.lineTo(headX, headY); ctx.lineWidth = 14; 
    ctx.strokeStyle = '#1c1917'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(headX, headY, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headX + (isSniffing ? 10 : 12), headY + (isSniffing ? 8 : 2), 10, 6, isSniffing ? Math.PI/4 : 0, 0, Math.PI * 2); ctx.fill();
    const earAngle = isLooking ? -Math.PI/4 : (isSniffing ? 0 : -Math.PI/6);
    ctx.save(); ctx.translate(headX - 6, headY - 8); ctx.rotate(earAngle);
    ctx.beginPath(); ctx.ellipse(0, -6, 4, 10, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();
    const wag = isSniffing || isLooking ? Math.sin(t * 15) * 15 : Math.sin(t * 5) * 5;
    ctx.beginPath(); ctx.moveTo(-30, -25); ctx.quadraticCurveTo(-45, -35 + wag, -50, -15 + wag);
    ctx.lineWidth = 6; ctx.stroke();
    const walkPhase = t * 10;
    const drawLeg = (baseX, phaseOffset, isBack) => {
       const swing = isWalking ? Math.sin(walkPhase + phaseOffset) * 15 : (isBack? 5 : -5);
       const lift = isWalking && swing > 0 ? -10 : 0;
       ctx.strokeStyle = isBack ? '#0c0a09' : '#1c1917';
       ctx.lineWidth = 7;
       ctx.beginPath(); ctx.moveTo(baseX, -10); 
       ctx.lineTo(baseX + swing * 0.5, lift); 
       ctx.lineTo(baseX + swing, lift + 15); ctx.stroke();
    };
    drawLeg(-18, Math.PI, true);
    drawLeg(15, 0, true);
    drawLeg(-18, 0, false);
    drawLeg(15, Math.PI, false);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for(let i=0; i<30; i++) {
        const dustX = (Math.sin(i * 123) * w - bgPan * 1.5 + w * 2) % w;
        const dustY = h * 0.7 + Math.cos(i * 321) * h * 0.3;
        ctx.beginPath(); ctx.arc(dustX, dustY, 2.5, 0, Math.PI*2); ctx.fill();
    }
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 65. WINDOW THINKING ──────────────────────────────────────────────────────
export const WindowThinking = () => {
  const drops = useRef([]);
  const steam = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // 1. EXTERIOR: Cyberpunk Night City (Bokeh)
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++) {
      const bx = (Math.sin(i * 157) * 0.5 + 0.5) * w;
      const by = (Math.cos(i * 223) * 0.5 + 0.5) * h * 0.6;
      const br = 40 + Math.random() * 80;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, `rgba(${Math.random() > 0.5 ? '244,114,182' : '34,211,238'}, 0.2)`);
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }

    // 2. GLASS: Rain Droplets (Merging & Sliding)
    if (drops.current.length < 120) {
      drops.current.push({
        x: Math.random() * w, 
        y: Math.random() * h, 
        r: 1 + Math.random() * 2.5,
        v: 0.2 + Math.random() * 0.5
      });
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    drops.current.forEach(d => {
      d.y += d.v;
      if (d.y > h) { d.y = -10; d.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill();
    });

    // 3. INTERIOR: Window Sill & Cozy Room
    const sillY = h * 0.75;
    
    // Window Frame
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, sillY, w, h - sillY); // Sill
    ctx.fillRect(0, 0, 40, h); // Left frame
    ctx.fillRect(w - 40, 0, 40, h); // Right frame
    ctx.fillRect(0, 0, w, 40); // Top frame
    ctx.fillRect(w / 2 - 10, 0, 20, h); // Middle bar

    // Steaming Mug
    const mx = w * 0.35, my = sillY - 10;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(mx - 25, my - 45, 50, 45, [0, 0, 15, 15]);
    ctx.fill();
    // Handle
    ctx.beginPath();
    ctx.arc(mx + 25, my - 25, 12, -Math.PI/2, Math.PI/2);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 6; ctx.stroke();

    // Mug Steam
    if (steam.current.length < 15) {
      steam.current.push({ x: mx, y: my - 50, vy: -0.5 - Math.random() * 1, r: 8 + Math.random() * 12, life: 1 });
    }
    steam.current.forEach(s => {
      s.y += s.vy; s.life -= 0.01;
      s.x += Math.sin(t * 0.05 + s.y * 0.05) * 0.5;
      if (s.life <= 0) { s.y = my - 50; s.life = 1; s.x = mx; }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,200,220,${s.life * 0.2})`;
      ctx.fill();
    });

    // Desk Plant
    const px = w * 0.65, py = sillY - 10;
    ctx.fillStyle = '#1e3a1e'; // Pot
    ctx.beginPath();
    ctx.moveTo(px - 20, py); ctx.lineTo(px + 20, py);
    ctx.lineTo(px + 15, py - 35); ctx.lineTo(px - 15, py - 35); ctx.fill();
    
    // Swaying Leaves
    ctx.fillStyle = '#166534';
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(t * 0.03 + i) * 8;
      ctx.beginPath();
      ctx.ellipse(px + (i - 2) * 12 + sway, py - 50 + Math.abs(sway), 10, 20, sway * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft Interior Glow (Warm Lamp)
    const lampG = ctx.createRadialGradient(w, h, 0, w, h, w * 0.5);
    lampG.addColorStop(0, 'rgba(251,191,36,0.15)');
    lampG.addColorStop(1, 'transparent');
    ctx.fillStyle = lampG; ctx.fillRect(0, 0, w, h);

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 66. TRAIN GOODBYE ────────────────────────────────────────────────────────
export const TrainGoodbye = () => {
  const smoke = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // 1. CINEMATIC SUNSET SKY
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.4, '#312e81'); 
    sky.addColorStop(0.7, '#f97316'); sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Distant Sun Bloom
    const sunG = ctx.createRadialGradient(w * 0.8, h * 0.6, 0, w * 0.8, h * 0.6, 150);
    sunG.addColorStop(0, 'rgba(254, 243, 199, 0.4)'); sunG.addColorStop(1, 'transparent');
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.6, 150, 0, Math.PI * 2); ctx.fill();

    // 2. PLATFORM & TRACKS
    const groundY = h * 0.7;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, groundY, w, h - groundY);
    
    // Platform Edge
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, groundY, w * 0.4, h - groundY);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(w * 0.38, groundY, 10, h - groundY); // Security line

    // 3. THE MOVING TRAIN
    const trainSpeed = (t * 0.8) % (w * 2);
    const tx = -300 + trainSpeed;
    const ty = groundY - 80;
    const tw = 400;

    // Train Body (Dark blue/black silhouette with highlights)
    ctx.fillStyle = '#1e1b4b'; 
    ctx.beginPath(); ctx.roundRect(tx, ty, tw, 70, [10, 40, 5, 5]); ctx.fill();
    
    // Glowing Windows
    for(let i=0; i<4; i++) {
      const wx = tx + 40 + i * 80;
      ctx.shadowBlur = 15; ctx.shadowColor = '#fef3c7';
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(wx, ty + 15, 50, 30);
      
      // Passenger Silhouettes inside
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
      ctx.beginPath(); ctx.arc(wx + 25, ty + 35, 8, 0, Math.PI*2); ctx.fill();
    }
    ctx.shadowBlur = 0;

    // 4. THE GOODBYE FIGURE
    const wave = Math.sin(t * 0.1) * 15;
    ctx.fillStyle = '#020617';
    const fx = w * 0.25, fy = groundY;
    ctx.beginPath(); ctx.arc(fx, fy - 75, 12, 0, Math.PI*2); ctx.fill(); // Head
    ctx.fillRect(fx - 10, fy - 65, 20, 65); // Body
    
    // Waving Arm
    ctx.strokeStyle = '#020617'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(fx + 8, fy - 55); ctx.lineTo(fx + 25 + wave, fy - 80 + wave*0.5); ctx.stroke();

    // Smoke/Steam from engine (if first car)
    if (smoke.current.length < 20) {
      smoke.current.push({ x: tx + tw, y: ty + 10, vy: -0.5, life: 1 });
    }
    smoke.current.forEach(s => {
      s.x -= 0.5; s.y += s.vy; s.life -= 0.01;
      if (s.life <= 0) { s.x = tx + tw; s.y = ty + 10; s.life = 1; }
      ctx.fillStyle = `rgba(200, 200, 220, ${s.life * 0.15})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, 20 * (1-s.life + 1), 0, Math.PI*2); ctx.fill();
    });

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 67. LONELY WALK ──────────────────────────────────────────────────────────
export const LonelyWalk = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    // PERSPECTIVE ROAD
    const horizonY = h * 0.45;
    const roadG = ctx.createLinearGradient(0, horizonY, 0, h);
    roadG.addColorStop(0, '#0f172a'); roadG.addColorStop(1, '#020617');
    ctx.fillStyle = roadG;
    ctx.beginPath(); ctx.moveTo(w*0.4, horizonY); ctx.lineTo(w*0.6, horizonY);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    // Atmosphere: Heavy Fog (Dynamic)
    for(let i=0; i<10; i++) {
        const fogY = horizonY + i*20;
        const op = 0.5 - i*0.05;
        const fogG = ctx.createLinearGradient(0, fogY-20, 0, fogY+20);
        fogG.addColorStop(0, 'transparent'); fogG.addColorStop(0.5, `rgba(148, 163, 184, ${op})`); fogG.addColorStop(1, 'transparent');
        ctx.fillStyle = fogG; ctx.fillRect(0, fogY-20, w, 40);
    }

    // SILHOUETTE WALKING INTO DISTANCE
    const walkProg = (t * 0.01) % 1; // 0 to 1
    const reversedProg = 1 - walkProg; // Gets smaller as it walks away
    const fy = horizonY + (h - horizonY) * 0.3 * reversedProg;
    const scale = 0.2 + 0.8 * reversedProg;
    const bounce = Math.sin(t * 0.1) * 2 * reversedProg;

    ctx.save();
    ctx.translate(w/2, fy + bounce);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.1 + 0.9 * reversedProg; // Fades as it walks away

    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(0, -60, 10, 0, Math.PI*2); ctx.fill(); // Head
    ctx.fillRect(-8, -50, 16, 50); // Body
    
    ctx.restore();

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 68. CITY TOP VIEW ────────────────────────────────────────────────────────
export const CityTopView = () => {
  const traffic = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    const gridSize = 120;
    const padding = 20;
    const blockW = gridSize - padding;

    // Draw Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w + gridSize; x += gridSize) {
      for (let y = 0; y < h + gridSize; y += gridSize) {
        // City Block
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(x + padding / 2, y + padding / 2, blockW, blockW, 4);
        ctx.fill();
        
        // Building details (Windows from top)
        ctx.fillStyle = 'rgba(56,189,248,0.1)';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(x + padding + i * 25, y + padding + 10, 15, 60);
        }
      }
    }

    // Traffic/Data Particles
    if (traffic.current.length < 40 && Math.random() < 0.1) {
      const isHorizontal = Math.random() > 0.5;
      const pos = Math.floor(Math.random() * (isHorizontal ? h : w) / gridSize) * gridSize + gridSize / 2;
      traffic.current.push({
        x: isHorizontal ? -50 : pos,
        y: isHorizontal ? pos : -50,
        vx: isHorizontal ? Math.random() * 2 + 2 : 0,
        vy: isHorizontal ? 0 : Math.random() * 2 + 2,
        color: Math.random() > 0.5 ? '#38bdf8' : '#fbbf24',
        len: 15 + Math.random() * 20
      });
    }

    traffic.current = traffic.current.filter(p => p.x < w + 50 && p.y < h + 50);
    traffic.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 10, p.y - p.vy * 10);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    // Street light pulses at intersections
    for (let x = 0; x < w + gridSize; x += gridSize) {
        for (let y = 0; y < h + gridSize; y += gridSize) {
            const pulse = (Math.sin(t * 0.05 + (x + y) * 0.01) * 0.5 + 0.5);
            if (pulse > 0.8) {
                const rg = ctx.createRadialGradient(x, y, 0, x, y, 15);
                rg.addColorStop(0, 'rgba(56,189,248,0.4)');
                rg.addColorStop(1, 'transparent');
                ctx.fillStyle = rg;
                ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
            }
        }
    }
  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 69. BUS STOP RAIN ────────────────────────────────────────────────────────
export const BusStopRain = () => {
  const drops = useRef([]);
  const splashes = useRef([]);
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    
    // Background: Dark Stormy Street
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);

    // INNOVATIVE: Cinematic Lightning Flash
    if (Math.random() > 0.99) {
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0,0,w,h);
    }

    // THE BUS STOP BENCH & SHELTER
    const sx = w * 0.5, sy = h * 0.7;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx - 100, sy - 100, 200, 10); // Roof
    ctx.fillRect(sx - 90, sy - 90, 8, 90); // Left pillar
    ctx.fillRect(sx + 82, sy - 90, 8, 90); // Right pillar
    ctx.fillStyle = '#0f172a'; ctx.fillRect(sx - 60, sy - 40, 120, 10); // Bench

    // Wet Ground & localized splashes
    ctx.fillStyle = '#0a0f1a'; ctx.fillRect(0, sy, w, h-sy);
    
    // Physical Rain System
    if(drops.current.length < 150) {
      drops.current.push({ x: Math.random()*w, y: -20, v: 10 + Math.random()*10 });
    }
    drops.current.forEach(d => {
      d.y += d.v;
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y + 15); ctx.stroke();
      if(d.y > sy) {
        if(Math.random() > 0.9) splashes.current.push({ x: d.x, y: sy, r: 2, life: 1 });
        d.y = -20; d.x = Math.random()*w;
      }
    });

    // Puddle Splashes
    splashes.current.forEach(s => {
      s.life -= 0.05; s.r += 1;
      ctx.strokeStyle = `rgba(255,255,255,${s.life * 0.3})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.stroke();
    });
    splashes.current = splashes.current.filter(s => s.life > 0);

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};

// ─── 70. SUNRISE CITY ────────────────────────────────────────────────────────
export const SunriseCity = () => {
  const ref = useCanvas((ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);

    // 4-STAGE TIME ENGINE (Morning-Noon-Sunset-Night)
    const cycleTime = 1200; // frames per cycle
    const prog = (t % (cycleTime * 4)) / (cycleTime * 4);
    
    // Determine stages
    const stage = Math.floor(prog * 4); // 0=Morning, 1=Noon, 2=Sunset, 3=Night
    const stageProg = (prog * 4) % 1;

    let skyTop, skyBottom, sunColor, sunOpacity, bldColor;

    if(stage === 0) { // Morning (Pink to Gold)
      skyTop = '#1e3a5f'; skyBottom = '#fbbf24';
      sunColor = '#fffbeb'; sunOpacity = 0.4 + stageProg * 0.4;
      bldColor = '#0f172a';
    } else if(stage === 1) { // Noon (Bright Blue)
      skyTop = '#0ea5e9'; skyBottom = '#38bdf8';
      sunColor = '#fff'; sunOpacity = 0.9;
      bldColor = '#1e293b';
    } else if(stage === 2) { // Sunset (Deep Orange)
      skyTop = '#7c2d12'; skyBottom = '#ea580c';
      sunColor = '#fbbf24'; sunOpacity = 0.8;
      bldColor = '#0c0a09';
    } else { // Night (Black/Blue)
      skyTop = '#020617'; skyBottom = '#0f172a';
      sunColor = '#fef9c3'; sunOpacity = 0.2;
      bldColor = '#020617';
    }

    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, skyTop); sky.addColorStop(1, skyBottom);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Sun/Moon
    const sunG = ctx.createRadialGradient(w/2, h*0.3, 0, w/2, h*0.3, 150);
    sunG.addColorStop(0, sunColor); sunG.addColorStop(1, 'transparent');
    ctx.globalAlpha = sunOpacity;
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(w/2, h*0.3, 150, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;

    // Buildings Silhouettes
    ctx.fillStyle = bldColor;
    [[0,0.5,100],[0.1,0.4,80],[0.25,0.6,120],[0.4,0.3,150],[0.6,0.45,100],[0.8,0.55,120]].forEach(([bx,bh,bw]) => {
      ctx.fillRect(bx*w, bh*h, bw, h*(1-bh));
      // Window lights at night
      if(stage === 3) {
        ctx.fillStyle = Math.random() > 0.5 ? '#fef3c7' : 'transparent';
        ctx.fillRect(bx*w + 10, bh*h + 20, 10, 15);
      }
    });

  });
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
