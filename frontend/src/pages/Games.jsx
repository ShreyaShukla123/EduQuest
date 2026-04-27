import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const GAMES = [
  {
    path: '/games/memory',
    emoji: '🃏',
    title: 'Memory Match',
    desc: 'Flip cards and find matching pairs. Great for memory and focus!',
    tags: ['Memory', 'All Classes'],
    color: 'var(--primary)',
    bg: 'rgba(124,58,237,0.1)',
    border: 'rgba(124,58,237,0.25)',
  },
  {
    path: '/games/word-scramble',
    emoji: '🔤',
    title: 'Word Scramble',
    desc: 'Unscramble the mixed-up letters to find the hidden word.',
    tags: ['English', 'Spelling'],
    color: 'var(--accent)',
    bg: 'rgba(6,182,212,0.1)',
    border: 'rgba(6,182,212,0.25)',
  },
  {
    path: '/games/math',
    emoji: '🔢',
    title: 'Math Puzzle',
    desc: 'Solve addition, subtraction and multiplication problems. Three difficulty levels!',
    tags: ['Maths', 'All Classes'],
    color: 'var(--success)',
    bg: 'rgba(16,185,129,0.1)',
    border: 'rgba(16,185,129,0.25)',
  },
  {
    path: '/games/hangman',
    emoji: '🪝',
    title: 'Hangman',
    desc: 'Guess the secret word one letter at a time before the figure is drawn.',
    tags: ['English', 'Vocabulary'],
    color: 'var(--warning)',
    bg: 'rgba(245,158,11,0.1)',
    border: 'rgba(245,158,11,0.25)',
  },
  {
    path: '/games/numbers',
    emoji: '🔢',
    title: 'Number Sort',
    desc: 'Drag and swap the number tiles to put them in the right order!',
    tags: ['Maths', 'Logic'],
    color: '#f472b6',
    bg: 'rgba(244,114,182,0.1)',
    border: 'rgba(244,114,182,0.25)',
  },
];

export default function Games() {
  const navigate = useNavigate();

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ marginBottom: 32 }}>
          <h1 className="page-title">Games</h1>
          <p className="page-subtitle">Learn while having fun! Pick a game to play.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {GAMES.map(game => (
            <div
              key={game.path}
              className="card"
              onClick={() => navigate(game.path)}
              style={{
                cursor: 'pointer',
                border: `1px solid ${game.border}`,
                transition: 'all 0.2s',
                padding: '24px',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = game.color;
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = `0 8px 24px ${game.bg}`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = game.border;
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: game.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.8rem', marginBottom: 16
              }}>
                {game.emoji}
              </div>
              <h3 style={{ fontWeight: 800, color: 'var(--text)', marginBottom: 8, fontSize: '1.05rem' }}>
                {game.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 16 }}>
                {game.desc}
              </p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {game.tags.map(tag => (
                  <span key={tag} style={{
                    background: game.bg,
                    border: `1px solid ${game.border}`,
                    borderRadius: 6, padding: '3px 9px',
                    fontSize: '0.72rem', fontWeight: 700,
                    color: game.color, letterSpacing: '0.3px'
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
