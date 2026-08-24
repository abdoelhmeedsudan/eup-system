import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseSectionService } from "../../services/courseSectionService";
import { courseService, type Course } from "../../services/courseService";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { Loader } from "../../components/common/Loader";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";
import { FormPageHeader, FormCard, FormSection, FormActions } from "../../components/common/FormView";

export function CourseSectionEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      loadCourses();
      loadSection();
    }
  }, [id]);

  const loadCourses = async () => {
    try {
      const response = await courseService.getAll({ pageSize: 100 });
      setCourses(response.items || []);
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  const loadSection = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const section = await courseSectionService.getById(id);
      setFormData({
        courseId: section.courseId || "",
        titleAr: section.titleAr || "",
        titleEn: section.titleEn || "",
        order: section.order?.toString() || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل القسم");
    } finally {
      setLoading(false);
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
    if (!id) return;

    setError("");
    setSuccess("");

    if (!validateForm()) {
      setError("يرجى تصحيح الأخطاء في النموذج");
      return;
    }

    setSaving(true);

    try {
      await courseSectionService.update(id, {
        courseId: formData.courseId,
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        order: parseInt(formData.order),
      });
      setSuccess("تم تحديث القسم بنجاح!");
      setTimeout(() => {
        navigate("/course-sections");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحديث القسم");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل القسم..." />;
  }

  return (
    <div dir="rtl">
      <FormPageHeader title="تعديل القسم" subtitle="قم بتعديل معلومات القسم أدناه" onBack={() => navigate("/course-sections")} />

      <FormCard>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <FormSection title="المعلومات الأساسية">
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
          </FormSection>

          <FormActions onCancel={() => navigate("/course-sections")} submitting={saving} submitLabel="حفظ التغييرات" />
        </form>
      </FormCard>
    </div>
  );
}
