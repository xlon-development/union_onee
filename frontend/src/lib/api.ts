import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3020/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await api.post('/auth/refresh', { refresh_token: refreshToken });
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;

          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch {
        // Refresh failed, redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: { email: string; password: string; full_name: string; cpf?: string; role?: string }) =>
    api.post('/auth/register', data),

  logout: () => api.post('/auth/logout'),

  getMe: () => api.get('/auth/me'),

  updateProfile: (data: { full_name?: string; phone?: string }) =>
    api.patch('/auth/me', data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword }),
};

// Enrollment API
export const enrollmentApi = {
  getDistributors: (params?: { state_code?: string; page?: number; limit?: number }) =>
    api.get('/enrollment/distributors', { params }),

  getSchools: (params?: { state_code?: string; city?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/enrollment/schools', { params }),

  getStudentProfile: () => api.get('/enrollment/students/me'),

  enrollStudent: (data: { user_id: string; school_id: string; teacher_id?: string; grade_level: string }) =>
    api.post('/enrollment/students', data),

  getMunicipalities: (params?: { state_code?: string; distributor_id?: string; page?: number; limit?: number }) =>
    api.get('/enrollment/municipalities', { params }),

  // Teacher endpoints
  getTeacherProfile: () => api.get('/enrollment/teachers/me'),
  getTeacherClasses: () => api.get('/enrollment/teachers/me/classes'),
  getTeacherClassDetails: (classId: string) => api.get(`/enrollment/teachers/me/classes/${classId}`),
  getTeacherClassStudents: (classId: string) => api.get(`/enrollment/teachers/me/classes/${classId}/students`),
  getTeacherStudents: () => api.get('/enrollment/teachers/me/students'),

  // Coordinator endpoints
  getCoordinatorProfile: () => api.get('/enrollment/coordinators/me'),
  getCoordinatorSchools: (params?: { page?: number; limit?: number }) =>
    api.get('/enrollment/coordinators/me/schools', { params }),
  getCoordinatorTeachers: () => api.get('/enrollment/coordinators/me/teachers'),

  // Articulator endpoints
  getArticulatorProfile: () => api.get('/enrollment/articulators/me'),
  getArticulatorSchools: (params?: { page?: number; limit?: number }) =>
    api.get('/enrollment/articulators/me/schools', { params }),

  // Distributor admin endpoints
  getDistributorAdminProfile: () => api.get('/enrollment/distributors/me'),
  getDistributorMunicipalities: () => api.get('/enrollment/distributors/me/municipalities'),
  getDistributorSchools: (params?: { page?: number; limit?: number }) =>
    api.get('/enrollment/distributors/me/schools', { params }),

  // Enrollment requests (teacher workflow)
  getStudentEnrollmentRequests: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/enrollment/teachers/me/enrollment-requests', { params }),
  approveStudentEnrollment: (requestId: string) =>
    api.post(`/enrollment/enrollment-requests/${requestId}/approve`),
  rejectStudentEnrollment: (requestId: string, reason?: string) =>
    api.post(`/enrollment/enrollment-requests/${requestId}/reject`, { reason }),

  // School enrollment requests (coordinator workflow)
  getSchoolEnrollmentRequests: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/enrollment/coordinators/me/school-requests', { params }),
  approveSchoolEnrollment: (requestId: string) =>
    api.post(`/enrollment/school-requests/${requestId}/approve`),
  rejectSchoolEnrollment: (requestId: string, reason?: string) =>
    api.post(`/enrollment/school-requests/${requestId}/reject`, { reason }),
};

// Assessment API
export const assessmentApi = {
  getAvailableExams: () => api.get('/assessment/exams/available'),

  getExam: (id: string) => api.get(`/assessment/exams/${id}`),

  startExam: (id: string) => api.get(`/assessment/exams/${id}/start`),

  saveDraft: (examId: string, submissionId: string, answers: Record<string, unknown>) =>
    api.post(`/assessment/exams/${examId}/draft?submission_id=${submissionId}`, { answers }),

  submitExam: (examId: string, submissionId: string, answers: Record<string, unknown>) =>
    api.post(`/assessment/exams/${examId}/submit?submission_id=${submissionId}`, { answers }),

  getResults: (examId: string, submissionId: string) =>
    api.get(`/assessment/exams/${examId}/results?submission_id=${submissionId}`),

  getMySubmissions: () => api.get('/assessment/submissions/me'),
};

// Pedagogy API
export const pedagogyApi = {
  getLearningPaths: (gradeLevel?: string) =>
    api.get('/pedagogy/paths', { params: { grade_level: gradeLevel } }),

  getLearningPath: (id: string) => api.get(`/pedagogy/paths/${id}`),

  getContent: (id: string) => api.get(`/pedagogy/contents/${id}`),

  startContent: (id: string) => api.post(`/pedagogy/contents/${id}/start`),

  completeContent: (id: string, data?: { score?: number; time_spent_sec?: number }) =>
    api.post(`/pedagogy/contents/${id}/complete`, data),

  getProgress: (pathId?: string) =>
    api.get('/pedagogy/progress', { params: { path_id: pathId } }),

  getHelpers: (params?: { category?: string; search?: string }) =>
    api.get('/pedagogy/helpers', { params }),

  saveVideoProgress: (contentId: string, position: number, duration: number) =>
    api.post(`/pedagogy/contents/${contentId}/video-progress`, { position, duration }),

  getVideoProgress: (contentId: string) =>
    api.get(`/pedagogy/contents/${contentId}/video-progress`),
};

// Analytics API
export const analyticsApi = {
  getDashboard: (params?: { state_code?: string; distributor_id?: string }) =>
    api.get('/analytics/dashboard', { params }),

  getStateSummary: () => api.get('/analytics/dashboard/states'),

  getDistributorSummary: (distributorId?: string) =>
    api.get('/analytics/dashboard/distributors', { params: { distributor_id: distributorId } }),

  getStudentRanking: (params?: { state_code?: string; school_id?: string; grade_level?: string; limit?: number }) =>
    api.get('/analytics/rankings/students', { params }),

  getSchoolRanking: (params?: { state_code?: string; limit?: number }) =>
    api.get('/analytics/rankings/schools', { params }),

  getRealtime: () => api.get('/analytics/realtime'),

  // Teacher report
  getTeacherReport: () => api.get('/analytics/teachers/me/report'),

  // Coordinator report
  getCoordinatorReport: () => api.get('/analytics/coordinators/me/report'),

  // Articulator reports
  getArticulatorReport: () => api.get('/analytics/articulators/me/report'),
  getArticulatorActivities: () => api.get('/analytics/articulators/me/activities'),

  // Distributor reports
  getDistributorReport: () => api.get('/analytics/distributors/me/report'),
  getDistributorEnergy: () => api.get('/analytics/distributors/me/energy'),
};
