// ============================================================
// Real API Service — Strictly aligned with NestJS Backend DTOs
// ============================================================

import { api } from './api';
import type {
  AuthResponse,
  Teacher,
  Student,
  Course,
  CourseModule,
  CourseTopic,
  Lesson,
  Assignment,
  AssignmentSubmission,
  Quiz,
  QuizQuestion,
  QuizAttempt,
  QuizIntroduction,
  Certificate,
  PaginatedResponse,
  TableParams,
  CreateTeacherInput,
  UpdateTeacherInput,
  CreateStudentInput,
  UpdateStudentInput,
  CreateCourseInput,
  UpdateCourseInput,
  CreateAssignmentInput,
  CreateQuizInput,
  StudyMaterial,
  CreateMaterialInput,
  Enrollment,
  CreateEnrollmentInput,
  UpdateEnrollmentInput,
  Batch,
  CreateBatchInput,
  UpdateBatchInput,
  TopicNote,
  TopicStatus,
  ProgressStatus,
  DashboardStats,
  DashboardCharts,
  Announcement,
  AttendanceRecord,
  AttendanceSummaryItem,
  MarkAttendanceInput,
  CreateCertificateInput,
  User,
  UserRole,
  MaterialType,
  AssignmentStatus,
  EnrollmentStatus,
  BatchStatus,
  AdminArchive,
  ArchivedRecordType,
  AttendanceStatus,
  SubmissionStatus,
  QuestionType,
} from '@/types';

// ─── Raw Backend Interfaces (internal) ──────────────────────────
interface RawUser {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string | null;
  phone?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  teacherProfileId?: string;
  studentProfileId?: string;
  teacherProfile?: RawTeacherProfile | null;
  studentProfile?: RawStudentProfile | null;
}

interface RawTeacherProfile {
  id: string;
  department?: string | null;
  specialization?: string | null;
  bio?: string | null;
  courseTeachers?: {
    course?: {
      id: string;
      title: string;
      _count?: { enrollments?: number };
    };
  }[];
}

interface RawStudentProfile {
  id: string;
  enrollmentNo?: string | null;
  batch?: string | null;
  semester?: number | null;
  department?: string | null;
  enrollments?: {
    id: string;
    completionRate?: number | null;
    courseId?: string;
    status?: string;
  }[];
}

interface RawTopicNote {
  id: string;
  topicId: string;
  content: string;
  authorId: string;
  createdAt: string;
  author?: { id: string; name: string; avatar?: string | null };
}

interface RawTopic {
  id: string;
  moduleId: string;
  title: string;
  description?: string | null;
  order?: number;
  status?: string;
  summary?: string | null;
  updatedAt?: string;
  topicProgress?: { status: string }[];
  topicNotes?: RawTopicNote[];
}

interface RawModule {
  id: string;
  courseId?: string;
  title: string;
  description?: string | null;
  order?: number;
  topics?: RawTopic[];
}

interface RawCourse {
  id: string;
  title: string;
  description?: string | null;
  thumbnail?: string | null;
  category?: string | null;
  duration?: string | null;
  status?: string;
  createdAt: string;
  updatedAt: string;
  courseTeachers?: {
    teacherId?: string;
    teacher?: { user?: { id: string; name: string } };
  }[];
  modules?: RawModule[];
  enrollments?: { completionRate?: number | null; status?: string }[];
  _count?: {
    modules?: number;
    enrollments?: number;
    assignments?: number;
    quizzes?: number;
  };
}

interface RawAssignment {
  id: string;
  title: string;
  description?: string | null;
  courseId: string;
  dueDate?: string | null;
  totalMarks?: number;
  status?: string;
  createdAt: string;
  updatedAt: string;
  course?: { id: string; title: string };
  _count?: { submissions?: number };
}

interface RawSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  fileUrl?: string | null;
  content?: string | null;
  marks?: number | null;
  feedback?: string | null;
  status?: string;
  submittedAt: string;
  gradedAt?: string | null;
  student?: { user?: { id: string; name: string; email: string } };
}

interface RawQuizQuestion {
  id: string;
  question: string;
  options?: string[] | string | null;
  correctAnswer?: string;
  type?: string;
  marks?: number;
  order?: number;
}

interface RawQuiz {
  id: string;
  title: string;
  description?: string | null;
  courseId: string;
  duration?: number | null;
  totalMarks?: number;
  passingMarks?: number | null;
  introduction?: QuizIntroduction | string | null;
  createdAt: string;
  updatedAt: string;
  course?: { id: string; title: string };
  questions?: RawQuizQuestion[];
  _count?: { questions?: number; attempts?: number };
}

interface RawQuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  score?: number | null;
  timeTaken?: number | null;
  startedAt: string;
  status: 'IN_PROGRESS' | 'COMPLETED';
  answers?: Record<string, string> | null;
  createdAt: string;
  student?: { user?: { id: string; name: string; email: string } };
}

interface RawMaterial {
  id: string;
  courseId: string;
  moduleId?: string | null;
  topicId?: string | null;
  title: string;
  type: string;
  fileUrl: string;
  fileSize?: number | null;
  createdAt: string;
  updatedAt: string;
  course?: { id: string; title: string };
  topic?: { id: string; title: string };
}

interface RawEnrollment {
  id: string;
  studentId: string;
  courseId: string;
  batchId?: string | null;
  status?: string;
  completionRate?: number | null;
  enrolledAt: string;
  student?: {
    enrollmentNo?: string | null;
    name?: string;
    email?: string;
    user?: { id: string; name: string; email?: string };
  };
  course?: {
    id: string;
    title: string;
    courseTeachers?: { teacher?: { user?: { name: string } } }[];
  };
  batch?: { id: string; name: string } | null;
}

