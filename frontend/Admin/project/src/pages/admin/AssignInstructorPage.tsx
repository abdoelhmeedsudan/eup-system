import { useState } from "react";
import { adminService } from "../../services/adminService";
import { FormInput } from "../../components/common/FormInput";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";

export function AssignInstructorPage() {
  const [userId, setUserId] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserId(e.target.value);
    if (fieldError) setFieldError("");
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!userId.trim()) {
      setFieldError("معرف المستخدم مطلوب");
      setError("يرجى إدخال معرف المستخدم");
      return;
    }

    setLoading(true);

    try {
      const message = await adminService.assignInstructor(userId.trim());
      setSuccess(message);
      setUserId("");
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تعيين المدرّس");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">تعيين مدرّس</h1>
        <p className="text-slate-600">تعيين مستخدم موجود بدور Instructor (Admin فقط)</p>
      </div>

      <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
        <p className="font-medium mb-1">تنبيه</p>
        <p className="text-sm">
          لا يوجد endpoint لقائمة المستخدمين — أدخل <strong>userId</strong> يدوياً (انسخه من مكان آخر، مثل قاعدة البيانات أو JWT).
        </p>
      </div>

      <div className="bg-white rounded-2xl p-8 mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <ErrorAlert message={error} onClose={() => setError("")} />
          <SuccessAlert message={success} onClose={() => setSuccess("")} />

          <div className="bg-slate-50 p-4 rounded-lg mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">بيانات التعيين</h2>

            <FormInput
              label="معرف المستخدم (userId)"
              name="userId"
              value={userId}
              onChange={handleChange}
              error={fieldError}
              required
              placeholder="أدخل معرف المستخدم..."
            />
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-200">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-l from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
            >
              {loading ? "جاري التعيين..." : "تعيين كمدرّس"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
