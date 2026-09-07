import { createCrudService } from "./crudService";

// Backend: EuP.Api/Controllers/CourseLessonController.cs -> api/CourseLesson
export const courseLessonService = createCrudService("CourseLesson");

export const LessonContentType = {
  Video: 1,
  Text: 2,
  File: 3,
  Link: 4,
  Simulation: 5,
};
