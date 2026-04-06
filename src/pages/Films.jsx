import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { CategoryPage } from './Music';
import { parseDuration } from '../utils/helpers';

export default function Films() {
  const { preferredLanguages } = useApp();
  const code = preferredLanguages?.[0] || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[code] || code;
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(langLabel + ' movies full cinema trailer 2024')}`);
  // Films: only >5 min
  const videos = (data?.videos || []).filter(v => parseDuration(v.duration) >= 300);
  return <CategoryPage title="Films" icon="🎬" loading={loading} error={error} videos={videos} accentColor="#7b2d8b" minDuration={300} />;
}
