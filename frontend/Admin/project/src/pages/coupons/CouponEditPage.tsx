import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { couponService } from "../../services/couponService";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { Loader } from "../../components/common/Loader";
import { getDiscountTypeOptions } from "../../utils/enums";
import { ApiError } from "../../utils/apiError";
import { modelErrorsToFieldErrors } from "../../utils/formErrors";

function toIsoDate(dateValue: string): string | null {
  if (!dateValue) return null;
  return new Date(`${dateValue}T00:00:00.000Z`).toISOString();
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.split("T")[0];
}

function validateCouponForm(formData: {
  code: string;
  discountType: string;
  value: string;
}) {
  const newErrors: Record<string, string> = {};
  const discountType = parseInt(formData.discountType);

  if (!formData.code.trim()) {
    newErrors.code = "الكود مطلوب";
  } else if (formData.code.length > 50) {
    newErrors.code = "الكود يجب ألا يتجاوز 50 حرفاً";
  }

  if (!formData.discountType) {
    newErrors.discountType = "نوع الخصم مطلوب";
  }

  if (!formData.value) {
    newErrors.value = "القيمة مطلوبة";
  } else if (isNaN(Number(formData.value))) {
    newErrors.value = "القيمة يجب أن تكون رقماً";
  } else {
    const numValue = Number(formData.value);
    if (discountType === 1 && (numValue < 1 || numValue > 100)) {
      newErrors.value = "النسبة يجب أن تكون بين 1 و 100";
    }
    if (discountType === 2 && numValue < 0) {
      newErrors.value = "المبلغ يجب أن يكون 0 أو أكثر";
    }
  }

  return newErrors;
}

export function CouponEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [formData, setFormData] = useState({
    code: "",
    discountType: "",
    value: "",
    expireOn: "",
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      loadCoupon();
    }
  }, [id]);

  const loadCoupon = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const coupon = await couponService.getById(id);
      setFormData({
        code: coupon.code || "",
        discountType: coupon.discountType?.toString() || "",
        value: coupon.value?.toString() || "",
        expireOn: toDateInputValue(coupon.expireOn),
        isActive: coupon.isActive ?? true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الكوبون");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
    if (!id) return;

    setError("");
    setSuccess("");

    const newErrors = validateCouponForm(formData);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setError("يرجى تصحيح الأخطاء في النموذج");
      return;
    }

    setSaving(true);

    try {
      await couponService.update(id, {
        code: formData.code.trim(),
        discountType: parseInt(formData.discountType),
        value: Number(formData.value),
        expireOn: toIsoDate(formData.expireOn),
        isActive: formData.isActive,
      });
      setSuccess("تم تحديث الكوبون بنجاح!");
      setTimeout(() => {
        navigate("/coupons");
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError && err.modelErrors) {
        setErrors((prev) => ({ ...prev, ...modelErrorsToFieldErrors(err.modelErrors) }));
      }
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحديث الكوبون");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الكوبون..." />;
  }

  const valueLabel =
    formData.discountType === "1"
      ? "القيمة (نسبة %)"
      : formData.discountType === "2"
        ? "القيمة (مبلغ ثابت)"
        : "القيمة";

  const valuePlaceholder =
    formData.discountType === "1"
      ? "1 - 100"
      : formData.discountType === "2"
        ? "0 أو أكثر"
        : "أدخل القيمة";

  return (
    <div dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">تعديل الكوبون</h1>
        <p className="text-slate-600">قم بتعديل معلومات الكوبون أدناه</p>
      </div>

      <div className="bg-white rounded-2xl p-8 mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <div className="bg-slate-50 p-4 rounded-lg mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">معلومات الكوبون</h2>

            <FormInput
              label="الكود"
              name="code"
              value={formData.code}
              onChange={handleChange}
              error={errors.code}
              required
              maxLength={50}
              placeholder="مثال: SALE20"
            />

            <SelectInput
              label="نوع الخصم"
              name="discountType"
              value={formData.discountType}
              onChange={handleChange}
              options={getDiscountTypeOptions()}
              error={errors.discountType}
              required
              placeholder="اختر نوع الخصم"
            />

            <FormInput
              label={valueLabel}
              name="value"
              type="number"
              value={formData.value}
              onChange={handleChange}
              error={errors.value}
              required
              placeholder={valuePlaceholder}
            />

            <FormInput
              label="تاريخ الانتهاء"
              name="expireOn"
              type="date"
              value={formData.expireOn}
              onChange={handleChange}
              placeholder="اختياري"
            />

            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">نشط</span>
              </label>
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
              onClick={() => navigate("/coupons")}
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
