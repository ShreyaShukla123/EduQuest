import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import Navbar from '../../components/Navbar';

const LEVELS = [
  { label: 'Level 1', count: 5,  max: 9,  desc: 'Sort 5 numbers (1-9)' },
  { label: 'Level 2', count: 6,  max: 20, desc: 'Sort 6 numbers (1-20)' },
  { label: 'Level 3', count: 7,  max: 50, desc: 'Sort 7 numbers (1-50)' },
  { label: 'Level 4', count: 8,  max: 99, desc: 'Sort 8 numbers (1-99)' },
];

function genNumbers(count, max) {
  const nums = new Set();
  while (nums.size < count) nums.add(Math.floor(Math.random() * max) + 1);
  return [...nums].sort(() => Math.random() - 0.5);
}

export default function NumberSort() {
  const navigate = useNavigate();
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx];

  const [numbers, setNumbers] = useState(() => genNumbers(level.count, level.max));
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [wins, setWins] = useState(0);
  const [celebrateIdx, setCelebrateIdx] = useState(null);

  useEffect(() => {
    const isSorted = numbers.every((n, i) => i === 0 || numbers[i - 1] < n);
    if (isSorted && !solved) {
      setSolved(true);
      setWins(w => w + 1);
      // Celebrate each tile in sequence
      numbers.forEach((_, i) => {
        setTimeout(() => setCelebrateIdx(i), i * 80);
      });
      setTimeout(() => setCelebrateIdx(null), numbers.length * 80 + 500);
    }
  }, [numbers]);

  function newGame(li = levelIdx) {
    const l = LEVELS[li];
    setNumbers(genNumbers(l.count, l.max));
    setSolved(false);
    setDragIdx(null);
    setOverIdx(null);
    setAttempts(0);
    setCelebrateIdx(null);
  }

  function changeLevel(li) {
    setLevelIdx(li);
    newGame(li);
  }

  // Drag handlers
  function onDragStart(e, idx) {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
  }
  function onDragOver(e, idx) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverIdx(idx);
  }
  function onDrop(e, idx) {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) { setDragIdx(null); setOverIdx(null); return; }
    setNumbers(prev => {
      const arr = [...prev];
      [arr[dragIdx], arr[idx]] = [arr[idx], arr[dragIdx]];
      return arr;
    });
    setAttempts(a => a + 1);
    setDragIdx(null);
    setOverIdx(null);
  }
  function onDragEnd() { setDragIdx(null); setOverIdx(null); }

  // Touch support (simple tap-to-swap)
  const [tapFirst, setTapFirst] = useState(null);
  function onTap(idx) {
    if (solved) return;
    if (tapFirst === null) {
      setTapFirst(idx);
    } else {
      if (tapFirst !== idx) {
        setNumbers(prev => {
          const arr = [...prev];
          [arr[tapFirst], arr[idx]] = [arr[idx], arr[tapFirst]];
          return arr;
        });
        setAttempts(a => a + 1);
      }
      setTapFirst(null);
    }
  }

  const correctPos = [...numbers].sort((a, b) => a - b);

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => navigate('/games')}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="page-title" style={{ marginBottom: 2 }}>Number Sort</h1>
              <p className="page-subtitle">Drag or tap to arrange numbers smallest to largest</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>{attempts}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>SWAPS</div>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--warning)' }}>{wins}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>WINS</div>
            </div>
            <button className="btn btn-ghost" onClick={() => newGame()} title="New game">
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        {/* Level selector */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
          {LEVELS.map((l, i) => (
            <button
              key={i}
              className={`filter-tab ${levelIdx === i ? 'active' : ''}`}
              onClick={() => changeLevel(i)}
              style={{ padding: '8px 16px' }}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', textAlign: 'center', marginBottom: 20 }}>
            {level.desc} · Tap two tiles to swap them
          </p>

          {/* Win banner */}
          {solved && (
            <div style={{
              background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: 14, padding: '18px 24px', marginBottom: 24,
              display: 'flex', alignItems: 'center', gap: 14
            }}>
              <Trophy size={28} color="var(--warning)" />
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text)' }}>Sorted! 🎉</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>Done in {attempts} swaps</div>
              </div>
              <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={() => newGame()}>
                <RotateCcw size={14} /> New Game
              </button>
            </div>
          )}

          {/* Number tiles */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 32 }}>
            {numbers.map((num, i) => {
              const isCorrectHere = numbers[i] === correctPos[i];
              const isDragging = dragIdx === i;
              const isDragOver = overIdx === i;
              const isTapSelected = tapFirst === i;
              const isCelebrating = celebrateIdx === i;

              return (
                <div
                  key={`${num}-${i}`}
                  draggable={!solved}
                  onDragStart={e => onDragStart(e, i)}
                  onDragOver={e => onDragOver(e, i)}
                  onDrop={e => onDrop(e, i)}
                  onDragEnd={onDragEnd}
                  onClick={() => onTap(i)}
                  style={{
                    width: 64, height: 64,
                    borderRadius: 14,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: num >= 100 ? '1.2rem' : '1.6rem',
                    fontWeight: 900,
                    cursor: solved ? 'default' : 'grab',
                    userSelect: 'none',
                    transition: 'all 0.2s',
                    background: solved
                      ? 'rgba(16,185,129,0.18)'
                      : isTapSelected
                        ? 'rgba(124,58,237,0.25)'
                        : isDragOver
                          ? 'rgba(124,58,237,0.2)'
                          : 'var(--surface)',
                    border: `2px solid ${
                      solved ? 'var(--success)'
                      : isTapSelected ? 'var(--primary)'
                      : isDragOver ? 'var(--primary)'
                      : isCorrectHere && attempts > 0 ? 'rgba(16,185,129,0.4)'
                      : 'var(--border-2)'}`,
                    color: solved ? 'var(--success)' : isTapSelected ? 'var(--primary)' : 'var(--text)',
                    opacity: isDragging ? 0.4 : 1,
                    transform: isDragging ? 'scale(0.9)' : isTapSelected ? 'scale(1.08)' : isCelebrating ? 'scale(1.25) rotate(8deg)' : 'scale(1)',
                    boxShadow: isTapSelected ? '0 0 0 3px rgba(124,58,237,0.3)' : 'none',
                  }}
                >
                  {num}
                </div>
              );
            })}
          </div>

          {/* Target order hint */}
          {!solved && (
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '14px 18px',
            }}>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 8 }}>TARGET ORDER (smallest → largest)</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {correctPos.map((n, i) => (
                  <div key={i} style={{
                    minWidth: 36, height: 32,
                    borderRadius: 7, padding: '0 8px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: numbers[i] === n ? 'rgba(16,185,129,0.15)' : 'var(--surface-2)',
                    border: `1px solid ${numbers[i] === n ? 'var(--success)' : 'var(--border)'}`,
                    fontSize: '0.85rem', fontWeight: 700,
                    color: numbers[i] === n ? 'var(--success)' : 'var(--text-3)',
                  }}>
                    {n}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
