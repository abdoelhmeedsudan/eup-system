import { api } from "./apiClient";
import type { ApiEnvelope, PagedList, PaginationParams } from "../types/api";

interface CourseCategory {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface CourseCategoryDTO {
  code: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export const courseCategoryService = {
  // GET /api/CourseCategory - List with pagination
  getAll: async (params?: PaginationParams): Promise<PagedList<CourseCategory>> => {
    const response = await api.get<ApiEnvelope<PagedList<CourseCategory>>>("/CourseCategory", { params });
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // GET /api/CourseCategory/{id} - Get by ID
  getById: async (id: string): Promise<CourseCategory> => {
    const response = await api.get<ApiEnvelope<CourseCategory>>(`/CourseCategory/${id}`);
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // POST /api/CourseCategory - Create
  create: async (data: CourseCategoryDTO): Promise<CourseCategory> => {
    const response = await api.post<ApiEnvelope<CourseCategory>>("/CourseCategory", data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  // PUT /api/CourseCategory/{id} - Update
  // UpdateCourseCategoryCommandHandler looks the entity up by the body's `id`, not the URL segment.
  update: async (id: string, data: CourseCategoryDTO): Promise<CourseCategory> => {
    const response = await api.put<ApiEnvelope<CourseCategory>>(`/CourseCategory/${id}`, { ...data, id });
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  // DELETE /api/CourseCategory/{id} - Delete
  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<null>>(`/CourseCategory/${id}`);
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { CourseCategory };
