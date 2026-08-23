import { api } from "./apiClient";
import type { ApiEnvelope, PagedList } from "../types/api";

interface CourseRating {
  id: string;
  courseId: string;
  studentId: string;
  studentName: string;
  rating: number;
  comment: string;
  createdOn: string;
}

export const courseRatingService = {
  getByCourseId: async (
    courseId: string,
    params?: {
      pageNumber?: number;
      pageSize?: number;
    }
  ): Promise<PagedList<CourseRating>> => {
    const response = await api.get<ApiEnvelope<PagedList<CourseRating>>>(`/CourseRating/course/${courseId}`, {
      params,
    });

    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل التقييمات");
  },
};

export type { CourseRating };
