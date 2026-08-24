import { createCrudService } from "./crudService";

// Backend: EuP.Api/Controllers/InstructorController.cs -> api/Instructor
// GET actions are [AllowAnonymous]; Create/Update/Delete still require Admin.
export const instructorService = createCrudService("Instructor");
