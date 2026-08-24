import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { instructorService, type Instructor } from "../../services/instructorService";
import { DataTable, type DataTableColumn } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
import { Pagination } from "../../components/common/Pagination";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";

export function InstructorListPage() {
  const navigate = useNavigate();
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; instructor: Instructor | null }>({
    isOpen: false,
    instructor: null,
  });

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
    loadInstructors();
  }, [filters.pageNumber, filters.pageSize, filters.searchTerm]);

  const loadInstructors = async () => {
    setLoading(true);
    setError("");
    try {
      const params: { pageNumber: number; pageSize: number; searchTerm?: string } = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };

      if (filters.searchTerm) params.searchTerm = filters.searchTerm;

      const response = await instructorService.getAll(params);

      setInstructors(response.items || []);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل المدرّسين");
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
    if (!deleteDialog.instructor) return;

    const deletedId = deleteDialog.instructor.id;

    try {
      await instructorService.delete(deletedId);
      setDeleteDialog({ isOpen: false, instructor: null });
      setInstructors((prev) => prev.filter((i) => i.id !== deletedId));
      setPagination((prev) => ({
        ...prev,
        totalItems: Math.max(0, prev.totalItems - 1),
      }));
    } catch (err) {
      setDeleteDialog({ isOpen: false, instructor: null });
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء حذف المدرّس");
    }
  };

  const columns: DataTableColumn<Instructor>[] = [
    { key: "fullName", label: "الاسم" },
    { key: "email", label: "البريد الإلكتروني" },
    {
      key: "phoneNumber",
      label: "رقم الهاتف",
      render: (value) => (value as string | null) || "-",
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">المدرّسون</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadInstructors}
            title="تحديث"
            className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/instructors/create")}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            إضافة مدرّس جديد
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
          placeholder="ابحث بالاسم أو البريد الإلكتروني..."
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <Loader text="جاري التحميل..." />
        ) : (
          <DataTable
            columns={columns}
            data={instructors}
            loading={false}
            onDelete={(instructor) => setDeleteDialog({ isOpen: true, instructor })}
          />
        )}
      </div>

      {/* Pagination */}
      {!loading && instructors.length > 0 && (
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
        message={`هل أنت متأكد من حذف المدرّس "${deleteDialog.instructor?.fullName}"؟ لن يمكن حذفه إذا كان لديه دورات مرتبطة به.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, instructor: null })}
        confirmText="حذف"
        cancelText="إلغاء"
      />
    </div>
  );
}
