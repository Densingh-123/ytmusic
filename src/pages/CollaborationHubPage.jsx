import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoChevronBack, IoAddCircle, IoPeople } from 'react-icons/io5';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebaseConfig';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

export default function CollaborationHubPage() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { currentUser: user } = useAuth(); // Adapted: currentUser instead of user
  
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchPlaylists = async () => {
      try {
        const q = query(collection(db, 'collab_playlists'), where('members', 'array-contains', user.uid));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setPlaylists(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaylists();
  }, [user]);

  const handleCreate = async () => {
    if (!user || !newName.trim()) return;
    try {
      const docRef = await addDoc(collection(db, 'collab_playlists'), {
        name: newName.trim(),
        ownerId: user.uid,
        ownerName: user.displayName || 'Anonymous',
        members: [user.uid],
        createdAt: serverTimestamp()
      });
      setShowModal(false);
      setNewName('');
      navigate(`/collab/${docRef.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderBottom: `1px solid ${colors.glassBorder}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="icon-btn" onClick={() => navigate(-1)} style={{ color: colors.text }}><IoChevronBack size={26} /></button>
          <IoPeople size={24} color={colors.primary} />
          <h2 style={{ fontSize: 22, fontWeight: 900, color: colors.text }}>Collab Playlists</h2>
        </div>
        <button onClick={() => setShowModal(true)} style={{ background: 'none', border: 'none', color: colors.primary, cursor: 'pointer' }}>
          <IoAddCircle size={32} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
             <div style={{ height: 80, borderRadius: 16, background: 'var(--color-surface-highlight)', animation: 'pulse 1.5s infinite' }} />
             <div style={{ height: 80, borderRadius: 16, background: 'var(--color-surface-highlight)', animation: 'pulse 1.5s infinite' }} />
          </div>
        ) : playlists.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <IoPeople size={64} color={`${colors.primary}44`} />
            <p style={{ color: colors.textSecondary, fontSize: 16 }}>No collab playlists yet</p>
            <button 
              onClick={() => setShowModal(true)}
              style={{ padding: '12px 24px', background: colors.primary, color: '#fff', borderRadius: 24, border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Start a Collaboration
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {playlists.map(p => (
              <div 
                key={p.id}
                onClick={() => navigate(`/collab/${p.id}`)}
                style={{
                  background: `linear-gradient(135deg, ${colors.surfaceHighlight}, ${colors.surface})`,
                  padding: 20, borderRadius: 16, border: `1px solid ${colors.glassBorder}`,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}
              >
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 'bold', color: colors.text }}>{p.name}</h3>
                  <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>Created by {p.ownerName}</p>
                </div>
                <IoChevronBack size={20} color={colors.textSecondary} style={{ transform: 'rotate(180deg)' }} />
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={() => setShowModal(false)}>
          <div style={{
            background: colors.surface, backdropFilter: 'blur(20px)',
            width: '90%', maxWidth: 400, padding: 24, borderRadius: 24,
            border: `1px solid ${colors.glassBorder}`,
            position: 'relative'
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 16 }}>Name Your Playlist</h3>
            <input 
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="e.g. Roadtrip Vibes"
              style={{
                width: '100%', padding: 16, borderRadius: 12, border: `1px solid ${colors.glassBorder}`,
                background: colors.surfaceHighlight, color: colors.text, fontSize: 16, outline: 'none',
                marginBottom: 24
              }}
            />
            <div style={{ display: 'flex', gap: 12 }}>
              <button 
                onClick={() => setShowModal(false)}
                style={{ flex: 1, padding: 14, background: 'transparent', color: colors.text, border: `1px solid ${colors.glassBorder}`, borderRadius: 12, fontWeight: 'bold', cursor: 'pointer' }}
              >Cancel</button>
              <button 
                onClick={handleCreate}
                disabled={!newName.trim()}
                style={{ flex: 1, padding: 14, background: colors.primary, color: '#fff', border: 'none', borderRadius: 12, fontWeight: 'bold', cursor: 'pointer', opacity: newName.trim() ? 1 : 0.5 }}
              >Create</button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 0.3; }
          100% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
