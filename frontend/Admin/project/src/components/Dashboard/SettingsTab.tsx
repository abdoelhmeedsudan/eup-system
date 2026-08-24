import { useState } from 'react';
import { Bell, Lock, Globe } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function SettingsTab() {
  const { user } = useAuth();
  const [message, setMessage] = useState('');

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-8">الإعدادات</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">الملف الشخصي</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  الاسم
                </label>
                <input
                  type="text"
                  value={user?.name || ''}
                  disabled
                  placeholder="—"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
                />
              </div>

              <p className="text-sm text-slate-500">
                البيانات من جلسة الدخول (JWT). تحديث الملف الشخصي عبر API سيُضاف لاحقاً.
              </p>

              {message && (
                <div className="px-4 py-3 rounded-lg text-sm bg-primary-50 text-primary-700 border border-primary-200">
                  {message}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Lock className="w-5 h-5 text-amber-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">الأمان</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium text-slate-800">المصادقة الثنائية</p>
                  <p className="text-sm text-slate-600">حماية إضافية لحسابك</p>
                </div>
                <button className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition font-medium">
                  تفعيل
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium text-slate-800">تغيير كلمة المرور</p>
                  <p className="text-sm text-slate-600">تحديث كلمة المرور</p>
                </div>
                <button
                  onClick={() => setMessage('تغيير كلمة المرور عبر API — قريباً')}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition font-medium"
                >
                  تغيير
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Bell className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">الإشعارات</h2>
            </div>

            <div className="space-y-3">
              <ToggleOption label="إشعارات البريد" defaultChecked />
              <ToggleOption label="إشعارات المحتوى الجديد" defaultChecked />
              <ToggleOption label="تحديثات النظام" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary-50 to-amber-50 rounded-xl shadow-lg p-6 border border-primary-100">
            <h3 className="font-bold text-slate-800 mb-2">معلومة</h3>
            <p className="text-sm text-slate-600">
              يمكنك تخصيص إعداداتك في أي وقت. التغييرات سيتم حفظها تلقائياً.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleOption({ label, defaultChecked = false }: { label: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition">
      <span className="text-slate-700">{label}</span>
      <button
        onClick={() => setChecked(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          checked ? 'bg-primary-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
            checked ? 'left-1' : 'left-7'
          }`}
        ></span>
      </button>
    </div>
  );
}
