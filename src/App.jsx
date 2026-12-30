import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './providers/AuthProvider';
import { SiteProvider } from './providers/SiteProvider';
import { RequireAuth, RequirePermission } from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Public pages
import HomePage from './pages/home/HomePage';
import ProfilePage from './pages/ProfilePage';
import TeachersPage from './pages/TeachersPage';
import FacilitiesPage from './pages/FacilitiesPage';
import ProgramsPage from './pages/ProgramsPage';
import ExtracurricularsPage from './pages/ExtracurricularsPage';
import AchievementsPage from './pages/AchievementsPage';
import NewsListPage from './pages/NewsListPage';
import NewsDetailPage from './pages/NewsDetailPage';
import GalleryPage from './pages/GalleryPage';
import DownloadsPage from './pages/DownloadsPage';
import PpdbPage from './pages/PpdbPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import AdminNewsPage from './pages/admin/AdminNewsPage';
import AdminTeachersPage from './pages/admin/AdminTeachersPage';
import AdminFacilitiesPage from './pages/admin/AdminFacilitiesPage';
import AdminProgramsPage from './pages/admin/AdminProgramsPage';
import AdminExtracurricularsPage from './pages/admin/AdminExtracurricularsPage';
import AdminAchievementsPage from './pages/admin/AdminAchievementsPage';
import AdminGalleryPage from './pages/admin/AdminGalleryPage';
import AdminDownloadsPage from './pages/admin/AdminDownloadsPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminPpdbPage from './pages/admin/AdminPpdbPage';
import AdminRegistrationsPage from './pages/admin/AdminRegistrationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Layout */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/profil" element={<ProfilePage />} />
              <Route path="/guru-staf" element={<TeachersPage />} />
              <Route path="/fasilitas" element={<FacilitiesPage />} />
              <Route path="/program" element={<ProgramsPage />} />
              <Route path="/ekstrakurikuler" element={<ExtracurricularsPage />} />
              <Route path="/prestasi" element={<AchievementsPage />} />
              <Route path="/berita" element={<NewsListPage />} />
              <Route path="/berita/:slug" element={<NewsDetailPage />} />
              <Route path="/galeri" element={<GalleryPage />} />
              <Route path="/unduhan" element={<DownloadsPage />} />
              <Route path="/ppdb" element={<PpdbPage />} />
              <Route path="/kontak" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Protected Admin Panel */}
            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <AdminLayout />
                </RequireAuth>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route
                path="profil"
                element={
                  <RequirePermission permission="profil">
                    <AdminProfilePage />
                  </RequirePermission>
                }
              />
              <Route
                path="berita"
                element={
                  <RequirePermission permission="berita">
                    <AdminNewsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="guru-staf"
                element={
                  <RequirePermission permission="guru">
                    <AdminTeachersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="fasilitas"
                element={
                  <RequirePermission permission="fasilitas">
                    <AdminFacilitiesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="program"
                element={
                  <RequirePermission permission="program">
                    <AdminProgramsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="ekstrakurikuler"
                element={
                  <RequirePermission permission="ekstrakurikuler">
                    <AdminExtracurricularsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="prestasi"
                element={
                  <RequirePermission permission="prestasi">
                    <AdminAchievementsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="galeri"
                element={
                  <RequirePermission permission="galeri">
                    <AdminGalleryPage />
                  </RequirePermission>
                }
              />
              <Route
                path="unduhan"
                element={
                  <RequirePermission permission="unduhan">
                    <AdminDownloadsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="pesan"
                element={
                  <RequirePermission permission="pesan">
                    <AdminMessagesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="ppdb"
                element={
                  <RequirePermission permission="ppdb">
                    <AdminPpdbPage />
                  </RequirePermission>
                }
              />
              <Route
                path="pendaftar"
                element={
                  <RequirePermission permission="pendaftar">
                    <AdminRegistrationsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="pengguna"
                element={
                  <RequirePermission permission="pengguna">
                    <AdminUsersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="pengaturan"
                element={
                  <RequirePermission permission="pengaturan">
                    <AdminSettingsPage />
                  </RequirePermission>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </AuthProvider>
  );
}