interface RawBatch {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  status?: string;
  createdAt: string;
  updatedAt: string;
  batchCourses?: { courseId: string }[];
  _count?: { enrollments?: number; batchCourses?: number };
}

interface RawCertificate {
  id: string;
  enrollmentId: string;
  studentId: string;
  courseId: string;
  certificateNo: string;
  grade?: string | null;
  issuedAt: string;
  enrollment?: {
    course?: { id: string; title: string };
    student?: { user?: { id: string; name: string; email: string } };
  };
}

interface RawNotification {
  id: string;
  title: string;
  message: string;
  authorId: string;
  priority?: string;
  isRead?: boolean;
  createdAt: string;
  author?: { id: string; name: string; role?: string };
}

interface RawAttendanceRecord {
  id: string;
  courseId: string;
  studentId: string;
  date: string;
  status: string;
  remarks?: string | null;
  createdAt: string;
  student?: { user?: { id: string; name: string } };
  course?: { id: string; title: string };
}

interface RawPaginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Helpers ─────────────────────────────────────────────────────
function extractData<T>(response: { data: { data?: T } | T }): T {
  const payload = response.data as { data?: T };
  if (payload && typeof payload === 'object' && 'data' in payload && payload.data !== undefined) {
    return payload.data;
  }
  return response.data as T;
}

function mapRole(backendRole?: string): UserRole {
  switch (backendRole) {
    case 'SUPER_ADMIN':
      return 'super_admin';
    case 'TEACHER':
      return 'teacher';
    default:
      return 'student';
  }
}

function mapTopicStatus(raw?: string): TopicStatus {
  const lower = (raw || 'LOCKED').toLowerCase();
  if (lower === 'completed') return 'completed';
  if (lower === 'unlocked') return 'unlocked';
  return 'locked';
}

function mapProgressStatus(raw?: string): ProgressStatus | undefined {
  if (!raw) return undefined;
  const lower = raw.toLowerCase();
  if (lower === 'completed') return 'completed';
  if (lower === 'in_progress') return 'in_progress';
  return 'not_started';
}

function mapMaterialType(raw?: string): MaterialType {
  const lower = (raw || 'DOCUMENT').toLowerCase();
  const valid: MaterialType[] = ['pdf', 'video', 'presentation', 'document', 'archive', 'image'];
  return valid.includes(lower as MaterialType) ? (lower as MaterialType) : 'document';
}

function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDateOnly(iso?: string | null): string {
  if (!iso) return '';
  return iso.split('T')[0] || iso;
}

function parseJsonOptions(raw?: string[] | string | null): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String);
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseQuizIntro(raw?: QuizIntroduction | string | null): QuizIntroduction | null {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw) as QuizIntroduction;
  } catch {
    return null;
  }
}

function toQueryParams(params: TableParams & Record<string, unknown>): Record<string, string> {
  const q: Record<string, string> = {
    page: String(params.page || 1),
    pageSize: String(params.pageSize || 10),
  };
  if (params.search) q.search = params.search;
  if (params.sortBy) q.sortBy = params.sortBy;
  if (params.sortOrder) q.sortOrder = params.sortOrder;
  if (params.courseId) q.courseId = String(params.courseId);
  if (params.moduleId) q.moduleId = String(params.moduleId);
  if (params.topicId) q.topicId = String(params.topicId);
  if (params.type) q.type = String(params.type).toUpperCase();
  return q;
}

function mapUser(u: RawUser): User {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: mapRole(u.role),
    avatar: u.avatar || undefined,
    phone: u.phone || undefined,
    isActive: u.isActive ?? true,
    teacherProfileId: u.teacherProfileId || u.teacherProfile?.id,
    studentProfileId: u.studentProfileId || u.studentProfile?.id,
    createdAt: u.createdAt || new Date().toISOString(),
    updatedAt: u.updatedAt || u.createdAt || new Date().toISOString(),
  };
}

function mapTeacher(t: RawUser): Teacher {
  const profile = t.teacherProfile;
  const courseTeachers = profile?.courseTeachers || [];
  const studentsCount = courseTeachers.reduce(
    (sum, ct) => sum + (ct.course?._count?.enrollments || 0),
    0,
  );
  return {
    id: t.id,
    teacherProfileId: profile?.id,
    email: t.email,
    name: t.name,
    role: 'teacher',
    avatar: t.avatar || undefined,
    phone: t.phone || undefined,
    department: profile?.department || '',
    specialization: profile?.specialization || '',
    bio: profile?.bio || undefined,
    coursesCount: courseTeachers.length,
    studentsCount,
    isActive: t.isActive ?? true,
    createdAt: t.createdAt || '',
    updatedAt: t.updatedAt || t.createdAt || '',
  };
}

function mapStudent(s: RawUser): Student {
  const profile = s.studentProfile;
  const enrollments = profile?.enrollments || [];
  const completionRate =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + (e.completionRate || 0), 0) /
            enrollments.length,
        )
      : 0;
  return {
    id: s.id,
    studentProfileId: profile?.id,
    email: s.email,
    name: s.name,
    role: 'student',
    avatar: s.avatar || undefined,
    phone: s.phone || undefined,
    enrollmentNo: profile?.enrollmentNo || '',
    batch: profile?.batch || '',
    semester: profile?.semester ?? 0,
    department: profile?.department || '',
    coursesEnrolled: enrollments.length,
    completionRate,
    isActive: s.isActive ?? true,
    createdAt: s.createdAt || '',
    updatedAt: s.updatedAt || s.createdAt || '',
  };
}

