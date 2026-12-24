export default function LoadingSpinner({ text = 'Yuklanmoqda...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 animate-fade-in">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-[3px] border-amber-200/60 dark:border-slate-700/70 border-t-[#B91C1C] dark:border-t-amber-400 animate-spin" />
        <div className="w-7 h-7 rounded-full border-[2.5px] border-transparent border-b-[#D4AF37] dark:border-b-rose-400 animate-spin-slow" />
        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B91C1C] animate-pulse" />
      </div>
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 tracking-wide animate-pulse">
        {text}
      </p>
    </div>
  );
}
