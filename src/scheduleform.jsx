import React, { useState, useEffect, useMemo } from 'react';

export default function ScheduleForm({ candidates, interviewers, interviews, onSchedule, prefilledSlot }) {
  const [candidateId, setCandidateId] = useState('');
  const [interviewerId, setInterviewerId] = useState('');
  const [panelIds, setPanelIds] = useState([]);
  
  const [selectedDate, setSelectedDate] = useState('2026-08-03');
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [duration, setDuration] = useState('60'); // minutes
  const [formError, setFormError] = useState('');

  // Auto-fill form when clicking "+ Select Slot" from AvailabilityViewer
  useEffect(() => {
    if (prefilledSlot) {
      if (prefilledSlot.interviewer_id) setInterviewerId(String(prefilledSlot.interviewer_id));
      if (prefilledSlot.start_time) {
        const [d, t] = prefilledSlot.start_time.split('T');
        if (d) setSelectedDate(d);
        if (t) setSelectedTime(t.substring(0, 5));
      }
      setPanelIds([]);
    }
  }, [prefilledSlot]);

  const selectedLead = interviewers.find(i => String(i.id) === String(interviewerId));

  // Compute proposed start and end ISO strings
  const proposedStart = `${selectedDate}T${selectedTime}`;
  const proposedEnd = useMemo(() => {
    const startDateObj = new Date(proposedStart);
    const endDateObj = new Date(startDateObj.getTime() + parseInt(duration, 10) * 60000);
    return endDateObj.toISOString().substring(0, 16);
  }, [proposedStart, duration]);

  // LIVE CONFLICT DETECTION LOGIC
  const conflicts = useMemo(() => {
    if (!selectedDate || !selectedTime) return [];

    const conflictList = [];
    const proposedStartMs = new Date(proposedStart).getTime();
    const proposedEndMs = new Date(proposedEnd).getTime();

    // Active scheduled interviews only
    const activeBookings = interviews.filter(i => i.status === 'Scheduled');

    activeBookings.forEach(booking => {
      const bStartMs = new Date(booking.start_time).getTime();
      const bEndMs = new Date(booking.end_time).getTime();

      // Check time overlap: (StartA < EndB) AND (EndA > StartB)
      const hasTimeOverlap = proposedStartMs < bEndMs && proposedEndMs > bStartMs;

      if (hasTimeOverlap) {
        const formattedTime = `${new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(booking.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

        // 1. Check Lead Interviewer Conflict
        if (interviewerId && String(booking.interviewer_id) === String(interviewerId)) {
          conflictList.push({
            person: booking.interviewer_name,
            role: 'Lead Interviewer',
            time: formattedTime,
            candidate: booking.candidate_name
          });
        }

        // 2. Check if Lead is booked as a Panel Member elsewhere
        if (interviewerId && booking.panel_members?.some(p => String(p.id) === String(interviewerId))) {
          conflictList.push({
            person: selectedLead?.name || 'Selected Lead',
            role: 'Panelist in another session',
            time: formattedTime,
            candidate: booking.candidate_name
          });
        }

        // 3. Check Selected Panel Members Conflicts
        panelIds.forEach(pId => {
          const panelistObj = interviewers.find(i => String(i.id) === String(pId));
          const isLeadInBooking = String(booking.interviewer_id) === String(pId);
          const isPanelInBooking = booking.panel_members?.some(p => String(p.id) === String(pId));

          if (isLeadInBooking || isPanelInBooking) {
            conflictList.push({
              person: panelistObj?.name || `Panelist #${pId}`,
              role: 'Panel Member',
              time: formattedTime,
              candidate: booking.candidate_name
            });
          }
        });
      }
    });

    return conflictList;
  }, [proposedStart, proposedEnd, interviewerId, panelIds, interviews, selectedLead, interviewers, selectedDate, selectedTime]);

  const handlePanelToggle = (idStr) => {
    if (panelIds.includes(idStr)) {
      setPanelIds(panelIds.filter(id => id !== idStr));
    } else {
      setPanelIds([...panelIds, idStr]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (conflicts.length > 0) {
      setFormError('Cannot schedule due to active time conflicts.');
      return;
    }

    if (!candidateId || !interviewerId || !selectedDate || !selectedTime) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const success = onSchedule({
      candidateId,
      interviewerId,
      panelIds,
      startTime: proposedStart,
      endTime: proposedEnd
    });

    if (!success) {
      setFormError('Scheduling conflict detected during processing.');
    } else {
      setCandidateId('');
      setInterviewerId('');
      setPanelIds([]);
      setFormError('');
    }
  };

  const availablePanelMembers = interviewers.filter(i => String(i.id) !== String(interviewerId));
  const hasConflict = conflicts.length > 0;

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0 }}>Schedule Interview</h2>
        {selectedLead && (
          <span className="badge" style={{ backgroundColor: '#e0e7ff', color: '#3730a3', fontSize: '13px', padding: '6px 12px' }}>
            Department: <strong>{selectedLead.department || 'General'}</strong>
          </span>
        )}
      </div>

      {/* FORM VALIDATION ERROR */}
      {formError && (
        <div style={{ padding: '10px 14px', backgroundColor: '#fef2f2', color: '#991b1b', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', border: '1px solid #fecaca' }}>
          ⚠️ {formError}
        </div>
      )}

      {/* LIVE DOUBLE-BOOKING CONFLICT WARNING BANNER */}
      {hasConflict && (
        <div style={{ padding: '12px 16px', backgroundColor: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '8px', marginBottom: '20px' }}>
          <div style={{ fontWeight: '700', color: '#be123c', fontSize: '13px', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            ⛔ Double-Booking Conflict Detected
          </div>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12px', color: '#9f1239' }}>
            {conflicts.map((c, idx) => (
              <li key={idx} style={{ marginBottom: '4px' }}>
                <strong>{c.person}</strong> ({c.role}) is already scheduled with candidate <em>{c.candidate}</em> from <strong>{c.time}</strong>.
              </li>
            ))}
          </ul>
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
            onChange={(e) => setInterviewerId(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontSize: '14px',
              backgroundColor: '#ffffff',
              color: '#0f172a'
            }}
          >
            <option value="">-- Select Lead Interviewer --</option>
            {interviewers.map((interviewer) => (
              <option key={interviewer.id} value={interviewer.id}>
                {interviewer.name} ({interviewer.department || 'General'})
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

        {/* TIME SELECTOR */}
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
            disabled={hasConflict}
            style={{ 
              backgroundColor: hasConflict ? '#94a3b8' : '#2563eb', 
              color: 'white', 
              padding: '10px 20px', 
              borderRadius: '6px', 
              border: 'none', 
              fontWeight: '600', 
              cursor: hasConflict ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s ease'
            }}
          >
            {hasConflict ? '⚠️ Resolve Conflicts to Schedule' : 'Confirm & Schedule Interview'}
          </button>
        </div>
      </form>
    </div>
  );
}