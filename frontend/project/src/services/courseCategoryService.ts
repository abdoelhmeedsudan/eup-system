import apiClient from "./apiClient";

interface CourseCategoryResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: CourseCategory | CourseCategoryListResponse;
}

interface CourseCategory {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

interface CourseCategoryListResponse {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: CourseCategory[];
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
  getAll: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
  }): Promise<CourseCategoryListResponse> => {
    const response = await apiClient.get<CourseCategoryResponse>("/CourseCategory", { params }) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseCategoryListResponse;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // GET /api/CourseCategory/{id} - Get by ID
  getById: async (id: string): Promise<CourseCategory> => {
    const response = await apiClient.get<CourseCategoryResponse>(`/CourseCategory/${id}`) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseCategory;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // POST /api/CourseCategory - Create
  create: async (data: CourseCategoryDTO): Promise<CourseCategory> => {
    const response = await apiClient.post<CourseCategoryResponse>("/CourseCategory", data) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseCategory;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  // PUT /api/CourseCategory/{id} - Update
  update: async (id: string, data: CourseCategoryDTO): Promise<CourseCategory> => {
    const response = await apiClient.put<CourseCategoryResponse>(`/CourseCategory/${id}`, data) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseCategory;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  // DELETE /api/CourseCategory/{id} - Delete
  delete: async (id: string): Promise<void> => {
    const response = await apiClient.delete<CourseCategoryResponse>(`/CourseCategory/${id}`) as any;
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { CourseCategory };
