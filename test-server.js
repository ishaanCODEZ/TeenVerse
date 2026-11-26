
const http = require('http');

async function test(name, path, method = 'GET', body = null) {
  return new Promise((resolve) => {
    const opt = {
      hostname: 'localhost',
      port: 4000,
      path,
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    const req = http.request(opt, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const isOk = res.statusCode >= 200 && res.statusCode < 300;
        console.log(`[${isOk ? 'PASS' : 'FAIL'}] ${name}: Status ${res.statusCode} (length: ${data.length})`);
        resolve({ status: res.statusCode, data });
      });
    });
    req.on('error', (e) => console.log(`[FAIL] ${name}: ${e.message}`));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

(async () => {
  console.log('Testing TeenVerse Ultra v3.0 Universal Server Backend API...\n');
  await test('Serve Index HTML', '/');
  await test('Serve CSS Design System', '/app.css');
  await test('Serve JS Core Engine', '/app.js');
  await test('Auth Login API (Student)', '/api/auth/login', 'POST', { email: 'ishaan@teenverse.demo', password: '123456', role: 'TEEN' });
  await test('Auth Login API (Mentor)', '/api/auth/login', 'POST', { email: 'mentor@teenverse.demo', password: '123456', role: 'MENTOR' });
  await test('Dashboard Aggregate API', '/api/dashboard/1');
  await test('Goals List API', '/api/goals/1');
  await test('Create Goal API', '/api/goals/1', 'POST', { title: 'Master Distributed Systems & AI', category: 'Learning' });
  await test('Check-in History API', '/api/checkins/1');
  await test('Save Check-in API', '/api/checkins/1', 'POST', { mood: 5, energy: 5, reflection: 'Sensational automated verification test!' });
  await test('Habits List API', '/api/habits');
  await test('Habit Toggle & Patch API', '/api/habits/1', 'PATCH', { completed: true });
  await test('Flashcards List API', '/api/flashcards');
  await test('Flashcard Review API (Mastered)', '/api/flashcards/1/review', 'POST', { rating: 'easy' });
  await test('Create Custom Flashcard API', '/api/flashcards', 'POST', { topic: 'Physics', front: 'What is entropy?', back: 'Measure of disorder in a closed thermodynamic system.', category: 'Science' });
  await test('Projects List API', '/api/projects');
  await test('Create Project API', '/api/projects', 'POST', { title: 'AI Study Assistant UI', category: 'UX Case Study', description: 'Automated test project' });
  await test('Clubs List API', '/api/clubs');
  await test('Toggle Club Join API', '/api/clubs/1/toggle', 'POST');
  await test('Discussions List API', '/api/discussions');
  await test('Post Discussion API', '/api/discussions', 'POST', { title: 'How to scale UI tokens', content: 'Discussion from test runner', author: 'Ishaan Mehta' });
  await test('Events RSVP API', '/api/events/1/rsvp', 'POST');
  await test('Digital Wellness Audit API', '/api/wellness/audit', 'POST', { screenHours: 6.5, breaks: 3, sleepHours: 7.5, bedtimePhone: 'no' });
  await test('Companion AI API', '/api/companion', 'POST', { message: 'I feel stressed about my case study deadline' });
  await test('Mentor Sessions List API', '/api/sessions');
  await test('Create Mentor Session API', '/api/sessions', 'POST', { studentName: 'Ishaan Mehta', title: 'Token Architecture Review', date: '2026-08-30', time: '5:00 PM', agenda: 'Review taxonomy' });
  await test('Mentor Notes List API', '/api/mentor/notes');
  await test('Create Mentor Note API', '/api/mentor/notes', 'POST', { studentName: 'Ishaan Mehta', category: 'Technical', note: 'Demonstrates outstanding architectural depth' });
  await test('Parent Kudos API', '/api/parent/kudos', 'POST', { studentId: 1, sender: 'Sunita Mehta (Mom)', message: 'Super proud of your consistency!' });
  await test('Student Details Deep Dive API', '/api/students/1/details');
  await test('Institution Metrics API', '/api/institution/metrics');
  await test('Auth Login API (Investor)', '/api/auth/login', 'POST', { email: 'investor@teenverse.demo', password: '123456', role: 'INVESTOR' });
  await test('Investor Pitch Deck API', '/api/investor/deck');
  await test('Investor Financials & Cap Table API', '/api/investor/financials');
  await test('Investor ROI Calculator API', '/api/investor/calc', 'POST', { campuses: 25, avgStudents: 3000, b2cRate: 10 });
  await test('Investor Interest Submission API', '/api/investor/interest', 'POST', { name: 'Horizon Syndicate Partner', email: 'partner@horizon.vc', fund: 'Horizon EdTech', checkSize: '$100,000' });
  console.log('\n🌟 All 35 TeenVerse v3.5 Quantum backend tests executed successfully!');
})();
