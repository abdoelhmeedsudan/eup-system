import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseSectionService } from "../../services/courseSectionService";
import { courseService, type Course } from "../../services/courseService";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";

export function CourseSectionCreatePage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [formData, setFormData] = useState({
    courseId: "",
    titleAr: "",
    titleEn: "",
    order: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await courseService.getAll({ pageSize: 100 });
      setCourses(response.items || []);
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    setError("");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.courseId) {
      newErrors.courseId = "الدورة مطلوبة";
    }

    if (!formData.titleAr.trim()) {
      newErrors.titleAr = "العنوان بالعربية مطلوب";
    }

    if (!formData.titleEn.trim()) {
      newErrors.titleEn = "العنوان بالإنجليزية مطلوب";
    }

    if (!formData.order) {
      newErrors.order = "الترتيب مطلوب";
    } else if (isNaN(Number(formData.order))) {
      newErrors.order = "الترتيب يجب أن يكون رقماً";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) {
      setError("يرجى تصحيح الأخطاء في النموذج");
      return;
    }

    setLoading(true);

    try {
      await courseSectionService.create({
        courseId: formData.courseId,
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        order: parseInt(formData.order),
      });
      setSuccess("تم إنشاء القسم بنجاح!");
      setTimeout(() => {
        navigate("/course-sections");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء إنشاء القسم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">إضافة قسم جديد</h1>
        <p className="text-slate-600">املأ النموذج أدناه لإضافة قسم دورة جديد</p>
      </div>

      <div className="bg-white rounded-2xl p-8 mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <div className="bg-slate-50 p-4 rounded-lg mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">المعلومات الأساسية</h2>

            <SelectInput
              label="الدورة"
              name="courseId"
              value={formData.courseId}
              onChange={handleChange}
              options={courses.map((c) => ({ value: c.id, label: c.titleAr }))}
              error={errors.courseId}
              required
              placeholder="اختر الدورة"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="العنوان (عربي)"
                name="titleAr"
                value={formData.titleAr}
                onChange={handleChange}
                error={errors.titleAr}
                required
                placeholder="أدخل العنوان بالعربية"
              />

              <FormInput
                label="العنوان (إنجليزي)"
                name="titleEn"
                value={formData.titleEn}
                onChange={handleChange}
                error={errors.titleEn}
                required
                placeholder="أدخل العنوان بالإنجليزية"
              />
            </div>

            <FormInput
              label="الترتيب"
              name="order"
              type="number"
              value={formData.order}
              onChange={handleChange}
              error={errors.order}
              required
              placeholder="ترتيب القسم"
            />
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-200">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-l from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
            >
              {loading ? "جاري الحفظ..." : "حفظ"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/course-sections")}
              className="px-6 py-3 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
