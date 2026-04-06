import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { CategoryPage } from './Music';
import { parseDuration } from '../utils/helpers';

export default function News() {
  const { preferredLanguages } = useApp();
  const code = preferredLanguages?.[0] || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[code] || code;
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(langLabel + ' news today live headlines breaking')}`);
  // News: >5 minutes
  const videos = (data?.videos || []).filter(v => parseDuration(v.duration) >= 300);
  return <CategoryPage title="News" icon="📰" loading={loading} error={error} videos={videos} accentColor="#e63946" minDuration={300} />;
}
