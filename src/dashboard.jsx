import React, { useState, useMemo } from 'react';
import { downloadICSFile } from './utils/icsGenerator';

export default function Dashboard({ interviews = [], onCancel, onStatusChange }) {
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'calendar'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All');

  // Time slots for grid view (8 AM - 5 PM)
  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const days = ['2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06', '2026-08-07'];

  // Extract unique departments dynamically for the filter dropdown
  const departments = useMemo(() => {
    const depts = new Set();
    interviews.forEach((i) => {
      if (i.department) depts.add(i.department);
    });
    return ['All', ...Array.from(depts)];
  }, [interviews]);

  // Filtered interviews list based on search, status, and department
  const filteredInterviews = useMemo(() => {
    return interviews.filter((item) => {
      const matchesSearch =
        (item.candidate_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.interviewer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.role_applied || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.candidate_email || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === 'All' || item.status.toLowerCase() === selectedStatus.toLowerCase();

      const matchesDept =
        selectedDept === 'All' || item.department === selectedDept;

      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [interviews, searchTerm, selectedStatus, selectedDept]);

  const activeInterviews = filteredInterviews.filter((item) => item.status !== 'Cancelled');

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      {/* Header & View Mode Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Scheduled Interviews Dashboard</h2>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            Showing {filteredInterviews.length} of {interviews.length} interviews
          </span>
        </div>

        {/* View Mode Toggle Switch */}
        <div style={{ display: 'flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: viewMode === 'table' ? '#ffffff' : 'transparent',
              color: viewMode === 'table' ? '#2563eb' : '#64748b',
              fontWeight: viewMode === 'table' ? '600' : 'normal',
              boxShadow: viewMode === 'table' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
              cursor: 'pointer'
            }}
          >
            📋 Table View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: viewMode === 'calendar' ? '#ffffff' : 'transparent',
              color: viewMode === 'calendar' ? '#2563eb' : '#64748b',
              fontWeight: viewMode === 'calendar' ? '600' : 'normal',
              boxShadow: viewMode === 'calendar' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
              cursor: 'pointer'
            }}
          >
            📅 Grid View
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        {/* Search Input */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px', textTransform: 'uppercase' }}>
            Search
          </label>
          <input
            type="text"
            placeholder="Search candidate, lead, role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '13px' }}
          />
        </div>

        {/* Status Filter */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px', textTransform: 'uppercase' }}>
            Status Filter
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '13px' }}
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Department Filter */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px', textTransform: 'uppercase' }}>
            Department Filter
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '13px' }}
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept === 'All' ? 'All Departments' : dept}</option>
            ))}
          </select>
        </div>

        {/* Reset Filters Button */}
        {(searchTerm || selectedStatus !== 'All' || selectedDept !== 'All') && (
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('All');
                setSelectedDept('All');
              }}
              style={{
                backgroundColor: '#ffffff',
                color: '#64748b',
                border: '1px solid #cbd5e1',
                padding: '7px 12px',
                fontSize: '12px',
                width: '100%'
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {filteredInterviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b' }}>
          <p style={{ margin: 0, fontSize: '14px' }}>No interviews match the current search filters.</p>
        </div>
      ) : (
        <>
          {/* TABLE VIEW */}
          {viewMode === 'table' && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Candidate Details</th>
                    <th>Role Target</th>
                    <th>Department</th>
                    <th>Assigned Lead</th>
                    <th>Date & Time Window</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInterviews.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{item.candidate_name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.candidate_email}</div>
                      </td>
                      <td><span style={{ color: 'var(--text-main)', fontWeight: '500' }}>{item.role_applied}</span></td>
                      <td>
                        <span className="badge" style={{ backgroundColor: '#e2e8f0', color: '#334155' }}>
                          {item.department || 'General'}
                        </span>
                      </td>
                      <td><div style={{ color: 'var(--text-main)' }}>{item.interviewer_name}</div></td>
                      <td>
                        <div style={{ fontWeight: '500' }}>
                          {new Date(item.start_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {new Date(item.start_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td>
                        {/* Quick Status Toggle */}
                        <select
                          value={item.status}
                          onChange={(e) => onStatusChange && onStatusChange(item.id, e.target.value)}
                          className={`badge badge-${item.status.toLowerCase()}`}
                          style={{
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: '600',
                            padding: '4px 8px',
                            borderRadius: '12px',
                            width: 'auto'
                          }}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                          {item.status === 'Scheduled' && (
                            <>
                              <button 
                                type="button"
                                onClick={() => downloadICSFile(item)}
                                style={{
                                  backgroundColor: '#f1f5f9',
                                  color: '#0f172a',
                                  border: '1px solid #cbd5e1',
                                  padding: '5px 8px',
                                  fontSize: '12px',
                                  borderRadius: '6px'
                                }}
                                title="Download iCal Invite"
                              >
                                📅 Invite
                              </button>
                              <button 
                                type="button"
                                className="btn-cancel" 
                                onClick={() => onCancel(item.id)}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* GRID CALENDAR VIEW */}
          {viewMode === 'calendar' && (
            <div style={{ overflowX: 'auto', marginTop: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '80px repeat(5, 1fr)', gap: '8px', minWidth: '650px' }}>
                <div style={{ fontWeight: '600', fontSize: '12px', color: '#64748b' }}>Time</div>
                {days.map((day) => (
                  <div key={day} style={{ fontWeight: '600', fontSize: '12px', color: '#0f172a', textAlign: 'center', padding: '6px', backgroundColor: '#f8fafc', borderRadius: '4px' }}>
                    {new Date(day + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' })}
                  </div>
                ))}

                {timeSlots.map((slotTime) => (
                  <React.Fragment key={slotTime}>
                    <div style={{ fontSize: '11px', color: '#64748b', alignSelf: 'center' }}>
                      {slotTime}
                    </div>
                    {days.map((day) => {
                      const matchedEvents = activeInterviews.filter((item) => {
                        const eventDate = item.start_time.split('T')[0];
                        const eventTime = item.start_time.split('T')[1]?.substring(0, 5);
                        return eventDate === day && eventTime === slotTime;
                      });

                      return (
                        <div
                          key={`${day}-${slotTime}`}
                          style={{
                            minHeight: '48px',
                            border: '1px dashed #e2e8f0',
                            borderRadius: '6px',
                            padding: '4px',
                            backgroundColor: matchedEvents.length > 0 ? '#eff6ff' : '#ffffff'
                          }}
                        >
                          {matchedEvents.map((interview) => (
                            <div
                              key={interview.id}
                              onClick={() => downloadICSFile(interview)}
                              style={{
                                backgroundColor: interview.status === 'Completed' ? '#16a34a' : '#2563eb',
                                color: '#ffffff',
                                padding: '4px 6px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                marginBottom: '2px'
                              }}
                              title="Click to download calendar invite"
                            >
                              <strong>{interview.candidate_name}</strong>
                              <div style={{ fontSize: '10px', opacity: 0.9 }}>w/ {interview.interviewer_name}</div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}