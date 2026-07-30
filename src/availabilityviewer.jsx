import React from 'react';
import { calculateMatchScore } from './utils/matchmaker';

export default function AvailabilityViewer({ interviewers = [], interviews = [], candidates = [], onSelectSlot }) {
  const sampleCandidate = candidates.find((c) => c.status !== 'Scheduled') || candidates[0];

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0 }}>Interviewer Open Availability</h2>
        {sampleCandidate && (
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            Scores calculated for: <strong>{sampleCandidate.name}</strong> ({sampleCandidate.role_applied})
          </span>
        )}
      </div>

      {interviewers.length === 0 ? (
        <p style={{ color: '#64748b', fontSize: '14px' }}>No interviewers found in database.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {interviewers.map((interviewer) => {
            const matchScore = sampleCandidate ? calculateMatchScore(sampleCandidate, interviewer, interviews) : 0;
            
            // Check all possible key names for slots
            const slots = interviewer.open_slots || interviewer.available_slots || interviewer.slots || [];

            return (
              <div key={interviewer.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px', backgroundColor: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px' }}>{interviewer.name}</h3>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>{interviewer.department}</span>
                  </div>
                  <span
                    style={{
                      backgroundColor: matchScore >= 80 ? '#dcfce7' : matchScore >= 60 ? '#fef9c3' : '#e2e8f0',
                      color: matchScore >= 80 ? '#166534' : matchScore >= 60 ? '#854d0e' : '#475569',
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}
                  >
                    {matchScore}% Match
                  </span>
                </div>

                <div style={{ marginTop: '10px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '6px' }}>
                    Available Slots:
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {slots.length === 0 ? (
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>No open slots listed</span>
                    ) : (
                      slots.map((slot, index) => {
                        const slotStart = slot.start || slot.start_time;
                        const slotEnd = slot.end || slot.end_time;

                        return (
                          <div
                            key={index}
                            style={{
                              display: 'flex',
                              justify: 'space-between',
                              alignItems: 'center',
                              backgroundColor: '#ffffff',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              fontSize: '12px'
                            }}
                          >
                            <span>
                              📅 {new Date(slotStart).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} @{' '}
                              {new Date(slotStart).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onSelectSlot && onSelectSlot({
                                  interviewer_id: interviewer.id,
                                  interviewer_name: interviewer.name,
                                  start_time: slotStart,
                                  end_time: slotEnd
                                })
                              }
                              style={{
                                backgroundColor: '#2563eb',
                                color: '#ffffff',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '11px',
                                fontWeight: '600'
                              }}
                            >
                              + Select
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}