import { useEffect, useState } from 'react';
import { Award, BookOpen, ClipboardCheck } from 'lucide-react';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function StudentResults() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tests');

  useEffect(() => {
    api
      .get('/student/results')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const { homeworkResults = [], testResults = [], subjectBreakdown = [], overallAverage = 0 } = data || {};

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Natijalarim</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Fanlar bo‘yicha o‘zlashtirish ko‘rsatkichlaringiz va barcha baholar
          </p>
        </div>
        <div className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-50 to-rose-50 dark:from-slate-900 dark:to-slate-950 text-slate-900 dark:text-white border border-amber-200/70 dark:border-slate-800 flex items-center gap-3 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <Award className="w-6 h-6 text-[#D97706] dark:text-amber-400" />
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Umumiy o‘rtacha</p>
            <p className="text-xl font-extrabold text-[#B45309] dark:text-amber-300">{overallAverage}%</p>
          </div>
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-4">Fanlar kesimidagi ko‘rsatkichlar</h2>
        {subjectBreakdown.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Hozircha baholangan ishlar yoki testlar yo‘q.</p>
        ) : (
          <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjectBreakdown.map((item) => (
              <div key={item.subject._id} className="card-lift p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{item.subject.name}</span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">{item.average}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full animate-bar-grow"
                    style={{
                      width: `${item.average}%`,
                      backgroundColor: item.subject.color || '#D4AF37',
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">{item.count} ta baholangan ish</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Separate result tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('tests')}
          className={`btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            activeTab === 'tests'
              ? 'bg-[#B91C1C] text-white border-[#B91C1C] dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-amber-300'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>Test natijalari ({testResults.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('homeworks')}
          className={`btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            activeTab === 'homeworks'
              ? 'bg-[#B91C1C] text-white border-[#B91C1C] dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-amber-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Uy vazifalari ({homeworkResults.length})</span>
        </button>
      </div>

      {/* Homework grades */}
      {activeTab === 'homeworks' && (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#B91C1C]" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Uy vazifalari baholari</h2>
        </div>
        {/* Mobile card list */}
        <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {homeworkResults.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Topshirilgan vazifalar mavjud emas.
            </p>
          ) : (
            homeworkResults.map((sub) => (
              <div key={sub._id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{sub.homeworkId?.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {sub.homeworkId?.subjectId?.name} • {formatDate(sub.submittedAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {sub.status === 'graded' ? `${sub.score} / ${sub.homeworkId?.maxScore || 100}` : '—'}
                    </p>
                    <div className="mt-1">
                      <Badge variant={sub.status === 'graded' ? 'emerald' : 'blue'}>
                        {sub.status === 'graded' ? 'Baholangan' : 'Tekshiruvda'}
                      </Badge>
                    </div>
                  </div>
                </div>
                {sub.feedback && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3 py-2">
                    {sub.feedback}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">Vazifa</th>
                <th className="px-6 py-3 font-bold">Fan</th>
                <th className="px-6 py-3 font-bold">Holat</th>
                <th className="px-6 py-3 font-bold">Ball</th>
                <th className="px-6 py-3 font-bold">Ustoz izohi</th>
                <th className="px-6 py-3 font-bold">Sana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {homeworkResults.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    Topshirilgan vazifalar mavjud emas.
                  </td>
                </tr>
              ) : (
                homeworkResults.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{sub.homeworkId?.title}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{sub.homeworkId?.subjectId?.name}</td>
                    <td className="px-6 py-4">
                      <Badge variant={sub.status === 'graded' ? 'emerald' : 'blue'}>
                        {sub.status === 'graded' ? 'Baholangan' : 'Tekshiruvda'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">
                      {sub.status === 'graded' ? `${sub.score} / ${sub.homeworkId?.maxScore || 100}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400 max-w-xs">{sub.feedback || '—'}</td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{formatDate(sub.submittedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Test results */}
      {activeTab === 'tests' && (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-[#D4AF37]" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Test natijalari</h2>
        </div>
        {/* Mobile card list */}
        <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {testResults.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Topshirilgan testlar mavjud emas.
            </p>
          ) : (
            testResults.map((att) => (
              <div key={att._id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{att.testId?.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {att.testId?.subjectId?.name} • {att.score}/{att.maxScore} • {formatDate(att.submittedAt)}
                  </p>
                </div>
                <Badge variant={att.percentage >= 86 ? 'emerald' : att.percentage >= 60 ? 'gold' : 'crimson'}>
                  {att.percentage}%
                </Badge>
              </div>
            ))
          )}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">Test nomi</th>
                <th className="px-6 py-3 font-bold">Fan</th>
                <th className="px-6 py-3 font-bold">Ball</th>
                <th className="px-6 py-3 font-bold">Foiz</th>
                <th className="px-6 py-3 font-bold">Sana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {testResults.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    Topshirilgan testlar mavjud emas.
                  </td>
                </tr>
              ) : (
                testResults.map((att) => (
                  <tr key={att._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{att.testId?.title}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{att.testId?.subjectId?.name}</td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {att.score} / {att.maxScore}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={att.percentage >= 86 ? 'emerald' : att.percentage >= 60 ? 'gold' : 'crimson'}>
                        {att.percentage}%
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{formatDate(att.submittedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
