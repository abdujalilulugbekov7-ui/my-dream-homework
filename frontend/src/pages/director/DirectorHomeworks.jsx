import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function DirectorHomeworks() {
  const [homeworks, setHomeworks] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, cRes, sRes] = await Promise.all([
        api.get('/director/homeworks', {
          params: {
            ...(filterClass ? { classId: filterClass } : {}),
            ...(filterSubject ? { subjectId: filterSubject } : {}),
          },
        }),
        api.get('/director/classes'),
        api.get('/director/subjects'),
      ]);
      setHomeworks(hRes.data.data || []);
      setClasses(cRes.data.data || []);
      setSubjects(sRes.data.data || []);
    } catch {
      setHomeworks([]);
    } finally {
      setLoading(false);
    }
  }, [filterClass, filterSubject]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Vazifalar nazorati</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Barcha sinflar va o‘qituvchilar bo‘yicha uy vazifalari bajarilishini kuzatish
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="">Barcha sinflar</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="">Barcha fanlar</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#B91C1C]" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Jami {homeworks.length} ta vazifa</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">Vazifa</th>
                <th className="px-6 py-3 font-bold">Sinf</th>
                <th className="px-6 py-3 font-bold">Fan</th>
                <th className="px-6 py-3 font-bold">O‘qituvchi</th>
                <th className="px-6 py-3 font-bold">Topshirilish</th>
                <th className="px-6 py-3 font-bold">Baholandi</th>
                <th className="px-6 py-3 font-bold">O‘rtacha ball</th>
                <th className="px-6 py-3 font-bold">Muddat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {homeworks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    Vazifalar topilmadi.
                  </td>
                </tr>
              ) : (
                homeworks.map((hw) => {
                  const overdue = new Date(hw.deadline) < new Date();
                  return (
                    <tr key={hw._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white max-w-xs">
                        <div>{hw.title}</div>
                        {hw.testId && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                            Onlayn test ({hw.testId.questionCount || 0} savol)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="gold">{hw.classId?.name}</Badge>
                      </td>
                      <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{hw.subjectId?.name}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{hw.teacherId?.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div
                              className="h-full bg-[#D4AF37]"
                              style={{ width: `${hw.completionRate}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold">
                            {hw.submissionCount}/{hw.totalStudents}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-emerald-700 dark:text-emerald-400">
                        {hw.gradedCount} / {hw.submissionCount}
                      </td>
                      <td className="px-6 py-4 font-bold">
                        {hw.avgScore !== null ? `${hw.avgScore}` : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={overdue ? 'crimson' : 'blue'}>{formatDate(hw.deadline)}</Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
