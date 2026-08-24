import { ArrowRight, Pencil } from "lucide-react";

interface DetailPageHeaderProps {
  title: string;
  onBack: () => void;
  backLabel?: string;
  onEdit?: () => void;
  editLabel?: string;
  actions?: React.ReactNode;
}

export function DetailPageHeader({
  title,
  onBack,
  backLabel = "العودة للقائمة",
  onEdit,
  editLabel = "تعديل",
  actions,
}: DetailPageHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
      <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
      <div className="flex gap-2">
        {actions}
        {onEdit && (
          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
          >
            <Pencil className="w-4 h-4" />
            {editLabel}
          </button>
        )}
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition font-medium"
        >
          <ArrowRight className="w-4 h-4" />
          {backLabel}
        </button>
      </div>
    </div>
  );
}

export function DetailCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 border-t-4 border-t-primary-600 p-6 sm:p-8">
      {children}
    </div>
  );
}

export function DetailSection({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 last:mb-0">
      {title && (
        <h2 className="text-sm font-bold text-primary-700 uppercase tracking-wide mb-4 pb-2 border-b border-slate-100">
          {title}
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>
    </div>
  );
}

interface DetailFieldProps {
  label: string;
  value: React.ReactNode;
  span?: boolean;
  mono?: boolean;
}

export function DetailField({ label, value, span, mono }: DetailFieldProps) {
  return (
    <div className={span ? "md:col-span-2" : undefined}>
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">{label}</h3>
      <div
        className={`text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 whitespace-pre-wrap break-words ${
          mono ? "font-mono text-sm" : "text-base"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export function DetailLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block text-primary-600 hover:text-primary-800 hover:underline break-all bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5"
    >
      {href}
    </a>
  );
}

export function YesNoBadge({ value, yesLabel = "نعم", noLabel = "لا" }: { value: boolean; yesLabel?: string; noLabel?: string }) {
  return value ? (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-700">
      <span className="w-1.5 h-1.5 rounded-full bg-primary-600" />
      {yesLabel}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-600">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
      {noLabel}
    </span>
  );
}
