import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoChevronBack, IoCheckmarkCircle, IoColorPalette } from 'react-icons/io5';
import { useTheme } from '../context/ThemeContext';

const THEME_GROUPS = [
  { title: 'Space & Cosmos', keys: ['twinkling_stars', 'galaxy_spiral', 'shooting_stars', 'nebula_clouds', 'floating_planets', 'asteroid_field', 'black_hole', 'constellation'] },
  { title: 'Water & Ocean', keys: ['ocean_waves', 'underwater_bubbles', 'sea_shore', 'coral_reef', 'deep_sea_glow', 'water_ripple', 'rain_on_water', 'floating_boats'] },
  { title: 'Nature & Seasons', keys: ['floating_leaves', 'cherry_blossom', 'moving_clouds', 'forest_fireflies'] },
  { title: 'Tech & Digital', keys: ['digital_matrix', 'circuit_glow', 'ai_network', 'holographic_grid', 'data_stream', 'radar_scan', 'neon_lines', 'particle_network'] },
  { title: 'Abstract & Modern', keys: ['liquid_gradient', 'colorful_smoke', 'energy_waves', 'aurora_borealis', 'snowfall', 'butterflies', 'grass_sway', 'sunrise_gradient', 'glass_orbs', 'floating_cubes', 'floating_balloons', 'paper_planes'] },
  { title: 'Street & Travel', keys: ['bus_window_rain', 'train_window', 'metro_ride', 'bike_ride_pov', 'highway_sunset', 'auto_rickshaw', 'plane_takeoff', 'neon_taxi', 'terrace_friends', 'road_trip_friends'] },
  { title: 'Metropolitan Life', keys: ['beach_bonfire', 'college_walk', 'rooftop_party', 'rain_walk', 'sunset_silhouette', 'street_food', 'market_crowd', 'city_timelapse', 'rain_reflection', 'zebra_crossing'] },
  { title: 'Street Stories', keys: ['street_musician', 'empty_night_road', 'delivery_ride', 'street_dogs', 'window_thinking', 'train_goodbye', 'lonely_walk', 'city_top_view', 'bus_stop_rain', 'sunrise_city'] },
  { title: 'Transit & Beyond', keys: ['train_bridge', 'subway_rush', 'truck_night', 'boat_ride', 'lofi_window', 'neon_alley', 'fog_street', 'festival_lights', 'ferris_wheel', 'slow_traffic'] },
  { title: 'Classic', keys: ['black', 'midnight', 'amoled'] },
];

const DISPLAY_NAMES = {
  black: 'Pitch Black', midnight: 'Midnight', amoled: 'AMOLED',
  twinkling_stars: 'Twinkling Stars', galaxy_spiral: 'Galaxy Spiral', shooting_stars: 'Shooting Stars', nebula_clouds: 'Nebula Clouds', floating_planets: 'Floating Planets', asteroid_field: 'Asteroid Field', black_hole: 'Black Hole', constellation: 'Constellation',
  ocean_waves: 'Ocean Waves', underwater_bubbles: 'Underwater Bubbles', sea_shore: 'Sea Shore', coral_reef: 'Coral Reef', deep_sea_glow: 'Deep Sea Glow', water_ripple: 'Water Ripple', rain_on_water: 'Rainy Water', floating_boats: 'Floating Boats',
  floating_leaves: 'Falling Leaves', cherry_blossom: 'Cherry Blossom', moving_clouds: 'Moving Clouds', forest_fireflies: 'Forest Fireflies',
  digital_matrix: 'Digital Matrix', circuit_glow: 'Circuit Glow', ai_network: 'Neural Network', holographic_grid: 'Holographic Grid', data_stream: 'Data Stream', radar_scan: 'Radar Scan', neon_lines: 'Neon Lines', particle_network: 'Particle Network',
  liquid_gradient: 'Liquid Gradient', colorful_smoke: 'Colorful Smoke', energy_waves: 'Energy Waves', aurora_borealis: 'Aurora Borealis', snowfall: 'Snowfall', butterflies: 'Butterflies', grass_sway: 'Grassy Wind', sunrise_gradient: 'Sunrise Gradient', glass_orbs: 'Glass Orbs', floating_cubes: 'Floating Cubes', floating_balloons: 'Balloons', paper_planes: 'Paper Planes',
  bus_window_rain: 'Bus Window Rain', train_window: 'Train Window', metro_ride: 'Metro Ride', bike_ride_pov: 'Bike Ride POV', highway_sunset: 'Highway Sunset', auto_rickshaw: 'Auto Rickshaw', plane_takeoff: 'Plane Takeoff', neon_taxi: 'Neon Taxi', terrace_friends: 'Terrace Friends', road_trip_friends: 'Road Trip',
  beach_bonfire: 'Beach Bonfire', college_walk: 'College Walk', rooftop_party: 'Rooftop Party', rain_walk: 'Rain Walk', sunset_silhouette: 'Sunset Silhouette', street_food: 'Street Food', market_crowd: 'Market Crowd', city_timelapse: 'City Timelapse', rain_reflection: 'Rain Reflection', zebra_crossing: 'Zebra Crossing',
  street_musician: 'Street Musician', empty_night_road: 'Empty Night Road', delivery_ride: 'Delivery Ride', street_dogs: 'Street Dogs', window_thinking: 'Window Thinking', train_goodbye: 'Train Goodbye', lonely_walk: 'Lonely Walk', city_top_view: 'City Top View', bus_stop_rain: 'Bus Stop Rain', sunrise_city: 'Sunrise City',
  train_bridge: 'Train Bridge', subway_rush: 'Subway Rush', truck_night: 'Truck Night', boat_ride: 'Boat Ride', lofi_window: 'Lo-Fi Window', neon_alley: 'Neon Alley', fog_street: 'Foggy Street', festival_lights: 'Festival Lights', ferris_wheel: 'Ferris Wheel', slow_traffic: 'Slow Traffic',
};

