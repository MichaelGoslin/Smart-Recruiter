import React, { useState, useMemo } from 'react';

export default function AvailabilityViewer({ candidates = [], interviewers = [], onSelectSlot }) {
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [expandedScoreId, setExpandedScoreId] = useState(null);

  const selectedCandidate = candidates.find((c) => String(c.id) === String(selectedCandidateId));

  // Compute Match Scores with full scoring explanations
  const matchResults = useMemo(() => {
    if (!selectedCandidate) return [];

    return interviewers.map((interviewer) => {
      let deptScore = 0;
      let availScore = 0;
      let panelScore = 0;

      const candRole = (selectedCandidate.role_applied || '').toLowerCase();
      const leadDept = (interviewer.department || '').toLowerCase();

      // 1. Department Alignment (Max 40 points)
      if (candRole && leadDept && (candRole.includes(leadDept) || leadDept.includes(candRole))) {
        deptScore = 40;
      } else if (leadDept !== 'general') {
        deptScore = 20; // Partial credit for functional department
      } else {
        deptScore = 10;
      }

      // 2. Availability Fit (Max 40 points)
      const totalSlots = interviewer.open_slots ? interviewer.open_slots.length : 0;
      if (totalSlots >= 3) {
        availScore = 40;
      } else if (totalSlots > 0) {
        availScore = totalSlots * 15;
      } else {
        availScore = 0;
      }

      // 3. Panel Diversity / Cross-Dept Fit (Max 20 points)
      const availablePanels = interviewers.filter((i) => i.id !== interviewer.id && i.open_slots?.length > 0);
      if (availablePanels.length >= 2) {
        panelScore = 20;
      } else if (availablePanels.length === 1) {
        panelScore = 10;
      }

      const totalScore = Math.min(100, deptScore + availScore + panelScore);

      return {
        interviewer,
        score: totalScore,
        breakdown: {
          deptScore,
          availScore,
          panelScore,
          leadDept: interviewer.department || 'General',
          candRole: selectedCandidate.role_applied || 'General',
          slotCount: totalSlots
        }
      };
    }).sort((a, b) => b.score - a.score);
  }, [selectedCandidate, interviewers]);

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ margin: '0 0 4px 0' }}>Smart Match & Availability Insights</h2>
        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
          Select a candidate to calculate optimal interviewer matches based on role alignment, open slots, and panel coverage.
        </p>
      </div>

      {/* CANDIDATE SELECTOR */}
      <div style={{ marginBottom: '20px', maxWidth: '400px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '6px', textTransform: 'uppercase' }}>
          Select Candidate
        </label>
        <select
          value={selectedCandidateId}
          onChange={(e) => {
            setSelectedCandidateId(e.target.value);
            setExpandedScoreId(null);
          }}
          style={{ width: '100%', padding: '8px 12px', fontSize: '13px' }}
        >
          <option value="">-- Choose Candidate --</option>
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.role_applied || 'General'})
            </option>
          ))}
        </select>
      </div>

      {/* RESULTS LIST */}
      {selectedCandidate ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {matchResults.map(({ interviewer, score, breakdown }) => {
            const isExpanded = expandedScoreId === interviewer.id;
            const badgeColor = score >= 80 ? '#15803d' : score >= 50 ? '#b45309' : '#b91c1c';
            const badgeBg = score >= 80 ? '#dcfce7' : score >= 50 ? '#fef3c7' : '#fee2e2';

            return (
              <div
                key={interviewer.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  backgroundColor: '#ffffff'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  {/* Interviewer Info */}
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '14px', color: '#0f172a' }}>
                      {interviewer.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Department: <strong>{interviewer.department || 'General'}</strong> | Open Slots: {interviewer.open_slots?.length || 0}
                    </div>
                  </div>

                  {/* Match Score & Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      onClick={() => setExpandedScoreId(isExpanded ? null : interviewer.id)}
                      style={{
                        backgroundColor: badgeBg,
                        color: badgeColor,
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontWeight: '700',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Click to see score breakdown"
                    >
                      🎯 {score}% Match {isExpanded ? '▲' : '▼'}
                    </div>

                    {interviewer.open_slots && interviewer.open_slots.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectSlot &&
                          onSelectSlot({
                            interviewer_id: interviewer.id,
                            start_time: interviewer.open_slots[0].start
                          })
                        }
                        style={{
                          backgroundColor: '#2563eb',
                          color: '#ffffff',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        + Select Slot
                      </button>
                    )}
                  </div>
                </div>

                {/* SCORE EXPLANATION BREAKDOWN DRAWER */}
                {isExpanded && (
                  <div
                    style={{
                      marginTop: '12px',
                      paddingTop: '12px',
                      borderTop: '1px dashed #cbd5e1',
                      fontSize: '12px',
                      color: '#334155'
                    }}
                  >
                    <div style={{ fontWeight: '600', marginBottom: '8px', color: '#0f172a' }}>
                      📊 Score Breakdown Explanation:
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                      {/* Dept Alignment */}
                      <div style={{ backgroundColor: '#f8fafc', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontWeight: '600', color: '#2563eb' }}>
                          Role Alignment: {breakdown.deptScore} / 40 pts
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                          Role: "{breakdown.candRole}" vs Lead Dept: "{breakdown.leadDept}".
                        </div>
                      </div>

                      {/* Availability Fit */}
                      <div style={{ backgroundColor: '#f8fafc', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontWeight: '600', color: '#2563eb' }}>
                          Availability Fit: {breakdown.availScore} / 40 pts
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                          Interviewer has {breakdown.slotCount} open time slot(s).
                        </div>
                      </div>

                      {/* Panel Coverage */}
                      <div style={{ backgroundColor: '#f8fafc', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontWeight: '600', color: '#2563eb' }}>
                          Panel Coverage: {breakdown.panelScore} / 20 pts
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                          Secondary panelists available for cross-functional interviews.
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
          Select a candidate from the dropdown above to calculate match scores.
        </div>
      )}
    </div>
  );
}