import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { courseEnrollmentService, type CourseEnrollment } from "../../services/courseEnrollmentService";
import { courseService, type Course } from "../../services/courseService";
import { DataTable, type DataTableColumn } from "../../components/common/DataTable";
import { FormInput } from "../../components/common/FormInput";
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
          className="h-full bg-primary-600 rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs text-slate-600 w-10 text-left">{value}%</span>
    </div>
  );
}

export function CourseEnrollmentListPage() {
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    studentId: "",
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
  }, [filters.pageNumber, filters.pageSize, filters.studentId, filters.courseId, filters.status]);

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
      const params: {
        pageNumber: number;
        pageSize: number;
        studentId?: string;
        courseId?: string;
        status?: number;
      } = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
      };

      if (filters.studentId) params.studentId = filters.studentId;
      if (filters.courseId) params.courseId = filters.courseId;
      if (filters.status) params.status = parseInt(filters.status);

      const response = await courseEnrollmentService.getAll(params);

      setEnrollments(response.items || []);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل التسجيلات");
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

  const columns: DataTableColumn<CourseEnrollment>[] = [
    { key: "studentId", label: "معرف الطالب" },
    {
      key: "courseId",
      label: "الدورة",
      render: (value) => getCourseTitle(value as string),
    },
    {
      key: "status",
      label: "الحالة",
      render: (value) => EnrollmentStatus[value as number] || (value as number),
    },
    {
      key: "progressPercent",
      label: "التقدم",
      render: (value) => <ProgressBar percent={value as number} />,
    },
    {
      key: "completedOn",
      label: "تاريخ الإكمال",
      render: (value) => formatDate(value as string | null),
    },
    {
      key: "paymentId",
      label: "معرف الدفع",
      render: (value) => (value as string | null) || "—",
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">تسجيلات الدورات</h1>
          <p className="text-slate-500 text-sm mt-1">يُنشأ التسجيل تلقائياً عبر الدفع — عرض فقط</p>
        </div>
        <button
          type="button"
          onClick={loadEnrollments}
          title="تحديث"
          className="p-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormInput
            label="معرف الطالب"
            name="studentId"
            value={filters.studentId}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange("studentId", e.target.value)}
            placeholder="ابحث بمعرف الطالب..."
          />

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
            onView={(enrollment) => navigate(`/enrollments/${enrollment.id}`)}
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
