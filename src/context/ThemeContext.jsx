import React, { createContext, useContext, useState, useEffect } from 'react';

export const themes = {
  obsidian_void: { primary: '#6d28d9', background: '#020205', surface: 'rgba(10,10,15,0.8)', surfaceHighlight: 'rgba(255,255,255,0.05)', text: '#ffffff', textSecondary: '#94a3b8', accent: '#7c3aed', border: 'rgba(255,255,255,0.05)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#020205', '#050510', '#020205'], category: 'Basic' },
  midnight: { primary: '#64ffda', background: '#0a192f', surface: 'rgba(17,34,64,0.7)', surfaceHighlight: 'rgba(100,255,218,0.1)', text: '#ccd6f6', textSecondary: '#8892b0', accent: '#64ffda', border: 'rgba(100,255,218,0.2)', glassBorder: 'rgba(100,255,218,0.1)', isDark: true, gradientColors: ['#020c1b', '#0a192f', '#112240'], category: 'Basic' },
  amoled: { primary: '#ffffff', background: '#000000', surface: 'rgba(15,15,15,0.9)', surfaceHighlight: 'rgba(255,255,255,0.05)', text: '#ffffff', textSecondary: '#777777', accent: '#ffffff', border: '#222222', glassBorder: '#111111', isDark: true, gradientColors: ['#000000', '#000000', '#000000'], category: 'Basic' },
  
  // ─── SPACE COLLECTION ───────────────────────────────────────────────────────
  twinkling_stars: { primary: '#ffffff', background: '#050a1b', surface: 'rgba(10,20,40,0.4)', surfaceHighlight: 'rgba(255,255,255,0.1)', text: '#ffffff', textSecondary: '#a0acbf', accent: '#4fc3f7', border: 'rgba(255,255,255,0.1)', glassBorder: 'rgba(255,255,255,0.1)', isDark: true, gradientColors: ['#050a1b', '#000000', '#0a192f'], category: 'Space' },
  galaxy_spiral: { primary: '#ba68c8', background: '#0b001e', surface: 'rgba(30,0,60,0.4)', surfaceHighlight: 'rgba(124,77,255,0.15)', text: '#ede7f6', textSecondary: '#b39ddb', accent: '#f06292', border: 'rgba(124,77,255,0.3)', glassBorder: 'rgba(255,255,255,0.1)', isDark: true, gradientColors: ['#0b001e', '#1e003c', '#4a148c'], category: 'Space' },
  shooting_stars: { primary: '#4fc3f7', background: '#030712', surface: 'rgba(15,23,42,0.4)', surfaceHighlight: 'rgba(56,189,248,0.1)', text: '#f8fafc', textSecondary: '#94a3b8', accent: '#ffffff', border: 'rgba(56,189,248,0.2)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#030712', '#000000', '#1e293b'], category: 'Space' },
  nebula_clouds: { primary: '#f472b6', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', surfaceHighlight: 'rgba(244,114,182,0.1)', text: '#f1f5f9', textSecondary: '#94a3b8', accent: '#22d3ee', border: 'rgba(244,114,182,0.2)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#0f172a', '#1e1b4b', '#312e81'], category: 'Space' },
  floating_planets: { primary: '#fb923c', background: '#0c0a09', surface: 'rgba(41,37,36,0.4)', surfaceHighlight: 'rgba(251,146,60,0.1)', text: '#f5f5f4', textSecondary: '#a8a29e', accent: '#facc15', border: 'rgba(251,146,60,0.2)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#0c0a09', '#1c1917', '#44403c'], category: 'Space' },
  asteroid_field: { primary: '#a8a29e', background: '#1c1917', surface: 'rgba(41,37,36,0.4)', surfaceHighlight: 'rgba(168,162,158,0.1)', text: '#fafaf9', textSecondary: '#78716c', accent: '#d6d3d1', border: 'rgba(168,162,158,0.2)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#1c1917', '#0c0a09', '#292524'], category: 'Space' },
  black_hole: { primary: '#fbbf24', background: '#000000', surface: 'rgba(15,15,15,0.4)', surfaceHighlight: 'rgba(251,191,36,0.1)', text: '#ffffff', textSecondary: '#9ca3af', accent: '#3b82f6', border: 'rgba(251,191,36,0.3)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#000000', '#111827', '#000000'], category: 'Space' },
  constellation: { primary: '#e2e8f0', background: '#020617', surface: 'rgba(15,23,42,0.4)', surfaceHighlight: 'rgba(226,232,240,0.1)', text: '#f8fafc', textSecondary: '#64748b', accent: '#38bdf8', border: 'rgba(226,232,240,0.2)', glassBorder: 'rgba(255,255,255,0.05)', isDark: true, gradientColors: ['#020617', '#0f172a', '#1e293b'], category: 'Space' },

  // ─── NATURE COLLECTION ──────────────────────────────────────────────────────
  ocean_waves: { primary: '#0ea5e9', background: '#082f49', surface: 'rgba(12,74,110,0.4)', text: '#f0f9ff', accent: '#bae6fd', isDark: true, category: 'Nature' },
  underwater_bubbles: { primary: '#22d3ee', background: '#083344', surface: 'rgba(21,94,117,0.4)', text: '#ecfeff', accent: '#06b6d4', isDark: true, category: 'Nature' },
  sea_shore: { primary: '#14b8a6', background: '#f0fdfa', surface: 'rgba(255,255,255,0.3)', text: '#ffffff', accent: '#5eead4', isDark: true, category: 'Nature' },
  coral_reef: { primary: '#f43f5e', background: '#fff1f2', surface: 'rgba(255,255,255,0.3)', text: '#ffffff', accent: '#fb7185', isDark: true, category: 'Nature' },
  deep_sea_glow: { primary: '#6366f1', background: '#1e1b4b', surface: 'rgba(49,46,129,0.4)', text: '#eef2ff', accent: '#a5b4fc', isDark: true, category: 'Nature' },
  water_ripple: { primary: '#38bdf8', background: '#f0f9ff', surface: 'rgba(255,255,255,0.3)', text: '#ffffff', accent: '#7dd3fc', isDark: true, category: 'Nature' },
  rain_on_water: { primary: '#64748b', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#f1f5f9', accent: '#cbd5e1', isDark: true, category: 'Nature' },
  floating_boats: { primary: '#b45309', background: '#fef3c7', surface: 'rgba(255,255,255,0.3)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#fbbf24', isDark: true, category: 'Nature' },
  floating_leaves: { primary: '#d97706', background: '#fffbeb', surface: 'rgba(255,255,255,0.3)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#fbbf24', isDark: true, category: 'Nature' },
  cherry_blossom: { primary: '#fb7185', background: '#fff1f2', surface: 'rgba(255,255,255,0.3)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#fda4af', isDark: true, category: 'Nature' },
  moving_clouds: { primary: '#38bdf8', background: '#f0f9ff', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#bae6fd', isDark: true, category: 'Nature' },
  forest_fireflies: { primary: '#facc15', background: '#020617', surface: 'rgba(10,15,30,0.4)', text: '#fef3c7', accent: '#fbbf24', isDark: true, category: 'Nature' },

  // ─── TECH COLLECTION ────────────────────────────────────────────────────────
  snowfall: { primary: '#f8fafc', background: '#f1f5f9', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', accent: '#cbd5e1', isDark: true, category: 'Tech' },
  butterflies: { primary: '#ec4899', background: '#fff1f2', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#f472b6', isDark: true, category: 'Tech' },
  grass_sway: { primary: '#22c55e', background: '#f0fdf4', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#4ade80', isDark: true, category: 'Tech' },
  sunrise_gradient: { primary: '#f97316', background: '#fff7ed', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', accent: '#fbbf24', isDark: true, category: 'Tech' },
  glass_orbs: { primary: '#8b5cf6', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#f8fafc', accent: '#c084fc', isDark: true, category: 'Tech' },
  liquid_gradient: { primary: '#8b5cf6', background: '#020617', surface: 'rgba(15,23,42,0.4)', text: '#f8fafc', accent: '#d8b4fe', isDark: true, category: 'Tech' },
  neon_lines: { primary: '#39ff14', background: '#000000', surface: 'rgba(20,20,20,0.4)', text: '#39ff14', accent: '#20c20e', isDark: true, category: 'Tech' },
  particle_network: { primary: '#64748b', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#f1f5f9', accent: '#cbd5e1', isDark: true, category: 'Tech' },
  floating_cubes: { primary: '#0ea5e9', background: '#0c4a6e', surface: 'rgba(12,74,110,0.4)', text: '#f0f9ff', accent: '#7dd3fc', isDark: true, category: 'Tech' },
  colorful_smoke: { primary: '#ec4899', background: '#050505', surface: 'rgba(20,20,20,0.4)', text: '#fbcfe8', accent: '#f9a8d4', isDark: true, category: 'Tech' },
  energy_waves: { primary: '#6366f1', background: '#1e1b4b', surface: 'rgba(49,46,129,0.4)', text: '#eef2ff', accent: '#a5b4fc', isDark: true, category: 'Tech' },
  aurora_borealis: { primary: '#22c55e', background: '#020617', surface: 'rgba(10,15,30,0.4)', text: '#f0fdf4', accent: '#86efac', isDark: true, category: 'Tech' },
  digital_matrix: { primary: '#00ff41', background: '#000000', surface: 'rgba(0,17,0,0.4)', text: '#00ff41', accent: '#008f11', isDark: true, category: 'Tech' },
  circuit_glow: { primary: '#38bdf8', background: '#020617', surface: 'rgba(15,23,42,0.4)', text: '#f8fafc', accent: '#7dd3fc', isDark: true, category: 'Tech' },
  ai_network: { primary: '#8b5cf6', background: '#020617', surface: 'rgba(15,23,42,0.4)', text: '#f8fafc', accent: '#c084fc', isDark: true, category: 'Tech' },
  holographic_grid: { primary: '#0ea5e9', background: '#020617', surface: 'rgba(15,23,42,0.4)', text: '#f0f9ff', accent: '#7dd3fc', isDark: true, category: 'Tech' },
  data_stream: { primary: '#3b82f6', background: '#000000', surface: 'rgba(20,20,20,0.4)', text: '#eff6ff', accent: '#93c5fd', isDark: true, category: 'Tech' },
  radar_scan: { primary: '#22c55e', background: '#050505', surface: 'rgba(20,20,20,0.4)', text: '#f0fdf4', accent: '#86efac', isDark: true, category: 'Tech' },
  floating_balloons: { primary: '#f43f5e', background: '#fff1f2', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', accent: '#fda4af', isDark: true, category: 'Tech' },
  paper_planes: { primary: '#38bdf8', background: '#f0f9ff', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', accent: '#bae6fd', isDark: true, category: 'Tech' },

  // ─── STREET COLLECTION ──────────────────────────────────────────────────────
  bus_window_rain: { primary: '#64748b', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#f1f5f9', category: 'Street' },
  train_window: { primary: '#94a3b8', background: '#1e293b', surface: 'rgba(51,65,85,0.4)', text: '#f1f5f9', category: 'Street' },
  metro_ride: { primary: '#818cf8', background: '#0a0a0a', surface: 'rgba(30,30,30,0.4)', text: '#e0e7ff', category: 'Street' },
  bike_ride_pov: { primary: '#0ea5e9', background: '#082f49', surface: 'rgba(12,74,110,0.4)', text: '#f0f9ff', category: 'Street' },
  highway_sunset: { primary: '#f97316', background: '#0d0500', surface: 'rgba(40,15,0,0.4)', text: '#fff3e0', category: 'Street' },
  auto_rickshaw: { primary: '#fbbf24', background: '#0d0d0d', surface: 'rgba(30,30,30,0.4)', text: '#ffffff', category: 'Street' },
  plane_takeoff: { primary: '#38bdf8', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#f0f9ff', category: 'Street' },
  neon_taxi: { primary: '#facc15', background: '#050505', surface: 'rgba(20,20,20,0.4)', text: '#ffffff', category: 'Street' },
  terrace_friends: { primary: '#fb923c', background: '#0c0a09', surface: 'rgba(41,37,36,0.4)', text: '#f5f5f4', category: 'Street' },
  road_trip_friends: { primary: '#14b8a6', background: '#042f2e', surface: 'rgba(13,148,136,0.4)', text: '#f0fdfa', category: 'Street' },
  beach_bonfire: { primary: '#f97316', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', category: 'Street' },
  college_walk: { primary: '#f59e0b', background: '#fffbeb', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', isDark: true, category: 'Street' },
  rooftop_party: { primary: '#fbbf24', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', category: 'Street' },
  rain_walk: { primary: '#38bdf8', background: '#1e293b', surface: 'rgba(47,55,69,0.4)', text: '#ffffff', category: 'Street' },
  sunset_silhouette: { primary: '#f97316', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', category: 'Street' },
  street_food: { primary: '#ef4444', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  market_crowd: { primary: '#fbbf24', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', isDark: true, category: 'Street' },
  city_timelapse: { primary: '#3b82f6', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  rain_reflection: { primary: '#60a5fa', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  zebra_crossing: { primary: '#f1f5f9', background: '#374151', surface: 'rgba(71,85,105,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  street_musician: { primary: '#fbbf24', background: '#09090b', surface: 'rgba(30,30,30,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  empty_night_road: { primary: '#fef9c3', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  delivery_ride: { primary: '#f97316', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  street_dogs: { primary: '#854d0e', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  window_thinking: { primary: '#fef3c7', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  train_goodbye: { primary: '#ec4899', background: '#f0f9ff', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', isDark: true, category: 'Street' },
  lonely_walk: { primary: '#38bdf8', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  city_top_view: { primary: '#6366f1', background: '#1e1b4b', surface: 'rgba(49,46,129,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  bus_stop_rain: { primary: '#fbbf24', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  sunrise_city: { primary: '#fbbf24', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  train_bridge: { primary: '#38bdf8', background: '#f0f9ff', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', isDark: true, category: 'Street' },
  subway_rush: { primary: '#818cf8', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  truck_night: { primary: '#fbbf24', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  boat_ride: { primary: '#fb923c', background: '#f0fdfa', surface: 'rgba(255,255,255,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', isDark: true, category: 'Street' },
  lofi_window: { primary: '#fbbf24', background: '#1c1410', surface: 'rgba(44,30,16,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  neon_alley: { primary: '#f43f5e', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  fog_street: { primary: '#fbbf24', background: '#334155', surface: 'rgba(71,85,105,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  festival_lights: { primary: '#ec4899', background: '#0f172a', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  ferris_wheel: { primary: '#fbbf24', background: '#020617', surface: 'rgba(30,41,59,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
  slow_traffic: { primary: '#fbbf24', background: '#374151', surface: 'rgba(71,85,105,0.4)', text: '#ffffff', textSecondary: 'rgba(255,255,255,0.7)', category: 'Street' },
};

const ThemeContext = createContext();

const applyThemeToCssVars = (colors, forcedBlack) => {
  const root = document.documentElement;
  const isDark = colors.isDark ?? true;
  
  root.removeAttribute('data-force-black');
  if (isDark) {
    root.setAttribute('data-force-white', 'true');
  } else {
    root.removeAttribute('data-force-white');
  }
  
  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-bg', colors.background);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-text', colors.text);
  root.style.setProperty('--color-text-secondary', colors.textSecondary);
  root.style.setProperty('--color-accent', colors.accent || colors.primary);

  // Directly map the new generic variables back onto the youtube legacy css variables used globally
  root.style.setProperty('--yt-text', colors.text);
  root.style.setProperty('--yt-text-secondary', colors.textSecondary);
  root.style.setProperty('--yt-bg', colors.background);
  root.style.setProperty('--yt-surface', colors.surface);
  root.style.setProperty('--yt-glass-border', colors.glassBorder || colors.border);
  root.style.setProperty('--yt-glass-shadow', colors.glassBorder ? `0 4px 30px ${colors.glassBorder}` : 'none');
  root.style.setProperty('--yt-primary', colors.primary);
  
  // High contrast for chip active text
  const chipActiveText = colors.text === '#000000' ? '#ffffff' : '#000000';
  // Note: Standard chips usually use primary bg and white text.
  // But if the whole UI is forced black, maybe chip should follow suit.
  // Re-evaluating: If background is light, and text is black, maybe active chip should have black text too if the active bg is light?
  // Let's use a simpler logic: ensure visibility.
  root.style.setProperty('--yt-chip-active-text', colors.text === '#ffffff' ? '#000000' : '#ffffff');

  // Dynamic Glassmorphism Variables
  const glassBg = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.45)';
  const glassBorder = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  
  root.style.setProperty('--cinematic-glass-bg', glassBg);
  root.style.setProperty('--cinematic-glass-border', glassBorder);
  root.style.setProperty('--cinematic-blur', '18px');
};

const getContrastColor = (hex) => {
  if (!hex) return '#ffffff';
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) {
    const coords = hex.match(/\d+/g);
    if (coords && coords.length >= 3) {
      const r = parseInt(coords[0], 10), g = parseInt(coords[1], 10), b = parseInt(coords[2], 10);
      const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
      return yiq >= 128 ? '#111111' : '#ffffff';
    }
    return '#ffffff';
  }
  let cleanedHex = hex.replace('#', '');
  if (cleanedHex.length === 3) cleanedHex = cleanedHex.split('').map(c => c + c).join('');
  if (cleanedHex.length !== 6) return '#ffffff';
  const r = parseInt(cleanedHex.slice(0, 2), 16), g = parseInt(cleanedHex.slice(2, 4), 16), b = parseInt(cleanedHex.slice(4, 6), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return yiq >= 128 ? '#111111' : '#ffffff';
};

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(localStorage.getItem('yt_theme') || 'twinkling_stars');

  useEffect(() => {
    const saved = localStorage.getItem('yt_theme');
    if (saved && themes[saved]) setMode(saved);
  }, []);

  const forcedWhiteThemes = [
    'train_bridge', 'boat_ride', 'train_goodbye', 'college_walk', 'paper_planes',
    'floating_balloons', 'sunrise_gradient', 'grass_sway', 'butterflies', 'snowfall',
    'moving_clouds', 'cherry_blossom', 'floating_leaves', 'floating_boats',
    'water_ripple', 'sea_shore', 'coral_reef', 'market_crowd'
  ];

  const rawTheme = themes[mode] || themes['obsidian_void'];
  let contrastText = getContrastColor(rawTheme.background);
  let isDark = rawTheme.isDark ?? (contrastText === '#ffffff');

  if (forcedWhiteThemes.includes(mode)) {
    contrastText = '#ffffff';
    isDark = true;
  }

  const computedTheme = {
    ...rawTheme,
    text: contrastText,
    textSecondary: forcedWhiteThemes.includes(mode) ? 'rgba(255,255,255,0.7)' : (rawTheme.textSecondary || (contrastText === '#ffffff' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)')),
    isDark: isDark
  };

  useEffect(() => { applyThemeToCssVars(computedTheme); }, [computedTheme, mode]);

  const setThemeMode = (newMode) => {
    setMode(newMode);
    localStorage.setItem('yt_theme', newMode);
  };

  return (
    <ThemeContext.Provider value={{ colors: computedTheme, currentMode: mode, setThemeMode, allThemes: themes }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
