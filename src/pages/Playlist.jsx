import { useParams, Link } from 'react-router-dom';
import { useApi, apiFetch } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { useState, useEffect } from 'react';
import { VideoGridSkeleton } from '../components/LoadingSpinner';
import { parseDuration, isAlbumDuration } from '../utils/helpers';

export default function Playlist() {
  const { id } = useParams();
  const { userPlaylists, preferredLanguages } = useApp();
  const isLocal = id?.startsWith('pl_');
  
  const [recPl, setRecPl] = useState(null);
  
  useEffect(() => {
    if (id === 'pl_recommended') {
      apiFetch(`/api/trending?type=music`)
        .then(d => {
          if (d.videos) {
            setRecPl({
              id: 'pl_recommended',
              title: 'Recommended Music',
              videos: d.videos.slice(0, 20),
              thumbnail: d.videos[0]?.thumbnail || null
            });
          }
        }).catch(console.error);
    }
  }, [id, preferredLanguages]);

  const localPl = id === 'pl_recommended' ? recPl : (isLocal ? userPlaylists.find(p => p.id === id) : null);

  const { data, loading, error } = useApi(!isLocal && id ? `/api/playlist/${id}` : null);

  if ((loading && !isLocal) || (id === 'pl_recommended' && !recPl)) return (
    <div className="yt-page">
      <div style={{ padding: 40 }}><VideoGridSkeleton count={1} /></div>
    </div>
  );

  if (error && !isLocal) return (
    <div className="yt-page">
      <div style={{ padding: 40, color: 'var(--yt-red)' }}>{error}</div>
    </div>
  );

  const playlistData = isLocal ? localPl : data;
  if (!playlistData) return null;

  let { title = 'Unnamed Playlist', author = 'You', authorId = '', views, lastUpdated, videos: rawVideos = [] } = playlistData;
  if (title === 'Unknown Playlist') title = 'Unnamed Playlist';
  let initialVideos = (rawVideos || []).filter(v => v.id && (!isLocal ? parseDuration(v.duration) >= 150 : true));
  
  const seen = new Set();
  const videos = initialVideos.filter(v => {
    if (!v.id || seen.has(v.id)) return false;
    seen.add(v.id);
    return true;
  }).slice(0, 50);

  return (
    <div className="yt-page" style={{ display: 'flex', gap: 24, padding: 24, maxWidth: 1800, margin: '0 auto', alignItems: 'flex-start' }}>

      {/* Left fixed panel */}
      <div className="yt-playlist-sidebar" style={{ width: 360, flexShrink: 0, position: 'sticky', top: 80 }}>
        <div style={{ background: 'var(--yt-chip-bg)', borderRadius: 16, overflow: 'hidden' }}>
          {/* Thumb */}
          <div style={{ width: '100%', aspectRatio: '16/9', background: '#000', position: 'relative' }}>
            {videos?.[0]?.thumbnail ? (
              <img src={videos[0].thumbnail} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(8px)', opacity: 0.8 }} alt="" />
            ) : null}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {videos?.[0]?.thumbnail && (
                <img src={videos[0].thumbnail} style={{ width: 'auto', height: '100%', objectFit: 'contain', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }} alt={title} />
              )}
            </div>
          </div>
          {/* Info */}
          <div style={{ padding: 24 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: 'var(--yt-text)' }}>{title}</h1>
            <div style={{ margin: '16px 0' }}>
              {authorId ? (
                <Link to={`/channel/${authorId}`} style={{ fontWeight: 600, color: 'var(--yt-text)' }}>{author}</Link>
              ) : (
                <span style={{ fontWeight: 600, color: 'var(--yt-text)' }}>{author}</span>
              )}
            </div>
            <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginBottom: 24 }}>
              Playlist • {videos.length || 0} videos
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <Link
                to={videos[0] ? `/video/${videos[0].id}` : '#'}
                className="yt-action-pill"
                style={{ flex: 1, height: 36, borderRadius: 18, background: 'var(--yt-text)', color: 'var(--yt-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 500, opacity: videos.length ? 1 : 0.5, pointerEvents: videos.length ? 'auto' : 'none', textDecoration: 'none' }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                Play all
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right list */}
      <div style={{ flex: 1, minWidth: 0, paddingTop: 16 }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: '16px 0', border: '1px solid rgba(255,255,255,0.05)' }}>

          <div style={{ display: 'flex', alignItems: 'center', padding: '0 24px 12px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--yt-text-secondary)', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 }}>
            <div style={{ width: 40, textAlign: 'center' }}>#</div>
            <div style={{ flex: 1 }}>Title</div>
            <div style={{ width: 150 }}>Artist</div>
            <div style={{ width: 60, textAlign: 'right' }}>
               <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>
            </div>
          </div>
          
          {videos.map((video, idx) => (
            <Link 
              to={`/video/${video.id}?list=${id}`}
              key={video.id} 
              className="yt-album-track-row" 
              style={{ display: 'flex', alignItems: 'center', padding: '12px 24px', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s' }}
            >
              <div className="track-number" style={{ width: 40, textAlign: 'center', color: 'var(--yt-text-secondary)', fontSize: 14 }}>
                 <span className="idx">{idx + 1}</span>
                 <svg className="play-icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ display: 'none' }}><path d="M8 5v14l11-7z" /></svg>
              </div>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
                 <img src={video.thumbnail} alt={video.title} style={{ width: 40, height: 40, borderRadius: 4, objectFit: 'cover' }} />
                 <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--yt-text)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{video.title}</span>
              </div>
              <div style={{ width: 150, fontSize: 14, color: 'var(--yt-text-secondary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                 {video.author}
              </div>
              <div style={{ width: 60, textAlign: 'right', fontSize: 14, color: 'var(--yt-text-secondary)' }}>
                 {video.duration || '--:--'}
              </div>
            </Link>
          ))}
          {videos.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--yt-text-secondary)' }}>
              This album is empty.
            </div>
          )}
          
          <style>{`
            .yt-album-track-row:hover { background: rgba(255,255,255,0.08); }
            .yt-album-track-row:hover .track-number .idx { display: none; }
            .yt-album-track-row:hover .track-number .play-icon { display: inline-block; color: var(--yt-red); }
          `}</style>
        </div>
      </div>
    </div>
  );
}

