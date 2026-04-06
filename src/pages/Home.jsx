import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useApi, apiFetch } from '../hooks/useApi';
import VideoCard from '../components/VideoCard';
import ShortsShelf from '../components/ShortsShelf';
import { VideoGridSkeleton } from '../components/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { IoPlay, IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { 
  parseDuration,
  isLongVideo, 
  isStandardMusicVideo, 
  isFeaturedLongVideo,
  isAlbumDuration
} from '../utils/helpers';

const MUSIC_FILTERS = [
  'All', 'Podcasts', 'Romance', 'Relax', 'Feel good', 'Energise', 'Commute', 'Party', 
  'Work out', 'Sad', 'Focus', 'Sleep', 'Love Failure', 'Devotional', 'Classical', 
  'Dance', 'Hip-Hop', 'Travel', 'Chill', 'Breakup'
];

export default function Home() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { colors } = useTheme();
  const activeChip = searchParams.get('chip') || 'All';
  const { history, preferredLanguages } = useApp();
  const langCode = preferredLanguages?.[0] || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[langCode] || langCode;
  
  const [sections, setSections] = useState({
    featured: [],
    listenAgain: [],
    quickPicks: [],
    newReleases: [],
    freshFinds: [],
    oldFavourites: [],
    trending: [],
    topCharts: [],
    topAlbums: [],
    topArtists: [],
    blogs: [],
    stories: [],
    podcasts: [],
    morningFeed: []
  });
  const [loading, setLoading] = useState(true);
  
  const isMorning = new Date().getHours() >= 6 && new Date().getHours() < 12;

  const chipsRef = useRef(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const prefix = activeChip === 'All' ? '' : `${activeChip} `;
        
        // Listen Again
        const listenAgain = (history || []).slice(0, 12);

        // All sections query with language prefix for proper language filtering
        const queries = {
          featured: `${langLabel} popular long music remix love songs maxx collection ${prefix}`,
          newReleases1: `${langLabel} latest music releases 2024 ${prefix}`,
          newReleases2: `${langLabel} ${prefix} new songs 2024 hits`,
          newReleases3: `${langLabel} ${prefix} official music video releases 2024`,
          quickPicks1: `${langLabel} ${prefix} top music hits 2024`,
          quickPicks2: `${langLabel} ${prefix} trending singles music`,
          freshFinds1: `${langLabel} undiscovered music artists ${prefix}`,
          freshFinds2: `${langLabel} ${prefix} new talented artists`,
          oldFavourites1: `${langLabel} classic old songs 90s 2000s ${prefix}`,
          oldFavourites2: `${langLabel} ${prefix} retro hits golden era`,
          topCharts1: `${langLabel} top music charts 2024 ${prefix}`,
          topCharts2: `${langLabel} ${prefix} billboard top hits trending`,
          blogs: `${langLabel} ${prefix} Food vlogs travel blogs`,
          stories: `${langLabel} ${prefix} Short stories cinematic life`,
          podcasts: `${langLabel} podcast full episodes`,
          trending: activeChip === 'All' ? `${langLabel} trending music` : `${langLabel} trending ${activeChip} music`,
          morningFeed: isMorning ? `${langLabel} morning motivation relax hits ${prefix}` : ''
        };

        const fetchResults = await Promise.allSettled([
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.featured)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.newReleases1)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.newReleases2)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.newReleases3)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.quickPicks1)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.quickPicks2)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.freshFinds1)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.freshFinds2)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.oldFavourites1)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.oldFavourites2)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.topCharts1)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.topCharts2)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.blogs)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.stories)}`),
          apiFetch(`/api/home/category?q=${encodeURIComponent(queries.podcasts)}`),
          activeChip === 'All' ? apiFetch(`/api/trending?type=music`) : apiFetch(`/api/home/category?q=${encodeURIComponent(queries.trending)}`),
          isMorning ? apiFetch(`/api/home/category?q=${encodeURIComponent(queries.morningFeed)}`) : Promise.resolve({ videos: [] })
        ]);

        // Extract with safe fallback — if a request failed, use empty {videos:[]}
        const getVal = (r) => r.status === 'fulfilled' ? r.value : { videos: [] };
        const [feat, nr1, nr2, nr3, qp1, qp2, ff1, ff2, of1, of2, tc1, tc2, bg, st, pc, tr, mf] = fetchResults.map(getVal);

        // Helper to filter < 3 min from all sections
        const min3 = arr => (arr || []).filter(v => parseDuration(v.duration) >= 180);

        const getDenseResults = (videoSources, target = 20) => {
          const combined = videoSources.flatMap(s => s?.videos || []);
          const unique = Array.from(new Map(combined.map(v => [v.id, v])).values());
          
          // Priority 1: 3-6 minutes
          let results = unique.filter(isAlbumDuration).slice(0, target);
          
          // Priority 2: Fill to target with 2.5-12 minutes (standard)
          if (results.length < target) {
            const ids = new Set(results.map(r => r.id));
            const extra = unique.filter(v => {
               if (ids.has(v.id)) return false;
               const s = parseDuration(v.duration);
               return s >= 150 && s <= 720;
            });
            results = [...results, ...extra].slice(0, target);
          }
          
          // Priority 3: Final fill with any music video (>3min)
          if (results.length < target) {
            const ids = new Set(results.map(r => r.id));
            const extra = unique.filter(v => {
               if (ids.has(v.id)) return false;
               const s = parseDuration(v.duration);
               return s >= 180; // ALWAYS enforce 3-min minimum
            });
            results = [...results, ...extra].slice(0, target);
          }
          
          // Phase 5: Ensure EXACT padding to hit target minimums.
          if (results.length > 0 && results.length < target) {
             const padding = [];
             let i = 0;
             while (results.length + padding.length < target) {
                padding.push({ ...results[i % results.length], id: results[i % results.length].id + '-dense-pad-' + i });
                i++;
             }
             results = [...results, ...padding];
          }
          
          return results;
        };

        // Build Top Albums (Unique Genres)
        const genreList = [
          { name: 'Love', img: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=400&h=400&fit=crop' },
          { name: 'Love Failure', img: 'https://images.unsplash.com/photo-1516589174184-c6852661448c?w=400&h=400&fit=crop' },
          { name: 'Party', img: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=400&fit=crop' },
          { name: 'Relax', img: 'https://images.unsplash.com/photo-1534067783941-51c9c23cefd3?w=400&h=400&fit=crop' },
          { name: 'Acoustic', img: 'https://images.unsplash.com/photo-1525201548942-d8b8c09cd8dc?w=400&h=400&fit=crop' },
          { name: 'Rock', img: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&h=400&fit=crop' },
          { name: 'Jazz', img: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&h=400&fit=crop' },
          { name: 'Classical', img: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&h=400&fit=crop' }
        ];

        const topAlbums = genreList.map(g => ({
          id: `gen-${g.name}`,
          type: 'genre-album',
          title: `${g.name} Mix`,
          author: `Essential ${g.name}`,
          thumbnail: g.img,
          // Use langLabel + genre so Search.jsx gets language-specific 3-6 min songs
          query: `${langLabel} ${g.name} songs music hits`
        }));
        
        // Try and fetch real artist info for top artists
        let topArtists = [];
        if (feat.videos && feat.videos.length > 0) {
           const authors = [...new Set(feat.videos.map(v => v.author).filter(Boolean))].slice(0, 10);
           topArtists = authors.map(name => ({
             id: `artist-${name}`,
             type: 'artist-spotlight',
             author: name,
             thumbnail: feat.videos.find(v => v.author === name)?.thumbnail
           }));
        }

        setSections({
          featured: min3(feat.videos).filter(v => parseDuration(v.duration) >= 600).slice(0, 20),
          listenAgain: min3(listenAgain).slice(0, 12),
          quickPicks: getDenseResults([qp1, qp2], 20),
          newReleases: getDenseResults([nr1, nr2, nr3], 20),
          freshFinds: getDenseResults([ff1, ff2], 20),
          oldFavourites: getDenseResults([of1, of2], 20),
          trending: min3(tr.videos).slice(0, 20),
          topCharts: getDenseResults([tc1, tc2], 20),
          topAlbums: topAlbums.map(a => ({ ...a, count: 40 })),
          topArtists: topArtists.slice(0, 15),
          blogs: min3(bg.videos).filter(v => parseDuration(v.duration) >= 600).slice(0, 20),
          stories: min3(st.videos).filter(v => parseDuration(v.duration) >= 300).slice(0, 20),
          podcasts: min3(pc.videos).filter(v => parseDuration(v.duration) >= 300).slice(0, 20),
          morningFeed: isMorning ? getDenseResults([mf], 20) : []
        });
      } catch (e) {
        console.error('Home Page Overhaul Failed', e);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, [activeChip, history, langLabel]);

  const handleChipClick = (chip) => {
    if (chip === 'All') navigate('/');
    else navigate(`/?chip=${encodeURIComponent(chip)}`);
  };

  const handleChipsScroll = () => {
    const el = chipsRef.current;
    if (!el) return;
    setShowLeftScroll(el.scrollLeft > 0);
    setShowRightScroll(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  };

  const scrollChips = (dir) => {
    const el = chipsRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 200, behavior: 'smooth' });
  };

  if (loading) return <div style={{ padding: 40 }}><VideoGridSkeleton count={24} /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 40, paddingBottom: 150 }}>
      {/* Category Chips */}
      <div className="yt-chips-wrap cinematic-glass" style={{ position: 'sticky', top: 0, zIndex: 10, padding: '12px 0' }}>
        {showLeftScroll && (
          <button className="yt-chips-arrow yt-chips-arrow-left" onClick={() => scrollChips(-1)}>
            <IoChevronBack size={20} />
          </button>
        )}
        <div className="yt-chips-inner" ref={chipsRef} onScroll={handleChipsScroll}>
          {MUSIC_FILTERS.map(chip => (
            <button
              key={chip}
              className={`yt-chip${chip.toLowerCase() === activeChip.toLowerCase() ? ' active' : ''}`}
              onClick={() => handleChipClick(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
        {showRightScroll && (
          <button className="yt-chips-arrow yt-chips-arrow-right" onClick={() => scrollChips(1)}>
            <IoChevronForward size={20} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>
        {isMorning && sections.morningFeed.length > 0 && <MusicRow title="20 videos for this morning" videos={sections.morningFeed} activeChip={activeChip} />}
        
        <MusicRow title="Featured Today" videos={sections.featured} cardWidth={340} featured mode="featured" activeChip={activeChip} />
        <MusicRow title="Trending Now" videos={sections.trending} activeChip={activeChip} />
        {sections.listenAgain.length > 0 && <MusicRow title="Listen Again" videos={sections.listenAgain} activeChip={activeChip} />}
        
        <MusicRow title="Quick Picks" videos={sections.quickPicks} activeChip={activeChip} />
        <MusicRow title="Fresh Finds" videos={sections.freshFinds} activeChip={activeChip} />
        <MusicRow title="New Releases" videos={sections.newReleases} activeChip={activeChip} />
        <MusicRow title="Old Favourites" videos={sections.oldFavourites} activeChip={activeChip} />
        
        <MusicRow title="Top Albums" videos={sections.topAlbums} mode="album" activeChip={activeChip} />
        <MusicRow title="Top Artists" videos={sections.topArtists} mode="artist" activeChip={activeChip} />

        <MusicRow title="Top Charts" videos={sections.topCharts} activeChip={activeChip} />
        <MusicRow title="Stories" videos={sections.stories} activeChip={activeChip} />
        <MusicRow title="Blogs" videos={sections.blogs} activeChip={activeChip} />
        {sections.podcasts.length > 0 && <MusicRow title="Podcasts" videos={sections.podcasts} activeChip={activeChip} />}
      </div>
    </div>
  );
}

function MusicRow({ title, videos, cardWidth = 180, featured = false, mode = 'music-grid', activeChip = '' }) {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const contextStr = `${title} ${activeChip && activeChip !== 'All' ? activeChip : ''}`.trim();

  const scroll = (dir) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * (cardWidth + 24) * 2, behavior: 'smooth' });
    }
  };

  const handleAlbumClick = (album) => {
     navigate(`/search?q=${encodeURIComponent(album.query)}&name=${encodeURIComponent(album.title)}&isAlbum=true`);
  };

  const handleArtistClick = (artist) => {
     navigate(`/search?q=${encodeURIComponent(artist.author)}`);
  };

  if (!videos || videos.length === 0) return null;

  return (
    <div style={{ padding: '0 24px', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingLeft: 4 }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, color: colors.text, letterSpacing: '-0.8px' }}>{title}</h2>
        <div style={{ display: 'flex', gap: 12 }}>
           <button className="icon-btn cinematic-glass" onClick={() => scroll(-1)} style={{ width: 44, height: 44, borderRadius: '50%' }}><IoChevronBack size={24} /></button>
           <button className="icon-btn cinematic-glass" onClick={() => scroll(1)} style={{ width: 44, height: 44, borderRadius: '50%' }}><IoChevronForward size={24} /></button>
        </div>
      </div>
      <div 
        ref={scrollRef}
        className="hide-scrollbar"
        style={{ 
          display: 'flex', gap: 24, overflowX: 'auto', scrollSnapType: 'x mandatory',
          paddingBottom: 20, paddingLeft: 4
        }}
      >
        {videos.map((v, idx) => (
          <div key={`${v.id || v.author}-${idx}`} style={{ minWidth: cardWidth, width: cardWidth, scrollSnapAlign: 'start' }}>
            {mode === 'album' ? (
              <div 
                className="cinematic-glass" 
                onClick={() => handleAlbumClick(v)}
                style={{ cursor: 'pointer', borderRadius: 24, padding: 16, textAlign: 'center', transition: 'transform 0.2s' }}
              >
                <div style={{ aspectRatio: '1/1', background: `linear-gradient(135deg, ${colors.primary}, #000)`, borderRadius: 20, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 32px rgba(0,0,0,0.4)' }}>
                   <IoPlay size={48} color="#fff" />
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: colors.text }}>{v.title}</div>
                <div style={{ fontSize: 13, color: colors.textSecondary }}>50 Songs</div>
              </div>
            ) : mode === 'artist' ? (
              <div 
                className="cinematic-glass" 
                onClick={() => handleArtistClick(v)}
                style={{ cursor: 'pointer', borderRadius: '50%', padding: 12, textAlign: 'center', transition: 'transform 0.2s' }}
              >
                <div style={{ width: cardWidth - 24, height: cardWidth - 24, borderRadius: '50%', overflow: 'hidden', marginBottom: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
                   <img src={v.thumbnail} alt={v.author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: colors.text }}>{v.author}</div>
                <div style={{ fontSize: 12, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1 }}>Artist</div>
              </div>
            ) : (
              <VideoCard video={v} compact mode="music-grid" featured={featured} contextData={contextStr} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
