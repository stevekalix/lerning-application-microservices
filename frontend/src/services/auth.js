import api from "./api";

const TOKEN_KEY = "lms_token";

const auth = {
  async login(credentials) {
    const response = await api.post("/auth/login", credentials);
    localStorage.setItem(TOKEN_KEY, response.data.token);
    return response.data;
  },
  async register(payload) {
    const response = await api.post("/auth/register", payload);
    return response.data;
  },
  logout() {
    localStorage.removeItem(TOKEN_KEY);
  },
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  isAuthenticated() {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  }
};

export default auth;

