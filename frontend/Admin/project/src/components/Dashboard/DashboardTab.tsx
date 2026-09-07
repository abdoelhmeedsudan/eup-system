import { Users, FileText, TrendingUp, Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/** Dashboard home — stats still read legacy Supabase until API endpoints exist. */
export function DashboardTab() {
  const [stats, setStats] = useState({
    totalContent: 0,
    publishedContent: 0,
    draftContent: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    const [contentResult, usersResult] = await Promise.all([
      supabase.from('content_items').select('status'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
    ]);

    const content = contentResult.data || [];
    setStats({
      totalContent: content.length,
      publishedContent: content.filter((c) => c.status === 'published').length,
      draftContent: content.filter((c) => c.status === 'draft').length,
      totalUsers: usersResult.count || 0,
    });
  }

  const statCards = [
    { label: 'إجمالي المحتوى', value: stats.totalContent, icon: FileText, color: 'from-primary-500 to-primary-600' },
    { label: 'المحتوى المنشور', value: stats.publishedContent, icon: TrendingUp, color: 'from-green-500 to-green-600' },
    { label: 'المسودات', value: stats.draftContent, icon: Activity, color: 'from-amber-500 to-amber-600' },
    { label: 'المستخدمين', value: stats.totalUsers, icon: Users, color: 'from-secondary-500 to-secondary-600' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-8">لوحة التحكم</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                </div>
                <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4">النشاط الأخير</h2>
          <div className="space-y-3">
            <ActivityItem title="تم إضافة محتوى جديد" time="منذ ساعتين" />
            <ActivityItem title="تم تحديث الإعدادات" time="منذ 4 ساعات" />
            <ActivityItem title="مستخدم جديد" time="منذ يوم" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4">إحصائيات سريعة</h2>
          <div className="space-y-4">
            <StatBar label="المحتوى المنشور" percentage={(stats.publishedContent / stats.totalContent) * 100 || 0} color="bg-green-500" />
            <StatBar label="المسودات" percentage={(stats.draftContent / stats.totalContent) * 100 || 0} color="bg-amber-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ title, time }: { title: string; time: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition">
      <div className="w-2 h-2 rounded-full bg-primary-500"></div>
      <div className="flex-1">
        <p className="text-slate-800 font-medium">{title}</p>
        <p className="text-slate-500 text-sm">{time}</p>
      </div>
    </div>
  );
}

function StatBar({ label, percentage, color }: { label: string; percentage: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-slate-700 font-medium">{label}</span>
        <span className="text-slate-600">{Math.round(percentage)}%</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}
