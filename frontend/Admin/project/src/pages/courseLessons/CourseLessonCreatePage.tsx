import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseLessonService } from "../../services/courseLessonService";
import { courseService, type Course } from "../../services/courseService";
import { courseSectionService, type CourseSection } from "../../services/courseSectionService";
import { fileAttachmentService } from "../../services/fileAttachmentService";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { TextareaInput } from "../../components/common/TextareaInput";
import { HtmlPreviewFrame } from "../../components/common/HtmlPreviewFrame";
import { FileUpload } from "../../components/common/FileUpload";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { getLessonContentTypeOptions } from "../../utils/enums";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";
import { FormPageHeader, FormCard, FormSection, FormActions, FormCheckboxRow } from "../../components/common/FormView";

const initialFormData = {
  sectionId: "",
  titleAr: "",
  titleEn: "",
  contentType: "",
  contentAr: "",
  contentEn: "",
  contentUrl: "",
  durationMinutes: "",
  order: "",
  isFreePreview: false,
};

function buildLessonDto(formData: typeof initialFormData) {
  return {
    sectionId: formData.sectionId,
    titleAr: formData.titleAr,
    titleEn: formData.titleEn,
    contentType: parseInt(formData.contentType),
    contentAr: formData.contentAr || "",
    contentEn: formData.contentEn || "",
    contentUrl: formData.contentUrl || "",
    durationMinutes: formData.durationMinutes ? parseInt(formData.durationMinutes) : 0,
    order: formData.order ? parseInt(formData.order) : 0,
    isFreePreview: formData.isFreePreview,
  };
}

function validateLessonForm(formData: typeof initialFormData, hasFileForUpload: boolean, selectedCourseId: string) {
  const newErrors: Record<string, string> = {};
  const contentType = parseInt(formData.contentType);

  if (!selectedCourseId) {
    newErrors.courseId = "الدورة مطلوبة";
  }

  if (!formData.sectionId) {
    newErrors.sectionId = "القسم مطلوب";
  }

  if (!formData.titleAr.trim()) {
    newErrors.titleAr = "العنوان بالعربية مطلوب";
  }

  if (!formData.titleEn.trim()) {
    newErrors.titleEn = "العنوان بالإنجليزية مطلوب";
  }

  if (!formData.contentType) {
    newErrors.contentType = "نوع المحتوى مطلوب";
  }

  if (formData.durationMinutes && isNaN(Number(formData.durationMinutes))) {
    newErrors.durationMinutes = "المدة يجب أن تكون رقماً";
  }

  if (formData.order && isNaN(Number(formData.order))) {
    newErrors.order = "الترتيب يجب أن يكون رقماً";
  }

  if (contentType === 1 || contentType === 4) {
    if (!formData.contentUrl.trim()) {
      newErrors.contentUrl = "رابط المحتوى مطلوب";
    }
  }

  if (contentType === 3) {
    if (!formData.contentUrl.trim() && !hasFileForUpload) {
      newErrors.contentUrl = "الملف مطلوب";
    }
  }

  if (contentType === 2) {
    if (!formData.contentAr.trim()) {
      newErrors.contentAr = "المحتوى بالعربية مطلوب";
    }
    if (!formData.contentEn.trim()) {
      newErrors.contentEn = "المحتوى بالإنجليزية مطلوب";
    }
  }

  if (contentType === 5) {
    if (!formData.contentAr.trim()) {
      newErrors.contentAr = "كود المحاكي (HTML) مطلوب";
    }
  }

  return newErrors;
}

function getSectionPlaceholder(selectedCourseId: string, sectionsLoading: boolean, sectionsCount: number) {
  if (!selectedCourseId) return "اختر الدورة أولاً";
  if (sectionsLoading) return "جاري تحميل الأقسام...";
  if (sectionsCount === 0) return "لا توجد أقسام لهذه الدورة";
  return "اختر القسم";
}

interface ContentFieldsProps {
  contentType: string;
  formData: typeof initialFormData;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  errors: Record<string, string>;
  onFileSelected: (file: File | null) => void;
}

