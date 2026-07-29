import React, { useState, useMemo } from 'react';

export default function ScheduleForm({ candidates, interviewers, onSchedule }) {
  const [selectedDept, setSelectedDept] = useState('');
  const [candidateId, setCandidateId] = useState('');
  const [interviewerId, setInterviewerId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');

  // Dynamically extract unique departments from interviewers
  const departments = useMemo(() => {
    return Array.from(new Set(interviewers.map(i => i.department))).filter(Boolean);
  }, [interviewers]);

  // Filter interviewers based on selected department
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
      <h3>Schedule New Interview</h3>
      {error && <p style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.9em', margin: '0 0 12px 0' }}>{error}</p>}
      
      <form onSubmit={onSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
        
        {/* Department Filter */}
        <div className="form-group" style={{ flex: '1 1 160px', marginBottom: 0 }}>
          <label>Department Filter</label>
          <select value={selectedDept} onChange={e => {
            setSelectedDept(e.target.value);
            setInterviewerId(''); // Reset interviewer selection when dept changes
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

        {/* Interviewer Dropdown (Filtered) */}
        <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
          <label>Interviewer</label>
          <select value={interviewerId} onChange={e => setInterviewerId(e.target.value)}>
            <option value="">Select Interviewer</option>
            {filteredInterviewers.map(i => (
              <option key={i.id} value={i.id}>{i.name} — ({i.department})</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ flex: '1 1 160px', marginBottom: 0 }}>
          <label>Start Time</label>
          <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
        </div>

        <div className="form-group" style={{ flex: '1 1 160px', marginBottom: 0 }}>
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