import React from 'react';
import { useApi } from '../hooks/useApi';
import { CategoryPage } from './Music';

export default function Movies() {
  const langLabel = (localStorage.getItem('yt_languages') ? JSON.parse(localStorage.getItem('yt_languages'))[0] : 'English') || 'English';
  const { data, loading, error } = useApi(`/api/home/category?q=${encodeURIComponent(langLabel + ' full length movies 2024')}`);
  
  return (
    <CategoryPage 
      title="Movies" 
      icon="🎬" 
      loading={loading} 
      error={error} 
      videos={data?.videos || []} 
      accentColor="#ff4d4d" 
    />
  );
}
