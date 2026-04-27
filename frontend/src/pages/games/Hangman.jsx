import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import Navbar from '../../components/Navbar';

const WORD_BANK = [
  { word: 'cat',      hint: '🐱 A pet that purrs' },
  { word: 'dog',      hint: '🐶 A pet that fetches' },
  { word: 'frog',     hint: '🐸 Jumps into ponds' },
  { word: 'lion',     hint: '🦁 King of the jungle' },
  { word: 'bird',     hint: '🐦 Has wings and feathers' },
  { word: 'fish',     hint: '🐟 Lives in water' },
  { word: 'duck',     hint: '🦆 Says quack quack' },
  { word: 'bear',     hint: '🐻 Loves honey' },
  { word: 'tree',     hint: '🌳 Has leaves and roots' },
  { word: 'rain',     hint: '🌧️ Falls from clouds' },
  { word: 'star',     hint: '⭐ Twinkles at night' },
  { word: 'moon',     hint: '🌙 Lights up the night' },
  { word: 'book',     hint: '📚 You read this' },
  { word: 'desk',     hint: '🪑 You sit at this in school' },
  { word: 'milk',     hint: '🥛 White drink from cows' },
  { word: 'mango',    hint: '🥭 A juicy yellow fruit' },
  { word: 'apple',    hint: '🍎 A red or green fruit' },
  { word: 'grass',    hint: '🌿 Green stuff on the ground' },
  { word: 'cloud',    hint: '☁️ Floats in the sky' },
  { word: 'earth',    hint: '🌍 The planet we live on' },
  { word: 'water',    hint: '💧 We drink this every day' },
  { word: 'tiger',    hint: '🐯 Has orange and black stripes' },
  { word: 'flower',   hint: '🌸 Has colourful petals' },
  { word: 'school',   hint: '🏫 Where you learn' },
  { word: 'pencil',   hint: '✏️ Used for writing' },
];

const MAX_WRONG = 6;
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

function HangmanSVG({ wrong }) {
  const strokeProps = { stroke: 'var(--text-2)', strokeWidth: 3, strokeLinecap: 'round' };
  return (
    <svg viewBox="0 0 200 220" width="180" height="180" style={{ display: 'block', margin: '0 auto' }}>
      {/* Gallows */}
      <line x1="20"  y1="210" x2="180" y2="210" {...strokeProps} />
      <line x1="60"  y1="210" x2="60"  y2="15"  {...strokeProps} />
      <line x1="60"  y1="15"  x2="130" y2="15"  {...strokeProps} />
      <line x1="130" y1="15"  x2="130" y2="45"  {...strokeProps} />
      {/* Head */}
      {wrong >= 1 && <circle cx="130" cy="63" r="18" stroke="var(--danger)" strokeWidth="3" fill="none" />}
      {/* Body */}
      {wrong >= 2 && <line x1="130" y1="81" x2="130" y2="138" stroke="var(--danger)" strokeWidth="3" />}
      {/* Left arm */}
      {wrong >= 3 && <line x1="130" y1="98" x2="105" y2="122" stroke="var(--danger)" strokeWidth="3" />}
      {/* Right arm */}
      {wrong >= 4 && <line x1="130" y1="98" x2="155" y2="122" stroke="var(--danger)" strokeWidth="3" />}
      {/* Left leg */}
      {wrong >= 5 && <line x1="130" y1="138" x2="105" y2="170" stroke="var(--danger)" strokeWidth="3" />}
      {/* Right leg */}
      {wrong >= 6 && <line x1="130" y1="138" x2="155" y2="170" stroke="var(--danger)" strokeWidth="3" />}
    </svg>
  );
}

function pickWord() {
  return WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
}

