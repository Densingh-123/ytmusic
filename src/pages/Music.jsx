import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { VideoGridSkeleton } from '../components/LoadingSpinner';
import VideoCard from '../components/VideoCard';
import { parseDuration } from '../utils/helpers';

export function CategoryPage({ title, icon, loading, error, videos, accentColor = 'var(--yt-red)', minDuration, maxDuration }) {
  const displayVideos = minDuration || maxDuration 
    ? videos.filter(v => {
        const s = parseDuration(v.duration);
        if (minDuration && s < minDuration) return false;
        if (maxDuration && s > maxDuration) return false;
        return true;
      })
    : videos;

  if (loading) return (
    <div className="yt-page">
      <div className="yt-page-header"><h1 className="yt-page-title">{icon} {title}</h1></div>
      <div style={{ padding: '0 24px' }}><VideoGridSkeleton count={12} /></div>
    </div>
  );
  if (error) return (
    <div className="yt-page">
      <div className="yt-page-header"><h1 className="yt-page-title">{icon} {title}</h1></div>
      <div style={{ padding: 24, color: 'var(--yt-red)' }}>{error}</div>
    </div>
  );
  return (
    <div className="yt-page">
      <div className="yt-category-hero" style={{ background: `linear-gradient(135deg, ${accentColor}22, transparent)` }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{icon}</div>
        <h1 className="yt-page-title">{title}</h1>
        <p style={{ color: 'var(--yt-text-secondary)', fontSize: 14, marginTop: 4 }}>
          Discover the best {title.toLowerCase()} content · {displayVideos.length} videos
          {minDuration && ` · ${Math.floor(minDuration/60)}+ min`}
        </p>
      </div>
      <div className="yt-video-grid" style={{ padding: '24px' }}>
        {displayVideos.map((v, i) => <VideoCard key={`${v.id}-${i}`} video={v} />)}
      </div>
      {!displayVideos.length && (
        <div className="yt-page-empty"><div className="yt-page-empty-icon">📭</div><p>No videos found</p></div>
      )}
    </div>
  );
}

export default function Music() {
  const { preferredLanguages } = useApp();
  const code = preferredLanguages?.[0] || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[code] || code;
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(langLabel + ' music official videos songs hits')}`);
  
  // Music: show 3-5 min songs
  const videos = (data?.videos || []).filter(v => {
    const s = parseDuration(v.duration);
    return s >= 180 && s <= 300;
  }).slice(0, 40);

  return <CategoryPage title="Music" icon="🎵" loading={loading} error={error} videos={videos} accentColor="#1db954" />;
}
