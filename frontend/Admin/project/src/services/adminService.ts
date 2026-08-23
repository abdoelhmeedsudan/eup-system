import apiClient from "./apiClient";

interface AdminApiResponse {
  success: boolean;
  message: string;
  data?: unknown;
  errors?: string[] | null;
}

function extractAdminError(err: any, fallback: string): string {
  if (err?.errors?.length) {
    return err.errors.join(", ");
  }

  const message = err?.message;
  if (message) {
    if (message === "User not found.") {
      return "المستخدم غير موجود.";
    }
    return message;
  }

  return fallback;
}

export const adminService = {
  assignInstructor: async (userId: string): Promise<string> => {
    try {
      const response = await apiClient.post<AdminApiResponse>(
        "/Admin/assign-instructor",
        { userId }
      ) as AdminApiResponse;

      if (response.success) {
        return response.message || "تم تعيين المستخدم كمدرّس بنجاح";
      }

      throw new Error(extractAdminError(response, "حدث خطأ أثناء التعيين"));
    } catch (err: any) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error(extractAdminError(err, "حدث خطأ أثناء التعيين"));
    }
  },
};
