import api from './api';
import type { Course } from '../types/course';
import { mockCourses } from '../data/mockCourses';

const USE_MOCK = false; // Set to true when backend is unavailable

const courseService = {
  async getAllCourses(): Promise<Course[]> {
    if (USE_MOCK) return mockCourses;
    try {
      const response = await api.get<Course[]>('/courses');
      return response.data;
    } catch {
      return mockCourses; // Fallback to mock
    }
  },

  async getCourseById(id: number): Promise<Course> {
    if (USE_MOCK) {
      const course = mockCourses.find((c) => c.id === id);
      if (!course) throw new Error('Course not found');
      return course;
    }
    try {
      const response = await api.get<Course>(`/courses/${id}`);
      return response.data;
    } catch {
      const course = mockCourses.find((c) => c.id === id);
      if (!course) throw new Error('Course not found');
      return course;
    }
  },

  async searchCourses(query: string): Promise<Course[]> {
    if (USE_MOCK) {
      return mockCourses.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase())
      );
    }
    try {
      const response = await api.get<Course[]>(`/courses/search?q=${encodeURIComponent(query)}`);
      return response.data;
    } catch {
      return mockCourses.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase())
      );
    }
  },
};

export default courseService;
