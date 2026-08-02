import React, { useState, useMemo } from 'react';
import { downloadICSFile } from './utils/icsGenerator';

export default function Dashboard({ interviews = [], onCancel, onStatusChange }) {
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'calendar'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All');
  const [emailModalInterview, setEmailModalInterview] = useState(null);
  const [copied, setCopied] = useState(false);

  // Time slots for grid view
  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const days = ['2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06', '2026-08-07'];

  // Extract unique departments for filter
  const departments = useMemo(() => {
    const depts = new Set();
    interviews.forEach((i) => {
      if (i.department) depts.add(i.department);
    });
    return ['All', ...Array.from(depts)];
  }, [interviews]);

  // Filtered interviews list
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

  // Helper to generate template body text
  const generateEmailBody = (item) => {
    if (!item) return '';
    const formattedDate = new Date(item.start_time).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    const formattedTime = `${new Date(item.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(item.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const panelNames = item.panel_members?.map(p => p.name).join(', ') || 'None';

    return `Subject: Interview Invitation: ${item.role_applied} Position at Smart Recruiter

Hi ${item.candidate_name},

We are excited to invite you for an interview for the ${item.role_applied} position!

Here are the details for your scheduled interview:

📅 Date: ${formattedDate}
⏰ Time: ${formattedTime}
👔 Lead Interviewer: ${item.interviewer_name} (${item.department || 'Engineering'})
👥 Additional Panelists: ${panelNames}
📍 Location / Link: Virtual Video Room (Link will be sent prior to the call)

Please let us know if this time works for you or if you need to adjust scheduling. We look forward to speaking with you!

Best regards,
Talent Acquisition Team
Smart Recruiter`;
  };

  const handleCopyEmail = (item) => {
    const text = generateEmailBody(item);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card" style={{ width: '100%', boxSizing: 'border-box', position: 'relative' }}>
      {/* Header & View Switcher */}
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
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px', textTransform: 'uppercase' }}>Search</label>
          <input
            type="text"
            placeholder="Search candidate, lead, role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '7px 10px', fontSize: '13px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px', textTransform: 'uppercase' }}>Status Filter</label>
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} style={{ padding: '7px 10px', fontSize: '13px' }}>
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '4px', textTransform: 'uppercase' }}>Department Filter</label>
          <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} style={{ padding: '7px 10px', fontSize: '13px' }}>
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept === 'All' ? 'All Departments' : dept}</option>
            ))}
          </select>
        </div>

        {(searchTerm || selectedStatus !== 'All' || selectedDept !== 'All') && (
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('All');
                setSelectedDept('All');
              }}
              style={{ backgroundColor: '#ffffff', color: '#64748b', border: '1px solid #cbd5e1', padding: '7px 12px', fontSize: '12px', width: '100%' }}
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
                        <select
                          value={item.status}
                          onChange={(e) => onStatusChange && onStatusChange(item.id, e.target.value)}
                          className={`badge badge-${item.status.toLowerCase()}`}
                          style={{ border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: '600', padding: '4px 8px', borderRadius: '12px', width: 'auto' }}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                          {item.status === 'Scheduled' && (
                            <>
                              <button 
                                type="button"
                                onClick={() => setEmailModalInterview(item)}
                                style={{ backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '5px 8px', fontSize: '12px', borderRadius: '6px' }}
                                title="Generate Candidate Email Draft"
                              >
                                ✉️ Email Draft
                              </button>
                              <button 
                                type="button"
                                onClick={() => downloadICSFile(item)}
                                style={{ backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '5px 8px', fontSize: '12px', borderRadius: '6px' }}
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
                              onClick={() => setEmailModalInterview(interview)}
                              style={{
                                backgroundColor: interview.status === 'Completed' ? '#16a34a' : '#2563eb',
                                color: '#ffffff',
                                padding: '4px 6px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                marginBottom: '2px'
                              }}
                              title="Click to view email draft"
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

      {/* EMAIL DRAFT MODAL */}
      {emailModalInterview && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '560px',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
                ✉️ Candidate Email Invite Draft
              </h3>
              <button 
                onClick={() => setEmailModalInterview(null)}
                style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <textarea
              readOnly
              value={generateEmailBody(emailModalInterview)}
              rows={14}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                fontFamily: 'monospace',
                fontSize: '12px',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                color: '#334155',
                resize: 'none',
                marginBottom: '16px'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setEmailModalInterview(null)}
                style={{ backgroundColor: '#ffffff', color: '#64748b', border: '1px solid #cbd5e1', padding: '8px 14px' }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleCopyEmail(emailModalInterview)}
                style={{ backgroundColor: copied ? '#16a34a' : '#2563eb', color: '#ffffff', border: 'none', padding: '8px 16px', fontWeight: '600' }}
              >
                {copied ? '✓ Copied to Clipboard!' : '📋 Copy Email Text'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}