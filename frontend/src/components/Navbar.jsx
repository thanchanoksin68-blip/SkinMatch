import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = (path) =>
    `inline-flex h-9 items-center rounded-[8px] px-3 text-[14px] transition-colors duration-150 ease-unslop ${
      location.pathname === path
        ? 'bg-[#efe9df] font-medium text-[#1f1b16]'
        : 'text-[#5e554a] hover:bg-[#efe9df]/60 hover:text-[#1f1b16]'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1f1b16]/8 bg-[#f7f4ee]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 lg:px-8">
        {/* Flat Wordmark + Simple Mark */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-[8px] px-1.5 py-1 transition-opacity duration-150 hover:opacity-80"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="text-[#285245]"
          >
            <rect x="2" y="2" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="9" cy="9" r="3" fill="currentColor" />
          </svg>
          <span className="text-[17px] font-medium leading-none tracking-[-0.01em] text-[#1f1b16]">
            SkinMatch
          </span>
        </Link>

        {/* Quiet Primary Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/" className={navLinkClass('/')}>
            หน้าแรก
          </Link>
          <Link to="/quiz" className={navLinkClass('/quiz')}>
            วิเคราะห์ผิว
          </Link>
          <Link to="/catalog" className={navLinkClass('/catalog')}>
            แคตตาล็อก
          </Link>
          <Link to="/ingredients" className={navLinkClass('/ingredients')}>
            ส่วนผสม INCI
          </Link>
          {role === 'member' && (
            <Link to="/my-routine" className={navLinkClass('/my-routine')}>
              Routine ของฉัน
            </Link>
          )}
        </nav>

        {/* Quiet Text Login + Single Primary Button */}
        <div className="hidden items-center gap-4 md:flex">
          {role === 'guest' && (
            <>
              <Link
                to="/login"
                className="text-[14px] text-[#5e554a] transition-colors duration-150 ease-unslop hover:text-[#1f1b16]"
              >
                เข้าสู่ระบบ / สมัครสมาชิก
              </Link>
              <Link
                to="/quiz"
                className="inline-flex h-9 items-center rounded-[8px] bg-[#285245] px-4 text-[14px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 ease-unslop hover:bg-[#1f4036] active:scale-[0.98]"
              >
                จัดเซ็ตตามงบ
              </Link>
            </>
          )}

          {role === 'member' && (
            <div className="flex items-center gap-2">
              <Link
                to="/my-routine"
                className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] px-3 text-[13px] font-medium text-[#1f1b16] transition-colors duration-150 ease-unslop hover:bg-[#efe9df]"
              >
                {user?.pictureUrl ? (
                  <img
                    src={user.pictureUrl}
                    alt={user.displayName}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
                )}
                <span className="max-w-[128px] truncate">{user?.displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="ออกจากระบบ"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#7b7266] transition-colors duration-150 ease-unslop hover:text-[#dc2626]"
              >
                <LogOut size={16} strokeWidth={1.5} />
              </button>
            </div>
          )}

          {role === 'admin' && (
            <div className="flex items-center gap-2">
              <Link
                to="/admin"
                className="inline-flex h-9 items-center rounded-[8px] bg-[#1f1b16] px-4 text-[13px] font-medium text-[#fdfbf7] transition-colors duration-150 ease-unslop hover:bg-[#332d25]"
              >
                แดชบอร์ดผู้ดูแล
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="ออกจากระบบ"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#7b7266] transition-colors duration-150 ease-unslop hover:text-[#dc2626]"
              >
                <LogOut size={16} strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="เปิดเมนูนำทาง"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#1f1b16]/8 bg-[#fdfbf7] text-[#1f1b16] transition-colors duration-150 hover:bg-[#efe9df] md:hidden"
        >
          {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Mobile Collapsed Navigation */}
      {mobileOpen && (
        <div className="border-t border-[#1f1b16]/8 bg-[#fdfbf7] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className={navLinkClass('/')}>
              หน้าแรก
            </Link>
            <Link to="/quiz" onClick={() => setMobileOpen(false)} className={navLinkClass('/quiz')}>
              วิเคราะห์ผิว
            </Link>
            <Link
              to="/catalog"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/catalog')}
            >
              แคตตาล็อก
            </Link>
            <Link
              to="/ingredients"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/ingredients')}
            >
              ส่วนผสม INCI
            </Link>
            {role === 'member' && (
              <Link
                to="/my-routine"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/my-routine')}
              >
                Routine ของฉัน
              </Link>
            )}
          </div>
          {role === 'guest' && (
            <div className="mt-4 flex items-center gap-3 border-t border-[#1f1b16]/8 pt-4">
              <Link
                to="/quiz"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-[8px] bg-[#285245] px-4 text-[14px] font-medium text-[#fdfbf7] transition-[background-color,transform] duration-150 hover:bg-[#1f4036] active:scale-[0.98]"
              >
                จัดเซ็ตตามงบ
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#1f1b16]/8 bg-[#efe9df] px-4 text-[14px] text-[#1f1b16] transition-colors duration-150 hover:bg-[#e5ddd0]"
              >
                เข้าสู่ระบบ
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
