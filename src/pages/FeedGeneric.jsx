import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../hooks/useApi';
import VideoCard from '../components/VideoCard';
import { VideoGridSkeleton } from '../components/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { parseDuration } from '../utils/helpers';

// Shared helper to get language from localStorage or context
export function getLangLabel(preferredLanguages) {
  const code = preferredLanguages?.[0] 
    || (localStorage.getItem('yt_languages') ? JSON.parse(localStorage.getItem('yt_languages'))[0] : 'en') 
    || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  return LANG_MAP[code] || code;
}

const PODCAST_QUERIES = [
  'Nakkal Isai FM podcast comedy',
  'Idhayathin Kural RJ Balaji',
  'Schumy Vanna Kaviyangal',
  'Nandha Mahadevan podcast',
  'English Joe Rogan podcast full episode',
  'Huberman Lab podcast full',
  'Tim Ferriss podcast full episode',
  'podcast interview full episode 2024',
];

export default function FeedGeneric({ title, queryType, minDuration, maxDuration }) {
  const { preferredLanguages } = useApp();
  const langLabel = getLangLabel(preferredLanguages);
  const navigate = useNavigate();
  
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');

  const isPodcast = queryType === 'podcasts';
  const isArtist = queryType === 'artists';
  const isStory = queryType === 'stories';

  useEffect(() => {
    async function fetchFeed() {
      setLoading(true);
      setError(null);
      try {
        let allVideos = [];

        if (isPodcast) {
          // Fetch multiple podcast queries in parallel
          const queries = [
            `${langLabel} podcast full episode 2024`,
            `${langLabel} podcast interview comedy`,
            `podcast full episode ${langLabel} 2024`,
          ];
          const results = await Promise.allSettled(
            queries.map(q => apiFetch(`/api/home/category?q=${encodeURIComponent(q)}`))
          );
          for (const r of results) {
            if (r.status === 'fulfilled') {
              allVideos.push(...(r.value?.videos || []));
            }
          }
        } else if (isArtist) {
          const q = `top music artists singer hits ${langLabel}`;
          const data = await apiFetch(`/api/home/category?q=${encodeURIComponent(q)}`);
          allVideos = data?.videos || [];
        } else if (isStory) {
          const results = await Promise.allSettled([
            apiFetch(`/api/home/category?q=${encodeURIComponent(`${langLabel} sad emotional stories`)}`) ,
            apiFetch(`/api/home/category?q=${encodeURIComponent(`${langLabel} cinematic stories short film`)}`)
          ]);
          for (const r of results) {
            if (r.status === 'fulfilled') allVideos.push(...(r.value?.videos || []));
          }
        } else if (queryType === 'region') {
          const results = await Promise.allSettled([
            apiFetch(`/api/home/category?q=${encodeURIComponent(`trending local ${langLabel} content 2024`)}`),
            apiFetch(`/api/home/category?q=${encodeURIComponent(`${langLabel} viral trending 2024`)}`)
          ]);
          for (const r of results) {
            if (r.status === 'fulfilled') allVideos.push(...(r.value?.videos || []));
          }
        } else if (queryType === 'blocks') {
          const results = await Promise.allSettled([
            apiFetch(`/api/home/category?q=${encodeURIComponent(`${langLabel} editor picks music`)}`),
            apiFetch(`/api/home/category?q=${encodeURIComponent(`${langLabel} best collections curated`)}`)
          ]);
          for (const r of results) {
            if (r.status === 'fulfilled') allVideos.push(...(r.value?.videos || []));
          }
        } else {
          const q = `${langLabel} ${title}`;
          const data = await apiFetch(`/api/home/category?q=${encodeURIComponent(q)}`);
          allVideos = data?.videos || [];
        }

        // Deduplicate
        const seen = new Set();
        let filtered = allVideos.filter(v => {
          if (!v.id || seen.has(v.id)) return false;
          seen.add(v.id);
          return true;
        });

        // ALWAYS enforce minimum 3 minutes (180s) across all pages
        filtered = filtered.filter(v => parseDuration(v.duration) >= 180);

        // Duration filter — podcasts/stories show >5min, others use custom
        if (isPodcast || isStory) {
          filtered = filtered.filter(v => parseDuration(v.duration) >= 300);
        } else if (minDuration || maxDuration) {
          filtered = filtered.filter(v => {
            const s = parseDuration(v.duration);
            if (minDuration && s < minDuration) return false;
            if (maxDuration && s > maxDuration) return false;
            return true;
          });
        }

        setVideos(filtered.slice(0, 60));
      } catch (e) {
        console.error(e);
        setError('Failed to load content. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchFeed();
  }, [title, queryType, langLabel, minDuration, maxDuration]);

  // Podcast UI (dedicated Podcast card UI)
  if (isPodcast) {
    return (
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--yt-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="white"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: 'var(--yt-text)', margin: 0 }}>Podcasts</h1>
            <p style={{ color: 'var(--yt-text-secondary)', margin: '4px 0 0', fontSize: 14 }}>Full episodes in {langLabel} · 5+ minutes</p>
          </div>
        </div>

        {loading ? (
          <VideoGridSkeleton count={8} />
        ) : error ? (
          <p style={{ color: 'var(--yt-red)' }}>{error}</p>
        ) : videos.length === 0 ? (
          <div className="yt-page-empty">
            <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" style={{ opacity: 0.3 }}><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/></svg>
            <p>No podcasts found for {langLabel}. Try changing your language preference.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {videos.map((v, i) => (
              <div
                key={`pod-${v.id}-${i}`}
                onClick={() => navigate(`/video/${v.id}`, { state: { context: `${title} ${activeFilter !== 'All' ? activeFilter : ''}`.trim() } })}
                style={{
                  display: 'flex', gap: 16, padding: 16, borderRadius: 16,
                  background: 'var(--yt-chip-bg)', cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.06)',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--yt-chip-bg)'}
              >
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    style={{ width: 120, height: 120, borderRadius: 12, objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute', bottom: 6, right: 6,
                    background: 'rgba(0,0,0,0.85)', borderRadius: 6,
                    padding: '2px 7px', fontSize: 12, color: '#fff', fontWeight: 600
                  }}>
                    {v.duration}
                  </div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{
                      background: 'var(--yt-red)', color: '#fff', borderRadius: 6,
                      padding: '2px 8px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase'
                    }}>PODCAST</span>
                    <span style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>{v.views || ''}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--yt-text)', lineHeight: 1.3, marginBottom: 6 }}>
                    {v.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)' }}>{v.author}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%',
                    background: 'var(--yt-red)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Stories UI
  if (isStory) {
    return (
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--yt-chip-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 14H8v-2h8v2zm0-4H8v-2h8v2zm0-4H8V6h8v2z"/></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: 'var(--yt-text)', margin: 0 }}>Stories</h1>
            <p style={{ color: 'var(--yt-text-secondary)', margin: '4px 0 0', fontSize: 14 }}>Cinematic &amp; emotional in {langLabel}</p>
          </div>
        </div>
        {loading ? <VideoGridSkeleton count={8} /> : (
          <div className="yt-video-grid">
            {videos.map((v, i) => <VideoCard key={`story-${v.id}-${i}`} video={v} contextData={`${title} ${activeFilter !== 'All' ? activeFilter : ''}`.trim()} />)}
          </div>
        )}
      </div>
    );
  }

  // Default Grid UI
  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8, color: 'var(--yt-text)' }}>{title}</h1>
      <p style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginBottom: 24 }}>
        Content in <strong>{langLabel}</strong> · 3+ minutes
        {(minDuration || maxDuration) && ` · ${minDuration ? Math.floor(minDuration/60) : 3}-${maxDuration ? Math.floor(maxDuration/60) : '∞'} min`}
      </p>
      {loading ? (
        <VideoGridSkeleton count={12} />
      ) : error ? (
        <p style={{ color: 'var(--yt-red)' }}>{error}</p>
      ) : videos.length === 0 ? (
        <div className="yt-page-empty">
          <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" style={{ opacity: 0.3 }}><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12zM6 10h2v2H6zm0 4h8v2H6zm10 0h2v2h-2zm-6-4h8v2h-8z"/></svg>
          <p>No content found for {langLabel}. Try changing your language preference.</p>
        </div>
      ) : (
        <div className="yt-video-grid">
          {videos.map((v, i) => <VideoCard key={`feed-${v.id}-${i}`} video={v} />)}
        </div>
      )}
    </div>
  );
}
