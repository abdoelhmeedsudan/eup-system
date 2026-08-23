import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseLessonService, type CourseLesson } from "../../services/courseLessonService";
import { courseSectionService } from "../../services/courseSectionService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { LessonContentType } from "../../utils/enums";

export function CourseLessonDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [lesson, setLesson] = useState<CourseLesson | null>(null);
  const [sectionTitle, setSectionTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      loadLesson();
    }
  }, [id]);

  const loadLesson = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const data = await courseLessonService.getById(id);
      setLesson(data);

      if (data.sectionId) {
        try {
          const section = await courseSectionService.getById(data.sectionId);
          setSectionTitle(section.titleAr);
        } catch {
          setSectionTitle(data.sectionId);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الدرس");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الدرس..." />;
  }

  if (error && !lesson) {
    return (
      <div>
        <ErrorAlert message={error} />
        <button
          onClick={() => navigate("/course-lessons")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  const contentType = lesson?.contentType;

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">تفاصيل الدرس</h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/course-lessons/${id}/edit`)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            تعديل
          </button>
          <button
            onClick={() => navigate("/course-lessons")}
            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
          >
            العودة للقائمة
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {lesson && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الترتيب</h3>
              <p className="text-lg text-slate-900">{lesson.order}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">القسم</h3>
              <p className="text-lg text-slate-900">{sectionTitle || lesson.sectionId}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان (عربي)</h3>
              <p className="text-lg text-slate-900">{lesson.titleAr}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">العنوان (إنجليزي)</h3>
              <p className="text-lg text-slate-900">{lesson.titleEn}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">نوع المحتوى</h3>
              <p className="text-lg text-slate-900">{(contentType !== undefined && LessonContentType[contentType]) || contentType}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">المدة (دقيقة)</h3>
              <p className="text-lg text-slate-900">{lesson.durationMinutes}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">معاينة مجانية</h3>
              <p className="text-lg text-slate-900">{lesson.isFreePreview ? "نعم" : "لا"}</p>
            </div>

            {(contentType === 1 || contentType === 3 || contentType === 4) && lesson.contentUrl && (
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-slate-500 mb-1">رابط المحتوى</h3>
                <a
                  href={lesson.contentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg text-blue-600 hover:underline break-all"
                >
                  {lesson.contentUrl}
                </a>
              </div>
            )}

            {contentType === 2 && (
              <>
                <div className="md:col-span-2">
                  <h3 className="text-sm font-medium text-slate-500 mb-1">المحتوى (عربي)</h3>
                  <p className="text-lg text-slate-900 whitespace-pre-wrap">{lesson.contentAr}</p>
                </div>
                <div className="md:col-span-2">
                  <h3 className="text-sm font-medium text-slate-500 mb-1">المحتوى (إنجليزي)</h3>
                  <p className="text-lg text-slate-900 whitespace-pre-wrap">{lesson.contentEn}</p>
                </div>
              </>
            )}

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">ID</h3>
              <p className="text-lg text-slate-900">{lesson.id}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