export default function Hangman({ embeddedMode = false, onComplete }) {
  const navigate = useNavigate();
  const [entry, setEntry] = useState(pickWord);
  const [guessed, setGuessed] = useState(new Set());
  const [wins, setWins] = useState(0);

  const { word, hint } = entry;
  const wrongGuesses = [...guessed].filter(l => !word.includes(l));
  const wrongCount = wrongGuesses.length;
  const isWon = word.split('').every(l => guessed.has(l));
  const isLost = wrongCount >= MAX_WRONG;
  const done = isWon || isLost;

  function guess(letter) {
    if (done || guessed.has(letter)) return;
    setGuessed(prev => new Set([...prev, letter]));
  }

  function newGame() {
    setEntry(pickWord());
    setGuessed(new Set());
    if (isWon) {
      const newWins = wins + 1;
      setWins(newWins);
      if (embeddedMode && newWins >= 1 && onComplete) onComplete();
    }
  }

  const inner = (
    <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => navigate('/games')}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="page-title" style={{ marginBottom: 2 }}>Hangman</h1>
              <p className="page-subtitle">Guess the word before time runs out!</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--warning)' }}>{MAX_WRONG - wrongCount}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>LEFT</div>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--success)' }}>{wins}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', fontWeight: 600 }}>WINS</div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          {/* Hint */}
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '10px 16px', marginBottom: 20,
            fontSize: '0.875rem', color: 'var(--text-2)', textAlign: 'center'
          }}>
            Hint: {hint}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24, alignItems: 'start' }}>
            {/* SVG */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 16 }}>
              <HangmanSVG wrong={wrongCount} />
              <div style={{
                display: 'flex', gap: 4, justifyContent: 'center', marginTop: 8, flexWrap: 'wrap'
              }}>
                {Array.from({ length: MAX_WRONG }, (_, i) => (
                  <div key={i} style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: i < wrongCount ? 'var(--danger)' : 'var(--surface-2)',
                    border: '1px solid var(--border)',
                  }} />
                ))}
              </div>
            </div>

            {/* Word and wrong letters */}
            <div>
              {/* Word blanks */}
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
                {word.split('').map((l, i) => (
                  <div key={i} style={{
                    width: 36, height: 44,
                    borderBottom: `3px solid ${done && !guessed.has(l) ? 'var(--danger)' : 'var(--border-2)'}`,
                    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                    paddingBottom: 4,
                    fontSize: '1.4rem', fontWeight: 800,
                    color: isLost && !guessed.has(l) ? 'var(--danger)' : 'var(--text)',
                    animation: guessed.has(l) ? 'dropIn 0.3s ease' : 'none',
                  }}>
                    {guessed.has(l) ? l.toUpperCase() : isLost ? l.toUpperCase() : ''}
                  </div>
                ))}
              </div>

              {/* Wrong letters */}
              {wrongGuesses.length > 0 && (
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 6 }}>WRONG LETTERS</p>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {wrongGuesses.map(l => (
                      <span key={l} style={{
                        background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)',
                        borderRadius: 6, padding: '3px 8px', fontWeight: 700,
                        color: 'var(--danger)', fontSize: '0.85rem'
                      }}>
                        {l.toUpperCase()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Game over */}
          {done && (
            <div style={{
              background: isWon ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.08)',
              border: `1px solid ${isWon ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
              borderRadius: 14, padding: '18px 24px', marginBottom: 20,
              display: 'flex', alignItems: 'center', gap: 14
            }}>
              {isWon ? <Trophy size={28} color="var(--warning)" /> : <span style={{ fontSize: '1.8rem' }}>😢</span>}
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text)' }}>
                  {isWon ? 'You got it! 🎉' : `The word was "${word.toUpperCase()}"`}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginTop: 2 }}>
                  {isWon ? `Solved with ${wrongCount} wrong guesses` : 'Better luck next time!'}
                </div>
              </div>
              <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={newGame}>
                <RotateCcw size={14} /> Next Word
              </button>
            </div>
          )}

          {/* Alphabet keyboard */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
            {ALPHABET.map(letter => {
              const isGuessed = guessed.has(letter);
              const isCorrect = isGuessed && word.includes(letter);
              const isWrong   = isGuessed && !word.includes(letter);
              return (
                <button
                  key={letter}
                  onClick={() => guess(letter)}
                  disabled={isGuessed || done}
                  style={{
                    width: 38, height: 38,
                    borderRadius: 8,
                    border: `1px solid ${isCorrect ? 'var(--success)' : isWrong ? 'transparent' : 'var(--border-2)'}`,
                    background: isCorrect ? 'rgba(16,185,129,0.15)' : isWrong ? 'var(--surface-2)' : 'var(--surface)',
                    color: isCorrect ? 'var(--success)' : isWrong ? 'var(--text-3)' : 'var(--text)',
                    fontWeight: 700, fontSize: '0.875rem',
                    cursor: isGuessed || done ? 'default' : 'pointer',
                    transition: 'all 0.15s',
                    opacity: isWrong ? 0.4 : 1,
                  }}
                  onMouseEnter={e => { if (!isGuessed && !done) e.currentTarget.style.transform = 'scale(1.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  {letter.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        <style>{`
          @keyframes dropIn {
            from { transform: translateY(-8px); opacity: 0; }
            to   { transform: translateY(0); opacity: 1; }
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
