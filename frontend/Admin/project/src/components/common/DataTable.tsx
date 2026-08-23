export function DataTable({ columns, data, loading, onEdit, onDelete, onView }: any) {
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600">جاري التحميل...</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-slate-600">
        لا توجد بيانات
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border border-slate-200 rounded-lg">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((col: any) => (
              <th
                key={col.key}
                className="px-6 py-3 text-right text-xs font-medium text-slate-700 uppercase tracking-wider border-b"
              >
                {col.label}
              </th>
            ))}
            {(onEdit || onDelete || onView) && (
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-700 uppercase tracking-wider border-b">
                الإجراءات
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {data.map((row: any, rowIndex: number) => (
            <tr key={row.id || rowIndex} className="hover:bg-slate-50">
              {columns.map((col: any) => (
                <td key={col.key} className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
              {(onEdit || onDelete || onView) && (
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex gap-2">
                    {onView && (
                      <button
                        onClick={() => onView(row)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        عرض
                      </button>
                    )}
                    {onEdit && (
                      <button
                        onClick={() => onEdit(row)}
                        className="text-green-600 hover:text-green-800 font-medium"
                      >
                        تعديل
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(row)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        حذف
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
