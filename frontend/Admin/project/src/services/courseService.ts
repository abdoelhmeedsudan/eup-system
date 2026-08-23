import { api } from "./apiClient";
import type { ApiEnvelope, PagedList } from "../types/api";

interface Course {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  categoryId: string;
  level: number;
  price: number;
  currency: string;
  coverImageUrl: string;
  promoVideoUrl: string;
  estimatedDurationMinutes: number;
  status: number;
  instructorId: string;
  averageRating: number;
  ratingsCount: number;
  enrollmentsCount: number;
}

// NOTE: as of 2026-08-23, CreateCourseCommandHandler always overwrites InstructorId with the
// logged-in user's own id, and UpdateCourseCommandHandler never reads it from the body at all.
// Sending a real instructorId here currently has NO effect on the saved course — this was a
// deliberate choice (documented in README.md) to expose the field in the UI anyway.
export interface CourseDTO {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  categoryId: string;
  level: number;
  price: number;
  currency: string;
  coverImageUrl: string;
  promoVideoUrl: string;
  estimatedDurationMinutes: number;
  status: number;
  instructorId: string;
}

export const courseService = {
  // GET /api/Course - List with pagination
  getAll: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    categoryId?: string;
    status?: number;
    level?: number;
  }): Promise<PagedList<Course>> => {
    const response = await api.get<ApiEnvelope<PagedList<Course>>>("/Course", { params });
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // GET /api/Course/{id} - Get by ID
  getById: async (id: string): Promise<Course> => {
    const response = await api.get<ApiEnvelope<Course>>(`/Course/${id}`);
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // POST /api/Course - Create
  create: async (data: CourseDTO): Promise<Course> => {
    const response = await api.post<ApiEnvelope<Course>>("/Course", data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  // PUT /api/Course/{id} - Update
  // The backend's UpdateCourseCommandHandler looks the entity up by the body's `id`, not the URL
  // segment, so it must be included explicitly here even though callers only pass the DTO fields.
  update: async (id: string, data: CourseDTO): Promise<Course> => {
    const response = await api.put<ApiEnvelope<Course>>(`/Course/${id}`, { ...data, id });
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  // DELETE /api/Course/{id} - Delete
  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<null>>(`/Course/${id}`);
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { Course };
