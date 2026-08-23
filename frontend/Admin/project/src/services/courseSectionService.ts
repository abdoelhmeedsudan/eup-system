import { api } from "./apiClient";
import type { ApiEnvelope, PagedList } from "../types/api";

interface CourseSection {
  id: string;
  courseId: string;
  titleAr: string;
  titleEn: string;
  order: number;
}

export interface CourseSectionDTO {
  courseId: string;
  titleAr: string;
  titleEn: string;
  order: number;
}

export const courseSectionService = {
  getAll: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    courseId?: string;
  }): Promise<PagedList<CourseSection>> => {
    const response = await api.get<ApiEnvelope<PagedList<CourseSection>>>("/CourseSection", { params });
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<CourseSection> => {
    const response = await api.get<ApiEnvelope<CourseSection>>(`/CourseSection/${id}`);
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  create: async (data: CourseSectionDTO): Promise<CourseSection> => {
    const response = await api.post<ApiEnvelope<CourseSection>>("/CourseSection", data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  // UpdateCourseSectionCommandHandler looks the entity up by the body's `id`, not the URL segment.
  update: async (id: string, data: CourseSectionDTO): Promise<CourseSection> => {
    const response = await api.put<ApiEnvelope<CourseSection>>(`/CourseSection/${id}`, { ...data, id });
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<null>>(`/CourseSection/${id}`);
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { CourseSection };
