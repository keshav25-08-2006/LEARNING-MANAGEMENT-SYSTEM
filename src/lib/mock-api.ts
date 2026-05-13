import { mockUsers, mockTeachers, mockStudents, mockCourses, mockAssignments, mockQuizzes, mockCertificates, mockAnnouncements } from './mock-data';
import { mockStudyMaterials, mockModules, mockEnrollments, mockBatches, mockTopicNotes } from './mock-data-v2';
import { AuthResponse, Teacher, Student, Course, Assignment, Quiz, Certificate, PaginatedResponse, TableParams, CreateTeacherInput, CreateStudentInput, CreateCourseInput, CreateAssignmentInput, StudyMaterial, CourseModule, Enrollment, Batch, TopicNote, TopicStatus, CreateEnrollmentInput } from '@/types';

const delay = (ms: number = 300) => new Promise((r) => setTimeout(r, ms));

function paginate<T>(items: T[], params: TableParams): PaginatedResponse<T> {
  let filtered = [...items];
  if (params.search) {
    const s = params.search.toLowerCase();
    filtered = filtered.filter((item) => JSON.stringify(item).toLowerCase().includes(s));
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
export async function getTeachers(params: TableParams): Promise<PaginatedResponse<Teacher>> { await delay(); return paginate(mockTeachers, params); }
export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  await delay();
  const t: Teacher = { ...input, id: 't' + Date.now(), role: 'teacher', coursesCount: 0, studentsCount: 0, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockTeachers.push(t);
  return t;
}

// --- Students ---
export async function getStudents(params: TableParams): Promise<PaginatedResponse<Student>> { await delay(); return paginate(mockStudents, params); }
export async function createStudent(input: CreateStudentInput): Promise<Student> {
  await delay();
  const teacher = mockTeachers.find(t => t.id === input.assignedTeacherId);
  const s: Student = { ...input, id: 's' + Date.now(), role: 'student', assignedTeacherName: teacher?.name || '', coursesEnrolled: input.assignedCourseIds.length, completionRate: 0, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockStudents.push(s);
  return s;
}

export async function getStudentById(id: string): Promise<Student> {
  await delay();
  const s = mockStudents.find((s) => s.id === id);
  if (!s) throw new Error('Student not found');
  return s;
}

export async function updateStudent(id: string, updates: Partial<Student>): Promise<Student> {
  await delay();
  const idx = mockStudents.findIndex((s) => s.id === id);
  if (idx === -1) throw new Error('Student not found');
  const updated = { ...mockStudents[idx], ...updates, updatedAt: new Date().toISOString() } as Student;
  mockStudents[idx] = updated;
  return updated;
}

export async function deleteStudent(id: string): Promise<void> {
  await delay();
  const idx = mockStudents.findIndex((s) => s.id === id);
  if (idx === -1) throw new Error('Student not found');
  mockStudents.splice(idx, 1);
}

// --- Courses ---
export async function getCourses(params: TableParams): Promise<PaginatedResponse<Course>> { await delay(); return paginate(mockCourses, params); }
export async function getCourseById(id: string): Promise<Course> {
  await delay();
  const c = mockCourses.find((c) => c.id === id);
  if (!c) throw new Error('Course not found');
  return c;
}
export async function createCourse(input: CreateCourseInput): Promise<Course> {
  await delay();
  const c: Course = { ...input, id: 'c' + Date.now(), thumbnail: '', lessonsCount: 0, enrolledCount: 0, teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'draft', lessons: [], modules: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockCourses.push(c);
  return c;
}

// --- Assignments ---
export async function getAssignments(params: TableParams): Promise<PaginatedResponse<Assignment>> { await delay(); return paginate(mockAssignments, params); }
export async function createAssignment(input: CreateAssignmentInput): Promise<Assignment> {
  await delay();
  const a: Assignment = { ...input, id: 'a' + Date.now(), courseName: mockCourses.find(c => c.id === input.courseId)?.title || '', teacherId: 't1', teacherName: 'Dr. Priya Sharma', status: 'active', submissionsCount: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockAssignments.push(a);
  return a;
}

// --- Quizzes ---
export async function getQuizzes(params: TableParams): Promise<PaginatedResponse<Quiz>> { await delay(); return paginate(mockQuizzes, params); }

// --- Certificates ---
export async function getCertificates(params: TableParams): Promise<PaginatedResponse<Certificate>> { await delay(); return paginate(mockCertificates, params); }

// --- Announcements ---
export async function getAnnouncements() { await delay(); return mockAnnouncements; }

// --- Dashboard Stats ---
export async function getDashboardStats() {
  await delay();
  return { totalTeachers: mockTeachers.length, totalStudents: mockStudents.length, totalCourses: mockCourses.length, activeAssignments: mockAssignments.filter(a => a.status === 'active').length, completionRate: 68, averageScore: 74, totalEnrollments: mockEnrollments.length, activeBatches: mockBatches.filter(b => b.status === 'active').length };
}

// --- Study Materials ---
export async function getStudyMaterials(params: TableParams & { courseId?: string; moduleId?: string }): Promise<PaginatedResponse<StudyMaterial>> {
  await delay();
  let filtered = [...mockStudyMaterials];
  if (params.courseId) filtered = filtered.filter(m => m.courseId === params.courseId);
  if (params.moduleId) filtered = filtered.filter(m => m.moduleId === params.moduleId);
  return paginate(filtered, params);
}

// --- Course Modules ---
export async function getCourseModules(courseId: string): Promise<CourseModule[]> {
  await delay();
  return mockModules.filter(m => m.courseId === courseId);
}

// --- Topic Progress ---
export async function updateTopicStatus(topicId: string, status: TopicStatus, summary?: string): Promise<void> {
  await delay();
  for (const mod of mockModules) {
    const topic = mod.topics.find(t => t.id === topicId);
    if (topic) {
      topic.status = status;
      if (status === 'completed') topic.completedDate = new Date().toISOString().split('T')[0];
      if (summary) topic.teacherSummary = summary;
      break;
    }
  }
}

// --- Topic Notes ---
export async function getTopicNotes(courseId: string): Promise<TopicNote[]> { await delay(); return mockTopicNotes.filter(n => n.courseId === courseId); }
export async function addTopicNote(note: Omit<TopicNote, 'id' | 'createdAt'>): Promise<TopicNote> {
  await delay();
  const n: TopicNote = { ...note, id: 'tn' + Date.now(), createdAt: new Date().toISOString() };
  mockTopicNotes.push(n);
  return n;
}

// --- Enrollments ---
export async function getEnrollments(params: TableParams): Promise<PaginatedResponse<Enrollment>> { await delay(); return paginate(mockEnrollments, params); }
export async function createEnrollment(input: CreateEnrollmentInput): Promise<Enrollment> {
  await delay();
  const student = mockStudents.find(s => s.id === input.studentId);
  const course = mockCourses.find(c => c.id === input.courseId);
  const batch = mockBatches.find(b => b.id === input.batchId);
  const e: Enrollment = { ...input, id: 'enr' + Date.now(), studentName: student?.name || '', studentEnrollmentNo: student?.enrollmentNo || '', courseName: course?.title || '', batchName: batch?.name || '', teacherId: course?.teacherId || '', teacherName: course?.teacherName || '', status: 'active', enrolledDate: new Date().toISOString().split('T')[0], completionRate: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  mockEnrollments.push(e);
  return e;
}

export async function getEnrollmentById(id: string): Promise<Enrollment> {
  await delay();
  const e = mockEnrollments.find((m) => m.id === id);
  if (!e) throw new Error('Enrollment not found');
  return e;
}

export async function updateEnrollment(id: string, updates: Partial<Enrollment>): Promise<Enrollment> {
  await delay();
  const idx = mockEnrollments.findIndex((m) => m.id === id);
  if (idx === -1) throw new Error('Enrollment not found');
  const updated = { ...mockEnrollments[idx], ...updates, updatedAt: new Date().toISOString() } as Enrollment;
  mockEnrollments[idx] = updated;
  return updated;
}

export async function deleteEnrollment(id: string): Promise<void> {
  await delay();
  const idx = mockEnrollments.findIndex((m) => m.id === id);
  if (idx === -1) throw new Error('Enrollment not found');
  mockEnrollments.splice(idx, 1);
}

// --- Batches ---
export async function getBatches(): Promise<Batch[]> { await delay(); return mockBatches; }
