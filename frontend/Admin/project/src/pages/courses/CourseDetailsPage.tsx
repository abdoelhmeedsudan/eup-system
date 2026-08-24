import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star } from "lucide-react";
import { courseService, type Course } from "../../services/courseService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { CourseStatus, CourseLevel } from "../../utils/enums";
import { DetailPageHeader, DetailCard, DetailSection, DetailField, DetailLink } from "../../components/common/DetailView";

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
        title="تفاصيل الدورة"
        onBack={() => navigate("/courses")}
        onEdit={() => navigate(`/courses/${id}/edit`)}
        actions={
          <button
            onClick={() => navigate(`/course-ratings?courseId=${id}`)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition font-medium"
          >
            <Star className="w-4 h-4" />
            التقييمات
          </button>
        }
      />

      <ErrorAlert message={error} onClose={() => setError("")} />

      {course && (
        <DetailCard>
          <DetailSection title="المعلومات الأساسية">
            <DetailField label="العنوان (عربي)" value={course.titleAr} />
            <DetailField label="العنوان (إنجليزي)" value={course.titleEn} />
            <DetailField label="العنوان الفرعي (عربي)" value={course.subtitleAr || "-"} />
            <DetailField label="العنوان الفرعي (إنجليزي)" value={course.subtitleEn || "-"} />
          </DetailSection>

          <DetailSection title="الوصف">
            <DetailField label="الوصف (عربي)" value={course.descriptionAr || "-"} span />
            <DetailField label="الوصف (إنجليزي)" value={course.descriptionEn || "-"} span />
          </DetailSection>

          <DetailSection title="التصنيف والتسعير">
            <DetailField label="الفئة" value={course.categoryId || "-"} />
            <DetailField label="المستوى" value={CourseLevel[course.level] || course.level || "-"} />
            <DetailField label="الحالة" value={CourseStatus[course.status] || course.status || "-"} />
            <DetailField label="السعر" value={`${course.price || 0} ${course.currency || ""}`} />
            <DetailField label="المدة المقدرة" value={`${course.estimatedDurationMinutes || 0} دقيقة`} />
            {course.instructorId && <DetailField label="معرف المدرب" value={course.instructorId} mono />}
          </DetailSection>

          {(course.coverImageUrl || course.promoVideoUrl) && (
            <DetailSection title="الوسائط">
              {course.coverImageUrl && (
                <div className="md:col-span-2">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">صورة الغلاف</h3>
                  <DetailLink href={course.coverImageUrl} />
                </div>
              )}
              {course.promoVideoUrl && (
                <div className="md:col-span-2">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">الفيديو الترويجي</h3>
                  <DetailLink href={course.promoVideoUrl} />
                </div>
              )}
            </DetailSection>
          )}

          <DetailSection title="الإحصائيات">
            <DetailField label="التقييم المتوسط" value={course.averageRating || 0} />
            <DetailField label="عدد التقييمات" value={course.ratingsCount || 0} />
            <DetailField label="عدد التسجيلات" value={course.enrollmentsCount || 0} />
          </DetailSection>
        </DetailCard>
      )}
    </div>
  );
}
