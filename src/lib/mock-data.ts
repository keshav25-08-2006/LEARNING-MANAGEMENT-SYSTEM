import { Teacher, Student, Course, Assignment, Quiz, Certificate, Announcement, Lesson } from '@/types';
import { mockModules, quizIntroductions } from './mock-data-v2';

// --- Teachers ---
export const mockTeachers: Teacher[] = [
  { id: 't1', name: 'Dr. Priya Sharma', email: 'priya@lms.com', role: 'teacher', department: 'Computer Science', specialization: 'Web Development', bio: 'Expert in full-stack development with 10+ years of experience.', coursesCount: 4, studentsCount: 12, phone: '9876543210', isActive: true, createdAt: '2024-01-15', updatedAt: '2024-06-01' },
  { id: 't2', name: 'Prof. Rajesh Kumar', email: 'rajesh@lms.com', role: 'teacher', department: 'Information Technology', specialization: 'Data Science', bio: 'Researcher in ML and AI.', coursesCount: 3, studentsCount: 15, phone: '9876543211', isActive: true, createdAt: '2024-02-10', updatedAt: '2024-06-01' },
  { id: 't3', name: 'Dr. Ananya Gupta', email: 'ananya@lms.com', role: 'teacher', department: 'Electronics', specialization: 'IoT & Embedded', bio: 'IoT and embedded systems specialist.', coursesCount: 2, studentsCount: 8, phone: '9876543212', isActive: true, createdAt: '2024-03-05', updatedAt: '2024-06-01' },
  { id: 't4', name: 'Prof. Vikram Singh', email: 'vikram@lms.com', role: 'teacher', department: 'Computer Science', specialization: 'Cloud Computing', bio: 'AWS certified architect.', coursesCount: 3, studentsCount: 10, phone: '9876543213', isActive: false, createdAt: '2024-01-20', updatedAt: '2024-06-01' },
  { id: 't5', name: 'Dr. Meera Patel', email: 'meera@lms.com', role: 'teacher', department: 'Information Technology', specialization: 'Cybersecurity', bio: 'Security consultant with CISSP.', coursesCount: 2, studentsCount: 9, phone: '9876543214', isActive: true, createdAt: '2024-04-12', updatedAt: '2024-06-01' },
];

// --- Students ---
export const mockStudents: Student[] = [
  { id: 's1', name: 'Arjun Mehta', email: 'arjun@lms.com', role: 'student', enrollmentNo: 'CS2024001', batch: '2024-A', semester: 6, department: 'Computer Science', assignedTeacherId: 't1', assignedTeacherName: 'Dr. Priya Sharma', assignedCourseIds: ['c1', 'c2'], coursesEnrolled: 3, completionRate: 78, phone: '9123456780', isActive: true, createdAt: '2024-01-20', updatedAt: '2024-06-01' },
  { id: 's2', name: 'Sneha Reddy', email: 'sneha@lms.com', role: 'student', enrollmentNo: 'CS2024002', batch: '2024-A', semester: 6, department: 'Computer Science', assignedTeacherId: 't1', assignedTeacherName: 'Dr. Priya Sharma', assignedCourseIds: ['c1'], coursesEnrolled: 2, completionRate: 92, phone: '9123456781', isActive: true, createdAt: '2024-01-20', updatedAt: '2024-06-01' },
  { id: 's3', name: 'Rahul Verma', email: 'rahul@lms.com', role: 'student', enrollmentNo: 'IT2024001', batch: '2024-B', semester: 4, department: 'Information Technology', assignedTeacherId: 't2', assignedTeacherName: 'Prof. Rajesh Kumar', assignedCourseIds: ['c2'], coursesEnrolled: 3, completionRate: 65, phone: '9123456782', isActive: true, createdAt: '2024-02-15', updatedAt: '2024-06-01' },
  { id: 's4', name: 'Kavya Nair', email: 'kavya@lms.com', role: 'student', enrollmentNo: 'IT2024002', batch: '2024-B', semester: 4, department: 'Information Technology', assignedTeacherId: 't2', assignedTeacherName: 'Prof. Rajesh Kumar', assignedCourseIds: ['c2'], coursesEnrolled: 2, completionRate: 88, phone: '9123456783', isActive: true, createdAt: '2024-02-15', updatedAt: '2024-06-01' },
  { id: 's5', name: 'Aditya Joshi', email: 'aditya@lms.com', role: 'student', enrollmentNo: 'EC2024001', batch: '2024-A', semester: 6, department: 'Electronics', assignedTeacherId: 't3', assignedTeacherName: 'Dr. Ananya Gupta', assignedCourseIds: ['c3'], coursesEnrolled: 2, completionRate: 55, phone: '9123456784', isActive: true, createdAt: '2024-03-10', updatedAt: '2024-06-01' },
  { id: 's6', name: 'Divya Kapoor', email: 'divya@lms.com', role: 'student', enrollmentNo: 'CS2024003', batch: '2025-A', semester: 2, department: 'Computer Science', assignedTeacherId: 't1', assignedTeacherName: 'Dr. Priya Sharma', assignedCourseIds: ['c1'], coursesEnrolled: 1, completionRate: 30, phone: '9123456785', isActive: true, createdAt: '2025-01-10', updatedAt: '2024-06-01' },
  { id: 's7', name: 'Rohan Das', email: 'rohan@lms.com', role: 'student', enrollmentNo: 'CS2024004', batch: '2025-A', semester: 2, department: 'Computer Science', assignedTeacherId: 't4', assignedTeacherName: 'Prof. Vikram Singh', assignedCourseIds: ['c4'], coursesEnrolled: 2, completionRate: 45, phone: '9123456786', isActive: true, createdAt: '2025-01-10', updatedAt: '2024-06-01' },
  { id: 's8', name: 'Ishita Bansal', email: 'ishita@lms.com', role: 'student', enrollmentNo: 'IT2024003', batch: '2024-A', semester: 6, department: 'Information Technology', assignedTeacherId: 't5', assignedTeacherName: 'Dr. Meera Patel', assignedCourseIds: ['c6'], coursesEnrolled: 2, completionRate: 72, phone: '9123456787', isActive: true, createdAt: '2024-01-20', updatedAt: '2024-06-01' },
];

