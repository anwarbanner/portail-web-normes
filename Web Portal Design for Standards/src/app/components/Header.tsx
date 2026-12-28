import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { Menu, X, LogOut, LogIn, Settings } from 'lucide-react';
import { isAdmin, isAuthenticated, logout } from '../auth';

const logoImage = '/src/assets/253af6d2a725feb398d567f4dbe3fe2910023856.png';

type NavItem = { to: string; label: string };

function useNavItems() {
  const authed    = isAuthenticated();
  const adminRole = isAdmin();

  if (adminRole) {
    return {
      links: [
        { to: '/',          label: 'Accueil' },
        { to: '/standards', label: 'Catalogue' },
        { to: '/gestion',   label: 'Administration' },
      ] as NavItem[],
      authed: true,
      adminRole: true,
    };
  }

  if (authed) {
    return {
      links: [
        { to: '/',                  label: 'Accueil' },
        { to: '/standards',         label: 'Catalogue' },
        { to: '/plans',             label: 'Nos offres' },
        { to: '/mon-abonnement',    label: 'Mon abonnement' },
        { to: '/mes-consultations', label: 'Mes consultations' },
      ] as NavItem[],
      authed: true,
      adminRole: false,
    };
  }

  return {
    links: [
      { to: '/',           label: 'Accueil' },
      { to: '/categories', label: 'Catégories' },
      { to: '/standards',  label: 'Catalogue' },
      { to: '/plans',      label: 'Nos offres' },
    ] as NavItem[],
    authed: false,
    adminRole: false,
  };
}

export default function Header() {
  const navigate           = useNavigate();
  const { pathname }       = useLocation();
  const [open, setOpen]    = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef            = useRef<HTMLDivElement>(null);
  const { links, authed, adminRole } = useNavItems();

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to);

  const handleLogout = () => { logout(); setOpen(false); navigate('/login'); };

  return (
    <header
      ref={menuRef}
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? 'rgba(255,255,255,0.85)'
          : 'rgba(255,255,255,0.65)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: scrolled
          ? '1px solid rgba(46,90,172,0.12)'
          : '1px solid rgba(255,255,255,0.3)',
        boxShadow: scrolled
          ? '0 4px 24px rgba(26,58,125,0.08)'
          : 'none',
      }}
    >
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-[72px]">

          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img src={logoImage} alt="CERIMME" className="h-10 sm:h-14 w-auto" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {links.map(({ to, label }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className="relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                  style={{
                    color: active ? '#2E5AAC' : '#4A4A4A',
                    background: active ? 'rgba(46,90,172,0.08)' : 'transparent',
                    fontWeight: active ? 600 : 500,
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(46,90,172,0.05)';
                      (e.currentTarget as HTMLElement).style.color = '#2E5AAC';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = '#4A4A4A';
                    }
                  }}
                >
                  {label}
                  {active && (
                    <span
                      className="absolute bottom-1 left-4 right-4 h-[2px] rounded-full"
                      style={{ background: 'linear-gradient(90deg, #2E5AAC, #60A5FA)' }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA + hamburger */}
          <div className="flex items-center gap-3">
            {authed ? (
              <button
                onClick={handleLogout}
                className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #DC143C, #A00F2A)' }}
              >
                <LogOut size={15} /> Se déconnecter
              </button>
            ) : (
              <Link
                to="/login"
                className="hidden md:inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95 no-underline shadow-md shadow-blue-200/50"
                style={{ background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)' }}
              >
                <LogIn size={15} /> Connexion
              </Link>
            )}

            {adminRole && (
              <Link
                to="/gestion"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#2E5AAC] bg-[#EEF4FF] hover:bg-[#DBEAFE] transition-colors no-underline"
              >
                <Settings size={13} /> Admin
              </Link>
            )}

            {/* Hamburger */}
            <button
              onClick={() => setOpen(o => !o)}
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={open}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-xl transition-colors"
              style={{ background: open ? 'rgba(46,90,172,0.1)' : 'transparent', color: '#2E5AAC' }}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div
          className="md:hidden border-t"
          style={{
            background: 'rgba(255,255,255,0.96)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderColor: 'rgba(46,90,172,0.1)',
            boxShadow: '0 8px 32px rgba(26,58,125,0.10)',
          }}
        >
          <nav className="container mx-auto px-4 py-3 space-y-0.5">
            {links.map(({ to, label }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all no-underline"
                  style={{
                    background: active ? 'rgba(46,90,172,0.08)' : 'transparent',
                    color: active ? '#2E5AAC' : '#4A4A4A',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#2E5AAC' }} />
                  )}
                  {!active && <span className="w-1.5 h-1.5 shrink-0" />}
                  {label}
                </Link>
              );
            })}

            {/* Mobile auth */}
            <div className="pt-2 mt-1" style={{ borderTop: '1px solid rgba(46,90,172,0.08)' }}>
              {authed ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-colors"
                  style={{ color: '#DC143C' }}
                >
                  <LogOut size={15} /> Se déconnecter
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white rounded-xl no-underline"
                  style={{ background: 'linear-gradient(135deg, #2E5AAC, #1A3A7D)' }}
                >
                  <LogIn size={15} /> Connexion
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
