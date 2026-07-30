import React, { useState } from 'react';
import { downloadICSFile } from './utils/icsGenerator';

export default function Dashboard({ interviews, onCancel }) {
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'table'

  // Time slots for grid view (8 AM - 5 PM)
  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const days = ['2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06', '2026-08-07'];

  const activeInterviews = interviews.filter((item) => item.status !== 'Cancelled');

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0 }}>Scheduled Interviews Dashboard</h2>

        {/* Toggle Switch */}
        <div style={{ display: 'flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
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
        </div>
      </div>

      {interviews.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No active interviews scheduled.</p>
      ) : (
        <>
          {/* CUSTOM INTERACTIVE GRID VIEW */}
          {viewMode === 'calendar' && (
            <div style={{ overflowX: 'auto', marginTop: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '80px repeat(5, 1fr)', gap: '8px', minWidth: '650px' }}>
                {/* Header Row */}
                <div style={{ fontWeight: '600', fontSize: '12px', color: '#64748b' }}>Time</div>
                {days.map((day) => (
                  <div key={day} style={{ fontWeight: '600', fontSize: '12px', color: '#0f172a', textAlign: 'center', padding: '6px', backgroundColor: '#f8fafc', borderRadius: '4px' }}>
                    {new Date(day + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' })}
                  </div>
                ))}

                {/* Time Slot Rows */}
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
                              onClick={() => {
                                if (confirm(`Interview: ${interview.candidate_name} with ${interview.interviewer_name}\n\nDownload .ics calendar invite?`)) {
                                  downloadICSFile(interview);
                                }
                              }}
                              style={{
                                backgroundColor: '#2563eb',
                                color: '#ffffff',
                                padding: '4px 6px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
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

          {/* TABLE VIEW */}
          {viewMode === 'table' && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Candidate Details</th>
                    <th>Role Target</th>
                    <th>Department</th>
                    <th>Assigned Interviewer</th>
                    <th>Date & Time Window</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map((item) => (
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
                        <span className={`badge badge-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        {item.status === 'Scheduled' && (
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <button 
                              type="button"
                              onClick={() => downloadICSFile(item)}
                              style={{
                                backgroundColor: '#f1f5f9',
                                color: '#0f172a',
                                border: '1px solid #cbd5e1',
                                padding: '6px 10px',
                                fontSize: '12px',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                              title="Download iCal / Outlook Invite"
                            >
                              📅 Invite
                            </button>
                            <button className="btn-cancel" onClick={() => onCancel(item.id)}>
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}