// --- Lessons ---
const webDevLessons: Lesson[] = [
  { id: 'l1', title: 'Introduction to HTML5', description: 'Learn the basics of HTML5', type: 'video', duration: '15 min', videoUrl: '/mock-video.mp4', order: 1, isCompleted: true, sectionTitle: 'Getting Started' },
  { id: 'l2', title: 'CSS Fundamentals', description: 'Styling web pages', type: 'video', duration: '20 min', videoUrl: '/mock-video.mp4', order: 2, isCompleted: true, sectionTitle: 'Getting Started' },
  { id: 'l3', title: 'HTML & CSS Cheatsheet', description: 'Quick reference guide', type: 'pdf', duration: '10 min', pdfUrl: '/mock.pdf', order: 3, isCompleted: false, sectionTitle: 'Getting Started' },
  { id: 'l4', title: 'JavaScript Basics', description: 'Variables, functions, and loops', type: 'video', duration: '25 min', videoUrl: '/mock-video.mp4', order: 4, isCompleted: false, sectionTitle: 'JavaScript' },
  { id: 'l5', title: 'DOM Manipulation', description: 'Working with the DOM', type: 'video', duration: '22 min', videoUrl: '/mock-video.mp4', order: 5, isCompleted: false, sectionTitle: 'JavaScript' },
  { id: 'l6', title: 'React Introduction', description: 'Building UIs with React', type: 'video', duration: '30 min', videoUrl: '/mock-video.mp4', order: 6, isCompleted: false, sectionTitle: 'React' },
  { id: 'l7', title: 'State Management', description: 'Managing state in React', type: 'article', duration: '15 min', content: 'React state management article...', order: 7, isCompleted: false, sectionTitle: 'React' },
  { id: 'l8', title: 'Final Project Guidelines', description: 'Build a portfolio site', type: 'pdf', duration: '10 min', pdfUrl: '/mock.pdf', order: 8, isCompleted: false, sectionTitle: 'Project' },
];