function mapTopic(t: RawTopic, moduleId: string): CourseTopic {
  const progressStatus = mapProgressStatus(t.topicProgress?.[0]?.status);
  return {
    id: t.id,
    moduleId: t.moduleId || moduleId,
    title: t.title,
    description: t.description || '',
    order: t.order ?? 0,
    status: mapTopicStatus(t.status),
    teacherSummary: t.summary || undefined,
    completedDate: t.status === 'COMPLETED' ? formatDateOnly(t.updatedAt) : undefined,
    progressStatus,
    notes: (t.topicNotes || []).map((n) => ({
      id: n.id,
      topicId: n.topicId,
      content: n.content,
      authorId: n.authorId,
      authorName: n.author?.name || 'Instructor',
      createdAt: n.createdAt,
    })),
  };
}

function mapModule(m: RawModule, courseId: string): CourseModule {
  return {
    id: m.id,
    courseId: m.courseId || courseId,
    title: m.title,
    description: m.description || '',
    order: m.order ?? 0,
    topics: (m.topics || []).map((t) => mapTopic(t, m.id)),
  };
}

function mapCourse(c: RawCourse): Course {
  const modules = (c.modules || []).map((m) => mapModule(m, c.id));
  const lessons: Lesson[] = modules.flatMap((m) =>
    m.topics.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      type: 'topic' as const,
      duration: 'Self-paced',
      order: t.order,
      isCompleted: t.progressStatus === 'completed' || t.status === 'completed',
      sectionTitle: m.title,
      status: t.status,
      summary: t.teacherSummary,
      notes: t.notes,
    })),
  );
  const studentEnrollment = c.enrollments?.[0];
  return {
    id: c.id,
    title: c.title,
    description: c.description || '',
    thumbnail: c.thumbnail || '',
    category: c.category || '',
    duration: c.duration || '',
    modulesCount: c._count?.modules ?? modules.length,
    lessonsCount: lessons.length > 0 ? lessons.length : (c._count?.modules ?? 0),
    enrolledCount: c._count?.enrollments ?? 0,
    assignmentsCount: c._count?.assignments ?? 0,
    quizzesCount: c._count?.quizzes ?? 0,
    teacherId: c.courseTeachers?.[0]?.teacherId || '',
    teacherName: c.courseTeachers?.[0]?.teacher?.user?.name || '',
    status: ((c.status || 'DRAFT').toLowerCase() as Course['status']),
    lessons,
    modules,
    progress:
      studentEnrollment?.completionRate !== undefined && studentEnrollment?.completionRate !== null
        ? Math.round(studentEnrollment.completionRate)
        : undefined,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

function mapQuestion(q: RawQuizQuestion): QuizQuestion {
  return {
    id: q.id,
    question: q.question,
    options: parseJsonOptions(q.options),
    correctAnswer: q.correctAnswer,
    type: ((q.type || 'MULTIPLE_CHOICE') as QuestionType),
    marks: q.marks ?? 1,
    order: q.order ?? 0,
  };
}

function mapQuiz(q: RawQuiz): Quiz {
  const questions = (q.questions || []).map(mapQuestion);
  return {
    id: q.id,
    title: q.title,
    description: q.description || '',
    courseId: q.courseId,
    courseName: q.course?.title || '',
    totalQuestions: q._count?.questions ?? questions.length,
    duration: q.duration ?? 0,
    totalMarks: q.totalMarks ?? 0,
    passingMarks: q.passingMarks ?? 0,
    attemptsCount: q._count?.attempts ?? 0,
    questions,
    introduction: parseQuizIntro(q.introduction),
    createdAt: q.createdAt,
    updatedAt: q.updatedAt,
  };
}

function mapAssignment(a: RawAssignment): Assignment {
  return {
    id: a.id,
    title: a.title,
    description: a.description || '',
    courseId: a.courseId,
    courseName: a.course?.title || '',
    dueDate: formatDateOnly(a.dueDate),
    totalMarks: a.totalMarks ?? 100,
    status: ((a.status || 'DRAFT').toLowerCase() as AssignmentStatus),
    submissionsCount: a._count?.submissions ?? 0,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}

function mapEnrollment(e: RawEnrollment): Enrollment {
  return {
    id: e.id,
    studentId: e.studentId,
    studentName: e.student?.user?.name || e.student?.name || '',
    studentEmail: e.student?.user?.email || e.student?.email || '',
    studentEnrollmentNo: e.student?.enrollmentNo || '',
    courseId: e.courseId,
    courseName: e.course?.title || '',
    batchId: e.batchId || '',
    batchName: e.batch?.name || '',
    teacherName: e.course?.courseTeachers?.[0]?.teacher?.user?.name || '',
    status: ((e.status || 'ACTIVE').toLowerCase() as EnrollmentStatus),
    enrolledDate: formatDateOnly(e.enrolledAt),
    completionRate: Math.round(e.completionRate ?? 0),
    createdAt: e.enrolledAt,
    updatedAt: e.enrolledAt,
  };
}

function mapBatch(b: RawBatch): Batch {
  const courseIds = (b.batchCourses || []).map((bc) => bc.courseId);
  return {
    id: b.id,
    name: b.name,
    description: b.description || '',
    startDate: formatDateOnly(b.startDate),
    endDate: formatDateOnly(b.endDate),
    studentCount: b._count?.enrollments ?? 0,
    coursesCount: b._count?.batchCourses ?? courseIds.length,
    courseIds,
    status: ((b.status || 'UPCOMING').toLowerCase() as BatchStatus),
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  };
}

function mapCertificate(c: RawCertificate): Certificate {
  return {
    id: c.id,
    enrollmentId: c.enrollmentId,
    studentId: c.studentId,
    studentName: c.enrollment?.student?.user?.name || '',
    studentEmail: c.enrollment?.student?.user?.email || '',
    courseId: c.courseId,
    courseName: c.enrollment?.course?.title || '',
    issuedDate: formatDateOnly(c.issuedAt),
    certificateNo: c.certificateNo,
    grade: c.grade || '—',
  };
}

// ─── Auth ────────────────────────────────────────────────────────
export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  const res = await api.post('/api/auth/login', { email, password });
  const data = extractData<{ accessToken: string; refreshToken: string; user: RawUser }>(res);
  return {
    user: mapUser(data.user),
    token: data.accessToken,
    refreshToken: data.refreshToken,
  };
}

export async function logoutApi(refreshToken: string): Promise<void> {
  await api.post('/api/auth/logout', { refreshToken });
}

export async function getMeApi(): Promise<User> {
  const res = await api.get('/api/auth/me');
  return mapUser(extractData<RawUser>(res));
}

export async function updateMeApi(input: { name?: string; phone?: string; avatar?: string }): Promise<User> {
  const res = await api.patch('/api/auth/me', input);
  return mapUser(extractData<RawUser>(res));
}

export async function changePasswordApi(currentPassword: string, newPassword: string): Promise<void> {
  await api.post('/api/auth/change-password', { currentPassword, newPassword });
}

export async function forgotPasswordApi(email: string): Promise<{ message: string }> {
  const res = await api.post('/api/auth/forgot-password', { email });
  return extractData<{ message: string }>(res);
}

export async function resetPasswordApi(token: string, newPassword: string): Promise<void> {
  await api.post('/api/auth/reset-password', { token, newPassword });
}

// ─── Teachers ────────────────────────────────────────────────────
export async function getTeachers(params: TableParams): Promise<PaginatedResponse<Teacher>> {
  const res = await api.get('/api/teachers', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawUser>>(res);
  return { ...data, data: (data.data || []).map(mapTeacher) };
}

export async function getTeacherById(id: string): Promise<Teacher> {
  const res = await api.get(`/api/teachers/${id}`);
  return mapTeacher(extractData<RawUser>(res));
}

export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  const payload = {
    name: input.name,
    email: input.email,
    password: input.password,
    ...(input.phone ? { phone: input.phone } : {}),
    ...(input.department ? { department: input.department } : {}),
    ...(input.specialization ? { specialization: input.specialization } : {}),
    ...(input.bio ? { bio: input.bio } : {}),
  };
  const res = await api.post('/api/teachers', payload);
  return mapTeacher(extractData<RawUser>(res));
}

export async function updateTeacher(id: string, input: UpdateTeacherInput): Promise<Teacher> {
  const res = await api.patch(`/api/teachers/${id}`, input);
  return mapTeacher(extractData<RawUser>(res));
}

export async function deleteTeacher(id: string): Promise<void> {
  await api.delete(`/api/teachers/${id}`);
}

// ─── Students ────────────────────────────────────────────────────
export async function getStudents(params: TableParams): Promise<PaginatedResponse<Student>> {
  const res = await api.get('/api/students', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawUser>>(res);
  return { ...data, data: (data.data || []).map(mapStudent) };
}

export async function getStudentById(id: string): Promise<Student> {
  const res = await api.get(`/api/students/${id}`);
  return mapStudent(extractData<RawUser>(res));
}

export async function createStudent(input: CreateStudentInput): Promise<Student> {
  const payload = {
    name: input.name,
    email: input.email,
    password: input.password,
    ...(input.phone ? { phone: input.phone } : {}),
    ...(input.enrollmentNo ? { enrollmentNo: input.enrollmentNo } : {}),
    ...(input.batch ? { batch: input.batch } : {}),
    ...(input.semester ? { semester: Number(input.semester) } : {}),
    ...(input.department ? { department: input.department } : {}),
  };
  const res = await api.post('/api/students', payload);
  return mapStudent(extractData<RawUser>(res));
}

export async function updateStudent(id: string, input: UpdateStudentInput): Promise<Student> {
  const payload: UpdateStudentInput = {};
  if (input.name !== undefined) payload.name = input.name;
  if (input.phone !== undefined) payload.phone = input.phone;
  if (input.isActive !== undefined) payload.isActive = input.isActive;
  if (input.enrollmentNo !== undefined) payload.enrollmentNo = input.enrollmentNo;
  if (input.batch !== undefined) payload.batch = input.batch;
  if (input.semester !== undefined) payload.semester = Number(input.semester);
  if (input.department !== undefined) payload.department = input.department;
  const res = await api.patch(`/api/students/${id}`, payload);
  return mapStudent(extractData<RawUser>(res));
}

export async function deleteStudent(id: string): Promise<void> {
  await api.delete(`/api/students/${id}`);
}

// ─── Courses ─────────────────────────────────────────────────────
export async function getCourses(params: TableParams): Promise<PaginatedResponse<Course>> {
  const res = await api.get('/api/courses', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawCourse>>(res);
  return { ...data, data: (data.data || []).map(mapCourse) };
}

export async function getCourseById(id: string): Promise<Course> {
  const res = await api.get(`/api/courses/${id}`);
  return mapCourse(extractData<RawCourse>(res));
}

export async function createCourse(input: CreateCourseInput): Promise<Course> {
  const payload = {
    title: input.title,
    ...(input.description ? { description: input.description } : {}),
    ...(input.category ? { category: input.category } : {}),
    ...(input.duration ? { duration: input.duration } : {}),
    ...(input.thumbnail ? { thumbnail: input.thumbnail } : {}),
    ...(input.status ? { status: input.status.toUpperCase() } : {}),
  };
  const res = await api.post('/api/courses', payload);
  return mapCourse(extractData<RawCourse>(res));
}

export async function updateCourse(id: string, input: UpdateCourseInput): Promise<Course> {
  const payload = {
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.category !== undefined ? { category: input.category } : {}),
    ...(input.duration !== undefined ? { duration: input.duration } : {}),
    ...(input.thumbnail !== undefined ? { thumbnail: input.thumbnail } : {}),
    ...(input.status !== undefined ? { status: input.status.toUpperCase() } : {}),
    ...(input.teacherId !== undefined ? { teacherId: input.teacherId } : {}),
  };
  const res = await api.patch(`/api/courses/${id}`, payload);
  return mapCourse(extractData<RawCourse>(res));
}

export async function deleteCourse(id: string): Promise<void> {
  await api.delete(`/api/courses/${id}`);
}

export async function assignTeacherToCourse(courseId: string, teacherProfileId: string): Promise<void> {
  await api.post(`/api/courses/${courseId}/assign-teacher`, { teacherId: teacherProfileId });
}

// ─── Course Modules & Topics ─────────────────────────────────────
export async function getCourseModules(courseId: string): Promise<CourseModule[]> {
  const res = await api.get(`/api/courses/${courseId}/modules`);
  const data = extractData<RawModule[]>(res);
  return (Array.isArray(data) ? data : []).map((m) => mapModule(m, courseId));
}

export async function createModule(courseId: string, input: { title: string; description?: string; order?: number }): Promise<CourseModule> {
  const res = await api.post(`/api/courses/${courseId}/modules`, input);
  return mapModule(extractData<RawModule>(res), courseId);
}

export async function updateModule(id: string, input: { title?: string; description?: string; order?: number }): Promise<CourseModule> {
  const res = await api.patch(`/api/modules/${id}`, input);
  return mapModule(extractData<RawModule>(res), '');
}

export async function deleteModule(id: string): Promise<void> {
  await api.delete(`/api/modules/${id}`);
}

export async function createTopic(moduleId: string, input: { title: string; description?: string; order?: number }): Promise<CourseTopic> {
  const res = await api.post(`/api/modules/${moduleId}/topics`, input);
  return mapTopic(extractData<RawTopic>(res), moduleId);
}

export async function updateTopic(id: string, input: { title?: string; description?: string; order?: number }): Promise<CourseTopic> {
  const res = await api.patch(`/api/topics/${id}`, input);
  return mapTopic(extractData<RawTopic>(res), '');
}

export async function updateTopicStatus(topicId: string, status: TopicStatus, summary?: string): Promise<void> {
  await api.patch(`/api/topics/${topicId}/status`, {
    status: status.toUpperCase(),
    ...(summary !== undefined ? { summary } : {}),
  });
}

export async function updateTopicProgress(topicId: string, status: ProgressStatus): Promise<void> {
  await api.patch(`/api/topics/${topicId}/progress`, { status: status.toUpperCase() });
}

export async function getTopicNotesByTopic(topicId: string): Promise<TopicNote[]> {
  const res = await api.get(`/api/topics/${topicId}/notes`);
  const data = extractData<RawTopicNote[]>(res);
  return (Array.isArray(data) ? data : []).map((n) => ({
    id: n.id,
    topicId: n.topicId,
    content: n.content,
    authorId: n.authorId,
    authorName: n.author?.name || 'Instructor',
    createdAt: n.createdAt,
  }));
}

export async function addTopicNote(topicId: string, content: string): Promise<TopicNote> {
  const res = await api.post(`/api/topics/${topicId}/notes`, { content });
  const n = extractData<RawTopicNote>(res);
  return {
    id: n.id,
    topicId: n.topicId,
    content: n.content,
    authorId: n.authorId,
    authorName: n.author?.name || 'Instructor',
    createdAt: n.createdAt,
  };
}

// ─── Study Materials ─────────────────────────────────────────────
export async function getStudyMaterials(
  params: TableParams & { courseId?: string; moduleId?: string; topicId?: string; type?: string },
): Promise<PaginatedResponse<StudyMaterial>> {
  const res = await api.get('/api/study-materials', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawMaterial>>(res);
  return {
    ...data,
    data: (data.data || []).map((m) => ({
      id: m.id,
      courseId: m.courseId,
      courseName: m.course?.title || '',
      moduleId: m.moduleId || undefined,
      topicId: m.topicId || undefined,
      topicTitle: m.topic?.title,
      title: m.title,
      type: mapMaterialType(m.type),
      fileUrl: m.fileUrl,
      fileSizeBytes: m.fileSize ?? undefined,
      fileSize: formatBytes(m.fileSize),
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    })),
  };
}

export async function createStudyMaterial(input: CreateMaterialInput): Promise<void> {
  await api.post('/api/study-materials', {
    courseId: input.courseId,
    ...(input.moduleId ? { moduleId: input.moduleId } : {}),
    ...(input.topicId ? { topicId: input.topicId } : {}),
    title: input.title,
    type: input.type.toUpperCase(),
    fileUrl: input.fileUrl,
    ...(input.fileSize ? { fileSize: input.fileSize } : {}),
  });
}

export async function deleteStudyMaterial(id: string): Promise<void> {
  await api.delete(`/api/study-materials/${id}`);
}

export async function getMaterialDownloadUrl(id: string): Promise<string> {
  const res = await api.get(`/api/study-materials/${id}/download`);
  const data = extractData<{ url: string }>(res);
  return data.url;
}

// ─── Assignments ─────────────────────────────────────────────────
export async function getAssignments(
  params: TableParams & { courseId?: string },
): Promise<PaginatedResponse<Assignment>> {
  const res = await api.get('/api/assignments', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawAssignment>>(res);
  return { ...data, data: (data.data || []).map(mapAssignment) };
}

export async function createAssignment(input: CreateAssignmentInput): Promise<Assignment> {
  const payload = {
    courseId: input.courseId,
    title: input.title,
    ...(input.description ? { description: input.description } : {}),
    ...(input.dueDate ? { dueDate: input.dueDate } : {}),
    ...(input.totalMarks !== undefined ? { totalMarks: Number(input.totalMarks) } : {}),
    ...(input.status ? { status: input.status.toUpperCase() } : {}),
  };
  const res = await api.post('/api/assignments', payload);
  return mapAssignment(extractData<RawAssignment>(res));
}

export async function updateAssignment(id: string, input: Partial<CreateAssignmentInput>): Promise<Assignment> {
  const payload = {
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.dueDate ? { dueDate: input.dueDate } : {}),
    ...(input.totalMarks !== undefined ? { totalMarks: Number(input.totalMarks) } : {}),
    ...(input.status ? { status: input.status.toUpperCase() } : {}),
  };
  const res = await api.patch(`/api/assignments/${id}`, payload);
  return mapAssignment(extractData<RawAssignment>(res));
}

export async function deleteAssignment(id: string): Promise<void> {
  await api.delete(`/api/assignments/${id}`);
}

export async function submitAssignment(id: string, input: { content?: string; fileUrl?: string }): Promise<void> {
  await api.post(`/api/assignments/${id}/submit`, input);
}

export async function getAssignmentSubmissions(assignmentId: string): Promise<AssignmentSubmission[]> {
  const res = await api.get(`/api/assignments/${assignmentId}/submissions`);
  const data = extractData<RawSubmission[]>(res);
  return (Array.isArray(data) ? data : []).map((s) => ({
    id: s.id,
    assignmentId: s.assignmentId,
    studentId: s.studentId,
    studentName: s.student?.user?.name || 'Student',
    studentEmail: s.student?.user?.email || '',
    submittedAt: s.submittedAt,
    gradedAt: s.gradedAt || undefined,
    fileUrl: s.fileUrl || undefined,
    content: s.content || undefined,
    marks: s.marks ?? undefined,
    feedback: s.feedback || undefined,
    status: ((s.status || 'SUBMITTED').toLowerCase() as SubmissionStatus),
  }));
}

export async function gradeSubmission(submissionId: string, marks: number, feedback?: string): Promise<void> {
  await api.patch(`/api/submissions/${submissionId}/grade`, {
    marks: Number(marks),
    ...(feedback !== undefined ? { feedback } : {}),
  });
}

// ─── Quizzes ─────────────────────────────────────────────────────
export async function getQuizzes(
  params: TableParams & { courseId?: string },
): Promise<PaginatedResponse<Quiz>> {
  const res = await api.get('/api/quizzes', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawQuiz>>(res);
  return { ...data, data: (data.data || []).map(mapQuiz) };
}

export async function getQuizById(id: string): Promise<Quiz> {
  const res = await api.get(`/api/quizzes/${id}`);
  return mapQuiz(extractData<RawQuiz>(res));
}

export async function createQuiz(input: CreateQuizInput): Promise<Quiz> {
  const res = await api.post('/api/quizzes', input);
  return mapQuiz(extractData<RawQuiz>(res));
}

export async function updateQuiz(
  id: string,
  input: {
    title?: string;
    description?: string;
    duration?: number;
    totalMarks?: number;
    passingMarks?: number;
    questions?: CreateQuizInput['questions'];
  },
): Promise<Quiz> {
  const payload = {
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.duration !== undefined ? { duration: Number(input.duration) } : {}),
    ...(input.totalMarks !== undefined ? { totalMarks: Number(input.totalMarks) } : {}),
    ...(input.passingMarks !== undefined ? { passingMarks: Number(input.passingMarks) } : {}),
    ...(input.questions !== undefined ? { questions: input.questions } : {}),
  };
  const res = await api.patch(`/api/quizzes/${id}`, payload);
  return mapQuiz(extractData<RawQuiz>(res));
}

export async function deleteQuiz(id: string): Promise<void> {
  await api.delete(`/api/quizzes/${id}`);
}

export async function startQuizAttempt(quizId: string): Promise<{ attempt: QuizAttempt; questions: QuizQuestion[] }> {
  const res = await api.post(`/api/quizzes/${quizId}/start`);
  const data = extractData<{ attempt: RawQuizAttempt; questions: RawQuizQuestion[] }>(res);
  return {
    attempt: {
      id: data.attempt.id,
      quizId: data.attempt.quizId,
      studentId: data.attempt.studentId,
      score: data.attempt.score ?? null,
      timeTaken: data.attempt.timeTaken ?? null,
      startedAt: data.attempt.startedAt,
      status: data.attempt.status,
      createdAt: data.attempt.createdAt,
    },
    questions: (data.questions || []).map(mapQuestion),
  };
}

export async function submitQuizAttempt(quizId: string, answers: Record<string, string>): Promise<QuizAttempt> {
  const res = await api.post(`/api/quizzes/${quizId}/submit`, { answers });
  const a = extractData<RawQuizAttempt>(res);
  return {
    id: a.id,
    quizId: a.quizId,
    studentId: a.studentId,
    score: a.score ?? 0,
    timeTaken: a.timeTaken ?? null,
    startedAt: a.startedAt,
    status: a.status,
    answers: a.answers ?? null,
    createdAt: a.createdAt,
  };
}

export async function getQuizAttempts(quizId: string): Promise<QuizAttempt[]> {
  const res = await api.get(`/api/quizzes/${quizId}/attempts`);
  const data = extractData<RawQuizAttempt[]>(res);
  return (Array.isArray(data) ? data : []).map((a) => ({
    id: a.id,
    quizId: a.quizId,
    studentId: a.studentId,
    studentName: a.student?.user?.name || 'Student',
    studentEmail: a.student?.user?.email || '',
    score: a.score ?? null,
    timeTaken: a.timeTaken ?? null,
    startedAt: a.startedAt,
    status: a.status,
    createdAt: a.createdAt,
  }));
}

export async function getQuizMyAttempts(quizId: string): Promise<QuizAttempt[]> {
  const res = await api.get(`/api/quizzes/${quizId}/my-attempts`);
  const data = extractData<RawQuizAttempt[]>(res);
  return (Array.isArray(data) ? data : []).map((a) => ({
    id: a.id,
    quizId: a.quizId,
    studentId: a.studentId,
    score: a.score ?? null,
    timeTaken: a.timeTaken ?? null,
    startedAt: a.startedAt,
    status: a.status,
    createdAt: a.createdAt,
  }));
}

// ─── Attendance ──────────────────────────────────────────────────
export async function markAttendance(input: MarkAttendanceInput): Promise<void> {
  await api.post('/api/attendance/mark', {
    courseId: input.courseId,
    date: input.date,
    entries: input.entries.map((e) => ({
      studentId: e.studentId,
      status: e.status.toUpperCase(),
      ...(e.remarks ? { remarks: e.remarks } : {}),
    })),
  });
}

export async function getAttendanceRecords(params: {
  courseId?: string;
  studentId?: string;
  date?: string;
}): Promise<AttendanceRecord[]> {
  const q: Record<string, string> = {};
  if (params.courseId) q.courseId = params.courseId;
  if (params.studentId) q.studentId = params.studentId;
  if (params.date) q.date = params.date;
  const res = await api.get('/api/attendance', { params: q });
  const data = extractData<RawAttendanceRecord[]>(res);
  return (Array.isArray(data) ? data : []).map((r) => ({
    id: r.id,
    courseId: r.courseId,
    courseName: r.course?.title || '',
    studentId: r.studentId,
    studentName: r.student?.user?.name || '',
    date: formatDateOnly(r.date),
    status: r.status.toLowerCase() as AttendanceStatus,
    remarks: r.remarks || undefined,
    createdAt: r.createdAt,
  }));
}

export async function getAttendanceSummary(studentProfileId: string): Promise<AttendanceSummaryItem[]> {
  const res = await api.get(`/api/attendance/summary/${studentProfileId}`);
  const data = extractData<AttendanceSummaryItem[]>(res);
  return Array.isArray(data) ? data : [];
}

// ─── Certificates ────────────────────────────────────────────────
export async function getCertificates(
  params?: TableParams & { studentId?: string },
): Promise<PaginatedResponse<Certificate>> {
  const q: Record<string, string> = {};
  if (params?.studentId) q.studentId = params.studentId;
  const res = await api.get('/api/certificates', { params: q });
  const raw = extractData<RawCertificate[]>(res);
  const certs = (Array.isArray(raw) ? raw : []).map(mapCertificate);
  const pageSize = params?.pageSize || 20;
  return {
    data: certs,
    total: certs.length,
    page: params?.page || 1,
    pageSize,
    totalPages: Math.max(1, Math.ceil(certs.length / pageSize)),
  };
}

export async function createCertificate(input: CreateCertificateInput): Promise<Certificate> {
  const res = await api.post('/api/certificates', input);
  return mapCertificate(extractData<RawCertificate>(res));
}

export async function downloadCertificate(id: string): Promise<Certificate> {
  const res = await api.get(`/api/certificates/${id}/download`);
  return mapCertificate(extractData<RawCertificate>(res));
}

export async function deleteCertificate(id: string): Promise<void> {
  await api.delete(`/api/certificates/${id}`);
}

// ─── Notifications / Announcements ──────────────────────────────
export async function getAnnouncements(): Promise<Announcement[]> {
  const res = await api.get('/api/notifications');
  const data = extractData<RawNotification[]>(res);
  return (Array.isArray(data) ? data : []).map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    authorId: n.authorId,
    authorName: n.author?.name || 'System',
    authorRole: mapRole(n.author?.role),
    priority: ((n.priority || 'MEDIUM').toLowerCase() as Announcement['priority']),
    isRead: Boolean(n.isRead),
    createdAt: formatDateOnly(n.createdAt),
    updatedAt: n.createdAt,
  }));
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`/api/notifications/${id}/read`);
}

