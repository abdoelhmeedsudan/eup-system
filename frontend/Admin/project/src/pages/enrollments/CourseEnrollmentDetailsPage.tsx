import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseEnrollmentService } from "../../services/courseEnrollmentService";
import { courseService } from "../../services/courseService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { EnrollmentStatus } from "../../utils/enums";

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
    <div className="flex items-center gap-3">
      <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden max-w-md">
        <div
          className="h-full bg-blue-600 rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-sm font-medium text-slate-700">{value}%</span>
    </div>
  );
}

export function CourseEnrollmentDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [enrollment, setEnrollment] = useState<any>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

      if (data.courseId) {
        try {
          const course = await courseService.getById(data.courseId);
          setCourseTitle(course.titleAr);
        } catch {
          setCourseTitle(data.courseId);
        }
      }
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تحميل التسجيل");
    } finally {
      setLoading(false);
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
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">تفاصيل التسجيل</h1>
        <button
          onClick={() => navigate("/enrollments")}
          className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
        >
          العودة للقائمة
        </button>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {enrollment && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">معرف الطالب</h3>
              <p className="text-lg text-slate-900 break-all">{enrollment.studentId}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الدورة</h3>
              <p className="text-lg text-slate-900">{courseTitle || enrollment.courseId}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الحالة</h3>
              <p className="text-lg text-slate-900">
                {EnrollmentStatus[enrollment.status] || enrollment.status}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">معرف الدفع</h3>
              <p className="text-lg text-slate-900 break-all">{enrollment.paymentId || "—"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">تاريخ الإكمال</h3>
              <p className="text-lg text-slate-900">{formatDate(enrollment.completedOn)}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">ID</h3>
              <p className="text-lg text-slate-900 break-all">{enrollment.id}</p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-medium text-slate-500 mb-2">نسبة التقدم</h3>
              <ProgressBar percent={enrollment.progressPercent} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
