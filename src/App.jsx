import React, { useState, useEffect } from 'react';
import Dashboard from './dashboard';

const STORAGE_KEY = 'smart_recruiter_interviews_v1';

// Generate standard 30-minute time options throughout the workday
const TIME_SLOTS = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
  '05:00 PM', '05:30 PM', '06:00 PM'
];

// Helper to convert selected Date + 12-Hour Time to ISO string
function convertToISO(dateStr, timeStr) {
  if (!dateStr || !timeStr) return new Date().toISOString();
  
  const [time, modifier] = timeStr.split(' ');
  let [hours, minutes] = time.split(':').map(Number);

  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  const paddedHours = String(hours).padStart(2, '0');
  const paddedMinutes = String(minutes).padStart(2, '0');

  return `${dateStr}T${paddedHours}:${paddedMinutes}:00`;
}

// Robust CSV parser
function parseCSV(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const parseLine = (line) => {
    const result = [];
    let start = 0;
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') {
        inQuotes = !inQuotes;
      } else if (line[i] === ',' && !inQuotes) {
        let field = line.substring(start, i).trim();
        if (field.startsWith('"') && field.endsWith('"')) {
          field = field.slice(1, -1).replace(/""/g, '"');
        }
        result.push(field);
        start = i + 1;
      }
    }
    let lastField = line.substring(start).trim();
    if (lastField.startsWith('"') && lastField.endsWith('"')) {
      lastField = lastField.slice(1, -1).replace(/""/g, '"');
    }
    result.push(lastField);
    return result;
  };

  const rawHeaders = parseLine(lines[0]);
  const headers = rawHeaders.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

  return lines.slice(1).filter((line) => line.trim() !== '').map((line, idx) => {
    const values = parseLine(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = values[i] || '';
    });
    row._rawIndex = idx;
    return row;
  });
}

function getVal(row, ...keys) {
  if (!row) return '';
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== '') return row[key];
  }
  return '';
}

