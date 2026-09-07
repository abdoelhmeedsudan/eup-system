import { useRef, useState } from "react";
import { UploadCloud, X, Loader2 } from "lucide-react";
import { fileAttachmentService } from "../../services/fileAttachmentService";
import { toAbsoluteFileUrl } from "../../services/apiClient";

interface FileUploadProps {
  label?: string;
  /** Id of the record files are attached to. When present, selecting a file uploads immediately. */
  refId?: string;
  /** Existing/uploaded file URL (relative or absolute) to preview. */
  value?: string;
  /** Called once the file has been uploaded (only fires when refId is provided). */
  onUploaded?: (fileUrl: string) => void;
  /** Called as soon as the user picks a file, before any upload — useful when refId isn't known yet (e.g. create forms). */
  onFileSelected?: (file: File | null) => void;
  /** Clears the current value. */
  onClear?: () => void;
  accept?: string;
  maxSizeMB?: number;
  isImage?: boolean;
  hint?: string;
  disabled?: boolean;
  error?: string;
  required?: boolean;
}

export function FileUpload({
  label,
  refId,
  value,
  onUploaded,
  onFileSelected,
  onClear,
  accept = "*/*",
  maxSizeMB = 10,
  isImage = false,
  hint,
  disabled = false,
  error,
  required = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");
  const [localPreview, setLocalPreview] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");

  const previewUrl = localPreview || toAbsoluteFileUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLocalError("");

    if (file.size > maxSizeMB * 1024 * 1024) {
      setLocalError(`حجم الملف يجب ألا يتجاوز ${maxSizeMB} ميجابايت`);
      e.target.value = "";
      return;
    }

    setFileName(file.name);
    if (isImage) {
      setLocalPreview(URL.createObjectURL(file));
    }

    onFileSelected?.(file);

    if (!refId) {
      // Deferred mode: caller will upload after the parent record is created.
      return;
    }

    setUploading(true);
    try {
      const uploaded = await fileAttachmentService.upload(refId, [file]);
      const url = uploaded[0]?.fileUrl;
      if (url) {
        onUploaded?.(url);
      } else {
        setLocalError("لم يتم استلام رابط الملف من الخادم");
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "حدث خطأ أثناء رفع الملف");
    } finally {
      setUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleClear = () => {
    setLocalPreview("");
    setFileName("");
    setLocalError("");
    onFileSelected?.(null);
    onClear?.();
  };

  return (
    <div className="mb-4">
      {label && (
        <div className="block text-sm font-medium text-slate-700 mb-2">
          {label}
          {required && <span className="text-red-500 mr-1">*</span>}
        </div>
      )}

      {isImage && previewUrl ? (
        <div className="relative w-40 h-40 mb-3 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
          <img src={previewUrl} alt={label || "preview"} className="w-full h-full object-cover" />
          {!disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute top-1 left-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : null}

      {!isImage && (fileName || value) ? (
        <div className="flex items-center justify-between px-4 py-2 mb-3 border border-slate-200 rounded-lg bg-slate-50 text-sm text-slate-700">
          <span className="truncate">{fileName || value}</span>
          {!disabled && (
            <button type="button" onClick={handleClear} className="text-slate-500 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : null}

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        className={`w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed rounded-lg transition ${
          error || localError
            ? "border-red-400 text-red-600 hover:border-red-500"
            : "border-slate-300 text-slate-600 hover:border-primary-400 hover:text-primary-600"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>جاري الرفع...</span>
          </>
        ) : (
          <>
            <UploadCloud className="w-5 h-5" />
            <span>{fileName || value ? "استبدال الملف" : "اختر ملفاً للرفع"}</span>
          </>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled || uploading}
      />

      {hint && !localError && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {(localError || error) && <p className="mt-1 text-sm text-red-600">{localError || error}</p>}
    </div>
  );
}
