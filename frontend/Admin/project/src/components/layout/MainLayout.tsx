import { Sidebar } from '../Dashboard/Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100" dir="rtl">
      <Sidebar />
      <div className="mr-64 p-8">
        {children}
      </div>
    </div>
  );
}
