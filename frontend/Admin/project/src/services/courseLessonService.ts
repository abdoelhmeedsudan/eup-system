import { api } from "./apiClient";
import type { ApiEnvelope, PagedList } from "../types/api";

interface CourseLesson {
  id: string;
  sectionId: string;
  titleAr: string;
  titleEn: string;
  contentType: number;
  contentAr: string;
  contentEn: string;
  contentUrl: string;
  durationMinutes: number;
  order: number;
  isFreePreview: boolean;
}

export interface CourseLessonDTO {
  sectionId: string;
  titleAr: string;
  titleEn: string;
  contentType: number;
  contentAr: string;
  contentEn: string;
  contentUrl: string;
  durationMinutes: number;
  order: number;
  isFreePreview: boolean;
}

export const courseLessonService = {
  getAll: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    sectionId?: string;
    contentType?: number;
  }): Promise<PagedList<CourseLesson>> => {
    const response = await api.get<ApiEnvelope<PagedList<CourseLesson>>>("/CourseLesson", { params });
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<CourseLesson> => {
    const response = await api.get<ApiEnvelope<CourseLesson>>(`/CourseLesson/${id}`);
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  create: async (data: CourseLessonDTO): Promise<CourseLesson> => {
    const response = await api.post<ApiEnvelope<CourseLesson>>("/CourseLesson", data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  // UpdateCourseLessonCommandHandler looks the entity up by the body's `id`, not the URL segment.
  update: async (id: string, data: CourseLessonDTO): Promise<CourseLesson> => {
    const response = await api.put<ApiEnvelope<CourseLesson>>(`/CourseLesson/${id}`, { ...data, id });
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<null>>(`/CourseLesson/${id}`);
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { CourseLesson };
