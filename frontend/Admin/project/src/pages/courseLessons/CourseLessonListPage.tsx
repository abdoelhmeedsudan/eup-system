import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseLessonService } from "../../services/courseLessonService";
import { courseSectionService } from "../../services/courseSectionService";
import { DataTable } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { Pagination } from "../../components/common/Pagination";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { LessonContentType, getLessonContentTypeOptions } from "../../utils/enums";

export function CourseLessonListPage() {
  const navigate = useNavigate();
  const [lessons, setLessons] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, lesson: null as any });

  const [filters, setFilters] = useState({
    searchTerm: "",
    sectionId: "",
    contentType: "",
    pageNumber: 1,
    pageSize: 10,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  useEffect(() => {
    loadSections();
    loadLessons();
  }, [filters.pageNumber, filters.pageSize, filters.searchTerm, filters.sectionId, filters.contentType]);

  const loadSections = async () => {
    try {
      const response = await courseSectionService.getAll({ pageSize: 100 });
      setSections(response.items || []);
    } catch (err) {
      console.error("Error loading sections:", err);
    }
  };

  const loadLessons = async () => {
    setLoading(true);
    setError("");
    try {
      const params: any = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };

      if (filters.searchTerm) params.searchTerm = filters.searchTerm;
      if (filters.sectionId) params.sectionId = filters.sectionId;
      if (filters.contentType) params.contentType = parseInt(filters.contentType);

      const response = await courseLessonService.getAll(params);

      const sortedItems = [...(response.items || [])].sort((a, b) => a.order - b.order);
      setLessons(sortedItems);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تحميل الدروس");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters({ ...filters, [name]: value, pageNumber: 1 });
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, pageNumber: page });
  };

  const handlePageSizeChange = (size: number) => {
    setFilters({ ...filters, pageSize: size, pageNumber: 1 });
  };

  const handleDelete = async () => {
    if (!deleteDialog.lesson) return;

    const deletedId = deleteDialog.lesson.id;

    try {
      await courseLessonService.delete(deletedId);
      setDeleteDialog({ isOpen: false, lesson: null });
      setLessons((prev) => prev.filter((l) => l.id !== deletedId));
      setPagination((prev) => ({
        ...prev,
        totalItems: Math.max(0, prev.totalItems - 1),
      }));
    } catch (err: any) {
      setDeleteDialog({ isOpen: false, lesson: null });
      const message =
        err?.message ||
        err?.errors?.join(", ") ||
        "حدث خطأ أثناء حذف الدرس";
      setError(message);
    }
  };

  const columns = [
    { key: "order", label: "الترتيب" },
    { key: "titleAr", label: "العنوان (عربي)" },
    {
      key: "contentType",
      label: "نوع المحتوى",
      render: (value: number) => LessonContentType[value] || value,
    },
    { key: "durationMinutes", label: "المدة (دقيقة)" },
    {
      key: "isFreePreview",
      label: "معاينة مجانية",
      render: (value: boolean) => (value ? "نعم" : "لا"),
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">دروس الدورات</h1>
        <button
          onClick={() => navigate("/course-lessons/create")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          إضافة درس جديد
        </button>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormInput
            label="البحث"
            name="searchTerm"
            value={filters.searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange("searchTerm", e.target.value)}
            placeholder="ابحث في الدروس..."
          />

          <SelectInput
            label="القسم"
            name="sectionId"
            value={filters.sectionId}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("sectionId", e.target.value)}
            options={sections.map((s) => ({ value: s.id, label: s.titleAr }))}
            placeholder="جميع الأقسام"
          />

          <SelectInput
            label="نوع المحتوى"
            name="contentType"
            value={filters.contentType}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("contentType", e.target.value)}
            options={getLessonContentTypeOptions()}
            placeholder="جميع الأنواع"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <Loader text="جاري التحميل..." />
        ) : (
          <DataTable
            columns={columns}
            data={lessons}
            loading={false}
            onView={(lesson: any) => navigate(`/course-lessons/${lesson.id}`)}
            onEdit={(lesson: any) => navigate(`/course-lessons/${lesson.id}/edit`)}
            onDelete={(lesson: any) => setDeleteDialog({ isOpen: true, lesson })}
          />
        )}
      </div>

      {!loading && lessons.length > 0 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          pageSize={filters.pageSize}
          totalItems={pagination.totalItems}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف الدرس "${deleteDialog.lesson?.titleAr}"؟`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, lesson: null })}
        confirmText="حذف"
        cancelText="إلغاء"
      />
    </div>
  );
}
