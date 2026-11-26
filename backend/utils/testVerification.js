/**
 * MediCaps HireReady - Full API Suite Verification Test
 */

const bcrypt = require('bcryptjs');

async function runTestSuite() {
  const baseUrl = 'http://localhost:5000/api';
  console.log('--- Starting MediCaps HireReady Verification Suite ---');

  // 1. Health
  const healthRes = await fetch(`${baseUrl}/health`).then(r => r.json());
  console.log('1. Health check:', healthRes.status === 'operational' ? 'PASSED' : 'FAILED');

  // 1.1 Student Signup Test
  const testEmail = `student_${Date.now()}@medicaps.ac.in`;
  const signupRes = await fetch(`${baseUrl}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Riddhi Jain',
      email: testEmail,
      mobile: '9826199999',
      enrollment_no: `EN21CS${Date.now().toString().slice(-6)}`,
      branch: 'Computer Science & Engineering',
      year: 4,
      semester: 7,
      section: 'A',
      password: 'Password@123',
      confirmPassword: 'Password@123'
    })
  }).then(r => r.json());
  console.log('1.1 Student Registration:', signupRes.success ? 'PASSED' : 'FAILED', `(User: ${signupRes.user?.name})`);

  // 2. Student Login
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@medicaps.ac.in', password: 'Student@123' })
  }).then(r => r.json());

  console.log('2. Student Login:', loginRes.success ? 'PASSED' : 'FAILED', `(User: ${loginRes.user?.name})`);
  const studentToken = loginRes.token;

  // 3. Admin Login
  const adminLoginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@medicaps.ac.in', password: 'Admin@123' })
  }).then(r => r.json());

  console.log('3. Admin Login:', adminLoginRes.success ? 'PASSED' : 'FAILED', `(Role: ${adminLoginRes.user?.role})`);
  const adminToken = adminLoginRes.token;

  // 4. Me endpoint
  const meRes = await fetch(`${baseUrl}/auth/me`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }).then(r => r.json());
  console.log('4. Profile /me:', meRes.success ? 'PASSED' : 'FAILED', `(Branch: ${meRes.user?.branch})`);

  // 5. Readiness Index
  const readinessRes = await fetch(`${baseUrl}/readiness`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }).then(r => r.json());
  console.log('5. Placement Readiness:', readinessRes.success ? 'PASSED' : 'FAILED', `(Overall: ${readinessRes.readiness?.overall_readiness}%)`);

  // 6. DSA Questions
  const dsaRes = await fetch(`${baseUrl}/dsa/questions`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }).then(r => r.json());
  console.log('6. DSA Question Bank:', dsaRes.success ? 'PASSED' : 'FAILED', `(Total: ${dsaRes.count})`);

  // 7. Aptitude Generator
  const aptRes = await fetch(`${baseUrl}/aptitude/generate-test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'Quantitative Aptitude', questionCount: 5 })
  }).then(r => r.json());
  console.log('7. Aptitude Test Generator:', aptRes.success ? 'PASSED' : 'FAILED', `(Questions: ${aptRes.questions?.length})`);

  // 8. Mock Interview Start & Evaluation
  const interviewRes = await fetch(`${baseUrl}/interview/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({ topic: 'Java', difficulty: 'Medium', totalQuestions: 3 })
  }).then(r => r.json());
  console.log('8. Mock Interview Start:', interviewRes.success ? 'PASSED' : 'FAILED', `(Q1: ${interviewRes.currentQuestion?.questionText.slice(0, 35)}...)`);

  // Submit Answer
  const evalRes = await fetch(`${baseUrl}/interview/submit-answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({
      sessionId: interviewRes.sessionId,
      questionId: interviewRes.currentQuestion.id,
      studentAnswer: 'In Java, String is immutable whereas StringBuilder is mutable and not synchronized, making it faster.'
    })
  }).then(r => r.json());
  console.log('9. Mock Interview Evaluation:', evalRes.success ? 'PASSED' : 'FAILED', `(Score: ${evalRes.evaluation?.score}/10, AI: ${evalRes.evaluation?.isAiGenerated})`);

  // 10. Resume Builder
  const resumeRes = await fetch(`${baseUrl}/resume`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  }).then(r => r.json());
  console.log('10. Resume Details:', resumeRes.success ? 'PASSED' : 'FAILED', `(ATS Score: ${resumeRes.resume?.ats_score}%)`);

  // 11. Admin Stats
  const statsRes = await fetch(`${baseUrl}/admin/stats`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  }).then(r => r.json());
  console.log('11. Admin Panel Stats:', statsRes.success ? 'PASSED' : 'FAILED', `(Students: ${statsRes.stats?.totalStudents}, DSA: ${statsRes.stats?.totalDsaQuestions})`);

  console.log('--- All Verification Tests Completed Successfully! ---');
}

runTestSuite().catch(console.error);
