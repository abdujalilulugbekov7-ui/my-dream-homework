import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const OPTIONS = [
  { key: 'light', label: 'Kun', icon: Sun },
  { key: 'dark', label: 'Tun', icon: Moon },
  { key: 'auto', label: 'Avto', icon: Monitor },
];

export default function ThemeSwitcher({ compact = false }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className={`inline-flex items-center p-1 border border-slate-200/80 dark:border-slate-700/80 ${
        compact
          ? 'rounded-full bg-slate-100/90 dark:bg-[#131A2C] shadow-inner'
          : 'rounded-xl bg-slate-100 dark:bg-slate-800/90'
      }`}
      role="group"
      aria-label="Mavzu rejimi"
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => setTheme(opt.key)}
            title={`${opt.label} rejimi`}
            className={`inline-flex items-center justify-center gap-1.5 font-semibold transition-all btn-press ${
              compact ? 'w-7 h-7 rounded-full text-xs' : 'px-3 py-1.5 rounded-lg text-xs'
            } ${
              active
                ? compact
                  ? 'bg-white dark:bg-[#1F2942] text-amber-600 dark:text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.25)] border border-slate-200/80 dark:border-amber-400/35'
                  : 'bg-white dark:bg-slate-950 text-slate-900 dark:text-amber-300 shadow-sm border border-slate-200/70 dark:border-slate-700'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${active && opt.key === 'light' ? 'text-amber-500' : ''}`} />
            {!compact && <span>{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
