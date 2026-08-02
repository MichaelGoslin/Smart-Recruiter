import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import KpiBanner from './kpibanner';
import Dashboard from './dashboard';
import AvailabilityViewer from './availabilityviewer';
import ScheduleForm from './scheduleform';
import { downloadICSFile } from './utils/icsGenerator';

export default function App() {
  const [candidates, setCandidates] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [prefilledSlot, setPrefilledSlot] = useState(null);

// 1. Parse candidates_data.csv matching your exact CSV headers
  useEffect(() => {
    Papa.parse('/candidates_data.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (results) => {
        const initialInterviewsList = [];
		const handleStatusChange = (id, newStatus) => {
		setInterviews(interviews.map(i => i.id === id ? { ...i, status: newStatus } : i));
		};
        const parsedCandidates = results.data.map((row, index) => {
          // Extract Candidate Name from 'employee_name' column
          const rawName = row.employee_name || row.name || row.candidate_name || '';
          const candName = rawName.trim() ? rawName.trim() : `Candidate #${index + 1}`;

          // Extract Role from 'position' or 'department' columns
          const rawRole = row.position || row.department || row.role_applied || '';
          const role = rawRole.trim() ? rawRole.trim() : 'General';

          const email = (row.email || '').trim();
          const status = (row.schedule_staus || row.schedule_status || row.status || 'Unscheduled').trim();
          const candId = row.empld || row.id ? parseInt(row.empld || row.id, 10) : index + 1;

          // Extract schedule info
          const schedDate = row.schedule_date;
          const schedTime = row.schedule_time;
          const duration = row.duriation || row.duration || '60';

          if (schedDate && schedTime && status.toLowerCase() === 'scheduled') {
            const startIso = `${schedDate}T${schedTime}`;
            const startDateObj = new Date(startIso);
            const endDateObj = new Date(startDateObj.getTime() + parseInt(duration, 10) * 60000);
            const endIso = endDateObj.toISOString().substring(0, 16);

            initialInterviewsList.push({
              id: initialInterviewsList.length + 1,
              candidate_id: candId,
              candidate_name: candName,
              candidate_email: email,
              role_applied: role,
              interviewer_id: 101,
              interviewer_name: row.managername || 'Assigned Lead',
              department: row.department || 'Production',
              panel_members: [],
              start_time: startIso,
              end_time: endIso,
              status: 'Scheduled'
            });
          }

          return {
            id: candId,
            name: candName,
            email: email,
            role_applied: role,
            status: status
          };
        });

        setCandidates(parsedCandidates);
        if (initialInterviewsList.length > 0) {
          setInterviews(initialInterviewsList);
        }
      }
    });
  }, []);

  // 2. Parse interviewers_data.csv with automatic deduplication
  // 2. Parse interviewers_data.csv with normalized headers and deduplication
  useEffect(() => {
    Papa.parse('/interviewers_data.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (results) => {
        const interviewerMap = new Map();

        results.data.forEach((row, index) => {
          const rawName = (row.name || row.interviewer_name || row.interviewer || row.managername || '').trim();
          if (!rawName) return; // Skip empty rows

          // Parse open_slots column into array of { start, end } objects
          const slotsRaw = row.open_slots ? row.open_slots.split('|') : [];
          const parsedSlots = slotsRaw
            .map((slotStr) => {
              const [start, end] = slotStr.split(',');
              return { start: start?.trim(), end: end?.trim() };
            })
            .filter((s) => s.start && s.end);

          const key = rawName.toLowerCase();

          if (interviewerMap.has(key)) {
            // Existing interviewer: merge and deduplicate slots
            const existing = interviewerMap.get(key);
            const combinedSlots = [...existing.open_slots, ...parsedSlots];

            const uniqueSlots = combinedSlots.filter(
              (slot, idx, self) =>
                idx === self.findIndex((s) => s.start === slot.start && s.end === slot.end)
            );

            existing.open_slots = uniqueSlots;
          } else {
            // New interviewer entry
            interviewerMap.set(key, {
              id: row.id || row.empid || row.empld ? parseInt(row.id || row.empid || row.empld, 10) : 100 + index + 1,
              name: rawName,
              department: (row.department || row.dept || 'General').trim(),
              open_slots: parsedSlots
            });
          }
        });

        setInterviewers(Array.from(interviewerMap.values()));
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
    <div className="app-container">
      <header>
        <h1>Smart Recruiter Dashboard</h1>
        <p>Automated candidate matching, interviewer slot management, and panel scheduling.</p>
      </header>

      {/* Metric summary banner */}
      <KpiBanner 
        candidates={candidates} 
        interviewers={interviewers} 
        interviews={interviews} 
        availability={interviewers} 
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* 1. Dashboard / Calendar */}
        <Dashboard 
          interviews={interviews} 
          onCancel={handleCancelInterview} 
        />

        {/* 2. Availability Slot Picker */}
        <AvailabilityViewer 
          interviewers={interviewers} 
          interviews={interviews} 
          candidates={candidates} 
          onSelectSlot={setPrefilledSlot} 
        />

        {/* 3. Booking Form */}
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