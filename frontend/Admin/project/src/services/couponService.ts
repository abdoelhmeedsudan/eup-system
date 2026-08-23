import { api } from "./apiClient";
import type { ApiEnvelope } from "../types/api";

interface Coupon {
  id: string;
  code: string;
  discountType: number;
  value: number;
  expireOn: string | null;
  isActive: boolean;
}

export interface CouponListResult {
  items: Coupon[];
  totalCount: number;
}

export interface CouponDTO {
  code: string;
  discountType: number;
  value: number;
  expireOn: string | null;
  isActive: boolean;
}

export const couponService = {
  getAll: async (params?: {
    searchTerm?: string;
    isActive?: boolean;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<CouponListResult> => {
    const response = await api.get<ApiEnvelope<Coupon[]>>("/Coupon", { params });
    if (response.succeeded && response.data) {
      const items = Array.isArray(response.data) ? response.data : [];
      return { items, totalCount: items.length };
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<Coupon> => {
    const response = await api.get<ApiEnvelope<Coupon>>(`/Coupon/${id}`);
    if (response.succeeded && response.data) {
      return response.data;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  create: async (data: CouponDTO): Promise<Coupon> => {
    const response = await api.post<ApiEnvelope<Coupon>>("/Coupon", data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الإنشاء";
    throw new Error(errorMessage);
  },

  update: async (id: string, data: CouponDTO): Promise<Coupon> => {
    const response = await api.put<ApiEnvelope<Coupon>>(`/Coupon/${id}`, data);
    if (response.succeeded && response.data) {
      return response.data;
    }
    const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء التحديث";
    throw new Error(errorMessage);
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<null>>(`/Coupon/${id}`);
    if (!response.succeeded) {
      const errorMessage = response.errors?.join(", ") || response.message || "حدث خطأ أثناء الحذف";
      throw new Error(errorMessage);
    }
  },
};

export type { Coupon };
