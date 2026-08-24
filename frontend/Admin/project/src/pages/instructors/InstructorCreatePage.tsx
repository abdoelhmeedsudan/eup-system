import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { instructorService } from "../../services/instructorService";
import { FormInput } from "../../components/common/FormInput";
import { TextareaInput } from "../../components/common/TextareaInput";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";
import { FormPageHeader, FormCard, FormSection, FormActions } from "../../components/common/FormView";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InstructorCreatePage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    bio: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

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

    if (!formData.firstName.trim()) {
      newErrors.firstName = "الاسم الأول مطلوب";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "الاسم الأخير مطلوب";
    }

    if (!formData.email.trim()) {
      newErrors.email = "البريد الإلكتروني مطلوب";
    } else if (!EMAIL_PATTERN.test(formData.email.trim())) {
      newErrors.email = "البريد الإلكتروني غير صالح";
    }

    if (!formData.password) {
      newErrors.password = "كلمة المرور مطلوبة";
    } else if (formData.password.length < 6) {
      newErrors.password = "كلمة المرور يجب ألا تقل عن 6 أحرف";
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
      await instructorService.create({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phoneNumber: formData.phoneNumber.trim() || undefined,
        bio: formData.bio.trim() || undefined,
      });
      setSuccess("تم إنشاء المدرّس بنجاح!");
      setTimeout(() => {
        navigate("/instructors");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء إنشاء المدرّس");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl">
      <FormPageHeader title="إضافة مدرّس جديد" subtitle="املأ النموذج أدناه لإنشاء حساب مدرّس جديد" onBack={() => navigate("/instructors")} />

      <FormCard>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <FormSection title="المعلومات الأساسية">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="الاسم الأول"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                error={errors.firstName}
                required
                placeholder="أدخل الاسم الأول"
              />

              <FormInput
                label="الاسم الأخير"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                error={errors.lastName}
                required
                placeholder="أدخل الاسم الأخير"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="البريد الإلكتروني"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                required
                placeholder="example@domain.com"
              />

              <FormInput
                label="كلمة المرور"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                required
                placeholder="6 أحرف على الأقل"
              />
            </div>

            <FormInput
              label="رقم الهاتف"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              error={errors.phoneNumber}
              placeholder="رقم الهاتف (اختياري)"
            />

            <TextareaInput
              label="نبذة تعريفية"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              error={errors.bio}
              placeholder="نبذة عن المدرّس (اختياري)"
              rows={4}
            />
          </FormSection>

          <FormActions onCancel={() => navigate("/instructors")} submitting={loading} />
        </form>
      </FormCard>
    </div>
  );
}
