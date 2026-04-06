import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import { VideoGridSkeleton } from '../components/LoadingSpinner';
import { isAlbumDuration, parseDuration } from '../utils/helpers';

const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };

export default function Search() {
  const [searchParams] = useSearchParams();
  const rawQ = searchParams.get('q');
  const albumName = searchParams.get('name');
  const isAlbum = searchParams.get('isAlbum') === 'true';
  const navigate = useNavigate();
  const { preferredLanguages } = useApp();
  
  const langCode = preferredLanguages?.[0] || 'en';
  const langName = LANG_MAP[langCode] || langCode;
  
  // Prepend preferred language if not already present
  const q = rawQ 
    ? (rawQ.toLowerCase().includes(langName.toLowerCase()) ? rawQ : `${langName} ${rawQ}`)
    : null;

  const { data, loading, error } = useApi(q ? `/api/search?q=${encodeURIComponent(q)}` : null);

  if (!rawQ) {
    return (
      <div className="yt-page-empty" style={{ paddingTop: 60 }}>
        <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" style={{ opacity: 0.3, marginBottom: 16 }}><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        <h2>Search for music</h2>
        <p>Type something in the search bar above to get started.</p>
        <p style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 8 }}>
          Showing results in: <strong>{langName}</strong>
        </p>
      </div>
    );
  }

  let rawVideos = data?.videos || [];
  
  // Always filter out videos under 3 minutes (180 seconds)
  let videos = rawVideos.filter(v => parseDuration(v.duration) >= 180);

  // Deduplicate by real video ID
  const seen = new Set();
  videos = videos.filter(v => {
    if (!v.id || seen.has(v.id)) return false;
    seen.add(v.id);
    return true;
  });
  
  // For albums, apply duration filters but ensure we don't end up empty
  if (isAlbum) {
    let albumVideos = videos.filter(isAlbumDuration);
    
    // If still too few, relax to 3-12 min
    if (albumVideos.length < 10) {
      albumVideos = rawVideos.filter(v => {
        if (!v.id || !parseDuration(v.duration)) return false;
        const s = parseDuration(v.duration);
        return s >= 180 && s <= 720;
      });
    }

    // If still too few, relax to anything under 1 hour
    if (albumVideos.length < 5) {
      albumVideos = rawVideos.filter(v => {
        if (!v.id || !parseDuration(v.duration)) return false;
        const s = parseDuration(v.duration);
        return s >= 180 && s <= 3600;
      });
    }

    // If literally nothing matched, just use the >3min base results
    if (albumVideos.length === 0) {
      albumVideos = videos;
    }

    // Deduplicate
    const seen2 = new Set();
    videos = albumVideos.filter(v => {
      if (!v.id || seen2.has(v.id)) return false;
      seen2.add(v.id);
      return true;
    });
  }

  const channels = data?.channels || [];

  return (
    <div className="yt-search-page">
      {isAlbum && (
        <div style={{ padding: '24px 24px 0 24px', marginBottom: -20 }}>
           <h1 style={{ fontSize: 32, fontWeight: 900, color: 'var(--yt-text)', marginBottom: 4 }}>{albumName}</h1>
           <p style={{ color: 'var(--yt-primary)', fontWeight: 600, fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Genre Mix • {videos.length} Unique Songs • 3–6 Minutes</p>
        </div>
      )}
      <div className="yt-search-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--yt-text-secondary)', fontSize: 13, paddingLeft: 4 }}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
          <span>Results in <strong>{langName}</strong> for <em>"{rawQ}"</em></span>
        </div>
      </div>

      <div className="yt-search-results">
        {error && <div style={{ padding: 24, color: 'var(--yt-red)' }}>{error}</div>}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <VideoGridSkeleton count={8} />
          </div>
        ) : (
          <>
            {channels.slice(0, 1).map((c, index) => (
              <div key={`${c.id}-${index}`} className="yt-search-channel-card" onClick={() => navigate(`/channel/${c.id}`)}>
                <div className="yt-search-channel-avatar">
                  {c.thumbnail ? (
                    <img src={c.thumbnail} alt={c.name} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700 }}>
                      {(c.name || 'C')[0].toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="yt-search-channel-info">
                  <div className="yt-search-channel-name">{c.name}</div>
                  <div className="yt-search-channel-meta">{c.subscribers || ''} • {c.videoCount || ''}</div>
                  <div className="yt-search-channel-desc">{c.description || ''}</div>
                </div>
                <button className="yt-subscribe-btn">Subscribe</button>
              </div>
            ))}

            {channels.length > 0 && <div className="yt-search-divider" />}

            {videos.map((v, index) => (
              <VideoCard key={v.id} video={v} layout="list" />
            ))}

            {videos.length === 0 && channels.length === 0 && !error && (
              <div className="yt-page-empty">
                <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" style={{ opacity: 0.3 }}><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                <h2>No results found</h2>
                <p>Try different keywords or check your language preference</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