// --- Courses ---
export const mockCourses: Course[] = [
  { id: 'c1', title: 'Full-Stack Web Development Internship', description: 'Complete web development bootcamp covering HTML, CSS, JavaScript, React, Node.js and more.', thumbnail: '/course-web.jpg', category: 'Web Development', duration: '12 weeks', lessonsCount: 8, enrolledCount: 24, teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'published', lessons: webDevLessons, modules: mockModules, progress: 25, createdAt: '2024-01-20', updatedAt: '2024-06-01' },
  { id: 'c2', title: 'Data Science with Python', description: 'Learn data analysis, visualization, and machine learning with Python.', thumbnail: '/course-data.jpg', category: 'Data Science', duration: '10 weeks', lessonsCount: 6, enrolledCount: 18, teacherId: 't2', teacherName: 'Prof. Rajesh Kumar', status: 'published', lessons: [], modules: [], progress: 60, createdAt: '2024-02-15', updatedAt: '2024-06-01' },
  { id: 'c3', title: 'IoT Project Development', description: 'Build real-world IoT projects using Arduino and Raspberry Pi.', thumbnail: '/course-iot.jpg', category: 'DevOps', duration: '8 weeks', lessonsCount: 5, enrolledCount: 10, teacherId: 't3', teacherName: 'Dr. Ananya Gupta', status: 'published', lessons: [], modules: [], progress: 40, createdAt: '2024-03-10', updatedAt: '2024-06-01' },
  { id: 'c4', title: 'Cloud Computing with AWS', description: 'Master AWS services for cloud deployment and management.', thumbnail: '/course-cloud.jpg', category: 'Cloud Computing', duration: '10 weeks', lessonsCount: 7, enrolledCount: 14, teacherId: 't4', teacherName: 'Prof. Vikram Singh', status: 'published', lessons: [], modules: [], progress: 15, createdAt: '2024-01-25', updatedAt: '2024-06-01' },
  { id: 'c5', title: 'Mobile App Development with React Native', description: 'Build cross-platform mobile apps using React Native.', thumbnail: '/course-mobile.jpg', category: 'Mobile Development', duration: '10 weeks', lessonsCount: 6, enrolledCount: 12, teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'draft', lessons: [], modules: [], createdAt: '2024-05-01', updatedAt: '2024-06-01' },
  { id: 'c6', title: 'Cybersecurity Fundamentals', description: 'Learn network security, ethical hacking, and vulnerability assessment.', thumbnail: '/course-security.jpg', category: 'Cybersecurity', duration: '8 weeks', lessonsCount: 5, enrolledCount: 9, teacherId: 't5', teacherName: 'Dr. Meera Patel', status: 'published', lessons: [], modules: [], progress: 80, createdAt: '2024-04-15', updatedAt: '2024-06-01' },
];

// --- Assignments ---
export const mockAssignments: Assignment[] = [
  { id: 'a1', title: 'Build a Portfolio Website', description: 'Create a responsive personal portfolio using HTML, CSS, and JavaScript.', courseId: 'c1', courseName: 'Full-Stack Web Development', teacherId: 't1', teacherName: 'Dr. Priya Sharma', dueDate: '2025-06-15', totalMarks: 100, status: 'active', submissionsCount: 18, createdAt: '2024-05-01', updatedAt: '2024-06-01' },
  { id: 'a2', title: 'Data Analysis Report', description: 'Analyze a real-world dataset and present findings using Python.', courseId: 'c2', courseName: 'Data Science with Python', teacherId: 't2', teacherName: 'Prof. Rajesh Kumar', dueDate: '2025-06-20', totalMarks: 100, status: 'active', submissionsCount: 12, createdAt: '2024-05-05', updatedAt: '2024-06-01' },
  { id: 'a3', title: 'IoT Sensor Project', description: 'Build a temperature monitoring system using Arduino.', courseId: 'c3', courseName: 'IoT Project Development', teacherId: 't3', teacherName: 'Dr. Ananya Gupta', dueDate: '2025-05-30', totalMarks: 50, status: 'closed', submissionsCount: 8, createdAt: '2024-04-15', updatedAt: '2024-06-01' },
  { id: 'a4', title: 'Deploy App on AWS', description: 'Deploy a Node.js application using EC2 and RDS.', courseId: 'c4', courseName: 'Cloud Computing with AWS', teacherId: 't4', teacherName: 'Prof. Vikram Singh', dueDate: '2025-07-01', totalMarks: 100, status: 'active', submissionsCount: 5, createdAt: '2024-05-10', updatedAt: '2024-06-01' },
];

