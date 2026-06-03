// Course Enums
export const CourseLevel: Record<number, string> = {
  1: "مبتدئ",
  2: "متوسط",
  3: "متقدم",
};

export const CourseStatus: Record<number, string> = {
  1: "مسودة",
  2: "نشط",
  3: "معطل",
};

// Helper functions to get enum options for select inputs
export const getCourseLevelOptions = () => {
  return Object.entries(CourseLevel).map(([value, label]) => ({
    value: parseInt(value),
    label,
  }));
};

export const getCourseStatusOptions = () => {
  return Object.entries(CourseStatus).map(([value, label]) => ({
    value: parseInt(value),
    label,
  }));
};
