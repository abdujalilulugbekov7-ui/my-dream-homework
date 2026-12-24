import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LogIn, KeyRound, GraduationCap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePortalTransition } from '../components/common/PortalTransition';
import BrandLogo from '../components/common/BrandLogo';
import ThemeSwitcher from '../components/common/ThemeSwitcher';

const DEMO_ACCOUNTS = [
  {
    mode: 'student',
    role: 'O‘quvchi',
    subtitle: 'Kod: p2u5',
    code: 'p2u5',
    color:
      'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-900 dark:text-indigo-200',
  },
  {
    mode: 'staff',
    role: 'O‘qituvchi',
    subtitle: 'oqituvchi@mydream.uz',
    email: 'oqituvchi@mydream.uz',
    password: 'password123',
    color:
      'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200',
  },
  {
    mode: 'staff',
    role: 'Direktor',
    subtitle: 'direktor@mydream.uz',
    email: 'direktor@mydream.uz',
    password: 'password123',
    color:
      'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-200',
  },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const { triggerPortal } = usePortalTransition();
  const navigate = useNavigate();

  const [mode, setMode] = useState('student');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      const target =
        user.role === 'director' ? '/director' : user.role === 'teacher' ? '/teacher' : '/student';
      navigate(target, { replace: true });
    }
  }, [user, navigate]);

  const handleCodeChange = (e) => {
    const cleaned = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4);
    setCode(cleaned);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'student' && code.length !== 4) {
      setErrorMsg('Kirish kodi 4 ta belgi (harf va raqam) bo‘lishi kerak');
      return;
    }

    setSubmitting(true);
    try {
      const payload = mode === 'student' ? { code } : { email, password };
      const loggedUser = await login(payload);
      showToast('Tizimga muvaffaqiyatli kirdingiz!');
      const target =
        loggedUser.role === 'director'
          ? '/director'
          : loggedUser.role === 'teacher'
          ? '/teacher'
          : '/student';
      triggerPortal({ role: loggedUser.role, name: loggedUser.name });
      navigate(target, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Xatolik yuz berdi. Qaytadan urinib ko‘ring.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setErrorMsg('');
    if (acc.mode === 'student') {
      setMode('student');
      setCode(acc.code);
    } else {
      setMode('staff');
      setEmail(acc.email);
      setPassword(acc.password);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-[#F5F7FB] dark:bg-[#090D16] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      {/* Ambient floating background orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-300/20 dark:bg-amber-500/10 blur-3xl animate-float" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-rose-300/20 dark:bg-rose-500/10 blur-3xl animate-float-delayed" />
      </div>

      <div className="relative max-w-md w-full mx-auto animate-fade-in">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Bosh sahifa</span>
          </Link>
          <ThemeSwitcher />
        </div>

        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-3xl shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)] dark:shadow-2xl border border-slate-200/80 dark:border-slate-800 p-7 sm:p-8 animate-scale-in">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <BrandLogo size="md" />
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              “Orzularing sari har bir vazifa — bir qadam!”
            </p>
          </div>

          {/* Role login mode tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('student');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                mode === 'student'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-[#D4AF37]" />
              <span>O‘quvchi (Kod)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('staff');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                mode === 'staff'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#B91C1C]" />
              <span>Ustoz / Direktor</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300 font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'student' ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  4 xonali kirish kodi
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  autoComplete="off"
                  value={code}
                  onChange={handleCodeChange}
                  placeholder="p2u5"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-200/60 outline-none text-center font-mono text-2xl font-extrabold tracking-[0.45em] text-slate-900 dark:text-white"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 text-center">
                  O‘qituvchi yoki direktor bergan 4 xonali kodni kiriting (masalan: <span className="font-mono font-bold text-slate-700 dark:text-slate-200">p2u5</span>)
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Email manzil
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@mydream.uz"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-200/60 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Parol</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Kamida 6 ta belgi"
                      className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-200/60 outline-none text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#B91C1C] to-[#991B1B] hover:from-[#991B1B] hover:to-[#7F1D1D] text-white font-bold text-sm shadow-lg shadow-red-900/15 flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>{submitting ? 'Bajarilmoqda...' : 'TIZIMGA KIRISH'}</span>
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              <KeyRound className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Sinov uchun tayyor hisoblar (bosib to‘ldiring)</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className={`p-2.5 rounded-xl border text-left transition-all btn-press hover:scale-[1.02] ${acc.color}`}
                >
                  <p className="text-xs font-extrabold">{acc.role}</p>
                  <p className="text-[10px] opacity-80 truncate mt-0.5">{acc.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
