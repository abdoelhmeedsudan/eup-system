import { ArrowRight, Save, X } from "lucide-react";

interface FormPageHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  backLabel?: string;
}

export function FormPageHeader({ title, subtitle, onBack, backLabel = "العودة للقائمة" }: FormPageHeaderProps) {
  return (
    <div className="mb-8 flex items-start justify-between flex-wrap gap-3">
      <div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">{title}</h1>
        {subtitle && <p className="text-slate-600">{subtitle}</p>}
      </div>
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition font-medium"
      >
        <ArrowRight className="w-4 h-4" />
        {backLabel}
      </button>
    </div>
  );
}

export function FormCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-primary-600 p-8 mb-8">
      {children}
    </div>
  );
}

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
}

export function FormSection({ title, children }: FormSectionProps) {
  return (
    <div>
      <h2 className="text-base font-bold text-slate-800 mb-5 pb-3 border-b border-slate-200 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-primary-600" />
        {title}
      </h2>
      <div className="space-y-6">{children}</div>
    </div>
  );
}

interface FormCheckboxRowProps {
  label: string;
  name: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function FormCheckboxRow({ label, name, checked, onChange }: FormCheckboxRowProps) {
  return (
    <label className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-lg cursor-pointer hover:border-slate-300 transition">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
      />
      <span className="text-sm font-medium text-slate-700">{label}</span>
    </label>
  );
}

interface FormActionsProps {
  onCancel: () => void;
  submitting: boolean;
  submitLabel?: string;
  submittingLabel?: string;
  cancelLabel?: string;
}

export function FormActions({
  onCancel,
  submitting,
  submitLabel = "حفظ",
  submittingLabel = "جاري الحفظ...",
  cancelLabel = "إلغاء",
}: FormActionsProps) {
  return (
    <div className="flex gap-3 pt-6 border-t border-slate-200">
      <button
        type="submit"
        disabled={submitting}
        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-l from-primary-600 to-primary-700 text-white rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30"
      >
        {submitting ? (
          <>
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            {submittingLabel}
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            {submitLabel}
          </>
        )}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="flex items-center gap-2 px-6 py-3 bg-white text-slate-700 border border-slate-300 rounded-lg font-medium hover:bg-slate-50 transition"
      >
        <X className="w-4 h-4" />
        {cancelLabel}
      </button>
    </div>
  );
}
