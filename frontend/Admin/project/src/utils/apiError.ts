import type { ApiEnvelope, AuthApiEnvelope } from "../types/api";

// Normalized error thrown by apiClient for every failed request.
// Callers can rely on `.message` for a user-safe string, or read
// `.status` / `.modelErrors` / `.errors` for finer-grained handling (e.g. per-field form errors).
export class ApiError extends Error {
  status: number;
  errors: string[] | null;
  modelErrors: Record<string, string[]> | null;

  constructor(
    message: string,
    status: number,
    errors?: string[] | null,
    modelErrors?: Record<string, string[]> | null
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors ?? null;
    this.modelErrors = modelErrors ?? null;
  }
}

function flattenModelErrors(modelErrors: Record<string, string[]> | null | undefined): string {
  if (!modelErrors) return "";
  return Object.values(modelErrors).flat().join(", ");
}

// Builds a user-safe ApiError from an Axios error, covering both envelope shapes
// (ApiEnvelope for resource APIs, AuthApiEnvelope for Auth/Admin APIs) — never surfaces raw JSON.
export function buildApiError(err: unknown): ApiError {
  const axiosErr = err as {
    response?: { status: number; data?: unknown };
    message?: string;
  };

  if (!axiosErr?.response) {
    return new ApiError("تعذر الاتصال بالخادم، تحقق من اتصال الشبكة وحاول مرة أخرى", 0);
  }

  const { status } = axiosErr.response;
  const data = axiosErr.response.data as Partial<ApiEnvelope<unknown>> & Partial<AuthApiEnvelope<unknown>>;

  const serverMessage = data?.message || undefined;
  const errorsList = data?.errors ?? null;
  const modelErrors = (data as Partial<ApiEnvelope<unknown>>)?.modelErrors ?? null;

  switch (status) {
    case 401:
      return new ApiError(serverMessage || "يجب تسجيل الدخول للمتابعة", status, errorsList, modelErrors);
    case 403:
      return new ApiError(serverMessage || "ليس لديك صلاحية للقيام بهذا الإجراء", status, errorsList, modelErrors);
    case 404:
      return new ApiError(serverMessage || "العنصر المطلوب غير موجود", status, errorsList, modelErrors);
    case 400: {
      const detail = errorsList?.join(", ") || flattenModelErrors(modelErrors) || serverMessage;
      return new ApiError(detail || "بيانات غير صالحة، تحقق من الحقول المدخلة", status, errorsList, modelErrors);
    }
    default:
      return new ApiError(
        serverMessage || errorsList?.join(", ") || "حدث خطأ غير متوقع، حاول مرة أخرى",
        status,
        errorsList,
        modelErrors
      );
  }
}
