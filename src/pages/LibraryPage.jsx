import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import VideoCard from '../components/VideoCard';
import { usePlayer } from '../context/PlayerContext';
import { apiFetch } from '../hooks/useApi';
import { 
  IoLibrary, IoTime, IoHeart, IoDownload, 
  IoMusicalNotes, IoSearch, IoAdd, IoPerson, IoAlbums, IoPeople 
} from 'react-icons/io5';

export default function LibraryPage() {
  const { history, likedVideos, downloads, userPlaylists, createPlaylist, addVideoToPlaylist } = useApp();
  const { playTrack } = usePlayer();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('history');
  const [subTab, setSubTab] = useState('playlists'); // playlists, albums, artists
  
  const [artistQuery, setArtistQuery] = useState('');
  const [albumQuery, setAlbumQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const tabs = [
    { id: 'history', label: 'History', icon: <IoTime /> },
    { id: 'liked', label: 'Liked', icon: <IoHeart /> },
    { id: 'downloads', label: 'Downloads', icon: <IoDownload /> },
    { id: 'playlists', label: 'Playlists', icon: <IoMusicalNotes /> },
  ];

  const handleGenerate = async (query, type) => {
    if (!query.trim()) return;
    setIsGenerating(true);
    try {
      const q = type === 'artist' ? `${query} songs` : `${query} music album`;
      const data = await apiFetch(`/api/home/category?q=${encodeURIComponent(q)}`);
      const songs = (data.videos || []).slice(0, 50);
      
      if (songs.length > 0) {
        const newPl = createPlaylist(query);
        for (const s of songs) {
          addVideoToPlaylist(newPl.id, s);
        }
        setSubTab('playlists');
        setArtistQuery('');
        setAlbumQuery('');
        alert(`Successfully generated collection with ${songs.length} songs!`);
      } else {
        alert("No songs found for this criteria.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to generate collection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const renderPlaylistsContent = () => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {/* Sub Tabs */}
        <div style={{ display: 'flex', gap: 20, borderBottom: `1px solid ${colors.glassBorder}`, paddingBottom: 4 }}>
          {['playlists', 'albums', 'artists'].map(t => (
            <button
              key={t}
              onClick={() => setSubTab(t)}
              style={{
                background: 'none', border: 'none', 
                color: subTab === t ? colors.primary : colors.textSecondary,
                fontWeight: 800, fontSize: 16, cursor: 'pointer',
                padding: '12px 4px', position: 'relative',
                textTransform: 'capitalize', transition: 'color 0.2s'
              }}
            >
              {t}
              {subTab === t && <div style={{ position: 'absolute', bottom: -1, left: 0, right: 0, height: 3, background: colors.primary, borderRadius: '4px 4px 0 0' }} />}
            </button>
          ))}
        </div>

        {subTab === 'playlists' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            
            {/* Collaboration Entry Point */}
            <div 
              className="cinematic-glass"
              onClick={() => navigate('/collab')}
              style={{ padding: 24, borderRadius: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 20, transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ width: 60, height: 60, borderRadius: 16, background: `${colors.primary}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <IoPeople size={32} color={colors.primary} />
              </div>
              <div style={{ flex: 1 }}>
                 <h3 style={{ fontSize: 18, fontWeight: 800, color: colors.text }}>Collaborative Hub</h3>
                 <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>Create and manage joint playlists with friends.</p>
              </div>
              <button style={{ padding: '10px 20px', borderRadius: 20, background: colors.primary, color: '#fff', border: 'none', fontWeight: 700 }}>Open Hub</button>
            </div>

            <div className="yt-video-grid">
              {userPlaylists.map(pl => (
                <div key={pl.id} onClick={() => navigate(`/playlist/${pl.id}`)} style={{ cursor: 'pointer' }}>
                  <div style={{ aspectRatio: '1/1', background: colors.surfaceHighlight, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                     {pl.thumbnail ? <img src={pl.thumbnail} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : <IoMusicalNotes size={40} opacity={0.3} style={{ color: colors.text }} />}
                  </div>
                  <div style={{ fontWeight: 700, color: colors.text, fontSize: 15 }}>{pl.title}</div>
                  <div style={{ fontSize: 13, color: colors.textSecondary }}>{pl.videos.length} Tracks</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === 'artists' && (
          <div className="cinematic-glass" style={{ maxWidth: 540, padding: 32, borderRadius: 32 }}>
            <h3 style={{ color: colors.text, fontSize: 22, fontWeight: 900, marginBottom: 12 }}>Artist Immersion</h3>
            <p style={{ color: colors.textSecondary, fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
              Scan the global library for a specific artist and instantly generate a premium 50-song collection in your library.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <IoPerson style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: colors.textSecondary }} />
                <input 
                  type="text" 
                  placeholder="e.g. Hiphop Tamizha" 
                  value={artistQuery}
                  onChange={e => setArtistQuery(e.target.value)}
                  style={{ width: '100%', padding: '14px 14px 14px 44px', borderRadius: 14, background: colors.surfaceHighlight, border: `1px solid ${colors.glassBorder}`, color: colors.text, fontSize: 15, outline: 'none' }}
                />
              </div>
              <button 
                disabled={isGenerating}
                onClick={() => handleGenerate(artistQuery, 'artist')}
                style={{ padding: '0 24px', borderRadius: 14, background: colors.primary, color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', transition: 'opacity 0.2s' }}
              >
                {isGenerating ? 'Wait...' : 'Generate'}
              </button>
            </div>
          </div>
        )}

        {subTab === 'albums' && (
          <div className="cinematic-glass" style={{ maxWidth: 540, padding: 32, borderRadius: 32 }}>
            <h3 style={{ color: colors.text, fontSize: 22, fontWeight: 900, marginBottom: 12 }}>Theme Curator</h3>
            <p style={{ color: colors.textSecondary, fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
              Choose a theme or vibe (e.g. "Rainy Night Jazz") and our logic will construct a curated 50-song album experience.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <IoAlbums style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: colors.textSecondary }} />
                <input 
                  type="text" 
                  placeholder="e.g. Lo-Fi Beats" 
                  value={albumQuery}
                  onChange={e => setAlbumQuery(e.target.value)}
                  style={{ width: '100%', padding: '14px 14px 14px 44px', borderRadius: 14, background: colors.surfaceHighlight, border: `1px solid ${colors.glassBorder}`, color: colors.text, fontSize: 15, outline: 'none' }}
                />
              </div>
              <button 
                disabled={isGenerating}
                onClick={() => handleGenerate(albumQuery, 'album')}
                style={{ padding: '0 24px', borderRadius: 14, background: colors.primary, color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', transition: 'opacity 0.2s' }}
              >
                {isGenerating ? 'Wait...' : 'Generate'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderList = (items, emptyMsg) => {
    if (!items || items.length === 0) return <p style={{color: colors.textSecondary}}>{emptyMsg}</p>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((song, index) => {
          const t = song.title || 'Unknown Title';
          const a = song.artist || song.author || 'Unknown Artist';
          const img = song.artworkUrl || song.thumbnail;
          return (
            <div 
              key={song.id + '-' + index} 
              onClick={() => playTrack(song, items, index)} 
              style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderRadius: 12, cursor: 'pointer', background: colors.surfaceHighlight, border: `1px solid ${colors.glassBorder}` }}
            >
              {img ? (
                <img src={img} style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }} alt="" />
              ) : (
                <div style={{ width: 56, height: 56, borderRadius: 8, background: colors.glassBorder, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IoMusicalNotes size={24} color={colors.textSecondary} />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 600, color: colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</div>
                <div style={{ fontSize: 14, color: colors.textSecondary, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'history':
        return renderList(history, 'No history yet.');
      case 'liked':
        return renderList(likedVideos, 'No liked videos.');
      case 'downloads':
        return renderList(downloads, 'No downloads yet.');
      case 'playlists':
        return renderPlaylistsContent();
      default: return null;
    }
  };

  return (
    <div style={{ height: '100%', padding: '24px 16px 100px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <IoLibrary size={32} color={colors.primary} />
        <h1 style={{ fontSize: 28, fontWeight: 900, color: colors.text }}>Your Library</h1>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 32, overflowX: 'auto', paddingBottom: 8 }} className="hide-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 20,
              background: activeTab === tab.id ? colors.primary : colors.surfaceHighlight,
              color: activeTab === tab.id ? '#fff' : colors.text,
              border: 'none', fontWeight: 600, whiteSpace: 'nowrap', transition: 'all 0.2s'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {renderContent()}
    </div>
  );
}
