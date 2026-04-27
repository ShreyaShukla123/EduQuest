import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, AlertCircle, LogIn, UserPlus, BookOpen, Users, ArrowLeft, ChevronRight } from 'lucide-react';
import api from '../utils/api';

function RolePicker({ onPick }) {
  return (
    <div>
      <p style={{ textAlign: 'center', color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: 24 }}>
        Choose your role to get started
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <button
          type="button"
          onClick={() => onPick('student')}
          style={{
            background: 'var(--surface-2)',
            border: '2px solid var(--border)',
            borderRadius: 14,
            padding: '20px 22px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            textAlign: 'left',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'rgba(124,58,237,0.08)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'rgba(124,58,237,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <BookOpen size={22} color="var(--primary)" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '1rem' }}>I am a Student</div>
            <div style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginTop: 3 }}>
              Learn, play games & track progress
            </div>
          </div>
          <ChevronRight size={18} color="var(--text-3)" />
        </button>

        <button
          type="button"
          onClick={() => onPick('teacher')}
          style={{
            background: 'var(--surface-2)',
            border: '2px solid var(--border)',
            borderRadius: 14,
            padding: '20px 22px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            textAlign: 'left',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'rgba(6,182,212,0.08)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'rgba(6,182,212,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <Users size={22} color="var(--accent)" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '1rem' }}>I am a Teacher</div>
            <div style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginTop: 3 }}>
              Manage classes, tests & student progress
            </div>
          </div>
          <ChevronRight size={18} color="var(--text-3)" />
        </button>
      </div>
    </div>
  );
}

export default function Login() {
  const [mode, setMode] = useState('login');
  const [step, setStep] = useState(1); // 1 = role picker, 2 = details form
  const [form, setForm] = useState({ name: '', regNo: '', password: '', role: 'student', class: 1 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const update = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const switchMode = (m) => { setMode(m); setError(''); setStep(1); };

  const pickRole = (role) => {
    setForm(f => ({ ...f, role }));
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { regNo: form.regNo, password: form.password }
        : { name: form.name, regNo: form.regNo, password: form.password, role: form.role, class: Number(form.class) };
      const res = await api.post(endpoint, payload);
      login(res.data.token, res.data.user);
      navigate(res.data.user.role === 'teacher' ? '/teacher' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const roleColor = form.role === 'teacher' ? 'var(--accent)' : 'var(--primary)';

  return (
    <div className="login-page">
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 56, height: 56, background: 'var(--primary)', borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px', boxShadow: '0 0 32px rgba(124,58,237,0.4)'
          }}>
            <GraduationCap size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.4px' }}>EduQuest</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginTop: 4 }}>Gamified Learning for Rural Schools</p>
        </div>

        <div className="login-card">
          {/* Tabs */}
          <div className="tabs">
            <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => switchMode('login')}>Sign In</button>
            <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => switchMode('register')}>Create Account</button>
          </div>

          {error && (
            <div className="error-msg">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">REGISTRATION NUMBER</label>
                <input className="form-input" name="regNo" placeholder="e.g. 12210001" value={form.regNo} onChange={update} required />
              </div>
              <div className="form-group" style={{ marginBottom: 22 }}>
                <label className="form-label">PASSWORD</label>
                <input className="form-input" type="password" name="password" placeholder="Enter password" value={form.password} onChange={update} required />
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                <LogIn size={16} /> {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* REGISTER — STEP 1: Role Picker */}
          {mode === 'register' && step === 1 && (
            <RolePicker onPick={pickRole} />
          )}

          {/* REGISTER — STEP 2: Details form */}
          {mode === 'register' && step === 2 && (
            <form onSubmit={handleSubmit}>
              {/* Role badge + back */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '5px 8px' }}
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft size={14} />
                </button>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: `${form.role === 'teacher' ? 'rgba(6,182,212,0.1)' : 'rgba(124,58,237,0.1)'}`,
                  border: `1px solid ${roleColor}`,
                  borderRadius: 8, padding: '5px 12px',
                }}>
                  {form.role === 'teacher'
                    ? <Users size={14} color={roleColor} />
                    : <BookOpen size={14} color={roleColor} />
                  }
                  <span style={{ fontWeight: 700, fontSize: '0.8rem', color: roleColor, textTransform: 'capitalize' }}>
                    {form.role}
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">FULL NAME</label>
                <input className="form-input" name="name" placeholder="Enter your full name" value={form.name} onChange={update} required />
              </div>
              <div className="form-group">
                <label className="form-label">REGISTRATION NUMBER</label>
                <input className="form-input" name="regNo" placeholder={form.role === 'teacher' ? 'e.g. TCH002' : 'e.g. 12210005'} value={form.regNo} onChange={update} required />
              </div>
              {form.role === 'student' && (
                <div className="form-group">
                  <label className="form-label">CLASS</label>
                  <select className="form-select" name="class" value={form.class} onChange={update}>
                    {[1,2,3,4].map(c => <option key={c} value={c}>Class {c}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group" style={{ marginBottom: 22 }}>
                <label className="form-label">PASSWORD</label>
                <input className="form-input" type="password" name="password" placeholder="Create a password" value={form.password} onChange={update} required />
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}
                style={{ background: form.role === 'teacher' ? 'var(--accent)' : undefined }}
              >
                <UserPlus size={16} /> {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {/* Demo credentials */}
          <div style={{
            marginTop: 20, padding: '12px 14px',
            background: 'var(--surface-2)', borderRadius: 10,
            border: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-2)'
          }}>
            <div style={{ fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, fontSize: '0.7rem', letterSpacing: '0.4px' }}>DEMO CREDENTIALS</div>
            <div>Student: <code style={{ color: 'var(--primary)', background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 4 }}>12210001</code> / <code style={{ color: 'var(--primary)', background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 4 }}>student123</code></div>
            <div style={{ marginTop: 4 }}>Teacher: <code style={{ color: 'var(--accent)', background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 4 }}>TCH001</code> / <code style={{ color: 'var(--accent)', background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 4 }}>teacher123</code></div>
          </div>
        </div>
      </div>
    </div>
  );
}
