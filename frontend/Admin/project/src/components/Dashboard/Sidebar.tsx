import {
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  Users,
  FolderTree,
  BookOpen,
  Layers,
  PlayCircle,
  Ticket,
  UserCheck,
  GraduationCap,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { ENABLE_LEGACY_SUPABASE_CONTENT } from '../../config/features';

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

export function Sidebar() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navGroups: NavGroup[] = [
    {
      items: [{ path: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard }],
    },
    {
      title: 'إدارة الدورات',
      items: [
        { path: '/courses', label: 'الدورات', icon: BookOpen },
        { path: '/course-categories', label: 'فئات الدورات', icon: FolderTree },
        { path: '/course-sections', label: 'أقسام الدورات', icon: Layers },
        { path: '/course-lessons', label: 'دروس الدورات', icon: PlayCircle },
        { path: '/instructors', label: 'المدرّسون', icon: GraduationCap },
      ],
    },
    {
      title: 'الطلاب والتسجيل',
      items: [{ path: '/enrollments', label: 'تسجيلات الدورات', icon: UserCheck }],
    },
    {
      title: 'التسويق',
      items: [{ path: '/coupons', label: 'الكوبونات', icon: Ticket }],
    },
    {
      title: 'الإدارة',
      items: [
        { path: '/users', label: 'المستخدمين', icon: Users },
        { path: '/settings', label: 'الإعدادات', icon: Settings },
        ...(ENABLE_LEGACY_SUPABASE_CONTENT
          ? [{ path: '/content', label: 'المحتوى (legacy)', icon: FileText }]
          : []),
      ],
    },
  ];

  const isActive = (path: string) =>
    path === '/dashboard' ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="w-64 bg-gradient-to-b from-slate-700 to-slate-800 text-white h-screen fixed right-0 top-0 shadow-2xl flex flex-col">
      <div className="p-6 border-b border-slate-600 flex-shrink-0">
        <h2 className="text-2xl font-bold bg-gradient-to-l from-primary-300 to-amber-300 bg-clip-text text-transparent">
          لوحة التحكم
        </h2>
        <p className="text-slate-400 text-sm mt-1">{user?.name || user?.email}</p>
      </div>

      <nav className="flex-1 overflow-y-auto sidebar-scroll p-4 space-y-6">
        {navGroups.map((group, groupIndex) => (
          <div key={group.title || groupIndex}>
            {group.title && (
              <h3 className="px-4 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                {group.title}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive(item.path)
                        ? 'bg-gradient-to-l from-primary-600 to-primary-700 shadow-lg shadow-primary-500/30'
                        : 'hover:bg-slate-600/50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-600 flex-shrink-0">
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-600/20 text-red-400 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
}