export default function App() {
  const [candidates, setCandidates] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Split Form State for cleaner input UX
  const [formData, setFormData] = useState({
    candidate_id: '',
    interviewer_id: '',
    interview_date: new Date().toISOString().split('T')[0],
    start_time: '10:00 AM',
    end_time: '11:00 AM'
  });

  const loadDataFromCSV = () => {
    setIsLoading(true);
    Promise.all([
      fetch('/candidates.csv').then((res) => (res.ok ? res.text() : '')),
      fetch('/interviewers.csv').then((res) => (res.ok ? res.text() : '')),
      fetch('/interviews.csv').then((res) => (res.ok ? res.text() : ''))
    ])
      .then(([candText, intViewerText, intViewText]) => {
        const rawCandidates = parseCSV(candText);
        const rawInterviewers = parseCSV(intViewerText);
        const rawInterviews = parseCSV(intViewText);

        setCandidates(rawCandidates);
        setInterviewers(rawInterviewers);

        const candidateMap = new Map();
        rawCandidates.forEach((c) => {
          const id = getVal(c, 'id', 'candidateid', 'candid');
          if (id) candidateMap.set(id, c);
        });

        const interviewerMap = new Map();
        rawInterviewers.forEach((i) => {
          const id = getVal(i, 'id', 'interviewerid', 'intid');
          if (id) interviewerMap.set(id, i);
        });

        const merged = rawInterviews.map((item, idx) => {
          const candId = getVal(item, 'candidateid', 'candidate');
          const intId = getVal(item, 'interviewerid', 'interviewer');

          const candidateObj = candidateMap.get(candId) || {};
          const interviewerObj = interviewerMap.get(intId) || {};

          return {
            id: getVal(item, 'id') || `int-${idx + 1}`,
            candidate_id: candId,
            interviewer_id: intId,
            candidate_name: getVal(item, 'candidatename') || getVal(candidateObj, 'name', 'candidatename', 'fullname') || 'Unknown Candidate',
            candidate_email: getVal(item, 'candidateemail') || getVal(candidateObj, 'email', 'candidateemail') || '',
            role_applied: getVal(item, 'roleapplied', 'role') || getVal(candidateObj, 'role', 'roleapplied', 'jobtitle') || 'General Role',
            interviewer_name: getVal(item, 'interviewername') || getVal(interviewerObj, 'name', 'interviewername', 'fullname') || 'Unassigned',
            department: getVal(item, 'department') || getVal(interviewerObj, 'department', 'dept') || 'Engineering',
            start_time: getVal(item, 'starttime', 'start') || new Date().toISOString(),
            end_time: getVal(item, 'endtime', 'end') || new Date().toISOString(),
            status: getVal(item, 'status') || 'Scheduled'
          };
        });

        setInterviews(merged);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      })
      .catch((err) => console.error('Error parsing CSVs:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setInterviews(parsed);
          Promise.all([
            fetch('/candidates.csv').then((res) => (res.ok ? res.text() : '')),
            fetch('/interviewers.csv').then((res) => (res.ok ? res.text() : ''))
          ]).then(([candText, intViewerText]) => {
            setCandidates(parseCSV(candText));
            setInterviewers(parseCSV(intViewerText));
          });
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.error('Error reading localStorage cache:', e);
      }
    }
    loadDataFromCSV();
  }, []);

  useEffect(() => {
    if (!isLoading && interviews.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(interviews));
    }
  }, [interviews, isLoading]);

  const handleCreateInterview = (e) => {
    e.preventDefault();
    if (!formData.candidate_id || !formData.interviewer_id || !formData.interview_date) {
      alert('Please fill out Candidate, Interviewer, and Date.');
      return;
    }

    const candidateObj = candidates.find((c) => getVal(c, 'id', 'candidateid', 'candid') === formData.candidate_id) || {};
    const interviewerObj = interviewers.find((i) => getVal(i, 'id', 'interviewerid', 'intid') === formData.interviewer_id) || {};

    const startISO = convertToISO(formData.interview_date, formData.start_time);
    const endISO = convertToISO(formData.interview_date, formData.end_time);

    const newInterview = {
      id: `int-${Date.now()}`,
      candidate_id: formData.candidate_id,
      interviewer_id: formData.interviewer_id,
      candidate_name: getVal(candidateObj, 'name', 'candidatename', 'fullname') || 'Selected Candidate',
      candidate_email: getVal(candidateObj, 'email', 'candidateemail') || '',
      role_applied: getVal(candidateObj, 'role', 'roleapplied', 'jobtitle') || 'General Role',
      interviewer_name: getVal(interviewerObj, 'name', 'interviewername', 'fullname') || 'Selected Interviewer',
      department: getVal(interviewerObj, 'department', 'dept') || 'Engineering',
      start_time: startISO,
      end_time: endISO,
      status: 'Scheduled'
    };

    setInterviews((prev) => [newInterview, ...prev]);
    setShowScheduleModal(false);
    setFormData({
      candidate_id: '',
      interviewer_id: '',
      interview_date: new Date().toISOString().split('T')[0],
      start_time: '10:00 AM',
      end_time: '11:00 AM'
    });
  };

  const handleCancelInterview = (id) => {
    setInterviews((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'Cancelled' } : item)));
  };

  const handleStatusChange = (id, newStatus) => {
    setInterviews((prev) => prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)));
  };

  const handleResetData = () => {
    if (window.confirm('Reset cached data and reload fresh from CSV files?')) {
      localStorage.removeItem(STORAGE_KEY);
      loadDataFromCSV();
    }
  };

  if (isLoading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading records...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', color: '#0f172a' }}>Smart Recruiter</h1>
          <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>AI-Powered Interview Scheduling & Management</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setShowScheduleModal(true)}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              padding: '8px 16px',
              fontSize: '14px',
              fontWeight: '600',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            + Schedule Appointment
          </button>
          <button
            type="button"
            onClick={handleResetData}
            style={{
              backgroundColor: '#f1f5f9',
              color: '#64748b',
              border: '1px solid #cbd5e1',
              padding: '8px 12px',
              fontSize: '12px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🔄 Reload CSVs
          </button>
        </div>
      </header>

      {/* Main Dashboard */}
      <main>
        <Dashboard interviews={interviews} onCancel={handleCancelInterview} onStatusChange={handleStatusChange} />
      </main>

      {/* Schedule Appointment Modal */}
      {showScheduleModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              padding: '24px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>Schedule New Interview</h2>
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInterview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Candidate</label>
                <select
                  value={formData.candidate_id}
                  onChange={(e) => setFormData({ ...formData, candidate_id: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                >
                  <option value="">Select Candidate...</option>
                  {candidates.map((c, i) => {
                    const id = getVal(c, 'id', 'candidateid', 'candid');
                    const name = getVal(c, 'name', 'candidatename', 'fullname') || `Candidate ${i + 1}`;
                    const role = getVal(c, 'role', 'roleapplied', 'jobtitle');
                    return (
                      <option key={id || i} value={id}>
                        {name} {role ? `(${role})` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Interviewer</label>
                <select
                  value={formData.interviewer_id}
                  onChange={(e) => setFormData({ ...formData, interviewer_id: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                >
                  <option value="">Select Interviewer...</option>
                  {interviewers.map((inv, i) => {
                    const id = getVal(inv, 'id', 'interviewerid', 'intid');
                    const name = getVal(inv, 'name', 'interviewername', 'fullname') || `Interviewer ${i + 1}`;
                    const dept = getVal(inv, 'department', 'dept');
                    return (
                      <option key={id || i} value={id}>
                        {name} {dept ? `[${dept}]` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Date</label>
                <input
                  type="date"
                  value={formData.interview_date}
                  onChange={(e) => setFormData({ ...formData, interview_date: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Start Time</label>
                  <select
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>End Time</label>
                  <select
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#fff', cursor: 'pointer' }}
                >
                  Save Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}