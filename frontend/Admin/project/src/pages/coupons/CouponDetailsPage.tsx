import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { couponService, type Coupon } from "../../services/couponService";
import { ErrorAlert } from "../../components/common/ErrorAlert";
import { Loader } from "../../components/common/Loader";
import { DiscountType } from "../../utils/enums";
import { DetailPageHeader, DetailCard, DetailSection, DetailField, YesNoBadge } from "../../components/common/DetailView";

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
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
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
      <DetailPageHeader
        title="تفاصيل الكوبون"
        onBack={() => navigate("/coupons")}
        onEdit={() => navigate(`/coupons/${id}/edit`)}
      />

      <ErrorAlert message={error} onClose={() => setError("")} />

      {coupon && (
        <DetailCard>
          <DetailSection>
            <DetailField label="الكود" value={coupon.code} mono />
            <DetailField label="نوع الخصم" value={DiscountType[coupon.discountType] || coupon.discountType} />
            <DetailField label="القيمة" value={valueDisplay} />
            <DetailField label="تاريخ الانتهاء" value={formatExpireOn(coupon.expireOn)} />
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">نشط</h3>
              <YesNoBadge value={coupon.isActive} />
            </div>
          </DetailSection>
        </DetailCard>
      )}
    </div>
  );
}
