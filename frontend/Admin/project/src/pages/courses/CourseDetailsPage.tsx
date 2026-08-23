import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseService, type Course } from "../../services/courseService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { CourseStatus, CourseLevel } from "../../utils/enums";

export function CourseDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      loadCourse();
    }
  }, [id]);

  const loadCourse = async () => {
    if (!id) return;
    
    setLoading(true);
    setError("");
    try {
      const data = await courseService.getById(id);
      setCourse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الدورة");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الدورة..." />;
  }

  if (error && !course) {
    return (
      <div>
        <ErrorAlert message={error} />
        <button
          onClick={() => navigate("/courses")}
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
        <h1 className="text-3xl font-bold text-slate-800">تفاصيل الدورة</h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/course-ratings?courseId=${id}`)}
            className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition"
          >
            التقييمات
          </button>
          <button
            onClick={() => navigate(`/courses/${id}/edit`)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            تعديل
          </button>
          <button
            onClick={() => navigate("/courses")}
            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
          >
            العودة للقائمة
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {course && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">ID</h3>
              <p className="text-lg text-slate-900">{course.id}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان (عربي)</h3>
              <p className="text-lg text-slate-900">{course.titleAr}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان (إنجليزي)</h3>
              <p className="text-lg text-slate-900">{course.titleEn}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان الفرعي (عربي)</h3>
              <p className="text-lg text-slate-900">{course.subtitleAr || "-"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان الفرعي (إنجليزي)</h3>
              <p className="text-lg text-slate-900">{course.subtitleEn || "-"}</p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-medium text-slate-500 mb-1">الوصف (عربي)</h3>
              <p className="text-lg text-slate-900 whitespace-pre-wrap">{course.descriptionAr || "-"}</p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-medium text-slate-500 mb-1">الوصف (إنجليزي)</h3>
              <p className="text-lg text-slate-900 whitespace-pre-wrap">{course.descriptionEn || "-"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الفئة</h3>
              <p className="text-lg text-slate-900">{course.categoryId || "-"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">المستوى</h3>
              <p className="text-lg text-slate-900">{CourseLevel[course.level] || course.level || "-"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الحالة</h3>
              <p className="text-lg text-slate-900">{CourseStatus[course.status] || course.status || "-"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">السعر</h3>
              <p className="text-lg text-slate-900">{course.price || 0} {course.currency || ""}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">المدة المقدرة</h3>
              <p className="text-lg text-slate-900">{course.estimatedDurationMinutes || 0} دقيقة</p>
            </div>

            {course.coverImageUrl && (
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-slate-500 mb-1">صورة الغلاف</h3>
                <a href={course.coverImageUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {course.coverImageUrl}
                </a>
              </div>
            )}

            {course.promoVideoUrl && (
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-slate-500 mb-1">الفيديو الترويجي</h3>
                <a href={course.promoVideoUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {course.promoVideoUrl}
                </a>
              </div>
            )}

            {course.instructorId && (
              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-1">معرف المدرب</h3>
                <p className="text-lg text-slate-900">{course.instructorId}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">التقييم المتوسط</h3>
              <p className="text-lg text-slate-900">{course.averageRating || 0}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">عدد التقييمات</h3>
              <p className="text-lg text-slate-900">{course.ratingsCount || 0}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">عدد التسجيلات</h3>
              <p className="text-lg text-slate-900">{course.enrollmentsCount || 0}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
