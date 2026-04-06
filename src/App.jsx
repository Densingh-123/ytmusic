import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Search from './pages/Search';
import VideoDetail from './pages/VideoDetail';
import Channel from './pages/Channel';
import Playlist from './pages/Playlist';
import Shorts from './pages/Shorts';
import Subscriptions from './pages/Subscriptions';
import Profile from './pages/Profile';
import History from './pages/History';
import Playlists from './pages/Playlists';
import YourVideos from './pages/YourVideos';
import WatchLater from './pages/WatchLater';
import LikedVideos from './pages/LikedVideos';
import Trending from './pages/Trending';
import Music from './pages/Music';
import Gaming from './pages/Gaming';
import News from './pages/News';
import Films from './pages/Films';
import Live from './pages/Live';
import Sports from './pages/Sports';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';
import DownloadsPage from './pages/DownloadsPage';
import Sidebar from './components/Sidebar';
import FeedGeneric from './pages/FeedGeneric';
import AnimatedBackground from './components/AnimatedBackground';
import BlendPage from './pages/BlendPage';
import CollaborationHubPage from './pages/CollaborationHubPage';
import CollabDetailPage from './pages/CollabDetailPage';
import StatsPage from './pages/StatsPage';
import ThemesPage from './pages/ThemesPage';
import LibraryPage from './pages/LibraryPage';
import { AuthProvider } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { PlayerProvider } from './context/PlayerContext';
import ProtectedRoute from './components/ProtectedRoute';

function ScrollRestoration() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function RouteTransitionLoader() {
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [location.pathname]);
  
  if (!loading) return null;
  return <div className="top-progress-bar" />;
}

function ScrollTopBtn() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const handler = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);
  if (!visible) return null;
  return (
    <button
      className="scroll-top-btn"
      id="scroll-top-btn"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
    >
      ↑
    </button>
  );
}

function NotFound() {
  return (
    <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--yt-text)' }}>
      <div style={{ fontSize: 80, marginBottom: 24 }}></div>
      <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12 }}>This page isn't available</h2>
      <p style={{ color: 'var(--yt-text-secondary)', marginBottom: 24 }}>Sorry about that. Try searching for something else.</p>
      <a href="/" style={{ display: 'inline-block', padding: '10px 20px', border: '1px solid var(--yt-border)', borderRadius: 20, color: 'var(--yt-text)', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
        Go to Home
      </a>
    </div>
  );
}

