import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import Dashboard from './dashboard';
import ScheduleForm from './scheduleform';
import AvailabilityViewer from './availabilityviewer';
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

  const [availability, setAvailability] = useState([]);

  const [interviews, setInterviews] = useState(() => {
    const local = localStorage.getItem('smart_recruiter_interviews');
    return local ? JSON.parse(local) : [];
  });

  // Load and Parse CSV Data on Initial Mount if state is empty
  useEffect(() => {
    if (candidates.length === 0 || interviewers.length === 0) {
      Papa.parse('/candidates_data.csv', {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const managerMap = new Map();
          const candidateList = [];

          results.data.forEach((row) => {
            // Extract Candidate Data
            if (row.EmpID && row.Employee_Name) {
              candidateList.push({
                id: parseInt(row.EmpID, 10),
                name: row.Employee_Name.trim(),
                email: `${row.Employee_Name.toLowerCase().replace(/[^a-z]/g, '')}@example.com`,
                role_applied: row.Position ? row.Position.trim() : 'Unassigned Role',
                status: row.EmploymentStatus === 'Active' ? 'Pending' : 'Completed'
              });
            }

            // Extract Interviewers (Hiring Managers + Department together)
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

          // Generate sample availability slots for loaded interviewers
          const generatedAvailability = interviewerList.map((mgr, index) => ({
            id: index + 1,
            interviewer_id: mgr.id,
            interviewer_name: mgr.name,
            start_time: '2026-08-01T09:00',
            end_time: '2026-08-01T10:00'
          }));
          setAvailability(generatedAvailability);
        }
      });
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (candidates.length > 0) {
      localStorage.setItem('smart_recruiter_candidates', JSON.stringify(candidates));
    }
  }, [candidates]);

  useEffect(() => {
    if (interviewers.length > 0) {
      localStorage.setItem('smart_recruiter_interviewers', JSON.stringify(interviewers));
    }
  }, [interviewers]);

  useEffect(() => {
    localStorage.setItem('smart_recruiter_interviews', JSON.stringify(interviews));
  }, [interviews]);

  const handleScheduleSubmit = ({ candidateId, interviewerId, startTime, endTime }) => {
    const start = new Date(startTime);
    const end = new Date(endTime);

    const hasConflict = interviews.some(interview => {
      if (interview.interviewer_id === parseInt(interviewerId, 10) && interview.status === 'Scheduled') {
        const interviewStart = new Date(interview.start_time);
        const interviewEnd = new Date(interview.end_time);
        return (
          (start <= interviewStart && end > interviewStart) || 
          (start < interviewEnd && end >= interviewEnd) ||
          (interviewStart <= start && interviewEnd >= end)
        );
      }
      return false;
    });

    if (hasConflict) {
      return false;
    }

    const selectedCandidate = candidates.find(c => c.id === parseInt(candidateId, 10));
    const selectedInterviewer = interviewers.find(i => i.id === parseInt(interviewerId, 10));

    const newInterview = {
      id: interviews.length + 1,
      candidate_id: selectedCandidate.id,
      candidate_name: selectedCandidate.name,
      candidate_email: selectedCandidate.email,
      role_applied: selectedCandidate.role_applied,
      interviewer_id: selectedInterviewer.id,
      interviewer_name: selectedInterviewer.name,
      start_time: startTime,
      end_time: endTime,
      status: 'Scheduled'
    };

    setInterviews([...interviews, newInterview]);
    setCandidates(candidates.map(c => c.id === selectedCandidate.id ? { ...c, status: 'Scheduled' } : c));
    return true;
  };

  const handleCancelInterview = (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setInterviews(interviews.map(item => item.id === id ? { ...item, status: 'Cancelled' } : item));
  };

  return (
    <div className="app-container">
      <header>
        <h1>SmartRecruit RC Prototype (CSV Powered)</h1>
        <p>Real-time scheduling assistant using candidate and hiring manager records.</p>
      </header>

      <div className="grid-layout">
        {/* Left Side: Scheduled Interviews Dashboard */}
        <div className="main-panel">
          <Dashboard interviews={interviews} onCancel={handleCancelInterview} />
        </div>

        {/* Right Side: Schedule Form & Availability Block */}
        <div className="side-panel">
          <ScheduleForm 
            candidates={candidates} 
            interviewers={interviewers} 
            onSchedule={handleScheduleSubmit} 
          />
          <AvailabilityViewer availability={availability} />
        </div>
      </div>
    </div>
  );
}