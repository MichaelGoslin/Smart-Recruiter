import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import Dashboard from './dashboard';
import CandidateList from './candidatelist';
import AvailabilityViewer from './availabilityviewer';
import ScheduleForm from './scheduleform';
import { downloadICSFile } from './utils/icsGenerator';

{/* <CandidateList candidates={candidates} /> */}
const initialInterviewers = [
  { 
    id: 101, 
    name: "Alex Tech", 
    department: "Engineering", 
    open_slots: [
      { start: "2026-08-03T09:00", end: "2026-08-03T10:00" },
      { start: "2026-08-03T14:00", end: "2026-08-03T15:00" }
    ] 
  },
  { 
    id: 102, 
    name: "Sarah Lead", 
    department: "Engineering", 
    open_slots: [
      { start: "2026-08-03T11:00", end: "2026-08-03T12:00" },
      { start: "2026-08-04T10:00", end: "2026-08-04T11:00" }
    ] 
  },
  { 
    id: 103, 
    name: "Emma Product", 
    department: "Product", 
    open_slots: [
      { start: "2026-08-03T13:00", end: "2026-08-03T14:00" }
    ] 
  }
];

export default function App() {
  const [candidates, setCandidates] = useState([]);
  const [interviewers, setInterviewers] = useState(initialInterviewers);
  const [interviews, setInterviews] = useState([]);
  const [prefilledSlot, setPrefilledSlot] = useState(null);

  // Parse public/candidates_data.csv directly
  // Parse public/candidates_data.csv directly with auto-deduplication
  useEffect(() => {
    Papa.parse('/candidates_data.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const seenNames = new Set();
        const parsedCandidates = [];

        results.data.forEach((row, index) => {
          const rawName = (row.name || row.Name || '').trim();
          
          // Skip empty or duplicate candidate names
          if (!rawName || seenNames.has(rawName.toLowerCase())) {
            return;
          }
          
          seenNames.add(rawName.toLowerCase());

          parsedCandidates.push({
            id: row.id ? parseInt(row.id, 10) : index + 1,
            name: rawName,
            email: (row.email || row.Email || '').trim(),
            role_applied: (row.role_applied || row.Role || 'General').trim(),
            status: (row.status || row.Status || 'Unscheduled').trim()
          });
        });

        setCandidates(parsedCandidates);
      },
      error: (err) => {
        console.warn('Error reading candidates_data.csv:', err);
      }
    });
  }, []);

  const handleCancelInterview = (id) => {
    setInterviews(interviews.map(i => i.id === id ? { ...i, status: 'Cancelled' } : i));
  };

  const handleScheduleSubmit = ({ candidateId, interviewerId, panelIds = [], startTime, endTime }) => {
    const selectedCandidate = candidates.find(c => c.id === parseInt(candidateId, 10));
    const selectedInterviewer = interviewers.find(i => i.id === parseInt(interviewerId, 10));
    const selectedPanel = interviewers.filter(i => panelIds.includes(String(i.id)));

    if (!selectedCandidate || !selectedInterviewer) return false;

    const newInterview = {
      id: interviews.length + 1,
      candidate_id: selectedCandidate.id,
      candidate_name: selectedCandidate.name,
      candidate_email: selectedCandidate.email,
      role_applied: selectedCandidate.role_applied,
      interviewer_id: selectedInterviewer.id,
      interviewer_name: selectedInterviewer.name,
      department: selectedInterviewer.department,
      panel_members: selectedPanel.map(p => ({ id: p.id, name: p.name, department: p.department })),
      start_time: startTime,
      end_time: endTime,
      status: 'Scheduled'
    };

    setInterviews([...interviews, newInterview]);
    setCandidates(candidates.map(c => c.id === selectedCandidate.id ? { ...c, status: 'Scheduled' } : c));
    setPrefilledSlot(null);

    downloadICSFile(newInterview);
    return true;
  };

return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '24px', color: '#0f172a' }}>Smart Recruiter Dashboard</h1>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Dashboard 
          interviews={interviews} 
          onCancel={handleCancelInterview} 
        />

        {/* CandidateList hidden to keep the focus on scheduling */}
        {/* <CandidateList candidates={candidates} interviewers={interviewers} interviews={interviews} /> */}

        <AvailabilityViewer 
          interviewers={interviewers} 
          interviews={interviews} 
          candidates={candidates} 
          onSelectSlot={setPrefilledSlot} 
        />

        <ScheduleForm 
          candidates={candidates} 
          interviewers={interviewers} 
          interviews={interviews} 
          onSchedule={handleScheduleSubmit} 
          prefilledSlot={prefilledSlot} 
        />
      </div>
    </div>
  );
}