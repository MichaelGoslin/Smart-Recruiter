import React from 'react';

export default function KpiBanner({ candidates, interviewers, interviews, availability }) {
  const totalCandidates = candidates.length;
  const scheduledCount = interviews.filter(i => i.status === 'Scheduled').length;
  
  // Calculate unique available interviewers
  const uniqueAvailableManagers = new Set(availability.map(a => a.interviewer_id)).size;

  // AI Efficiency Metric: percentage of active candidates matched with an interviewer
  const activeCandidates = candidates.filter(c => c.status === 'Pending' || c.status === 'Scheduled');
  const efficiencyScore = activeCandidates.length > 0 
    ? Math.round((scheduledCount / activeCandidates.length) * 100) 
    : 100;

  return (
    <div 
      style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
        gap: '16px', 
        marginBottom: '24px' 
      }}
    >
      <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #2563eb' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>
          Total Candidates
        </div>
        <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-main)', marginTop: '4px' }}>
          {totalCandidates}
        </div>
        <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>
          Parsed from CSV Dataset
        </div>
      </div>

      <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #059669' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>
          Scheduled Interviews
        </div>
        <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-main)', marginTop: '4px' }}>
          {scheduledCount}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
          Active bookings in pipeline
        </div>
      </div>

      <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #7c3aed' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>
          Available Managers
        </div>
        <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-main)', marginTop: '4px' }}>
          {uniqueAvailableManagers}
        </div>
        <div style={{ fontSize: '11px', color: '#7c3aed', marginTop: '2px' }}>
          Ready for booking slots
        </div>
      </div>

      <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #d97706', backgroundColor: '#fffbeb' }}>
        <div style={{ fontSize: '12px', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>🤖 AI Pipeline Match Rate</span>
        </div>
        <div style={{ fontSize: '28px', fontWeight: '700', color: '#b45309', marginTop: '4px' }}>
          {efficiencyScore}%
        </div>
        <div style={{ fontSize: '11px', color: '#78350f', marginTop: '2px' }}>
          Optimal workload distribution
        </div>
      </div>
    </div>
  );
}