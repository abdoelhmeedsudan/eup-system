import { api } from "./apiClient";
import type { ApiEnvelope } from "../types/api";

export interface FileAttachment {
  id: string;
  refId: string;
  fileUrl: string;
  fileName: string;
  fileExtension: string;
  createdOn: string;
}

export const fileAttachmentService = {
  // POST /api/FileAttachment/upload - multipart/form-data
  upload: async (refId: string, files: File[]): Promise<FileAttachment[]> => {
    const formData = new FormData();
    formData.append("refId", refId);
    files.forEach((file) => formData.append("files", file));

    const response = await api.post<ApiEnvelope<FileAttachment | FileAttachment[]>>(
      "/FileAttachment/upload",
      formData
    );

    if (response.succeeded && response.data) {
      return Array.isArray(response.data) ? response.data : [response.data];
    }
    throw new Error(response.errors?.join(", ") || response.message || "حدث خطأ أثناء رفع الملف");
  },

  // GET /api/FileAttachment/by-ref/{refId}
  getByRef: async (refId: string): Promise<FileAttachment[]> => {
    const response = await api.get<ApiEnvelope<FileAttachment | FileAttachment[]>>(
      `/FileAttachment/by-ref/${refId}`
    );
    if (response.succeeded && response.data) {
      return Array.isArray(response.data) ? response.data : [response.data];
    }
    return [];
  },

  // DELETE /api/FileAttachment/{id} - soft delete only, file stays on disk
  remove: async (id: string): Promise<void> => {
    const response = await api.delete<ApiEnvelope<null>>(`/FileAttachment/${id}`);
    if (!response.succeeded) {
      throw new Error(response.errors?.join(", ") || response.message || "حدث خطأ أثناء حذف الملف");
    }
  },
};