export async function createNotification(input: {
  title: string;
  message: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  targetRole?: 'SUPER_ADMIN' | 'TEACHER' | 'STUDENT';
}): Promise<void> {
  await api.post('/api/notifications', input);
}

// ─── Dashboard Stats & Charts ────────────────────────────────────
export async function getDashboardStats(): Promise<DashboardStats> {
  const res = await api.get('/api/dashboard/stats');
  const data = extractData<Partial<DashboardStats>>(res);
  return {
    totalTeachers: data.totalTeachers ?? 0,
    totalStudents: data.totalStudents ?? 0,
    totalCourses: data.totalCourses ?? 0,
    activeAssignments: data.activeAssignments ?? data.pendingAssignments ?? 0,
    totalEnrollments: data.totalEnrollments ?? data.enrolledCourses ?? 0,
    activeBatches: data.activeBatches ?? 0,
    pendingSubmissions: data.pendingSubmissions ?? 0,
    enrolledCourses: data.enrolledCourses ?? 0,
    completedCourses: data.completedCourses ?? 0,
    pendingAssignments: data.pendingAssignments ?? 0,
    quizAttempts: data.quizAttempts ?? 0,
    certificatesCount: data.certificatesCount ?? 0,
    attendanceRate: data.attendanceRate ?? 0,
  };
}

