import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useApp } from './AppContext';

const PlayerContext = createContext();

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  // Don't throw — return empty object if not in provider
  return ctx || {};
}

export function PlayerProvider({ children }) {
  const { setMiniPlayerVideo } = useApp();
  const [currentTrack, setCurrentTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const playTrack = useCallback((track, newQueue = [], index = 0) => {
    setCurrentTrack(track);
    setQueue(newQueue.length > 0 ? newQueue : [track]);
    setCurrentIndex(index);
    setIsPlaying(true);
    setMiniPlayerVideo(track); // Sync with existing miniplayer logic in AppContext
  }, [setMiniPlayerVideo]);

  const togglePlay = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    const nextIdx = (currentIndex + 1) % queue.length;
    setCurrentIndex(nextIdx);
    setCurrentTrack(queue[nextIdx]);
    setMiniPlayerVideo(queue[nextIdx]);
  }, [currentIndex, queue, setMiniPlayerVideo]);

  const prevTrack = useCallback(() => {
    if (queue.length === 0) return;
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    setCurrentIndex(prevIdx);
    setCurrentTrack(queue[prevIdx]);
    setMiniPlayerVideo(queue[prevIdx]);
  }, [currentIndex, queue, setMiniPlayerVideo]);

  const value = {
    currentTrack,
    queue,
    currentIndex,
    isPlaying,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    setIsPlaying
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
}
