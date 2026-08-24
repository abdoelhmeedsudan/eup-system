import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { courseSectionService, type CourseSection } from "../../services/courseSectionService";
import { courseService, type Course } from "../../services/courseService";
import { DataTable, type DataTableColumn } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { Pagination } from "../../components/common/Pagination";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";

export function CourseSectionListPage() {
  const navigate = useNavigate();
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; section: CourseSection | null }>({
    isOpen: false,
    section: null,
  });

  const [filters, setFilters] = useState({
    searchTerm: "",
    courseId: "",
    pageNumber: 1,
    pageSize: 10,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  useEffect(() => {
    loadCourses();
    loadSections();
  }, [filters.pageNumber, filters.pageSize, filters.searchTerm, filters.courseId]);

  const loadCourses = async () => {
    try {
      const response = await courseService.getAll({ pageSize: 100 });
      setCourses(response.items || []);
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  const loadSections = async () => {
    setLoading(true);
    setError("");
    try {
      const params: { pageNumber: number; pageSize: number; searchTerm?: string; courseId?: string } = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };

      if (filters.searchTerm) params.searchTerm = filters.searchTerm;
      if (filters.courseId) params.courseId = filters.courseId;

      const response = await courseSectionService.getAll(params);

      const sortedItems = [...(response.items || [])].sort((a, b) => a.order - b.order);
      setSections(sortedItems);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الأقسام");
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
    if (!deleteDialog.section) return;

    const deletedId = deleteDialog.section.id;

    try {
      await courseSectionService.delete(deletedId);
      setDeleteDialog({ isOpen: false, section: null });
      setSections((prev) => prev.filter((s) => s.id !== deletedId));
      setPagination((prev) => ({
        ...prev,
        totalItems: Math.max(0, prev.totalItems - 1),
      }));
    } catch (err) {
      setDeleteDialog({ isOpen: false, section: null });
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء حذف القسم");
    }
  };

  const getCourseTitle = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    return course?.titleAr || courseId;
  };

  const columns: DataTableColumn<CourseSection>[] = [
    { key: "order", label: "الترتيب" },
    { key: "titleAr", label: "العنوان (عربي)" },
    { key: "titleEn", label: "العنوان (إنجليزي)" },
    {
      key: "courseId",
      label: "الدورة",
      render: (value) => getCourseTitle(value as string),
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">أقسام الدورات</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadSections}
            title="تحديث"
            className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/course-sections/create")}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            إضافة قسم جديد
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="البحث"
            name="searchTerm"
            value={filters.searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange("searchTerm", e.target.value)}
            placeholder="ابحث في الأقسام..."
          />

          <SelectInput
            label="الدورة"
            name="courseId"
            value={filters.courseId}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("courseId", e.target.value)}
            options={courses.map((c) => ({ value: c.id, label: c.titleAr }))}
            placeholder="جميع الدورات"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <Loader text="جاري التحميل..." />
        ) : (
          <DataTable
            columns={columns}
            data={sections}
            loading={false}
            onView={(section) => navigate(`/course-sections/${section.id}`)}
            onEdit={(section) => navigate(`/course-sections/${section.id}/edit`)}
            onDelete={(section) => setDeleteDialog({ isOpen: true, section })}
          />
        )}
      </div>

      {!loading && sections.length > 0 && (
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
        message={`هل أنت متأكد من حذف القسم "${deleteDialog.section?.titleAr}"؟`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, section: null })}
        confirmText="حذف"
        cancelText="إلغاء"
      />
    </div>
  );
}
