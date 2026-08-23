import { ENABLE_LEGACY_SUPABASE_CONTENT } from "../../config/features";
import { ContentTab } from "../../components/Dashboard/ContentTab";

export function LegacyContentPage() {
  if (!ENABLE_LEGACY_SUPABASE_CONTENT) {
    return (
      <div dir="rtl">
        <h1 className="text-3xl font-bold text-slate-800 mb-4">المحتوى (Legacy)</h1>
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-4 rounded-lg">
          <p className="font-medium mb-2">هذه الشاشة معطّلة</p>
          <p className="text-sm">
            إدارة المحتوى تعتمد على Supabase القديم ولا يوجد لها مقابل في الـ API الحالي.
            لتفعيلها مؤقتاً: عيّن{" "}
            <code className="bg-amber-100 px-1 rounded">VITE_ENABLE_LEGACY_SUPABASE_CONTENT=true</code>
            {" "}ثم أعد تشغيل التطبيق.
          </p>
        </div>
      </div>
    );
  }

  return <ContentTab />;
}
