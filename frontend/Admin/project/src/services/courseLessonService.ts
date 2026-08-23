import apiClient from "./apiClient";

interface CourseLessonResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: CourseLesson | CourseLessonListResponse;
}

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

interface CourseLessonListResponse {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: CourseLesson[];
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
  }): Promise<CourseLessonListResponse> => {
    const response = await apiClient.get<CourseLessonResponse>("/CourseLesson", { params }) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseLessonListResponse;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<CourseLesson> => {
    const response = await apiClient.get<CourseLessonResponse>(`/CourseLesson/${id}`) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseLesson;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  create: async (data: CourseLessonDTO): Promise<CourseLesson> => {
    const response = await apiClient.post<CourseLessonResponse>("/CourseLesson", data) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseLesson;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  update: async (id: string, data: CourseLessonDTO): Promise<CourseLesson> => {
    const response = await apiClient.put<CourseLessonResponse>(`/CourseLesson/${id}`, data) as any;
    if (response.succeeded && response.data) {
      return response.data as CourseLesson;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  delete: async (id: string): Promise<void> => {
    try {
      const response = await apiClient.delete<CourseLessonResponse>(`/CourseLesson/${id}`) as any;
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

export type { CourseLesson };