function GlobalMiniPlayer() {
  const { miniPlayerVideo, setMiniPlayerVideo } = useApp();
  const navigate = useNavigate();
  const [pos, setPos] = useState({ x: 24, y: 24 });
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const dragStartInfo = useRef(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    // Sync with global playing state if possible
    setIsPlaying(true);
  }, [miniPlayerVideo]);

  if (!miniPlayerVideo) return null;

  const handlePointerDown = (e) => {
    if (e.target.closest('.mini-player-controls')) return;
    e.target.setPointerCapture(e.pointerId);
    dragStartInfo.current = { startX: e.clientX, startY: e.clientY, initPosX: pos.x, initPosY: pos.y };
    setIsDragging(false);
  };

  const handlePointerMove = (e) => {
    if (!dragStartInfo.current) return;
    const dx = dragStartInfo.current.startX - e.clientX;
    const dy = dragStartInfo.current.startY - e.clientY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) setIsDragging(true);
    
    // Bounds check
    const newX = Math.max(0, Math.min(window.innerWidth - 360, dragStartInfo.current.initPosX + dx));
    const newY = Math.max(0, Math.min(window.innerHeight - 200, dragStartInfo.current.initPosY + dy));
    setPos({ x: newX, y: newY });
  };

  const handlePointerUp = (e) => {
    if (dragStartInfo.current) {
      e.target.releasePointerCapture(e.pointerId);
      dragStartInfo.current = null;
    }
    setTimeout(() => setIsDragging(false), 50);
  };

  const togglePlay = (e) => {
    e.stopPropagation();
    const command = isPlaying ? 'pauseVideo' : 'playVideo';
    iframeRef.current?.contentWindow.postMessage(JSON.stringify({ event: 'command', func: command, args: [] }), '*');
    setIsPlaying(!isPlaying);
  };

  const jump = (e, sec) => {
    e.stopPropagation();
    iframeRef.current?.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'seekTo', args: [window.__yt_current_time + sec, true] }), '*');
  };

  return (
    <div
      className="global-mini-player"
      style={{
        position: 'fixed', bottom: pos.y, right: pos.x,
        width: 'clamp(280px, 30vw, 400px)',
        aspectRatio: '16/9',
        background: '#000', borderRadius: 12, overflow: 'hidden', zIndex: 9999,
        boxShadow: '0 12px 40px rgba(0,0,0,0.6)', border: '1px solid var(--yt-glass-border)',
        transition: isDragging ? 'none' : 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
        cursor: isDragging ? 'grabbing' : 'default'
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <iframe
        ref={iframeRef}
        src={`https://www.youtube.com/embed/${miniPlayerVideo.id}?autoplay=1&start=${miniPlayerVideo.start || 0}&rel=0&controls=0&enablejsapi=1&modestbranding=1`}
        width="100%" height="100%" frameBorder="0" allow="autoplay; encrypted-media"
        style={{ pointerEvents: 'none' }}
      />
      
      {/* Click layer to go to video page */}
      <div 
        style={{ position: 'absolute', inset: 0, zIndex: 5 }}
        onClick={() => { if (!isDragging) { navigate(`/video/${miniPlayerVideo.id}`); setMiniPlayerVideo(null); } }}
      />

      {/* Controls Overlay */}
      <div className="mini-player-controls" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: isDragging ? 0 : 1, transition: 'opacity 0.2s', zIndex: 10, pointerEvents: 'auto' }}>
        <button onClick={(e) => jump(e, -10)} className="mp-control-btn" title="Back 10s">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="white"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>
        </button>
        <button onClick={togglePlay} className="mp-play-btn" style={{ background: 'white', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {isPlaying ? (
             <svg viewBox="0 0 24 24" width="24" height="24" fill="black"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          ) : (
             <svg viewBox="0 0 24 24" width="24" height="24" fill="black"><path d="M8 5v14l11-7z"/></svg>
          )}
        </button>
        <button onClick={(e) => jump(e, 10)} className="mp-control-btn" title="Forward 10s">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="white"><path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/></svg>
        </button>
      </div>

      {/* Expand button */}
      <button 
        onClick={(e) => { e.stopPropagation(); navigate(`/video/${miniPlayerVideo.id}`); setMiniPlayerVideo(null); }}
        style={{ position: 'absolute', top: 8, right: 40, width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.8)', color: '#fff', border: 'none', cursor: 'pointer', zIndex: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        title="Expand"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="white"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
      </button>

      <button 
        onClick={(e) => { e.stopPropagation(); setMiniPlayerVideo(null); }}
        style={{ position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.8)', color: '#fff', border: 'none', cursor: 'pointer', zIndex: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
      >
        ✕
      </button>
    </div>
  );
}


function GlobalKeyboardControls() {
  const location = useLocation();
  const isVideoPage = location.pathname.startsWith('/video');
  
  useEffect(() => {
    const handleKey = (e) => {
      // Only trigger if not typing in an input
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      
      if (e.code === 'Space') {
        e.preventDefault();
        const player = document.querySelector('iframe[id^="player-"]');
        if (player) {
          if (window.__yt_player && window.__yt_player.getPlayerState) {
            const state = window.__yt_player.getPlayerState();
            if (state === 1) window.__yt_player.pauseVideo();
            else window.__yt_player.playVideo();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isVideoPage]);

  return null;
}



function Layout() {
  const location = useLocation();
  const isVideoPage = location.pathname.startsWith('/video');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const [sidebarMode, setSidebarMode] = useState((isVideoPage || isMobile) ? 'mini' : 'full');
  const [hasManuallyToggled, setHasManuallyToggled] = useState(false);

  useEffect(() => {
    if (!hasManuallyToggled) {
      setSidebarMode((isVideoPage || isMobile) ? 'mini' : 'full');
    }
  }, [isVideoPage, isMobile, hasManuallyToggled]);

  useEffect(() => {
    setHasManuallyToggled(false);
  }, [location.pathname]);

  function toggleSidebar() {
    setHasManuallyToggled(true);
    setSidebarMode(m => m === 'full' ? 'mini' : 'full');
  }

  return (
    <AuthProvider>
      <AppProvider>
        <PlayerProvider>
          <GlobalKeyboardControls />
          <AnimatedBackground />
          <div className="yt-app">
            <RouteTransitionLoader />
            <Navbar onMenuClick={toggleSidebar} />
            <div className="yt-main-wrap">
              <Sidebar mode={sidebarMode} />
              <main className={`yt-content ${sidebarMode === 'mini' ? 'mini-sidebar' : ''}`} id="main-content">
                <ScrollRestoration />
                <Routes key={location.pathname}>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/" element={<Home />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/video/:id" element={<VideoDetail />} />
                  <Route path="/channel/:id" element={<Channel />} />
                  <Route path="/playlist/:id" element={<Playlist />} />
                  
                  {/* Social & Music Overhaul Routes */}
                  <Route path="/blend" element={<BlendPage />} />
                  <Route path="/blend/:partnerId" element={<BlendPage />} />
                  <Route path="/collab" element={<CollaborationHubPage />} />
                  <Route path="/collab/:id" element={<CollabDetailPage />} />
                  <Route path="/stats" element={<StatsPage />} />
                  <Route path="/themes" element={<ThemesPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/feed/downloads" element={<DownloadsPage />} />

                  {/* Explore Pages */}
                  <Route path="/feed/music" element={<Music />} />
                  <Route path="/feed/gaming" element={<Gaming />} />
                  <Route path="/feed/news" element={<News />} />
                  <Route path="/feed/films" element={<Films />} />
                  <Route path="/feed/live" element={<Live />} />
                  <Route path="/feed/sports" element={<Sports />} />
                  <Route path="/feed/region" element={<FeedGeneric title="Regional Content" queryType="region" />} />
                  <Route path="/feed/blocks" element={<FeedGeneric title="Top Picks" queryType="blocks" />} />
                  <Route path="/artists" element={<FeedGeneric title="Artists" queryType="artists" />} />
                  <Route path="/stories" element={<FeedGeneric title="Stories" queryType="stories" />} />
                  <Route path="/podcasts" element={<FeedGeneric title="Podcasts" queryType="podcasts" />} />
                  <Route path="/movies" element={<Films />} />
                  <Route path="/blogs" element={<FeedGeneric title="Blogs" queryType="blogs" />} />
                  
                  {/* Legacy Routes */}
                  
                  {/* Legacy/Other Routes */}
                  <Route path="/shorts" element={<Shorts />} />
                  <Route path="/feed/subscriptions" element={<Subscriptions />} />
                  <Route path="/feed/history" element={<History />} />
                  <Route path="/feed/watch_later" element={<WatchLater />} />
                  <Route path="/feed/liked" element={<LikedVideos />} />
                  <Route path="/you" element={<Profile />} />
                  <Route path="/feed/trending" element={<Trending />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
            <ScrollTopBtn />
            <GlobalMiniPlayer />
          </div>
        </PlayerProvider>
      </AppProvider>
    </AuthProvider>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
