import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { supabase, ContentItem } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

/** Legacy CMS — Supabase only, no REST API. Gated by VITE_ENABLE_LEGACY_SUPABASE_CONTENT. */
export function ContentTab() {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadContent();
  }, []);

  async function loadContent() {
    const { data } = await supabase
      .from('content_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setContent(data);
  }

  async function handleDelete(id: string) {
    if (confirm('هل أنت متأكد من حذف هذا المحتوى؟')) {
      await supabase.from('content_items').delete().eq('id', id);
      loadContent();
    }
  }

  function handleEdit(item: ContentItem) {
    setEditingItem(item);
    setShowModal(true);
  }

  function handleCreate() {
    setEditingItem(null);
    setShowModal(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-slate-800">إدارة المحتوى</h1>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-gradient-to-l from-primary-600 to-primary-700 text-white px-6 py-3 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 transition shadow-lg shadow-primary-500/30"
        >
          <Plus className="w-5 h-5" />
          إضافة محتوى جديد
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">العنوان</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">الوصف</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">الحالة</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {content.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4 text-slate-800 font-medium">{item.title}</td>
                <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{item.description}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {content.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>لا يوجد محتوى حتى الآن</p>
          </div>
        )}
      </div>

      {showModal && (
        <ContentModal
          item={editingItem}
          onClose={() => {
            setShowModal(false);
            setEditingItem(null);
          }}
          onSave={() => {
            setShowModal(false);
            setEditingItem(null);
            loadContent();
          }}
          userId={user?.id || ''}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    published: 'bg-green-100 text-green-700',
    draft: 'bg-amber-100 text-amber-700',
    archived: 'bg-slate-100 text-slate-700',
  };

  const labels = {
    published: 'منشور',
    draft: 'مسودة',
    archived: 'مؤرشف',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
      {labels[status as keyof typeof labels]}
    </span>
  );
}

function ContentModal({
  item,
  onClose,
  onSave,
  userId,
}: {
  item: ContentItem | null;
  onClose: () => void;
  onSave: () => void;
  userId: string;
}) {
  const [title, setTitle] = useState(item?.title || '');
  const [description, setDescription] = useState(item?.description || '');
  const [status, setStatus] = useState(item?.status || 'draft');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (item) {
        await supabase
          .from('content_items')
          .update({ title, description, status, updated_at: new Date().toISOString() })
          .eq('id', item.id);
      } else {
        await supabase.from('content_items').insert({
          title,
          description,
          status,
          created_by: userId,
        });
      }
      onSave();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" dir="rtl">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-800">
            {item ? 'تعديل المحتوى' : 'إضافة محتوى جديد'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">العنوان</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">الوصف</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">الحالة</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'archived')}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            >
              <option value="draft">مسودة</option>
              <option value="published">منشور</option>
              <option value="archived">مؤرشف</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-l from-primary-600 to-primary-700 text-white py-3 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 transition disabled:opacity-50"
            >
              {loading ? 'جاري الحفظ...' : 'حفظ'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-200 transition"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
