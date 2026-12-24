import { useEffect, useState } from 'react';
import { BarChart3, Award, CheckCircle2, Clock } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DirectorStats() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/director/statistics')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const { subjectPerformance = [], distribution = [], classEngagement = [], totals = {} } = data || {};
  const maxDist = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Statistikalar va tahlil</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Maktab bo‘yicha baholar taqsimoti, fanlar reytingi va sinflar faolligi
        </p>
      </div>

      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Umumiy o‘rtacha ball"
          value={`${totals.overallAverage ?? 0}%`}
          icon={Award}
          accent="gold"
        />
        <StatCard
          title="Jami baholashlar"
          value={totals.totalEvaluations ?? 0}
          subtitle="Vazifa va test natijalari"
          icon={BarChart3}
          accent="navy"
        />
        <StatCard
          title="Topshirilgan ishlar"
          value={totals.totalSubmissions ?? 0}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Tekshiruv kutmoqda"
          value={totals.pendingGrading ?? 0}
          icon={Clock}
          accent="crimson"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Subject Performance Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-5">Fanlar bo‘yicha o‘rtacha natija</h2>
          <div className="space-y-4">
            {subjectPerformance.map((subj) => (
              <div key={subj.code} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-200">{subj.name}</span>
                  <span className="text-slate-900 dark:text-white">
                    {subj.average}% <span className="text-slate-400 dark:text-slate-500 font-normal">({subj.count} ish)</span>
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full animate-bar-grow"
                    style={{
                      width: `${subj.average}%`,
                      backgroundColor: subj.color || '#D4AF37',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-5">Baholar darajasi bo‘yicha taqsimot</h2>
          <div className="space-y-4">
            {distribution.map((bucket) => (
              <div key={bucket.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-300">{bucket.label}</span>
                  <span className="text-slate-900 dark:text-white">{bucket.count} ta</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full animate-bar-grow"
                    style={{
                      width: `${Math.round((bucket.count / maxDist) * 100)}%`,
                      backgroundColor: bucket.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Class Engagement */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-5">Sinflarning vazifa topshirish faolligi</h2>
        <div className="animate-stagger grid sm:grid-cols-3 gap-4">
          {classEngagement.map((cls) => (
            <div key={cls.name} className="card-lift p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">{cls.name}</span>
                <span className="text-sm font-extrabold text-[#B91C1C]">{cls.rate}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B91C1C] animate-bar-grow"
                  style={{ width: `${cls.rate}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {cls.students} o‘quvchi • {cls.homeworks} vazifa • {cls.submissions} topshiriq
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
