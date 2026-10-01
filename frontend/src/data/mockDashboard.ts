import type { DashboardStats } from '../types/course';

export const mockDashboardStats: DashboardStats = {
  enrolledCourses: 4,
  completedCourses: 1,
  learningHours: 47,
  currentStreak: 7,
};

export const mockWeeklyHours = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 1.8 },
  { day: 'Wed', hours: 3.2 },
  { day: 'Thu', hours: 0.5 },
  { day: 'Fri', hours: 2.0 },
  { day: 'Sat', hours: 4.1 },
  { day: 'Sun', hours: 1.3 },
];

export const mockRecentActivity = [
  {
    id: 1,
    type: 'lesson_completed',
    message: 'Completed "REST APIs with Spring"',
    course: 'Spring Boot Microservices',
    time: '2 hours ago',
  },
  {
    id: 2,
    type: 'enrolled',
    message: 'Enrolled in "React Development Masterclass"',
    course: 'React Development',
    time: '1 day ago',
  },
  {
    id: 3,
    type: 'achievement',
    message: 'Earned "7-Day Streak" badge',
    course: '',
    time: '2 days ago',
  },
  {
    id: 4,
    type: 'lesson_completed',
    message: 'Completed "Eureka Server Setup"',
    course: 'Spring Boot Microservices',
    time: '3 days ago',
  },
];

export const mockAdminStats = {
  totalStudents: 1247,
  totalCourses: 24,
  activeEnrollments: 3891,
  completionRate: 68,
  revenueThisMonth: 0,
  newStudentsThisWeek: 87,
};

export const mockAdminActivity = [
  { id: 1, type: 'student_registered', message: 'New student registered: Anjali Mehta', time: '5 min ago' },
  { id: 2, type: 'enrollment', message: 'Student enrolled in Spring Boot Microservices', time: '12 min ago' },
  { id: 3, type: 'course_updated', message: 'Course updated: Java Full Stack Development', time: '1 hour ago' },
  { id: 4, type: 'student_registered', message: 'New student registered: Vikram Nair', time: '2 hours ago' },
  { id: 5, type: 'completion', message: 'Student completed: DevOps Fundamentals', time: '3 hours ago' },
];
