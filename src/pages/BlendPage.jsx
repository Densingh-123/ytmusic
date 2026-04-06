import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { IoChevronBack, IoShareSocial, IoPeople, IoPlay, IoLogIn, IoPersonAdd } from 'react-icons/io5';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebaseConfig';
import { collection, query, getDocs, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { usePlayer } from '../context/PlayerContext';

export default function BlendPage() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser: user } = useAuth(); // Adapted: currentUser instead of user
  const { partnerId } = useParams();
  const { playTrack } = usePlayer();

  const [loading, setLoading] = useState(true);
  const [partnerUsername, setPartnerUsername] = useState('');
  const [mySongs, setMySongs] = useState([]);
  const [partnerSongs, setPartnerSongs] = useState([]);
  const [blendPlaylist, setBlendPlaylist] = useState([]);
  const [vibeMatch, setVibeMatch] = useState(null);

  const returnPath = location.pathname;

  useEffect(() => {
    if (!user) {
      navigate(`/login?from=${encodeURIComponent(returnPath)}`, { replace: true });
    }
  }, [user, navigate, returnPath]);

  const shareLink = () => {
    if (!user) return;
    const url = `${window.location.origin}/blend/${user.uid}`;
    if (navigator.share) {
      navigator.share({ title: 'Blend our Vibes!', text: 'Check out our Blend and shared playlist on Melodify!', url });
    } else {
      navigator.clipboard.writeText(url).then(() => {
        alert('Blend link copied to clipboard!');
      });
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchBlendData = async () => {
      setLoading(true);
      try {
        const myDoc = await getDoc(doc(db, 'users', user.uid));
        const myLikes = myDoc.exists() ? (myDoc.data().likedVideos || []) : [];
        setMySongs(myLikes);

        if (partnerId && partnerId !== user.uid) {
          const pDoc = await getDoc(doc(db, 'users', partnerId));
          const pData = pDoc.exists() ? pDoc.data() : {};
          const pName = (pData.email ? pData.email.split('@')[0] : null) || pData.displayName || pData.username || 'Friend';
          setPartnerUsername(pName);

          const pLikes = pData.likedVideos || [];
          setPartnerSongs(pLikes);

          calculateBlend(myLikes, pLikes);
        } else if (partnerId === user.uid) {
          setPartnerUsername('(Your Link)');
          calculateBlend(myLikes, myLikes);
        } else {
          setLoading(false);
        }
      } catch (e) {
        console.error('Failed to load blend data', e);
        setLoading(false);
      }
    };

    fetchBlendData();
  }, [user, partnerId]);

  const calculateBlend = (mine, theirs) => {
    if (mine.length === 0 || theirs.length === 0) {
      setVibeMatch(0);
      setBlendPlaylist([...mine, ...theirs]);
      setLoading(false);
      return;
    }

    // Simple 1-to-1 match based on exactly common songs
    const myIds = new Set(mine.map(s => s.id));
    const theirIds = new Set(theirs.map(s => s.id));
    const commonSongs = mine.filter(s => theirIds.has(s.id));
    
    const maxSongs = Math.max(mine.length, theirs.length) || 1;
    let percentage = Math.round((commonSongs.length / maxSongs) * 100);

    setVibeMatch(percentage);
    
    // Only put the common songs into the blend playlist!
    const blended = commonSongs;
    setBlendPlaylist(blended.slice(0, 50));

    if (user && partnerId && partnerId !== user.uid) {
      const blendId = [user.uid, partnerId].sort().join('_');
      setDoc(doc(db, 'blends', blendId), {
        participants: [user.uid, partnerId],
        partnerName: theirs.length > 0 ? (partnerUsername || 'Friend') : 'Friend',
        songs: blended.slice(0, 30),
        vibeMatch: Math.min(100, percentage),
        updatedAt: serverTimestamp()
      }).catch(e => console.error('Failed to persist blend', e));
    }

    setLoading(false);
  };

  const handlePlayBlend = () => {
    if (blendPlaylist.length > 0) {
      playTrack(blendPlaylist[0], blendPlaylist, 0);
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px', zIndex: 1 }} className="cinematic-glass">
        <button className="icon-btn" onClick={() => navigate(-1)} style={{ color: colors.text }}><IoChevronBack size={26} /></button>
        <h2 style={{ fontSize: 24, fontWeight: 900, color: colors.text }}>Melodify Blend</h2>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 120px', zIndex: 1 }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="cinematic-glass" style={{ height: 280, borderRadius: 32, animation: 'pulse 1.5s infinite' }} />
            <div className="cinematic-glass" style={{ height: 80, borderRadius: 16, animation: 'pulse 1.5s infinite' }} />
          </div>
        ) : !partnerId ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 32, marginTop: 60 }}>
            <div className="cinematic-glass" style={{ width: 160, height: 160, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 20px 40px ${colors.primary}33` }}>
               <IoPeople size={80} color={colors.primary} style={{ opacity: 0.8 }} />
            </div>
            <div>
              <h3 style={{ fontSize: 32, fontWeight: 900, color: colors.text, marginBottom: 12 }}>Sync Your Vibes</h3>
              <p style={{ color: colors.textSecondary, fontSize: 16, maxWidth: 360, lineHeight: 1.5 }}>
                Create a shared musical DNA with a friend. We'll analyze your collections and build the perfect joint playlist.
              </p>
            </div>
            
            <button 
              onClick={shareLink}
              style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '20px 40px',
                background: colors.primary, color: '#fff', borderRadius: 40, border: 'none',
                fontSize: 18, fontWeight: 800, cursor: 'pointer', boxShadow: `0 12px 32px ${colors.primary}55`,
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = `0 16px 40px ${colors.primary}77`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = `0 12px 32px ${colors.primary}55`;
              }}
            >
              <IoShareSocial size={26} />
              Generate Invite Link
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div className="cinematic-glass" style={{
              padding: 48, borderRadius: 40, 
              display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
              boxShadow: `0 30px 60px rgba(0,0,0,0.2)`
            }}>
              <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 4, marginBottom: 8 }}>Compatibility Index</p>
              
              <div style={{ position: 'relative', width: 220, height: 220, margin: '20px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="220" height="220" viewBox="0 0 220 220" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                  <circle cx="110" cy="110" r="100" fill="none" stroke={`${colors.textSecondary}11`} strokeWidth="16" />
                  <circle 
                    cx="110" cy="110" r="100" fill="none" 
                    stroke={vibeMatch > 80 ? '#00e676' : vibeMatch > 50 ? '#ffb300' : colors.primary} 
                    strokeWidth="16" strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 100}
                    strokeDashoffset={2 * Math.PI * 100 * (1 - vibeMatch / 100)}
                    style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)' }}
                  />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: 64, fontWeight: 900, color: colors.text, letterSpacing: '-2px' }}>
                    {vibeMatch}%
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: colors.textSecondary }}>MATCH</div>
                </div>
              </div>

              <h2 style={{ fontSize: 28, fontWeight: 900, color: colors.text, marginTop: 12, letterSpacing: '-0.5px' }}>
                 {user.displayName || 'Me'} + {partnerUsername}
              </h2>
              <div style={{ marginTop: 24, padding: '8px 20px', borderRadius: 20, background: `${colors.primary}22`, color: colors.primary, fontSize: 14, fontWeight: 700 }}>
                 Analyzed {Math.max(mySongs.length, partnerSongs.length)} tracks
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, padding: '0 8px' }}>
                <h3 style={{ fontSize: 22, fontWeight: 900, color: colors.text }}>Blended Playlist</h3>
                <button 
                  onClick={handlePlayBlend}
                  disabled={blendPlaylist.length === 0}
                  className="cinematic-glass"
                  style={{
                    width: 56, height: 56, borderRadius: '50%', color: colors.primary,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    transition: 'all 0.2s ease', opacity: blendPlaylist.length > 0 ? 1 : 0.5
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <IoPlay size={32} style={{ marginLeft: 4 }} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {blendPlaylist.map((song, idx) => (
                  <div key={`${song.id}-${idx}`} 
                    className="cinematic-glass"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16, padding: 12,
                      borderRadius: 20, cursor: 'pointer',
                      transition: 'all 0.2s'
                    }} 
                    onClick={() => playTrack(song, blendPlaylist, idx)}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <img src={song.artworkUrl || song.thumbnail} alt={song.title} style={{ width: 56, height: 56, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
                      <div style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>{song.artist || song.author}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
