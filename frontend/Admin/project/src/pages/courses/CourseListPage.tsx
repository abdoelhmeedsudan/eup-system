import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseService } from "../../services/courseService";
import { courseCategoryService } from "../../services/courseCategoryService";
import { DataTable } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { Pagination } from "../../components/common/Pagination";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { getCourseLevelOptions, getCourseStatusOptions, CourseStatus } from "../../utils/enums";

export function CourseListPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, course: null as any });

  // Filters & Pagination
  const [filters, setFilters] = useState({
    searchTerm: "",
    categoryId: "",
    status: "",
    level: "",
    pageNumber: 1,
    pageSize: 10,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  useEffect(() => {
    loadCategories();
    loadCourses();
  }, [filters.pageNumber, filters.pageSize, filters.searchTerm, filters.categoryId, filters.status, filters.level]);

  const loadCategories = async () => {
    try {
      const response = await courseCategoryService.getAll({ pageSize: 100 });
      setCategories(response.items || []);
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  const loadCourses = async () => {
    setLoading(true);
    setError("");
    try {
      const params: any = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };
      
      if (filters.searchTerm) params.searchTerm = filters.searchTerm;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.status) params.status = parseInt(filters.status);
      if (filters.level) params.level = parseInt(filters.level);

      const response = await courseService.getAll(params);
      
      setCourses(response.items || []);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تحميل الدورات");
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
    if (!deleteDialog.course) return;

    try {
      await courseService.delete(deleteDialog.course.id);
      setDeleteDialog({ isOpen: false, course: null });
      loadCourses();
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء حذف الدورة");
    }
  };

  const columns = [
    { key: "titleAr", label: "العنوان (عربي)" },
    { key: "titleEn", label: "العنوان (إنجليزي)" },
    {
      key: "status",
      label: "الحالة",
      render: (value: number) => CourseStatus[value] || value,
    },
    {
      key: "level",
      label: "المستوى",
      render: (value: number) => {
        const levels: Record<number, string> = { 1: "مبتدئ", 2: "متوسط", 3: "متقدم" };
        return levels[value] || value;
      },
    },
    { key: "price", label: "السعر" },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">الدورات</h1>
        <button
          onClick={() => navigate("/courses/create")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          إضافة دورة جديدة
        </button>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FormInput
            label="البحث"
            name="searchTerm"
            value={filters.searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange("searchTerm", e.target.value)}
            placeholder="ابحث في الدورات..."
          />

          <SelectInput
            label="الفئة"
            name="categoryId"
            value={filters.categoryId}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("categoryId", e.target.value)}
            options={categories.map((cat) => ({ value: cat.id, label: cat.nameAr }))}
            placeholder="جميع الفئات"
          />

          <SelectInput
            label="الحالة"
            name="status"
            value={filters.status}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("status", e.target.value)}
            options={getCourseStatusOptions()}
            placeholder="جميع الحالات"
          />

          <SelectInput
            label="المستوى"
            name="level"
            value={filters.level}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("level", e.target.value)}
            options={getCourseLevelOptions()}
            placeholder="جميع المستويات"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <Loader text="جاري التحميل..." />
        ) : (
          <DataTable
            columns={columns}
            data={courses}
            loading={false}
            onView={(course: any) => navigate(`/courses/${course.id}`)}
            onEdit={(course: any) => navigate(`/courses/${course.id}/edit`)}
            onDelete={(course: any) => setDeleteDialog({ isOpen: true, course })}
          />
        )}
      </div>

      {/* Pagination */}
      {!loading && courses.length > 0 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          pageSize={filters.pageSize}
          totalItems={pagination.totalItems}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف الدورة "${deleteDialog.course?.titleAr}"؟`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, course: null })}
        confirmText="حذف"
        cancelText="إلغاء"
      />
    </div>
  );
}
