import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  Building,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  School,
  Settings,
  Sparkles,
  Trophy,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { useSite } from '../providers/SiteProvider';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { ROLE_LABELS } from '../utils/permissions';

const MENU_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, permission: 'dashboard', end: true },
  { label: 'Profil Sekolah', to: '/admin/profil', icon: School, permission: 'profil' },
  { label: 'Berita', to: '/admin/berita', icon: FileText, permission: 'berita' },
  { label: 'Guru & Staf', to: '/admin/guru-staf', icon: Users, permission: 'guru' },
  { label: 'Fasilitas', to: '/admin/fasilitas', icon: Building, permission: 'fasilitas' },
  { label: 'Program', to: '/admin/program', icon: BookOpenCheck, permission: 'program' },
  { label: 'Ekstrakurikuler', to: '/admin/ekstrakurikuler', icon: Sparkles, permission: 'ekstrakurikuler' },
  { label: 'Prestasi', to: '/admin/prestasi', icon: Trophy, permission: 'prestasi' },
  { label: 'Galeri', to: '/admin/galeri', icon: ImageIcon, permission: 'galeri' },
  { label: 'Unduhan', to: '/admin/unduhan', icon: Download, permission: 'unduhan' },
  { label: 'Pesan Masuk', to: '/admin/pesan', icon: Inbox, permission: 'pesan' },
  { label: 'Info PPDB', to: '/admin/ppdb', icon: ClipboardList, permission: 'ppdb' },
  { label: 'Data Pendaftar', to: '/admin/pendaftar', icon: UserCheck, permission: 'pendaftar' },
  { label: 'Pengguna', to: '/admin/pengguna', icon: UserCog, permission: 'pengguna' },
  { label: 'Pengaturan Situs', to: '/admin/pengaturan', icon: Settings, permission: 'pengaturan' },
];

export default function AdminLayout() {
  const { user, can, logout } = useAuth();
  const { siteInfo } = useSite();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleMenus = MENU_ITEMS.filter((item) => can(item.permission));
  const roleLabel = user ? ROLE_LABELS[user.role] || user.roleLabel || user.role : '';

  const handleLogout = async () => {
    const logoutError = await logout();
    navigate(logoutError ? '/login' : '/');
  };

  const renderMenuLinks = () => (
    <nav aria-label="Menu panel admin" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {visibleMenus.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
                isActive
                  ? 'bg-primary text-white'
                  : 'text-ink/85 hover:bg-soft-green/70 hover:text-primary-dark'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface text-ink lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-primary/10 lg:bg-white">
        <div className="border-b border-primary/10 px-5 py-5">
          <Link to="/admin" className="flex items-center gap-2.5">
            {siteInfo.logo && (
              <img
                src={siteInfo.logo}
                alt="Logo"
                className="h-8 w-8 rounded-full object-contain border border-primary/15 p-0.5"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-primary">
                Mode Admin
              </p>
              <p className="truncate text-[11px] font-semibold text-ink/65">
                {siteInfo.namaSingkat}
              </p>
            </div>
          </Link>
        </div>

        {renderMenuLinks()}

        <div className="border-t border-primary/10 p-4 space-y-2">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-soft-green px-4 py-2 text-xs font-extrabold text-primary-dark hover:bg-[#c8e7a8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Lihat Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 px-4 py-2 text-xs font-bold text-primary hover:bg-surface cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-primary-dark/50 backdrop-blur-xs lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
              <div>
                <p className="text-sm font-extrabold text-primary">Mode Admin</p>
                <p className="text-[11px] font-semibold text-ink/65">{roleLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup menu admin"
                className="rounded-full p-2 text-primary hover:bg-soft-green/60 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderMenuLinks()}

            <div className="border-t border-primary/10 p-4 space-y-2">
              <Link
                to="/"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-soft-green px-4 py-2 text-xs font-extrabold text-primary-dark"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Lihat Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 px-4 py-2 text-xs font-bold text-primary cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-primary/10 bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-primary hover:bg-soft-green/70 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-primary-dark">
                Panel Pengelola
              </p>
              <p className="truncate text-[11px] font-semibold text-ink/65">
                {isSupabaseConfigured ? 'Penyimpanan: Supabase' : 'Supabase belum dikonfigurasi'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex rounded-full bg-soft-green px-3 py-1 text-xs font-extrabold text-primary-dark">
              {roleLabel}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-white px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary/8 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
