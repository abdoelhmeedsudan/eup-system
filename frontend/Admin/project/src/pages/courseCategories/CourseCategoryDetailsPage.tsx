import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { courseCategoryService, type CourseCategory } from "../../services/courseCategoryService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";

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
        <h1 className="text-3xl font-bold text-slate-800">تفاصيل الفئة</h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/course-categories/${id}/edit`)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            تعديل
          </button>
          <button
            onClick={() => navigate("/course-categories")}
            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
          >
            العودة للقائمة
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {category && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">ID</h3>
              <p className="text-lg text-slate-900">{category.id}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الكود</h3>
              <p className="text-lg text-slate-900">{category.code}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الاسم (عربي)</h3>
              <p className="text-lg text-slate-900">{category.nameAr}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الاسم (إنجليزي)</h3>
              <p className="text-lg text-slate-900">{category.nameEn}</p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-medium text-slate-500 mb-1">الوصف (عربي)</h3>
              <p className="text-lg text-slate-900 whitespace-pre-wrap">{category.descriptionAr || "-"}</p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-medium text-slate-500 mb-1">الوصف (إنجليزي)</h3>
              <p className="text-lg text-slate-900 whitespace-pre-wrap">{category.descriptionEn || "-"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
