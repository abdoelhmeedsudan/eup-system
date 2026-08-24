import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseSectionService, type CourseSection } from "../../services/courseSectionService";
import { courseService } from "../../services/courseService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { DetailPageHeader, DetailCard, DetailSection, DetailField } from "../../components/common/DetailView";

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
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl">
      <DetailPageHeader
        title="تفاصيل القسم"
        onBack={() => navigate("/course-sections")}
        onEdit={() => navigate(`/course-sections/${id}/edit`)}
      />

      <ErrorAlert message={error} onClose={() => setError("")} />

      {section && (
        <DetailCard>
          <DetailSection>
            <DetailField label="العنوان (عربي)" value={section.titleAr} />
            <DetailField label="العنوان (إنجليزي)" value={section.titleEn} />
            <DetailField label="الدورة" value={courseTitle || section.courseId} />
            <DetailField label="الترتيب" value={section.order} />
          </DetailSection>
        </DetailCard>
      )}
    </div>
  );
}
