interface SuccessAlertProps {
  message?: string;
  onClose?: () => void;
}

export function SuccessAlert({ message, onClose }: SuccessAlertProps) {
  if (!message) return null;

  return (
    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center justify-between">
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="text-green-700 hover:text-green-900 font-bold text-xl"
        >
          ×
        </button>
      )}
    </div>
  );
}
