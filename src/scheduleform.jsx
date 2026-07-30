import React, { useState, useMemo, useEffect } from 'react';

export default function ScheduleForm({ candidates, interviewers, interviews, onSchedule, prefilledSlot }) {
  const [selectedDept, setSelectedDept] = useState('');
  const [candidateId, setCandidateId] = useState('');
  const [interviewerId, setInterviewerId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');

  // NEW: React to selected availability slot changes
  useEffect(() => {
    if (prefilledSlot) {
      setSelectedDept(prefilledSlot.department || '');
      setInterviewerId(prefilledSlot.interviewer_id ? prefilledSlot.interviewer_id.toString() : '');
      setStartTime(prefilledSlot.start_time || '');
      setEndTime(prefilledSlot.end_time || '');
      setError('');
    }
  }, [prefilledSlot]);

  const selectedCandidate = useMemo(() => {
    return candidates.find(c => c.id === parseInt(candidateId, 10));
  }, [candidates, candidateId]);

  // AI Recommendation Logic Engine
  const aiRecommendations = useMemo(() => {
    if (!selectedCandidate) return new Map();

    const role = (selectedCandidate.role_applied || '').toLowerCase();
    const scores = new Map();

    interviewers.forEach(mgr => {
      let score = 70; // Base score
      const dept = (mgr.department || '').toLowerCase();

      // Department & Role Matching Heuristics
      if (role.includes('engineer') || role.includes('developer') || role.includes('software')) {
        if (dept.includes('engineering') || dept.includes('tech') || dept.includes('it')) score += 25;
      } else if (role.includes('manager') || role.includes('lead') || role.includes('director')) {
        if (dept.includes('management') || dept.includes('executive') || dept.includes('operations')) score += 25;
      } else if (role.includes('sales') || role.includes('account') || role.includes('business')) {
        if (dept.includes('sales') || dept.includes('marketing') || dept.includes('business')) score += 25;
      }

      // Workload Penalty Heuristic
      const existingBookings = interviews.filter(i => i.interviewer_id === mgr.id && i.status === 'Scheduled').length;
      score -= (existingBookings * 10);

      const finalScore = Math.min(Math.max(score, 50), 98);
      scores.set(mgr.id, finalScore);
    });

    return scores;
  }, [selectedCandidate, interviewers, interviews]);

  // Find the single highest scoring AI Recommended Manager ID
  const bestFitInterviewerId = useMemo(() => {
    if (aiRecommendations.size === 0) return null;
    let topId = null;
    let topScore = -1;
    aiRecommendations.forEach((score, mgrId) => {
      if (score > topScore) {
        topScore = score;
        topId = mgrId;
      }
    });
    return topId;
  }, [aiRecommendations]);

  const departments = useMemo(() => {
    return Array.from(new Set(interviewers.map(i => i.department))).filter(Boolean);
  }, [interviewers]);

  const filteredInterviewers = useMemo(() => {
    if (!selectedDept) return interviewers;
    return interviewers.filter(i => i.department === selectedDept);
  }, [interviewers, selectedDept]);

  const onSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!candidateId || !interviewerId || !startTime || !endTime) {
      setError('Validation Failure: All fields are required.');
      return;
    }

    const success = onSchedule({ candidateId, interviewerId, startTime, endTime });
    
    if (success) {
      setCandidateId('');
      setInterviewerId('');
      setStartTime('');
      setEndTime('');
      setSelectedDept('');
    } else {
      setError('Conflict Error: The chosen interviewer is already booked during this time window.');
    }
  };

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ margin: 0 }}>Schedule New Interview</h3>
        {prefilledSlot && (
          <div style={{ fontSize: '12px', backgroundColor: '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc', padding: '4px 10px', borderRadius: '16px', fontWeight: '600' }}>
            ⚡ Prefilled from Availability Block
          </div>
        )}
        {selectedCandidate && bestFitInterviewerId && !prefilledSlot && (
          <div style={{ fontSize: '12px', backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', padding: '4px 10px', borderRadius: '16px', fontWeight: '600' }}>
            🤖 AI Engine Active: Best-Fit Match Calculated
          </div>
        )}
      </div>

      {error && <p style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.9em', margin: '0 0 12px 0' }}>{error}</p>}
      
      <form onSubmit={onSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
        
        {/* Department Filter */}
        <div className="form-group" style={{ flex: '1 1 160px', marginBottom: 0 }}>
          <label>Department Filter</label>
          <select value={selectedDept} onChange={e => {
            setSelectedDept(e.target.value);
            setInterviewerId('');
          }}>
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Candidate Dropdown */}
        <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
          <label>Candidate</label>
          <select value={candidateId} onChange={e => setCandidateId(e.target.value)}>
            <option value="">Select Candidate</option>
            {candidates.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.role_applied})</option>
            ))}
          </select>
        </div>

        {/* Interviewer Dropdown */}
        <div className="form-group" style={{ flex: '1 1 240px', marginBottom: 0 }}>
          <label style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Interviewer</span>
            {selectedCandidate && <span style={{ color: '#2563eb', fontSize: '11px' }}>AI Match Scores On</span>}
          </label>
          <select value={interviewerId} onChange={e => setInterviewerId(e.target.value)}>
            <option value="">Select Interviewer</option>
            {filteredInterviewers.map(i => {
              const matchScore = aiRecommendations.get(i.id);
              const isBestFit = i.id === bestFitInterviewerId;
              const label = isBestFit && matchScore 
                ? `⭐ ${i.name} — [AI Rec: ${matchScore}% Match]` 
                : matchScore 
                  ? `${i.name} — [${matchScore}% Match]`
                  : `${i.name} (${i.department})`;

              return (
                <option key={i.id} value={i.id}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div className="form-group" style={{ flex: '1 1 150px', marginBottom: 0 }}>
          <label>Start Time</label>
          <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
        </div>

        <div className="form-group" style={{ flex: '1 1 150px', marginBottom: 0 }}>
          <label>End Time</label>
          <input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} />
        </div>

        <div style={{ flex: '0 0 auto', height: '42px' }}>
          <button type="submit" className="btn-primary" style={{ height: '100%', padding: '0 24px' }}>
            Book Slot
          </button>
        </div>
      </form>
    </div>
  );
}