// --- Quizzes ---
export const mockQuizzes: Quiz[] = [
  { id: 'q1', title: 'HTML & CSS Basics Quiz', description: 'Test your knowledge of HTML5 and CSS3.', courseId: 'c1', courseName: 'Full-Stack Web Development', teacherId: 't1', totalQuestions: 5, duration: 15, totalMarks: 50, passingMarks: 25, status: 'active', attemptsCount: 20, introduction: quizIntroductions['q1'], questions: [
    { id: 'qq1', question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language', 'Home Tool Markup Language'], correctAnswer: 0, marks: 10 },
    { id: 'qq2', question: 'Which CSS property controls text size?', options: ['text-style', 'font-size', 'text-size', 'font-style'], correctAnswer: 1, marks: 10 },
    { id: 'qq3', question: 'Which tag creates a hyperlink?', options: ['<link>', '<a>', '<href>', '<url>'], correctAnswer: 1, marks: 10 },
    { id: 'qq4', question: 'What is the correct CSS syntax for a background color?', options: ['background-color: red;', 'bg-color: red;', 'color-bg: red;', 'background: color-red;'], correctAnswer: 0, marks: 10 },
    { id: 'qq5', question: 'Which HTML element is used for the largest heading?', options: ['<h6>', '<heading>', '<h1>', '<head>'], correctAnswer: 2, marks: 10 },
  ], createdAt: '2024-05-01', updatedAt: '2024-06-01' },
  { id: 'q2', title: 'Python Fundamentals', description: 'Test your Python programming skills.', courseId: 'c2', courseName: 'Data Science with Python', teacherId: 't2', totalQuestions: 3, duration: 10, totalMarks: 30, passingMarks: 15, status: 'active', attemptsCount: 14, introduction: quizIntroductions['q2'], questions: [
    { id: 'qq6', question: 'Which keyword is used to define a function in Python?', options: ['function', 'def', 'func', 'define'], correctAnswer: 1, marks: 10 },
    { id: 'qq7', question: 'What is the output of print(2**3)?', options: ['6', '8', '5', '9'], correctAnswer: 1, marks: 10 },
    { id: 'qq8', question: 'Which data type is mutable?', options: ['tuple', 'string', 'list', 'int'], correctAnswer: 2, marks: 10 },
  ], createdAt: '2024-05-05', updatedAt: '2024-06-01' },
];

// --- Certificates ---
export const mockCertificates: Certificate[] = [
  { id: 'cert1', studentId: 's2', studentName: 'Sneha Reddy', courseId: 'c1', courseName: 'Full-Stack Web Development', issuedDate: '2025-04-15', certificateNo: 'CERT-2025-001', grade: 'A+', downloadUrl: '/certificates/cert1.pdf', createdAt: '2025-04-15', updatedAt: '2025-04-15' },
  { id: 'cert2', studentId: 's4', studentName: 'Kavya Nair', courseId: 'c2', courseName: 'Data Science with Python', issuedDate: '2025-04-20', certificateNo: 'CERT-2025-002', grade: 'A', downloadUrl: '/certificates/cert2.pdf', createdAt: '2025-04-20', updatedAt: '2025-04-20' },
];

// --- Announcements ---
export const mockAnnouncements: Announcement[] = [
  { id: 'ann1', title: 'Semester End Exams', message: 'Final exams will begin from June 15th. All students must complete pending assignments before the exam period.', authorId: 'admin1', authorName: 'Admin', authorRole: 'super_admin', priority: 'high', isRead: false, createdAt: '2025-05-08', updatedAt: '2025-05-08' },
  { id: 'ann2', title: 'New Course Available', message: 'A new course on React Native has been added. Enroll now to start your mobile development journey.', authorId: 't1', authorName: 'Dr. Priya Sharma', authorRole: 'teacher', priority: 'medium', isRead: true, createdAt: '2025-05-05', updatedAt: '2025-05-05' },
  { id: 'ann3', title: 'System Maintenance', message: 'The platform will undergo maintenance on May 12th from 2:00 AM to 6:00 AM.', authorId: 'admin1', authorName: 'Admin', authorRole: 'super_admin', priority: 'low', isRead: false, createdAt: '2025-05-03', updatedAt: '2025-05-03' },
];

// --- Mock Users for Auth ---
export const mockUsers = [
  { email: 'admin@lms.com', password: 'admin123', user: { id: 'admin1', name: 'System Administrator', email: 'admin@lms.com', role: 'super_admin' as const, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' } },
  { email: 'teacher@lms.com', password: 'teacher123', user: { id: 't1', name: 'Dr. Priya Sharma', email: 'teacher@lms.com', role: 'teacher' as const, isActive: true, phone: '9876543210', createdAt: '2024-01-15', updatedAt: '2024-06-01' } },
  { email: 'student@lms.com', password: 'student123', user: { id: 's1', name: 'Arjun Mehta', email: 'student@lms.com', role: 'student' as const, isActive: true, phone: '9123456780', createdAt: '2024-01-20', updatedAt: '2024-06-01' } },
];

// --- Chart Data ---
export const enrollmentChartData = [
  { name: 'Jan', students: 12, teachers: 2 },
  { name: 'Feb', students: 18, teachers: 3 },
  { name: 'Mar', students: 24, teachers: 3 },
  { name: 'Apr', students: 30, teachers: 4 },
  { name: 'May', students: 38, teachers: 5 },
  { name: 'Jun', students: 45, teachers: 5 },
];

export const courseCompletionData = [
  { name: 'Web Dev', completed: 78, inProgress: 22 },
  { name: 'Data Sci', completed: 60, inProgress: 40 },
  { name: 'IoT', completed: 40, inProgress: 60 },
  { name: 'Cloud', completed: 35, inProgress: 65 },
  { name: 'Security', completed: 80, inProgress: 20 },
];
