import React from 'react';

export default function AvailabilityViewer({ availability }) {
  return (
    <div className="card">
      <h3>Interviewer Availability Blocks</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
        {availability.map((avail) => (
          <div 
            key={avail.id} 
            style={{ 
              padding: '12px', 
              borderRadius: '8px', 
              backgroundColor: '#f8fafc', 
              border: '1px solid var(--border)',
              fontSize: '13px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', marginBottom: '4px' }}>
              <span>{avail.interviewer_name}</span>
              <span style={{ fontSize: '11px', color: '#2563eb', backgroundColor: '#eff6ff', padding: '2px 8px', borderRadius: '4px' }}>
                Available
              </span>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
              {new Date(avail.start_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {' '}
              {new Date(avail.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
              {new Date(avail.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}