import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getRoleLabel } from '../../utils/formatters';

const PortalTransitionContext = createContext(null);

export function PortalTransitionProvider({ children }) {
  const [introPhase, setIntroPhase] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'done';
    }
    return 'entering';
  });

  const [portal, setPortal] = useState(null);

  // Saytga birinchi kirishdagi animatsion kutib olish pardasi
  useEffect(() => {
    if (introPhase === 'done') return;
    const exitTimer = setTimeout(() => setIntroPhase('exiting'), 620);
    const doneTimer = setTimeout(() => setIntroPhase('done'), 1050);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [introPhase]);

  const triggerPortal = useCallback(({ role, name, subtitle } = {}) => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    setPortal({
      id: Date.now(),
      role,
      name,
      subtitle: subtitle || `${getRoleLabel(role)} paneliga kirilmoqda...`,
      exiting: false,
    });
  }, []);

  useEffect(() => {
    if (!portal) return;
    const exitTimer = setTimeout(() => {
      setPortal((prev) => (prev ? { ...prev, exiting: true } : null));
    }, 680);
    const clearTimer = setTimeout(() => {
      setPortal(null);
    }, 1080);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(clearTimer);
    };
  }, [portal?.id]);

  const activeOverlay =
    introPhase !== 'done'
      ? {
          exiting: introPhase === 'exiting',
          badge: 'Zamonaviy ta’lim platformasi',
          title: 'Xush kelibsiz!',
          subtitle: '“Orzularing sari har bir vazifa — bir qadam!”',
        }
      : portal
      ? {
          exiting: portal.exiting,
          badge: getRoleLabel(portal.role) || 'Kabinet',
          title: portal.name ? `Xush kelibsiz, ${portal.name}!` : 'Kabinet ochilmoqda...',
          subtitle: portal.subtitle,
        }
      : null;

  return (
    <PortalTransitionContext.Provider value={{ triggerPortal }}>
      {children}

      {activeOverlay && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[120] flex flex-col items-center justify-center px-6 bg-[#F5F7FB]/95 dark:bg-[#090D16]/95 backdrop-blur-xl transition-all duration-500 ${
            activeOverlay.exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          {/* Ambient glow rings */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-amber-400/20 dark:bg-amber-500/15 blur-3xl animate-pulse-slow" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] rounded-full bg-rose-500/15 dark:bg-rose-500/15 blur-2xl animate-float" />
          </div>

          <div className="relative flex flex-col items-center text-center max-w-md animate-scale-in">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold mb-5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#B91C1C] dark:text-amber-300 animate-twinkle" />
              <span>{activeOverlay.badge}</span>
            </div>

            <div className="p-4 rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-2xl mb-5">
              <BrandLogo size="lg" showSubtitle />
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeOverlay.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              {activeOverlay.subtitle}
            </p>

            {/* Animated progress bar */}
            <div className="w-52 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-6">
              <div className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#B91C1C] animate-portal-bar" />
            </div>
          </div>
        </div>
      )}
    </PortalTransitionContext.Provider>
  );
}

export const usePortalTransition = () => {
  const ctx = useContext(PortalTransitionContext);
  if (!ctx) {
    return { triggerPortal: () => {} };
  }
  return ctx;
};
