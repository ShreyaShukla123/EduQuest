import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import {
  LayoutDashboard, Users, Gamepad2, BookOpen, Tag, MessageCircle,
  Plus, Trash2, Edit2, Star, ChevronDown, ChevronUp, X, Search,
  Trophy, TrendingUp, Target, FileText, Video, StickyNote, CheckCircle2
} from 'lucide-react';

const TABS = [
  { id: 'overview',  label: 'Overview',  icon: LayoutDashboard },
  { id: 'students',  label: 'Students',  icon: Users },
  { id: 'tests',     label: 'Tests',     icon: Gamepad2 },
  { id: 'modules',   label: 'Modules',   icon: BookOpen },
  { id: 'subjects',  label: 'Subjects',  icon: Tag },
  { id: 'feedback',  label: 'Feedback',  icon: MessageCircle },
];

/* ─── Overview Tab ─────────────────────────────── */
function OverviewTab({ students, levels, materials, feedback }) {
  const byClass = [1,2,3,4].map(c => students.filter(s => s.class === c).length);
  const gamified = levels.filter(l => l.type === 'gamified').length;
  const normal   = levels.filter(l => l.type === 'normal').length;
  const avgPoints = students.length
    ? Math.round(students.reduce((s, u) => s + (u.totalPoints || 0), 0) / students.length) : 0;

  const stats = [
    { label: 'Total Students', value: students.length, color: 'var(--primary)', icon: Users },
    { label: 'Normal Tests',   value: normal,           color: 'var(--accent)',  icon: Gamepad2 },
    { label: 'Gamified Tests', value: gamified,         color: 'var(--success)', icon: Target },
    { label: 'Study Modules',  value: materials.length, color: 'var(--warning)', icon: BookOpen },
    { label: 'Avg Points',     value: avgPoints,        color: '#f472b6',        icon: Star },
    { label: 'Feedback Items', value: feedback.length,  color: 'var(--accent)',  icon: MessageCircle },
  ];

  return (
    <div>
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon-wrap" style={{ background: `${s.color}18` }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-3)', letterSpacing: 1, marginBottom: 12 }}>STUDENTS BY CLASS</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
        {[1,2,3,4].map((c,i) => (
          <div key={c} className="card" style={{ textAlign: 'center', padding: '18px 12px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>{byClass[i]}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, marginTop: 4 }}>Class {c}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Students Tab ─────────────────────────────── */
function StudentsTab() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/progress/students/all-reports').then(r => setReports(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = reports.filter(r => {
    const matchClass = classFilter === 'all' || r.user.class === Number(classFilter);
    const matchSearch = !search || r.user.name.toLowerCase().includes(search.toLowerCase()) || r.user.regNo.toLowerCase().includes(search.toLowerCase());
    return matchClass && matchSearch;
  });

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-3)' }}>Loading reports…</div>;

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input className="form-input" style={{ paddingLeft: 34 }} placeholder="Search students…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 130 }} value={classFilter} onChange={e => setClassFilter(e.target.value)}>
          <option value="all">All Classes</option>
          {[1,2,3,4].map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
      </div>

      {filtered.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-3)' }}>No students found</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(({ user: u, scores, badges, stats }) => (
          <div key={u._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{ padding: '14px 18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }}
              onClick={() => setExpanded(expanded === u._id ? null : u._id)}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--primary)', fontSize: '0.9rem', flexShrink: 0 }}>
                {u.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.9rem' }}>{u.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{u.regNo} · Class {u.class}</div>
              </div>
              <div style={{ display: 'flex', gap: 18, fontSize: '0.78rem', color: 'var(--text-2)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Star size={12} color="var(--warning)" />{u.totalPoints || 0} pts</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircle2 size={12} color="var(--success)" />{stats.passedLevels} passed</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><TrendingUp size={12} color="var(--accent)" />{stats.avgScore}%</span>
              </div>
              {expanded === u._id ? <ChevronUp size={16} color="var(--text-3)" /> : <ChevronDown size={16} color="var(--text-3)" />}
            </div>

            {expanded === u._id && (
              <div style={{ borderTop: '1px solid var(--border)', padding: '16px 18px', background: 'var(--surface-2)' }}>
                {scores.length === 0 ? (
                  <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No test attempts yet.</p>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ color: 'var(--text-3)', fontWeight: 600, fontSize: '0.72rem' }}>
                        <th style={{ textAlign: 'left', paddingBottom: 8 }}>TEST</th>
                        <th style={{ textAlign: 'left', paddingBottom: 8 }}>SUBJECT</th>
                        <th style={{ textAlign: 'left', paddingBottom: 8 }}>TYPE</th>
                        <th style={{ textAlign: 'right', paddingBottom: 8 }}>SCORE</th>
                        <th style={{ textAlign: 'right', paddingBottom: 8 }}>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scores.map(s => (
                        <tr key={s._id} style={{ borderTop: '1px solid var(--border)' }}>
                          <td style={{ padding: '8px 0', color: 'var(--text)' }}>{s.level?.title || 'Deleted'}</td>
                          <td style={{ color: 'var(--text-2)' }}>{s.level?.subject}</td>
                          <td><span style={{ fontSize: '0.7rem', fontWeight: 700, color: s.level?.type === 'gamified' ? 'var(--success)' : 'var(--accent)', background: s.level?.type === 'gamified' ? 'rgba(16,185,129,0.1)' : 'rgba(6,182,212,0.1)', borderRadius: 4, padding: '2px 6px' }}>{s.level?.type || 'normal'}</span></td>
                          <td style={{ textAlign: 'right', color: 'var(--text)' }}>{s.percentage}%</td>
                          <td style={{ textAlign: 'right' }}>
                            <span style={{ color: s.passed ? 'var(--success)' : 'var(--danger)', fontWeight: 700, fontSize: '0.72rem' }}>
                              {s.passed ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {badges.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {badges.map(b => (
                      <span key={b._id} style={{ fontSize: '0.72rem', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 6, padding: '2px 8px', color: 'var(--warning)', fontWeight: 600 }}>
                        🏆 {b.badgeName}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Tests Tab ─────────────────────────────────── */
function TestsTab({ subjects }) {
  const navigate = useNavigate();
  const [classFilter, setClassFilter] = useState(1);
  const [typeTab, setTypeTab] = useState('normal');
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const emptyQuestion = () => ({ question: '', options: ['', '', '', ''], correct: 0, points: 10 });
  const emptyForm = () => ({ levelNumber: '', class: classFilter, subject: '', title: '', description: '', passingScore: 60, timeLimit: 300, badge: '', type: typeTab, sequenceOrder: '', unlockPuzzle: '', questions: [emptyQuestion()] });
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(() => {
    setLoading(true);
    api.get(`/levels/class/${classFilter}?type=${typeTab}`).then(r => setLevels(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [classFilter, typeTab]);

  useEffect(() => { load(); }, [load]);

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const updateQ = (idx, field, val) => {
    const qs = form.questions.map((q, i) => i === idx ? { ...q, [field]: val } : q);
    setField('questions', qs);
  };

  const openCreate = () => { setEditTarget(null); setForm({ ...emptyForm(), class: classFilter, type: typeTab }); setShowForm(true); };
  const openEdit = (lvl) => {
    setEditTarget(lvl);
    setForm({
      levelNumber: lvl.levelNumber, class: lvl.class, subject: lvl.subject, title: lvl.title,
      description: lvl.description || '', passingScore: lvl.passingScore, timeLimit: lvl.timeLimit,
      badge: lvl.badge || '', type: lvl.type || 'normal', sequenceOrder: lvl.sequenceOrder || '',
      unlockPuzzle: lvl.unlockPuzzle || '',
      questions: lvl.questions?.length ? lvl.questions : [emptyQuestion()]
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editTarget) await api.put(`/levels/${editTarget._id}`, form);
      else await api.post('/levels', form);
      setShowForm(false); load();
    } catch (err) { alert(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await api.delete(`/levels/${deleteTarget._id}`); setDeleteTarget(null); load(); }
    finally { setDeleting(false); }
  };

  const classSubjects = subjects.filter(s => s.class === classFilter).map(s => s.name);

  return (
    <div>
      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="filter-tabs">
            {[1,2,3,4].map(c => <button key={c} className={`filter-tab ${classFilter===c?'active':''}`} onClick={() => setClassFilter(c)}>Class {c}</button>)}
          </div>
          <div className="filter-tabs">
            <button className={`filter-tab ${typeTab==='normal'?'active':''}`} onClick={() => setTypeTab('normal')}>Normal</button>
            <button className={`filter-tab ${typeTab==='gamified'?'active':''}`} onClick={() => setTypeTab('gamified')}>Gamified</button>
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> Add Test</button>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-3)' }}>Loading…</div>
        : levels.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <Gamepad2 size={28} color="var(--text-3)" style={{ margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-2)', marginBottom: 14 }}>No {typeTab} tests for Class {classFilter} yet.</p>
            <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> Create First Test</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {levels.map(lvl => (
              <div key={lvl._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.9rem' }}>{lvl.title}</span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: lvl.type === 'gamified' ? 'var(--success)' : 'var(--accent)', background: lvl.type === 'gamified' ? 'rgba(16,185,129,0.1)' : 'rgba(6,182,212,0.1)', borderRadius: 4, padding: '1px 6px' }}>{lvl.type}</span>
                    {lvl.unlockPuzzle && <span style={{ fontSize: '0.68rem', color: 'var(--warning)', background: 'rgba(245,158,11,0.1)', borderRadius: 4, padding: '1px 6px' }}>🧩 {lvl.unlockPuzzle}</span>}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                    {lvl.subject} · Level {lvl.levelNumber} · Pass: {lvl.passingScore}% · {lvl.timeLimit}s
                    {lvl.type === 'gamified' && ` · Seq: ${lvl.sequenceOrder}`}
                  </div>
                </div>
                <button className="btn btn-ghost" style={{ padding: '6px 8px' }} onClick={() => openEdit(lvl)}><Edit2 size={13} /></button>
                <button className="btn btn-ghost" style={{ padding: '6px 8px', color: 'var(--danger)' }} onClick={() => setDeleteTarget(lvl)}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )
      }

      {/* Create/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--text)' }}>{editTarget ? 'Edit Test' : 'Create New Test'}</h3>
              <button className="btn btn-ghost" style={{ padding: '7px 10px' }} onClick={() => setShowForm(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">TYPE</label>
                  <select className="form-select" value={form.type} onChange={e => setField('type', e.target.value)}>
                    <option value="normal">Normal</option>
                    <option value="gamified">Gamified</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">CLASS</label>
                  <select className="form-select" value={form.class} onChange={e => setField('class', Number(e.target.value))}>
                    {[1,2,3,4].map(c => <option key={c} value={c}>Class {c}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">SUBJECT</label>
                  {classSubjects.length > 0
                    ? <select className="form-select" value={form.subject} onChange={e => setField('subject', e.target.value)} required>
                        <option value="">Select subject</option>
                        {classSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    : <input className="form-input" value={form.subject} onChange={e => setField('subject', e.target.value)} placeholder="e.g. Maths" required />
                  }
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
                  <label className="form-label">LEVEL NUMBER</label>
                  <input type="number" min="1" className="form-input" value={form.levelNumber} onChange={e => setField('levelNumber', Number(e.target.value))} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">PASSING SCORE (%)</label>
                  <input type="number" min="1" max="100" className="form-input" value={form.passingScore} onChange={e => setField('passingScore', Number(e.target.value))} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">TIME LIMIT (sec)</label>
                  <input type="number" min="30" className="form-input" value={form.timeLimit} onChange={e => setField('timeLimit', Number(e.target.value))} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">BADGE NAME (optional)</label>
                  <input className="form-input" value={form.badge} onChange={e => setField('badge', e.target.value)} placeholder="e.g. Math Star" />
                </div>
                {form.type === 'gamified' && (
                  <>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">SEQUENCE ORDER</label>
                      <input type="number" min="1" className="form-input" value={form.sequenceOrder} onChange={e => setField('sequenceOrder', Number(e.target.value))} required />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">UNLOCK PUZZLE</label>
                      <select className="form-select" value={form.unlockPuzzle} onChange={e => setField('unlockPuzzle', e.target.value)}>
                        <option value="">None (first test)</option>
                        <option value="math">Math Puzzle</option>
                        <option value="memory">Memory Match</option>
                        <option value="hangman">Hangman</option>
                        <option value="wordsort">Word Scramble</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              {/* Questions */}
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)', marginBottom: 10 }}>Questions ({form.questions.length})</div>
              {form.questions.map((q, i) => (
                <div key={i} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)' }}>Q{i+1}</span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <input type="number" min="1" className="form-input" style={{ width: 60, padding: '4px 8px', fontSize: '0.8rem' }} value={q.points} onChange={e => updateQ(i, 'points', Number(e.target.value))} />
                      {form.questions.length > 1 && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 6px', color: 'var(--danger)' }} onClick={() => setField('questions', form.questions.filter((_,ii) => ii !== i))}><Trash2 size={12} /></button>
                      )}
                    </div>
                  </div>
                  <input className="form-input" style={{ marginBottom: 8 }} placeholder="Question text…" value={q.question} onChange={e => updateQ(i, 'question', e.target.value)} required />
                  {q.options.map((opt, oi) => (
                    <div key={oi} style={{ display: 'flex', gap: 7, alignItems: 'center', marginBottom: 6 }}>
                      <input type="radio" name={`correct-${i}`} checked={q.correct === oi} onChange={() => updateQ(i, 'correct', oi)} style={{ accentColor: 'var(--success)', flexShrink: 0 }} />
                      <input className="form-input" style={{ flex: 1, padding: '6px 10px' }} placeholder={`Option ${String.fromCharCode(65+oi)}`} value={opt} onChange={e => { const o=[...q.options]; o[oi]=e.target.value; updateQ(i,'options',o); }} required />
                    </div>
                  ))}
                </div>
              ))}
              <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginBottom: 16 }} onClick={() => setField('questions', [...form.questions, emptyQuestion()])}>
                <Plus size={13} /> Add Question
              </button>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {editTarget ? 'Save Changes' : 'Create Test'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-content" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>Delete Test</h3>
            <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: 20 }}>Delete <strong>{deleteTarget.title}</strong>? All student scores will also be removed.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ background: 'var(--danger)', flex: 1, justifyContent: 'center' }} onClick={handleDelete} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</button>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Modules Tab ───────────────────────────────── */
function ModulesTab() {
  const [classFilter, setClassFilter] = useState(1);
  const [typeFilter, setTypeFilter] = useState('all');
  const [materials, setMaterials] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '', type: 'video', link: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    api.get(`/materials/class/${classFilter}`).then(r => setMaterials(r.data)).catch(() => {});
  }, [classFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = typeFilter === 'all' ? materials : materials.filter(m => m.type === typeFilter);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post('/materials', { ...form, class: classFilter });
    setShowAdd(false); setForm({ title: '', subject: '', type: 'video', link: '', description: '' }); load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await api.delete(`/materials/${deleteTarget._id}`); setDeleteTarget(null); load(); }
    finally { setDeleting(false); }
  };

  const typeIcon = { video: Video, pdf: FileText, notes: StickyNote };
  const typeColor = { video: 'var(--accent)', pdf: 'var(--warning)', notes: 'var(--primary)' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="filter-tabs">
            {[1,2,3,4].map(c => <button key={c} className={`filter-tab ${classFilter===c?'active':''}`} onClick={() => setClassFilter(c)}>Class {c}</button>)}
          </div>
          <div className="filter-tabs">
            {[['all','All'], ['video','Video'], ['pdf','PDF'], ['notes','Notes']].map(([v,l]) => (
              <button key={v} className={`filter-tab ${typeFilter===v?'active':''}`} onClick={() => setTypeFilter(v)}>{l}</button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={14} /> Add Module</button>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <BookOpen size={28} color="var(--text-3)" style={{ margin: '0 auto 10px' }} />
          <p style={{ color: 'var(--text-2)', marginBottom: 14 }}>No modules for Class {classFilter} yet.</p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={14} /> Add First Module</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {filtered.map(m => {
            const Icon = typeIcon[m.type] || FileText;
            const color = typeColor[m.type] || 'var(--primary)';
            return (
              <div key={m._id} className="card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={18} color={color} />
                  </div>
                  <button className="btn btn-ghost" style={{ padding: '4px 6px', color: 'var(--danger)' }} onClick={() => setDeleteTarget(m)}><Trash2 size={12} /></button>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text)', marginBottom: 3 }}>{m.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{m.subject} · {m.type.toUpperCase()}</div>
                {m.description && <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 6 }}>{m.description}</p>}
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--text)' }}>Add Module</h3>
              <button className="btn btn-ghost" style={{ padding: '6px 9px' }} onClick={() => setShowAdd(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleAdd}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                  <label className="form-label">TITLE</label>
                  <input className="form-input" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">SUBJECT</label>
                  <input className="form-input" value={form.subject} onChange={e => setForm(f => ({...f, subject: e.target.value}))} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">TYPE</label>
                  <select className="form-select" value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))}>
                    <option value="video">Video</option>
                    <option value="pdf">PDF</option>
                    <option value="notes">Notes</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                  <label className="form-label">LINK / URL</label>
                  <input className="form-input" type="url" value={form.link} onChange={e => setForm(f => ({...f, link: e.target.value}))} required placeholder="https://…" />
                </div>
                <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                  <label className="form-label">DESCRIPTION</label>
                  <input className="form-input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Add Module</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-content" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>Delete Module</h3>
            <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: 20 }}>Delete <strong>{deleteTarget.title}</strong>?</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ background: 'var(--danger)', flex: 1, justifyContent: 'center' }} onClick={handleDelete} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</button>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Subjects Tab ──────────────────────────────── */
function SubjectsTab() {
  const [classFilter, setClassFilter] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get(`/subjects?class=${classFilter}`).then(r => setSubjects(r.data)).catch(() => {});
  }, [classFilter]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true); setError('');
    try {
      await api.post('/subjects', { name: newName.trim(), class: classFilter });
      setNewName(''); load();
    } catch (err) { setError(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await api.delete(`/subjects/${id}`); load();
  };

  return (
    <div>
      <div className="filter-tabs" style={{ marginBottom: 20 }}>
        {[1,2,3,4].map(c => <button key={c} className={`filter-tab ${classFilter===c?'active':''}`} onClick={() => setClassFilter(c)}>Class {c}</button>)}
      </div>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <input className="form-input" style={{ flex: 1 }} placeholder={`New subject for Class ${classFilter}…`} value={newName} onChange={e => setNewName(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={saving}><Plus size={14} /> Add</button>
      </form>
      {error && <div style={{ color: 'var(--danger)', fontSize: '0.82rem', marginBottom: 12 }}>{error}</div>}

      {subjects.length === 0 ? (
        <p style={{ color: 'var(--text-3)', textAlign: 'center', padding: 30 }}>No subjects for Class {classFilter} yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {subjects.map(s => (
            <div key={s._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(124,58,237,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Tag size={15} color="var(--primary)" />
              </div>
              <div style={{ flex: 1, fontWeight: 600, color: 'var(--text)' }}>{s.name}</div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Class {s.class}</span>
              <button className="btn btn-ghost" style={{ padding: '5px 7px', color: 'var(--danger)' }} onClick={() => handleDelete(s._id)}><Trash2 size={13} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Feedback Tab ──────────────────────────────── */
function FeedbackTab() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState('all');

  useEffect(() => {
    api.get('/feedback').then(r => setFeedbacks(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = classFilter === 'all' ? feedbacks : feedbacks.filter(f => f.studentClass === Number(classFilter));

  const handleDelete = async (id) => {
    await api.delete(`/feedback/${id}`);
    setFeedbacks(prev => prev.filter(f => f._id !== id));
  };

  const Stars = ({ n }) => (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1,2,3,4,5].map(i => <Star key={i} size={13} color={i <= n ? 'var(--warning)' : 'var(--border-2)'} fill={i <= n ? 'var(--warning)' : 'none'} />)}
    </div>
  );

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-3)' }}>Loading…</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="filter-tabs">
          <button className={`filter-tab ${classFilter==='all'?'active':''}`} onClick={() => setClassFilter('all')}>All</button>
          {[1,2,3,4].map(c => <button key={c} className={`filter-tab ${classFilter===String(c)?'active':''}`} onClick={() => setClassFilter(String(c))}>Class {c}</button>)}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>{filtered.length} responses</div>
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: 'center', padding: 40, color: 'var(--text-3)' }}>No feedback yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(fb => (
            <div key={fb._id} className="card" style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.9rem' }}>{fb.studentName}</span>
                  <span style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginLeft: 8 }}>Class {fb.studentClass} · {fb.subject}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Stars n={fb.rating} />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{new Date(fb.createdAt).toLocaleDateString('en-IN')}</span>
                  <button className="btn btn-ghost" style={{ padding: '3px 5px', color: 'var(--text-3)' }} onClick={() => handleDelete(fb._id)}><Trash2 size={12} /></button>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', lineHeight: 1.6 }}>{fb.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main TeacherDashboard ─────────────────────── */
export default function TeacherDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [students, setStudents] = useState([]);
  const [levels, setLevels] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    api.get('/progress/students').then(r => setStudents(r.data)).catch(() => {});
    api.get('/levels/class/1').then(r => setLevels(r.data)).catch(() => {});
    api.get('/materials/class/1').then(r => setMaterials(r.data)).catch(() => {});
    api.get('/feedback').then(r => setFeedback(r.data)).catch(() => {});
    api.get('/subjects').then(r => setSubjects(r.data)).catch(() => {});
  }, []);

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
            Teacher Dashboard
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>Welcome, {user?.name} · Manage your classes</p>
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'var(--surface)', padding: 4, borderRadius: 12, border: '1px solid var(--border)', flexWrap: 'wrap' }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                padding: '9px 14px', borderRadius: 9, border: 'none', cursor: 'pointer',
                fontWeight: 600, fontSize: '0.82rem',
                background: tab === id ? 'var(--primary)' : 'transparent',
                color: tab === id ? 'white' : 'var(--text-2)',
                transition: 'all 0.15s',
              }}
            >
              <Icon size={14} />
              {label}
              {id === 'feedback' && feedback.length > 0 && (
                <span style={{ background: 'var(--danger)', color: 'white', borderRadius: 99, padding: '1px 6px', fontSize: '0.65rem', fontWeight: 800 }}>{feedback.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'overview' && <OverviewTab students={students} levels={levels} materials={materials} feedback={feedback} />}
        {tab === 'students' && <StudentsTab />}
        {tab === 'tests'    && <TestsTab subjects={subjects} />}
        {tab === 'modules'  && <ModulesTab />}
        {tab === 'subjects' && <SubjectsTab />}
        {tab === 'feedback' && <FeedbackTab />}
      </main>
    </div>
  );
}
