import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { trackListeningTime } from '../hooks/useStats';
import CommentCard from '../components/CommentCard';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { VideoGridSkeleton } from '../components/LoadingSpinner';
import PlaylistModal from '../components/PlaylistModal';
import { isLongVideo, parseDuration } from '../utils/helpers';

function formatNumber(n) {
  if (!n) return 'N/A';
  if (typeof n === 'number') {
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
    return n.toLocaleString();
  }
  const str = String(n).replace(/[^0-9]/g, '');
  const num = parseInt(str, 10);
  if (!isNaN(num)) {
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
    return num.toLocaleString();
  }
  return String(n);
}

export default function VideoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showDesc, setShowDesc] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [showCommentActions, setShowCommentActions] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [volume, setVolume] = useState(100);
  const [showVolume, setShowVolume] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPiP, setIsPiP] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState(null);
  const [commentSort, setCommentSort] = useState('top'); // 'top' | 'newest'
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isCommentsExpanded, setIsCommentsExpanded] = useState(false);
  const [recFilterDur, setRecFilterDur] = useState('All');
  const [recFilterLang, setRecFilterLang] = useState('All'); 
  const volumeTimerRef = useRef(null);
  const settingsRef = useRef(null);
  const akintusRef = useRef(null);

  // 🎛️ Equalizer state
  const [showEqualizer, setShowEqualizer] = useState(false);
  const [eqBands, setEqBands] = useState({ bass: 0, mid: 0, treble: 0 }); // -10 to +10
  
  // ⏱️ Sleep Timer state  
  const [showTimer, setShowTimer] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [timerActive, setTimerActive] = useState(false);
  const [timerLeft, setTimerLeft] = useState(null);
  const timerIntervalRef = useRef(null);

  // Sleep timer logic
  useEffect(() => {
    if (timerActive && timerLeft !== null) {
      timerIntervalRef.current = setInterval(() => {
        setTimerLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            // Pause on timer end
            const p = ytPlayerRef.current;
            if (p && typeof p.pauseVideo === 'function') { try { p.pauseVideo(); } catch (_) {} }
            setTimerActive(false);
            setShowTimer(false);
            return null;
          }
          return prev - 1;
        });
      }, 60000); // every minute
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [timerActive]);

  const { currentUser } = useAuth();
  const appCtx = useApp() || {};
  const {
    addToHistory,
    likeVideo,
    dislikeVideo,
    saveVideo,
    isLiked = () => false,
    isDisliked = () => false,
    isSubscribed = () => false,
    subscribe,
    unsubscribe,
    isInWatchLater = () => false,
    addToWatchLater,
    addDownload,
    updateHistoryProgress = () => {},
    preferredLanguages = ['en'],
  } = appCtx;
  const { setMiniPlayerVideo } = usePlayer() || {};

  const [playerStatus, setPlayerStatus] = useState('loading'); // loading, buffering, playing, error
  const [stuckRetries, setStuckRetries] = useState(0);
  const ytPlayerRef = useRef(null); // stable ref to YT player instance
  const playerInitRetryRef = useRef(null);
  
  const location = useLocation();
  const stateContext = location.state?.context;
  const { data: video, loading: vLoading, error: vError } = useApi(id ? `/api/video/${id}` : null);
  // Gracefully handle 500 from comments endpoint — treat as empty
  const { data: commentsData, loading: cLoading } = useApi(id ? `/api/video/${id}/comments` : null);
  
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[preferredLanguages[0]] || preferredLanguages[0] || 'English';

  const relatedEndpoint = React.useMemo(() => {
    if (!id) return null;
    
    // 1. Explicit Session Context Pipeline (e.g. from Home page rows)
    if (stateContext && typeof stateContext === 'string') {
       return `/api/search?type=video&q=${encodeURIComponent(`${langLabel} ${stateContext} related music`)}`;
    }
    
    // 2. Implicit Video-Context Fallback (based on current video metadata)
    if (video?.author || video?.category) {
       const categoryContext = video.category && video.category !== 'Music' ? video.category : 'songs';
       const creatorContext = video.author ? video.author.split(' - Topic')[0] : '';
       return `/api/search?type=video&q=${encodeURIComponent(`${langLabel} ${categoryContext} ${creatorContext}`)}`;
    }

    // 3. Last Resort: Generic Recommendations
    return `/api/video/${id}/recommendations?hl=${preferredLanguages.join(',')}`;
  }, [id, stateContext, preferredLanguages, video, langLabel]);

  const { data: related, loading: rLoading, error: rError } = useApi(relatedEndpoint);
  const rawRelatedVideos = related?.videos || [];

  // YouTube Music UI — consolidated into single Up Next feed
  const [activeTab, setActiveTab] = useState('upnext'); 


  useEffect(() => {
    if (video) addToHistory(video);
  }, [video]);

  useEffect(() => {
    // Hide global miniplayer when entering a video page
    setMiniPlayerVideo && setMiniPlayerVideo(null);
    window.__yt_current_time = 0; // reset
  }, [id, setMiniPlayerVideo]);

  // ─── YouTube IFrame API Player Lifecycle ────────────────────────────────────
  useEffect(() => {
    if (vLoading || !video) return; // Wait until video data is loaded and iframe is in DOM
    let buffTimer = null;
    let lastTime = -1;
    let destroyed = false;

    const callPlayer = (method, ...args) => {
      const p = ytPlayerRef.current;
      if (p && typeof p[method] === 'function') {
        try { return p[method](...args); } catch (_) {}
      }
    };

    const initPlayer = () => {
      if (destroyed) return;
      if (!window.YT || !window.YT.Player) return;
      // Destroy any previous instance cleanly
      if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
        try { ytPlayerRef.current.destroy(); } catch (_) {}
        ytPlayerRef.current = null;
        window.__yt_player = null;
      }

      ytPlayerRef.current = new window.YT.Player(`player-${id}`, {
        events: {
          onReady: (e) => {
            if (destroyed) return;
            // Expose globally for legacy references (timer, keyboard)
            window.__yt_player = ytPlayerRef.current;
            setPlayerStatus('buffering');

            window.__yt_player_timer = setInterval(() => {
              if (destroyed || !e.target?.getCurrentTime) return;
              try {
                const cur = e.target.getCurrentTime();
                const dur = e.target.getDuration();
                window.__yt_current_time = cur;
                const state = e.target.getPlayerState?.();

                if (state === 1) { // Playing
                  setPlayerStatus('playing');
                  clearInterval(buffTimer); buffTimer = null;
                  lastTime = cur;
                  trackListeningTime(5, { genre: video?.category, artist: video?.author });
                } else if (state === 3) { // Buffering
                  setPlayerStatus('buffering');
                  if (!buffTimer) {
                    buffTimer = setInterval(() => {
                      if (destroyed) { clearInterval(buffTimer); return; }
                      try {
                        const newCur = e.target.getCurrentTime();
                        const st = e.target.getPlayerState?.();
                        if (newCur === lastTime && st !== 3) {
                          setStuckRetries(r => {
                            if (r < 2) { e.target.loadVideoById(id, window.__yt_current_time || 0); return r + 1; }
                            else { setPlayerStatus('error'); return r; }
                          });
                        }
                        lastTime = newCur;
                      } catch (_) {}
                    }, 20000);
                  }
                }
                if (dur > 0) updateHistoryProgress(id, cur / dur);
              } catch (_) {}
            }, 1000);
          },
          onStateChange: (e) => {
            if (destroyed) return;
            try {
              if (e.data === window.YT.PlayerState.PLAYING) {
                setPlayerStatus('playing');
                clearInterval(buffTimer); buffTimer = null;
                setStuckRetries(0);
              } else if (e.data === window.YT.PlayerState.BUFFERING) {
                setPlayerStatus('buffering');
              } else if (e.data === window.YT.PlayerState.ENDED) {
                if (related?.videos?.length > 0) {
                  const longVideos = related.videos.filter(v => parseDuration(v.duration) >= 180 && v.id !== id);
                  if (longVideos.length > 0) {
                    navigate(`/video/${longVideos[0].id}`, { state: { context: stateContext } });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }
              }
            } catch (_) {}
          },
          onError: () => {
            if (!destroyed) setPlayerStatus('error');
          },
        },
      });
    };

    // Robust retry: poll until YT API is available (handles both first-load and subsequent nav)
    const startInitLoop = () => {
      clearInterval(playerInitRetryRef.current);
      if (window.YT?.Player) {
        initPlayer();
      } else {
        // Inject script only once
        if (!document.getElementById('yt-api-script')) {
          const tag = document.createElement('script');
          tag.id = 'yt-api-script';
          tag.src = 'https://www.youtube.com/iframe_api';
          document.body.appendChild(tag);
        }
        // Poll every 200ms until YT.Player is ready
        playerInitRetryRef.current = setInterval(() => {
          if (window.YT?.Player) {
            clearInterval(playerInitRetryRef.current);
            initPlayer();
          }
        }, 200);
        // Also hook the global callback in case polling races with the callback
        const prevCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          prevCallback?.();
          clearInterval(playerInitRetryRef.current);
          initPlayer();
        };
      }
    };

    // Reset status and kick off init
    setPlayerStatus('loading');
    setStuckRetries(0);
    startInitLoop();

    return () => {
      destroyed = true;
      clearInterval(playerInitRetryRef.current);
      clearInterval(window.__yt_player_timer);
      clearInterval(buffTimer);
      window.__yt_player_timer = null;
      if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
        try { ytPlayerRef.current.destroy(); } catch (_) {}
        ytPlayerRef.current = null;
        window.__yt_player = null;
      }
    };
  }, [id, vLoading, video]); // Re-run when video ID changes or API finishes loading

  // Track window size for mobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard Shortcuts (Space, Left/Right Arrows)
  useEffect(() => {
    const safeCall = (method, ...args) => {
      const p = ytPlayerRef.current;
      if (p && typeof p[method] === 'function') {
        try { return p[method](...args); } catch (_) {}
      }
    };

    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (!ytPlayerRef.current) return;

      if (e.code === 'Space') {
        e.preventDefault();
        const state = safeCall('getPlayerState');
        if (state === 1) safeCall('pauseVideo');
        else safeCall('playVideo');
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        const cur = safeCall('getCurrentTime') || 0;
        safeCall('seekTo', cur + 5, true);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        const cur = safeCall('getCurrentTime') || 0;
        safeCall('seekTo', Math.max(0, cur - 5), true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []); // ytPlayerRef is stable — no deps needed

  // Close settings on outside click
  useEffect(() => {
    function handler(e) {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setShowSettings(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePiP = useCallback(() => {
    setIsPiP(p => !p);
  }, []);

  const handleVolumeChange = (newVol) => {
    setVolume(newVol);
    const iframe = document.getElementById(`player-${id}`);
    if (iframe) {
      iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [newVol] }), 'https://www.youtube.com');
    }
  };

  const handleVolumeHover = () => { clearTimeout(volumeTimerRef.current); setShowVolume(true); };
  const handleVolumeLeave = () => { volumeTimerRef.current = setTimeout(() => setShowVolume(false), 900); };

  // Download: Use ytdl-proxy via a backend link or fallback to anchor download
  async function handleDownload() {
    if (!video) return;
    setDownloadStatus('downloading');
    try {
      // Try backend streaming download
      const API_BASE = import.meta.env.VITE_API_URL || '';
      const url = `${API_BASE}/api/video/${id}/download`;
      const response = await fetch(url);
      if (response.ok) {
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = `${video.title || id}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(objectUrl);
        // Save to downloads list in AppContext
        addDownload && addDownload({
          id, title: video.title, thumbnail: normThumb,
          author: normAuthor, duration: video.duration,
          downloadedAt: new Date().toISOString(),
          localPath: a.download,
        });
        setDownloadStatus('done');
      } else {
        // fallback: open YouTube for manual download
        window.open(`https://www.youtube.com/watch?v=${id}`, '_blank');
        setDownloadStatus(null);
      }
    } catch {
      // fallback
      const a = document.createElement('a');
      a.href = `https://www.youtube.com/watch?v=${id}`;
      a.target = '_blank';
      a.click();
      setDownloadStatus(null);
    }
  }

  const sortedComments = React.useMemo(() => {
    if (!commentsData?.comments) return [];
    const list = [...commentsData.comments];
    if (commentSort === 'newest') {
      return list.reverse();
    }
    return list;
  }, [commentsData, commentSort]);

  const displayedComments = isMobile && !isCommentsExpanded 
    ? sortedComments.slice(0, 1) 
    : sortedComments;

  if (vLoading) return (
    <div className="yt-watch-page">
      <div className="yt-watch-primary">
        <div style={{ aspectRatio: '16/9', background: 'var(--yt-chip-bg)', borderRadius: 12, marginBottom: 16 }} />
        <VideoGridSkeleton count={2} />
      </div>
      <div className="yt-watch-secondary"><VideoGridSkeleton count={5} /></div>
    </div>
  );

  if (vError) return (
    <div style={{ padding: '24px', color: 'var(--yt-red)' }}>
      <h3>Failed to load video</h3><p>{vError}</p>
    </div>
  );

  if (!video) return null;

  const normTitle = typeof video.title === 'string' ? video.title : String(video.title?.text || video.title?.runs?.[0]?.text || video.title || 'Unknown Video');
  const normAuthor = typeof video.author === 'string' && video.author ? video.author : String(video.author?.name || video.author?.text || video.author || 'Unknown Channel');
  const normThumb = Array.isArray(video.thumbnail) ? video.thumbnail[0]?.url : (video.thumbnail?.url || video.thumbnail);
  // Only use real UC channel IDs — never generate fake fallbacks
  const rawChannelId = video.channelId || video.author?.id || video.authorId || null;
  const normChannelId = (rawChannelId && rawChannelId.startsWith('UC')) ? rawChannelId : null;
  const isValidChannel = !!normChannelId;
  const rawDur = video.duration || '';
  const normDuration = typeof rawDur === 'object' ? (rawDur.text || rawDur.simple_text || '') : String(rawDur);
  const initial = normAuthor[0]?.toUpperCase() || '?';
  const subscribed = normChannelId ? isSubscribed(normChannelId) : false;
  const liked = isLiked(id);
  const inWatchLater = isInWatchLater(id);

  function handleSubscribe() {
    if (!normChannelId) return; // Don't subscribe to unknown channels
    if (subscribed) unsubscribe(normChannelId);
    else subscribe({ id: normChannelId, name: normAuthor, thumbnail: normThumb || `https://i.ytimg.com/vi/${id}/hqdefault.jpg` });
  }

  function handleLike() {
    likeVideo({ id, title: normTitle, thumbnail: normThumb || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, author: normAuthor, channelId: normChannelId || '', views: video.views, duration: normDuration, isShort: video.isShort || false });
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: video.title, url: `https://www.youtube.com/watch?v=${id}` });
    } else {
      navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${id}`).then(() => alert('Link copied!'));
    }
  }

  // Akintus Page Recommendations filtering
  const relatedVideos = (related?.videos || []).filter(v => {
    if (v.id === id) return false;
    
    // Duration filter
    if (recFilterDur === '3-6 min') {
       const s = parseDuration(v.duration);
       if (s < 180 || s > 360) return false;
    }
    
    return true;
  }).slice(0, 50);

  const customSeek = (seconds) => {
    if (window.__yt_player && window.__yt_player.seekTo) {
      const cur = window.__yt_player.getCurrentTime();
      window.__yt_player.seekTo(cur + seconds, true);
    }
  };

  const handleSkipToNext = () => {
     if (relatedVideos.length > 0) {
       navigate(`/video/${relatedVideos[0].id}`, { state: { context: stateContext }});
     }
  };

  return (
    <div className={`yt-watch-page${cinemaMode ? ' yt-cinema-mode' : ''}`}>
      {/* Primary Column */}
      <div className="yt-watch-primary">
        {/* Player / Auth Gate */}
        <div className={`yt-watch-player-wrap${cinemaMode ? ' cinema' : ''}${isPiP ? ' floating-pip' : ''}`}>
          {!currentUser ? (
            <div className="yt-watch-auth-gate" style={{ width: '100%', height: '100%', background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" style={{ marginBottom: 16 }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" /></svg>
              <h2 style={{ fontSize: 24, marginBottom: 8 }}>Authentication Required</h2>
              <p style={{ color: '#aaa', marginBottom: 24 }}>You must log in to watch videos.</p>
              <button 
                onClick={() => navigate('/login')}
                style={{ padding: '12px 32px', background: 'var(--yt-red)', color: '#fff', border: 'none', borderRadius: 24, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' }}
              >
                Log In to Watch
              </button>
            </div>
          ) : playerStatus === 'error' ? (
            <div className="yt-watch-error-gate" style={{ width: '100%', height: '100%', background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', padding: 20, textAlign: 'center' }}>
              <svg viewBox="0 0 24 24" width="64" height="64" fill="#ff4444" style={{ marginBottom: 16 }}><path d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" /></svg>
              <h2 style={{ fontSize: 20, marginBottom: 8 }}>Video is taking too long to load.</h2>
              <p style={{ color: '#aaa', marginBottom: 24 }}>Please check your network or try another video.</p>
              <div style={{ display: 'flex', gap: 16 }}>
                <button onClick={() => window.location.reload()} style={{ padding: '10px 24px', background: '#333', color: '#fff', border: 'none', borderRadius: 20, cursor: 'pointer' }}>Retry</button>
                <button onClick={handleSkipToNext} style={{ padding: '10px 24px', background: 'var(--yt-red)', color: '#fff', border: 'none', borderRadius: 20, cursor: 'pointer' }}>Skip to Next</button>
              </div>
            </div>
          ) : (
            <div className="yt-watch-player" style={{ position: 'relative' }}>
              {/* Loading / Buffering overlay — hidden once playing */}
              {(playerStatus === 'loading' || playerStatus === 'buffering') && (
                <div style={{
                  position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none',
                  backgroundImage: `url(${normThumb})`, backgroundSize: 'cover', backgroundPosition: 'center',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                }}>
                  <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(20px)', backgroundColor: 'rgba(0,0,0,0.65)' }} />
                  <div className="skeleton-spinner" style={{ width: 56, height: 56, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--yt-red)', animation: 'spin 1s linear infinite', zIndex: 1 }} />
                  <div style={{ zIndex: 1, marginTop: 16, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                    {playerStatus === 'loading' ? 'Loading…' : 'Buffering…'}
                  </div>
                </div>
              )}
              <iframe
                key={id}
                id={`player-${id}`}
                src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&controls=1&origin=${window.location.origin}`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                onLoad={() => {
                  // Iframe loaded → advance from 'loading' to 'buffering' so overlay starts fading
                  setPlayerStatus(s => s === 'loading' ? 'buffering' : s);
                }}
                style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
              />
              {/* Custom Scrub Controls Overlay inside Player */}
              <div className="yt-custom-scrub-controls" style={{ position: 'absolute', bottom: 40, right: 20, zIndex: 10, display: 'flex', gap: 10, opacity: 0.1, transition: 'opacity 0.2s', padding: 8 }}>
                 <button onClick={() => customSeek(-5)} title="Rewind 5s" style={{ background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', padding: '6px 12px', borderRadius: 16, cursor: 'pointer', fontWeight: 'bold' }}>-5s</button>
                 <button onClick={() => customSeek(5)} title="Forward 5s" style={{ background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', padding: '6px 12px', borderRadius: 16, cursor: 'pointer', fontWeight: 'bold' }}>+5s</button>
                 <style>{`.yt-watch-player:hover .yt-custom-scrub-controls { opacity: 1 !important; }`}</style>
              </div>
            </div>
          )}
          {isPiP && (
            <button className="yt-action-btn" onClick={() => setIsPiP(false)} title="Close Miniplayer" style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.8)', color: 'white', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              X
            </button>
          )}
        </div>

        {/* Title */}
        <h1 className="yt-watch-title">{normTitle}</h1>

        {/* Channel row + Actions */}
        <div className="yt-watch-below-title">
          <div className="yt-watch-channel-row">
            {isValidChannel ? (
              <Link to={`/channel/${normChannelId}`} className="yt-watch-channel-avatar" title={normAuthor}>
                <div className="yt-watch-avatar-inner">{initial}</div>
              </Link>
            ) : (
              <div className="yt-watch-channel-avatar" style={{ cursor: 'default' }}>
                <div className="yt-watch-avatar-inner">{initial}</div>
              </div>
            )}
            <div className="yt-watch-channel-info">
              {isValidChannel ? (
                <Link to={`/channel/${normChannelId}`} className="yt-watch-channel-name">{normAuthor}</Link>
              ) : (
                <span className="yt-watch-channel-name" style={{ color: 'var(--yt-text)' }}>{normAuthor}</span>
              )}
              <div className="yt-watch-subs">{video.channel_subscribers || (isValidChannel ? 'Click to view channel' : '')}</div>
            </div>
            <button
              className={`yt-subscribe-btn${subscribed ? ' subscribed' : ''}${!isValidChannel ? ' disabled' : ''}`}
              onClick={handleSubscribe}
              disabled={!isValidChannel}
              id={`subscribe-${normChannelId || 'unknown'}`}
              title={isValidChannel ? (subscribed ? 'Unsubscribe' : 'Subscribe') : 'Channel not available'}
            >
              {subscribed ? (<><BellIcon />Subscribed</>) : 'Subscribe'}
            </button>
          </div>

          {/* Action buttons row */}
          <div className="yt-watch-actions" style={{ flexWrap: 'wrap' }}>
            {/* Like/Dislike */}
            <div className="yt-like-dislike-group">
              <button className={`yt-like-btn${liked ? ' liked' : ''}`} onClick={handleLike} id={`like-btn-${id}`} aria-label="Like">
                <ThumbUpIcon filled={liked} /><span>{formatNumber(video.likes)}</span>
              </button>
              <div className="yt-like-divider" />
              <button className="yt-dislike-btn" aria-label="Dislike"><ThumbDownIcon /></button>
            </div>

            <button className="yt-action-btn" onClick={handleShare} id="share-btn">
              <ShareIcon />Share
            </button>

            {/* Download */}
            <button
              className={`yt-action-btn${downloadStatus === 'done' ? ' active-btn' : ''}`}
              onClick={handleDownload}
              disabled={downloadStatus === 'downloading'}
              id={`download-btn-${id}`}
              title="Download video"
            >
              {downloadStatus === 'downloading' ? <SpinnerIcon /> : downloadStatus === 'done' ? <CheckIcon /> : <DownloadIcon />}
              {downloadStatus === 'downloading' ? 'Downloading...' : downloadStatus === 'done' ? 'Downloaded' : 'Download'}
            </button>

            {/* Watch Later / Save */}
            <button className={`yt-action-btn${inWatchLater ? ' active-btn' : ''}`} onClick={() => addToWatchLater({ id, title: normTitle, thumbnail: normThumb, author: normAuthor, duration: normDuration })} title="Quick add to Watch Later">
              {inWatchLater ? <CheckIcon /> : <WatchLaterIcon />} Watch Later
            </button>
            <button className="yt-action-btn" onClick={() => setShowPlaylistModal(true)} title="Save to playlist" id="save-btn">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M14 10H2v2h12v-2zm0-4H2v2h12V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2 16h8v-2H2v2z"/></svg> Save
            </button>

            {/* Cinema Mode */}
            <button className={`yt-action-btn${cinemaMode ? ' active-btn' : ''}`} onClick={() => setCinemaMode(c => !c)} title={cinemaMode ? 'Exit Cinema Mode' : 'Cinema Mode'}>
              <CinemaModeIcon active={cinemaMode} /> Cinema
            </button>

            {/* Miniplayer */}
            <button className={`yt-action-btn${isPiP ? ' active-btn' : ''}`} onClick={handlePiP} title="Miniplayer / Pop out">
              <PopOutIcon /> Miniplayer
            </button>

            {/* Custom Volume */}
            {/* <div className="yt-vol-group" onMouseEnter={handleVolumeHover} onMouseLeave={handleVolumeLeave} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button className="yt-action-btn yt-vol-trigger" title="Volume">
                {volume === 0 ? <VolumeMuteIcon /> : volume < 50 ? <VolumeDownIcon /> : <VolumeUpIcon />} Vol
              </button>
              <div className={`yt-volume-controls${showVolume ? ' visible' : ''}`} style={{ position: 'absolute', bottom: '110%', background: 'var(--yt-chip-bg)', padding: '8px 16px', borderRadius: 24, display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                <button className="yt-vol-btn" onClick={() => handleVolumeChange(Math.min(100, volume + 10))} title="Vol +"><VolumeUpIcon /></button>
                <div className="yt-vol-track" style={{ width: 100, height: 4, background: '#444', borderRadius: 2, cursor: 'pointer' }} onClick={(e) => { const rect = e.currentTarget.getBoundingClientRect(); handleVolumeChange(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))); }}>
                  <div className="yt-vol-fill" style={{ width: `${volume}%`, background: 'var(--yt-red)', height: '100%', borderRadius: 2 }} />
                </div>
                <button className="yt-vol-btn" onClick={() => handleVolumeChange(Math.max(0, volume - 10))} title="Vol -"><VolumeDownIcon /></button>
              </div>
            </div> */}

            {/* Equalizer */}
            <div style={{ position: 'relative' }}>
              <button
                className={`yt-action-btn${showEqualizer ? ' active-btn' : ''}`}
                onClick={() => { setShowEqualizer(e => !e); setShowTimer(false); }}
                title="Equalizer"
                id="eq-btn"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 9h4v2H3V9zm0 4h4v2H3v-2zm0-8h4v2H3V5zm0 12h4v2H3v-2zm6-8h6v2H9V9zm0 4h6v2H9v-2zm0-8h6v2H9V5zm0 12h6v2H9v-2zm8-8h4v2h-4V9zm0 4h4v2h-4v-2zm0-8h4v2h-4V5zm0 12h4v2h-4v-2z"/></svg>
                EQ
              </button>
              {showEqualizer && (
                <div style={{
                  position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)',
                  background: 'var(--yt-chip-bg)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 16, padding: 20, zIndex: 999, minWidth: 240,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
                }}>
                  <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14, textAlign: 'center' }}>Equalizer</div>
                  {[['bass', 'Bass'], ['mid', 'Mid'], ['treble', 'Treble']].map(([key, label]) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <span style={{ width: 52, fontSize: 13, color: 'var(--yt-text-secondary)' }}>{label}</span>
                      <input
                        type="range"
                        min="-10" max="10" step="1"
                        value={eqBands[key]}
                        onChange={e => setEqBands(b => ({ ...b, [key]: Number(e.target.value) }))}
                        style={{ flex: 1, accentColor: 'var(--yt-red)' }}
                      />
                      <span style={{ width: 28, fontSize: 13, textAlign: 'right', color: eqBands[key] > 0 ? '#4caf50' : eqBands[key] < 0 ? '#ff5252' : 'var(--yt-text-secondary)' }}>
                        {eqBands[key] > 0 ? `+${eqBands[key]}` : eqBands[key]}
                      </span>
                    </div>
                  ))}
                  <button
                    onClick={() => setEqBands({ bass: 0, mid: 0, treble: 0 })}
                    style={{ width: '100%', marginTop: 8, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'var(--yt-text)', padding: '8px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            {/* Sleep Timer */}
            <div style={{ position: 'relative' }}>
              <button
                className={`yt-action-btn${timerActive ? ' active-btn' : ''}`}
                onClick={() => { setShowTimer(t => !t); setShowEqualizer(false); }}
                title="Sleep Timer"
                id="timer-btn"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>
                {timerActive && timerLeft !== null ? `${timerLeft}m` : 'Timer'}
              </button>
              {showTimer && (
                <div style={{
                  position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)',
                  background: 'var(--yt-chip-bg)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 16, padding: 20, zIndex: 999, minWidth: 220,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
                }}>
                  <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14, textAlign: 'center' }}>Sleep Timer</div>
                  {timerActive ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--yt-red)', marginBottom: 12 }}>{timerLeft}m</div>
                      <p style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginBottom: 16 }}>Pausing in {timerLeft} minutes</p>
                      <button
                        onClick={() => { setTimerActive(false); setTimerLeft(null); clearInterval(timerIntervalRef.current); }}
                        style={{ background: 'var(--yt-red)', border: 'none', color: '#fff', padding: '8px 20px', borderRadius: 20, cursor: 'pointer', fontWeight: 600 }}
                      >Cancel Timer</button>
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                        {[15, 30, 45, 60, 90, 120].map(m => (
                          <button
                            key={m}
                            onClick={() => setTimerMinutes(m)}
                            style={{
                              padding: '8px', borderRadius: 10, border: timerMinutes === m ? '2px solid var(--yt-red)' : '1px solid rgba(255,255,255,0.1)',
                              background: timerMinutes === m ? 'rgba(255,0,0,0.15)' : 'transparent',
                              color: 'var(--yt-text)', cursor: 'pointer', fontSize: 13, fontWeight: timerMinutes === m ? 700 : 400
                            }}
                          >{m}m</button>
                        ))}
                      </div>
                      <button
                        onClick={() => { setTimerLeft(timerMinutes); setTimerActive(true); setShowTimer(false); }}
                        style={{ width: '100%', background: 'var(--yt-red)', border: 'none', color: '#fff', padding: '10px', borderRadius: 20, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}
                      >Start {timerMinutes}m Timer</button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button className="yt-action-btn" onClick={() => {}} id="more-btn">
              <MoreHorizIcon />
            </button>
          </div>
        </div>

        {showPlaylistModal && (
          <PlaylistModal
            video={{ id, title: normTitle, thumbnail: normThumb || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, author: normAuthor, channelId: normChannelId || '', views: video.views, duration: normDuration, isShort: video.isShort || false }}
            onClose={() => setShowPlaylistModal(false)}
          />
        )}

        {/* Description */}
        <div 
          className={`yt-watch-description-box${showDesc ? ' expanded' : ''}`} 
          onClick={() => setShowDesc(p => !p)} 
          id="description-box"
          style={isMobile && !showDesc ? { maxHeight: '4.5em', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' } : {}}
        >
          <div className="yt-watch-desc-meta">
            <span>{formatNumber(video.views)} views</span>
            <span>{video.publishedAt || ''}</span>
          </div>
          <div className={`yt-watch-desc-text${showDesc ? ' show' : ''}`}>
            {typeof video.description === 'string' 
              ? (video.description || 'No description available.') 
              : (video.description?.text || video.description?.runs?.map(r => r.text).join('') || 'No description available.')
            }
          </div>
          <div className="yt-watch-desc-toggle" style={{ marginTop: 8 }}>
            {showDesc ? 'Show less' : 'Read more'}
          </div>
        </div>
        {/* Comments — show 2 by default, View All expands */}
        {!cinemaMode && (
          <div className="yt-watch-comments-section" id="comments-section">
            <div className="yt-comments-header">
              <h2 className="yt-comments-count">{sortedComments.length ? `${sortedComments.length} Comments` : 'Comments'}</h2>
              <button 
                className="yt-action-btn" 
                style={{ gap: 6 }}
                onClick={() => setCommentSort(prev => prev === 'top' ? 'newest' : 'top')}
              >
                <SortIcon />Sort: {commentSort === 'top' ? 'Top' : 'Newest'}
              </button>
            </div>
            <div className="yt-add-comment">
              <div className="yt-comment-avatar-self"><div className="yt-comment-avatar-inner">{currentUser?.displayName?.[0]?.toUpperCase() || 'Y'}</div></div>
              <div className="yt-add-comment-input-wrap">
                <input
                  className="yt-add-comment-input"
                  placeholder="Add a comment..."
                  value={commentInput}
                  onChange={e => setCommentInput(e.target.value)}
                  onFocus={() => setShowCommentActions(true)}
                />
                {showCommentActions && (
                  <div className="yt-comment-actions">
                    <button className="yt-comment-cancel" onClick={() => { setShowCommentActions(false); setCommentInput(''); }}>Cancel</button>
                    <button className="yt-comment-submit" disabled={!commentInput.trim()}>Comment</button>
                  </div>
                )}
              </div>
            </div>
            {cLoading && <VideoGridSkeleton count={2} />}
            {/* Show only 2 comments by default */}
            {(isCommentsExpanded ? sortedComments : sortedComments.slice(0, 2)).map(c => <CommentCard key={c.id} comment={c} />)}
            {!isCommentsExpanded && sortedComments.length > 2 && (
              <button 
                className="yt-action-btn" 
                style={{ width: '100%', justifyContent: 'center', marginTop: 12, background: 'var(--yt-chip-bg)', padding: '12px' }}
                onClick={() => setIsCommentsExpanded(true)}
                id="view-all-comments-btn"
              >
                View all {sortedComments.length} comments
              </button>
            )}
            {!cLoading && !sortedComments.length && (
              <p style={{ color: 'var(--yt-text-secondary)', padding: '16px 0' }}>No comments available</p>
            )}
          </div>
        )}
      </div>

      {/* Secondary Column — UP NEXT */}
      <div className="yt-watch-secondary">
        <h3 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 16px 12px', color: 'var(--yt-text)' }}>Up Next</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rLoading ? <VideoGridSkeleton count={5} /> : rawRelatedVideos.filter(v => (parseDuration(v.duration) >= 180 || stateContext) && v.id !== id).slice(0, 30).map((v, i) => (
            <div key={`nx-${v.id}-${i}`} onClick={() => { navigate(`/video/${v.id}`, { state: { context: stateContext } }); window.scrollTo(0,0); }} style={{ display: 'flex', gap: 12, cursor: 'pointer', alignItems: 'center', padding: '8px 12px', borderRadius: 12, transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background='var(--yt-chip-bg)'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
              <img src={v.thumbnail || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} style={{ width: 120, height: 68, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} alt="" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{v.title}</div>
                <div style={{ color: '#aaa', fontSize: 12, marginTop: 4 }}>{v.author}</div>
                <div style={{ fontSize: 12, color: '#aaa' }}>{v.duration}</div>
              </div>
            </div>
          ))}
          {!rLoading && rawRelatedVideos.length === 0 && <p style={{ color: 'var(--yt-text-secondary)', paddingLeft: 12 }}>No related videos</p>}
        </div>
      </div>
    </div>
  );
}

// Left old related card code just in case, but unused mapping above replaced with inline flex
function RelatedVideoCard({ video }) {
  const navigate = useNavigate();
  function formatViews(views) {
    if (!views) return '';
    const str = String(views).replace(/[^0-9]/g, '');
    const n = parseInt(str, 10);
    if (isNaN(n)) return views;
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M views';
    if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K views';
    return n + ' views';
  }
  return (
    <div className="yt-related-card" onClick={() => navigate(`/video/${video.id}`)}>
      <div className="yt-related-thumb-wrap">
        {video.thumbnail ? (
          <img src={video.thumbnail} alt={video.title} loading="lazy" className="yt-related-thumb" />
        ) : <div className="yt-related-thumb-placeholder" />}
        {video.duration && <span className="yt-video-duration">{video.duration}</span>}
      </div>
      <div className="yt-related-info">
        <div className="yt-related-title">{video.title}</div>
        <div className="yt-related-channel">{video.author}</div>
        <div className="yt-related-stats">
          {formatViews(video.views)}{video.views && video.publishedAt ? ' • ' : ''}{video.publishedAt || ''}
        </div>
      </div>
    </div>
  );
}

function formatMs(ms) {
  if (!ms) return '0:00';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function ThumbUpIcon({ filled }) {
  return filled ? (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L23 10z" /></svg>
  );
}
function ThumbDownIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ transform: 'rotate(180deg)' }}><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L23 10z" /></svg>; }
function ShareIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" /></svg>; }
function WatchLaterIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M23 3H1v18h22V3zm-2 16H3V5h18v14zm-7-9h-2V7h-2v5h4v-2z" /></svg>; }
function CheckIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>; }
function MoreHorizIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" /></svg>; }
function BellIcon() { return <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" /></svg>; }
function TranscriptIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M21 6H3V5h18v1zm-6 5H3v1h12v-1zm-6 6H3v1h6v-1z" /></svg>; }
function SortIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z" /></svg>; }
function CinemaModeIcon({ active }) {
  return active ? (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 6H5c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 10H5V8h14v8z" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14z" /></svg>
  );
}
function PopOutIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 11H7.83l4.88-4.88c.39-.39.39-1.03 0-1.42-.39-.39-1.02-.39-1.41 0l-6.59 6.59c-.39.39-.39 1.02 0 1.41l6.59 6.59c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41L7.83 13H19c.55 0 1-.45 1-1s-.45-1-1-1zm1-8H4c-1.1 0-2 .9-2 2v4c0 .55.45 1 1 1s1-.45 1-1V6h16v12H5v-1c0-.55-.45-1-1-1s-1 .45-1 1v2c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" /></svg>; }
function GearIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z" /></svg>; }
function VolumeUpIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" /></svg>; }
function VolumeDownIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" /></svg>; }
function VolumeMuteIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" /></svg>; }
function DownloadIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>; }
function SubtitleIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12zM6 10h2v2H6zm0 4h8v2H6zm10 0h2v2h-2zm-6-4h8v2h-8z" /></svg>; }
function QualityIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14H8V7h2v10zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" /></svg>; }
function SpeedIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.27-8.1-8.1 5.27a2 2 0 0 0 0 2.83z" /></svg>; }
function LoopIcon() { return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" /></svg>; }
function SpinnerIcon() { return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ animation: 'spin 1s linear infinite' }}><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" /></svg>; }
