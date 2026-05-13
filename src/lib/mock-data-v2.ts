import { CourseModule, StudyMaterial, TopicNote, Enrollment, Batch, QuizIntroduction } from '@/types';

// --- Course Modules & Topics ---
export const mockModules: CourseModule[] = [
  {
    id: 'mod1', courseId: 'c1', title: 'Getting Started with Web Dev', description: 'HTML & CSS fundamentals', order: 1,
    topics: [
      { id: 'top1', moduleId: 'mod1', title: 'Introduction to HTML5', description: 'Learn semantic HTML', order: 1, status: 'completed', completedDate: '2025-04-10', teacherSummary: 'Covered all HTML5 tags and semantic elements.', homework: 'Create a basic webpage with header, nav, main, footer.' },
      { id: 'top2', moduleId: 'mod1', title: 'HTML Forms & Inputs', description: 'Form elements and validation', order: 2, status: 'completed', completedDate: '2025-04-14', teacherSummary: 'Covered form elements, input types, and basic validation.', homework: 'Build a registration form with validation.' },
      { id: 'top3', moduleId: 'mod1', title: 'CSS Fundamentals', description: 'Selectors, box model, layout', order: 3, status: 'completed', completedDate: '2025-04-18', teacherSummary: 'Box model, selectors, specificity explained.' },
      { id: 'top4', moduleId: 'mod1', title: 'CSS Flexbox & Grid', description: 'Modern layout techniques', order: 4, status: 'in_progress', teacherRemarks: 'Currently covering Grid layout patterns.' },
    ],
  },
  {
    id: 'mod2', courseId: 'c1', title: 'JavaScript Essentials', description: 'Core JS concepts', order: 2,
    topics: [
      { id: 'top5', moduleId: 'mod2', title: 'JavaScript Basics', description: 'Variables, types, operators', order: 1, status: 'upcoming' },
      { id: 'top6', moduleId: 'mod2', title: 'Functions & Scope', description: 'Functions, closures, hoisting', order: 2, status: 'upcoming' },
      { id: 'top7', moduleId: 'mod2', title: 'DOM Manipulation', description: 'Querying and modifying DOM', order: 3, status: 'locked' },
      { id: 'top8', moduleId: 'mod2', title: 'Async JavaScript', description: 'Promises, async/await, fetch', order: 4, status: 'locked' },
    ],
  },
  {
    id: 'mod3', courseId: 'c1', title: 'React Development', description: 'Building UIs with React', order: 3,
    topics: [
      { id: 'top9', moduleId: 'mod3', title: 'React Introduction', description: 'JSX, components, props', order: 1, status: 'locked' },
      { id: 'top10', moduleId: 'mod3', title: 'State & Hooks', description: 'useState, useEffect', order: 2, status: 'locked' },
      { id: 'top11', moduleId: 'mod3', title: 'React Router', description: 'Client-side routing', order: 3, status: 'locked' },
      { id: 'top12', moduleId: 'mod3', title: 'State Management', description: 'Context, Zustand', order: 4, status: 'locked' },
    ],
  },
  {
    id: 'mod4', courseId: 'c1', title: 'Final Project', description: 'Build a full-stack app', order: 4,
    topics: [
      { id: 'top13', moduleId: 'mod4', title: 'Project Planning', description: 'Architecture & design', order: 1, status: 'locked' },
      { id: 'top14', moduleId: 'mod4', title: 'Portfolio Website', description: 'Build & deploy portfolio', order: 2, status: 'locked' },
    ],
  },
];

