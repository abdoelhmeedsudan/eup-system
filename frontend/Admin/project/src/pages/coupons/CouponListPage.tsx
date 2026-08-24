import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { couponService, type Coupon } from "../../services/couponService";
import { DataTable, type DataTableColumn } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
import { SelectInput } from "../../components/common/SelectInput";
import { Pagination } from "../../components/common/Pagination";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { DiscountType } from "../../utils/enums";

function formatExpireOn(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const isActiveFilterOptions = [
  { value: "true", label: "نشط" },
  { value: "false", label: "غير نشط" },
];

export function CouponListPage() {
  const navigate = useNavigate();
  const [allCoupons, setAllCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; coupon: Coupon | null }>({
    isOpen: false,
    coupon: null,
  });

  const [filters, setFilters] = useState({
    searchTerm: "",
    isActive: "",
    pageNumber: 1,
    pageSize: 10,
  });

  useEffect(() => {
    loadCoupons();
  }, [filters.searchTerm, filters.isActive]);

  const loadCoupons = async () => {
    setLoading(true);
    setError("");
    try {
      const params: { searchTerm?: string; isActive?: boolean } = {};

      if (filters.searchTerm) params.searchTerm = filters.searchTerm;
      if (filters.isActive === "true") params.isActive = true;
      if (filters.isActive === "false") params.isActive = false;

      const response = await couponService.getAll(params);
      setAllCoupons(response.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الكوبونات");
    } finally {
      setLoading(false);
    }
  };

  const totalItems = allCoupons.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / filters.pageSize));

  const paginatedCoupons = useMemo(() => {
    const start = (filters.pageNumber - 1) * filters.pageSize;
    return allCoupons.slice(start, start + filters.pageSize);
  }, [allCoupons, filters.pageNumber, filters.pageSize]);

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
    if (!deleteDialog.coupon) return;

    const deletedId = deleteDialog.coupon.id;

    try {
      await couponService.delete(deletedId);
      setDeleteDialog({ isOpen: false, coupon: null });
      setAllCoupons((prev) => prev.filter((c) => c.id !== deletedId));
    } catch (err) {
      setDeleteDialog({ isOpen: false, coupon: null });
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء حذف الكوبون");
    }
  };

  const columns: DataTableColumn<Coupon>[] = [
    { key: "code", label: "الكود" },
    {
      key: "discountType",
      label: "النوع",
      render: (value) => DiscountType[value as number] || (value as number),
    },
    { key: "value", label: "القيمة" },
    {
      key: "expireOn",
      label: "تاريخ الانتهاء",
      render: (value) => formatExpireOn(value as string | null),
    },
    {
      key: "isActive",
      label: "نشط",
      render: (value) => (value ? "نعم" : "لا"),
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">الكوبونات</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCoupons}
            title="تحديث"
            className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/coupons/create")}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            إضافة كوبون جديد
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
            placeholder="ابحث بالكود..."
          />

          <SelectInput
            label="الحالة"
            name="isActive"
            value={filters.isActive}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("isActive", e.target.value)}
            options={isActiveFilterOptions}
            placeholder="جميع الحالات"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <Loader text="جاري التحميل..." />
        ) : (
          <DataTable
            columns={columns}
            data={paginatedCoupons}
            loading={false}
            onView={(coupon) => navigate(`/coupons/${coupon.id}`)}
            onEdit={(coupon) => navigate(`/coupons/${coupon.id}/edit`)}
            onDelete={(coupon) => setDeleteDialog({ isOpen: true, coupon })}
          />
        )}
      </div>

      {!loading && totalItems > 0 && (
        <Pagination
          currentPage={filters.pageNumber}
          totalPages={totalPages}
          pageSize={filters.pageSize}
          totalItems={totalItems}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف الكوبون "${deleteDialog.coupon?.code}"؟`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, coupon: null })}
        confirmText="حذف"
        cancelText="إلغاء"
      />
    </div>
  );
}
