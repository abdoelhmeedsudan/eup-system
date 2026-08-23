import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseCategoryService } from "../../services/courseCategoryService";
import { FormInput } from "../../components/common/FormInput";
import { TextareaInput } from "../../components/common/TextareaInput";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { Loader } from "../../components/common/Loader";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";

export function CourseCategoryEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [formData, setFormData] = useState({
    code: "",
    nameAr: "",
    nameEn: "",
    descriptionAr: "",
    descriptionEn: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      loadCategory();
    }
  }, [id]);

  const loadCategory = async () => {
    if (!id) return;
    
    setLoading(true);
    setError("");
    try {
      const category = await courseCategoryService.getById(id);
      setFormData({
        code: category.code || "",
        nameAr: category.nameAr || "",
        nameEn: category.nameEn || "",
        descriptionAr: category.descriptionAr || "",
        descriptionEn: category.descriptionEn || "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الفئة");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
    setError("");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) {
      newErrors.code = "الكود مطلوب";
    }

    if (!formData.nameAr.trim()) {
      newErrors.nameAr = "الاسم بالعربية مطلوب";
    }

    if (!formData.nameEn.trim()) {
      newErrors.nameEn = "الاسم بالإنجليزية مطلوب";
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
      await courseCategoryService.update(id, formData);
      setSuccess("تم تحديث الفئة بنجاح!");
      setTimeout(() => {
        navigate("/course-categories");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحديث الفئة");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الفئة..." />;
  }

  return (
    <div dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">تعديل الفئة</h1>
        <p className="text-slate-600">قم بتعديل معلومات الفئة أدناه</p>
      </div>

      <div className="bg-white rounded-2xl  p-8  mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <div className="bg-slate-50 p-4 rounded-lg mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">المعلومات الأساسية</h2>
            
            <FormInput
              label="الكود"
              name="code"
              value={formData.code}
              onChange={handleChange}
              error={errors.code}
              required
              placeholder="أدخل كود الفئة"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="الاسم (عربي)"
                name="nameAr"
                value={formData.nameAr}
                onChange={handleChange}
                error={errors.nameAr}
                required
                placeholder="أدخل الاسم بالعربية"
              />

              <FormInput
                label="الاسم (إنجليزي)"
                name="nameEn"
                value={formData.nameEn}
                onChange={handleChange}
                error={errors.nameEn}
                required
                placeholder="أدخل الاسم بالإنجليزية"
              />
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">الوصف</h2>
            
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
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-200">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-6 py-3 bg-gradient-to-l from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
            >
              {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/course-categories")}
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
