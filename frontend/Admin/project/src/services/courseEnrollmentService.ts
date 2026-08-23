import { api } from "./apiClient";
import type { ApiEnvelope, PagedList } from "../types/api";

interface CourseEnrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: number;
  progressPercent: number;
  completedOn: string | null;
  paymentId: string | null;
}

export const courseEnrollmentService = {
  getAll: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    courseId?: string;
    studentId?: string;
    status?: number;
  }): Promise<PagedList<CourseEnrollment>> => {
    const response = await api.get<ApiEnvelope<PagedList<CourseEnrollment>>>("/CourseEnrollment", { params });
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<CourseEnrollment> => {
    const response = await api.get<ApiEnvelope<CourseEnrollment>>(`/CourseEnrollment/${id}`);
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // PUT /api/CourseEnrollment/{id} - the backend's UpdateCourseEnrollmentDto requires the full object
  // (additionalProperties: false), so callers must pass every field, not just the one being changed.
  update: async (id: string, data: CourseEnrollment): Promise<CourseEnrollment> => {
    const response = await api.put<ApiEnvelope<CourseEnrollment>>(`/CourseEnrollment/${id}`, data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },
};

export type { CourseEnrollment };
