import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileCheck2, Users, ClipboardCheck, PlusCircle, Megaphone, Award, Zap } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  MobileGreetingHero,
  MobileKpiStrip,
  MobileActionCard,
} from '../../components/common/MobileDashboardWidgets';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/teacher/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = data?.stats || {};

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      {/* Mobile-first view */}
      <div className="md:hidden space-y-4">
        <MobileGreetingHero
          name={user?.name}
          subtitle="Vazifalar va tekshiruvlar nazorati"
          badgeText={`${stats.classesCount ?? 0} sinf`}
          badgeIcon={Users}
        />

        <MobileKpiStrip
          items={[
            { value: stats.pendingToGrade ?? 0, label: 'tekshirilmagan', tone: 'crimson' },
            { value: stats.gradedCount ?? 0, label: 'baholangan', tone: 'emerald' },
            { value: stats.totalHomeworks ?? 0, label: 'vazifalar', tone: 'amber' },
          ]}
        />

        {data?.recentSubmissions?.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Baholashni kutayotgan ishlar</span>
              </h2>
              <Link to="/teacher/submissions" className="text-xs font-bold text-amber-600 dark:text-amber-400">
                Barchasi
              </Link>
            </div>
            <div className="space-y-2.5">
              {data.recentSubmissions.slice(0, 3).map((sub) => (
                <MobileActionCard
                  key={sub._id}
                  to="/teacher/submissions"
                  icon={FileCheck2}
                  iconTone="rose"
                  title={sub.studentId?.name || 'O‘quvchi'}
                  meta={`${sub.homeworkId?.classId?.name || ''} • ${sub.homeworkId?.subjectId?.name || ''} • ${sub.homeworkId?.title || ''}`}
                />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 px-0.5">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>O‘qituvchi bo‘limlari</span>
          </h2>
          <div className="space-y-2.5">
            <MobileActionCard
              to="/teacher/create-homework"
              icon={PlusCircle}
              iconTone="amber"
              title="Yangi vazifa yaratish"
              meta="Sinf va fan bo‘yicha topshiriq berish"
            />
            <MobileActionCard
              to="/teacher/submissions"
              icon={FileCheck2}
              iconTone="rose"
              title="O‘quvchilar ishlari"
              meta={`${stats.pendingToGrade ?? 0} ta tekshirilmagan • ${stats.gradedCount ?? 0} baholangan`}
            />
            <MobileActionCard
              to="/teacher/homeworks"
              icon={BookOpen}
              iconTone="indigo"
              title="Vazifalarim"
              meta={`Jami ${stats.totalHomeworks ?? 0} ta uy vazifasi`}
            />
            <MobileActionCard
              to="/teacher/tests"
              icon={ClipboardCheck}
              iconTone="orange"
              title="Onlayn testlar"
              meta={`${stats.totalTests ?? 0} ta test yaratilgan`}
            />
            <MobileActionCard
              to="/teacher/results"
              icon={Award}
              iconTone="emerald"
              title="Natijalar jurnali"
              meta="Baholangan vazifa va test natijalari"
            />
          </div>
        </div>
      </div>

      {/* Tablet & Desktop view */}
      <div className="hidden md:block space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">O‘qituvchi bosh sahifasi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Vazifalar, tekshirilishi kerak bo‘lgan ishlar va testlar nazorati
          </p>
        </div>
        <Link
          to="/teacher/create-homework"
          className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition-all hover:-translate-y-0.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Yangi vazifa yaratish</span>
        </Link>
      </div>

      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Yaratilgan vazifalar"
          value={stats.totalHomeworks ?? 0}
          subtitle="Jami uy vazifalari"
          icon={BookOpen}
          accent="gold"
        />
        <StatCard
          title="Tekshirilmagan ishlar"
          value={stats.pendingToGrade ?? 0}
          subtitle={`${stats.gradedCount ?? 0} ta ish baholangan`}
          icon={FileCheck2}
          accent="crimson"
        />
        <StatCard
          title="Yaratilgan testlar"
          value={stats.totalTests ?? 0}
          subtitle="Onlayn nazorat testlari"
          icon={ClipboardCheck}
          accent="navy"
        />
        <StatCard
          title="Sinflarim"
          value={stats.classesCount ?? 0}
          subtitle="Faol o‘quv sinflari"
          icon={Users}
          accent="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Pending submissions */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Baholashni kutayotgan ishlar</h2>
            <Link to="/teacher/submissions" className="text-xs font-bold text-[#B91C1C] hover:underline">
              Barchasi
            </Link>
          </div>
          {data?.recentSubmissions?.length ? (
            <div className="animate-stagger space-y-3">
              {data.recentSubmissions.map((sub) => (
                <div
                  key={sub._id}
                  className="card-lift p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{sub.studentId?.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {sub.homeworkId?.classId?.name} • {sub.homeworkId?.subjectId?.name} —{' '}
                      <strong>{sub.homeworkId?.title}</strong>
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                      Topshirilgan: {formatDateTime(sub.submittedAt)}
                    </p>
                  </div>
                  <Link
                    to="/teacher/submissions"
                    className="btn-press px-4 py-2 rounded-xl bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-slate-700 hover:bg-amber-100 dark:hover:bg-slate-700 text-xs font-bold shrink-0 text-center transition-colors"
                  >
                    Tekshirish
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              Hozircha tekshirilmagan ishlar yo‘q.
            </p>
          )}
        </div>

        {/* Announcements */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#B91C1C]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">So‘nggi e’lonlar</h2>
            </div>
            <Link to="/teacher/announcements" className="text-xs font-bold text-[#B48A1E] hover:underline">
              Boshqarish
            </Link>
          </div>
          {data?.announcements?.length ? (
            <div className="animate-stagger space-y-3">
              {data.announcements.map((a) => (
                <div key={a._id} className="card-lift p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{a.title}</p>
                    {a.priority === 'muhim' && <Badge variant="crimson">Muhim</Badge>}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{a.content}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                    {a.authorId?.name} • {formatDate(a.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">E’lonlar yo‘q.</p>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
