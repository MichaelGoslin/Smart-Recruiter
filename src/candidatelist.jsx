import React from 'react';

export default function CandidateList({ candidates = [] }) {
  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#0f172a' }}>
        Candidates ({candidates.length})
      </h2>

      {candidates.length === 0 ? (
        <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>No candidates loaded.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '8px 12px' }}>Name</th>
                <th style={{ padding: '8px 12px' }}>Email</th>
                <th style={{ padding: '8px 12px' }}>Role Applied</th>
                <th style={{ padding: '8px 12px', textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate) => (
                <tr key={candidate.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '8px 12px', fontWeight: '600', color: '#0f172a' }}>{candidate.name}</td>
                  <td style={{ padding: '8px 12px', color: '#64748b' }}>{candidate.email}</td>
                  <td style={{ padding: '8px 12px', color: '#334155' }}>{candidate.role_applied}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <span
                      style={{
                        backgroundColor: candidate.status === 'Scheduled' ? '#e0f2fe' : '#f1f5f9',
                        color: candidate.status === 'Scheduled' ? '#0369a1' : '#475569',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}
                    >
                      {candidate.status || 'Unscheduled'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}