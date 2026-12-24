import { Link } from 'react-router-dom';
import { Check, ChevronRight, Flame, Star } from 'lucide-react';

const ICON_TONES = {
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20',
  indigo: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20',
  rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20',
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
  orange: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/20',
};

const KPI_TONES = {
  default: 'text-slate-900 dark:text-white',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  crimson: 'text-[#B91C1C] dark:text-rose-400',
};

/**
 * Mobile hero greeting header matching the compact phone layout.
 */
export function MobileGreetingHero({ name, subtitle, badgeText, badgeIcon: BadgeIcon = Flame }) {
  const shortName = (name || 'Foydalanuvchi').split(' ')[0];

  return (
    <div className="flex items-center justify-between gap-3 pt-1">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(251,191,36,0.18)]">
          <Star className="w-5 h-5 text-amber-500 dark:text-amber-400 fill-amber-400/80" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white truncate leading-tight">
            Salom, {shortName}! <span aria-hidden="true">👋</span>
          </h1>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {badgeText && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-[#171E31] border border-amber-300/70 dark:border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300 shrink-0 shadow-sm">
          <BadgeIcon className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
}

/**
 * 3-column compact KPI summary strip for mobile viewports.
 */
export function MobileKpiStrip({ items = [] }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {items.map((item, idx) => (
        <div
          key={item.label || idx}
          className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800/90 px-2 py-3.5 text-center shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]"
        >
          <p className={`text-xl font-extrabold tabular-nums tracking-tight ${KPI_TONES[item.tone] || KPI_TONES.default}`}>
            {item.value}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1 truncate">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}

/**
 * 7-day activity/schedule strip with glowing golden check circles.
 */
export function MobileWeeklyCalendar({ title = 'Haftalik taqvim', days = [], to }) {
  const content = (
    <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800/90 p-4 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </p>
        {to && (
          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">Jadval →</span>
        )}
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {days.map((day) => (
          <div key={day.key} className="flex flex-col items-center gap-1.5">
            <span
              className={`text-[11px] font-semibold ${
                day.isToday
                  ? 'text-amber-600 dark:text-amber-300 font-bold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {day.short}
            </span>
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                day.active
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                  : 'bg-slate-100 dark:bg-[#1B2337] text-slate-400 dark:text-slate-500'
              } ${
                day.isToday
                  ? 'ring-2 ring-amber-400/75 ring-offset-2 ring-offset-white dark:ring-offset-[#111827]'
                  : ''
              }`}
            >
              {day.active ? <Check className="w-4 h-4 stroke-[2.75]" /> : '·'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block active:scale-[0.99] transition-transform">
        {content}
      </Link>
    );
  }
  return content;
}

/**
 * Sleek mobile list row card with left icon badge and right golden circular chevron button.
 */
export function MobileActionCard({ to, onClick, icon: Icon, iconTone = 'amber', title, meta, badge }) {
  const inner = (
    <div className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800/90 hover:border-amber-400/50 active:scale-[0.99] transition-all text-left shadow-[0_2px_10px_-4px_rgba(15,23,42,0.05)]">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              ICON_TONES[iconTone] || ICON_TONES.amber
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{title}</p>
            {badge && <span className="shrink-0">{badge}</span>}
          </div>
          {meta && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{meta}</p>
          )}
        </div>
      </div>

      <span className="w-9 h-9 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(251,191,36,0.28)]">
        <ChevronRight className="w-4 h-4 stroke-[2.5]" />
      </span>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block">
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className="w-full block">
      {inner}
    </button>
  );
}
