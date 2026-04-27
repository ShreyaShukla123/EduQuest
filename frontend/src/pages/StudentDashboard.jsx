import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import {
  Star, Target, TrendingUp, Flame, Medal,
  FileText, Video, Gamepad2, Zap, BarChart3,
  MessageSquare, Trophy, Puzzle, MessageCircle, ArrowRight
} from 'lucide-react';

const RANKS = [
  { name: 'Beginner',  min: 0,    next: 100,  icon: '🌱', color: '#94a3b8' },
  { name: 'Scholar',   min: 100,  next: 300,  icon: '📚', color: '#22c55e' },
  { name: 'Expert',    min: 300,  next: 600,  icon: '⚡', color: '#3b82f6' },
  { name: 'Master',    min: 600,  next: 1000, icon: '🔮', color: '#a855f7' },
  { name: 'Champion',  min: 1000, next: null, icon: '🏆', color: '#f59e0b' },
];
function getRankInfo(pts) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (pts >= RANKS[i].min) return RANKS[i];
  }
  return RANKS[0];
}

function StatCard({ icon: Icon, value, label, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon-wrap" style={{ background: bg }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function ModuleCard({ icon: Icon, title, desc, sub, color, bg, border, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: bg, border: `1.5px solid ${border}`,
        borderRadius: 16, padding: '22px 20px',
        cursor: 'pointer', transition: 'all 0.2s',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 28px ${bg}`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={22} color={color} />
        </div>
        <ArrowRight size={16} color={color} style={{ marginTop: 4 }} />
      </div>
      <div>
        <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '1rem' }}>{title}</div>
        <div style={{ color: 'var(--text-2)', fontSize: '0.8rem', marginTop: 3 }}>{desc}</div>
      </div>
      {sub && <div style={{ fontSize: '0.72rem', color, fontWeight: 600, background: `${color}18`, borderRadius: 6, padding: '3px 8px', alignSelf: 'flex-start' }}>{sub}</div>}
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    api.get('/progress/report').then(r => setReport(r.data)).catch(() => {});
    api.get('/badges').then(r => setBadges(r.data.slice(0, 4))).catch(() => {});
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>{today} · Class {user?.class}</p>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 32 }}>
          <StatCard icon={Star}       value={user?.totalPoints || 0}                      label="Total Points"   color="var(--primary)" bg="rgba(124,58,237,0.12)" />
          <StatCard icon={Target}     value={report?.stats?.passedLevels || 0}            label="Tests Passed"   color="var(--success)" bg="rgba(16,185,129,0.12)" />
          <StatCard icon={TrendingUp} value={`${report?.stats?.avgScore || 0}%`}          label="Avg Score"      color="var(--accent)"  bg="rgba(6,182,212,0.12)" />
          <StatCard icon={Flame}      value={`🔥 ${user?.loginStreak || 0}`}              label="Day Streak"     color="var(--warning)" bg="rgba(245,158,11,0.12)" />
          <StatCard icon={Medal}      value={badges.length}                               label="Badges Earned"  color="#f472b6"        bg="rgba(244,114,182,0.12)" />
        </div>

        {/* XP Rank Progress Bar */}
        {(() => {
          const pts = report?.stats?.totalPoints || 0;
          const rank = getRankInfo(pts);
          const progress = rank.next ? Math.round(((pts - rank.min) / (rank.next - rank.min)) * 100) : 100;
          return (
            <div className="card" style={{ padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: '1.8rem' }}>{rank.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, color: rank.color, fontSize: '0.9rem' }}>{rank.name}</span>
                  {rank.next && <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{pts} / {rank.next} pts</span>}
                  {!rank.next && <span style={{ fontSize: '0.75rem', color: 'var(--warning)' }}>MAX RANK!</span>}
                </div>
                <div className="xp-bar-wrap">
                  <div className="xp-bar-fill" style={{ width: `${progress}%` }} />
                </div>
                {rank.next && (
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 4 }}>
                    {rank.next - pts} pts until {RANKS[RANKS.findIndex(r => r.name === rank.name) + 1]?.name}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Study Modules */}
        <div style={{ marginBottom: 10 }}>
          <h2 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-3)', letterSpacing: 1, marginBottom: 14 }}>STUDY MODULES</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            <ModuleCard
              icon={FileText} title="PDF Notes"
              desc="Read chapter summaries, notes & worksheets"
              sub="Class materials"
              color="#f59e0b" bg="rgba(245,158,11,0.07)" border="rgba(245,158,11,0.2)"
              onClick={() => navigate('/materials?type=pdf')}
            />
            <ModuleCard
              icon={Video} title="Video Lessons"
              desc="Watch concept videos & demonstrations"
              sub="Visual learning"
              color="var(--accent)" bg="rgba(6,182,212,0.07)" border="rgba(6,182,212,0.2)"
              onClick={() => navigate('/materials?type=video')}
            />
          </div>
        </div>

        {/* Test Series */}
        <div style={{ marginBottom: 10, marginTop: 28 }}>
          <h2 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-3)', letterSpacing: 1, marginBottom: 14 }}>TEST SERIES</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            <ModuleCard
              icon={Gamepad2} title="Normal Tests"
              desc="Chapter-wise tests to check your understanding"
              sub="All subjects"
              color="var(--primary)" bg="rgba(124,58,237,0.07)" border="rgba(124,58,237,0.2)"
              onClick={() => navigate('/tests/normal')}
            />
            <ModuleCard
              icon={Zap} title="Gamified Tests"
              desc="Unlock tests by solving puzzles & earn points"
              sub="Points & Badges"
              color="var(--success)" bg="rgba(16,185,129,0.07)" border="rgba(16,185,129,0.2)"
              onClick={() => navigate('/tests/gamified')}
            />
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-3)', letterSpacing: 1, marginBottom: 14 }}>QUICK ACTIONS</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
            {[
              { icon: Puzzle,        label: 'Fun Games',     desc: 'Play & learn',       path: '/games',    color: '#fb923c' },
              { icon: Trophy,        label: 'My Badges',     desc: 'Achievements',       path: '/badges',   color: 'var(--warning)' },
              { icon: BarChart3,     label: 'Report Card',   desc: 'Your progress',      path: '/report',   color: '#f472b6' },
              { icon: MessageSquare, label: 'Ask a Doubt',   desc: 'Chat with teacher',  path: '/chat',     color: 'var(--success)' },
              { icon: MessageCircle, label: 'Give Feedback', desc: 'Rate your teacher',  path: '/feedback', color: 'var(--accent)' },
            ].map(item => (
              <div
                key={item.path}
                onClick={() => navigate(item.path)}
                className="card"
                style={{ cursor: 'pointer', padding: '16px', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${item.color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                  <item.icon size={18} color={item.color} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)' }}>{item.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 2 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Badges */}
        {badges.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-3)', letterSpacing: 1, marginBottom: 14 }}>RECENT BADGES</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {badges.map(b => (
                <div key={b._id} style={{
                  background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                  borderRadius: 10, padding: '8px 14px', fontSize: '0.8rem',
                  display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-2)'
                }}>
                  <Trophy size={13} color="var(--warning)" />
                  {b.badgeName}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
