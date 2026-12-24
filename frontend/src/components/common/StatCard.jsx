import { useEffect, useState } from 'react';

function useCountUp(rawValue, duration = 650) {
  const str = String(rawValue ?? '');
  const match = str.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';

  const [display, setDisplay] = useState(() => (target !== null ? 0 : rawValue));

  useEffect(() => {
    if (target === null) {
      setDisplay(rawValue);
      return;
    }
    if (
      target === 0 ||
      (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    ) {
      setDisplay(`${target}${suffix}`);
      return;
    }

    let frameId;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      setDisplay(`${current}${suffix}`);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [rawValue, target, suffix, duration]);

  return display;
}

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'gold' }) {
  const animatedValue = useCountUp(value);

  const accentStyles = {
    gold: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-200/70 dark:border-amber-500/30',
    crimson: 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200/70 dark:border-rose-500/30',
    emerald: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-500/30',
    navy: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-500/30',
  };

  return (
    <div className="group card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:shadow-lg hover:border-amber-300/80 dark:hover:border-amber-500/30 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {animatedValue}
          </p>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`p-3 rounded-xl border transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
              accentStyles[accent] || accentStyles.gold
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
