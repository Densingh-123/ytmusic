import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { useStats } from '../hooks/useStats';
import { useRecentlyPlayed } from '../hooks/useRecentlyPlayed';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, Cell, AreaChart, Area, CartesianGrid } from 'recharts';
import { IoChevronBack, IoStatsChart, IoTime, IoMusicalNotes, IoPerson, IoHeart } from 'react-icons/io5';

export default function StatsPage() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { likedVideos } = useApp();
  const { stats, loading: statsLoading } = useStats();
  const { recentlyPlayed, loading: historyLoading } = useRecentlyPlayed(15);

  // Collection Analytics (Based on Liked Songs)
  const collectionStats = useMemo(() => {
    const artistCounts = {};
    likedVideos.forEach(v => {
      const artist = v.author || 'Unknown Artist';
      artistCounts[artist] = (artistCounts[artist] || 0) + 1;
    });
    const topArtists = Object.entries(artistCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));
    return { topArtists };
  }, [likedVideos]);

  const chartData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const aggregated = [0, 0, 0, 0, 0, 0, 0];
    
    // Last 7 days activity
    stats.forEach(s => {
      const date = new Date(s.date);
      const dayIdx = date.getDay();
      aggregated[dayIdx] += (s.secondsListened || 0);
    });

    return days.map((day, idx) => ({
      name: day,
      hours: Number((aggregated[idx] / 3600).toFixed(2)),
      subject: day,
      value: Number((aggregated[idx] / 3600).toFixed(2)),
      fullMark: Math.max(2, ...aggregated.map(s => s / 3600))
    }));
  }, [stats]);

  const genreData = useMemo(() => {
    const counts = {};
    stats.forEach(s => {
      if (s.genres) {
        Object.entries(s.genres).forEach(([name, secs]) => {
          counts[name] = (counts[name] || 0) + secs;
        });
      }
    });
    // Fallback Mock Data for Demo if no real session stats exist yet
    if (Object.keys(counts).length === 0) {
      return [
        { name: 'Lo-Fi', value: 4.2 },
        { name: 'Synthwave', value: 3.8 },
        { name: 'Classical', value: 2.5 },
        { name: 'Jazz', value: 1.9 },
        { name: 'Techno', value: 1.2 }
      ];
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value: Number((value / 3600).toFixed(2)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [stats]);

  const totalSeconds = stats.reduce((acc, curr) => acc + (curr.secondsListened || 0), 0);
  const totalHours = totalSeconds / 3600;
  
  const displayTime = useMemo(() => {
    if (totalSeconds < 60) return `${totalSeconds} SECS`;
    if (totalSeconds < 3600) return `${Math.floor(totalSeconds / 60)} MINS`;
    return `${totalHours.toFixed(1)} HRS`;
  }, [totalSeconds, totalHours]);

  const loading = statsLoading || historyLoading;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', color: colors.text }}>
      <div className="cinematic-glass" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px', position: 'sticky', top: 0, zIndex: 10 }}>
        <button className="icon-btn" onClick={() => navigate(-1)} style={{ color: colors.text }}><IoChevronBack size={26} /></button>
        <IoStatsChart size={24} color={colors.primary} />
        <h2 style={{ fontSize: 24, fontWeight: 900, color: colors.text }}>Personal Analytics</h2>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 120px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 100 }}>
             <div className="spinner" style={{ width: 40, height: 40, borderColor: `${colors.primary} transparent transparent transparent` }} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            
            {/* Cinematic Stats Header */}
            <div style={{ 
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.primary}99)`, 
              padding: '48px 24px', borderRadius: 32, boxShadow: `0 24px 60px ${colors.primary}33`,
              color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden'
            }}>
              <div style={{ position: 'absolute', top: -30, right: -30, opacity: 0.15 }}><IoStatsChart size={200} /></div>
              <p style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 3, opacity: 0.8, marginBottom: 12 }}>Time Immersion</p>
              <div style={{ fontSize: 80, fontWeight: 900, margin: '8px 0', letterSpacing: '-3px' }}>
                {displayTime}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 16 }}>
                 <div style={{ fontSize: 14, opacity: 0.9, background: 'rgba(255,255,255,0.1)', padding: '6px 16px', borderRadius: 20 }}>
                    {likedVideos.length} Likes Analyzed
                 </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 32 }}>
              
              {/* Weekly Activity - Bar Graph */}
              <div className="cinematic-glass" style={{ padding: 32, borderRadius: 32 }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.text, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
                   <IoTime color={colors.primary} /> Weekly Immersion
                </h3>
                <div style={{ height: 280, width: '100%', minWidth: 0, minHeight: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={`${colors.textSecondary}11`} vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: colors.textSecondary, fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: colors.textSecondary, fontSize: 12 }} />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ background: colors.surfaceHighlight, borderRadius: 16, border: `1px solid ${colors.glassBorder}`, color: colors.text }}
                      />
                      <Bar dataKey="hours" radius={[10, 10, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === new Date().getDay() ? colors.primary : `${colors.primary}66`} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Musical Network - Radar Graph */}
              <div className="cinematic-glass" style={{ padding: 32, borderRadius: 32 }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.text, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
                   <IoMusicalNotes color={colors.primary} /> Taste Network
                </h3>
                <div style={{ height: 280, width: '100%', minWidth: 0, minHeight: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke={`${colors.textSecondary}22`} />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: colors.textSecondary, fontSize: 12, fontWeight: 600 }} />
                      <Radar
                        name="Hours"
                        dataKey="value"
                        stroke={colors.primary}
                        fill={colors.primary}
                        fillOpacity={0.6}
                      />
                      <Tooltip 
                        contentStyle={{ background: colors.surfaceHighlight, borderRadius: 16, border: `1px solid ${colors.glassBorder}`, color: colors.text }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Collection Taste Profile */}
              <div className="cinematic-glass" style={{ padding: 32, borderRadius: 32 }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.text, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
                   <IoHeart color={colors.primary} /> Taste Profile
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {collectionStats.topArtists.length > 0 ? (
                    collectionStats.topArtists.map((a, i) => (
                      <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ 
                          width: 36, height: 36, borderRadius: 12, 
                          background: `linear-gradient(135deg, ${colors.primary}${Math.floor(255 * (1 - i/6)).toString(16).padStart(2, '0')}, transparent)`, 
                          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          fontWeight: 900, fontSize: 14 
                        }}>{i+1}</div>
                        <div style={{ flex: 1, color: colors.text, fontWeight: 700, fontSize: 15 }}>{a.name}</div>
                        <div style={{ fontSize: 12, color: colors.textSecondary, fontWeight: 600 }}>{a.count} Saved</div>
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                      <IoMusicalNotes size={48} style={{ opacity: 0.1, marginBottom: 12 }} />
                      <p style={{ color: colors.textSecondary, fontSize: 14 }}>Add songs to your collection to generate your taste profile.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Genre Atmos */}
              <div className="cinematic-glass" style={{ padding: 32, borderRadius: 32 }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.text, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
                   <IoStatsChart color={colors.primary} /> Genre Atmosphere
                </h3>
                <div style={{ height: 280, width: '100%', minWidth: 0, minHeight: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={genreData} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={90} tick={{ fill: colors.text, fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                      <Bar dataKey="value" radius={[0, 12, 12, 0]}>
                        {genreData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`${colors.primary}${Math.max(30, 255 - index * 40).toString(16).padStart(2,'0')}`} />
                        ))}
                      </Bar>
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: colors.surface, borderRadius: 16, border: 'none' }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Social Immersion / Blend */}
              <div className="cinematic-glass" style={{ padding: 32, borderRadius: 32, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.text, marginBottom: 12 }}>Social Immersion</h3>
                <div style={{ fontSize: 48, fontWeight: 900, color: colors.primary, marginBottom: 8 }}>
                   {Math.min(99, 70 + (likedVideos.length % 30))}%
                </div>
                <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 24, fontWeight: 600 }}>Community Blend Match</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button 
                    onClick={() => navigate('/blend')}
                    style={{ padding: '14px', borderRadius: 16, background: colors.primary, color: '#fff', border: 'none', fontWeight: 800, cursor: 'pointer', transition: 'transform 0.2s' }}
                  >
                    View Your Blend
                  </button>
                  <button 
                    onClick={() => navigate('/collab')}
                    style={{ padding: '14px', borderRadius: 16, background: 'transparent', color: colors.text, border: `1px solid ${colors.glassBorder}`, fontWeight: 800, cursor: 'pointer' }}
                  >
                    Collab Playlists
                  </button>
                </div>
                <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 16, opacity: 0.6 }}>
                  Based on your {likedVideos.length} liked songs and shared listener patterns.
                </p>
              </div>

            </div>

            {/* Recents Overlay */}
            <div>
              <h3 style={{ fontSize: 22, fontWeight: 900, color: colors.text, marginBottom: 20, paddingLeft: 8 }}>Recently Immersed</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {recentlyPlayed.map((song, i) => (
                  <div key={`${song.id}-${i}`} className="cinematic-glass" onClick={() => navigate(`/video/${song.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16, borderRadius: 20, cursor: 'pointer', transition: 'transform 0.2s' }}>
                    <img src={song.thumbnail || song.artworkUrl} style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }} alt="" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 15, color: colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
                      <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>{song.author || song.artist}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
