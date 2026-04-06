import React from 'react';
import { useApi } from '../hooks/useApi';
import { CategoryPage } from './Music';
import { parseDuration } from '../utils/helpers';

export default function Blogs() {
  // Use user's first preferred language or fallback to English
  const langLabel = (localStorage.getItem('yt_languages') ? JSON.parse(localStorage.getItem('yt_languages'))[0] : 'English') || 'English';
  
  // Broadened query including food, travel, village cooking, life vlogs, and popular regional vloggers
  const query = `${langLabel} food vlogs travel blogs village cooking channel life vlogs gopi sudhagar funny blogs tourist vlogs`;
  
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(query)}`);
  
  // Filter for videos more than 10 minutes (> 600 seconds) and show nearly 30 videos
  const filteredVideos = (data?.videos || [])
    .filter(v => parseDuration(v.duration) >= 600)
    .slice(0, 30);

  return (
    <CategoryPage 
      title="Vlogs & Stories" 
      icon="📷" 
      loading={loading} 
      error={error} 
      videos={filteredVideos} 
      accentColor="#8e44ad" 
    />
  );
}
