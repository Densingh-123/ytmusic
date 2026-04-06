// Melodify Consolidated API Service - Unified, High-Resilience, and Cached
// Handles all YouTube-only data requests with Piped fallback and CORS proxies

/**
 * @typedef {Object} LyricLine
 * @property {number} time
 * @property {string} text
 */

/**
 * @typedef {Object} LyricsData
 * @property {string} plain
 * @property {LyricLine[]} synced
 */

/**
 * @typedef {Object} SongItem
 * @property {string} id
 * @property {string} title
 * @property {string} artist
 * @property {string} artworkUrl
 * @property {string} [album]
 * @property {string} [streamUrl]
 * @property {string} [fullStreamUrl]
 * @property {string} [previewUrl]
 * @property {number} [duration] // in seconds
 * @property {string} [thumbnail]
 * @property {string} [name]
 * @property {string} [author]
 * @property {string} [image]
 * @property {string} [channel]
 * @property {boolean} [isShort]
 */

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.colman.tech',
  'https://api.piped.victr.me',
  'https://pipedapi.tokyo.noort.com.ar',
  'https://pipedapi.rivo.me',
  'https://pipedapi.adminforge.de',
  'https://pipedapi.qdi.fi',
  'https://piped.mha.fi',
];

const PROXIES = [
  'https://corsproxy.io/?',
  'https://api.codetabs.com/v1/proxy/?quest=',
  'https://thingproxy.freeboard.io/fetch/',
  'https://api.allorigins.win/raw?url=',
];

const YOUTUBE_BACKEND_BASE = '/api';
const LRCLIB_API_BASE = 'https://lrclib.net/api';

const apiCache = new Map();
const API_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const getCached = (key) => {
  const entry = apiCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > API_CACHE_TTL) { apiCache.delete(key); return null; }
  return entry.data;
};

const setCached = (key, data) => {
  apiCache.set(key, { data, ts: Date.now() });
};

const fetchViaProxy = async (url) => {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2000);
    const direct = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    if (direct.ok) return direct;
  } catch (e) { }

  for (const proxy of PROXIES) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(`${proxy}${encodeURIComponent(url)}`, { signal: controller.signal });
      clearTimeout(id);
      if (res.ok) return res;
    } catch (e) { }
  }
  return null;
};

const tryPipedInstances = async (path, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `${path}?${queryString}` : path;

  const shuffled = [...PIPED_INSTANCES].sort(() => Math.random() - 0.5);
  const attempts = shuffled.slice(0, 4);

  const fetchInstance = async (instance) => {
    try {
      const fullUrl = `${instance}${url}`;
      // Proxy all Piped requests via our backend to avoid CORS and DNS issues
      const res = await fetch(`${YOUTUBE_BACKEND_BASE}/proxy?url=${encodeURIComponent(fullUrl)}`);
      if (res && res.ok) {
        const data = await res.json();
        if (data) return data;
      }
    } catch { }
    return null;
  };

  const results = await Promise.all(attempts.map(fetchInstance));
  return results.find(Boolean) || null;
};

const unescapeHtml = (safe) => {
  if (!safe) return '';
  return safe.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&apos;/g, "'");
};

const getHighResImage = (url) => {
  if (!url) return '';
  return url.replace('50x50', '500x500').replace('150x150', '500x500').replace('http:', 'https:');
};

const parseDuration = (raw) => {
  if (!raw) return 0;
  if (typeof raw === 'number') return raw;
  const parts = String(raw).split(':');
  if (parts.length === 2) return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  if (parts.length === 3) return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
  return parseInt(raw) || 0;
};

const cleanTrackName = (name) => {
  if (!name) return '';
  return name.replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '').replace(/\|.*/g, '')
    .replace(/official video/gi, '').replace(/official audio/gi, '').replace(/official music video/gi, '')
    .replace(/lyric video/gi, '').replace(/full video/gi, '').replace(/video song/gi, '')
    .replace(/Lyrical/gi, '').replace(/HD/gi, '').replace(/4K/gi, '').replace(/\s+/g, ' ').trim();
};

