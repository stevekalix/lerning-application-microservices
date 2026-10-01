export interface Course {
  id: number;
  title: string;
  description: string;
  instructor: string;
  instructorAvatar?: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  duration: string;
  totalLessons: number;
  rating: number;
  totalStudents: number;
  language: string;
  lastUpdated: string;
  price?: number;
  thumbnail?: string;
  tags?: string[];
  curriculum?: CourseModule[];
}

export interface CourseModule {
  id: number;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: number;
  title: string;
  duration: string;
  type: 'VIDEO' | 'QUIZ' | 'READING';
  isPreview?: boolean;
  videoUrl?: string;
}

export interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  enrolledAt: string;
  status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
}

export interface Progress {
  courseId: number;
  completedLessons: number[];
  completionPercentage: number;
  lastAccessed?: string;
  currentLessonId?: number;
}

export interface DashboardStats {
  enrolledCourses: number;
  completedCourses: number;
  learningHours: number;
  currentStreak: number;
}
