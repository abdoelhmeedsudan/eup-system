export interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectInputProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  label?: string;
  name: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options?: (SelectOption | string | number)[];
  error?: string;
  required?: boolean;
  placeholder?: string;
}

export function SelectInput({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required = false,
  placeholder = "اختر...",
  disabled = false,
  ...props
}: SelectInputProps) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor={name}>
          {label}
          {required && <span className="text-red-500 mr-1">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition bg-white ${
          error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-slate-300"
        } ${disabled ? "bg-slate-100 cursor-not-allowed" : "hover:border-slate-400"}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const optionValue = typeof option === "object" ? option.value : option;
          const optionLabel = typeof option === "object" ? option.label : option;
          return (
            <option key={optionValue} value={optionValue}>
              {optionLabel}
            </option>
          );
        })}
      </select>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
