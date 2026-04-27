import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, CheckCircle2, XCircle, Flame, Trophy } from 'lucide-react';
import Navbar from '../../components/Navbar';

const DIFFICULTY = {
  easy:   { label: 'Easy',   max: 10, ops: ['+'],           color: 'var(--success)' },
  medium: { label: 'Medium', max: 20, ops: ['+', '-'],       color: 'var(--warning)' },
  hard:   { label: 'Hard',   max: 12, ops: ['+', '-', '×'], color: 'var(--danger)'  },
};

function generate(diff) {
  const { max, ops } = DIFFICULTY[diff];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = Math.floor(Math.random() * max) + 1;
  let b = Math.floor(Math.random() * max) + 1;
  if (op === '-' && b > a) [a, b] = [b, a];
  if (op === '×') { a = Math.floor(Math.random() * 10) + 1; b = Math.floor(Math.random() * 10) + 1; }
  const answer = op === '+' ? a + b : op === '-' ? a - b : a * b;
  // Build 4 option tiles: correct + 3 distractors
  const opts = new Set([answer]);
  while (opts.size < 4) {
    const delta = Math.floor(Math.random() * 5) + 1;
    opts.add(answer + (Math.random() > 0.5 ? delta : -delta));
  }
  return { a, b, op, answer, options: [...opts].sort(() => Math.random() - 0.5) };
}

export default function MathPuzzle({ embeddedMode = false, onComplete }) {
  const navigate = useNavigate();
  const [diff, setDiff] = useState('easy');
  const [q, setQ] = useState(() => generate('easy'));
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [pulse, setPulse] = useState(false);
  // In embedded mode, complete after 5 correct answers
  const EMBEDDED_TARGET = 5;

  useEffect(() => { setQ(generate(diff)); setSelected(null); }, [diff]);

  useEffect(() => {
    if (embeddedMode && score >= EMBEDDED_TARGET && onComplete) {
      onComplete();
    }
  }, [score]);

  function pick(opt) {
    if (selected !== null) return;
    setSelected(opt);
    setTotal(t => t + 1);
    if (opt === q.answer) {
      setScore(s => s + 1);
      setStreak(s => s + 1);
      setPulse(true);
      setTimeout(() => { setPulse(false); setQ(generate(diff)); setSelected(null); }, 900);
    } else {
      setStreak(0);
      setTimeout(() => { setQ(generate(diff)); setSelected(null); }, 1100);
    }
  }

  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

  const inner = (
    <div>
      {embeddedMode && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '10px 16px', marginBottom: 16, fontSize: '0.82rem', color: 'var(--success)', fontWeight: 600 }}>
          Get {EMBEDDED_TARGET - score} more correct to unlock the test! ({score}/{EMBEDDED_TARGET})
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: embeddedMode ? 16 : 24 }}>
        {!embeddedMode && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => navigate('/games')}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="page-title" style={{ marginBottom: 2 }}>Math Puzzle</h1>
              <p className="page-subtitle">Tap the correct answer</p>
            </div>
          </div>
        )}
        {embeddedMode && <div />}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--success)' }}>{score}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>SCORE</div>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: 3 }}>
                <Flame size={15} /> {streak}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>STREAK</div>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent)' }}>{accuracy}%</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>ACC.</div>
            </div>
          </div>
        </div>

        {/* Difficulty selector */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32, justifyContent: 'center' }}>
          {Object.entries(DIFFICULTY).map(([key, val]) => (
            <button
              key={key}
              className={`filter-tab ${diff === key ? 'active' : ''}`}
              onClick={() => setDiff(key)}
              style={{ padding: '8px 20px', fontSize: '0.85rem' }}
            >
              {val.label}
            </button>
          ))}
        </div>

        <div style={{ maxWidth: 440, margin: '0 auto' }}>
          {/* Streak banner */}
          {streak >= 3 && (
            <div style={{
              textAlign: 'center', marginBottom: 16,
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 10, padding: '10px',
              color: 'var(--warning)', fontWeight: 700, fontSize: '0.875rem'
            }}>
              🔥 {streak} streak! Keep going!
            </div>
          )}

          {/* Question card */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: '40px 32px',
            textAlign: 'center',
            marginBottom: 28,
            animation: pulse ? 'popIn 0.4s ease' : 'none',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <span style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--text)' }}>{q.a}</span>
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: DIFFICULTY[diff].color }}>{q.op}</span>
              <span style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--text)' }}>{q.b}</span>
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-3)' }}>=</span>
              <span style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--text-3)' }}>?</span>
            </div>
          </div>

          {/* Option tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {q.options.map((opt, i) => {
              let bg = 'var(--surface)';
              let border = 'var(--border-2)';
              let color = 'var(--text)';
              if (selected !== null) {
                if (opt === q.answer) { bg = 'rgba(16,185,129,0.15)'; border = 'var(--success)'; color = 'var(--success)'; }
                else if (opt === selected) { bg = 'rgba(239,68,68,0.12)'; border = 'var(--danger)'; color = 'var(--danger)'; }
              }
              return (
                <button
                  key={i}
                  onClick={() => pick(opt)}
                  disabled={selected !== null}
                  style={{
                    background: bg,
                    border: `2px solid ${border}`,
                    borderRadius: 14,
                    padding: '20px',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color,
                    cursor: selected !== null ? 'default' : 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                  onMouseEnter={e => { if (selected === null) e.currentTarget.style.transform = 'scale(1.04)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  {opt}
                  {selected !== null && opt === q.answer && <CheckCircle2 size={20} />}
                  {selected !== null && opt === selected && opt !== q.answer && <XCircle size={20} />}
                </button>
              );
            })}
          </div>

          <button
            className="btn btn-ghost"
            style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
            onClick={() => { setQ(generate(diff)); setSelected(null); }}
          >
            <RotateCcw size={14} /> Skip
          </button>
        </div>

        <style>{`
          @keyframes popIn {
            0%   { transform: scale(0.95); opacity: 0.7; }
            60%  { transform: scale(1.03); }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
    </div>
  );

  if (embeddedMode) return inner;
  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">{inner}</main>
    </div>
  );
}
