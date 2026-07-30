import React, { useState } from 'react';
import { calculateMatchScore } from './utils/matchmaker';

export default function CandidateList({ candidates, interviewers, interviews }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Extract unique roles for dropdown filter
  const uniqueRoles = ['ALL', ...new Set(candidates.map((c) => c.role_applied))];

  // Filter candidates based on search term and role
  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || c.role_applied === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <h2 style={{ margin: 0 }}>Candidate Pipeline & Smart Match Scores</h2>

        {/* Filter Controls */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search candidate name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', width: '220px' }}
          />

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
          >
            {uniqueRoles.map((role) => (
              <option key={role} value={role}>
                {role === 'ALL' ? 'All Target Roles' : role}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Target Role</th>
              <th>Top Interviewer Match</th>
              <th>Match Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredCandidates.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>
                  No candidates found matching filter criteria.
                </td>
              </tr>
            ) : (
              filteredCandidates.map((candidate) => {
                // Find top interviewer match
                let bestInterviewer = null;
                let highestScore = 0;

                interviewers.forEach((interviewer) => {
                  const score = calculateMatchScore(candidate, interviewer, interviews);
                  if (score > highestScore) {
                    highestScore = score;
                    bestInterviewer = interviewer;
                  }
                });

                return (
                  <tr key={candidate.id}>
                    <td>
                      <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{candidate.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{candidate.email}</div>
                    </td>
                    <td>
                      <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>{candidate.role_applied}</span>
                    </td>
                    <td>
                      {bestInterviewer ? (
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '500' }}>{bestInterviewer.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{bestInterviewer.department}</div>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>N/A</span>
                      )}
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: highestScore >= 80 ? '#dcfce7' : highestScore >= 60 ? '#fef9c3' : '#f1f5f9',
                          color: highestScore >= 80 ? '#166534' : highestScore >= 60 ? '#854d0e' : '#475569',
                          fontWeight: '600',
                          fontSize: '12px',
                          padding: '4px 10px'
                        }}
                      >
                        🎯 {highestScore}% Match
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${candidate.status.toLowerCase()}`}>
                        {candidate.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}