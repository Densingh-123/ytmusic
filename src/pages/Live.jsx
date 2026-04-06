import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { CategoryPage } from './Music';
import { parseDuration } from '../utils/helpers';

export default function Live() {
  const { preferredLanguages } = useApp();
  const code = preferredLanguages?.[0] || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[code] || code;
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(langLabel + ' live stream now 2024')}`);
  // Live: Filter for videos >= 5 minutes (300 seconds) as requested
  const videos = (data?.videos || []).filter(v => v.id && parseDuration(v.duration) >= 300);
  return <CategoryPage title="Live" icon="🔴" loading={loading} error={error} videos={videos} accentColor="#ff0000" />;
}
