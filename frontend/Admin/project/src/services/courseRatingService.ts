import apiClient from "./apiClient";

interface CourseRatingResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: CourseRatingListResponse;
}

interface CourseRating {
  id: string;
  courseId: string;
  studentId: string;
  studentName: string;
  rating: number;
  comment: string;
  createdOn: string;
}

interface CourseRatingListResponse {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: CourseRating[];
}

export const courseRatingService = {
  getByCourseId: async (
    courseId: string,
    params?: {
      pageNumber?: number;
      pageSize?: number;
    }
  ): Promise<CourseRatingListResponse> => {
    const response = await apiClient.get<CourseRatingResponse>(
      `/CourseRating/course/${courseId}`,
      { params }
    ) as any;

    if (response.succeeded && response.data) {
      return response.data as CourseRatingListResponse;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل التقييمات");
  },
};

export type { CourseRating };
