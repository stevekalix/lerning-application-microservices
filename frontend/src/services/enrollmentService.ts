import api from './api';
import type { Enrollment } from '../types/course';

const enrollmentService = {
  async enrollInCourse(courseId: number): Promise<Enrollment> {
    const response = await api.post<Enrollment>('/enrollments', { courseId });
    return response.data;
  },

  async getMyEnrollments(): Promise<Enrollment[]> {
    const response = await api.get<Enrollment[]>('/enrollments/my');
    return response.data;
  },

  async isEnrolled(courseId: number): Promise<boolean> {
    try {
      const enrollments = await enrollmentService.getMyEnrollments();
      return enrollments.some((e) => e.courseId === courseId);
    } catch {
      return false;
    }
  },
};

export default enrollmentService;
