import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export const useRecentlyPlayed = (limitCount = 10) => {
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubSnap = null;
    const unsubAuth = auth.onAuthStateChanged((user) => {
      if (unsubSnap) { unsubSnap(); unsubSnap = null; }
      if (!user) { setRecentlyPlayed([]); setLoading(false); return; }
      
      const q = query(
        collection(db, 'recentlyPlayed'), 
        where('userId', '==', user.uid),
        limit(limitCount * 2) // Fetch slightly more to ensure our client-side sort grabs enough recent history
      );

      unsubSnap = onSnapshot(q, (snap) => {
        const songs = snap.docs.map(d => {
          const data = d.data();
          return {
            id: data.songId || data.id,
            title: data.title,
            artist: data.artist,
            artworkUrl: data.artworkUrl,
            streamUrl: data.streamUrl,
            duration: data.duration || 0,
            playedAt: data.playedAt?.toDate() || new Date()
          };
        });
        
        songs.sort((a, b) => b.playedAt - a.playedAt);
        setRecentlyPlayed(songs.slice(0, limitCount));
        setLoading(false);
      }, (err) => {
        console.error('Recently played snapshot error:', err);
        setLoading(false);
      });
    });
    return () => { unsubAuth(); if (unsubSnap) unsubSnap(); };
  }, [limitCount]);

  return { recentlyPlayed, loading };
};
