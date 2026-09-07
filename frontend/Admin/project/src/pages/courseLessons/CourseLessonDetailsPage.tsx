import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseLessonService, type CourseLesson } from "../../services/courseLessonService";
import { courseSectionService } from "../../services/courseSectionService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { LessonContentType } from "../../utils/enums";
import { HtmlPreviewFrame } from "../../components/common/HtmlPreviewFrame";
import { DetailPageHeader, DetailCard, DetailSection, DetailField, DetailLink, YesNoBadge } from "../../components/common/DetailView";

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
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  const contentType = lesson?.contentType;

  return (
    <div dir="rtl">
      <DetailPageHeader
        title="تفاصيل الدرس"
        onBack={() => navigate("/course-lessons")}
        onEdit={() => navigate(`/course-lessons/${id}/edit`)}
      />

      <ErrorAlert message={error} onClose={() => setError("")} />

      {lesson && (
        <DetailCard>
          <DetailSection title="المعلومات الأساسية">
            <DetailField label="العنوان (عربي)" value={lesson.titleAr} />
            <DetailField label="العنوان (إنجليزي)" value={lesson.titleEn} />
            <DetailField label="القسم" value={sectionTitle || lesson.sectionId} />
            <DetailField label="الترتيب" value={lesson.order} />
            <DetailField label="نوع المحتوى" value={(contentType !== undefined && LessonContentType[contentType]) || contentType} />
            <DetailField label="المدة (دقيقة)" value={lesson.durationMinutes} />
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">معاينة مجانية</h3>
              <YesNoBadge value={!!lesson.isFreePreview} />
            </div>
          </DetailSection>

          {(contentType === 1 || contentType === 3 || contentType === 4) && lesson.contentUrl && (
            <DetailSection title="المحتوى">
              <div className="md:col-span-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">رابط المحتوى</h3>
                <DetailLink href={lesson.contentUrl} />
              </div>
            </DetailSection>
          )}

          {contentType === 2 && (
            <DetailSection title="المحتوى">
              <DetailField label="المحتوى (عربي)" value={lesson.contentAr} span />
              <DetailField label="المحتوى (إنجليزي)" value={lesson.contentEn} span />
            </DetailSection>
          )}

          {contentType === 5 && (
            <DetailSection title="محاكي HTML">
              <div className="md:col-span-2 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">معاينة (عربي)</h3>
                <HtmlPreviewFrame html={lesson.contentAr || ""} />
              </div>
              {lesson.contentEn && (
                <div className="md:col-span-2 space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">معاينة (إنجليزي)</h3>
                  <HtmlPreviewFrame html={lesson.contentEn} />
                </div>
              )}
            </DetailSection>
          )}
        </DetailCard>
      )}
    </div>
  );
}
