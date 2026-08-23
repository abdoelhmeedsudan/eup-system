import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Star } from "lucide-react";
import { courseRatingService } from "../../services/courseRatingService";
import { courseService } from "../../services/courseService";
import { DataTable } from "../../components/common/DataTable";
import { SelectInput } from "../../components/common/SelectInput";
import { Pagination } from "../../components/common/Pagination";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
          }`}
        />
      ))}
    </div>
  );
}

export function CourseRatingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [courseId, setCourseId] = useState(searchParams.get("courseId") || "");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    const paramCourseId = searchParams.get("courseId") || "";
    if (paramCourseId && paramCourseId !== courseId) {
      setCourseId(paramCourseId);
      setPageNumber(1);
    }
  }, [searchParams]);

  useEffect(() => {
    if (courseId) {
      loadRatings();
    } else {
      setRatings([]);
      setPagination({ currentPage: 1, totalPages: 1, totalItems: 0 });
    }
  }, [courseId, pageNumber, pageSize]);

  const loadCourses = async () => {
    try {
      const response = await courseService.getAll({ pageSize: 100 });
      setCourses(response.items || []);
    } catch (err) {
      console.error("Error loading courses:", err);
    }
  };

  const loadRatings = async () => {
    if (!courseId) return;

    setLoading(true);
    setError("");
    try {
      const response = await courseRatingService.getByCourseId(courseId, {
        pageNumber,
        pageSize,
      });

      setRatings(response.items || []);
      setPagination({
        currentPage: response.currentPage,
        totalPages: response.totalPages,
        totalItems: response.totalCount,
      });
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تحميل التقييمات");
    } finally {
      setLoading(false);
    }
  };

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setCourseId(value);
    setPageNumber(1);

    if (value) {
      setSearchParams({ courseId: value });
    } else {
      setSearchParams({});
    }
  };

  const handlePageChange = (page: number) => {
    setPageNumber(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPageNumber(1);
  };

  const columns = [
    { key: "studentName", label: "الطالب" },
    {
      key: "rating",
      label: "التقييم",
      render: (value: number) => <StarRating rating={value} />,
    },
    {
      key: "comment",
      label: "التعليق",
      render: (value: string) => (
        <span className="block max-w-md truncate" title={value}>
          {value || "—"}
        </span>
      ),
    },
    {
      key: "createdOn",
      label: "التاريخ",
      render: (value: string) => formatDate(value),
    },
  ];

  return (
    <div dir="rtl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">تقييمات الدورات</h1>
        <p className="text-slate-500 text-sm mt-1">عرض فقط — لا يوجد moderation حالياً</p>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <SelectInput
          label="الدورة"
          name="courseId"
          value={courseId}
          onChange={handleCourseChange}
          options={courses.map((c) => ({ value: c.id, label: c.titleAr }))}
          placeholder="اختر دورة لعرض تقييماتها"
        />
      </div>

      {!courseId ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-slate-600">
          اختر دورة من القائمة أعلاه لعرض التقييمات
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow">
            {loading ? (
              <Loader text="جاري تحميل التقييمات..." />
            ) : (
              <DataTable columns={columns} data={ratings} loading={false} />
            )}
          </div>

          {!loading && ratings.length > 0 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              pageSize={pageSize}
              totalItems={pagination.totalItems}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </>
      )}
    </div>
  );
}
