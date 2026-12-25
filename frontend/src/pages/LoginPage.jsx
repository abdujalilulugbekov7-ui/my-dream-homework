import { useState, useEffect, useRef } from 'react';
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
    subtitle: 'Kod: P2U5',
    code: 'P2U5',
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
  const [codeChars, setCodeChars] = useState(['', '', '', '']);
  const codeInputRefs = useRef([]);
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

  const handleCodeBoxChange = (idx, rawValue) => {
    const cleaned = rawValue.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cleaned) {
      setCodeChars((prev) => prev.map((c, i) => (i === idx ? '' : c)));
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 4).split('');
      setCodeChars((prev) => {
        const next = cleaned.length >= 4 ? ['', '', '', ''] : [...prev];
        const start = cleaned.length >= 4 ? 0 : idx;
        chars.forEach((ch, offset) => {
          if (start + offset < 4) next[start + offset] = ch;
        });
        return next;
      });
      const focusIdx = Math.min(3, (cleaned.length >= 4 ? 0 : idx) + chars.length);
      codeInputRefs.current[focusIdx]?.focus();
      return;
    }

    setCodeChars((prev) => prev.map((c, i) => (i === idx ? cleaned : c)));
    if (idx < 3) {
      codeInputRefs.current[idx + 1]?.focus();
    }
  };

  const handleCodeKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !codeChars[idx] && idx > 0) {
      e.preventDefault();
      setCodeChars((prev) => prev.map((c, i) => (i === idx - 1 ? '' : c)));
      codeInputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      codeInputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 3) {
      e.preventDefault();
      codeInputRefs.current[idx + 1]?.focus();
    }
  };

  const handleCodePaste = (idx, e) => {
    const pasted = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    handleCodeBoxChange(pasted.length === 4 ? 0 : idx, pasted);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const joinedCode = codeChars.join('');
    if (mode === 'student' && joinedCode.length !== 4) {
      setErrorMsg('Kirish kodi 4 ta belgi (harf va raqam) bo‘lishi kerak');
      return;
    }

    setSubmitting(true);
    try {
      const payload = mode === 'student' ? { code: joinedCode.toLowerCase() } : { email, password };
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
      const chars = acc.code.toUpperCase().slice(0, 4).split('');
      setCodeChars([chars[0] || '', chars[1] || '', chars[2] || '', chars[3] || '']);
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
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  4 xonali kirish kodi
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {['P', '2', 'U', '5'].map((ph, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        codeInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="text"
                      autoCapitalize="characters"
                      autoComplete="off"
                      aria-label={`Kirish kodi ${idx + 1}-belgi`}
                      maxLength={4}
                      value={codeChars[idx]}
                      onChange={(e) => handleCodeBoxChange(idx, e.target.value)}
                      onKeyDown={(e) => handleCodeKeyDown(idx, e)}
                      onPaste={(e) => handleCodePaste(idx, e)}
                      onFocus={(e) => e.target.select()}
                      placeholder={ph}
                      className={`h-14 sm:h-16 w-full rounded-2xl border-2 bg-white dark:bg-slate-950 outline-none text-center font-mono text-2xl sm:text-3xl font-extrabold uppercase transition-all ${
                        codeChars[idx]
                          ? 'border-[#D4AF37] text-slate-900 dark:text-white shadow-sm'
                          : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-200/60'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 text-center">
                  O‘qituvchi yoki direktor bergan 4 xonali kodni kiriting (masalan: <span className="font-mono font-bold text-slate-700 dark:text-slate-200">P2U5</span>)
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
