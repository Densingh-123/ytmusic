import { useApi } from '../hooks/useApi';
import { useApp } from '../context/AppContext';
import { CategoryPage } from './Music';
import { parseDuration } from '../utils/helpers';

export default function Gaming() {
  const { preferredLanguages } = useApp();
  const code = preferredLanguages?.[0] || 'en';
  const LANG_MAP = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali', pa: 'Punjabi', mr: 'Marathi', gu: 'Gujarati' };
  const langLabel = LANG_MAP[code] || code;
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(langLabel + ' gaming live stream gameplay highlights')}`);
  // Gaming: >5 minutes
  const videos = (data?.videos || []).filter(v => parseDuration(v.duration) >= 300);
  return <CategoryPage title="Gaming" icon="🎮" loading={loading} error={error} videos={videos} accentColor="#00b4d8" minDuration={300} />;
}
