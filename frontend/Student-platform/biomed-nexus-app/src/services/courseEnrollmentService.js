import { createCrudService } from "./crudService";

// Backend: EuP.Api/Controllers/CourseEnrollmentController.cs -> api/CourseEnrollment
export const courseEnrollmentService = createCrudService("CourseEnrollment");

export const EnrollmentStatus = {
  Active: 1,
  Completed: 2,
  Cancelled: 3,
  Refunded: 4,
};
