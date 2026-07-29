import React from 'react';

export default function AvailabilityViewer({ availability, onSelectSlot }) {
  return (
    <div className="card">
      <h3>Interviewer Availability Blocks</h3>
      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '-12px', marginBottom: '16px' }}>
        Open interview windows extracted from manager working schedules.
      </p>

      {availability.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No availability blocks available.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {availability.map((avail) => (
            <div 
              key={avail.id} 
              style={{ 
                padding: '12px 14px', 
                borderRadius: '8px', 
                backgroundColor: '#f8fafc', 
                border: '1px solid var(--border)',
                fontSize: '13px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <div>
                  <strong style={{ color: 'var(--text-main)', fontSize: '14px' }}>{avail.interviewer_name}</strong>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{avail.department}</div>
                </div>
                <span className="badge" style={{ backgroundColor: '#dcfce7', color: '#15803d', fontSize: '11px' }}>
                  Available
                </span>
              </div>

              <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '10px' }}>
                {new Date(avail.start_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                <br />
                <strong>
                  {new Date(avail.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
                  {new Date(avail.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </strong>
              </div>

              {/* Quick Action Button to Auto-Fill Form */}
              {onSelectSlot && (
                <button 
                  type="button" 
                  onClick={() => onSelectSlot(avail)}
                  style={{
                    width: '100%',
                    padding: '6px 12px',
                    fontSize: '12px',
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--primary)',
                    color: 'var(--primary)',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  + Select Slot
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}