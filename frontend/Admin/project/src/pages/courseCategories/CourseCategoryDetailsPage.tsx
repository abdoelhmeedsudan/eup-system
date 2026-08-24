import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseCategoryService, type CourseCategory } from "../../services/courseCategoryService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { DetailPageHeader, DetailCard, DetailSection, DetailField } from "../../components/common/DetailView";

export function CourseCategoryDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [category, setCategory] = useState<CourseCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      loadCategory();
    }
  }, [id]);

  const loadCategory = async () => {
    if (!id) return;
    
    setLoading(true);
    setError("");
    try {
      const data = await courseCategoryService.getById(id);
      setCategory(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الفئة");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الفئة..." />;
  }

  if (error && !category) {
    return (
      <div>
        <ErrorAlert message={error} />
        <button
          onClick={() => navigate("/course-categories")}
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
        title="تفاصيل الفئة"
        onBack={() => navigate("/course-categories")}
        onEdit={() => navigate(`/course-categories/${id}/edit`)}
      />

      <ErrorAlert message={error} onClose={() => setError("")} />

      {category && (
        <DetailCard>
          <DetailSection>
            <DetailField label="الاسم (عربي)" value={category.nameAr} />
            <DetailField label="الاسم (إنجليزي)" value={category.nameEn} />
            <DetailField label="الكود" value={category.code} mono />
          </DetailSection>

          <DetailSection title="الوصف">
            <DetailField label="الوصف (عربي)" value={category.descriptionAr || "-"} span />
            <DetailField label="الوصف (إنجليزي)" value={category.descriptionEn || "-"} span />
          </DetailSection>
        </DetailCard>
      )}
    </div>
  );
}
