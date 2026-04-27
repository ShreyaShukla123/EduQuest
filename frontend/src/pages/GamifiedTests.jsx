import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { Lock, CheckCircle2, Play, Zap, Trophy, X, Star } from 'lucide-react';
import MathPuzzle from './games/MathPuzzle';
import MemoryGame from './games/MemoryGame';
import Hangman from './games/Hangman';
import WordScramble from './games/WordScramble';

const PUZZLE_META = {
  math:     { label: 'Math Puzzle',    emoji: '🔢', desc: 'Solve 5 maths questions correctly to unlock' },
  memory:   { label: 'Memory Match',   emoji: '🃏', desc: 'Find all matching pairs to unlock' },
  hangman:  { label: 'Hangman',        emoji: '🪝', desc: 'Guess the word correctly to unlock' },
  wordsort: { label: 'Word Scramble',  emoji: '🔤', desc: 'Unscramble 3 words correctly to unlock' },
};

function PuzzleGate({ puzzleType, levelId, onUnlocked, onClose }) {
  const [unlocking, setUnlocking] = useState(false);
  const [done, setDone] = useState(false);

  const handleComplete = async () => {
    if (done) return;
    setDone(true);
    setUnlocking(true);
    try {
      await api.post('/gamified/unlock', { levelId });
      onUnlocked();
    } catch (e) {
      console.error(e);
    } finally {
      setUnlocking(false);
    }
  };

  const meta = PUZZLE_META[puzzleType] || PUZZLE_META.math;

  return (
    <div className="modal-overlay" style={{ alignItems: 'flex-start', paddingTop: 40 }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 20, width: '100%', maxWidth: 600,
        maxHeight: '85vh', overflowY: 'auto', position: 'relative'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px 0', marginBottom: 16, position: 'sticky', top: 0,
          background: 'var(--surface)', zIndex: 1
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.5rem' }}>{meta.emoji}</span>
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '1rem' }}>Unlock Challenge: {meta.label}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: 2 }}>{meta.desc}</div>
              </div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: '6px 9px' }} onClick={onClose}><X size={15} /></button>
        </div>

        {done && !unlocking ? (
          <div style={{ padding: '40px 24px', textAlign: 'center' }}>
            <CheckCircle2 size={48} color="var(--success)" style={{ margin: '0 auto 16px' }} />
            <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)', marginBottom: 8 }}>Puzzle Complete! 🎉</div>
            <div style={{ color: 'var(--text-2)', marginBottom: 24 }}>Test unlocked. You're ready to start!</div>
            <button className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1rem' }} onClick={onClose}>
              <Play size={16} /> Start Test
            </button>
          </div>
        ) : (
          <div style={{ padding: '0 16px 24px' }}>
            {puzzleType === 'math'     && <MathPuzzle     embeddedMode onComplete={handleComplete} />}
            {puzzleType === 'memory'   && <MemoryGame     embeddedMode onComplete={handleComplete} />}
            {puzzleType === 'hangman'  && <Hangman        embeddedMode onComplete={handleComplete} />}
            {puzzleType === 'wordsort' && <WordScramble   embeddedMode onComplete={handleComplete} />}
            {!puzzleType              && <MathPuzzle     embeddedMode onComplete={handleComplete} />}
          </div>
        )}
      </div>
    </div>
  );
}

