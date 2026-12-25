// ============================================================
// Core Types for Academic Internship LMS — Aligned with NestJS Backend
// ============================================================

// --- Roles ---
export type UserRole = 'super_admin' | 'teacher' | 'student';

// --- Enums (aligned with Prisma enums, lowercase for UI) ---
export type TopicStatus = 'locked' | 'unlocked' | 'completed';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';
export type MaterialType = 'pdf' | 'video' | 'presentation' | 'document' | 'archive' | 'image';
export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type SubmissionStatus = 'pending' | 'submitted' | 'graded' | 'late';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type EnrollmentStatus = 'active' | 'completed' | 'dropped' | 'suspended';
export type BatchStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';
export type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER';

// --- Base ---
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// --- User ---
export interface User extends BaseEntity {
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  teacherProfileId?: string;
  studentProfileId?: string;
}

// --- Auth ---
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

// --- Teacher ---
export interface Teacher extends User {
  role: 'teacher';
  teacherProfileId?: string;
  department: string;
  specialization: string;
  bio?: string;
  coursesCount: number;
  studentsCount: number;
}

export interface CreateTeacherInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
  specialization?: string;
  bio?: string;
}

export interface UpdateTeacherInput {
  name?: string;
  phone?: string;
  isActive?: boolean;
  department?: string;
  specialization?: string;
  bio?: string;
}

// --- Student ---
export interface Student extends User {
  role: 'student';
  studentProfileId?: string;
  enrollmentNo: string;
  batch: string;
  semester: number;
  department: string;
  assignedTeacherId?: string;
  assignedTeacherName?: string;
  assignedCourseIds?: string[];
  coursesEnrolled: number;
  completionRate: number;
}

export interface CreateStudentInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
  enrollmentNo?: string;
  batch?: string;
  semester?: number;
  department?: string;
}

export interface UpdateStudentInput {
  name?: string;
  phone?: string;
  isActive?: boolean;
  enrollmentNo?: string;
  batch?: string;
  semester?: number;
  department?: string;
}

// --- Course Module & Topic ---
export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  topics: CourseTopic[];
}

export interface CourseTopic {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  order: number;
  status: TopicStatus;
  completedDate?: string;
  teacherSummary?: string;
  progressStatus?: ProgressStatus;
  notes?: TopicNote[];
}

