import { mockUsers, mockTeachers, mockStudents, mockCourses, mockAssignments, mockQuizzes, mockCertificates, mockAnnouncements } from './mock-data';
import { AuthResponse, Teacher, Student, Course, Assignment, Quiz, Certificate, PaginatedResponse, TableParams, CreateTeacherInput, CreateStudentInput, CreateCourseInput, CreateAssignmentInput } from '@/types';

const delay = (ms: number = 300) => new Promise((r) => setTimeout(r, ms));

function paginate<T>(items: T[], params: TableParams): PaginatedResponse<T> {
  let filtered = [...items];
  if (params.search) {
    const s = params.search.toLowerCase();
    filtered = filtered.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(s)
    );
  }
  const total = filtered.length;
  const totalPages = Math.ceil(total / params.pageSize);
  const start = (params.page - 1) * params.pageSize;
  const data = filtered.slice(start, start + params.pageSize);
  return { data, total, page: params.page, pageSize: params.pageSize, totalPages };
}

// --- Auth ---
export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  await delay(500);
  const found = mockUsers.find((u) => u.email === email && u.password === password);
  if (!found) throw new Error('Invalid email or password');
  return { user: found.user as AuthResponse['user'], token: 'mock-jwt-token-' + found.user.role };
}

// --- Teachers ---
export async function getTeachers(params: TableParams): Promise<PaginatedResponse<Teacher>> {
  await delay();
  return paginate(mockTeachers, params);
}
export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  await delay();
  const t: Teacher = { ...input, id: 't' + Date.now(), role: 'teacher', coursesCount: 0, studentsCount: 0, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockTeachers.push(t);
  return t;
}

// --- Students ---
export async function getStudents(params: TableParams): Promise<PaginatedResponse<Student>> {
  await delay();
  return paginate(mockStudents, params);
}
export async function createStudent(input: CreateStudentInput): Promise<Student> {
  await delay();
  const s: Student = { ...input, id: 's' + Date.now(), role: 'student', assignedTeacherId: 't1', assignedTeacherName: 'Dr. Priya Sharma', coursesEnrolled: 0, completionRate: 0, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockStudents.push(s);
  return s;
}

// --- Courses ---
export async function getCourses(params: TableParams): Promise<PaginatedResponse<Course>> {
  await delay();
  return paginate(mockCourses, params);
}
export async function getCourseById(id: string): Promise<Course> {
  await delay();
  const c = mockCourses.find((c) => c.id === id);
  if (!c) throw new Error('Course not found');
  return c;
}
export async function createCourse(input: CreateCourseInput): Promise<Course> {
  await delay();
  const c: Course = { ...input, id: 'c' + Date.now(), thumbnail: '', lessonsCount: 0, enrolledCount: 0, teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'draft', lessons: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockCourses.push(c);
  return c;
}

// --- Assignments ---
export async function getAssignments(params: TableParams): Promise<PaginatedResponse<Assignment>> {
  await delay();
  return paginate(mockAssignments, params);
}
export async function createAssignment(input: CreateAssignmentInput): Promise<Assignment> {
  await delay();
  const a: Assignment = { ...input, id: 'a' + Date.now(), courseName: mockCourses.find(c => c.id === input.courseId)?.title || '', teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'active', submissionsCount: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockAssignments.push(a);
  return a;
}

// --- Quizzes ---
export async function getQuizzes(params: TableParams): Promise<PaginatedResponse<Quiz>> {
  await delay();
  return paginate(mockQuizzes, params);
}

// --- Certificates ---
export async function getCertificates(params: TableParams): Promise<PaginatedResponse<Certificate>> {
  await delay();
  return paginate(mockCertificates, params);
}

// --- Announcements ---
export async function getAnnouncements() {
  await delay();
  return mockAnnouncements;
}

// --- Dashboard Stats ---
export async function getDashboardStats() {
  await delay();
  return { totalTeachers: mockTeachers.length, totalStudents: mockStudents.length, totalCourses: mockCourses.length, activeAssignments: mockAssignments.filter(a => a.status === 'active').length, completionRate: 68, averageScore: 74 };
}
