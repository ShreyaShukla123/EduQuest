import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { CheckCircle2, Lock, Play, RotateCcw, Clock, Zap, Trophy, Plus, X, Trash2, Edit2, ChevronDown, ChevronUp } from 'lucide-react';

const emptyQuestion = () => ({ question: '', options: ['', '', '', ''], correct: 0, points: 10 });
const emptyForm = () => ({
  levelNumber: '', class: 1, subject: '', title: '', description: '',
  passingScore: 60, timeLimit: 300, badge: '',
  questions: [emptyQuestion()]
});

function QuestionEditor({ q, idx, onChange, onRemove, canRemove }) {
  return (
    <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px', marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-3)' }}>QUESTION {idx + 1}</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="form-group" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
            <label style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontWeight: 600 }}>PTS</label>
            <input
              type="number" min="1" max="100"
              className="form-input" style={{ width: 60, padding: '5px 8px', fontSize: '0.82rem' }}
              value={q.points}
              onChange={e => onChange(idx, 'points', Number(e.target.value))}
            />
          </div>
          {canRemove && (
            <button type="button" className="btn btn-ghost" style={{ padding: '5px 8px', color: 'var(--danger)' }} onClick={() => onRemove(idx)}>
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
      <input
        className="form-input" style={{ marginBottom: 10 }}
        placeholder="Question text..."
        value={q.question}
        onChange={e => onChange(idx, 'question', e.target.value)}
        required
      />
      {q.options.map((opt, oi) => (
        <div key={oi} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 7 }}>
          <input
            type="radio" name={`correct-${idx}`}
            checked={q.correct === oi}
            onChange={() => onChange(idx, 'correct', oi)}
            style={{ accentColor: 'var(--success)', flexShrink: 0 }}
            title="Mark as correct answer"
          />
          <input
            className="form-input" style={{ flex: 1, padding: '7px 10px' }}
            placeholder={`Option ${String.fromCharCode(65 + oi)}`}
            value={opt}
            onChange={e => {
              const opts = [...q.options];
              opts[oi] = e.target.value;
              onChange(idx, 'options', opts);
            }}
            required
          />
          {q.correct === oi && (
            <CheckCircle2 size={15} color="var(--success)" style={{ flexShrink: 0 }} />
          )}
        </div>
      ))}
      <p style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 4 }}>Select the radio button next to the correct answer</p>
    </div>
  );
}

