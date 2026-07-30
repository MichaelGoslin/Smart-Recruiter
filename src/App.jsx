import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import KpiBanner from './KpiBanner';
import Dashboard from './dashboard';
import ScheduleForm from './scheduleform';
import AvailabilityViewer from './availabilityviewer';
import { downloadICSFile } from './utils/icsGenerator';
import './App.css';

export default function App() {
  const [candidates, setCandidates] = useState(() => {
    const local = localStorage.getItem('smart_recruiter_candidates');
    return local ? JSON.parse(local) : [];
  });

  const [interviewers, setInterviewers] = useState(() => {
    const local = localStorage.getItem('smart_recruiter_interviewers');
    return local ? JSON.parse(local) : [];
  });

  const [availability, setAvailability] = useState(() => {
    const local = localStorage.getItem('smart_recruiter_availability');
    return local ? JSON.parse(local) : [];
  });

  const [interviews, setInterviews] = useState(() => {
    const local = localStorage.getItem('smart_recruiter_interviews');
    return local ? JSON.parse(local) : [];
  });

  // State for slot prefill from AvailabilityViewer
  const [prefilledSlot, setPrefilledSlot] = useState(null);

  // Load and Parse CSV Data on Initial Mount
  useEffect(() => {
    if (candidates.length === 0 || interviewers.length === 0 || availability.length === 0) {
      Papa.parse('/candidates_data.csv', {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const managerMap = new Map();
          const candidateList = [];

          results.data.forEach((row) => {
            if (row.EmpID && row.Employee_Name) {
              candidateList.push({
                id: parseInt(row.EmpID, 10),
                name: row.Employee_Name.trim(),
                email: `${row.Employee_Name.toLowerCase().replace(/[^a-z]/g, '')}@example.com`,
                role_applied: row.Position ? row.Position.trim() : 'Unassigned Role',
                status: row.EmploymentStatus === 'Active' ? 'Pending' : 'Completed'
              });
            }

            if (row.ManagerID && row.ManagerName) {
              const managerId = parseInt(row.ManagerID, 10);
              if (!managerMap.has(managerId)) {
                managerMap.set(managerId, {
                  id: managerId,
                  name: row.ManagerName.trim(),
                  department: row.Department ? row.Department.trim() : 'General',
                  email: `${row.ManagerName.toLowerCase().replace(/[^a-z]/g, '')}@company.com`
                });
              }
            }
          });

          const interviewerList = Array.from(managerMap.values());

          setCandidates(candidateList);
          setInterviewers(interviewerList);

          // Generate availability slots
          const generatedAvailability = [];
          let slotId = 1;

          interviewerList.forEach((mgr) => {
            generatedAvailability.push({
              id: slotId++,
              interviewer_id: mgr.id,
              interviewer_name: mgr.name,
              department: mgr.department,
              start_time: '2026-08-03T10:00',
              end_time: '2026-08-03T11:00'
            });

            generatedAvailability.push({
              id: slotId++,
              interviewer_id: mgr.id,
              interviewer_name: mgr.name,
              department: mgr.department,
              start_time: '2026-08-03T14:00',
              end_time: '2026-08-03T15:00'
            });
          });

          setAvailability(generatedAvailability);
        }
      });
    }
  }, []);

  useEffect(() => {
    if (candidates.length > 0) localStorage.setItem('smart_recruiter_candidates', JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    if (interviewers.length > 0) localStorage.setItem('smart_recruiter_interviewers', JSON.stringify(interviewers));
  }, [interviewers]);

  useEffect(() => {
    if (availability.length > 0) localStorage.setItem('smart_recruiter_availability', JSON.stringify(availability));
  }, [availability]);

  useEffect(() => {
    localStorage.setItem('smart_recruiter_interviews', JSON.stringify(interviews));
  }, [interviews]);

const handleScheduleSubmit = ({ candidateId, interviewerId, panelIds = [], startTime, endTime }) => {
    const start = new Date(startTime);
    const end = new Date(endTime);

    const allAssignedIds = [parseInt(interviewerId, 10), ...panelIds.map(id => parseInt(id, 10))];

    // Check conflict against active interviews for ANY assigned participant
    const hasConflict = interviews.some(interview => {
      if (interview.status === 'Scheduled') {
        const interviewStart = new Date(interview.start_time);
        const interviewEnd = new Date(interview.end_time);

        // Get list of participants in this scheduled interview
        const existingParticipants = [
          interview.interviewer_id,
          ...(interview.panel_members ? interview.panel_members.map(p => p.id) : [])
        ];

        // Check if any interviewer overlaps in time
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

    // Auto-generate .ics invite on booking
    downloadICSFile(newInterview);

    return true;
  };

  const handleCancelInterview = (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setInterviews(interviews.map(item => item.id === id ? { ...item, status: 'Cancelled' } : item));
  };

  const handleSelectSlot = (slot) => {
    setPrefilledSlot(slot);
  };

  return (
    <div className="app-container" style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px' }}>
      <header style={{ marginBottom: '20px' }}>
        <h1>SmartRecruit Recruiting Coordinator Workspace (AI & CSV Powered)</h1>
        <p>Intelligent recruiting assistant with candidate-manager matchmaking and workload balancing.</p>
      </header>

      {/* TOP KPI BANNER */}
      <KpiBanner 
        candidates={candidates} 
        interviewers={interviewers} 
        interviews={interviews} 
        availability={availability} 
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* HORIZONTAL SCHEDULE FORM */}
        <ScheduleForm 
          candidates={candidates} 
          interviewers={interviewers} 
          interviews={interviews}
          onSchedule={handleScheduleSubmit} 
          prefilledSlot={prefilledSlot}
        />

        {/* BOTTOM SECTION */}
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{ flex: '3 1 600px', minWidth: '0' }}>
            <Dashboard interviews={interviews} onCancel={handleCancelInterview} />
          </div>
          <div style={{ flex: '1 1 300px', minWidth: '280px' }}>
            <AvailabilityViewer availability={availability} onSelectSlot={handleSelectSlot} />
          </div>
        </div>
      </div>
    </div>
  );
}