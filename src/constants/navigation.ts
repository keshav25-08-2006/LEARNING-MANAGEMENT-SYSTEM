import {
  LayoutDashboard, Users, GraduationCap, BookOpen, FileText,
  BarChart3, Settings, ClipboardList, CalendarCheck, HelpCircle,
  Award, UserCircle, PlayCircle, FolderOpen, Map, Layers, Package,
  Archive as ArchiveIcon,
} from 'lucide-react';

export const ADMIN_NAV = [
  { title: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { title: 'Teachers', href: '/admin/teachers', icon: Users },
  { title: 'Students', href: '/admin/students', icon: GraduationCap },
  { title: 'Enrollments', href: '/admin/enrollments', icon: ClipboardList },
  { title: 'Courses', href: '/admin/courses', icon: BookOpen },
  { title: 'Batches', href: '/admin/batches', icon: Package },
  { title: 'Archive', href: '/admin/archive', icon: ArchiveIcon },
  { title: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { title: 'Settings', href: '/admin/settings', icon: Settings },
];

export const TEACHER_NAV = [
  { title: 'Dashboard', href: '/teacher', icon: LayoutDashboard },
  { title: 'My Students', href: '/teacher/students', icon: GraduationCap },
  { title: 'Courses', href: '/teacher/courses', icon: BookOpen },
  { title: 'Study Materials', href: '/teacher/materials', icon: FolderOpen },
  { title: 'Topic Progress', href: '/teacher/topics', icon: Layers },
  { title: 'Assignments', href: '/teacher/assignments', icon: FileText },
  { title: 'Quizzes', href: '/teacher/quizzes', icon: HelpCircle },
  { title: 'Attendance', href: '/teacher/attendance', icon: CalendarCheck },
  { title: 'Certificates', href: '/teacher/certificates', icon: Award },
];

export const STUDENT_NAV = [
  { title: 'Dashboard', href: '/student', icon: LayoutDashboard },
  { title: 'My Courses', href: '/student/courses', icon: PlayCircle },
  { title: 'Study Materials', href: '/student/materials', icon: FolderOpen },
  { title: 'Roadmap', href: '/student/roadmap', icon: Map },
  { title: 'Assignments', href: '/student/assignments', icon: ClipboardList },
  { title: 'Quizzes', href: '/student/quizzes', icon: HelpCircle },
  { title: 'Attendance', href: '/student/attendance', icon: CalendarCheck },
  { title: 'Certificates', href: '/student/certificates', icon: Award },
  { title: 'Profile', href: '/student/profile', icon: UserCircle },
];

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  teacher: 'Teacher',
  student: 'Student',
} as const;

export const ROLE_COLORS = {
  super_admin: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
  teacher: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  student: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
} as const;

export const DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics',
  'Mechanical', 'Civil', 'Electrical',
] as const;

export const BATCHES = ['2024-A', '2024-B', '2025-A', '2025-B'] as const;

export const COURSE_CATEGORIES = [
  'Web Development', 'Mobile Development', 'Data Science',
  'Machine Learning', 'Cloud Computing', 'DevOps', 'UI/UX Design', 'Cybersecurity',
] as const;
