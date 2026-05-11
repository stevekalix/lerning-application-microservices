import api from "./api";

const courseService = {
  async list() {
    const response = await api.get("/courses");
    return response.data;
  },
  async getById(courseId) {
    const response = await api.get(`/courses/${courseId}`);
    return response.data;
  }
};

export default courseService;

