import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseEnrollmentService } from "../../services/courseEnrollmentService";
import { courseService } from "../../services/courseService";
import { DataTable } from "../../components/common/DataTable";
import { SelectInput } from "../../components/common/SelectInput";
import { Pagination } from "../../components/common/Pagination";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { EnrollmentStatus, getEnrollmentStatusOptions } from "../../utils/enums";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ProgressBar({ percent }: { percent: number }) {
  const value = Math.min(100, Math.max(0, percent ?? 0));
  return (
    <div className="flex items-center gap-2 min-w-[140px]">
      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs text-slate-600 w-10 text-left">{value}%</span>
    </div>
  );
}

export function CourseEnrollmentListPage() {
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    courseId: "",
    status: "",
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
  }, []);

  useEffect(() => {
    loadEnrollments();
  }, [filters.pageNumber, filters.pageSize, filters.courseId, filters.status]);

  const loadCourses = async () => {
    try {
      const response = await courseService.getAll({ pageSize: 100 });
      setCourses(response.items || []);
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  const loadEnrollments = async () => {
    setLoading(true);
    setError("");
    try {
      const params: any = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };

      if (filters.courseId) params.courseId = filters.courseId;
      if (filters.status) params.status = parseInt(filters.status);

      const response = await courseEnrollmentService.getAll(params);

      setEnrollments(response.items || []);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تحميل التسجيلات");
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

  const getCourseTitle = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    return course?.titleAr || courseId;
  };

  const columns = [
    { key: "studentId", label: "معرف الطالب" },
    {
      key: "courseId",
      label: "الدورة",
      render: (value: string) => getCourseTitle(value),
    },
    {
      key: "status",
      label: "الحالة",
      render: (value: number) => EnrollmentStatus[value] || value,
    },
    {
      key: "progressPercent",
      label: "التقدم",
      render: (value: number) => <ProgressBar percent={value} />,
    },
    {
      key: "completedOn",
      label: "تاريخ الإكمال",
      render: (value: string | null) => formatDate(value),
    },
    {
      key: "paymentId",
      label: "معرف الدفع",
      render: (value: string | null) => value || "—",
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">تسجيلات الدورات</h1>
        <p className="text-slate-500 text-sm mt-1">يُنشأ التسجيل تلقائياً عبر الدفع — عرض فقط</p>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectInput
            label="الدورة"
            name="courseId"
            value={filters.courseId}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("courseId", e.target.value)}
            options={courses.map((c) => ({ value: c.id, label: c.titleAr }))}
            placeholder="جميع الدورات"
          />

          <SelectInput
            label="الحالة"
            name="status"
            value={filters.status}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFilterChange("status", e.target.value)}
            options={getEnrollmentStatusOptions()}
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
            data={enrollments}
            loading={false}
            onView={(enrollment: any) => navigate(`/enrollments/${enrollment.id}`)}
          />
        )}
      </div>

      {!loading && enrollments.length > 0 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          pageSize={filters.pageSize}
          totalItems={pagination.totalItems}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
}
