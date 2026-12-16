import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './hooks/useAuth';
import { SettingsProvider } from './hooks/useSettings';
import { ToastProvider } from './hooks/useToast';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AdminRoute } from './components/admin/AdminRoute';

// Public Pages
import { Home } from './pages/public/Home';
import { ProjectDetails } from './pages/public/ProjectDetails';
import { Registration } from './pages/public/Registration';
import { NotFound } from './pages/public/NotFound';

// Admin Pages
import { AdminLogin } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { AdminProjects } from './pages/admin/Projects';
import { ProjectEditor } from './pages/admin/ProjectEditor';
import { AdminRegistrations } from './pages/admin/Registrations';
import { AdminSchedule } from './pages/admin/Schedule';
import { AdminGallery } from './pages/admin/Gallery';
import { AdminUpdates } from './pages/admin/Updates';
import { AdminPosters } from './pages/admin/Posters';
import { AdminBrochure } from './pages/admin/Brochure';
import { AdminSponsors } from './pages/admin/Sponsors';
import { AdminSettings } from './pages/admin/Settings';

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <SettingsProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/projects/:slug" element={<ProjectDetails />} />
                  <Route path="/projects/:slug/register" element={<Registration />} />
                  <Route path="/register" element={<Navigate to="/#projects" replace />} />

                  {/* Admin Auth */}
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

                  {/* Protected Admin Routes */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <AdminRoute>
                        <Dashboard />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/projects"
                    element={
                      <AdminRoute>
                        <AdminProjects />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/projects/new"
                    element={
                      <AdminRoute>
                        <ProjectEditor />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/projects/:id/edit"
                    element={
                      <AdminRoute>
                        <ProjectEditor />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/registrations"
                    element={
                      <AdminRoute>
                        <AdminRegistrations />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/schedule"
                    element={
                      <AdminRoute>
                        <AdminSchedule />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/gallery"
                    element={
                      <AdminRoute>
                        <AdminGallery />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/updates"
                    element={
                      <AdminRoute>
                        <AdminUpdates />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/posters"
                    element={
                      <AdminRoute>
                        <AdminPosters />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/brochure"
                    element={
                      <AdminRoute>
                        <AdminBrochure />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/sponsors"
                    element={
                      <AdminRoute>
                        <AdminSponsors />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/settings"
                    element={
                      <AdminRoute>
                        <AdminSettings />
                      </AdminRoute>
                    }
                  />

                  {/* 404 */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </SettingsProvider>
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