// --- Study Materials ---
export const mockStudyMaterials: StudyMaterial[] = [
  { id: 'mat1', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod1', moduleName: 'Getting Started', topicId: 'top1', topicTitle: 'Introduction to HTML5', title: 'HTML5 Complete Guide', description: 'Comprehensive PDF covering all HTML5 elements.', type: 'pdf', fileUrl: '/materials/html5-guide.pdf', fileSize: '2.4 MB', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 45, createdAt: '2025-04-08', updatedAt: '2025-04-08' },
  { id: 'mat2', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod1', moduleName: 'Getting Started', topicId: 'top3', topicTitle: 'CSS Fundamentals', title: 'CSS Cheatsheet', description: 'Quick reference for CSS properties.', type: 'pdf', fileUrl: '/materials/css-cheat.pdf', fileSize: '1.1 MB', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 62, createdAt: '2025-04-15', updatedAt: '2025-04-15' },
  { id: 'mat3', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod1', moduleName: 'Getting Started', topicId: 'top4', topicTitle: 'CSS Flexbox & Grid', title: 'Flexbox & Grid Slides', description: 'Presentation slides from class.', type: 'ppt', fileUrl: '/materials/flexbox-grid.pptx', fileSize: '5.8 MB', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 38, createdAt: '2025-04-20', updatedAt: '2025-04-20' },
  { id: 'mat4', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod2', moduleName: 'JavaScript Essentials', title: 'Eloquent JavaScript (E-book)', description: 'Free online e-book for JS fundamentals.', type: 'ebook', fileUrl: 'https://eloquentjavascript.net/', fileSize: '—', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 28, createdAt: '2025-04-22', updatedAt: '2025-04-22' },
  { id: 'mat5', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod2', moduleName: 'JavaScript Essentials', topicId: 'top5', topicTitle: 'JavaScript Basics', title: 'JS Variables & Types Notes', description: 'Class notes on variables, data types, and operators.', type: 'doc', fileUrl: '/materials/js-basics.docx', fileSize: '890 KB', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 15, createdAt: '2025-04-25', updatedAt: '2025-04-25' },
  { id: 'mat6', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod3', moduleName: 'React Development', title: 'React Official Docs', description: 'Link to React documentation.', type: 'link', fileUrl: 'https://react.dev', fileSize: '—', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 52, createdAt: '2025-04-28', updatedAt: '2025-04-28' },
  { id: 'mat7', courseId: 'c1', courseName: 'Full-Stack Web Development', moduleId: 'mod1', moduleName: 'Getting Started', title: 'Starter Templates Pack', description: 'ZIP containing HTML/CSS starter templates.', type: 'zip', fileUrl: '/materials/starters.zip', fileSize: '12.3 MB', uploadedBy: 't1', uploadedByName: 'Dr. Priya Sharma', downloadCount: 33, createdAt: '2025-04-10', updatedAt: '2025-04-10' },
  { id: 'mat8', courseId: 'c2', courseName: 'Data Science with Python', moduleId: 'mod1', moduleName: 'Python Basics', title: 'Python Crash Course PDF', description: 'Complete Python beginner guide.', type: 'pdf', fileUrl: '/materials/python-crash.pdf', fileSize: '3.2 MB', uploadedBy: 't2', uploadedByName: 'Prof. Rajesh Kumar', downloadCount: 41, createdAt: '2025-04-05', updatedAt: '2025-04-05' },
];

// --- Topic Notes ---
export const mockTopicNotes: TopicNote[] = [
  { id: 'tn1', topicId: 'top1', topicTitle: 'Introduction to HTML5', courseId: 'c1', teacherId: 't1', type: 'summary', content: 'Covered all HTML5 semantic tags including header, nav, main, section, article, aside, footer. Students practiced creating page structure.', createdAt: '2025-04-10' },
  { id: 'tn2', topicId: 'top1', topicTitle: 'Introduction to HTML5', courseId: 'c1', teacherId: 't1', type: 'homework', content: 'Create a personal webpage using only HTML5 semantic tags. Must include: navigation, main content area with at least 3 sections, and a footer.', createdAt: '2025-04-10' },
  { id: 'tn3', topicId: 'top2', topicTitle: 'HTML Forms & Inputs', courseId: 'c1', teacherId: 't1', type: 'summary', content: 'Covered form elements, input types (text, email, password, number, date, file), textarea, select, and basic HTML5 validation attributes.', createdAt: '2025-04-14' },
  { id: 'tn4', topicId: 'top3', topicTitle: 'CSS Fundamentals', courseId: 'c1', teacherId: 't1', type: 'class_note', content: 'Key topics: CSS selectors (class, id, attribute), specificity rules, box model (margin, border, padding, content), display property values.', createdAt: '2025-04-18' },
  { id: 'tn5', topicId: 'top4', topicTitle: 'CSS Flexbox & Grid', courseId: 'c1', teacherId: 't1', type: 'preview', content: 'Next class: We will cover CSS Grid in detail — grid-template-columns, grid-template-rows, grid-area, and responsive grid patterns.', createdAt: '2025-04-22' },
];

// --- Enrollments ---
export const mockEnrollments: Enrollment[] = [
  { id: 'enr1', studentId: 's1', studentName: 'Arjun Mehta', studentEnrollmentNo: 'CS2024001', courseId: 'c1', courseName: 'Full-Stack Web Development', batchId: 'b1', batchName: '2024-A', teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'active', enrolledDate: '2024-01-20', completionRate: 78, createdAt: '2024-01-20', updatedAt: '2025-05-01' },
  { id: 'enr2', studentId: 's2', studentName: 'Sneha Reddy', studentEnrollmentNo: 'CS2024002', courseId: 'c1', courseName: 'Full-Stack Web Development', batchId: 'b1', batchName: '2024-A', teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'active', enrolledDate: '2024-01-20', completionRate: 92, createdAt: '2024-01-20', updatedAt: '2025-05-01' },
  { id: 'enr3', studentId: 's3', studentName: 'Rahul Verma', studentEnrollmentNo: 'IT2024001', courseId: 'c2', courseName: 'Data Science with Python', batchId: 'b2', batchName: '2024-B', teacherId: 't2', teacherName: 'Prof. Rajesh Kumar', status: 'active', enrolledDate: '2024-02-15', completionRate: 65, createdAt: '2024-02-15', updatedAt: '2025-05-01' },
  { id: 'enr4', studentId: 's4', studentName: 'Kavya Nair', studentEnrollmentNo: 'IT2024002', courseId: 'c2', courseName: 'Data Science with Python', batchId: 'b2', batchName: '2024-B', teacherId: 't2', teacherName: 'Prof. Rajesh Kumar', status: 'active', enrolledDate: '2024-02-15', completionRate: 88, createdAt: '2024-02-15', updatedAt: '2025-05-01' },
  { id: 'enr5', studentId: 's5', studentName: 'Aditya Joshi', studentEnrollmentNo: 'EC2024001', courseId: 'c3', courseName: 'IoT Project Development', batchId: 'b1', batchName: '2024-A', teacherId: 't3', teacherName: 'Dr. Ananya Gupta', status: 'active', enrolledDate: '2024-03-10', completionRate: 55, createdAt: '2024-03-10', updatedAt: '2025-05-01' },
  { id: 'enr6', studentId: 's1', studentName: 'Arjun Mehta', studentEnrollmentNo: 'CS2024001', courseId: 'c2', courseName: 'Data Science with Python', batchId: 'b1', batchName: '2024-A', teacherId: 't2', teacherName: 'Prof. Rajesh Kumar', status: 'active', enrolledDate: '2024-03-01', completionRate: 60, createdAt: '2024-03-01', updatedAt: '2025-05-01' },
  { id: 'enr7', studentId: 's6', studentName: 'Divya Kapoor', studentEnrollmentNo: 'CS2024003', courseId: 'c1', courseName: 'Full-Stack Web Development', batchId: 'b3', batchName: '2025-A', teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'active', enrolledDate: '2025-01-10', completionRate: 30, createdAt: '2025-01-10', updatedAt: '2025-05-01' },
  { id: 'enr8', studentId: 's8', studentName: 'Ishita Bansal', studentEnrollmentNo: 'IT2024003', courseId: 'c6', courseName: 'Cybersecurity Fundamentals', batchId: 'b1', batchName: '2024-A', teacherId: 't5', teacherName: 'Dr. Meera Patel', status: 'active', enrolledDate: '2024-04-15', completionRate: 72, createdAt: '2024-04-15', updatedAt: '2025-05-01' },
];

// --- Batches ---
export const mockBatches: Batch[] = [
  { id: 'b1', name: '2024-A', description: 'First batch of 2024 academic year', startDate: '2024-01-15', endDate: '2024-12-15', studentCount: 4, courseIds: ['c1', 'c3', 'c6'], status: 'active', createdAt: '2024-01-01', updatedAt: '2025-05-01' },
  { id: 'b2', name: '2024-B', description: 'Second batch of 2024 academic year', startDate: '2024-02-10', endDate: '2024-12-10', studentCount: 2, courseIds: ['c2', 'c4'], status: 'active', createdAt: '2024-02-01', updatedAt: '2025-05-01' },
  { id: 'b3', name: '2025-A', description: 'First batch of 2025 academic year', startDate: '2025-01-10', endDate: '2025-12-10', studentCount: 2, courseIds: ['c1', 'c5'], status: 'active', createdAt: '2025-01-01', updatedAt: '2025-05-01' },
  { id: 'b4', name: '2025-B', description: 'Second batch of 2025 — upcoming', startDate: '2025-07-01', endDate: '2026-06-30', studentCount: 0, courseIds: [], status: 'upcoming', createdAt: '2025-05-01', updatedAt: '2025-05-01' },
];

// --- Quiz Introductions (to augment existing quizzes) ---
export const quizIntroductions: Record<string, QuizIntroduction> = {
  q1: {
    topicSummary: 'This quiz tests your understanding of HTML5 semantic elements, CSS selectors, the box model, and modern layout techniques including Flexbox.',
    learningObjectives: ['Understand HTML5 semantic tags and their usage', 'Apply CSS selectors and specificity rules', 'Explain the CSS box model', 'Use Flexbox for responsive layouts'],
    keyPoints: ['HTML5 introduced semantic elements like <header>, <nav>, <main>', 'CSS specificity: inline > id > class > element', 'Box model: content → padding → border → margin', 'Flexbox enables flexible 1D layouts'],
    difficulty: 'beginner',
    estimatedTime: '15 minutes',
  },
  q2: {
    topicSummary: 'This quiz evaluates your Python programming fundamentals including variables, data types, functions, loops, and list comprehensions.',
    learningObjectives: ['Declare and use Python variables and data types', 'Write functions with parameters and return values', 'Use loops and conditional statements', 'Apply list comprehensions'],
    keyPoints: ['Python is dynamically typed', 'Functions use def keyword', 'Lists are mutable, tuples are immutable', 'List comprehensions provide concise syntax'],
    difficulty: 'beginner',
    estimatedTime: '10 minutes',
  },
};

// --- Extra Chart Data ---
export const batchDistributionData = [
  { name: '2024-A', students: 4, courses: 3 },
  { name: '2024-B', students: 2, courses: 2 },
  { name: '2025-A', students: 2, courses: 2 },
  { name: '2025-B', students: 0, courses: 0 },
];

export const topicProgressData = [
  { name: 'Completed', value: 4, fill: '#10b981' },
  { name: 'In Progress', value: 1, fill: '#f59e0b' },
  { name: 'Upcoming', value: 3, fill: '#6366f1' },
  { name: 'Locked', value: 6, fill: '#6b7280' },
];