export default function GamifiedTests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [classFilter, setClassFilter] = useState(user?.class || 1);
  const [track, setTrack] = useState([]);   // [{level, puzzleCompleted, unlocked}]
  const [loading, setLoading] = useState(true);
  const [puzzleGate, setPuzzleGate] = useState(null); // {levelId, puzzleType, targetId}

  const load = useCallback(() => {
    setLoading(true);
    api.get(`/gamified/progress?class=${classFilter}`)
      .then(r => setTrack(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [classFilter]);

  useEffect(() => { load(); }, [load]);

  const handleUnlocked = (levelId) => {
    setTrack(prev => {
      const idx = prev.findIndex(t => t.level._id === levelId);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = { ...next[idx], puzzleCompleted: true };
      // unlock the next
      if (idx + 1 < next.length) next[idx + 1] = { ...next[idx + 1], unlocked: true };
      return next;
    });
  };

  const totalPoints = track.filter(t => t.level.userScore?.passed).reduce((s, t) => s + (t.level.userScore?.score || 0), 0);

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 className="page-title">Gamified Test Series</h1>
            <p className="page-subtitle">Complete puzzles to unlock the next test and earn points!</p>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 18px', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: 'var(--warning)', fontSize: '1.1rem' }}>
              <Star size={16} fill="var(--warning)" /> {totalPoints}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>POINTS EARNED</div>
          </div>
        </div>

        <div className="filter-tabs" style={{ marginBottom: 28 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, padding: '0 4px' }}>Class</span>
          {[1,2,3,4].map(c => (
            <button key={c} className={`filter-tab ${classFilter===c?'active':''}`} onClick={() => setClassFilter(c)}>{c}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-3)' }}>Loading…</div>
        ) : track.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <Zap size={28} color="var(--text-3)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-2)' }}>No gamified tests for Class {classFilter} yet. Check back soon!</p>
          </div>
        ) : (
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            {track.map(({ level: lvl, puzzleCompleted, unlocked }, idx) => {
              const passed  = lvl.userScore?.passed;
              const tried   = !!lvl.userScore;
              const isFirst = idx === 0;
              const showPuzzleBadge = !isFirst && lvl.unlockPuzzle && !puzzleCompleted;

              return (
                <div key={lvl._id} style={{ position: 'relative' }}>
                  {/* Connector line */}
                  {idx < track.length - 1 && (
                    <div style={{
                      position: 'absolute', left: 28, top: '100%',
                      width: 2, height: 24, zIndex: 0,
                      background: track[idx + 1]?.unlocked ? 'var(--success)' : 'var(--border)',
                    }} />
                  )}

                  <div style={{
                    display: 'flex', gap: 16, marginBottom: 24, alignItems: 'flex-start',
                    opacity: unlocked ? 1 : 0.55,
                  }}>
                    {/* Circle indicator */}
                    <div style={{
                      width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: passed ? 'rgba(16,185,129,0.15)' : unlocked ? 'rgba(124,58,237,0.12)' : 'var(--surface-2)',
                      border: `2px solid ${passed ? 'var(--success)' : unlocked ? 'var(--primary)' : 'var(--border)'}`,
                      zIndex: 1, position: 'relative',
                    }}>
                      {passed
                        ? <CheckCircle2 size={22} color="var(--success)" />
                        : unlocked
                          ? <span style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--primary)' }}>{idx + 1}</span>
                          : <Lock size={20} color="var(--text-3)" />
                      }
                    </div>

                    {/* Card */}
                    <div className="card" style={{ flex: 1, padding: '18px 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <span className="subject-tag" style={{ marginRight: 8 }}>{lvl.subject}</span>
                          {lvl.badge && <span style={{ fontSize: '0.7rem', color: 'var(--warning)' }}>🏆 {lvl.badge}</span>}
                        </div>
                        {passed && <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', background: 'rgba(16,185,129,0.12)', borderRadius: 6, padding: '3px 8px' }}>Passed</span>}
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '0.95rem', marginBottom: 4 }}>{lvl.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginBottom: tried ? 12 : 14 }}>{lvl.description}</div>

                      {tried && (
                        <>
                          <div className="progress-wrap" style={{ marginBottom: 6 }}>
                            <div className={`progress-fill ${passed ? 'success' : 'danger'}`} style={{ width: `${lvl.userScore.percentage}%` }} />
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 14 }}>
                            <span>Best: {lvl.userScore.percentage}%</span>
                            <span>+{lvl.userScore.score} pts · {lvl.userScore.attempts} attempt{lvl.userScore.attempts !== 1 ? 's' : ''}</span>
                          </div>
                        </>
                      )}

                      {/* Puzzle unlock badge (between tests) */}
                      {showPuzzleBadge && unlocked && (
                        <div style={{
                          background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                          borderRadius: 8, padding: '8px 12px', marginBottom: 12,
                          display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: 'var(--warning)'
                        }}>
                          <span>{PUZZLE_META[lvl.unlockPuzzle]?.emoji}</span>
                          <span>Complete {PUZZLE_META[lvl.unlockPuzzle]?.label} to unlock this test</span>
                        </div>
                      )}

                      {unlocked ? (
                        <div style={{ display: 'flex', gap: 8 }}>
                          {/* If needs puzzle and not done, show puzzle button */}
                          {lvl.unlockPuzzle && !puzzleCompleted && !isFirst ? (
                            <button
                              className="btn btn-primary"
                              style={{ flex: 1, justifyContent: 'center', background: 'var(--warning)' }}
                              onClick={() => setPuzzleGate({ levelId: lvl._id, puzzleType: lvl.unlockPuzzle, targetPath: `/levels/${lvl._id}` })}
                            >
                              <Zap size={14} /> Solve Puzzle to Unlock
                            </button>
                          ) : (
                            <button
                              className={`btn ${passed ? 'btn-ghost' : 'btn-primary'}`}
                              style={{ flex: 1, justifyContent: 'center' }}
                              onClick={() => navigate(`/levels/${lvl._id}`)}
                            >
                              <Play size={14} /> {passed ? 'Play Again' : tried ? 'Retry Test' : 'Start Test'}
                            </button>
                          )}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: 'var(--text-3)' }}>
                          <Lock size={13} />
                          Complete the previous test to unlock
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Puzzle Gate Modal */}
      {puzzleGate && (
        <PuzzleGate
          puzzleType={puzzleGate.puzzleType}
          levelId={puzzleGate.levelId}
          onUnlocked={() => {
            handleUnlocked(puzzleGate.levelId);
          }}
          onClose={() => {
            const { targetPath, levelId } = puzzleGate;
            // check if puzzle completed to decide whether to navigate
            const item = track.find(t => t.level._id === levelId);
            setPuzzleGate(null);
            if (item?.puzzleCompleted) navigate(targetPath);
          }}
        />
      )}
    </div>
  );
}
