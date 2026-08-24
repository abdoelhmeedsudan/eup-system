import { createCrudService } from "./crudService";

// Backend: EuP.Api/Controllers/CourseCategoryController.cs -> api/CourseCategory
export const courseCategoryService = createCrudService("CourseCategory");
