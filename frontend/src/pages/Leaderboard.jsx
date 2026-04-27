import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { Trophy, Star, Zap, Users } from 'lucide-react';
import { SkeletonStatCard } from '../components/Skeleton';

const RANKS = [
  { name: 'Beginner',  min: 0,    color: '#94a3b8', icon: '🌱' },
  { name: 'Scholar',   min: 100,  color: '#22c55e', icon: '📚' },
  { name: 'Expert',    min: 300,  color: '#3b82f6', icon: '⚡' },
  { name: 'Master',    min: 600,  color: '#a855f7', icon: '🔮' },
  { name: 'Champion',  min: 1000, color: '#f59e0b', icon: '🏆' },
];

function getRank(pts) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (pts >= RANKS[i].min) return RANKS[i];
  }
  return RANKS[0];
}

const medalColors = ['#f59e0b', '#94a3b8', '#cd7c2f'];
const medalLabels = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cls, setCls] = useState(isTeacher ? 1 : user?.class);

  useEffect(() => {
    setLoading(true);
    api.get(`/leaderboard?class=${cls}`)
      .then(r => setBoard(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [cls]);

  const myEntry = board.find(s => s._id === user?._id);

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 className="page-title">Leaderboard</h1>
            <p className="page-subtitle">Top students by points · Class {cls}</p>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Users size={14} color="var(--text-3)" />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600 }}>CLASS</span>
            <div className="filter-tabs">
              {[1, 2, 3, 4].map(c => (
                <button key={c} className={`filter-tab ${cls === c ? 'active' : ''}`} onClick={() => setCls(c)}>{c}</button>
              ))}
            </div>
          </div>
        </div>

        {/* My rank banner (students only) */}
        {!isTeacher && myEntry && (
          <div className="card" style={{ marginBottom: 20, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(124,58,237,0.06)', borderColor: 'rgba(124,58,237,0.25)' }}>
            <div style={{ fontSize: '1.8rem' }}>{getRank(myEntry.totalPoints).icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, color: 'var(--text)' }}>Your Rank: #{myEntry.rank}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>{myEntry.totalPoints} pts · {getRank(myEntry.totalPoints).name}</div>
            </div>
            <Trophy size={20} color="var(--primary)" />
          </div>
        )}

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1,2,3,4,5].map(i => <SkeletonStatCard key={i} />)}
            </div>
          ) : board.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>No students in Class {cls} yet.</div>
          ) : (
            <div>
              {board.map((s, i) => {
                const rank = getRank(s.totalPoints);
                const isMe = s._id === user?._id;
                return (
                  <div key={s._id} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 20px',
                    borderBottom: i < board.length - 1 ? '1px solid var(--border)' : 'none',
                    background: isMe ? 'rgba(124,58,237,0.05)' : 'transparent',
                  }}>
                    {/* Rank number */}
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: i < 3 ? '1.2rem' : '0.85rem',
                      fontWeight: 700,
                      color: i < 3 ? medalColors[i] : 'var(--text-3)',
                      background: i < 3 ? `${medalColors[i]}18` : 'var(--surface-2)',
                    }}>
                      {i < 3 ? medalLabels[i] : `#${s.rank}`}
                    </div>

                    {/* Name + rank badge */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: isMe ? 'var(--primary)' : 'var(--text)', fontSize: '0.9rem', display: 'flex', gap: 8, alignItems: 'center' }}>
                        {s.name} {isMe && <span style={{ fontSize: '0.7rem', background: 'var(--primary-glow)', color: 'var(--primary)', padding: '1px 7px', borderRadius: 99, fontWeight: 700 }}>YOU</span>}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>
                        {rank.icon} {rank.name} · {s.passedLevels} levels passed
                      </div>
                    </div>

                    {/* Streak */}
                    {s.loginStreak > 1 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--warning)', fontWeight: 600 }}>
                        🔥 {s.loginStreak}
                      </div>
                    )}

                    {/* Points */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)' }}>{s.totalPoints}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', fontWeight: 600 }}>PTS</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
