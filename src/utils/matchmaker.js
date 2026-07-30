export function calculateMatchScore(candidate, interviewer, allInterviews = []) {
  if (!candidate || !interviewer) return 0;

  let score = 0;

  // 1. Department Alignment (Max 50 points)
  const candidateRole = (candidate.role_applied || '').toLowerCase();
  const interviewerDept = (interviewer.department || '').toLowerCase();

  const isExactDeptMatch = candidateRole.includes(interviewerDept) || interviewerDept.includes(candidateRole);
  
  const isTechRole = candidateRole.includes('engineer') || candidateRole.includes('developer') || candidateRole.includes('tech');
  const isTechDept = interviewerDept.includes('engineering') || interviewerDept.includes('product') || interviewerDept.includes('tech');

  if (isExactDeptMatch) {
    score += 50;
  } else if (isTechRole && isTechDept) {
    score += 45;
  } else {
    score += 20;
  }

  // 2. Bandwidth / Workload Balancing (Max 50 points)
  const safeInterviews = Array.isArray(allInterviews) ? allInterviews : [];
  const activeBookings = safeInterviews.filter(
    (inv) => inv && inv.interviewer_id === interviewer.id && inv.status === 'Scheduled'
  ).length;

  if (activeBookings === 0) {
    score += 50;
  } else if (activeBookings === 1) {
    score += 35;
  } else if (activeBookings === 2) {
    score += 20;
  } else {
    score += 5;
  }

  return Math.min(score, 100);
}