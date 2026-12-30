import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../providers/AuthProvider';
import { useSite } from '../../providers/SiteProvider';
import { ROLE_LABELS } from '../../utils/permissions';
import schoolLogo from '../../public/images/logo.webp';

const navItems = [
  { label: 'Beranda', to: '/' },
  {
    label: 'Profil',
    children: [
      { label: 'Profil Sekolah', to: '/profil' },
      { label: 'Guru dan Staf', to: '/guru-staf' },
      { label: 'Fasilitas', to: '/fasilitas' },
    ],
  },
  {
    label: 'Akademik',
    children: [
      { label: 'Program', to: '/program' },
      { label: 'Ekstrakurikuler', to: '/ekstrakurikuler' },
      { label: 'Prestasi', to: '/prestasi' },
      { label: 'Unduhan', to: '/unduhan' },
    ],
  },
  { label: 'Berita', to: '/berita' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'PPDB', to: '/ppdb' },
  { label: 'Kontak', to: '/kontak' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { siteInfo } = useSite();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const headerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setMobileAccordion(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isGroupActive = (item) =>
    item.children?.some((child) => location.pathname === child.to);

  const handleLogout = async () => {
    const logoutError = await logout();
    navigate(logoutError ? '/login' : '/');
  };

  const roleLabel = user ? ROLE_LABELS[user.role] || user.roleLabel || user.role : '';

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md transition-colors border-b border-primary/8"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-[74px] sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-base sm:text-[18px] tracking-tight text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg shrink-0"
        >
          <img
            src={siteInfo.logo || schoolLogo}
            alt={`Logo ${siteInfo.nama}`}
            className="h-9 w-9 shrink-0 object-contain bg-white border border-primary/15 p-0.5"
          />
          <span className="max-w-[230px] truncate font-extrabold sm:max-w-none">
            {siteInfo.nama}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex lg:items-center lg:gap-5 xl:gap-6">
          {navItems.map((item) =>
            item.children ? (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenDropdown(item.label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === item.label ? null : item.label))
                  }
                  aria-expanded={openDropdown === item.label}
                  className={`inline-flex items-center gap-1 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                    isGroupActive(item)
                      ? 'text-primary'
                      : 'text-ink hover:text-primary'
                  }`}
                >
                  {item.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      openDropdown === item.label ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openDropdown === item.label && (
                  <div className="absolute left-0 top-full pt-1.5 w-48 z-50">
                    <div className="rounded-[18px] bg-white p-2 soft-shadow border border-primary/10">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          className={({ isActive }) =>
                            `block rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                              isActive
                                ? 'bg-soft-green text-primary-dark'
                                : 'text-ink hover:bg-surface hover:text-primary'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `py-2 text-[14px] font-semibold transition-colors ${
                    isActive
                      ? 'text-primary underline decoration-fresh decoration-2 underline-offset-[6px]'
                      : 'text-ink hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}

          {/* Auth Controls Desktop */}
          <div className="ml-2 flex items-center gap-2 border-l border-primary/15 pl-4">
            {user ? (
              <>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-soft-green px-3.5 py-1.5 text-xs font-extrabold text-primary-dark hover:bg-[#c8e7a8] transition-colors"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{roleLabel}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary/8 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-primary px-4 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" />
                Masuk
              </Link>
            )}
          </div>
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-primary hover:bg-soft-green/70 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="border-t border-primary/10 bg-surface px-5 pb-6 pt-3 lg:hidden">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {navItems.map((item) =>
              item.children ? (
                <div key={item.label} className="rounded-2xl bg-white/60">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileAccordion((prev) =>
                        prev === item.label ? null : item.label
                      )
                    }
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-ink"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-primary transition-transform ${
                        mobileAccordion === item.label ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileAccordion === item.label && (
                    <div className="flex flex-col gap-1 px-3 pb-3">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          className={({ isActive }) =>
                            `rounded-xl px-3.5 py-2 text-sm font-semibold ${
                              isActive
                                ? 'bg-soft-green text-primary-dark'
                                : 'text-ink/85 hover:bg-surface'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3 text-sm font-bold ${
                      isActive
                        ? 'bg-soft-green text-primary-dark'
                        : 'text-ink hover:bg-white/70'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}

            <Link
              to="/ppdb"
              className="mt-3 inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-dark"
            >
              Daftar PPDB / SPMB
            </Link>

            {user ? (
              <div className="mt-2 flex flex-col gap-2 rounded-2xl bg-white/80 p-3 border border-primary/10">
                <p className="text-center text-xs font-bold text-primary-dark">
                  Masuk sebagai: {roleLabel}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/admin"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-soft-green px-4 py-2 text-xs font-extrabold text-primary-dark"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Panel Admin
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/30 px-4 py-2 text-xs font-bold text-primary cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Keluar
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-primary px-5 py-2.5 text-sm font-bold text-primary hover:bg-primary/8"
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </Link>
            )}

            <p className="mt-2 text-center text-xs text-ink/65">
              NPSN {siteInfo.npsn} · {siteInfo.kecamatan}
            </p>
          </nav>
        </div>
      )}
    </header>
  );
}
