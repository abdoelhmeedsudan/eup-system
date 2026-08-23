// Standard envelope used by most resource APIs (CourseCategory, Course, CourseSection, ...).
export interface ApiEnvelope<T> {
  data: T;
  succeeded: boolean;
  message: string;
  httpStatusCode: number;
  errors?: string[] | null;
  modelErrors?: Record<string, string[]> | null;
}

// Envelope used by Auth/Admin APIs — different field names, no httpStatusCode/modelErrors.
export interface AuthApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[] | null;
}

export interface PagedList<T> {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  items: T[];
}

export interface PaginationParams {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
}
