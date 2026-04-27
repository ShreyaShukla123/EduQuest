import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { Play, RotateCcw, CheckCircle2, Lock, Clock, Zap, Trophy } from 'lucide-react';

export default function NormalTests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [classFilter, setClassFilter] = useState(user?.class || 1);
  const [subject, setSubject] = useState('all');
  const [subjects, setSubjects] = useState([]);
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/subjects?class=${classFilter}`).then(r => setSubjects(r.data)).catch(() => {});
  }, [classFilter]);

  useEffect(() => {
    setLoading(true);
    api.get(`/levels/class/${classFilter}?type=normal`)
      .then(r => setLevels(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [classFilter]);

  const filtered = subject === 'all' ? levels : levels.filter(l => l.subject === subject);
  const passed = filtered.filter(l => l.userScore?.passed).length;

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ marginBottom: 24 }}>
          <h1 className="page-title">Normal Test Series</h1>
          <p className="page-subtitle">Chapter-wise tests for all subjects</p>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="filter-tabs">
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, padding: '0 4px' }}>Class</span>
            {[1,2,3,4].map(c => (
              <button key={c} className={`filter-tab ${classFilter===c?'active':''}`} onClick={() => { setClassFilter(c); setSubject('all'); }}>{c}</button>
            ))}
          </div>
          {subjects.length > 0 && (
            <div className="filter-tabs">
              <button className={`filter-tab ${subject==='all'?'active':''}`} onClick={() => setSubject('all')}>All</button>
              {subjects.map(s => (
                <button key={s._id} className={`filter-tab ${subject===s.name?'active':''}`} onClick={() => setSubject(s.name)}>{s.name}</button>
              ))}
            </div>
          )}
          {filtered.length > 0 && (
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface)', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-2)' }}>
              <CheckCircle2 size={13} color="var(--success)" /> {passed}/{filtered.length} passed
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-3)' }}>Loading tests…</div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <Lock size={28} color="var(--text-3)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-2)' }}>No tests available for Class {classFilter}{subject !== 'all' ? ` · ${subject}` : ''} yet.</p>
          </div>
        ) : (
          <div className="levels-grid">
            {filtered.map(level => {
              const pass = level.userScore?.passed;
              const tried = !!level.userScore;
              return (
                <div key={level._id} className={`level-card ${pass ? 'passed' : ''}`} onClick={() => navigate(`/levels/${level._id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div className={`level-num-badge ${pass ? 'passed' : ''}`}>
                      {pass ? <CheckCircle2 size={16} /> : <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{level.levelNumber}</span>}
                    </div>
                    {level.badge && <Trophy size={14} color="var(--warning)" />}
                  </div>
                  <span className="subject-tag">{level.subject}</span>
                  <h3 style={{ fontWeight: 700, margin: '10px 0 4px', fontSize: '0.95rem', color: 'var(--text)' }}>{level.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 14, lineHeight: 1.5 }}>{level.description}</p>
                  {tried ? (
                    <>
                      <div className="progress-wrap" style={{ marginBottom: 6 }}>
                        <div className={`progress-fill ${pass ? 'success' : 'danger'}`} style={{ width: `${level.userScore.percentage}%` }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 14 }}>
                        <span>Best: {level.userScore.percentage}%</span>
                        <span>{level.userScore.attempts} attempt{level.userScore.attempts > 1 ? 's' : ''}</span>
                      </div>
                    </>
                  ) : (
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.72rem', color: 'var(--text-3)', marginBottom: 14 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Zap size={11} /> {level.timeLimit}s</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={11} /> Pass: {level.passingScore}%</span>
                    </div>
                  )}
                  <button className={`btn ${pass ? 'btn-ghost' : 'btn-primary'}`} style={{ width: '100%', justifyContent: 'center' }}>
                    {pass ? <><RotateCcw size={13} /> Retry</> : tried ? <><Play size={13} /> Continue</> : <><Play size={13} /> Start Test</>}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
