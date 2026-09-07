import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseService } from "../../services/courseService";
import { courseCategoryService, type CourseCategory } from "../../services/courseCategoryService";
import { instructorService, type Instructor } from "../../services/instructorService";
import { fileAttachmentService } from "../../services/fileAttachmentService";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { TextareaInput } from "../../components/common/TextareaInput";
import { FileUpload } from "../../components/common/FileUpload";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { getCourseLevelOptions, getCourseStatusOptions, getCurrencyOptions } from "../../utils/enums";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";
import { FormPageHeader, FormCard, FormSection, FormActions } from "../../components/common/FormView";

const URL_PATTERN = /^https?:\/\/.+/i;

export function CourseCreatePage() {
  const navigate = useNavigate();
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
    promoVideoUrl: "",
    estimatedDurationMinutes: "",
    status: "",
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
    loadInstructors();
  }, []);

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

    if (!coverFile) {
      newErrors.coverImage = "صورة الغلاف مطلوبة";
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
        coverImageUrl: "",
        promoVideoUrl: formData.promoVideoUrl || "",
        estimatedDurationMinutes: formData.estimatedDurationMinutes ? parseInt(formData.estimatedDurationMinutes) : 0,
        status: parseInt(formData.status),
      };

      const created = await courseService.create(dataToSend);

      if (coverFile) {
        try {
          const uploaded = await fileAttachmentService.upload(created.id, [coverFile]);
          const coverImageUrl = uploaded[0]?.fileUrl;
          if (coverImageUrl) {
            await courseService.update(created.id, { ...dataToSend, coverImageUrl });
          }
        } catch (uploadErr) {
          console.error("Error uploading cover image:", uploadErr);
          setError("تم إنشاء الدورة، لكن فشل رفع صورة الغلاف. يمكنك رفعها لاحقاً من صفحة التعديل.");
          setTimeout(() => navigate("/courses"), 2000);
          return;
        }
      }

      setSuccess("تم إنشاء الدورة بنجاح!");
      setTimeout(() => {
        navigate("/courses");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء إنشاء الدورة");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl">
      <FormPageHeader title="إضافة دورة جديدة" subtitle="املأ النموذج أدناه لإضافة دورة جديدة" onBack={() => navigate("/courses")} />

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

          <FormSection title="التصنيف والمستوى">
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

              <SelectInput
                label="المدرّس"
                name="instructorId"
                value={formData.instructorId}
                onChange={handleChange}
                options={instructors.map((i) => ({ value: i.id, label: i.fullName }))}
                error={errors.instructorId}
                required
              />

              <SelectInput
                label="المستوى"
                name="level"
                value={formData.level}
                onChange={handleChange}
                options={getCourseLevelOptions()}
                error={errors.level}
                required
              />
            </div>
          </FormSection>

          <FormSection title="التسعير والمدة">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
          </FormSection>

          <FormSection title="الوسائط">
            <FileUpload
              label="صورة الغلاف"
              required
              isImage
              accept="image/*"
              maxSizeMB={5}
              hint="JPG, PNG أو GIF بحد أقصى 5 ميجابايت"
              error={errors.coverImage}
              onFileSelected={(file) => {
                setCoverFile(file);
                if (errors.coverImage) {
                  setErrors((prev) => ({ ...prev, coverImage: "" }));
                }
              }}
              onClear={() => setCoverFile(null)}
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
          </FormSection>

          <FormSection title="النشر">
            <div className="max-w-sm">
              <SelectInput
                label="الحالة"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={getCourseStatusOptions()}
                error={errors.status}
                required
              />
            </div>
          </FormSection>

          <FormActions onCancel={() => navigate("/courses")} submitting={loading} />
        </form>
      </FormCard>
    </div>
  );
}
