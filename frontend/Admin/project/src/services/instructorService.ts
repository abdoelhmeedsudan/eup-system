import { api } from "./apiClient";
import type { ApiEnvelope, PagedList, PaginationParams } from "../types/api";

interface Instructor {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  specializationId: string | null;
  role: string;
}

export interface CreateInstructorDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  bio?: string;
  profileImageUrl?: string;
}

export const instructorService = {
  // GET /api/Instructor - List with pagination + search
  getAll: async (params?: PaginationParams): Promise<PagedList<Instructor>> => {
    const response = await api.get<ApiEnvelope<PagedList<Instructor>>>("/Instructor", { params });
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل المدرّسين");
  },

  // POST /api/Instructor - Create
  create: async (data: CreateInstructorDTO): Promise<Instructor> => {
    const response = await api.post<ApiEnvelope<Instructor>>("/Instructor", data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء إنشاء المدرّس";
    throw new Error(errorMessage);
  },

  // DELETE /api/Instructor/{id} - Delete (blocked server-side if the instructor has courses)
  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<boolean>>(`/Instructor/${id}`);
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء حذف المدرّس";
      throw new Error(errorMessage);
    }
  },
};

export type { Instructor };