export interface TopicNote {
  id: string;
  topicId: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

// --- Study Material ---
export interface StudyMaterial extends BaseEntity {
  courseId: string;
  courseName: string;
  moduleId?: string;
  topicId?: string;
  topicTitle?: string;
  title: string;
  type: MaterialType;
  fileUrl: string;
  fileSizeBytes?: number;
  fileSize: string;
}

export interface CreateMaterialInput {
  courseId: string;
  moduleId?: string;
  topicId?: string;
  title: string;
  type: MaterialType;
  fileUrl: string;
  fileSize?: number;
}

// --- Course ---
export interface Course extends BaseEntity {
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  duration: string;
  modulesCount: number;
  lessonsCount: number;
  enrolledCount: number;
  assignmentsCount: number;
  quizzesCount: number;
  teacherId: string;
  teacherName: string;
  status: 'draft' | 'published' | 'archived';
  lessons: Lesson[];
  modules: CourseModule[];
  progress?: number;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  type: 'topic';
  duration: string;
  order: number;
  isCompleted: boolean;
  sectionTitle: string;
  status: TopicStatus;
  summary?: string;
  notes?: TopicNote[];
}

export interface CreateCourseInput {
  title: string;
  description?: string;
  category?: string;
  duration?: string;
  thumbnail?: string;
  status?: 'draft' | 'published' | 'archived';
}

export interface UpdateCourseInput extends Partial<CreateCourseInput> {
  teacherId?: string;
}

// --- Assignment ---
export interface Assignment extends BaseEntity {
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  dueDate: string;
  totalMarks: number;
  status: AssignmentStatus;
  submissionsCount: number;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  submittedAt: string;
  gradedAt?: string;
  fileUrl?: string;
  content?: string;
  marks?: number;
  feedback?: string;
  status: SubmissionStatus;
}

export interface CreateAssignmentInput {
  title: string;
  description?: string;
  courseId: string;
  dueDate?: string;
  totalMarks?: number;
  status?: AssignmentStatus;
}

// --- Quiz ---
export interface QuizIntroduction {
  topicSummary?: string;
  learningObjectives?: string[];
  keyPoints?: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime?: string;
}

export interface Quiz extends BaseEntity {
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  totalQuestions: number;
  duration: number;
  totalMarks: number;
  passingMarks: number;
  attemptsCount: number;
  questions: QuizQuestion[];
  introduction?: QuizIntroduction | null;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer?: string;
  type: QuestionType;
  marks: number;
  order: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  score: number | null;
  timeTaken: number | null;
  startedAt: string;
  status: 'IN_PROGRESS' | 'COMPLETED';
  answers?: Record<string, string> | null;
  createdAt: string;
}

export interface CreateQuizInput {
  title: string;
  description?: string;
  courseId: string;
  duration?: number;
  totalMarks?: number;
  passingMarks?: number;
  introduction?: QuizIntroduction;
  questions?: {
    question: string;
    options?: string[];
    correctAnswer: string;
    type?: QuestionType;
    marks?: number;
    order?: number;
  }[];
}

// --- Attendance ---
export interface AttendanceRecord {
  id: string;
  courseId: string;
  courseName: string;
  studentId: string;
  studentName: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
  createdAt: string;
}

export interface AttendanceSummaryItem {
  course: { id: string; title: string };
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export interface MarkAttendanceInput {
  courseId: string;
  date: string;
  entries: {
    studentId: string;
    status: AttendanceStatus;
    remarks?: string;
  }[];
}

// --- Certificate ---
export interface Certificate {
  id: string;
  enrollmentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseName: string;
  issuedDate: string;
  certificateNo: string;
  grade: string;
}

export interface CreateCertificateInput {
  enrollmentId: string;
  studentId: string;
  courseId: string;
  grade?: string;
}

// --- Enrollment ---
export interface Enrollment extends BaseEntity {
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentEnrollmentNo: string;
  courseId: string;
  courseName: string;
  batchId: string;
  batchName: string;
  teacherName: string;
  status: EnrollmentStatus;
  enrolledDate: string;
  completionRate: number;
}

export interface CreateEnrollmentInput {
  studentId: string;
  courseId: string;
  batchId?: string;
}

export interface UpdateEnrollmentInput {
  status?: EnrollmentStatus;
  completionRate?: number;
}

// --- Batch ---
export interface Batch extends BaseEntity {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  studentCount: number;
  coursesCount: number;
  courseIds: string[];
  status: BatchStatus;
}

export interface CreateBatchInput {
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status?: BatchStatus;
}

export interface UpdateBatchInput {
  name?: string;
  description?: string;
  startDate?: string | null;
  endDate?: string | null;
  status?: BatchStatus;
}

export type ArchivedRecordType = 'teacher' | 'student' | 'course';

export interface ArchivedRecord {
  id: string;
  name: string;
  detail: string;
  archivedAt: string;
}

export interface AdminArchive {
  teachers: ArchivedRecord[];
  students: ArchivedRecord[];
  courses: ArchivedRecord[];
}

// --- Analytics ---
export interface DashboardStats {
  totalTeachers: number;
  totalStudents: number;
  totalCourses: number;
  activeAssignments: number;
  totalEnrollments: number;
  activeBatches: number;
  pendingSubmissions: number;
  enrolledCourses: number;
  completedCourses: number;
  pendingAssignments: number;
  quizAttempts: number;
  certificatesCount: number;
  attendanceRate: number;
}

export interface DashboardCharts {
  enrollmentsByMonth: { name: string; students: number }[];
  coursesByStatus: { status: string; _count: number }[];
  courseCompletion: { name: string; completed: number; inProgress: number }[];
  courseDistribution: { name: string; value: number }[];
  courseEnrollments: { course: string; students: number }[];
}

// --- Announcement / Notification ---
export interface Announcement extends BaseEntity {
  title: string;
  message: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isRead: boolean;
}

// --- API ---
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TableParams {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, string>;
}