export async function getDashboardCharts(): Promise<DashboardCharts> {
  const res = await api.get('/api/dashboard/charts');
  const data = extractData<Partial<DashboardCharts>>(res);
  return {
    enrollmentsByMonth: data.enrollmentsByMonth || [],
    coursesByStatus: data.coursesByStatus || [],
    courseCompletion: data.courseCompletion || [],
    courseDistribution: data.courseDistribution || [],
    courseEnrollments: data.courseEnrollments || [],
  };
}

// ─── Enrollments ─────────────────────────────────────────────────
export async function getEnrollments(
  params: TableParams & { courseId?: string },
): Promise<PaginatedResponse<Enrollment>> {
  const res = await api.get('/api/enrollments', { params: toQueryParams({ ...params }) });
  const data = extractData<RawPaginated<RawEnrollment>>(res);
  return { ...data, data: (data.data || []).map(mapEnrollment) };
}

export async function getCourseEnrollments(courseId: string): Promise<Enrollment[]> {
  const res = await api.get(`/api/enrollments/course/${courseId}`);
  const data = extractData<RawEnrollment[]>(res);
  return (Array.isArray(data) ? data : []).map(mapEnrollment);
}

export async function createEnrollment(input: CreateEnrollmentInput): Promise<Enrollment> {
  const payload = {
    studentId: input.studentId,
    courseId: input.courseId,
    ...(input.batchId ? { batchId: input.batchId } : {}),
  };
  const res = await api.post('/api/enrollments', payload);
  return mapEnrollment(extractData<RawEnrollment>(res));
}

