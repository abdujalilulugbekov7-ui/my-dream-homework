import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Award,
  Bell,
  User as UserIcon,
  PlusCircle,
  FileCheck2,
  Users,
  FilePlus2,
  Megaphone,
  LayoutDashboard,
  GraduationCap,
  UserCheck,
  School,
  Library,
  ShieldCheck,
  FileBarChart2,
  BarChart3,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../common/BrandLogo';
import ThemeSwitcher from '../common/ThemeSwitcher';
import { getInitials, getRoleLabel } from '../../utils/formatters';

const MENU_BY_ROLE = {
  student: [
    { to: '/student', label: 'Bosh sahifa', shortLabel: 'Bosh', icon: Home, end: true },
    { to: '/student/homeworks', label: 'Uy vazifalarim', shortLabel: 'Vazifa', icon: BookOpen },
    { to: '/student/schedule', label: 'Dars jadvali', shortLabel: 'Jadval', icon: CalendarDays },
    { to: '/student/tests', label: 'Testlar', shortLabel: 'Test', icon: ClipboardCheck },
    { to: '/student/results', label: 'Natijalarim', shortLabel: 'Natija', icon: Award },
    { to: '/student/notifications', label: 'Bildirishnomalar', shortLabel: 'Xabar', icon: Bell, showBadge: true },
    { to: '/student/profile', label: 'Profil', shortLabel: 'Profil', icon: UserIcon },
  ],
  teacher: [
    { to: '/teacher', label: 'Bosh sahifa', shortLabel: 'Bosh', icon: Home, end: true },
    { to: '/teacher/create-homework', label: 'Vazifa yaratish', shortLabel: 'Yaratish', icon: PlusCircle },
    { to: '/teacher/homeworks', label: 'Vazifalarim', shortLabel: 'Vazifa', icon: BookOpen },
    { to: '/teacher/submissions', label: 'O‘quvchilar ishlari', shortLabel: 'Ishlar', icon: FileCheck2 },
    { to: '/teacher/classes', label: 'Sinflarim', shortLabel: 'Sinf', icon: Users },
    { to: '/teacher/tests', label: 'Test yaratish', shortLabel: 'Test', icon: FilePlus2 },
    { to: '/teacher/results', label: 'Natijalar', shortLabel: 'Natija', icon: Award },
    { to: '/teacher/announcements', label: "E'lonlar", shortLabel: "E'lon", icon: Megaphone },
  ],
  director: [
    { to: '/director', label: 'Boshqaruv markazi', shortLabel: 'Markaz', icon: LayoutDashboard, end: true },
    { to: '/director/students', label: 'O‘quvchilar', shortLabel: 'O‘quvchi', icon: GraduationCap },
    { to: '/director/teachers', label: 'O‘qituvchilar', shortLabel: 'Ustoz', icon: UserCheck },
    { to: '/director/classes', label: 'Sinflar', shortLabel: 'Sinf', icon: School },
    { to: '/director/subjects', label: 'Fanlar', shortLabel: 'Fan', icon: Library },
    { to: '/director/homeworks', label: 'Vazifalar nazorati', shortLabel: 'Nazorat', icon: ShieldCheck },
    { to: '/director/reports', label: 'Hisobotlar', shortLabel: 'Hisobot', icon: FileBarChart2 },
    { to: '/director/statistics', label: 'Statistikalar', shortLabel: 'Stat', icon: BarChart3 },
  ],
};

const BOTTOM_NAV_PATHS = {
  student: ['/student', '/student/homeworks', '/student/results', '/student/profile'],
  teacher: ['/teacher', '/teacher/submissions', '/teacher/homeworks', '/teacher/tests'],
  director: ['/director', '/director/students', '/director/homeworks', '/director/reports'],
};