export default function ThemesPage() {
  const nav = useNavigate();
  const { colors, currentMode, setThemeMode, allThemes } = useTheme();

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'transparent', color: 'var(--color-text)' }}>
      <div className="cinematic-glass" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 24px', position: 'sticky', top: 0, zIndex: 10, borderBottom: 'none' }}>
        <button className="yt-icon-btn" onClick={() => nav(-1)} style={{ color: 'var(--color-text)' }}><IoChevronBack size={26} /></button>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Cinematic Themes</h2>
        <span style={{ fontSize: 13, background: 'var(--color-primary)', color: '#fff', padding: '2px 8px', borderRadius: 12, fontWeight: 600, marginLeft: 'auto' }}>80+ THEMES</span>
      </div>

      <div className="cinematic-glass" style={{ margin: '24px', borderRadius: 20, padding: '24px', display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: (allThemes?.[currentMode] || allThemes?.black || {}).primary || 'var(--yt-red)', flexShrink: 0, boxShadow: '0 8px 20px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <IoColorPalette size={32} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--color-primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 }}>Currently Immersed In</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--color-text)' }}>{DISPLAY_NAMES[currentMode] || currentMode}</div>
        </div>
      </div>

      {THEME_GROUPS.map(group => (
        <div key={group.title} style={{ marginBottom: 40, padding: '0 24px' }}>
          <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--color-text)', marginBottom: 16, opacity: 0.9, display: 'flex', alignItems: 'center', gap: 10 }}>
            {group.title}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
            {group.keys.map(key => {
              const t = allThemes[key];
              if (!t) return null;
              const isSelected = key === currentMode;
              return (
                <button 
                  key={key} 
                  onClick={() => setThemeMode(key)}
                  className={`theme-card ${isSelected ? 'active' : ''} cinematic-glass`}
                  style={{
                    position: 'relative', 
                    borderRadius: 18, 
                    overflow: 'hidden', 
                    cursor: 'pointer', 
                    padding: 0,
                    height: 120, 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    border: isSelected ? `2px solid var(--color-primary)` : '1px solid var(--cinematic-glass-border)',
                    boxShadow: isSelected ? '0 10px 30px rgba(0,0,0,0.5)' : 'none'
                  }}>
                  {/* Preview Colors */}
                  <div style={{ position: 'absolute', inset: 0, opacity: 0.6, background: `linear-gradient(135deg, ${t.background}, ${t.primary})` }} />
                  
                  <div style={{
                    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', padding: '12px',
                    background: 'rgba(0,0,0,0.2)',
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', textAlign: 'center', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>{DISPLAY_NAMES[key] || key}</span>
                    {isSelected && (
                       <div style={{ marginTop: 8, color: 'var(--color-primary)', background: '#fff', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                         <IoCheckmarkCircle size={20} />
                       </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      
      <div style={{ height: 100 }} />
    </div>
  );
}
