// Generic API fetch hook with loading/error state and client-side cache
import { useState, useEffect, useRef } from 'react';

const apiCache = new Map();

// Use deployed backend URL if env var is set, otherwise use /api (Vite proxy)
const API_BASE = import.meta.env.VITE_API_URL || '';

function applyLang(path) {
  if (!path) return path;
  // Don't append hl if already present (prevents duplicates)
  if (path.includes('hl=')) return path;
  // For category search endpoints, don't append hl (language is in the q param)
  if (path.includes('/home/category') || path.includes('/search')) return path;
  let lang = 'en';
  try { 
    const langsStr = localStorage.getItem('yt_languages');
    if (langsStr) {
      const parsed = JSON.parse(langsStr);
      // Use ONLY the first language, never join multiple languages
      if (Array.isArray(parsed) && parsed.length > 0) lang = parsed[0];
    } else {
      lang = localStorage.getItem('yt_language') || 'en'; 
    }
  } catch {}
  return path.includes('?') ? `${path}&hl=${lang}` : `${path}?hl=${lang}`;
}

const fetchWithRetry = async (url, options = {}, retries = 2, timeoutMs = 5000) => {
  for (let i = 0; i <= retries; i++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const parentSignal = options.signal;
      if (parentSignal) {
         parentSignal.addEventListener('abort', () => controller.abort());
      }
      
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      clearTimeout(timeout);
      if (options.signal?.aborted) throw err; // User aborted
      if (i === retries) throw err; // Final fail
      // Wait a moment before retry
      await new Promise(r => setTimeout(r, 1000));
    }
  }
};

export function useApi(path) {
  const localizedPath = applyLang(path);
  const url = localizedPath ? `${API_BASE}${localizedPath}` : null;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!url) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    // Return cached
    if (apiCache.has(url)) {
      setData(apiCache.get(url));
      setLoading(false);
      setError(null);
      return;
    }

    // Abort previous
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    fetchWithRetry(url, { signal: controller.signal }, 2, 5000)
      .then(d => {
        if (!d.success) throw new Error(d.error || 'API error');
        apiCache.set(url, d);
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}

export async function apiFetch(path) {
  const localizedPath = applyLang(path);
  const url = `${API_BASE}${localizedPath}`;
  const d = await fetchWithRetry(url, {}, 2, 12000);
  if (!d.success) throw new Error(d.error || 'API error');
  return d;
}

