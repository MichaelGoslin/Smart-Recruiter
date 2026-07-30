import React, { useState, useEffect } from 'react';

export default function ScheduleForm({ candidates, interviewers, interviews, onSchedule, prefilledSlot }) {
  const [candidateId, setCandidateId] = useState('');
  const [interviewerId, setInterviewerId] = useState('');
  const [panelIds, setPanelIds] = useState([]);
  
  // Separate Date, Time, and Duration fields for an easier UI
  const [selectedDate, setSelectedDate] = useState('2026-08-03');
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [duration, setDuration] = useState('60'); // minutes
  const [error, setError] = useState('');

  // Auto-fill form when clicking "+ Select Slot" from AvailabilityViewer
  useEffect(() => {
    if (prefilledSlot) {
      setInterviewerId(String(prefilledSlot.interviewer_id));
      if (prefilledSlot.start_time) {
        const [d, t] = prefilledSlot.start_time.split('T');
        setSelectedDate(d);
        setSelectedTime(t.substring(0, 5));
      }
      setPanelIds([]);
    }
  }, [prefilledSlot]);

  const selectedLead = interviewers.find(i => String(i.id) === interviewerId);
  const selectedCandidate = candidates.find(c => String(c.id) === candidateId);

  const handlePanelToggle = (idStr) => {
    if (panelIds.includes(idStr)) {
      setPanelIds(panelIds.filter(id => id !== idStr));
    } else {
      setPanelIds([...panelIds, idStr]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!candidateId || !interviewerId || !selectedDate || !selectedTime) {
      setError('Please fill in all required fields.');
      return;
    }

    // Compute ISO start and end timestamps
    const startIso = `${selectedDate}T${selectedTime}`;
    const startDateObj = new Date(startIso);
    const endDateObj = new Date(startDateObj.getTime() + parseInt(duration, 10) * 60000);
    
    // Format end time as ISO string YYYY-MM-DDTHH:MM
    const endIso = endDateObj.toISOString().substring(0, 16);

    const success = onSchedule({
      candidateId,
      interviewerId,
      panelIds,
      startTime: startIso,
      endTime: endIso
    });

    if (!success) {
      setError('Scheduling conflict! The primary interviewer or one of the panel members is already booked at this time.');
    } else {
      setCandidateId('');
      setInterviewerId('');
      setPanelIds([]);
      setError('');
    }
  };

  const availablePanelMembers = interviewers.filter(i => String(i.id) !== interviewerId);

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0 }}>Schedule Interview (Panel & Quick Time Pickers)</h2>
        {selectedLead && (
          <span className="badge" style={{ backgroundColor: '#e0e7ff', color: '#3730a3', fontSize: '13px', padding: '6px 12px' }}>
            Department: <strong>{selectedLead.department || 'General'}</strong>
          </span>
        )}
      </div>

      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: '#fef2f2', color: '#991b1b', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', border: '1px solid #fecaca' }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
        {/* CANDIDATE SELECT */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
            Candidate *
          </label>
          <select 
            value={candidateId} 
            onChange={(e) => setCandidateId(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="">Select Candidate...</option>
            {candidates.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.role_applied})
              </option>
            ))}
          </select>
        </div>

        {/* PRIMARY INTERVIEWER */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
            Lead Interviewer *
          </label>
          <select 
            value={interviewerId} 
            onChange={(e) => {
              setInterviewerId(e.target.value);
              setPanelIds(panelIds.filter(id => id !== e.target.value));
            }}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="">Select Lead...</option>
            {interviewers.map(i => (
              <option key={i.id} value={i.id}>
                {i.name} — [{i.department}]
              </option>
            ))}
          </select>
        </div>

        {/* DATE SELECTOR */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
            Date *
          </label>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        {/* TIME SLOT SELECTOR DROPDOWN */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
            Start Time *
          </label>
          <select
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="08:00">08:00 AM</option>
            <option value="09:00">09:00 AM</option>
            <option value="10:00">10:00 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="12:00">12:00 PM</option>
            <option value="13:00">01:00 PM</option>
            <option value="14:00">02:00 PM</option>
            <option value="15:00">03:00 PM</option>
            <option value="16:00">04:00 PM</option>
            <option value="17:00">05:00 PM</option>
          </select>
        </div>

        {/* DURATION SELECTOR */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
            Duration *
          </label>
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
          </select>
        </div>

        {/* PANEL SELECTION & SUBMIT */}
        <div style={{ gridColumn: '1 / -1', marginTop: '4px' }}>
          {interviewerId && availablePanelMembers.length > 0 && (
            <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '8px' }}>
                Additional Panel Members (Optional):
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {availablePanelMembers.map(m => (
                  <label key={m.id} style={{ fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input 
                      type="checkbox"
                      value={String(m.id)}
                      checked={panelIds.includes(String(m.id))}
                      onChange={() => handlePanelToggle(String(m.id))}
                    />
                    {m.name} <span style={{ color: '#64748b', fontSize: '11px' }}>({m.department})</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <button 
            type="submit" 
            style={{ 
              backgroundColor: '#2563eb', 
              color: 'white', 
              padding: '10px 20px', 
              borderRadius: '6px', 
              border: 'none', 
              fontWeight: '600', 
              cursor: 'pointer' 
            }}
          >
            Confirm & Schedule Panel Interview
          </button>
        </div>
      </form>
    </div>
  );
}