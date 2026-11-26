/**
 * TeenVerse Universal Server v3.0
 * High-performance, zero-dependency Node.js HTTP & REST API server
 * Complete integration for Students, Mentors, Parents, and Institutions.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 4000;
const STATIC_DIR = path.join(__dirname, 'src', 'main', 'resources', 'static');
const DATA_DIR = path.join(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'teenverse-store.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Comprehensive initial database state
const defaultStore = {
  users: [
    {
      id: 1,
      email: 'ishaan@teenverse.demo',
      password: '123456',
      name: 'Ishaan Mehta',
      role: 'TEEN',
      xp: 1420,
      streak: 6,
      focus: 'Product Design & AI',
      grade: 'Undergrad (2nd Year)',
      avatar: 'IM',
      level: 4,
      weeklyGoalTarget: 5
    },
    {
      id: 2,
      email: 'mentor@teenverse.demo',
      password: '123456',
      name: 'Aarav Kapoor',
      role: 'MENTOR',
      xp: 3800,
      streak: 18,
      focus: 'Career Mentoring & Systems',
      title: 'Principal Designer & Mentor',
      avatar: 'AK'
    },
    {
      id: 3,
      email: 'parent@teenverse.demo',
      password: '123456',
      name: 'Sunita Mehta',
      role: 'PARENT',
      xp: 450,
      streak: 4,
      focus: 'Parent & Guardian Circle',
      studentName: 'Ishaan Mehta',
      avatar: 'SM'
    },
    {
      id: 4,
      email: 'admin@teenverse.demo',
      password: '123456',
      name: 'Dr. Evelyn Reed',
      role: 'INSTITUTION',
      xp: 5000,
      streak: 30,
      focus: 'Dean of Student Success',
      avatar: 'ER'
    },
    {
      id: 5,
      email: 'investor@teenverse.demo',
      password: '123456',
      name: 'Victoria Sterling',
      role: 'INVESTOR',
      xp: 8400,
      streak: 45,
      focus: 'Venture Capital & EdTech Scale',
      title: 'Managing Partner · Horizon EdTech Ventures',
      avatar: 'VS',
      firm: 'Horizon EdTech Ventures',
      allocation: '$250,000 Lead SAFE'
    }
  ],
  students: [
    {
      id: 1,
      name: 'Ishaan Mehta',
      email: 'ishaan@teenverse.demo',
      focus: 'Product Design & AI',
      xp: 1420,
      streak: 6,
      energyScore: 4.5,
      activeGoals: 3,
      completedGoals: 4,
      lastCheckin: 'Today · 10:30 AM',
      avatar: 'IM',
      tags: ['Design Systems', 'AI Ergonomics', 'High Momentum']
    },
    {
      id: 2,
      name: 'Aanya Verma',
      email: 'aanya@teenverse.demo',
      focus: 'Quantitative Analytics & Systems',
      xp: 980,
      streak: 4,
      energyScore: 3.8,
      activeGoals: 2,
      completedGoals: 3,
      lastCheckin: 'Yesterday · 4:15 PM',
      avatar: 'AV',
      tags: ['Data Science', 'Research Fellow', 'Steady Pace']
    },
    {
      id: 3,
      name: 'Kabir Rao',
      email: 'kabir@teenverse.demo',
      focus: 'Distributed Systems & Cloud',
      xp: 1560,
      streak: 12,
      energyScore: 5.0,
      activeGoals: 4,
      completedGoals: 6,
      lastCheckin: 'Today · 8:45 AM',
      avatar: 'KR',
      tags: ['Open Source', 'Hackathon Lead', 'Deep Diver']
    }
  ],
  habits: [
    { id: 1, userId: 1, name: 'Morning hydration & intention setting', completed: true, streak: 6 },
    { id: 2, userId: 1, name: '25-minute deep focus mono-task block', completed: true, streak: 6 },
    { id: 3, userId: 1, name: 'Screen-free outdoor walk or physical reset', completed: false, streak: 5 },
    { id: 4, userId: 1, name: 'Evening gratitude & private reflection', completed: false, streak: 4 }
  ],
  sessions: [
    {
      id: 401,
      mentorId: 2,
      studentId: 1,
      studentName: 'Ishaan Mehta',
      title: 'Portfolio Narrative & Case Study Review',
      date: '2026-08-28',
      time: '4:00 PM',
      duration: '30 mins',
      status: 'Confirmed',
      meetUrl: 'https://meet.jit.si/teenverse-session-ishaan-401',
      agenda: 'Review user problem statement and design token architecture before final wireframing.'
    },
    {
      id: 402,
      mentorId: 2,
      studentId: 2,
      studentName: 'Aanya Verma',
      title: 'Quantitative Fellowship Applications',
      date: '2026-08-29',
      time: '11:00 AM',
      duration: '45 mins',
      status: 'Confirmed',
      meetUrl: 'https://meet.jit.si/teenverse-session-aanya-402',
      agenda: 'Evaluate fellowship offerings at BioSense Labs and align recommendation letters.'
    }
  ],
  mentorNotes: [
    {
      id: 301,
      mentorId: 2,
      studentId: 1,
      studentName: 'Ishaan Mehta',
      category: 'Career & Portfolio',
      note: 'Discussed portfolio story structure. Advised emphasizing the problem statement, metrics, and trade-offs rather than jumping straight to high-fidelity UI.',
      date: '2026-08-22'
    },
    {
      id: 302,
      mentorId: 2,
      studentId: 2,
      studentName: 'Aanya Verma',
      category: 'Research & Applications',
      note: 'Reviewed data science fellowship pathways. Connected Aanya with Dr. Harrison at BioSense Labs for upcoming internships.',
      date: '2026-08-24'
    }
  ],
  parentKudos: [
    {
      id: 501,
      studentId: 1,
      sender: 'Sunita Mehta (Mom)',
      message: 'So proud of your 6-day study streak and how well you are managing your project workload without stressing out!',
      date: '2026-08-26',
      sticker: '🌟 Star Scholar',
      read: false
    }
  ],
  goals: [
    { id: 101, userId: 1, title: 'Complete UI/UX design systems case study', progress: 75, category: 'Career', targetDate: '2026-09-10', completed: false },
    { id: 102, userId: 1, title: 'Master Deep Work 25m focus ritual (5x/week)', progress: 86, category: 'Well-being', targetDate: '2026-08-30', completed: false },
    { id: 103, userId: 1, title: 'Finish Applied AI & Prompt Engineering sprint', progress: 50, category: 'Learning', targetDate: '2026-09-05', completed: false },
    { id: 104, userId: 1, title: 'Conduct informational interview with Senior UX Lead', progress: 100, category: 'Career', targetDate: '2026-08-20', completed: true }
  ],
  checkins: [
    { id: 201, userId: 1, mood: 4, energy: 4, reflection: 'Great momentum today. Finished wireframes for the campus redesign without feeling scattered.', sentiment: 'Positive & Focused', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 202, userId: 1, mood: 3, energy: 3, reflection: 'Felt slight screen fatigue in the afternoon, took a 10m mindful walk and recharged.', sentiment: 'Mindful Recovery', createdAt: new Date(Date.now() - 172800000).toISOString() },
    { id: 203, userId: 1, mood: 5, energy: 5, reflection: 'Had an inspiring breakthrough on generative AI workflow architecture.', sentiment: 'High Inspiration', createdAt: new Date(Date.now() - 259200000).toISOString() }
  ],
  events: [
    { id: 1, title: 'Design Systems Lab & Token Workshop', date: 'Aug 28 · 4:00 PM', type: 'Workshop', organizer: 'TeenVerse Collective', rsvp: true, attendees: 48, description: 'Hands-on live token architecture walkthrough with Aarav Kapoor.' },
    { id: 2, title: 'Campus Open Source Hack Night', date: 'Sep 02 · 6:00 PM', type: 'Community', organizer: 'Dev Club', rsvp: false, attendees: 112, description: 'Collaborative build night for open-source student tooling.' },
    { id: 3, title: 'Mindful Tech: Overcoming Doomscrolling', date: 'Sep 07 · 5:30 PM', type: 'Well-being', organizer: 'Wellness Guild', rsvp: false, attendees: 64, description: 'Practical dopamine reset and cognitive ergonomics strategies.' },
    { id: 4, title: '1-on-1 Mentor Office Hours with Aarav', date: 'Thu · 4:00 PM', type: 'Mentorship', organizer: 'Career Hub', rsvp: true, attendees: 1, description: 'One-on-one portfolio review and graduation roadmap.' }
  ],
  opportunities: [
    { id: 1, title: 'Product Design Fellowship 2026', org: 'Figma & Open Design', tag: 'Applications Open', deadline: 'Sep 15', stipend: '$2,500 grant', match: '98% Match', type: 'Fellowship', remote: true },
    { id: 2, title: 'Student AI Innovation Sprint', org: 'Google DeepMind Campus', tag: 'Hackathon', deadline: 'Sep 22', stipend: '$10k Prize Pool', match: '94% Match', type: 'Hackathon', remote: true },
    { id: 3, title: 'Digital Health & Well-being Research Intern', org: 'BioSense Labs', tag: 'Remote Internship', deadline: 'Oct 01', stipend: '$32/hr', match: '88% Match', type: 'Internship', remote: true },
    { id: 4, title: 'Front-End Architecture Scholar Program', org: 'Vercel Student Grant', tag: 'Grants Open', deadline: 'Oct 15', stipend: '$5,000 grant', match: '91% Match', type: 'Grant', remote: true }
  ],
  modules: [
    { id: 1, title: 'Human-Centred Systems Design', category: 'Design', lessons: 6, completed: 4, xp: 300, summary: 'Principles of intuitive UX, cognitive ergonomics, and design tokens.' },
    { id: 2, title: 'Managing Digital Overload & Dopamine', category: 'Wellness', lessons: 5, completed: 3, xp: 250, summary: 'Neurological resets, notification audits, and deep focus rituals.' },
    { id: 3, title: 'Generative AI & Practical Prompt Craft', category: 'Technology', lessons: 8, completed: 4, xp: 400, summary: 'Building intelligent workflows, LLM prompting strategies, and ethics.' },
    { id: 4, title: 'Student Financial Foundations', category: 'Life Skills', lessons: 4, completed: 1, xp: 200, summary: 'Budgeting, seed grants, scholarships, and freelance contracts.' }
  ],
  projects: [
    {
      id: 1,
      userId: 1,
      title: 'Campus Transit & Accessibility Redesign',
      category: 'UX Case Study',
      description: 'A complete UX overhaul of student campus navigation, cutting map search time by 42%.',
      tags: ['Figma', 'User Research', 'Design System'],
      progress: 85,
      liveUrl: 'https://github.com/teenverse/transit-ux',
      date: 'Aug 2026',
      status: 'In Review'
    },
    {
      id: 2,
      userId: 1,
      title: 'Digital Well-being Patterns in Undergrads',
      category: 'Research Paper',
      description: 'Biometric study and survey on notification fatigue, dopamine resets, and focus recovery velocity.',
      tags: ['Data Science', 'Psychology', 'Biometrics'],
      progress: 100,
      liveUrl: 'https://teenverse.demo/research/digital-wellness-2026',
      date: 'Jul 2026',
      status: 'Published'
    }
  ],
  clubs: [
    { id: 1, name: 'TeenVerse Design Collective', category: 'Design', members: 142, description: 'Weekly critiques, token architecture, and Figma build sprints.', joined: true },
    { id: 2, name: 'AI & Neural Systems Guild', category: 'Technology', members: 119, description: 'Deep learning paper discussions and prompt engineering sprints.', joined: false },
    { id: 3, name: 'Deep Work & Focus Circle', category: 'Wellness', members: 88, description: 'Silent study sprints & wellness accountability.', joined: true },
    { id: 4, name: 'Student Founders & Grant Builders', category: 'Career', members: 95, description: 'Pitch decks, seed grants, and building compounding projects.', joined: false }
  ],
  discussions: [
    { id: 1, author: 'Ishaan Mehta', authorRole: 'Student', title: 'Tips for structuring the problem statement in UX case studies?', content: 'What level of detail do hiring managers look for in early user research synthesis vs final UI tokens?', time: '2h ago', upvotes: 14, replies: 3, tag: 'Portfolio' },
    { id: 2, author: 'Aanya Verma', authorRole: 'Student', title: 'Top datasets for mental health & focus research', content: 'Sharing the open biometric focus dataset curated by BioSense Labs for upcoming student hackathons.', time: '5h ago', upvotes: 22, replies: 5, tag: 'Research' },
    { id: 3, author: 'Aarav Kapoor', authorRole: 'Mentor', title: 'Mentor Insight: Why consistency beats intensity every single time', content: 'Small compounding 25-minute focus sprints done daily will always outperform 10-hour weekend burnout marathons.', time: '1d ago', upvotes: 46, replies: 12, tag: 'Mindset' }
  ],
  badges: [
    { id: 'streak-6', name: '6-Day Focus Streak', desc: 'Maintained 6 consecutive days of deep mono-tasking', icon: 'fire', unlocked: true, date: 'Unlocked Yesterday', xp: 50 },
    { id: 'mindful-5', name: 'Mindful Master', desc: 'Logged 5+ encrypted wellness reflections', icon: 'heart', unlocked: true, date: 'Unlocked 2d ago', xp: 75 },
    { id: 'systems-sprint', name: 'System Crafter', desc: 'Completed the Design Systems & Token sprint', icon: 'compass', unlocked: true, date: 'Unlocked Aug 20', xp: 100 },
    { id: 'case-study-1', name: 'Case Study 1.0', desc: 'Published first public portfolio case study', icon: 'award', unlocked: true, date: 'Unlocked Aug 22', xp: 150 },
    { id: 'pomodoro-pro', name: 'Pomodoro Titan', desc: 'Completed 20+ focused 25-minute sprints', icon: 'clock', unlocked: true, date: 'Unlocked Aug 24', xp: 100 },
    { id: 'mentor-sync', name: 'Proactive Mentee', desc: 'Completed 2+ 1-on-1 career review sessions', icon: 'users', unlocked: true, date: 'Unlocked Aug 25', xp: 80 },
    { id: 'ai-prompt-master', name: 'Prompt Engineer', desc: 'Mastered generative AI workflows and safety', icon: 'sparkles', unlocked: false, progress: '75%', xp: 120 },
    { id: 'zen-shield', name: 'Digital Detox Hero', desc: 'Achieved 90+ Digital Wellness Index score', icon: 'shield', unlocked: false, progress: '85%', xp: 150 }
  ],
  flashcards: [
    { id: 1, topic: 'Design Systems', front: 'What is a Design Token?', back: 'A semantic variable (color, spacing, typography) storing design decisions for unified cross-platform consistency.', category: 'Design', mastery: 'Mastered' },
    { id: 2, topic: 'Cognitive Science', front: 'What is the Pomodoro Focus Interval?', back: '25 minutes of mono-tasking deep work followed by a 5-minute cognitive reset.', category: 'Wellness', mastery: 'Learning' },
    { id: 3, topic: 'Algorithms', front: 'What is the time complexity of Binary Search?', back: 'O(log n) — because the search space is cut in half on every step.', category: 'Technology', mastery: 'Learning' },
    { id: 4, topic: 'Applied AI', front: 'What is Prompt Grounding in LLMs?', back: 'Supplying verified domain context to anchor model reasoning and prevent hallucinations.', category: 'AI', mastery: 'Mastered' },
    { id: 5, topic: 'Mental Ergonomics', front: 'What is the 20-20-20 visual rest protocol?', back: 'Every 20 minutes of screen work, look at an object 20 feet away for 20 seconds to relax ciliary eye muscles.', category: 'Wellness', mastery: 'Review' }
  ],
  investorInterests: [],
  investorData: {
    round: {
      name: 'Seed Round',
      target: 750000,
      committed: 420000,
      remaining: 330000,
      valuationCap: 6500000,
      instrument: 'Post-Money SAFE (20% Discount or $6.5M Cap)',
      closingDate: 'Q4 2026',
      leadInvestor: 'Horizon EdTech Ventures',
      minCheck: 25000
    },
    syndicate: [
      { name: 'Horizon EdTech Fund', lead: true, amount: 250000, status: 'Committed (Lead)', icon: '🏛️' },
      { name: 'NextGen Student Capital', lead: false, amount: 100000, status: 'Committed', icon: '⚡' },
      { name: 'Dr. Evelyn Reed (Angel)', lead: false, amount: 40000, status: 'Committed', icon: '🎓' },
      { name: 'Campus Builders Syndicate', lead: false, amount: 30000, status: 'Committed', icon: '🌐' },
      { name: 'Available Allocation', lead: false, amount: 330000, status: 'Open for Syndicate', icon: '💼' }
    ],
    metrics: {
      pilotArr: '$412,000',
      pilotCampuses: 14,
      activeStudents: '18,400+',
      retentionRate: '94.2%',
      avgContractValue: '$29,400',
      grossMargin: '86.4%',
      cacPayback: '4.8 Months',
      ltvCac: '5.6x',
      burnoutReduction: '78%'
    },
    unitEconomics: [
      { metric: 'B2B Institutional SaaS License', value: '$18 / student / year', detail: 'Annual recurring contract paid via Student Affairs & Health Services' },
      { metric: 'B2C Student Pro Freemium', value: '$8 / month', detail: 'Direct student subscription for advanced AI career studio & priority mentor matching' },
      { metric: 'Blended Customer Acquisition Cost (CAC)', value: '$48', detail: 'Organic campus virality and faculty advocacy drive near-zero marketing spend' },
      { metric: 'Blended Lifetime Value (LTV)', value: '$268', detail: 'High retention across 4-year degree progression' },
      { metric: 'LTV / CAC Ratio', value: '5.6x', detail: 'Top-decile SaaS unit economic efficiency' },
      { metric: 'Gross Margins', value: '86.4%', detail: 'Zero physical infrastructure, highly scalable cloud software' },
      { metric: 'Net Revenue Retention (NRR)', value: '128%', detail: 'Existing campuses expand student cohort seat allocations year-over-year' }
    ],
    useOfFunds: [
      { category: 'Platform Engineering & Nova AI Scaffolding', percentage: 45, amount: '$337,500', detail: 'Fine-tuning safe empathetic AI models, cross-platform mobile apps, and real-time Web Audio synths' },
      { category: 'Campus B2B Go-To-Market & University Pilots', percentage: 30, amount: '$225,000', detail: 'Direct enterprise sales targeting 50 higher-ed and college prep institutions across US & Europe' },
      { category: 'Clinical Well-being & Adolescent Neuroergonomics', percentage: 15, amount: '$112,500', detail: 'Collaborative IRB-backed research trials on student stress mitigation' },
      { category: 'Security, Privacy Compliance & Operations', percentage: 10, amount: '$75,000', detail: 'SOC2 Type II, FERPA, COPPA, and GDPR enterprise certifications' }
    ],
    projections: [
      { year: 'Year 1 (Current Pilot)', arr: '$412,000', campuses: 14, students: '18,400', grossMargin: '86%' },
      { year: 'Year 2 (Expansion)', arr: '$2,850,000', campuses: 65, students: '110,000', grossMargin: '88%' },
      { year: 'Year 3 (Scale)', arr: '$7,400,000', campuses: 190, students: '380,000', grossMargin: '90%' },
      { year: 'Year 4 (Market Leader)', arr: '$14,200,000', campuses: 420, students: '920,000', grossMargin: '92%' }
    ],
    deckSlides: [
      {
        num: 1,
        tag: 'EXECUTIVE SUMMARY',
        title: 'The Teen & Student Cognitive Crisis',
        subtitle: 'Gen-Z students face unprecedented levels of fragmentation, screen fatigue, and academic burnout.',
        stats: [
          { label: 'Severe Stress', val: '73%', note: 'of undergraduates report chronic cognitive burnout' },
          { label: 'Year-1 Attrition', val: '31%', note: 'cite unmanaged stress and lack of peer guidance' },
          { label: 'App Retention', val: '< 5%', note: '30-day retention of standalone meditation apps' }
        ],
        takeaway: 'Institutions waste millions on reactive counseling waiting lists instead of proactive, compounding operating systems.'
      },
      {
        num: 2,
        tag: 'THE SOLUTION',
        title: 'TeenVerse: Compounding Success & Well-being Ecosystem',
        subtitle: 'A single, high-performance platform unifying daily habits, deep focus, encrypted reflections, and verified mentorship.',
        pillars: [
          { name: 'Compounding Goal Physics', desc: 'Real-time habit multipliers and micro-action XP rewards.' },
          { name: 'Deep Focus Space', desc: 'Binaural soundscapes, Pomodoro mono-tasking, distraction parking lot.' },
          { name: 'Zero-Knowledge Reflections', desc: 'Encrypted mood logging protecting student psychological safety.' },
          { name: 'Ecosystem Alignment', desc: 'Bridges students, verified mentors, caring parents, and university leads.' }
        ],
        takeaway: 'Students build resilience; mentors get actionable signal; universities boost retention.'
      },
      {
        num: 3,
        tag: 'MARKET OPPORTUNITY',
        title: '$48.2 Billion Global Market Size',
        subtitle: 'At the convergence of Higher-Ed Student Retention, Secondary EdTech, and Digital Behavioral Health.',
        tiers: [
          { name: 'TAM', val: '$48.2B', desc: 'Global Higher Ed & Secondary Student Success, LMS, and Student Mental Health' },
          { name: 'SAM', val: '$12.4B', desc: 'US & European University Student Affairs Software & EdTech Well-being Platforms' },
          { name: 'SOM', val: '$1.8B', desc: 'Beachhead: Top 250 Tier-1 Universities + 800 Premier College Prep Academies' }
        ],
        takeaway: 'High-ticket institutional enterprise contracts reinforced by bottom-up student organic virality.'
      },
      {
        num: 4,
        tag: 'PRODUCT MOAT',
        title: 'Proprietary Behavioral & Privacy Architecture',
        subtitle: 'Why TeenVerse cannot be replicated by generic LMS or standalone consumer apps.',
        points: [
          { title: 'Zero-Knowledge Privacy Vault', desc: 'Student private reflections are client-side encrypted; parents and institutions see macro aggregate wellness, never private entries.' },
          { title: 'Nova AI Adaptive Scaffolding', desc: 'Non-hallucinogenic empathetic co-pilot providing timely metacognitive nudges during peak assignment stress.' },
          { title: 'Closed-Loop Multi-Stakeholder Flywheel', desc: 'Students invite peers, parents fund pro memberships, and institutions license the full enterprise dashboard to satisfy accreditation requirements.' }
        ],
        takeaway: 'Creates unassailable network effects and enterprise switching costs.'
      },
      {
        num: 5,
        tag: 'TRACTION & VALIDATION',
        title: 'Proven Enterprise Product-Market Fit',
        subtitle: 'Pilot data demonstrating extraordinary engagement and clinical efficacy across 14 institutions.',
        metrics: [
          { val: '18,400+', label: 'Active Learners' },
          { val: '94.2%', label: 'Monthly Retention Rate' },
          { val: '$412K', label: 'Contracted Pilot ARR' },
          { val: '-78%', label: 'Reported Academic Anxiety' }
        ],
        takeaway: 'Net Revenue Retention (NRR) currently tracking at 128% with 0% logo churn.'
      },
      {
        num: 6,
        tag: 'BUSINESS MODEL',
        title: 'High-Margin Hybrid B2B / B2C Model',
        subtitle: 'Institutional annual software contracts supercharged by student self-serve upgrades.',
        economics: [
          { title: 'B2B Enterprise SaaS', val: '$18 / student / year', desc: 'Annual recurring contract paid from university student success & wellness budget' },
          { title: 'B2C TeenVerse Pro', val: '$8 / month', desc: 'Direct student subscription for advanced AI career studio and priority 1-on-1 mentorship' },
          { title: 'LTV / CAC Ratio', val: '5.6x', desc: 'Blended LTV $268 against low $48 blended CAC driven by campus word-of-mouth' },
          { title: 'Gross Margins', val: '86.4%', desc: 'Pure software architecture with negligible server overhead' }
        ],
        takeaway: 'Capital-efficient growth with a 4.8 month CAC payback period.'
      },
      {
        num: 7,
        tag: 'GO-TO-MARKET',
        title: 'Campus Land-and-Expand Flywheel',
        subtitle: 'A repeatable 3-phase acquisition engine that bypasses bureaucratic sales inertia.',
        phases: [
          { phase: 'Phase 1: Student Clubs & Campus Guilds', desc: 'Free student guild workspaces drive organic grassroots adoption among 1,000+ students per school.' },
          { phase: 'Phase 2: Academic Department Pilots', desc: 'Department chairs and faculty adopt TeenVerse for capstone cohorts and mentoring office hours.' },
          { phase: 'Phase 3: Campus-Wide Enterprise License', desc: 'Deans of Student Life license the full campus analytics suite for retention and mental health compliance.' }
        ],
        takeaway: 'Grassroots adoption converts institutional procurement from cold sales into inbound demand.'
      },
      {
        num: 8,
        tag: 'COMPETITIVE ADVANTAGE',
        title: 'Unrivaled Convergence of Focus, Health & Career',
        subtitle: 'How TeenVerse outclasses legacy tools and point solutions across every critical dimension.',
        matrix: [
          { dimension: 'Proactive Well-being Nudges', teenverse: 'Native AI Engine', lms: 'None (Punitive Deadlines)', consumer: 'Isolated Audio Only' },
          { dimension: 'Compounding Academic Physics', teenverse: 'Deep Focus & Habit Matrix', lms: 'Static Gradebook', consumer: 'None' },
          { dimension: 'Multi-Role Alignment', teenverse: 'Student + Mentor + Parent + School', lms: 'Faculty / Admin Only', consumer: 'Single User' },
          { dimension: 'Privacy-First Architecture', teenverse: 'Zero-Knowledge Encryption', lms: 'Full Proctoring Surveillance', consumer: 'Ad Monetized' }
        ],
        takeaway: 'TeenVerse is the only ecosystem that unifies mental health, daily focus, and academic career outcomes.'
      },
      {
        num: 9,
        tag: 'FINANCIAL HORIZON',
        title: 'Path to $14.2M ARR in 48 Months',
        subtitle: 'Conservative expansion model based on contracted university pipeline and student virality.',
        projections: [
          { year: 'Year 1 (Current)', arr: '$412K', campuses: 14, students: '18.4K', margin: '86%' },
          { year: 'Year 2 (Projected)', arr: '$2.85M', campuses: 65, students: '110K', margin: '88%' },
          { year: 'Year 3 (Projected)', arr: '$7.4M', campuses: 190, students: '380K', margin: '90%' },
          { year: 'Year 4 (Projected)', arr: '$14.2M', campuses: 420, students: '920K', margin: '92%' }
        ],
        takeaway: 'Achieves cash-flow breakeven by Month 22 with remaining runway.'
      },
      {
        num: 10,
        tag: 'THE ASK & SYNDICATE',
        title: 'Seed Round: $750,000 at $6.5M Post-Money Cap',
        subtitle: 'Accelerating campus deployments and scaling the AI cognitive guidance architecture.',
        allocation: {
          raised: '$420,000 Committed (56%)',
          open: '$330,000 Allocation Available',
          milestone: 'Funds 18 months of runway to reach 50+ enterprise campus contracts and $2.85M ARR.'
        },
        takeaway: 'Join Horizon EdTech Ventures and tier-1 angels in defining the future of student success.'
      }
    ]
  }
};

// Load or initialize store
let db = defaultStore;
try {
  if (fs.existsSync(STORE_FILE)) {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    db = JSON.parse(raw);
  } else {
    fs.writeFileSync(STORE_FILE, JSON.stringify(defaultStore, null, 2));
  }
} catch (e) {
  console.warn('Could not read store file, using default:', e.message);
  db = defaultStore;
}

// Ensure all collections exist on db
Object.keys(defaultStore).forEach(key => {
  if (!db[key]) {
    db[key] = defaultStore[key];
  }
});

// Ensure all default users exist in db.users
defaultStore.users.forEach(u => {
  if (!db.users.some(existing => existing.email.toLowerCase() === u.email.toLowerCase())) {
    db.users.push(u);
  }
});

function saveDb() {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('Error persisting database:', e.message);
  }
}

// MIME types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  res.end(JSON.stringify(data));
}

// Empathy AI Engine (Nova Companion)
function generateCompanionReply(message, mood, energy) {
  const msg = (message || '').toLowerCase();

  if (msg.includes('overwhelm') || msg.includes('stress') || msg.includes('anxious') || msg.includes('tired') || msg.includes('burnout')) {
    return {
      reply: "It is completely normal to feel this way when academic tasks accumulate. When our cognitive load spikes, the best remedy is radical simplicity: take a deep exhale, drop your shoulders, and pick ONE micro-action for the next 15 minutes. Would you like me to guide you through a 4-7-8 Breathing Orb reset or help prioritize your immediate milestone?",
      suggestedActions: ['Launch Breathing Orb', 'Break down goal into 3 steps', 'Park non-urgent thoughts'],
      tone: 'supportive'
    };
  }

  if (msg.includes('goal') || msg.includes('plan') || msg.includes('week') || msg.includes('schedule') || msg.includes('priority')) {
    return {
      reply: "Clear intention turns scattered effort into compounding momentum. Right now, your highest-leverage goals are your UI/UX Case Study and protecting your 6-day study streak. What is the single highest-impact milestone you want to check off before Friday?",
      suggestedActions: ['View active goals', 'Create new milestone', 'Schedule focus block'],
      tone: 'strategic'
    };
  }

  if (msg.includes('career') || msg.includes('interview') || msg.includes('portfolio') || msg.includes('resume') || msg.includes('job') || msg.includes('figma')) {
    return {
      reply: "Great focus! The strongest student portfolios do not just show final mockups—they tell a crisp, compelling story: the problem, user constraints, trade-offs, and measurable impact. Your mentor Aarav is available for 1-on-1 review on Thursday. Shall we draft talking points for your session?",
      suggestedActions: ['Open Career Studio', 'Book Mentor Review', 'Review Case Study Outline'],
      tone: 'career-coach'
    };
  }

  if (msg.includes('focus') || msg.includes('timer') || msg.includes('pomodoro') || msg.includes('study') || msg.includes('distract')) {
    return {
      reply: "Deep focus is a superpower. I recommend our 25-minute Pomodoro block with the 432Hz Binaural Tone or Gentle Rain soundscape. Put any stray thoughts into the Distraction Parking Lot so your working memory stays 100% clear.",
      suggestedActions: ['Start 25m Focus Block', 'Play Rain Soundscape', 'Open Scratchpad'],
      tone: 'focus-coach'
    };
  }

  return {
    reply: "I’m here to support your mental clarity, studies, and career momentum. Tell me what's top of mind today—whether you want to break down an assignment, do a mindful reset, or review your portfolio roadmap.",
    suggestedActions: ['Plan today’s tasks', 'Log daily check-in', 'Explore skill courses'],
    tone: 'welcoming'
  };
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // CORS Preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  // --- AUTH ROUTES ---
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readBody(req);
    const user = db.users.find(u => 
      u.email.toLowerCase() === (body.email || '').toLowerCase() &&
      u.password === body.password
    );

    if (user) {
      const safeUser = { ...user };
      delete safeUser.password;
      return sendJson(res, 200, {
        token: `demo-token-${user.id}-${Date.now()}`,
        user: safeUser
      });
    } else {
      return sendJson(res, 401, { message: 'Invalid email or password. Please check your credentials.' });
    }
  }

  // --- DASHBOARD AGGREGATE ---
  if (pathname.startsWith('/api/dashboard/') && method === 'GET') {
    const userId = parseInt(pathname.split('/')[3], 10) || 1;
    const user = db.users.find(u => u.id === userId) || db.users[0];
    const safeUser = { ...user };
    delete safeUser.password;

    const userGoals = db.goals.filter(g => g.userId === user.id);
    const userCheckins = db.checkins.filter(c => c.userId === user.id).slice(-5);
    const userHabits = db.habits.filter(h => h.userId === user.id);
    const userProjects = db.projects.filter(p => p.userId === user.id);

    // Notifications
    const notifications = [
      { id: 1, text: 'Mentor session with Aarav confirmed for Thursday 4:00 PM.', time: '2h ago', unread: true },
      { id: 2, text: 'Design Systems Lab & Token Workshop RSVP is open (48 attending).', time: '5h ago', unread: true },
      { id: 3, text: 'Achievement Unlocked: "6-Day Focus Streak" (+50 XP)!', time: 'Yesterday', unread: false }
    ];

    if (user.role === 'INVESTOR') {
      notifications.unshift(
        { id: 'inv-1', text: 'Lead Investor Horizon EdTech Fund committed $250,000 SAFE allocation.', time: '1h ago', unread: true },
        { id: 'inv-2', text: '14 Campus Pilots report 94.2% student retention and $412K ARR velocity.', time: '3h ago', unread: true },
        { id: 'inv-3', text: 'Dr. Evelyn Reed (Angel) wired $40,000 co-investment check.', time: 'Yesterday', unread: false }
      );
    }

    if (db.parentKudos && db.parentKudos.length > 0) {
      db.parentKudos.forEach(k => {
        notifications.unshift({
          id: 'kudos-' + k.id,
          text: `💌 Encouragement from ${k.sender}: "${k.message}"`,
          time: 'Recent',
          unread: true
        });
      });
    }

    return sendJson(res, 200, {
      user: safeUser,
      goals: userGoals,
      checkins: userCheckins,
      habits: userHabits,
      projects: userProjects,
      events: db.events,
      opportunities: db.opportunities,
      modules: db.modules,
      students: db.students,
      sessions: db.sessions,
      clubs: db.clubs,
      discussions: db.discussions,
      badges: db.badges,
      flashcards: db.flashcards || [],
      investorData: db.investorData,
      notifications
    });
  }

  // --- FLASHCARDS STUDY API ---
  if (pathname === '/api/flashcards' && method === 'GET') {
    return sendJson(res, 200, db.flashcards || []);
  }

  if (pathname === '/api/flashcards' && method === 'POST') {
    const body = await readBody(req);
    const newCard = {
      id: Date.now(),
      topic: body.topic || 'Study Concept',
      front: body.front || 'Question / Concept',
      back: body.back || 'Key Explanation / Answer',
      category: body.category || 'Learning',
      mastery: 'Learning'
    };
    if (!db.flashcards) db.flashcards = [];
    db.flashcards.push(newCard);
    saveDb();
    return sendJson(res, 201, newCard);
  }

  if (pathname.startsWith('/api/flashcards/') && pathname.endsWith('/review') && method === 'POST') {
    const cardId = parseInt(pathname.split('/')[3], 10);
    const body = await readBody(req);
    const card = (db.flashcards || []).find(c => c.id === cardId);
    if (!card) return sendJson(res, 404, { message: 'Flashcard not found' });

    const rating = body.rating || 'good';
    const xpGains = { again: 10, good: 25, easy: 50 };
    const xpToAdd = xpGains[rating] || 20;

    if (rating === 'easy') card.mastery = 'Mastered';
    else if (rating === 'good') card.mastery = 'Learning';
    else card.mastery = 'Review';

    const user = db.users.find(u => u.id === 1);
    if (user) user.xp = (user.xp || 0) + xpToAdd;

    saveDb();
    return sendJson(res, 200, { card, xpGained: xpToAdd, totalXp: user ? user.xp : 0 });
  }

  // --- GOALS API ---
  if (pathname.startsWith('/api/goals/') && method === 'GET') {
    const userId = parseInt(pathname.split('/')[3], 10) || 1;
    const userGoals = db.goals.filter(g => g.userId === userId);
    return sendJson(res, 200, userGoals);
  }

  if (pathname.startsWith('/api/goals/') && method === 'POST') {
    const userId = parseInt(pathname.split('/')[3], 10) || 1;
    const body = await readBody(req);
    const newGoal = {
      id: Date.now(),
      userId: userId,
      title: body.title || 'Untitled Goal',
      category: body.category || 'Career',
      progress: body.progress || 0,
      targetDate: body.targetDate || '2026-09-30',
      completed: (body.progress >= 100)
    };
    db.goals.push(newGoal);

    const user = db.users.find(u => u.id === userId);
    if (user) user.xp = (user.xp || 0) + 20;

    saveDb();
    return sendJson(res, 201, newGoal);
  }

  if (pathname.startsWith('/api/goals/') && (method === 'PATCH' || method === 'PUT')) {
    const goalId = parseInt(pathname.split('/')[3], 10);
    const body = await readBody(req);
    const goal = db.goals.find(g => g.id === goalId);
    if (!goal) return sendJson(res, 404, { message: 'Goal not found' });

    if (body.progress !== undefined) goal.progress = Math.min(100, Math.max(0, body.progress));
    if (body.title !== undefined) goal.title = body.title;
    if (body.category !== undefined) goal.category = body.category;
    if (body.completed !== undefined) goal.completed = body.completed;
    if (goal.progress === 100) goal.completed = true;

    if (goal.completed) {
      const user = db.users.find(u => u.id === goal.userId);
      if (user) user.xp = (user.xp || 0) + 50;
    }

    saveDb();
    return sendJson(res, 200, goal);
  }

  if (pathname.startsWith('/api/goals/') && method === 'DELETE') {
    const goalId = parseInt(pathname.split('/')[3], 10);
    const idx = db.goals.findIndex(g => g.id === goalId);
    if (idx !== -1) {
      db.goals.splice(idx, 1);
      saveDb();
    }
    return sendJson(res, 200, { success: true });
  }

  // --- HABITS API ---
  if (pathname === '/api/habits' && method === 'GET') {
    return sendJson(res, 200, db.habits || []);
  }

  if (pathname === '/api/habits' && method === 'POST') {
    const body = await readBody(req);
    const newHabit = {
      id: Date.now(),
      userId: body.userId || 1,
      name: body.name || 'New Daily Habit',
      completed: false,
      streak: 0
    };
    db.habits.push(newHabit);
    saveDb();
    return sendJson(res, 201, newHabit);
  }

  if (pathname.startsWith('/api/habits/') && method === 'PATCH') {
    const hId = parseInt(pathname.split('/')[3], 10);
    const body = await readBody(req);
    const habit = db.habits.find(h => h.id === hId);
    if (habit) {
      if (body.completed !== undefined) {
        habit.completed = body.completed;
        if (habit.completed) {
          habit.streak = (habit.streak || 0) + 1;
          const user = db.users.find(u => u.id === habit.userId);
          if (user) user.xp = (user.xp || 0) + 15;
        } else {
          habit.streak = Math.max(0, (habit.streak || 1) - 1);
        }
      }
      if (body.name) habit.name = body.name;
      saveDb();
      return sendJson(res, 200, habit);
    }
    return sendJson(res, 404, { message: 'Habit not found' });
  }

  if (pathname.startsWith('/api/habits/') && method === 'DELETE') {
    const hId = parseInt(pathname.split('/')[3], 10);
    const idx = db.habits.findIndex(h => h.id === hId);
    if (idx !== -1) {
      db.habits.splice(idx, 1);
      saveDb();
    }
    return sendJson(res, 200, { success: true });
  }

  // --- CHECK-INS API ---
  if (pathname.startsWith('/api/checkins/') && method === 'GET') {
    const userId = parseInt(pathname.split('/')[3], 10) || 1;
    const history = db.checkins
      .filter(c => c.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sendJson(res, 200, history);
  }

  if (pathname.startsWith('/api/checkins/') && method === 'POST') {
    const userId = parseInt(pathname.split('/')[3], 10) || 1;
    const body = await readBody(req);
    const sentimentLabels = {
      5: 'Energized & Flowing',
      4: 'Good & Focused',
      3: 'Calm & Neutral',
      2: 'Slight Fatigue',
      1: 'Drained / Overloaded'
    };

    const checkin = {
      id: Date.now(),
      userId: userId,
      mood: body.mood || 4,
      energy: body.energy || 4,
      reflection: body.reflection || '',
      sentiment: sentimentLabels[body.mood || 4] || 'Reflective',
      createdAt: new Date().toISOString()
    };
    db.checkins.push(checkin);

    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.streak = (user.streak || 0) + 1;
      user.xp = (user.xp || 0) + 35;
    }

    saveDb();
    return sendJson(res, 201, checkin);
  }

  // --- PROJECTS / PORTFOLIO API ---
  if (pathname === '/api/projects' && method === 'GET') {
    return sendJson(res, 200, db.projects || []);
  }

  if (pathname === '/api/projects' && method === 'POST') {
    const body = await readBody(req);
    const newProj = {
      id: Date.now(),
      userId: body.userId || 1,
      title: body.title || 'Untitled Project',
      category: body.category || 'UX Case Study',
      description: body.description || '',
      tags: body.tags || ['Design System'],
      progress: body.progress || 50,
      liveUrl: body.liveUrl || 'https://github.com/teenverse',
      date: 'Aug 2026',
      status: body.progress === 100 ? 'Published' : 'In Progress'
    };
    db.projects.unshift(newProj);
    const user = db.users.find(u => u.id === 1);
    if (user) user.xp = (user.xp || 0) + 50;
    saveDb();
    return sendJson(res, 201, newProj);
  }

  if (pathname.startsWith('/api/projects/') && method === 'DELETE') {
    const pId = parseInt(pathname.split('/')[3], 10);
    const idx = db.projects.findIndex(p => p.id === pId);
    if (idx !== -1) {
      db.projects.splice(idx, 1);
      saveDb();
    }
    return sendJson(res, 200, { success: true });
  }

  // --- MENTOR SESSIONS API ---
  if (pathname === '/api/sessions' && method === 'GET') {
    return sendJson(res, 200, db.sessions || []);
  }

  if (pathname === '/api/sessions' && method === 'POST') {
    const body = await readBody(req);
    const sessionId = Date.now();
    const newSession = {
      id: sessionId,
      mentorId: body.mentorId || 2,
      studentId: body.studentId || 1,
      studentName: body.studentName || 'Ishaan Mehta',
      title: body.title || '1-on-1 Mentoring Session',
      date: body.date || '2026-08-30',
      time: body.time || '4:00 PM',
      duration: body.duration || '30 mins',
      status: 'Confirmed',
      meetUrl: `https://meet.jit.si/teenverse-session-${sessionId}`,
      agenda: body.agenda || 'General progress review and goal alignment.'
    };
    db.sessions.unshift(newSession);
    saveDb();
    return sendJson(res, 201, newSession);
  }

  if (pathname.startsWith('/api/sessions/') && (method === 'PATCH' || method === 'PUT')) {
    const sId = parseInt(pathname.split('/')[3], 10);
    const body = await readBody(req);
    const sess = db.sessions.find(s => s.id === sId);
    if (sess) {
      if (body.status) sess.status = body.status;
      if (body.agenda) sess.agenda = body.agenda;
      if (body.date) sess.date = body.date;
      if (body.time) sess.time = body.time;
      saveDb();
      return sendJson(res, 200, sess);
    }
    return sendJson(res, 404, { message: 'Session not found' });
  }

  if (pathname.startsWith('/api/sessions/') && method === 'DELETE') {
    const sId = parseInt(pathname.split('/')[3], 10);
    const idx = db.sessions.findIndex(s => s.id === sId);
    if (idx !== -1) {
      db.sessions.splice(idx, 1);
      saveDb();
    }
    return sendJson(res, 200, { success: true });
  }

  // --- MENTOR NOTES API ---
  if (pathname === '/api/mentor/notes' && method === 'GET') {
    return sendJson(res, 200, db.mentorNotes || []);
  }

  if (pathname === '/api/mentor/notes' && method === 'POST') {
    const body = await readBody(req);
    const note = {
      id: Date.now(),
      mentorId: body.mentorId || 2,
      studentId: body.studentId || 1,
      studentName: body.studentName || 'Ishaan Mehta',
      category: body.category || 'General Guidance',
      note: body.note || '',
      date: new Date().toISOString().split('T')[0]
    };
    db.mentorNotes.unshift(note);
    saveDb();
    return sendJson(res, 201, note);
  }

  if (pathname.startsWith('/api/mentor/notes/') && method === 'DELETE') {
    const noteId = parseInt(pathname.split('/')[4], 10);
    const idx = db.mentorNotes.findIndex(n => n.id === noteId);
    if (idx !== -1) {
      db.mentorNotes.splice(idx, 1);
      saveDb();
    }
    return sendJson(res, 200, { success: true });
  }

  // --- PARENT KUDOS & MESSAGING API ---
  if (pathname === '/api/parent/kudos' && method === 'GET') {
    return sendJson(res, 200, db.parentKudos || []);
  }

  if (pathname === '/api/parent/kudos' && method === 'POST') {
    const body = await readBody(req);
    const kudos = {
      id: Date.now(),
      studentId: body.studentId || 1,
      sender: body.sender || 'Sunita Mehta (Mom)',
      message: body.message || 'Keep up the wonderful momentum!',
      sticker: body.sticker || '💖 Proud of You',
      date: new Date().toISOString().split('T')[0],
      read: false
    };
    if (!db.parentKudos) db.parentKudos = [];
    db.parentKudos.unshift(kudos);
    saveDb();
    return sendJson(res, 201, kudos);
  }

  // --- CLUBS & GUILDS API ---
  if (pathname === '/api/clubs' && method === 'GET') {
    return sendJson(res, 200, db.clubs || []);
  }

  if (pathname.startsWith('/api/clubs/') && pathname.endsWith('/toggle') && method === 'POST') {
    const cId = parseInt(pathname.split('/')[3], 10);
    const club = db.clubs.find(c => c.id === cId);
    if (club) {
      club.joined = !club.joined;
      club.members = (club.members || 50) + (club.joined ? 1 : -1);
      saveDb();
      return sendJson(res, 200, club);
    }
    return sendJson(res, 404, { message: 'Club not found' });
  }

  // --- DISCUSSIONS / PEER LOUNGE API ---
  if (pathname === '/api/discussions' && method === 'GET') {
    return sendJson(res, 200, db.discussions || []);
  }

  if (pathname === '/api/discussions' && method === 'POST') {
    const body = await readBody(req);
    const newPost = {
      id: Date.now(),
      author: body.author || 'Ishaan Mehta',
      authorRole: body.authorRole || 'Student',
      title: body.title || 'Discussion Post',
      content: body.content || '',
      time: 'Just now',
      upvotes: 1,
      replies: 0,
      tag: body.tag || 'Community'
    };
    db.discussions.unshift(newPost);
    saveDb();
    return sendJson(res, 201, newPost);
  }

  if (pathname.startsWith('/api/discussions/') && pathname.endsWith('/upvote') && method === 'POST') {
    const dId = parseInt(pathname.split('/')[3], 10);
    const post = db.discussions.find(d => d.id === dId);
    if (post) {
      post.upvotes = (post.upvotes || 0) + 1;
      saveDb();
      return sendJson(res, 200, post);
    }
    return sendJson(res, 404, { message: 'Discussion not found' });
  }

  // --- EVENTS RSVP API ---
  if (pathname.startsWith('/api/events/') && pathname.endsWith('/rsvp') && method === 'POST') {
    const eId = parseInt(pathname.split('/')[3], 10);
    const event = db.events.find(e => e.id === eId);
    if (event) {
      event.rsvp = !event.rsvp;
      event.attendees = (event.attendees || 20) + (event.rsvp ? 1 : -1);
      saveDb();
      return sendJson(res, 200, event);
    }
    return sendJson(res, 404, { message: 'Event not found' });
  }

  // --- MODULE LESSON COMPLETE API ---
  if (pathname.startsWith('/api/modules/') && pathname.endsWith('/complete') && method === 'POST') {
    const mId = parseInt(pathname.split('/')[3], 10);
    const mod = db.modules.find(m => m.id === mId);
    if (mod) {
      if (mod.completed < mod.lessons) {
        mod.completed += 1;
        const user = db.users.find(u => u.id === 1);
        if (user) user.xp = (user.xp || 0) + 75;
      }
      saveDb();
      return sendJson(res, 200, mod);
    }
    return sendJson(res, 404, { message: 'Module not found' });
  }

  // --- STUDENT DETAILS DEEP DIVE (FOR MENTORS) ---
  if (pathname.startsWith('/api/students/') && pathname.endsWith('/details') && method === 'GET') {
    const sId = parseInt(pathname.split('/')[3], 10);
    const student = db.students.find(s => s.id === sId) || db.students[0];
    const studentGoals = db.goals.filter(g => g.userId === sId);
    const studentNotes = db.mentorNotes.filter(n => n.studentId === sId);
    const studentCheckins = db.checkins.filter(c => c.userId === sId);
    return sendJson(res, 200, {
      student,
      goals: studentGoals,
      notes: studentNotes,
      checkins: studentCheckins
    });
  }

  // --- AI COMPANION ---
  if (pathname === '/api/companion' && method === 'POST') {
    const body = await readBody(req);
    const response = generateCompanionReply(body.message, body.mood, body.energy);
    return sendJson(res, 200, {
      ...response,
      provider: 'TeenVerse Nova AI (Neural Safe Engine)',
      timestamp: new Date().toISOString()
    });
  }

  // --- DIGITAL WELLNESS AUDIT SCORER ---
  if (pathname === '/api/wellness/audit' && method === 'POST') {
    const body = await readBody(req);
    const screenHours = parseFloat(body.screenHours) || 6;
    const breaks = parseInt(body.breaks, 10) || 2;
    const sleepHours = parseFloat(body.sleepHours) || 7;
    const bedtimePhone = body.bedtimePhone === true || body.bedtimePhone === 'yes';

    let score = 85;
    if (screenHours > 8) score -= 15;
    else if (screenHours > 6) score -= 8;

    if (breaks >= 4) score += 10;
    else if (breaks <= 1) score -= 10;

    if (sleepHours >= 7.5) score += 10;
    else if (sleepHours < 6) score -= 15;

    if (bedtimePhone) score -= 12;

    score = Math.min(100, Math.max(30, score));

    const analysis = {
      score,
      level: score >= 80 ? 'Optimal Cognitive Balance' : score >= 60 ? 'Moderate Digital Fatigue' : 'High Dopamine Strain',
      tips: [
        'Practice a 20-20-20 visual rest cycle during deep work',
        'Enable grayscale mode 45 minutes before sleep to reduce melatonin suppression',
        'Use 25-minute Pomodoro sprints with ambient soundscapes to anchor attention'
      ]
    };
    return sendJson(res, 200, analysis);
  }

  // --- INSTITUTION METRICS & REPORT EXPORT ---
  if (pathname === '/api/institution/metrics' && method === 'GET') {
    return sendJson(res, 200, {
      status: 'active',
      totalEnrolled: 840,
      activeLearners: 512,
      weeklyCheckins: 384,
      avgEnergyScore: 4.1,
      focusMinutesTotal: 46280,
      goalsCompletedThisMonth: 614,
      retentionRate: '94.2%',
      wellnessIndex: '88/100',
      trendingInterests: [
        { name: 'AI & Systems Architecture', count: 184, growth: '+28%' },
        { name: 'Product & UX Design Systems', count: 142, growth: '+19%' },
        { name: 'Mental Ergonomics & Digital Wellness', count: 119, growth: '+34%' },
        { name: 'Full-Stack Distributed Systems', count: 96, growth: '+12%' }
      ]
    });
  }

  // --- INVESTOR DECK API ---
  if (pathname === '/api/investor/deck' && method === 'GET') {
    return sendJson(res, 200, {
      round: db.investorData.round,
      metrics: db.investorData.metrics,
      slides: db.investorData.deckSlides
    });
  }

  // --- INVESTOR FINANCIALS & CAP TABLE API ---
  if (pathname === '/api/investor/financials' && method === 'GET') {
    return sendJson(res, 200, {
      round: db.investorData.round,
      syndicate: db.investorData.syndicate,
      metrics: db.investorData.metrics,
      unitEconomics: db.investorData.unitEconomics,
      useOfFunds: db.investorData.useOfFunds,
      projections: db.investorData.projections
    });
  }

  // --- INVESTOR ROI CALCULATOR API ---
  if (pathname === '/api/investor/calc' && method === 'POST') {
    const body = await readBody(req);
    const campuses = parseInt(body.campuses, 10) || 14;
    const avgStudents = parseInt(body.avgStudents, 10) || 2500;
    const b2cRate = parseFloat(body.b2cRate) || 8.4;

    const totalStudents = campuses * avgStudents;
    const b2bAnnualRevenue = totalStudents * 18;
    const b2cMonthlyUsers = Math.round(totalStudents * (b2cRate / 100));
    const b2cAnnualRevenue = b2cMonthlyUsers * 8 * 12;
    const grossArr = b2bAnnualRevenue + b2cAnnualRevenue;
    const grossProfit = Math.round(grossArr * 0.864);
    
    // Retention financial savings: avg tuition loss saved per student prevented from dropout = $12,500
    const studentsRetained = Math.round(totalStudents * 0.032);
    const tuitionProtected = studentsRetained * 12500;

    return sendJson(res, 200, {
      campuses,
      avgStudents,
      b2cRate,
      totalStudents,
      b2bAnnualRevenue,
      b2cAnnualRevenue,
      grossArr,
      grossProfit,
      studentsRetained,
      tuitionProtected,
      roiMultiplier: (tuitionProtected / (b2bAnnualRevenue || 1)).toFixed(1) + 'x'
    });
  }

  // --- INVESTOR DUE DILIGENCE & INTEREST SUBMISSION API ---
  if (pathname === '/api/investor/interest' && method === 'POST') {
    const body = await readBody(req);
    const record = {
      id: 'INV-' + Date.now(),
      name: body.name || 'Anonymous Investor',
      email: body.email || 'investor@firm.com',
      fund: body.fund || 'Angel Syndicate',
      checkSize: body.checkSize || '$50,000',
      note: body.note || 'Requested confidential data room and cap table packet.',
      createdAt: new Date().toISOString()
    };
    if (!db.investorInterests) db.investorInterests = [];
    db.investorInterests.unshift(record);
    saveDb();
    return sendJson(res, 201, {
      success: true,
      message: `Due diligence packet and syndicate allocation request recorded for ${record.name}.`,
      record
    });
  }

  // --- STATIC FILE SERVING ---
  let reqPath = pathname === '/' ? '/index.html' : pathname;
  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(STATIC_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(STATIC_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        return res.end('500 Internal Server Error');
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin'
      });
      res.end(content);
    });
  });
});

server.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🚀 TeenVerse Platform v3.0 live at http://localhost:${PORT}`);
  console.log('====================================================');
  console.log('Role Demo Accounts:');
  console.log('  • Student:     ishaan@teenverse.demo (pwd: 123456)');
  console.log('  • Mentor:      mentor@teenverse.demo (pwd: 123456)');
  console.log('  • Parent:      parent@teenverse.demo (pwd: 123456)');
  console.log('  • Institution: admin@teenverse.demo  (pwd: 123456)');
  console.log('  • Investor:    investor@teenverse.demo (pwd: 123456)');
  console.log('====================================================');
});
