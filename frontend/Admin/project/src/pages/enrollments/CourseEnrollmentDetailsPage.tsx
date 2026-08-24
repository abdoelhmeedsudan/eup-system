import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseEnrollmentService, type CourseEnrollment } from "../../services/courseEnrollmentService";
import { courseService } from "../../services/courseService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { SuccessAlert } from "../../components/common/SuccessAlert";
import { Loader } from "../../components/common/Loader";
import { SelectInput } from "../../components/common/SelectInput";
import { EnrollmentStatus, getEnrollmentStatusOptions } from "../../utils/enums";
import { DetailPageHeader, DetailCard, DetailSection, DetailField } from "../../components/common/DetailView";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function ProgressBar({ percent }: { percent: number }) {
  const value = Math.min(100, Math.max(0, percent ?? 0));
  return (
    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
      <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden max-w-md">
        <div
          className="h-full bg-primary-600 rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-primary-700">{value}%</span>
    </div>
  );
}

export function CourseEnrollmentDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [enrollment, setEnrollment] = useState<CourseEnrollment | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusValue, setStatusValue] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  useEffect(() => {
    if (id) {
      loadEnrollment();
    }
  }, [id]);

  const loadEnrollment = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const data = await courseEnrollmentService.getById(id);
      setEnrollment(data);
      setStatusValue(data.status?.toString() || "");

      if (data.courseId) {
        try {
          const course = await courseService.getById(data.courseId);
          setCourseTitle(course.titleAr);
        } catch {
          setCourseTitle(data.courseId);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل التسجيل");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusSave = async () => {
    if (!id || !enrollment) return;

    setError("");
    setSuccess("");
    setSavingStatus(true);

    try {
      const updated = await courseEnrollmentService.update(id, {
        id: enrollment.id,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        status: parseInt(statusValue),
        progressPercent: enrollment.progressPercent,
        completedOn: enrollment.completedOn,
        paymentId: enrollment.paymentId,
      });
      setEnrollment(updated);
      setStatusValue(updated.status?.toString() || "");
      setSuccess("تم تحديث حالة التسجيل بنجاح!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحديث الحالة");
    } finally {
      setSavingStatus(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل التسجيل..." />;
  }

  if (error && !enrollment) {
    return (
      <div>
        <ErrorAlert message={error} />
        <button
          onClick={() => navigate("/enrollments")}
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl">
      <DetailPageHeader title="تفاصيل التسجيل" onBack={() => navigate("/enrollments")} />

      <ErrorAlert message={error} onClose={() => setError("")} />
      <SuccessAlert message={success} onClose={() => setSuccess("")} />

      {enrollment && (
        <DetailCard>
          <DetailSection>
            <DetailField label="معرف الطالب" value={enrollment.studentId} mono />
            <DetailField label="الدورة" value={courseTitle || enrollment.courseId} />
            <DetailField label="معرف الدفع" value={enrollment.paymentId || "—"} mono />
            <DetailField label="تاريخ الإكمال" value={formatDate(enrollment.completedOn)} />

            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">الحالة</h3>
              <div className="flex items-end gap-3">
                <div className="flex-1 max-w-xs">
                  <SelectInput
                    name="status"
                    value={statusValue}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusValue(e.target.value)}
                    options={getEnrollmentStatusOptions()}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleStatusSave}
                  disabled={savingStatus || !statusValue || parseInt(statusValue) === enrollment.status}
                  className="px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {savingStatus ? "جاري الحفظ..." : "حفظ الحالة"}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                الحالة الحالية: {EnrollmentStatus[enrollment.status] || enrollment.status}
              </p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">نسبة التقدم</h3>
              <ProgressBar percent={enrollment.progressPercent} />
            </div>
          </DetailSection>
        </DetailCard>
      )}
    </div>
  );
}
