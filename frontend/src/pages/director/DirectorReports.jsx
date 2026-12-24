import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DirectorReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/director/reports')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Turi', 'Nomi', 'Ko‘rsatkich 1', 'Ko‘rsatkich 2', 'O‘rtacha / Daraja'],
      ...(data.classReport || []).map((c) => [
        'Sinf',
        c.name,
        `${c.studentCount} o‘quvchi`,
        `${c.submissionCount} topshiriq`,
        `${c.avgScore}%`,
      ]),
      ...(data.teacherReport || []).map((t) => [
        'O‘qituvchi',
        t.name,
        `${t.homeworkCount} vazifa`,
        `${t.gradedSubmissions}/${t.totalSubmissions} tekshirilgan`,
        `${t.gradingRate}%`,
      ]),
      ...(data.subjectReport || []).map((s) => [
        'Fan',
        s.name,
        `${s.homeworkCount} vazifa`,
        `${s.testAttemptCount} test urinishi`,
        `${s.avgScore}%`,
      ]),
    ];

    const csvContent = '\uFEFF' + rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-dream-homework-hisobot-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner />;

  const { classReport = [], teacherReport = [], subjectReport = [] } = data || {};

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Maktab hisobotlari</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Sinflar, o‘qituvchilar va fanlar bo‘yicha batafsil tahliliy hisobot
          </p>
        </div>
        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-slate-700 hover:bg-amber-100 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>CSV yuklab olish</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B91C1C] text-white text-xs font-bold hover:bg-[#991B1B]"
          >
            <Printer className="w-4 h-4" />
            <span>Chop etish</span>
          </button>
        </div>
      </div>

      {/* Class report */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Sinflar kesimidagi hisobot</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">Sinf</th>
                <th className="px-6 py-3 font-bold">Sinf rahbari</th>
                <th className="px-6 py-3 font-bold">O‘quvchilar</th>
                <th className="px-6 py-3 font-bold">Vazifalar</th>
                <th className="px-6 py-3 font-bold">Bajarilish</th>
                <th className="px-6 py-3 font-bold">O‘rtacha ball</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {classReport.map((c) => (
                <tr key={c._id}>
                  <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">{c.name}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{c.homeroomTeacher}</td>
                  <td className="px-6 py-4">{c.studentCount}</td>
                  <td className="px-6 py-4">{c.homeworkCount}</td>
                  <td className="px-6 py-4">
                    <Badge variant="gold">{c.completionRate}%</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={c.avgScore >= 80 ? 'emerald' : 'blue'}>{c.avgScore}%</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teacher report */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">O‘qituvchilar faolligi hisoboti</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">O‘qituvchi</th>
                <th className="px-6 py-3 font-bold">Fanlari</th>
                <th className="px-6 py-3 font-bold">Vazifalar</th>
                <th className="px-6 py-3 font-bold">Testlar</th>
                <th className="px-6 py-3 font-bold">Tekshirilgan ishlar</th>
                <th className="px-6 py-3 font-bold">Tekshirish %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {teacherReport.map((t) => (
                <tr key={t._id}>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{t.name}</td>
                  <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400">{t.subjects}</td>
                  <td className="px-6 py-4">{t.homeworkCount}</td>
                  <td className="px-6 py-4">{t.testCount}</td>
                  <td className="px-6 py-4">
                    {t.gradedSubmissions} / {t.totalSubmissions}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={t.gradingRate >= 70 ? 'emerald' : 'crimson'}>{t.gradingRate}%</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject report */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Fanlar bo‘yicha o‘zlashtirish</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">Fan</th>
                <th className="px-6 py-3 font-bold">Kod</th>
                <th className="px-6 py-3 font-bold">Vazifalar soni</th>
                <th className="px-6 py-3 font-bold">Baholangan ishlar</th>
                <th className="px-6 py-3 font-bold">Test urinishlari</th>
                <th className="px-6 py-3 font-bold">O‘rtacha ball</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {subjectReport.map((s) => (
                <tr key={s._id}>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{s.name}</td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400">{s.code}</td>
                  <td className="px-6 py-4">{s.homeworkCount}</td>
                  <td className="px-6 py-4">{s.gradedCount}</td>
                  <td className="px-6 py-4">{s.testAttemptCount}</td>
                  <td className="px-6 py-4">
                    <Badge variant="gold">{s.avgScore}%</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
