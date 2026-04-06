import React, { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeBackground() {
  const { currentMode, colors } = useTheme();

  const renderBackground = useMemo(() => {
    // Basic gradient for most themes
    if (!colors.gradientColors) return <div className="theme-bg-gradient" />;

    switch (currentMode) {
      case 'twinkling_stars':
      case 'constellation':
      case 'galaxy_spiral':
      case 'shooting_stars':
        return <SpaceBackground mode={currentMode} />;
      case 'ocean_waves':
      case 'underwater_bubbles':
      case 'rain_on_water':
        return <WaterBackground mode={currentMode} />;
      case 'forest_fireflies':
      case 'fireflies':
      case 'snowfall':
        return <NatureBackground mode={currentMode} />;
      case 'liquid_gradient':
      case 'colorful_smoke':
      case 'aurora_borealis':
        return <AbstractBackground mode={currentMode} />;
      case 'digital_matrix':
      case 'matrix_rain':
        return <MatrixBackground />;
      default:
        return <div className="theme-bg-gradient" style={{ 
          background: `linear-gradient(135deg, ${colors.gradientColors[0]} 0%, ${colors.gradientColors[1] || colors.gradientColors[0]} 50%, ${colors.gradientColors[2] || colors.gradientColors[0]} 100%)` 
        }} />;
    }
  }, [currentMode, colors]);

  return (
    <div className="global-theme-bg" style={{ backgroundColor: colors.background }}>
      {renderBackground}
      <div className="theme-overlay" />
    </div>
  );
}

function SpaceBackground({ mode }) {
  return (
    <div className={`space-bg ${mode}`}>
      <div className="stars" />
      <div className="stars2" />
      <div className="stars3" />
      {mode === 'shooting_stars' && <div className="shooting-stars" />}
      {mode === 'galaxy_spiral' && <div className="galaxy-vortex" />}
    </div>
  );
}

function WaterBackground({ mode }) {
  return (
    <div className={`water-bg ${mode}`}>
      <div className="wave-container">
        <div className="wave wave1" />
        <div className="wave wave2" />
        <div className="wave wave3" />
      </div>
      {mode === 'underwater_bubbles' && <div className="bubbles" />}
    </div>
  );
}

function NatureBackground({ mode }) {
  return (
    <div className={`nature-bg ${mode}`}>
      {(mode === 'fireflies' || mode === 'forest_fireflies') && <div className="fireflies-container" />}
      {mode === 'snowfall' && <div className="snow-container" />}
    </div>
  );
}

function AbstractBackground({ mode }) {
  return (
    <div className={`abstract-bg ${mode}`}>
      <div className="liquid-container" />
      {mode === 'aurora_borealis' && <div className="aurora-container" />}
    </div>
  );
}

function MatrixBackground() {
  return <div className="matrix-bg" />;
}
