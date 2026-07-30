import React, { useState } from 'react';
import Dashboard from './dashboard';
import CandidateList from './candidatelist';
import AvailabilityViewer from './availabilityviewer';
import ScheduleForm from './scheduleform';
import { downloadICSFile } from './utils/icsGenerator';

// Default Mock Data
const initialCandidates = [
  { id: 1, name: "Alice Smith", email: "alice@example.com", role_applied: "Frontend Engineer", status: "Unscheduled" },
  { id: 2, name: "Bob Jones", email: "bob@example.com", role_applied: "Backend Engineer", status: "Unscheduled" },
  { id: 3, name: "Carol Vance", email: "carol@example.com", role_applied: "Product Manager", status: "Scheduled" },
  { id: 4, name: "David Kim", email: "david@example.com", role_applied: "Full Stack Engineer", status: "Unscheduled" },
  { id: 5, name: "Eva Green", email: "eva@example.com", role_applied: "UX Designer", status: "Unscheduled" }
];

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

const initialInterviews = [
  { 
    id: 1, 
    candidate_id: 3, 
    candidate_name: "Carol Vance", 
    candidate_email: "carol@example.com",
    role_applied: "Product Manager",
    interviewer_id: 103, 
    interviewer_name: "Emma Product", 
    department: "Product",
    panel_members: [],
    start_time: "2026-08-03T13:00", 
    end_time: "2026-08-03T14:00", 
    status: "Scheduled" 
  }
];

export default function App() {
  const [candidates, setCandidates] = useState(initialCandidates);
  const [interviewers, setInterviewers] = useState(initialInterviewers);
  const [interviews, setInterviews] = useState(initialInterviews);
  const [prefilledSlot, setPrefilledSlot] = useState(null);

  // Cancel interview handler
  const handleCancelInterview = (id) => {
    setInterviews(interviews.map(i => i.id === id ? { ...i, status: 'Cancelled' } : i));
  };

  // Schedule interview handler with multi-interviewer conflict logic
  const handleScheduleSubmit = ({ candidateId, interviewerId, panelIds = [], startTime, endTime }) => {
    const start = new Date(startTime);
    const end = new Date(endTime);

    const allAssignedIds = [parseInt(interviewerId, 10), ...panelIds.map(id => parseInt(id, 10))];

    // Conflict check
    const hasConflict = interviews.some(interview => {
      if (interview.status === 'Scheduled') {
        const interviewStart = new Date(interview.start_time);
        const interviewEnd = new Date(interview.end_time);

        const existingParticipants = [
          interview.interviewer_id,
          ...(interview.panel_members ? interview.panel_members.map(p => p.id) : [])
        ];

        const participantOverlap = allAssignedIds.some(id => existingParticipants.includes(id));
        const timeOverlap = (
          (start <= interviewStart && end > interviewStart) || 
          (start < interviewEnd && end >= interviewEnd) ||
          (interviewStart <= start && interviewEnd >= end)
        );

        return participantOverlap && timeOverlap;
      }
      return false;
    });

    if (hasConflict) return false;

    const selectedCandidate = candidates.find(c => c.id === parseInt(candidateId, 10));
    const selectedInterviewer = interviewers.find(i => i.id === parseInt(interviewerId, 10));
    const selectedPanel = interviewers.filter(i => panelIds.includes(String(i.id)));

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

    // Auto-generate .ics file download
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

        <CandidateList 
          candidates={candidates} 
          interviewers={interviewers} 
          interviews={interviews} 
        />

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