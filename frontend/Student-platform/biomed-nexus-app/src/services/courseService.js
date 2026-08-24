import { createCrudService } from "./crudService";

// Backend: EuP.Api/Controllers/CourseController.cs -> api/Course
export const courseService = createCrudService("Course");

export const CourseStatus = {
  Draft: 1,
  Published: 2,
  Archived: 3,
};

export const CourseLevel = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};