export async function getEnrollmentById(id: string): Promise<Enrollment> {
  const res = await api.get(`/api/enrollments/${id}`);
  return mapEnrollment(extractData<RawEnrollment>(res));
}

export async function updateEnrollment(id: string, input: UpdateEnrollmentInput): Promise<Enrollment> {
  const payload: Record<string, unknown> = {};
  if (input.status) payload.status = input.status.toUpperCase();
  if (input.completionRate !== undefined && !Number.isNaN(input.completionRate)) {
    payload.completionRate = Number(input.completionRate);
  }
  const res = await api.patch(`/api/enrollments/${id}`, payload);
  return mapEnrollment(extractData<RawEnrollment>(res));
}

export async function deleteEnrollment(id: string): Promise<void> {
  await api.delete(`/api/enrollments/${id}`);
}

// ─── Batches ─────────────────────────────────────────────────────
export async function getBatches(): Promise<Batch[]> {
  const res = await api.get('/api/batches', { params: { page: 1, pageSize: 100 } });
  const data = extractData<RawPaginated<RawBatch>>(res);
  const batches = data?.data || [];
  return (Array.isArray(batches) ? batches : []).map(mapBatch);
}

export async function createBatch(input: CreateBatchInput): Promise<Batch> {
  const payload = {
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    ...(input.startDate ? { startDate: input.startDate } : {}),
    ...(input.endDate ? { endDate: input.endDate } : {}),
    ...(input.status ? { status: input.status.toUpperCase() } : {}),
  };
  const res = await api.post('/api/batches', payload);
  return mapBatch(extractData<RawBatch>(res));
}

export async function updateBatch(id: string, input: UpdateBatchInput): Promise<Batch> {
  const payload = {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.startDate !== undefined ? { startDate: input.startDate } : {}),
    ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
    ...(input.status !== undefined ? { status: input.status.toUpperCase() } : {}),
  };
  const res = await api.patch(`/api/batches/${id}`, payload);
  return mapBatch(extractData<RawBatch>(res));
}

export async function deleteBatch(id: string): Promise<void> {
  await api.delete(`/api/batches/${id}`);
}

// ─── Admin Archive ───────────────────────────────────────────────
export async function getAdminArchive(): Promise<AdminArchive> {
  const res = await api.get('/api/admin/archive');
  return extractData<AdminArchive>(res);
}

export async function permanentlyDeleteArchivedRecord(
  type: ArchivedRecordType,
  id: string,
): Promise<void> {
  await api.delete(`/api/admin/archive/${type}/${id}`);
}

export async function restoreArchivedRecord(
  type: ArchivedRecordType,
  id: string,
): Promise<void> {
  await api.post(`/api/admin/archive/${type}/${id}/restore`);
}
