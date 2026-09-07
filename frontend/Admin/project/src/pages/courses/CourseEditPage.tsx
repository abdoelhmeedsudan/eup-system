import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseService } from "../../services/courseService";
import { courseCategoryService, type CourseCategory } from "../../services/courseCategoryService";
import { instructorService, type Instructor } from "../../services/instructorService";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { TextareaInput } from "../../components/common/TextareaInput";
import { FileUpload } from "../../components/common/FileUpload";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { Loader } from "../../components/common/Loader";
import { getCourseLevelOptions, getCourseStatusOptions, getCurrencyOptions } from "../../utils/enums";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";
import { FormPageHeader, FormCard, FormSection, FormActions } from "../../components/common/FormView";

const URL_PATTERN = /^https?:\/\/.+/i;

export function CourseEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [formData, setFormData] = useState({
    titleAr: "",
    titleEn: "",
    subtitleAr: "",
    subtitleEn: "",
    descriptionAr: "",
    descriptionEn: "",
    categoryId: "",
    instructorId: "",
    level: "",
    price: "",
    currency: "",
    coverImageUrl: "",
    promoVideoUrl: "",
    estimatedDurationMinutes: "",
    status: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      loadCategories();
      loadInstructors();
      loadCourse();
    }
  }, [id]);

  const loadCategories = async () => {
    try {
      const response = await courseCategoryService.getAll({ pageSize: 100 });
      setCategories(response.items || []);
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  const loadInstructors = async () => {
    try {
      const response = await instructorService.getAll({ pageSize: 100 });
      setInstructors(response.items || []);
    } catch (err) {
      console.error("Error loading instructors:", err);
    }
  };

  const loadCourse = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const course = await courseService.getById(id);
      setFormData({
        titleAr: course.titleAr || "",
        titleEn: course.titleEn || "",
        subtitleAr: course.subtitleAr || "",
        subtitleEn: course.subtitleEn || "",
        descriptionAr: course.descriptionAr || "",
        descriptionEn: course.descriptionEn || "",
        categoryId: course.categoryId || "",
        instructorId: course.instructorId || "",
        level: course.level?.toString() || "",
        price: course.price?.toString() || "",
        currency: course.currency || "",
        coverImageUrl: course.coverImageUrl || "",
        promoVideoUrl: course.promoVideoUrl || "",
        estimatedDurationMinutes: course.estimatedDurationMinutes?.toString() || "",
        status: course.status?.toString() || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الدورة");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    setError("");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.titleAr.trim()) {
      newErrors.titleAr = "العنوان بالعربية مطلوب";
    }

    if (!formData.titleEn.trim()) {
      newErrors.titleEn = "العنوان بالإنجليزية مطلوب";
    }

    if (!formData.categoryId) {
      newErrors.categoryId = "الفئة مطلوبة";
    }

    if (!formData.instructorId) {
      newErrors.instructorId = "المدرّس مطلوب";
    }

    if (!formData.level) {
      newErrors.level = "المستوى مطلوب";
    }

    if (!formData.status) {
      newErrors.status = "الحالة مطلوبة";
    }

    if (!formData.currency.trim()) {
      newErrors.currency = "العملة مطلوبة";
    }

    if (formData.price === "" || isNaN(Number(formData.price))) {
      newErrors.price = "السعر يجب أن يكون رقماً";
    } else if (Number(formData.price) < 0) {
      newErrors.price = "السعر يجب ألا يكون سالباً";
    }

    if (formData.estimatedDurationMinutes && isNaN(Number(formData.estimatedDurationMinutes))) {
      newErrors.estimatedDurationMinutes = "المدة يجب أن تكون رقماً";
    } else if (Number(formData.estimatedDurationMinutes) < 0) {
      newErrors.estimatedDurationMinutes = "المدة يجب ألا تكون سالبة";
    }

    if (formData.promoVideoUrl.trim() && !URL_PATTERN.test(formData.promoVideoUrl.trim())) {
      newErrors.promoVideoUrl = "الرابط غير صالح";
    }

    if (!formData.coverImageUrl.trim()) {
      newErrors.coverImage = "صورة الغلاف مطلوبة";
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
      const dataToSend = {
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        subtitleAr: formData.subtitleAr || "",
        subtitleEn: formData.subtitleEn || "",
        descriptionAr: formData.descriptionAr || "",
        descriptionEn: formData.descriptionEn || "",
        categoryId: formData.categoryId,
        instructorId: formData.instructorId,
        level: parseInt(formData.level),
        price: formData.price ? parseFloat(formData.price) : 0,
        currency: formData.currency,
        coverImageUrl: formData.coverImageUrl || "",
        promoVideoUrl: formData.promoVideoUrl || "",
        estimatedDurationMinutes: formData.estimatedDurationMinutes ? parseInt(formData.estimatedDurationMinutes) : 0,
        status: parseInt(formData.status),
      };

      await courseService.update(id, dataToSend);
      setSuccess("تم تحديث الدورة بنجاح!");
      setTimeout(() => {
        navigate("/courses");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحديث الدورة");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الدورة..." />;
  }

  return (
    <div dir="rtl">
      <FormPageHeader title="تعديل الدورة" subtitle="قم بتعديل معلومات الدورة أدناه" onBack={() => navigate("/courses")} />

      <FormCard>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <FormSection title="المعلومات الأساسية">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="العنوان الفرعي (عربي)"
                name="subtitleAr"
                value={formData.subtitleAr}
                onChange={handleChange}
                error={errors.subtitleAr}
                placeholder="أدخل العنوان الفرعي بالعربية"
              />

              <FormInput
                label="العنوان الفرعي (إنجليزي)"
                name="subtitleEn"
                value={formData.subtitleEn}
                onChange={handleChange}
                error={errors.subtitleEn}
                placeholder="أدخل العنوان الفرعي بالإنجليزية"
              />
            </div>
          </FormSection>

          <FormSection title="الوصف">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextareaInput
                label="الوصف (عربي)"
                name="descriptionAr"
                value={formData.descriptionAr}
                onChange={handleChange}
                error={errors.descriptionAr}
                placeholder="أدخل الوصف بالعربية"
                rows={5}
              />

              <TextareaInput
                label="الوصف (إنجليزي)"
                name="descriptionEn"
                value={formData.descriptionEn}
                onChange={handleChange}
                error={errors.descriptionEn}
                placeholder="أدخل الوصف بالإنجليزية"
                rows={5}
              />
            </div>
          </FormSection>

          <FormSection title="معلومات الدورة">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SelectInput
                label="الفئة"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                options={categories.map((cat) => ({ value: cat.id, label: cat.nameAr }))}
                error={errors.categoryId}
                required
              />

              <div>
                <SelectInput
                  label="المدرّس"
                  name="instructorId"
                  value={formData.instructorId}
                  onChange={handleChange}
                  options={instructors.map((i) => ({ value: i.id, label: i.fullName }))}
                  error={errors.instructorId}
                  required
                />
                <p className="text-xs text-amber-600 -mt-3">
                  ملاحظة: هذا الاختيار غير مفعّل من طرف الخادم حاليًا — لن يتغيّر مدرّس الدورة الفعلي عند الحفظ
                </p>
              </div>

              <SelectInput
                label="المستوى"
                name="level"
                value={formData.level}
                onChange={handleChange}
                options={getCourseLevelOptions()}
                error={errors.level}
                required
              />

              <FormInput
                label="المدة المقدرة (بالدقائق)"
                name="estimatedDurationMinutes"
                type="number"
                value={formData.estimatedDurationMinutes}
                onChange={handleChange}
                error={errors.estimatedDurationMinutes}
                placeholder="المدة بالدقائق"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <FormInput
                label="السعر"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                error={errors.price}
                required
                placeholder="السعر"
              />

              <SelectInput
                label="العملة"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                options={getCurrencyOptions()}
                error={errors.currency}
                required
                placeholder="اختر العملة"
              />
            </div>
          </FormSection>

          <FormSection title="النشر">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectInput
                label="الحالة"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={getCourseStatusOptions()}
                error={errors.status}
                required
              />

              <FormInput
                label="رابط الفيديو الترويجي"
                name="promoVideoUrl"
                type="url"
                value={formData.promoVideoUrl}
                onChange={handleChange}
                error={errors.promoVideoUrl}
                placeholder="https://example.com/video.mp4"
              />
            </div>
          </FormSection>

          <FormSection title="صورة الغلاف">
            <FileUpload
              required
              isImage
              accept="image/*"
              maxSizeMB={5}
              hint="JPG, PNG أو GIF بحد أقصى 5 ميجابايت"
              error={errors.coverImage}
              refId={id}
              value={formData.coverImageUrl}
              onUploaded={(url) => {
                setFormData((prev) => ({ ...prev, coverImageUrl: url }));
                setErrors((prev) => ({ ...prev, coverImage: "" }));
              }}
              onClear={() => setFormData((prev) => ({ ...prev, coverImageUrl: "" }))}
            />
          </FormSection>

          <FormActions onCancel={() => navigate("/courses")} submitting={saving} submitLabel="حفظ التغييرات" />
        </form>
      </FormCard>
    </div>
  );
}
