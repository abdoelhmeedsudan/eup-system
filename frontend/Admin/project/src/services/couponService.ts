import apiClient from "./apiClient";

interface CouponResponse {
  httpStatusCode: number;
  succeeded: boolean;
  message: string | null;
  errors: string[] | null;
  modelErrors: any;
  data: Coupon | Coupon[];
}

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

function extractErrorMessage(err: any, fallback: string): string {
  if (err instanceof Error) return err.message;
  return err?.errors?.join(", ") || err?.message || fallback;
}

export const couponService = {
  getAll: async (params?: {
    searchTerm?: string;
    isActive?: boolean;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<CouponListResult> => {
    const response = await apiClient.get<CouponResponse>("/Coupon", { params }) as any;
    if (response.succeeded && response.data) {
      const items = Array.isArray(response.data) ? response.data : [];
      return { items, totalCount: items.length };
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  getById: async (id: string): Promise<Coupon> => {
    const response = await apiClient.get<CouponResponse>(`/Coupon/${id}`) as any;
    if (response.succeeded && response.data) {
      return response.data as Coupon;
    }
    throw new Error(response.message || "حدث خطأ أثناء تحميل البيانات");
  },

  create: async (data: CouponDTO): Promise<Coupon> => {
    try {
      const response = await apiClient.post<CouponResponse>("/Coupon", data) as any;
      if (response.succeeded && response.data) {
        return response.data as Coupon;
      }
      throw new Error(extractErrorMessage(response, "حدث خطأ أثناء الإنشاء"));
    } catch (err: any) {
      throw new Error(extractErrorMessage(err, "حدث خطأ أثناء الإنشاء"));
    }
  },

  update: async (id: string, data: CouponDTO): Promise<Coupon> => {
    try {
      const response = await apiClient.put<CouponResponse>(`/Coupon/${id}`, data) as any;
      if (response.succeeded && response.data) {
        return response.data as Coupon;
      }
      throw new Error(extractErrorMessage(response, "حدث خطأ أثناء التحديث"));
    } catch (err: any) {
      throw new Error(extractErrorMessage(err, "حدث خطأ أثناء التحديث"));
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      const response = await apiClient.delete<CouponResponse>(`/Coupon/${id}`) as any;
      if (!response.succeeded) {
        throw new Error(extractErrorMessage(response, "حدث خطأ أثناء الحذف"));
      }
    } catch (err: any) {
      throw new Error(extractErrorMessage(err, "حدث خطأ أثناء الحذف"));
    }
  },
};

export type { Coupon };
