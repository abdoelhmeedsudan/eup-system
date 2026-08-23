import apiClient from "./apiClient";

interface CourseSectionResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: CourseSection | CourseSectionListResponse;
}

interface CourseSection {
  id: string;
  courseId: string;
  titleAr: string;
  titleEn: string;
  order: number;
}

interface CourseSectionListResponse {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: CourseSection[];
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
  }): Promise<CourseSectionListResponse> => {
    const response = await apiClient.get<CourseSectionResponse>("/CourseSection", { params }) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseSectionListResponse;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<CourseSection> => {
    const response = await apiClient.get<CourseSectionResponse>(`/CourseSection/${id}`) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseSection;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  create: async (data: CourseSectionDTO): Promise<CourseSection> => {
    const response = await apiClient.post<CourseSectionResponse>("/CourseSection", data) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseSection;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  update: async (id: string, data: CourseSectionDTO): Promise<CourseSection> => {
    const response = await apiClient.put<CourseSectionResponse>(`/CourseSection/${id}`, data) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseSection;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  delete: async (id: string): Promise<void> => {
    try {
      const response = await apiClient.delete<CourseSectionResponse>(`/CourseSection/${id}`) as any;
      if (!response.succeeded) {
        const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
        throw new Error(errorMessage);
      }
    } catch (err: any) {
      if (err instanceof Error) throw err;
      const errorMessage = err?.errors?.join(", ") || err?.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { CourseSection };
