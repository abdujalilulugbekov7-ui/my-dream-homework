export default function BrandLogo({ size = 'md', showSubtitle = false, light = false, iconOnly = false }) {
  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  };

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
  };

  return (
    <div className="group inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSizes[size]} rounded-xl bg-gradient-to-br from-[#D4AF37] via-[#F59E0B] to-[#DC2626] p-[1.5px] shadow-sm shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1`}
      >
        <div className="w-full h-full rounded-[10px] bg-white flex items-center justify-center relative overflow-hidden p-0.5">
          <img
            src="/logo.png"
            alt="MY DREAM HOMEWORK logotipi"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {!iconOnly && (
        <div className="flex flex-col leading-tight">
          <span
            className={`${titleSizes[size]} font-extrabold tracking-tight bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#B91C1C] dark:from-[#FBBF24] dark:via-[#F59E0B] dark:to-[#F87171] bg-clip-text text-transparent`}
          >
            MY DREAM HOMEWORK
          </span>
          {showSubtitle && (
            <span
              className={`text-[11px] font-medium tracking-wide ${
                light ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Maktab ta’lim platformasi
            </span>
          )}
        </div>
      )}
    </div>
  );
}
