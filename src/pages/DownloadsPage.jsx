import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import VideoCard from '../components/VideoCard';
import { IoDownload, IoTrash, IoPlay, IoChevronBack } from 'react-icons/io5';

export default function Downloads() {
  const { downloads, removeDownload, clearDownloads } = useApp();
  const { colors } = useTheme();
  const navigate = useNavigate();

  const isEmpty = !downloads || downloads.length === 0;

  return (
    <div style={{ height: '100%', padding: '24px 16px 100px', color: colors.text }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="icon-btn" onClick={() => navigate(-1)} style={{ color: colors.text }}><IoChevronBack size={26} /></button>
          <IoDownload size={32} color={colors.primary} />
          <h1 style={{ fontSize: 28, fontWeight: 900 }}>Downloads</h1>
        </div>
        {!isEmpty && (
          <button 
            onClick={clearDownloads}
            style={{ 
              background: 'rgba(255,0,0,0.1)', color: '#ff4d4d', border: 'none', 
              padding: '8px 16px', borderRadius: 20, fontWeight: 600, cursor: 'pointer' 
            }}
          >
            Clear All
          </button>
        )}
      </div>

      {isEmpty ? (
        <div style={{ height: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}>
          <div style={{ fontSize: 80, opacity: 0.2 }}><IoDownload /></div>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>No offline music</h2>
          <p style={{ color: colors.textSecondary, maxWidth: 300 }}>Music you download will appear here for offline listening.</p>
          <button 
            onClick={() => navigate('/')}
            style={{ background: colors.primary, color: '#fff', border: 'none', padding: '12px 24px', borderRadius: 24, fontWeight: 700, marginTop: 12, cursor: 'pointer' }}
          >
            Find Music
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {downloads.map(video => (
            <div 
              key={`${video.id}-${video.downloadedAt}`} 
              style={{ 
                display: 'flex', alignItems: 'center', gap: 16, padding: 16, 
                background: colors.surfaceHighlight, borderRadius: 20, border: `1px solid ${colors.glassBorder}`
              }}
            >
              <div 
                style={{ position: 'relative', width: 100, height: 100, borderRadius: 12, overflow: 'hidden', cursor: 'pointer' }}
                onClick={() => navigate(`/video/${video.id}`)}
              >
                <img src={video.thumbnail} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <IoPlay color="#fff" size={24} />
                </div>
              </div>
              
              <div style={{ flex: 1, minWidth: 0 }}>
                <div 
                  style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  onClick={() => navigate(`/video/${video.id}`)}
                >
                  {video.title}
                </div>
                <div style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 8 }}>{video.author}</div>
                <div style={{ fontSize: 12, color: colors.textSecondary, opacity: 0.6 }}>
                  Downloaded {new Date(video.downloadedAt).toLocaleDateString()}
                </div>
              </div>

              <button 
                className="icon-btn" 
                onClick={() => removeDownload(video.id)}
                style={{ color: '#ff4d4d', background: 'rgba(255,0,0,0.05)' }}
              >
                <IoTrash size={20} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