const mapYoutubeTrack = (item) => ({
  id: item.id || item.videoId || '',
  title: unescapeHtml(item.title || item.name || ''),
  artist: unescapeHtml(item.author || item.channel || item.artist || 'Unknown Artist'),
  artworkUrl: getHighResImage(item.thumbnail || item.image || ''),
  album: unescapeHtml(item.album || 'YouTube'),
  streamUrl: '',
  previewUrl: '',
  duration: parseDuration(item.duration),
});

const mapPipedItem = (item) => ({
  id: item.url?.split('v=')[1] || item.id,
  title: item.title || '',
  artist: item.uploaderName || item.author || item.channel || 'Unknown Artist',
  artworkUrl: item.thumbnail || '',
  album: 'YouTube',
  duration: parseDuration(item.duration),
});

const deduplicateById = (items) => {
  const seen = new Set();
  return items.filter(item => {
    if (!item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
};

// ─── MAIN API METHODS ────────────────────────────────────────────────────────

export const fetchTrending = async (languages = ['Tamil', 'English']) => {
  const cacheKey = `trending:${languages.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  let results = [];
  try {
    const hl = languages.join(',');
    const res = await fetch(`${YOUTUBE_BACKEND_BASE}/trending?type=music&hl=${hl}`);
    if (res.ok) {
      const data = await res.json();
      results = (data.videos || []).map(mapYoutubeTrack);
    }
  } catch (e) {
    console.error('fetchTrending failed:', e);
  }

  if (results.length === 0) {
     // fallback to search
     results = await searchMusic('trending music', 0, languages);
  }

  if (results.length > 0) {
    results = deduplicateById(results);
    setCached(cacheKey, results);
  }
  return results;
};

export const fetchCustomFeed = async (type, languages = ['Tamil', 'English']) => {
  const cacheKey = `feed:${type}:${languages.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  let results = [];
  try {
    const hl = (languages && languages.length > 0 ? languages : ['Tamil', 'English']).join(',');
    const res = await fetch(`${YOUTUBE_BACKEND_BASE}/custom_feed?type=${type}&hl=${hl}`);
    if (res.ok) {
      const data = await res.json();
      results = (data.items || []).map(mapYoutubeTrack);
    }
  } catch { }

  if (results.length === 0) {
    // If backend returns nothing, fallback to category search
    results = await fetchMoodSongs(type, languages);
  }

  if (results.length > 0) {
    results = deduplicateById(results).slice(0, 50);
    setCached(cacheKey, results);
  }
  return results;
};

export const fetchTrendingRingtones = async (languages) => {
  const cacheKey = `trendingRingtones:${languages?.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const songs = await fetchTrending(languages);
  // Filter for shorter songs or just return all if trending doesn't have many shorts
  const results = songs.filter(s => s.duration && s.duration < 240); 
  if (results.length > 0) setCached(cacheKey, results);
  return results;
};

export const searchRingtones = async (query, languages) => {
  const q = `${query} ringtone`;
  return searchMusic(q, 0, languages);
};

export const fetchMoodSongs = async (mood, languages = ['Tamil', 'English']) => {
  const cacheKey = `mood:${mood}:${languages.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  let results = [];
  try {
    const hl = languages.join(',');
    const url = `${YOUTUBE_BACKEND_BASE}/home/category?q=${encodeURIComponent(mood)}&hl=${hl}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      results = (data.videos || []).map(mapYoutubeTrack);
    }
  } catch { }

  if (results.length > 0) {
    results = deduplicateById(results).slice(0, 50);
    setCached(cacheKey, results);
  }
  return results;
};

export const searchMusic = async (query, offset = 0, languages) => {
  if (!query) return [];
  const cacheKey = `search:${query}:${languages?.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  let results = [];
  try {
    const langs = languages && languages.length > 0 ? languages : [];
    const finalQuery = (langs.length > 0 && !query.toLowerCase().includes(langs[0].toLowerCase())) ? `${langs[0]} ${query}` : query;
    const encodedQuery = encodeURIComponent(finalQuery);

    try {
      const res = await fetch(`${YOUTUBE_BACKEND_BASE}/search?q=${encodedQuery}&type=video`);
      if (res.ok) {
        const data = await res.json();
        results = (data.videos || []).map(mapYoutubeTrack);
      }
    } catch { }

    if (results.length === 0) {
        // Piped fallback
        const searchData = await tryPipedInstances('/search', { q: finalQuery, filter: 'videos' });
        results = (searchData?.items || []).map(mapPipedItem);
    }
  } catch { }

  if (results.length > 0) {
    results = deduplicateById(results);
    setCached(cacheKey, results);
  }
  return results;
};

export const searchSongs = searchMusic;

export const searchMusicDeep = async (query, limit = 100, languages) => {
  const cacheKey = `searchDeep:${query}:${languages?.join(',')}:${limit}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const langs = languages && languages.length > 0 ? languages : ['Tamil', 'English'];
  const finalQuery = (langs.length > 0 && !query.toLowerCase().includes(langs[0].toLowerCase())) ? `${langs[0]} ${query}` : query;

  const searchPromises = [
    fetch(`${YOUTUBE_BACKEND_BASE}/search?q=${encodeURIComponent(finalQuery)}&type=video`).then(r => r.ok ? r.json() : null).catch(() => null),
    tryPipedInstances('/search', { q: finalQuery, filter: 'videos' }),
    tryPipedInstances('/search', { q: `${finalQuery} full songs`, filter: 'videos' }),
    tryPipedInstances('/search', { q: `${query} music`, filter: 'videos' }),
  ];

  const allRaw = await Promise.all(searchPromises);
  const results = [];

  allRaw.forEach(data => {
    if (!data) return;
    const items = (data.videos || data.items || []).map((i) => i.id ? mapYoutubeTrack(i) : mapPipedItem(i));
    results.push(...items);
  });

  const unique = deduplicateById(results).slice(0, limit);
  if (unique.length > 0) setCached(cacheKey, unique);
  return unique;
};

export const getYoutubeId = async (title, artist) => {
  const queryText = `${title} ${artist}`;
  const cacheKey = `ytId:${queryText}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  let result = null;
  try {
    const res = await fetch(`${YOUTUBE_BACKEND_BASE}/search?q=${encodeURIComponent(queryText)}&type=video`);
    if (res.ok) {
      const data = await res.json();
      if (data.videos?.length > 0) result = data.videos[0].id;
    }
  } catch { }

  if (!result) {
    const searchData = await tryPipedInstances('/search', { q: queryText, filter: 'videos' });
    if (searchData?.items?.length) result = searchData.items[0].url?.split('v=')[1] || searchData.items[0].id;
  }

  if (result) setCached(cacheKey, result);
  return result;
};

export const getStreamUrl = async (videoId, type = 'audio', hl = 'en') => {
  if (!videoId || videoId.length < 5) return null;
  return `${YOUTUBE_BACKEND_BASE}/stream/${videoId}?type=${type}&hl=${hl}`;
};

export const getFullStreamUrl = async (title, artist) => {
  const id = await getYoutubeId(title, artist);
  if (!id) return null;
  return getStreamUrl(id);
};

export const getPlayableAudioUrl = async (track) => getStreamUrl(track.id);

export const getVideoStreamUrl = async (title, artist, videoId) => {
  try {
    let vidId = videoId;
    
    if (!vidId) {
      vidId = (await getYoutubeId(cleanTrackName(title), artist)) || '';
    }
    
    if (!vidId) return null;
    const streamUrl = `${YOUTUBE_BACKEND_BASE}/stream/${vidId}?type=video`;
    return { videoId: vidId, videoUrl: streamUrl };
  } catch (err) {
    return null;
  }
};

export const getLyrics = async (id, title, artist, album, duration) => {
  const cacheKey = `lyrics:${id}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    // Try lrclib first
    if (title && artist) {
      const lrcLibData = await getLyricsLRCLib(title, artist, album, duration);
      if (lrcLibData && (lrcLibData.synced.length > 0 || lrcLibData.plain)) { 
        setCached(cacheKey, lrcLibData); 
        return lrcLibData; 
      }
    }
    
    return { plain: 'No lyrics available.', synced: [] };
  } catch {
    return { plain: 'Error loading lyrics.', synced: [] };
  }
};

const getLyricsLRCLib = async (title, artist, album, duration) => {
  try {
    const cleanTitle = cleanTrackName(title);
    const cleanArtist = artist.replace(/VEVO/gi, '').replace(/Topic/gi, '').trim();
    const params = new URLSearchParams({ track_name: cleanTitle, artist_name: cleanArtist });
    if (album && album !== 'YouTube') params.append('album_name', album);
    if (duration) params.append('duration', Math.round(duration).toString());
    const response = await fetch(`${LRCLIB_API_BASE}/get?${params.toString()}`);
    if (response.ok) {
      const data = await response.json();
      return { plain: data.plainLyrics || '', synced: parseLRC(data.syncedLyrics || data.plainLyrics || '') };
    }
    return null;
  } catch { return null; }
};

const parseLRC = (lrc) => {
  if (!lrc) return [];
  const lines = lrc.split('\n');
  const result = [];
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;
  lines.forEach(line => {
    const match = timeRegex.exec(line);
    if (match) {
      const time = parseInt(match[1]) * 60 + parseInt(match[2]) + parseInt(match[3]) / (match[3].length === 3 ? 1000 : 100);
      const text = line.replace(timeRegex, '').trim();
      if (text) result.push({ time, text });
    }
  });
  return result.sort((a, b) => a.time - b.time);
};

export async function searchYoutubeReels(languages) {
  const queryText = `${languages.join(' ')} music shorts #shorts`;
  const cacheKey = `reels:${queryText}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const mapPipedToReel = (item) => ({
    id: item.url?.split('v=')?.[1] || item.id,
    title: item.title,
    thumbnail: item.thumbnail,
    views: '1.2M+',
    channel: item.uploaderName || 'Shorts'
  });

  try {
    const searchData = await tryPipedInstances('/search', { q: queryText, filter: 'videos' });
    const results = (searchData?.items || []).map(mapPipedToReel);
    if (results.length > 0) setCached(cacheKey, results);
    return results;
  } catch { return []; }
}

export const getRecommendedSongs = async (track, languages, limit = 100) => {
  const cacheKey = `rec:${track.id}:${languages?.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const q = encodeURIComponent(`${track.artist} related music`);
    const res = await fetch(`${YOUTUBE_BACKEND_BASE}/search?q=${q}&type=video`);
    if (res.ok) {
      const data = await res.json();
      const results = deduplicateById((data.videos || []).map(mapYoutubeTrack)).slice(0, limit);
      setCached(cacheKey, results);
      return results;
    }
  } catch { }

  const searchData = await tryPipedInstances('/search', { q: `${track.artist} music`, filter: 'videos' });
  const results = deduplicateById((searchData?.items || []).map(mapPipedItem)).slice(0, limit);
  if (results.length > 0) setCached(cacheKey, results);
  return results;
};

export const getProxiedUrl = (url) => {
  if (!url) return '';
  if (url.includes('api.codetabs.com') || url.includes('corsproxy.io')) return url;
  return `${PROXIES[0]}${encodeURIComponent(url)}`;
};

export const apiFetch = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('API request failed');
  return res.json();
};

export default {
  fetchTrending,
  fetchCustomFeed,
  fetchMoodSongs,
  searchMusic,
  searchSongs,
  getStreamUrl,
  getFullStreamUrl,
  getPlayableAudioUrl,
  getVideoStreamUrl,
  getYoutubeId,
  getLyrics,
  searchYoutubeReels,
  getRecommendedSongs,
  fetchTrendingRingtones,
  searchRingtones,
  searchMusicDeep,
  apiFetch
};
