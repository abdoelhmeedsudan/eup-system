import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { Dashboard } from './components/Dashboard/Dashboard';
import { MainLayout } from './components/layout/MainLayout';

// Course Category Pages
import { CourseCategoryListPage } from './pages/courseCategories/CourseCategoryListPage';
import { CourseCategoryCreatePage } from './pages/courseCategories/CourseCategoryCreatePage';
import { CourseCategoryEditPage } from './pages/courseCategories/CourseCategoryEditPage';
import { CourseCategoryDetailsPage } from './pages/courseCategories/CourseCategoryDetailsPage';

// Course Pages
import { CourseListPage } from './pages/courses/CourseListPage';
import { CourseCreatePage } from './pages/courses/CourseCreatePage';
import { CourseEditPage } from './pages/courses/CourseEditPage';
import { CourseDetailsPage } from './pages/courses/CourseDetailsPage';


function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/auth/login" element={<LoginForm />} />
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/auth/login" element={<Navigate to="/" replace />} />
      
      <Route path="/" element={<Dashboard />} />
      
      {/* Course Category Routes */}
      <Route path="/course-categories" element={<MainLayout><CourseCategoryListPage /></MainLayout>} />
      <Route path="/course-categories/create" element={<MainLayout><CourseCategoryCreatePage /></MainLayout>} />
      <Route path="/course-categories/:id" element={<MainLayout><CourseCategoryDetailsPage /></MainLayout>} />
      <Route path="/course-categories/:id/edit" element={<MainLayout><CourseCategoryEditPage /></MainLayout>} />

      {/* Course Routes */}
      <Route path="/courses" element={<MainLayout><CourseListPage /></MainLayout>} />
      <Route path="/courses/create" element={<MainLayout><CourseCreatePage /></MainLayout>} />
      <Route path="/courses/:id" element={<MainLayout><CourseDetailsPage /></MainLayout>} />
      <Route path="/courses/:id/edit" element={<MainLayout><CourseEditPage /></MainLayout>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
