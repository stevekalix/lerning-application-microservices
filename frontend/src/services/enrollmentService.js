import api from "./api";

const enrollmentService = {
  async enroll(courseId) {
    const response = await api.post("/enrollments", { courseId });
    return response.data;
  },
  async updateProgress(enrollmentId, progress) {
    const response = await api.patch(`/enrollments/${enrollmentId}/progress`, {
      progress
    });
    return response.data;
  }
};

export default enrollmentService;