function renderContentFields({ contentType, formData, handleChange, errors, onFileSelected }: ContentFieldsProps) {
  const type = parseInt(contentType);

  if (type === 1) {
    return (
      <FormInput
        label="رابط الفيديو"
        name="contentUrl"
        value={formData.contentUrl}
        onChange={handleChange}
        error={errors.contentUrl}
        required
        placeholder="https://..."
      />
    );
  }

  if (type === 2) {
    return (
      <>
        <TextareaInput
          label="المحتوى (عربي)"
          name="contentAr"
          value={formData.contentAr}
          onChange={handleChange}
          error={errors.contentAr}
          required
          placeholder="أدخل المحتوى بالعربية"
        />
        <TextareaInput
          label="المحتوى (إنجليزي)"
          name="contentEn"
          value={formData.contentEn}
          onChange={handleChange}
          error={errors.contentEn}
          required
          placeholder="أدخل المحتوى بالإنجليزية"
        />
      </>
    );
  }

  if (type === 3) {
    return (
      <FileUpload
        label="ملف الدرس"
        accept="*/*"
        maxSizeMB={50}
        hint="يُرفع الملف بعد حفظ الدرس"
        error={errors.contentUrl}
        onFileSelected={onFileSelected}
        onClear={() => onFileSelected(null)}
      />
    );
  }

  if (type === 4) {
    return (
      <FormInput
        label="الرابط الخارجي"
        name="contentUrl"
        value={formData.contentUrl}
        onChange={handleChange}
        error={errors.contentUrl}
        required
        placeholder="https://..."
      />
    );
  }

  if (type === 5) {
    return (
      <>
        <TextareaInput
          label="كود المحاكي (HTML) - عربي"
          name="contentAr"
          value={formData.contentAr}
          onChange={handleChange}
          error={errors.contentAr}
          required
          rows={10}
          style={{ fontFamily: "monospace", direction: "ltr", textAlign: "left" }}
          placeholder="<!DOCTYPE html>..."
        />
        <HtmlPreviewFrame html={formData.contentAr} />

        <TextareaInput
          label="كود المحاكي (HTML) - إنجليزي (اختياري، يُستخدم نفس كود العربي إن تُرك فارغاً)"
          name="contentEn"
          value={formData.contentEn}
          onChange={handleChange}
          error={errors.contentEn}
          rows={10}
          style={{ fontFamily: "monospace", direction: "ltr", textAlign: "left" }}
          placeholder="<!DOCTYPE html>..."
        />
      </>
    );
  }

  return null;
}

export function CourseLessonCreatePage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [sectionsLoading, setSectionsLoading] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [contentFile, setContentFile] = useState<File | null>(null);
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

  const loadSections = async (courseId: string) => {
    setSectionsLoading(true);
    try {
      const response = await courseSectionService.getAll({ courseId, pageSize: 100 });
      setSections(response.items || []);
    } catch (err) {
      console.error("Error loading sections:", err);
    } finally {
      setSectionsLoading(false);
    }
  };

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const courseId = e.target.value;
    setSelectedCourseId(courseId);
    setSections([]);
    setFormData((prev) => ({ ...prev, sectionId: "" }));
    setErrors((prev) => ({ ...prev, courseId: "", sectionId: "" }));
    setError("");

    if (courseId) {
      loadSections(courseId);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const newErrors = validateLessonForm(formData, !!contentFile, selectedCourseId);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setError("يرجى تصحيح الأخطاء في النموذج");
      return;
    }

    setLoading(true);

    try {
      const created = await courseLessonService.create(buildLessonDto(formData));

      if (contentFile) {
        try {
          const uploaded = await fileAttachmentService.upload(created.id, [contentFile]);
          const contentUrl = uploaded[0]?.fileUrl;
          if (contentUrl) {
            await courseLessonService.update(created.id, { ...buildLessonDto(formData), contentUrl });
          }
        } catch (uploadErr) {
          console.error("Error uploading lesson file:", uploadErr);
          setError("تم إنشاء الدرس، لكن فشل رفع الملف. يمكنك رفعه لاحقاً من صفحة التعديل.");
          setTimeout(() => navigate("/course-lessons"), 2000);
          return;
        }
      }

      setSuccess("تم إنشاء الدرس بنجاح!");
      setTimeout(() => {
        navigate("/course-lessons");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء إنشاء الدرس");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl">
      <FormPageHeader title="إضافة درس جديد" subtitle="املأ النموذج أدناه لإضافة درس جديد" onBack={() => navigate("/course-lessons")} />

      <FormCard>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <FormSection title="المعلومات الأساسية">
            <SelectInput
              label="الدورة"
              name="courseId"
              value={selectedCourseId}
              onChange={handleCourseChange}
              options={courses.map((c) => ({ value: c.id, label: c.titleAr }))}
              error={errors.courseId}
              required
              placeholder="اختر الدورة"
            />

            <SelectInput
              label="القسم"
              name="sectionId"
              value={formData.sectionId}
              onChange={handleChange}
              options={sections.map((s) => ({ value: s.id, label: s.titleAr }))}
              error={errors.sectionId}
              required
              disabled={!selectedCourseId || sectionsLoading}
              placeholder={getSectionPlaceholder(selectedCourseId, sectionsLoading, sections.length)}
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

            <SelectInput
              label="نوع المحتوى"
              name="contentType"
              value={formData.contentType}
              onChange={handleChange}
              options={getLessonContentTypeOptions()}
              error={errors.contentType}
              required
              placeholder="اختر نوع المحتوى"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="المدة (دقيقة)"
                name="durationMinutes"
                type="number"
                value={formData.durationMinutes}
                onChange={handleChange}
                error={errors.durationMinutes}
                placeholder="مدة الدرس بالدقائق"
              />

              <FormInput
                label="الترتيب"
                name="order"
                type="number"
                value={formData.order}
                onChange={handleChange}
                error={errors.order}
                placeholder="ترتيب الدرس"
              />
            </div>

            <FormCheckboxRow
              label="معاينة مجانية"
              name="isFreePreview"
              checked={formData.isFreePreview}
              onChange={handleChange}
            />
          </FormSection>

          {formData.contentType && (
            <FormSection title="محتوى الدرس">
              {renderContentFields({
                contentType: formData.contentType,
                formData,
                handleChange,
                errors,
                onFileSelected: setContentFile,
              })}
            </FormSection>
          )}

          <FormActions onCancel={() => navigate("/course-lessons")} submitting={loading} />
        </form>
      </FormCard>
    </div>
  );
}
