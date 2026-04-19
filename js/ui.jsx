// =============================================
// SHARED UI COMPONENTS
// =============================================

const { useState, useEffect, useRef } = React;

// --- Badge ---
function Badge({ status, small }) {
  const color = window.STATUS_COLORS[status] || '#94A3B8';
  const bg = color + '20';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: bg, color, border: `1px solid ${color}40`,
      padding: small ? '2px 8px' : '3px 10px',
      borderRadius: 20, fontSize: small ? 11 : 12, fontWeight: 600,
      whiteSpace: 'nowrap'
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
      {status}
    </span>
  );
}

// --- Button ---
function Btn({ children, onClick, variant = 'primary', size = 'md', icon, disabled, style: extraStyle }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none',
    borderRadius: 8, cursor: disabled ? 'not-allowed' : 'pointer', fontWeight: 600,
    fontFamily: 'inherit', transition: 'all .15s', opacity: disabled ? 0.5 : 1,
    padding: size === 'sm' ? '6px 14px' : size === 'lg' ? '12px 24px' : '9px 18px',
    fontSize: size === 'sm' ? 12 : size === 'lg' ? 15 : 13,
    ...extraStyle
  };
  const variants = {
    primary: { background: '#1D4ED8', color: '#fff' },
    secondary: { background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' },
    danger: { background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA' },
    success: { background: '#D1FAE5', color: '#059669', border: '1px solid #A7F3D0' },
    ghost: { background: 'transparent', color: '#64748B', border: '1px solid #E2E8F0' },
    warning: { background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A' },
  };
  return (
    <button style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}>
      {icon && <span style={{ fontSize: 15 }}>{icon}</span>}
      {children}
    </button>
  );
}

// --- Card ---
function Card({ children, style: s, title, subtitle, action }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, border: '1px solid #E2E8F0',
      boxShadow: '0 1px 3px rgba(0,0,0,.06)', ...s
    }}>
      {(title || action) && (
        <div style={{ padding: '18px 24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>{title}</div>
            {subtitle && <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{subtitle}</div>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// --- Stat Card ---
function StatCard({ label, value, icon, trend, color = '#1D4ED8', sub }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, border: '1px solid #E2E8F0',
      padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,.06)',
      display: 'flex', flexDirection: 'column', gap: 8
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 22, lineHeight: 1, background: color + '15', padding: '6px', borderRadius: 8 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 32, fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: '#64748B' }}>{sub}</div>}
      {trend && <div style={{ fontSize: 12, color: trend > 0 ? '#059669' : '#DC2626', fontWeight: 600 }}>
        {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% dari bulan lalu
      </div>}
    </div>
  );
}

// --- Modal ---
function Modal({ open, onClose, title, children, width = 640 }) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      padding: 20
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#fff', borderRadius: 16, width: '100%', maxWidth: width,
        maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,.2)'
      }}>
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid #E2E8F0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1, borderRadius: '16px 16px 0 0'
        }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>{title}</div>
          <button onClick={onClose} style={{
            background: '#F1F5F9', border: 'none', borderRadius: 8,
            width: 32, height: 32, cursor: 'pointer', fontSize: 16, color: '#64748B',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

// --- FormField ---
function FormField({ label, required, children, hint }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
        {label} {required && <span style={{ color: '#EF4444' }}>*</span>}
      </label>
      {children}
      {hint && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

// --- Input ---
function Input({ value, onChange, placeholder, type = 'text', style: s }) {
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={{
        width: '100%', padding: '9px 12px', border: '1.5px solid #E2E8F0',
        borderRadius: 8, fontSize: 13, color: '#0F172A', background: '#fff',
        outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', ...s
      }} />
  );
}

// --- Select ---
function Select({ value, onChange, children, style: s }) {
  return (
    <select value={value} onChange={onChange} style={{
      width: '100%', padding: '9px 12px', border: '1.5px solid #E2E8F0',
      borderRadius: 8, fontSize: 13, color: '#0F172A', background: '#fff',
      outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', ...s
    }}>
      {children}
    </select>
  );
}

// --- Textarea ---
function Textarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      style={{
        width: '100%', padding: '9px 12px', border: '1.5px solid #E2E8F0',
        borderRadius: 8, fontSize: 13, color: '#0F172A', background: '#fff',
        outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit'
      }} />
  );
}

// --- Table ---
function Table({ columns, data, onRowClick }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
            {columns.map((col, i) => (
              <th key={i} style={{
                padding: '12px 16px', textAlign: col.center ? 'center' : 'left',
                color: '#64748B', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap'
              }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>
              Tidak ada data
            </td></tr>
          ) : data.map((row, i) => (
            <tr key={i}
              onClick={() => onRowClick && onRowClick(row)}
              style={{
                borderBottom: '1px solid #F1F5F9',
                cursor: onRowClick ? 'pointer' : 'default',
                transition: 'background .1s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {columns.map((col, j) => (
                <td key={j} style={{
                  padding: '13px 16px', color: '#0F172A',
                  textAlign: col.center ? 'center' : 'left'
                }}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Empty State ---
function EmptyState({ icon, title, desc, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94A3B8' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 600, color: '#64748B', marginBottom: 8 }}>{title}</div>
      {desc && <div style={{ fontSize: 13, marginBottom: 20 }}>{desc}</div>}
      {action}
    </div>
  );
}

// --- Alert ---
function Alert({ type = 'info', children }) {
  const cfg = {
    info:    { bg: '#EFF6FF', color: '#1D4ED8', icon: 'ℹ️', border: '#BFDBFE' },
    success: { bg: '#ECFDF5', color: '#059669', icon: '✅', border: '#A7F3D0' },
    warning: { bg: '#FFFBEB', color: '#D97706', icon: '⚠️', border: '#FDE68A' },
    danger:  { bg: '#FEF2F2', color: '#DC2626', icon: '❌', border: '#FECACA' },
  }[type];
  return (
    <div style={{
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      borderRadius: 8, padding: '12px 16px', fontSize: 13, display: 'flex', gap: 10
    }}>
      <span>{cfg.icon}</span>
      <span>{children}</span>
    </div>
  );
}

// --- Step Indicator ---
function Steps({ steps, current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 24 }}>
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: 0 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700,
              background: i < current ? '#1D4ED8' : i === current ? '#1D4ED8' : '#E2E8F0',
              color: i <= current ? '#fff' : '#94A3B8', marginBottom: 6
            }}>
              {i < current ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: 11, color: i <= current ? '#1D4ED8' : '#94A3B8', fontWeight: i === current ? 700 : 400, textAlign: 'center' }}>{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ height: 2, flex: 1.5, background: i < current ? '#1D4ED8' : '#E2E8F0', marginBottom: 20 }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// Export all to window
Object.assign(window, {
  Badge, Btn, Card, StatCard, Modal, FormField, Input, Select, Textarea,
  Table, EmptyState, Alert, Steps
});
