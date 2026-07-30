export function generateICSContent(interview) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().replace(/-|:|\.\d+/g, '');
  };

  const startFormatted = formatDate(interview.start_time);
  const endFormatted = formatDate(interview.end_time);
  const nowFormatted = formatDate(new Date().toISOString());

  const panelNames = interview.panel_members && interview.panel_members.length > 0
    ? `\nPanel Members: ${interview.panel_members.map(p => p.name).join(', ')}`
    : '';

  const summary = `Interview: ${interview.candidate_name} - ${interview.role_applied}`;
  const description = `Scheduled interview for ${interview.candidate_name}.\nLead Interviewer: ${interview.interviewer_name}${panelNames}\nDepartment: ${interview.department || 'General'}`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SmartRecruiter//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:interview-${interview.id}-${Date.now()}@smartrecruiter.com`,
    `DTSTAMP:${nowFormatted}`,
    `DTSTART:${startFormatted}`,
    `DTEND:${endFormatted}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

export function downloadICSFile(interview) {
  const content = generateICSContent(interview);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `interview_${interview.candidate_name.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}