export default function DashboardLayout() {
  const { user, unreadCount, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = MENU_BY_ROLE[user?.role] || [];
  const bottomNavTargets = BOTTOM_NAV_PATHS[user?.role] || [];
  const bottomNavItems = bottomNavTargets
    .map((target) => menuItems.find((m) => m.to === target))
    .filter(Boolean);

  const activeItem =
    menuItems.find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))) ||
    menuItems[0];
  const mobilePageTitle = activeItem?.end ? 'Dashboard' : activeItem?.label || 'Dashboard';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notifTarget =
    user?.role === 'student'
      ? '/student/notifications'
      : user?.role === 'teacher'
      ? '/teacher/announcements'
      : '/director/homeworks';

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-white dark:bg-[#0D1322] text-slate-800 dark:text-white flex flex-col border-r border-slate-200/80 dark:border-slate-800/90 shadow-sm lg:shadow-none transition-all duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo size="sm" showSubtitle />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User badge */}
        <div className="px-4 py-4 border-b border-slate-100 dark:border-slate-800/70">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-white shrink-0 shadow-sm"
              style={{ backgroundColor: user?.avatarColor || '#D4AF37' }}
            >
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100/80 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30">
                  {getRoleLabel(user?.role)}
                </span>
                {user?.classId?.name && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                    {user.classId.name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="animate-stagger-fast flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-50 to-rose-50 dark:from-amber-500/15 dark:to-rose-500/15 text-[#B91C1C] dark:text-amber-300 border-amber-200/80 dark:border-amber-500/30 shadow-sm translate-x-0.5'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:translate-x-0.5 border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                          isActive
                            ? 'text-[#B91C1C] dark:text-amber-300'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.showBadge && unreadCount > 0 && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-[#B91C1C] text-white dark:bg-amber-400 dark:text-slate-950'
                            : 'bg-[#B91C1C] text-white'
                        }`}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/80">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-700 dark:text-red-300 hover:text-white bg-rose-50 dark:bg-red-950/40 hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] border border-rose-200/80 dark:border-red-900/50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Tizimdan chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Top route entry progress bar */}
        <div
          key={`sweep-${location.pathname}`}
          aria-hidden="true"
          className="no-print fixed top-0 left-0 lg:left-72 right-0 h-[3px] z-50 pointer-events-none overflow-hidden"
        >
          <div className="h-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#B91C1C] animate-route-sweep rounded-r-full shadow-[0_0_10px_rgba(245,158,11,0.7)]" />
        </div>

        <header className="no-print sticky top-0 z-30 bg-white/90 dark:bg-[#0D1322]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/90 px-3.5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5">
          {/* Mobile left: Brand icon + current page title */}
          <div className="flex items-center gap-2.5 min-w-0 lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="shrink-0 rounded-xl focus:outline-none active:scale-95 transition-transform"
              aria-label="Menyuni ochish"
            >
              <BrandLogo size="sm" iconOnly />
            </button>
            <span className="font-extrabold text-[15px] text-slate-900 dark:text-white truncate">
              {mobilePageTitle}
            </span>
          </div>

          {/* Desktop left: Welcome text */}
          <div className="hidden lg:block min-w-0">
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              MY DREAM HOMEWORK • Maktab tizimi
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
              Xush kelibsiz, {user?.name}!
            </p>
          </div>

          {/* Mobile right: Pill theme switcher + Chiqish button */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <ThemeSwitcher compact />
            <button
              type="button"
              onClick={handleLogout}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200/90 dark:border-slate-700/90 bg-white dark:bg-[#131A2C] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-rose-300 dark:hover:border-rose-500/40 transition-colors"
              title="Tizimdan chiqish"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Chiqish</span>
            </button>
          </div>

          {/* Desktop right: Full theme switcher, notifications, role badge */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeSwitcher />

            <Link
              to={notifTarget}
              className="btn-press relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
              title="Bildirishnomalar"
            >
              <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'animate-bounce-soft' : ''}`} />
              {unreadCount > 0 && (
                <span className="animate-pulse-slow absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/30 text-xs font-semibold text-amber-900 dark:text-amber-300">
              <span>{getRoleLabel(user?.role)}</span>
              {user?.classId?.name && <span>• {user.classId.name}</span>}
            </div>
          </div>
        </header>

        <main className="flex-1 px-3.5 py-4 sm:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          <div key={location.pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobil navigatsiya"
          className="no-print fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800/90 pb-safe"
        >
          <div className="grid grid-cols-5 h-16 max-w-md mx-auto">
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative flex flex-col items-center justify-center gap-1 transition-colors ${
                      isActive
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute top-0 w-8 h-[3px] rounded-full bg-amber-500 dark:bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]"
                        />
                      )}
                      <Icon className="w-5 h-5" />
                      <span className="text-[10px] font-semibold leading-none">{item.shortLabel}</span>
                    </>
                  )}
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="relative flex flex-col items-center justify-center gap-1 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              aria-label="Barcha bo‘limlar"
            >
              <div className="relative">
                <Menu className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#B91C1C] text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold leading-none">Menyu</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
