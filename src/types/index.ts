// ============================================================
// Core Types for Academic Internship LMS — V2
// ============================================================

// --- Roles ---
export type UserRole = 'super_admin' | 'teacher' | 'student';

// --- Enums ---
export type TopicStatus = 'completed' | 'in_progress' | 'upcoming' | 'locked';
export type MaterialType = 'pdf' | 'doc' | 'ppt' | 'zip' | 'ebook' | 'link';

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
}

// --- Auth ---
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

// --- Teacher ---
export interface Teacher extends User {
  role: 'teacher';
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
  phone: string;
  department: string;
  specialization: string;
  bio?: string;
}

// --- Student ---
export interface Student extends User {
  role: 'student';
  enrollmentNo: string;
  batch: string;
  semester: number;
  department: string;
  assignedTeacherId: string;
  assignedTeacherName: string;
  assignedCourseIds: string[];
  coursesEnrolled: number;
  completionRate: number;
}

export interface CreateStudentInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  enrollmentNo: string;
  batch: string;
  semester: number;
  department: string;
  assignedTeacherId: string;
  assignedCourseIds: string[];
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
  homework?: string;
  teacherRemarks?: string;
}

export interface TopicProgress {
  id: string;
  topicId: string;
  studentId: string;
  status: TopicStatus;
  completedDate?: string;
  viewedAt?: string;
}

export interface TopicNote {
  id: string;
  topicId: string;
  topicTitle: string;
  courseId: string;
  teacherId: string;
  type: 'summary' | 'class_note' | 'homework' | 'preview';
  content: string;
  createdAt: string;
}

// --- Study Material ---
export interface StudyMaterial extends BaseEntity {
  courseId: string;
  courseName: string;
  moduleId: string;
  moduleName: string;
  topicId?: string;
  topicTitle?: string;
  title: string;
  description: string;
  type: MaterialType;
  fileUrl: string;
  fileSize: string;
  uploadedBy: string;
  uploadedByName: string;
  downloadCount: number;
}

export interface CreateMaterialInput {
  courseId: string;
  moduleId: string;
  topicId?: string;
  title: string;
  description: string;
  type: MaterialType;
  fileUrl: string;
  fileSize: string;
}

// --- Course ---
export interface Course extends BaseEntity {
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  duration: string;
  lessonsCount: number;
  enrolledCount: number;
  teacherId: string;
  teacherName: string;
  status: 'draft' | 'published' | 'archived';
  lessons: Lesson[];
  modules: CourseModule[];
  progress?: number; // student-specific
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'pdf' | 'article' | 'quiz';
  duration: string;
  videoUrl?: string;
  pdfUrl?: string;
  content?: string;
  order: number;
  isCompleted?: boolean;
  sectionTitle: string;
}

export interface CreateCourseInput {
  title: string;
  description: string;
  category: string;
  duration: string;
  thumbnail?: string;
}

// --- Assignment ---
export interface Assignment extends BaseEntity {
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  teacherId: string;
  teacherName: string;
  dueDate: string;
  totalMarks: number;
  status: 'active' | 'closed' | 'draft';
  submissionsCount: number;
  attachmentUrl?: string;
}

export interface AssignmentSubmission extends BaseEntity {
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  fileUrl: string;
  marks?: number;
  feedback?: string;
  status: 'submitted' | 'graded' | 'late' | 'pending';
}

export interface CreateAssignmentInput {
  title: string;
  description: string;
  courseId: string;
  dueDate: string;
  totalMarks: number;
  attachmentUrl?: string;
}

// --- Quiz ---
export interface QuizIntroduction {
  topicSummary: string;
  learningObjectives: string[];
  keyPoints: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
}

export interface Quiz extends BaseEntity {
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  teacherId: string;
  totalQuestions: number;
  duration: number; // minutes
  totalMarks: number;
  passingMarks: number;
  status: 'draft' | 'active' | 'closed';
  attemptsCount: number;
  questions: QuizQuestion[];
  introduction: QuizIntroduction;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  marks: number;
}

export interface QuizAttempt extends BaseEntity {
  quizId: string;
  quizTitle: string;
  studentId: string;
  studentName: string;
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  timeTaken: number; // minutes
  answers: { questionId: string; selectedAnswer: number; isCorrect: boolean }[];
}

export interface CreateQuizInput {
  title: string;
  description: string;
  courseId: string;
  duration: number;
  passingMarks: number;
  questions: Omit<QuizQuestion, 'id'>[];
  introduction: QuizIntroduction;
}

// --- Attendance ---
export interface AttendanceRecord extends BaseEntity {
  studentId: string;
  studentName: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  courseId: string;
  courseName: string;
  markedBy: string;
}

export interface AttendanceSummary {
  studentId: string;
  totalClasses: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

// --- Certificate ---
export interface Certificate extends BaseEntity {
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  issuedDate: string;
  certificateNo: string;
  grade: string;
  downloadUrl: string;
}

// --- Enrollment ---
export interface Enrollment extends BaseEntity {
  studentId: string;
  studentName: string;
  studentEnrollmentNo: string;
  courseId: string;
  courseName: string;
  batchId: string;
  batchName: string;
  teacherId: string;
  teacherName: string;
  status: 'active' | 'completed' | 'dropped';
  enrolledDate: string;
  completionRate: number;
}

export interface CreateEnrollmentInput {
  studentId: string;
  courseId: string;
  batchId: string;
}

// --- Batch ---
export interface Batch extends BaseEntity {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  studentCount: number;
  courseIds: string[];
  status: 'active' | 'upcoming' | 'completed';
}

export interface CreateBatchInput {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  courseIds: string[];
}

// --- Analytics ---
export interface DashboardStats {
  totalTeachers: number;
  totalStudents: number;
  totalCourses: number;
  activeAssignments: number;
  completionRate: number;
  averageScore: number;
  totalEnrollments?: number;
  activeBatches?: number;
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

// --- Announcement ---
export interface Announcement extends BaseEntity {
  title: string;
  message: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  priority: 'low' | 'medium' | 'high';
  isRead?: boolean;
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

// --- Navigation ---
export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
}
