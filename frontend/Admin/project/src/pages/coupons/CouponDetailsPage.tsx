import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { couponService, type Coupon } from "../../services/couponService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { DiscountType } from "../../utils/enums";

function formatExpireOn(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function CouponDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      loadCoupon();
    }
  }, [id]);

  const loadCoupon = async () => {
    if (!id) return;

    setLoading(true);
    setError("");
    try {
      const data = await couponService.getById(id);
      setCoupon(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء تحميل الكوبون");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="جاري تحميل الكوبون..." />;
  }

  if (error && !coupon) {
    return (
      <div>
        <ErrorAlert message={error} />
        <button
          onClick={() => navigate("/coupons")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  const valueDisplay =
    coupon?.discountType === 1
      ? `${coupon.value}%`
      : coupon?.discountType === 2
        ? `${coupon.value}`
        : coupon?.value;

  return (
    <div dir="rtl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">تفاصيل الكوبون</h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/coupons/${id}/edit`)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            تعديل
          </button>
          <button
            onClick={() => navigate("/coupons")}
            className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
          >
            العودة للقائمة
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onClose={() => setError("")} />

      {coupon && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">الكود</h3>
              <p className="text-lg font-mono text-slate-900">{coupon.code}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">نوع الخصم</h3>
              <p className="text-lg text-slate-900">{DiscountType[coupon.discountType] || coupon.discountType}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">القيمة</h3>
              <p className="text-lg text-slate-900">{valueDisplay}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">تاريخ الانتهاء</h3>
              <p className="text-lg text-slate-900">{formatExpireOn(coupon.expireOn)}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">نشط</h3>
              <p className="text-lg text-slate-900">{coupon.isActive ? "نعم" : "لا"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">ID</h3>
              <p className="text-lg text-slate-900">{coupon.id}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
