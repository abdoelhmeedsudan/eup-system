import { LayoutDashboard, FileText, Settings, LogOut, Users, FolderTree, BookOpen, Layers, PlayCircle, Ticket, UserCheck, Star, GraduationCap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { ENABLE_LEGACY_SUPABASE_CONTENT } from '../../config/features';

export function Sidebar() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    ...(ENABLE_LEGACY_SUPABASE_CONTENT
      ? [{ path: '/content', label: 'المحتوى (legacy)', icon: FileText }]
      : []),
    { path: '/users', label: 'المستخدمين', icon: Users },
    { path: '/settings', label: 'الإعدادات', icon: Settings },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="w-64 bg-gradient-to-b from-slate-800 to-slate-900 text-white h-screen fixed right-0 top-0 shadow-2xl flex flex-col">
      <div className="p-6 border-b border-slate-700 flex-shrink-0">
        <h2 className="text-2xl font-bold bg-gradient-to-l from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          لوحة التحكم
        </h2>
        <p className="text-slate-400 text-sm mt-1">{user?.name || user?.email}</p>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll">
        <nav className="p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
                  isActive(item.path)
                    ? 'bg-gradient-to-l from-blue-600 to-blue-700 shadow-lg shadow-blue-500/30'
                    : 'hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-2">
          <button
            onClick={() => navigate('/courses')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/courses') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="font-medium">الدورات</span>
          </button>
          <button
            onClick={() => navigate('/course-categories')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/course-categories') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <FolderTree className="w-5 h-5" />
            <span className="font-medium">فئات الدورات</span>
          </button>
          <button
            onClick={() => navigate('/course-sections')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/course-sections') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span className="font-medium">أقسام الدورات</span>
          </button>
          <button
            onClick={() => navigate('/course-lessons')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/course-lessons') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <PlayCircle className="w-5 h-5" />
            <span className="font-medium">دروس الدورات</span>
          </button>
          <button
            onClick={() => navigate('/coupons')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/coupons') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <Ticket className="w-5 h-5" />
            <span className="font-medium">الكوبونات</span>
          </button>
          <button
            onClick={() => navigate('/enrollments')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/enrollments') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <UserCheck className="w-5 h-5" />
            <span className="font-medium">تسجيلات الدورات</span>
          </button>
          <button
            onClick={() => navigate('/instructors')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/instructors') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <GraduationCap className="w-5 h-5" />
            <span className="font-medium">المدرّسون</span>
          </button>
          <button
            onClick={() => navigate('/course-ratings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname.startsWith('/course-ratings') ? 'bg-slate-700/70' : 'hover:bg-slate-700/50'
            }`}
          >
            <Star className="w-5 h-5" />
            <span className="font-medium">تقييمات الدورات</span>
          </button>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-600/20 text-red-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">تسجيل الخروج</span>
          </button>
        </div>
      </div>
    </div>
  );
}
