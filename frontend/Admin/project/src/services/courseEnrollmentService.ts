import apiClient from "./apiClient";

interface CourseEnrollmentResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: CourseEnrollment | CourseEnrollmentListResponse;
}

interface CourseEnrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: number;
  progressPercent: number;
  completedOn: string | null;
  paymentId: string | null;
}

interface CourseEnrollmentListResponse {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: CourseEnrollment[];
}

export const courseEnrollmentService = {
  getAll: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    courseId?: string;
    studentId?: string;
    status?: number;
  }): Promise<CourseEnrollmentListResponse> => {
    const response = await apiClient.get<CourseEnrollmentResponse>("/CourseEnrollment", { params }) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseEnrollmentListResponse;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<CourseEnrollment> => {
    const response = await apiClient.get<CourseEnrollmentResponse>(`/CourseEnrollment/${id}`) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseEnrollment;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },
};

export type { CourseEnrollment };
