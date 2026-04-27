import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { Bell, Calendar } from 'lucide-react';
import { SkeletonCard } from '../components/Skeleton';

export default function Announcements() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/announcements')
      .then(r => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <div style={{ marginBottom: 24 }}>
          <h1 className="page-title">Announcements</h1>
          <p className="page-subtitle">Class {user?.class} · Messages from your teacher</p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3].map(i => <SkeletonCard key={i} height={90} />)}
          </div>
        ) : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <Bell size={32} color="var(--text-3)" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-2)', fontWeight: 500 }}>No announcements yet</p>
            <p style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginTop: 4 }}>Your teacher hasn't posted any announcements</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map(ann => (
              <div key={ann._id} className="card" style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{ann.title}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>{ann.content}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-3)', fontSize: '0.75rem', flexShrink: 0 }}>
                    <Calendar size={12} />
                    {new Date(ann.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </div>
                </div>
                {ann.class === 0 && (
                  <div style={{ marginTop: 10, fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 600 }}>ALL CLASSES</div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
