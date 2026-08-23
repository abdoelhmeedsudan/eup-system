import apiClient from "./apiClient";

interface CourseResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: Course | CourseListResponse;
}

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

interface CourseListResponse {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: Course[];
}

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
  }): Promise<CourseListResponse> => {
    const response = await apiClient.get<CourseResponse>("/Course", { params }) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseListResponse;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // GET /api/Course/{id} - Get by ID
  getById: async (id: string): Promise<Course> => {
    const response = await apiClient.get<CourseResponse>(`/Course/${id}`) as any;
    if (response.succeeded && response.data) {
      return response.data as Course;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  // POST /api/Course - Create
  create: async (data: CourseDTO): Promise<Course> => {
    const response = await apiClient.post<CourseResponse>("/Course", data) as any;
    if (response.succeeded && response.data) {
      return response.data as Course;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  // PUT /api/Course/{id} - Update
  update: async (id: string, data: CourseDTO): Promise<Course> => {
    const response = await apiClient.put<CourseResponse>(`/Course/${id}`, data) as any;
    if (response.succeeded && response.data) {
      return response.data as Course;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  // DELETE /api/Course/{id} - Delete
  delete: async (id: string): Promise<void> => {
    const response = await apiClient.delete<CourseResponse>(`/Course/${id}`) as any;
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { Course };