function LevelFormModal({ initial, classFilter, onSave, onClose }) {
  const [form, setForm] = useState(initial || { ...emptyForm(), class: classFilter });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const updateQ = (idx, field, val) => {
    const qs = form.questions.map((q, i) => i === idx ? { ...q, [field]: val } : q);
    setField('questions', qs);
  };
  const addQ = () => setField('questions', [...form.questions, emptyQuestion()]);
  const removeQ = (idx) => setField('questions', form.questions.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    for (const [i, q] of form.questions.entries()) {
      if (!q.question.trim()) { setError(`Question ${i + 1} text is empty`); return; }
      if (q.options.some(o => !o.trim())) { setError(`All options in Question ${i + 1} must be filled`); return; }
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, color: 'var(--text)' }}>{initial ? 'Edit Level' : 'Create New Level'}</h3>
          <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={onClose}><X size={16} /></button>
        </div>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: '0.83rem', color: 'var(--danger)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Basic info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">LEVEL NUMBER</label>
              <input type="number" min="1" className="form-input" value={form.levelNumber} onChange={e => setField('levelNumber', Number(e.target.value))} required />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">CLASS</label>
              <select className="form-select" value={form.class} onChange={e => setField('class', Number(e.target.value))}>
                {[1,2,3,4].map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">SUBJECT</label>
              <input className="form-input" value={form.subject} onChange={e => setField('subject', e.target.value)} required />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">TITLE</label>
              <input className="form-input" value={form.title} onChange={e => setField('title', e.target.value)} required />
            </div>
            <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
              <label className="form-label">DESCRIPTION</label>
              <input className="form-input" value={form.description} onChange={e => setField('description', e.target.value)} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">PASSING SCORE (%)</label>
              <input type="number" min="1" max="100" className="form-input" value={form.passingScore} onChange={e => setField('passingScore', Number(e.target.value))} required />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">TIME LIMIT (seconds)</label>
              <input type="number" min="30" className="form-input" value={form.timeLimit} onChange={e => setField('timeLimit', Number(e.target.value))} required />
            </div>
            <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
              <label className="form-label">BADGE NAME (optional)</label>
              <input className="form-input" placeholder="e.g. Math Champion" value={form.badge} onChange={e => setField('badge', e.target.value)} />
            </div>
          </div>

          {/* Questions */}
          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)', marginBottom: 10, marginTop: 8 }}>
            Questions ({form.questions.length})
          </div>
          {form.questions.map((q, i) => (
            <QuestionEditor key={i} q={q} idx={i} onChange={updateQ} onRemove={removeQ} canRemove={form.questions.length > 1} />
          ))}
          <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginBottom: 18 }} onClick={addQ}>
            <Plus size={14} /> Add Question
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={saving}>
              {saving ? 'Saving...' : (initial ? 'Save Changes' : 'Create Level')}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}><X size={14} /> Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function LevelCard({ level, isTeacher, onClick, onEdit, onDelete }) {
  const passed = level.userScore?.passed;
  const attempted = !!level.userScore;

  return (
    <div className={`level-card ${passed ? 'passed' : ''}`} onClick={() => !isTeacher && onClick(level._id)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div className={`level-num-badge ${passed ? 'passed' : ''}`}>
          {passed
            ? <CheckCircle2 size={16} />
            : <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{level.levelNumber}</span>
          }
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {level.badge && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Trophy size={13} color="var(--warning)" />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600 }}>Badge</span>
            </div>
          )}
          {isTeacher && (
            <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
              <button
                className="btn btn-ghost" style={{ padding: '5px 7px' }}
                title="Edit level"
                onClick={() => onEdit(level)}
              >
                <Edit2 size={13} />
              </button>
              <button
                className="btn btn-ghost" style={{ padding: '5px 7px', color: 'var(--danger)' }}
                title="Delete level"
                onClick={() => onDelete(level)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>
      </div>

      <span className="subject-tag">{level.subject}</span>
      <h3 style={{ fontWeight: 700, margin: '10px 0 4px', fontSize: '1rem', color: 'var(--text)' }}>{level.title}</h3>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 14, lineHeight: 1.5 }}>{level.description}</p>

      {attempted ? (
        <>
          <div className="progress-wrap" style={{ marginBottom: 8 }}>
            <div className={`progress-fill ${passed ? 'success' : 'danger'}`} style={{ width: `${level.userScore.percentage}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 14 }}>
            <span>Best score: {level.userScore.percentage}%</span>
            <span>{level.userScore.attempts} attempt{level.userScore.attempts > 1 ? 's' : ''}</span>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem', color: 'var(--text-3)', marginBottom: 14 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Zap size={12} /> {level.questions?.length || '?'} questions
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} /> {level.timeLimit}s
          </span>
        </div>
      )}

      {!isTeacher && (
        <button
          className={`btn ${passed ? 'btn-ghost' : 'btn-primary'}`}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {passed
            ? <><RotateCcw size={14} /> Retry</>
            : attempted
              ? <><Play size={14} /> Continue</>
              : <><Play size={14} /> Start Level</>
          }
        </button>
      )}
      {isTeacher && (
        <button
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', fontSize: '0.8rem' }}
          onClick={e => { e.stopPropagation(); onClick(level._id); }}
        >
          <Play size={13} /> Preview Quiz
        </button>
      )}
    </div>
  );
}

export default function Levels() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isTeacher = user?.role === 'teacher';
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState(user?.class || 1);
  const [showCreate, setShowCreate] = useState(false);
  const [editLevel, setEditLevel] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = (cls) => {
    setLoading(true);
    api.get(`/levels/class/${cls}`)
      .then(res => setLevels(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(classFilter); }, [classFilter]);

  const passed = levels.filter(l => l.userScore?.passed).length;

  const handleCreate = async (form) => {
    await api.post('/levels', form);
    load(classFilter);
  };

  const handleEdit = async (form) => {
    await api.put(`/levels/${editLevel._id}`, form);
    load(classFilter);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/levels/${deleteTarget._id}`);
      setDeleteTarget(null);
      load(classFilter);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">Levels</h1>
            <p className="page-subtitle">{isTeacher ? 'Manage quiz levels for students' : 'Complete levels to earn points and badges'}</p>
          </div>
          {isTeacher && (
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <Plus size={15} /> Create Level
            </button>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div className="filter-tabs">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-3)', fontWeight: 600, alignSelf: 'center', marginRight: 4 }}>Class</span>
            {[1,2,3,4].map(c => (
              <button key={c} className={`filter-tab ${classFilter == c ? 'active' : ''}`} onClick={() => setClassFilter(c)}>
                {c}
              </button>
            ))}
          </div>
          {levels.length > 0 && !isTeacher && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--surface)', border: '1px solid var(--border)',
              padding: '6px 14px', borderRadius: 99, fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)'
            }}>
              <CheckCircle2 size={13} color="var(--success)" />
              {passed} / {levels.length} passed
            </div>
          )}
          {levels.length > 0 && isTeacher && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--surface)', border: '1px solid var(--border)',
              padding: '6px 14px', borderRadius: 99, fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)'
            }}>
              {levels.length} level{levels.length !== 1 ? 's' : ''} in Class {classFilter}
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-3)' }}>Loading levels...</div>
        ) : levels.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <Lock size={32} color="var(--text-3)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-2)', fontWeight: 500 }}>No levels available for Class {classFilter} yet.</p>
            {isTeacher && (
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowCreate(true)}>
                <Plus size={14} /> Create First Level
              </button>
            )}
          </div>
        ) : (
          <div className="levels-grid">
            {levels.map(level => (
              <LevelCard
                key={level._id}
                level={level}
                isTeacher={isTeacher}
                onClick={(id) => navigate(`/levels/${id}`)}
                onEdit={(l) => setEditLevel(l)}
                onDelete={(l) => setDeleteTarget(l)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Create modal */}
      {showCreate && (
        <LevelFormModal
          classFilter={classFilter}
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* Edit modal */}
      {editLevel && (
        <LevelFormModal
          initial={editLevel}
          classFilter={classFilter}
          onSave={handleEdit}
          onClose={() => setEditLevel(null)}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-content" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>Delete Level</h3>
            <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: 20 }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{deleteTarget.title}</strong>?
              All student scores for this level will also be removed.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ background: 'var(--danger)', flex: 1, justifyContent: 'center' }} onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
