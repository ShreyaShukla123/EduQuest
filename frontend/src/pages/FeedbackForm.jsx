import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { Star, CheckCircle2, Send, ArrowLeft } from 'lucide-react';

export default function FeedbackForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({ subject: 'General', rating: 0, message: '' });
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/subjects?class=${user?.class}`).then(r => setSubjects(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) { setError('Please give a star rating.'); return; }
    if (!form.message.trim()) { setError('Please write a message.'); return; }
    setError(''); setLoading(true);
    try {
      await api.post('/feedback', form);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="layout">
        <Navbar />
        <main className="main-content">
          <div style={{ maxWidth: 480, margin: '60px auto', textAlign: 'center' }}>
            <CheckCircle2 size={56} color="var(--success)" style={{ marginBottom: 20 }} />
            <h2 style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--text)', marginBottom: 8 }}>
              Thank you for your feedback!
            </h2>
            <p style={{ color: 'var(--text-2)', marginBottom: 28 }}>
              Your teacher will review your message. Keep up the great work! 🌟
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => { setSubmitted(false); setForm({ subject: 'General', rating: 0, message: '' }); }}>
                Send Another
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('/')}>
                Back to Dashboard
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => navigate('/')}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="page-title" style={{ marginBottom: 2 }}>Give Feedback</h1>
            <p className="page-subtitle">Help your teacher improve the learning experience</p>
          </div>
        </div>

        <div style={{ maxWidth: 520 }}>
          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '10px 16px', marginBottom: 16, fontSize: '0.85rem', color: 'var(--danger)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Subject */}
            <div className="form-group">
              <label className="form-label">SUBJECT (optional)</label>
              {subjects.length > 0 ? (
                <select className="form-select" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                  <option value="General">General</option>
                  {subjects.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                </select>
              ) : (
                <input className="form-input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="e.g. Maths" />
              )}
            </div>

            {/* Star rating */}
            <div className="form-group">
              <label className="form-label">HOW WAS YOUR EXPERIENCE?</label>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, rating: n }))}
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                      transform: (hover >= n || form.rating >= n) ? 'scale(1.2)' : 'scale(1)',
                      transition: 'transform 0.1s',
                    }}
                  >
                    <Star
                      size={32}
                      color="var(--warning)"
                      fill={n <= (hover || form.rating) ? 'var(--warning)' : 'none'}
                    />
                  </button>
                ))}
              </div>
              {form.rating > 0 && (
                <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--text-2)', fontWeight: 600 }}>
                  {['', '😕 Poor', '😐 Fair', '😊 Good', '😄 Great', '🌟 Excellent!'][form.rating]}
                </div>
              )}
            </div>

            {/* Message */}
            <div className="form-group">
              <label className="form-label">YOUR MESSAGE</label>
              <textarea
                className="form-input"
                style={{ minHeight: 120, resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6 }}
                placeholder="Tell your teacher what you liked, what was hard, or how they can help you better…"
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                maxLength={500}
              />
              <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', textAlign: 'right', marginTop: 4 }}>
                {form.message.length}/500
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={loading}
            >
              <Send size={16} /> {loading ? 'Sending…' : 'Send Feedback'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
