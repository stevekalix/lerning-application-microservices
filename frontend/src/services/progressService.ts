import api from './api';
import type { Progress } from '../types/course';

const progressService = {
  async getCourseProgress(courseId: number): Promise<Progress> {
    const response = await api.get<Progress>(`/progress/${courseId}`);
    return response.data;
  },

  async markLessonComplete(courseId: number, lessonId: number): Promise<void> {
    await api.post(`/progress/${courseId}/lessons/${lessonId}/complete`);
  },

  async getAllProgress(): Promise<Progress[]> {
    const response = await api.get<Progress[]>('/progress/my');
    return response.data;
  },
};

export default progressService;
