/**
 * Formats a Date object or ISO string into UTC format required by iCalendar (YYYYMMDDTHHMMSSZ)
 */
function formatToICSDate(dateString) {
  const date = new Date(dateString);
  return date.toISOString().replace(/-|:|\.\d\d\d/g, '');
}

/**
 * Generates and triggers a browser download for a .ics calendar file
 */
export function downloadICSFile(interview) {
  const {
    candidate_name,
    candidate_email,
    interviewer_name,
    role_applied,
    start_time,
    end_time,
    department
  } = interview;

  const formattedStart = formatToICSDate(start_time);
  const formattedEnd = formatToICSDate(end_time);
  const now = formatToICSDate(new Date());

  const summary = `Interview: ${candidate_name} x ${interviewer_name} (${role_applied})`;
  const description = `Scheduled Interview Details:\\n\\nCandidate: ${candidate_name} (${candidate_email})\\nRole: ${role_applied}\\nInterviewer: ${interviewer_name}\\nDepartment: ${department || 'General'}`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SmartRecruit//Recruiting Workspace//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:interview-${interview.id}-${Date.now()}@smartrecruit.com`,
    `DTSTAMP:${now}`,
    `DTSTART:${formattedStart}`,
    `DTEND:${formattedEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'STATUS:CONFIRMED',
    'ORGANIZER;CN=Recruiting Coordinator:mailto:recruiting@company.com',
    `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;CN=${candidate_name}:mailto:${candidate_email}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  // Create a Blob and trigger download
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute('download', `interview_${candidate_name.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}