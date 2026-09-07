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

export const LessonContentType: Record<number, string> = {
  1: "فيديو",
  2: "نص",
  3: "ملف",
  4: "رابط",
  5: "محاكي (HTML)",
};

export const EnrollmentStatus: Record<number, string> = {
  1: "نشط",
  2: "مكتمل",
  3: "ملغى",
  4: "مسترجع",
};

export const DiscountType: Record<number, string> = {
  1: "نسبة%",
  2: "مبلغ ثابت",
};

export const CurrencyCode: Record<string, string> = {
  SAR: "ريال سعودي (SAR)",
  USD: "دولار أمريكي (USD)",
  SDG: "جنيه سوداني (SDG)",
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

export const getLessonContentTypeOptions = () => {
  return Object.entries(LessonContentType).map(([value, label]) => ({
    value: parseInt(value),
    label,
  }));
};

export const getEnrollmentStatusOptions = () => {
  return Object.entries(EnrollmentStatus).map(([value, label]) => ({
    value: parseInt(value),
    label,
  }));
};

export const getDiscountTypeOptions = () => {
  return Object.entries(DiscountType).map(([value, label]) => ({
    value: parseInt(value),
    label,
  }));
};

export const getCurrencyOptions = () => {
  return Object.entries(CurrencyCode).map(([value, label]) => ({
    value,
    label,
  }));
};
