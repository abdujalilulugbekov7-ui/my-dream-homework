import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  UserCheck,
  BellRing,
  BarChart3,
  FileUp,
  CalendarDays,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import ThemeSwitcher from '../components/common/ThemeSwitcher';
import RevealOnScroll from '../components/common/RevealOnScroll';
import { usePortalTransition } from '../components/common/PortalTransition';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  const { triggerPortal } = usePortalTransition();
  const [mobileMenu, setMobileMenu] = useState(false);

  const dashboardPath =
    user?.role === 'director' ? '/director' : user?.role === 'teacher' ? '/teacher' : '/student';

  const handleEnterCabinet = () => {
    if (user) {
      triggerPortal({ role: user.role, name: user.name });
    }
  };

  const features = [
    {
      icon: FileUp,
      title: 'Fayl orqali topshirish va tekshirish',
      desc: 'O‘qituvchilar topshiriq fayllarini biriktiradi, o‘quvchilar esa yechimlarini bir necha soniyada yuklaydi.',
    },
    {
      icon: ClipboardCheck,
      title: 'Onlayn testlar va tezkor baholash',
      desc: 'Avtomatik tekshiriladigan testlar, ballar tizimi va har bir o‘quvchi uchun shaxsiy tahlil.',
    },
    {
      icon: CalendarDays,
      title: 'Dars jadvali va muddatlar nazorati',
      desc: 'Haftalik dars jadvali, uy vazifalari muddati va kechikishlar bo‘yicha aniq eslatmalar.',
    },
    {
      icon: BellRing,
      title: 'Jonli bildirishnomalar tizimi',
      desc: 'Yangi vazifa, qo‘yilgan baho, test va maktab e’lonlari darhol foydalanuvchiga yetkaziladi.',
    },
    {
      icon: BarChart3,
      title: 'Chuqur hisobot va statistikalar',
      desc: 'Direktor va o‘qituvchilar uchun sinflar, fanlar va o‘quvchilar kesimida real ko‘rsatkichlar.',
    },
    {
      icon: ShieldCheck,
      title: 'Xavfsiz rolga asoslangan kirish',
      desc: 'JWT autentifikatsiya va bcrypt parol himoyasi bilan har bir rol uchun alohida himoyalangan panel.',
    },
  ];

  const roles = [
    {
      icon: GraduationCap,
      title: 'O‘quvchi paneli',
      badge: 'Ta’lim oluvchi',
      accent:
        'border-amber-200/80 dark:border-amber-500/30 bg-gradient-to-b from-amber-50/60 to-white dark:from-amber-500/10 dark:to-slate-900',
      items: [
        'Bosh sahifa va bugungi darslar',
        'Uy vazifalarini ko‘rish va fayl yuklash',
        'Haftalik dars jadvali',
        'Interaktiv testlarni yechish',
        'Natijalar, baholar va o‘qituvchi izohlari',
      ],
    },
    {
      icon: UserCheck,
      title: 'O‘qituvchi paneli',
      badge: 'Ustoz',
      accent:
        'border-rose-200/80 dark:border-rose-500/30 bg-gradient-to-b from-rose-50/60 to-white dark:from-rose-500/10 dark:to-slate-900',
      items: [
        'Fayl va muddat bilan vazifa yaratish',
        'O‘quvchilar ishlarini tekshirish va baholash',
        'Sinflar va o‘quvchilar ro‘yxati',
        'Testlar tuzish va natijalarni kuzatish',
        'Sinf va maktab e’lonlarini joylash',
      ],
    },
    {
      icon: ShieldCheck,
      title: 'Direktor paneli',
      badge: 'Boshqaruv',
      accent:
        'border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-b from-indigo-50/50 to-white dark:from-indigo-500/10 dark:to-slate-900',
      items: [
        'Maktab boshqaruv markazi (KPI)',
        'O‘quvchi, o‘qituvchi, sinf va fanlar CRUD',
        'Dars jadvalini tuzish va tahrirlash',
        'Vazifalar nazorati va monitoring',
        'Hisobotlar va vizual statistikalar',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#0D1322]/85 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between">
          <Link to="/">
            <BrandLogo size="md" showSubtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#biz-haqimizda" className="hover:text-[#B91C1C] dark:hover:text-amber-300 transition-colors">
              Biz haqimizda
            </a>
            <a href="#imkoniyatlar" className="hover:text-[#B91C1C] dark:hover:text-amber-300 transition-colors">
              Imkoniyatlar
            </a>
            <a href="#panellar" className="hover:text-[#B91C1C] dark:hover:text-amber-300 transition-colors">
              Panellar
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <ThemeSwitcher />
            {user ? (
              <Link
                to={dashboardPath}
                onClick={handleEnterCabinet}
                className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B48A1E] text-slate-950 font-bold text-sm shadow-sm hover:shadow-md transition-all"
              >
                <span>Kabinetga o‘tish</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="btn-press inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm shadow-sm hover:shadow-md transition-all"
              >
                <span>KIRISH</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <ThemeSwitcher compact />
            <button
              type="button"
              onClick={() => setMobileMenu(!mobileMenu)}
              className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Menyu"
            >
              {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] px-4 py-4 space-y-3">
            <a
              href="#biz-haqimizda"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Biz haqimizda
            </a>
            <a
              href="#imkoniyatlar"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Imkoniyatlar
            </a>
            <a
              href="#panellar"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Panellar
            </a>
            <Link
              to={user ? dashboardPath : '/login'}
              onClick={() => {
                setMobileMenu(false);
                handleEnterCabinet();
              }}
              className="btn-press block w-full text-center py-3 rounded-xl bg-[#B91C1C] text-white font-bold text-sm"
            >
              {user ? 'Kabinetga o‘tish' : 'KIRISH'}
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F5F7FB] dark:from-[#0C1220] dark:via-[#090D16] dark:to-[#090D16]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-300/20 dark:bg-amber-500/10 blur-3xl animate-float" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-rose-300/20 dark:bg-rose-500/10 blur-3xl animate-float animate-float-delayed" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-fade-in">
            <div className="animate-slide-up badge-animate inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-[#B91C1C] dark:text-amber-300" />
              <span>ZAMONAVIY RAQAMLI MAKTAB PLATFORMASI</span>
            </div>

            <h1 className="animate-slide-up animate-slide-up-slow text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              <span className="gradient-shimmer">
                MY DREAM HOMEWORK
              </span>
              <span className="block mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800 dark:text-slate-200">
                “Orzularing sari har bir vazifa — bir qadam!”
              </span>
            </h1>

            <p className="animate-slide-up animate-slide-up-slow text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              O‘quvchilar, o‘qituvchilar va maktab rahbariyatini yagona qulay tizimda birlashtiruvchi
              professional ta’lim platformasi. Uy vazifalari, onlayn testlar, dars jadvali va shaffof
              baholash — barchasi bir joyda.
            </p>

            <div className="animate-slide-up flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={user ? dashboardPath : '/login'}
                onClick={handleEnterCabinet}
                className="inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl bg-gradient-to-r from-[#B91C1C] to-[#991B1B] hover:from-[#991B1B] hover:to-[#7F1D1D] text-white font-extrabold text-base sm:text-lg shadow-lg shadow-red-900/15 hover:-translate-y-0.5 transition-all btn-press"
              >
                <span>{user ? 'KABINETGA KIRISH' : 'KIRISH'}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <a
                href="#imkoniyatlar"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400 dark:hover:border-amber-400 text-slate-800 dark:text-slate-100 font-bold text-sm sm:text-base shadow-sm transition-all btn-press"
              >
                <BookOpen className="w-5 h-5 text-[#D97706] dark:text-amber-400" />
                <span>Imkoniyatlarni ko‘rish</span>
              </a>
            </div>

            <div className="animate-slide-up animate-slide-up-slow grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 dark:border-slate-800 max-w-lg">
              <div className="card-lift">
                <p className="text-2xl font-extrabold text-[#B91C1C] dark:text-rose-400">3 ta</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Maxsus boshqaruv paneli</p>
              </div>
              <div className="card-lift">
                <p className="text-2xl font-extrabold text-[#B45309] dark:text-amber-400">100%</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">O‘zbek tilida interfeys</p>
              </div>
              <div className="card-lift">
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">24/7</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tezkor vazifa almashinuvi</p>
              </div>
            </div>
          </div>

          {/* Elevated Preview Card */}
          <div className="lg:col-span-5 animate-scale-in">
            <div className="card-lift bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-2xl border border-slate-200/80 dark:border-slate-800 relative">
              <div className="flex items-center justify-between pb-5 border-b border-slate-100 dark:border-slate-800">
                <BrandLogo size="sm" />
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 animate-pulse-slow">
                  Maktab tizimi
                </span>
              </div>

              <div className="animate-stagger space-y-4 mt-6">
                <div className="card-lift p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Matematika • 10-A sinf</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">Baholandi: 95/100</span>
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    Kvadrat tenglamalar va parabola grafigi
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Ustoz izohi: “Barakalla! Barcha bosqichlar to‘g‘ri yechilgan.”
                  </p>
                </div>

                <div className="card-lift p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Informatika • Onlayn test</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">15 daqiqa</span>
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    Algoritmlar va dasturlash asoslari
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className="h-full w-4/5 bg-gradient-to-r from-[#F59E0B] to-[#DC2626] rounded-full animate-bar-grow" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-500/15 border border-amber-200/70 dark:border-amber-500/25">
                    <p className="text-xs text-amber-800 dark:text-amber-300 font-semibold">O‘rtacha o‘zlashtirish</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">92%</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-rose-50/80 dark:bg-rose-500/15 border border-rose-200/70 dark:border-rose-500/25">
                    <p className="text-xs text-rose-800 dark:text-rose-300 font-semibold">Topshirilgan ishlar</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">98%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section
        id="biz-haqimizda"
        className="py-16 sm:py-20 bg-white dark:bg-[#0D1322] border-y border-slate-200/70 dark:border-slate-800"
      >
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B91C1C] dark:text-rose-400">
              Biz haqimizda
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
              Nima uchun MY DREAM HOMEWORK?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-4 leading-relaxed">
              An’anaviy qog‘oz daftarlar va tarqoq xabarlar o‘rniga maktabning barcha o‘quv jarayonlarini
              tartibli, shaffof va samarali boshqarish uchun yaratilgan. Har bir topshirilgan vazifa
              o‘quvchini o‘z orzusiga bir qadam yaqinlashtiradi.
            </p>
          </div>
        </RevealOnScroll>
      </section>

      {/* Platform Features */}
      <section id="imkoniyatlar" className="py-16 sm:py-24">
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B45309] dark:text-amber-400">
              Platforma imkoniyatlari
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
              Har bir foydalanuvchi uchun qulay vositalar
            </h2>
          </div>

          <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group card-lift bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:shadow-lg hover:border-amber-300 dark:hover:border-amber-500/40 transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-50 to-rose-50 dark:from-amber-500/15 dark:to-rose-500/15 border border-amber-200/70 dark:border-amber-500/30 flex items-center justify-center text-[#B91C1C] dark:text-amber-300 mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </section>

      {/* Three User Panels */}
      <section
        id="panellar"
        className="py-16 sm:py-24 bg-white dark:bg-[#0D1322] border-t border-slate-200/70 dark:border-slate-800"
      >
        <RevealOnScroll className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B91C1C] dark:text-rose-400">
              Uchta boshqaruv paneli
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
              Har bir rol uchun maxsus ish maydoni
            </h2>
          </div>

          <div className="animate-stagger grid lg:grid-cols-3 gap-6">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <div key={r.title} className={`group card-lift rounded-2xl p-7 border ${r.accent} flex flex-col shadow-sm hover:shadow-lg`}>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[#B91C1C] dark:text-amber-400 flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-110">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      {r.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{r.title}</h3>
                  <ul className="mt-4 space-y-2.5 flex-1">
                    {r.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-[#B91C1C] dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mt-14 text-center">
            <Link
              to={user ? dashboardPath : '/login'}
              onClick={handleEnterCabinet}
              className="btn-press inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#B48A1E] to-[#B91C1C] text-white font-extrabold text-lg shadow-xl hover:opacity-95 hover:-translate-y-0.5 transition-all"
            >
              <span>{user ? 'PANELGA KIRISH' : 'HOZIROQ KIRISH'}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </RevealOnScroll>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <p className="text-xs text-center sm:text-right">
            © {new Date().getFullYear()} MY DREAM HOMEWORK. “Orzularing sari har bir vazifa — bir qadam!”
          </p>
        </div>
      </footer>
    </div>
  );
}
