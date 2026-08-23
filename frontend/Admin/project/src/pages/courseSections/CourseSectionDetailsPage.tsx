import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseSectionService, type CourseSection } from "../../services/courseSectionService";
import { courseService } from "../../services/courseService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";

export function CourseSectionDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [section, setSection] = useState<CourseSection | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      loadSection();
    }
  }, [id]);

  const loadSection = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const data = await courseSectionService.getById(id);
      setSection(data);

      if (data.courseId) {
        try {
          const course = await courseService.getById(data.courseId);
          setCourseTitle(course.titleAr);
        } catch {
          setCourseTitle(data.courseId);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل القسم");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل القسم..." />;
  }

  if (error && !section) {
    return (
      <div>
        <ErrorAlert message={error} />
        <button
          onClick={() => navigate("/course-sections")}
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
        <h1 className="text-3xl font-bold text-slate-800">تفاصيل القسم</h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/course-sections/${id}/edit`)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            تعديل
          </button>
          <button
            onClick={() => navigate("/course-sections")}
            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
          >
            العودة للقائمة
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {section && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الترتيب</h3>
              <p className="text-lg text-slate-900">{section.order}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الدورة</h3>
              <p className="text-lg text-slate-900">{courseTitle || section.courseId}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان (عربي)</h3>
              <p className="text-lg text-slate-900">{section.titleAr}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان (إنجليزي)</h3>
              <p className="text-lg text-slate-900">{section.titleEn}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">ID</h3>
              <p className="text-lg text-slate-900">{section.id}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
