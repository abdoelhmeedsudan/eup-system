interface LoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
}

export function Loader({ size = "md", text = "جاري التحميل..." }: LoaderProps) {
  const sizeClasses: Record<string, string> = {
    sm: "w-8 h-8",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} border-4 border-primary-600 border-t-transparent rounded-full animate-spin`}
      ></div>
      {text && <p className="mt-4 text-slate-600 font-medium">{text}</p>}
    </div>
  );
}
