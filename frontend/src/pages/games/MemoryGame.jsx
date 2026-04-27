import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import Navbar from '../../components/Navbar';

const CARD_DATA = [
  { name: 'cat',    emoji: '🐱' },
  { name: 'dog',    emoji: '🐶' },
  { name: 'sun',    emoji: '☀️' },
  { name: 'star',   emoji: '⭐' },
  { name: 'fish',   emoji: '🐟' },
  { name: 'tree',   emoji: '🌳' },
  { name: 'apple',  emoji: '🍎' },
  { name: 'book',   emoji: '📚' },
];

function buildDeck() {
  return [...CARD_DATA, ...CARD_DATA]
    .map((c, i) => ({ ...c, id: i, matched: false }))
    .sort(() => 0.5 - Math.random());
}

export default function MemoryGame({ embeddedMode = false, onComplete }) {
  const navigate = useNavigate();
  const [cards, setCards] = useState(buildDeck());
  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [flippedIds, setFlippedIds] = useState(new Set());

  useEffect(() => {
    if (!first || !second) return;
    setLocked(true);
    setMoves(m => m + 1);

    if (first.name === second.name) {
      setCards(prev => prev.map(c => c.name === first.name ? { ...c, matched: true } : c));
      setMatchedCount(m => m + 1);
      setFirst(null); setSecond(null);
      setLocked(false);
    } else {
      setTimeout(() => {
        setFlippedIds(prev => {
          const next = new Set(prev);
          next.delete(first.id);
          next.delete(second.id);
          return next;
        });
        setFirst(null); setSecond(null);
        setLocked(false);
      }, 900);
    }
  }, [second]);

  function handleClick(card) {
    if (locked || card.matched || flippedIds.has(card.id)) return;
    setFlippedIds(prev => new Set([...prev, card.id]));
    if (!first) { setFirst(card); }
    else if (card.id !== first.id) { setSecond(card); }
  }

  function reset() {
    setCards(buildDeck());
    setFirst(null); setSecond(null);
    setLocked(false); setMoves(0);
    setMatchedCount(0);
    setFlippedIds(new Set());
  }

  const won = matchedCount === CARD_DATA.length;

  useEffect(() => {
    if (embeddedMode && won && onComplete) onComplete();
  }, [won]);

  const inner = (
    <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => navigate('/games')}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="page-title" style={{ marginBottom: 2 }}>Memory Match</h1>
              <p className="page-subtitle">Find all matching pairs!</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>{moves}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600 }}>MOVES</div>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--success)' }}>{matchedCount}/{CARD_DATA.length}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600 }}>PAIRS</div>
            </div>
            <button className="btn btn-ghost" onClick={reset} title="Restart">
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        {won && (
          <div style={{
            background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: 14, padding: '20px 24px', marginBottom: 24,
            display: 'flex', alignItems: 'center', gap: 16
          }}>
            <Trophy size={32} color="var(--warning)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)' }}>You won! 🎉</div>
              <div style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Completed in {moves} moves</div>
            </div>
            <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={reset}>
              <RotateCcw size={14} /> Play Again
            </button>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          maxWidth: 480,
          margin: '0 auto'
        }}>
          {cards.map(card => {
            const isFlipped = flippedIds.has(card.id) || card.matched;
            return (
              <div
                key={card.id}
                onClick={() => handleClick(card)}
                style={{
                  perspective: '600px',
                  height: 90,
                  cursor: card.matched || locked ? 'default' : 'pointer',
                }}
              >
                <div style={{
                  position: 'relative', width: '100%', height: '100%',
                  transformStyle: 'preserve-3d',
                  transition: 'transform 0.45s',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}>
                  {/* Front (hidden) */}
                  <div style={{
                    position: 'absolute', width: '100%', height: '100%',
                    backfaceVisibility: 'hidden',
                    background: 'var(--surface-2)',
                    border: '2px solid var(--border)',
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.5rem',
                  }}>
                    🎮
                  </div>
                  {/* Back (emoji) */}
                  <div style={{
                    position: 'absolute', width: '100%', height: '100%',
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    background: card.matched ? 'rgba(16,185,129,0.15)' : 'var(--surface)',
                    border: `2px solid ${card.matched ? 'var(--success)' : 'var(--primary)'}`,
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2rem',
                    transition: 'background 0.3s, border-color 0.3s',
                  }}>
                    {card.emoji}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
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
