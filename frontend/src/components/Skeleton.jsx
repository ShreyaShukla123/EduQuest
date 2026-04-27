export function SkeletonCard({ height = 120, style = {} }) {
  return (
    <div className="skeleton" style={{ height, borderRadius: 12, ...style }} />
  );
}

export function SkeletonText({ width = '100%', height = 14, style = {} }) {
  return (
    <div className="skeleton" style={{ width, height, borderRadius: 4, ...style }} />
  );
}

export function SkeletonStatCard() {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 22px', display: 'flex', gap: 16, alignItems: 'center' }}>
      <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 28, width: 60, borderRadius: 4, marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 12, width: 90, borderRadius: 4 }} />
      </div>
    </div>
  );
}
