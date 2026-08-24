import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { courseCategoryService, type CourseCategory } from "../../services/courseCategoryService";
import { DataTable, type DataTableColumn } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
import { Pagination } from "../../components/common/Pagination";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";

export function CourseCategoryListPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; category: CourseCategory | null }>({
    isOpen: false,
    category: null,
  });

  // Filters & Pagination
  const [filters, setFilters] = useState({
    searchTerm: "",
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
  }, [filters.pageNumber, filters.pageSize, filters.searchTerm]);

  const loadCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const params: { pageNumber: number; pageSize: number; searchTerm?: string } = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };

      if (filters.searchTerm) {
        params.searchTerm = filters.searchTerm;
      }

      const response = await courseCategoryService.getAll(params);

      setCategories(response.items || []);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الفئات");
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
    if (!deleteDialog.category) return;

    try {
      await courseCategoryService.delete(deleteDialog.category.id);
      setDeleteDialog({ isOpen: false, category: null });
      loadCategories();
    } catch (err) {
      setDeleteDialog({ isOpen: false, category: null });
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء حذف الفئة");
    }
  };

  const columns: DataTableColumn<CourseCategory>[] = [
    { key: "code", label: "الكود" },
    { key: "nameAr", label: "الاسم (عربي)" },
    { key: "nameEn", label: "الاسم (إنجليزي)" },
    {
      key: "descriptionAr",
      label: "الوصف (عربي)",
      render: (value) => {
        const text = value as string;
        return text ? (text.length > 50 ? `${text.substring(0, 50)}...` : text) : "-";
      },
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">فئات الدورات</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCategories}
            title="تحديث"
            className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/course-categories/create")}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            إضافة فئة جديدة
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
          <FormInput
            label="البحث"
            name="searchTerm"
            value={filters.searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange("searchTerm", e.target.value)}
            placeholder="ابحث في الفئات..."
          />
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <Loader text="جاري التحميل..." />
        ) : (
          <DataTable
            columns={columns}
            data={categories}
            loading={false}
            onView={(category) => navigate(`/course-categories/${category.id}`)}
            onEdit={(category) => navigate(`/course-categories/${category.id}/edit`)}
            onDelete={(category) => setDeleteDialog({ isOpen: true, category })}
          />
        )}
      </div>

      {/* Pagination */}
      {!loading && categories.length > 0 && (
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
        message={`هل أنت متأكد من حذف الفئة "${deleteDialog.category?.nameAr}"؟`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, category: null })}
        confirmText="حذف"
        cancelText="إلغاء"
      />
    </div>
  );
}
