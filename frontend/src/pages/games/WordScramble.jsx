import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import Navbar from '../../components/Navbar';

const WORDS = [
  { word: 'cat',      hint: 'A furry pet that meows 🐱' },
  { word: 'dog',      hint: 'A loyal pet that barks 🐶' },
  { word: 'sun',      hint: 'It shines in the sky ☀️' },
  { word: 'rain',     hint: 'Water falling from clouds 🌧️' },
  { word: 'book',     hint: 'You read this in school 📚' },
  { word: 'apple',    hint: 'A red or green fruit 🍎' },
  { word: 'bird',     hint: 'It has wings and can fly 🐦' },
  { word: 'fish',     hint: 'It lives in water 🐟' },
  { word: 'tree',     hint: 'It has leaves and roots 🌳' },
  { word: 'frog',     hint: 'It jumps and lives near ponds 🐸' },
  { word: 'star',     hint: 'It twinkles in the night sky ⭐' },
  { word: 'milk',     hint: 'A white drink from cows 🥛' },
  { word: 'cloud',    hint: 'White fluffy things in the sky ☁️' },
  { word: 'flower',   hint: 'Plants with colourful petals 🌸' },
  { word: 'pencil',   hint: 'You write with this ✏️' },
  { word: 'water',    hint: 'We drink this every day 💧' },
  { word: 'school',   hint: 'A place where you learn 🏫' },
  { word: 'tiger',    hint: 'A big striped wild cat 🐯' },
  { word: 'earth',    hint: 'The planet we live on 🌍' },
  { word: 'mango',    hint: 'A yellow tropical fruit 🥭' },
];

function scramble(word) {
  const arr = word.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const result = arr.join('');
  return result === word ? scramble(word) : result;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function WordScramble({ embeddedMode = false, onComplete }) {
  const navigate = useNavigate();
  const [order, setOrder] = useState(() => shuffle(WORDS.map((_, i) => i)));
  const [qIdx, setQIdx] = useState(0);
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [status, setStatus] = useState(null); // 'correct' | 'wrong'
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);
  const EMBEDDED_TARGET = 3;

  const current = WORDS[order[qIdx % order.length]];

  useEffect(() => {
    setScrambled(scramble(current.word));
    setInput('');
    setStatus(null);
    setShowHint(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [qIdx]);

  function check() {
    if (!input.trim()) return;
    if (input.trim().toLowerCase() === current.word) {
      setStatus('correct');
      const newScore = score + 1;
      setScore(newScore);
      if (embeddedMode && newScore >= EMBEDDED_TARGET && onComplete) {
        setTimeout(() => onComplete(), 1000);
      } else {
        setTimeout(() => setQIdx(i => i + 1), 1200);
      }
    } else {
      setStatus('wrong');
      setShake(true);
      setTimeout(() => { setShake(false); setStatus(null); }, 700);
    }
  }

  function skip() {
    setQIdx(i => i + 1);
  }

  const letters = scrambled.toUpperCase().split('');

  const inner = (
    <div>
      {embeddedMode && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '10px 16px', marginBottom: 16, fontSize: '0.82rem', color: 'var(--success)', fontWeight: 600 }}>
          Unscramble {EMBEDDED_TARGET - score} more words to unlock! ({score}/{EMBEDDED_TARGET})
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        {!embeddedMode ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => navigate('/games')}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="page-title" style={{ marginBottom: 2 }}>Word Scramble</h1>
              <p className="page-subtitle">Rearrange the letters to form the word</p>
            </div>
          </div>
        ) : <div />}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--success)' }}>{score}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600 }}>SCORE</div>
            </div>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>#{qIdx + 1}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600 }}>WORD</div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 520, margin: '0 auto' }}>
          {/* Hint banner */}
          {showHint && (
            <div style={{
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 10, padding: '12px 16px', marginBottom: 20,
              display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.875rem', color: 'var(--text-2)'
            }}>
              <Lightbulb size={16} color="var(--warning)" />
              {current.hint}
            </div>
          )}

          {/* Scrambled letters */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 16, letterSpacing: 1 }}>SCRAMBLED WORD</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {letters.map((l, i) => (
                <div key={i} style={{
                  width: 52, height: 52,
                  background: 'var(--surface)',
                  border: '2px solid var(--border-2)',
                  borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)',
                  letterSpacing: 0,
                }}>
                  {l}
                </div>
              ))}
            </div>
          </div>

          {/* Input */}
          <div style={{ marginBottom: 16 }}>
            <input
              ref={inputRef}
              className="form-input"
              style={{
                width: '100%', textAlign: 'center',
                fontSize: '1.4rem', fontWeight: 700, letterSpacing: 4,
                padding: '14px',
                border: `2px solid ${status === 'correct' ? 'var(--success)' : status === 'wrong' ? 'var(--danger)' : 'var(--border-2)'}`,
                animation: shake ? 'shake 0.4s ease' : 'none',
                textTransform: 'uppercase',
              }}
              value={input}
              onChange={e => setInput(e.target.value.replace(/[^a-zA-Z]/g, ''))}
              onKeyDown={e => e.key === 'Enter' && check()}
              placeholder="Type your answer..."
              maxLength={current.word.length + 2}
            />
          </div>

          {/* Status feedback */}
          {status === 'correct' && (
            <div style={{ textAlign: 'center', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <CheckCircle2 size={20} color="var(--success)" />
              <span style={{ fontWeight: 700, color: 'var(--success)', fontSize: '1rem' }}>Correct! +1 point</span>
            </div>
          )}
          {status === 'wrong' && (
            <div style={{ textAlign: 'center', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <XCircle size={20} color="var(--danger)" />
              <span style={{ fontWeight: 600, color: 'var(--danger)', fontSize: '0.875rem' }}>Try again!</span>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '1rem' }} onClick={check}>
              Check Answer
            </button>
            <button className="btn btn-ghost" onClick={() => setShowHint(s => !s)} title="Show hint">
              <Lightbulb size={15} color={showHint ? 'var(--warning)' : undefined} />
            </button>
            <button className="btn btn-ghost" onClick={skip} title="Skip word">
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        <style>{`
          @keyframes shake {
            0%,100% { transform: translateX(0); }
            20% { transform: translateX(-8px); }
            40% { transform: translateX(8px); }
            60% { transform: translateX(-6px); }
            80% { transform: translateX(6px); }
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
