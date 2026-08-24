import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { MainLayout } from './components/layout/MainLayout';

// Dashboard tabs
import { DashboardTab } from './components/Dashboard/DashboardTab';
import { UsersTab } from './components/Dashboard/UsersTab';
import { SettingsTab } from './components/Dashboard/SettingsTab';
import { LegacyContentPage } from './pages/legacy/LegacyContentPage';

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

// Course Section Pages
import { CourseSectionListPage } from './pages/courseSections/CourseSectionListPage';
import { CourseSectionCreatePage } from './pages/courseSections/CourseSectionCreatePage';
import { CourseSectionEditPage } from './pages/courseSections/CourseSectionEditPage';
import { CourseSectionDetailsPage } from './pages/courseSections/CourseSectionDetailsPage';

// Course Lesson Pages
import { CourseLessonListPage } from './pages/courseLessons/CourseLessonListPage';
import { CourseLessonCreatePage } from './pages/courseLessons/CourseLessonCreatePage';
import { CourseLessonEditPage } from './pages/courseLessons/CourseLessonEditPage';
import { CourseLessonDetailsPage } from './pages/courseLessons/CourseLessonDetailsPage';

// Coupon Pages
import { CouponListPage } from './pages/coupons/CouponListPage';
import { CouponCreatePage } from './pages/coupons/CouponCreatePage';
import { CouponEditPage } from './pages/coupons/CouponEditPage';
import { CouponDetailsPage } from './pages/coupons/CouponDetailsPage';

// Enrollment Pages (read-only)
import { CourseEnrollmentListPage } from './pages/enrollments/CourseEnrollmentListPage';
import { CourseEnrollmentDetailsPage } from './pages/enrollments/CourseEnrollmentDetailsPage';

// Instructor Pages
import { InstructorListPage } from './pages/instructors/InstructorListPage';
import { InstructorCreatePage } from './pages/instructors/InstructorCreatePage';

// Course Ratings Page (read-only)
import { CourseRatingsPage } from './pages/courseRatings/CourseRatingsPage';


function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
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
      <Route path="/auth/login" element={<Navigate to="/dashboard" replace />} />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Dashboard shell routes */}
      <Route path="/dashboard" element={<MainLayout><DashboardTab /></MainLayout>} />
      <Route path="/content" element={<MainLayout><LegacyContentPage /></MainLayout>} />
      <Route path="/users" element={<MainLayout><UsersTab /></MainLayout>} />
      <Route path="/settings" element={<MainLayout><SettingsTab /></MainLayout>} />
      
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

      {/* Course Section Routes */}
      <Route path="/course-sections" element={<MainLayout><CourseSectionListPage /></MainLayout>} />
      <Route path="/course-sections/create" element={<MainLayout><CourseSectionCreatePage /></MainLayout>} />
      <Route path="/course-sections/:id" element={<MainLayout><CourseSectionDetailsPage /></MainLayout>} />
      <Route path="/course-sections/:id/edit" element={<MainLayout><CourseSectionEditPage /></MainLayout>} />

      {/* Course Lesson Routes */}
      <Route path="/course-lessons" element={<MainLayout><CourseLessonListPage /></MainLayout>} />
      <Route path="/course-lessons/create" element={<MainLayout><CourseLessonCreatePage /></MainLayout>} />
      <Route path="/course-lessons/:id" element={<MainLayout><CourseLessonDetailsPage /></MainLayout>} />
      <Route path="/course-lessons/:id/edit" element={<MainLayout><CourseLessonEditPage /></MainLayout>} />

      {/* Coupon Routes */}
      <Route path="/coupons" element={<MainLayout><CouponListPage /></MainLayout>} />
      <Route path="/coupons/create" element={<MainLayout><CouponCreatePage /></MainLayout>} />
      <Route path="/coupons/:id" element={<MainLayout><CouponDetailsPage /></MainLayout>} />
      <Route path="/coupons/:id/edit" element={<MainLayout><CouponEditPage /></MainLayout>} />

      {/* Enrollment Routes (read-only) */}
      <Route path="/enrollments" element={<MainLayout><CourseEnrollmentListPage /></MainLayout>} />
      <Route path="/enrollments/:id" element={<MainLayout><CourseEnrollmentDetailsPage /></MainLayout>} />

      {/* Instructor Routes */}
      <Route path="/instructors" element={<MainLayout><InstructorListPage /></MainLayout>} />
      <Route path="/instructors/create" element={<MainLayout><InstructorCreatePage /></MainLayout>} />

      {/* Course Ratings (read-only) */}
      <Route path="/course-ratings" element={<MainLayout><CourseRatingsPage /></MainLayout>} />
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
