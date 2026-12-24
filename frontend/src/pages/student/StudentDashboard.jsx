import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Award, ClipboardCheck, ArrowRight, Megaphone, Bell, CalendarDays, Zap } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  MobileGreetingHero,
  MobileKpiStrip,
  MobileWeeklyCalendar,
  MobileActionCard,
} from '../../components/common/MobileDashboardWidgets';
import { formatDate, getDaysRemaining } from '../../utils/formatters';

const WEEK_DAYS = [
  { key: 'Dushanba', short: 'Du' },
  { key: 'Seshanba', short: 'Se' },
  { key: 'Chorshanba', short: 'Cho' },
  { key: 'Payshanba', short: 'Pa' },
  { key: 'Juma', short: 'Ju' },
  { key: 'Shanba', short: 'Sha' },
  { key: 'Yakshanba', short: 'Ya' },
];

export default function StudentDashboard() {
  const { user, unreadCount } = useAuth();
  const [data, setData] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([api.get('/student/dashboard'), api.get('/student/schedule')])
      .then(([dashRes, schedRes]) => {
        if (dashRes.status === 'fulfilled') setData(dashRes.value.data.data);
        else setData(null);
        if (schedRes.status === 'fulfilled') setSchedule(schedRes.value.data.data?.schedule || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = data?.stats || {};
  const linkedHwTestIds = new Set(
    (data?.upcomingHomeworks || []).map((hw) => String(hw.testId?._id || hw.testId || '')).filter(Boolean)
  );
  const upcomingItems = [
    ...(data?.upcomingTests || [])
      .filter((t) => !linkedHwTestIds.has(String(t._id)))
      .map((t) => ({
        _id: `test-${t._id}`,
        title: t.title,
        subjectId: t.subjectId,
        deadline: t.deadline,
        testId: t._id,
        teacherName: `${t.questionCount} savol • ${t.durationMinutes} daq`,
        targetTo: `/student/tests?start=${t._id}`,
      })),
    ...(data?.upcomingHomeworks || []).map((hw) => {
      const tId = hw.testId?._id || hw.testId;
      return {
        ...hw,
        teacherName: hw.teacherId?.name,
        targetTo: tId ? `/student/tests?start=${tId}` : `/student/homeworks?submit=${hw._id}`,
      };
    }),
  ];
  const scheduledDaySet = new Set(schedule.map((slot) => slot.day));
  const calendarDays = WEEK_DAYS.map((d) => ({
    ...d,
    isToday: data?.todayDay === d.key,
    active: scheduledDaySet.size > 0 ? scheduledDaySet.has(d.key) : d.key !== 'Yakshanba',
  }));

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      {/* Mobile-first view matching phone layout */}
      <div className="md:hidden space-y-4">
        <MobileGreetingHero
          name={user?.name}
          subtitle="Bugungi darslar va vazifalarga tayyormisiz?"
          badgeText={user?.classId?.name || `${stats.completedTests ?? 0} test`}
        />

        <MobileKpiStrip
          items={[
            { value: stats.pendingHomeworks ?? 0, label: 'kutilmoqda', tone: 'default' },
            { value: `${stats.avgScore ?? 0}%`, label: "o'rtacha ball", tone: 'emerald' },
            { value: stats.pendingTests ?? 0, label: 'faol test', tone: 'amber' },
          ]}
        />

        <MobileWeeklyCalendar title="Dars jadvali taqvimi" days={calendarDays} to="/student/schedule" />

        {upcomingItems.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Topshiriladigan vazifalar</span>
              </h2>
              <Link to="/student/homeworks" className="text-xs font-bold text-amber-600 dark:text-amber-400">
                Barchasi
              </Link>
            </div>
            <div className="space-y-2.5">
              {upcomingItems.slice(0, 4).map((item) => {
                const rem = getDaysRemaining(item.deadline);
                return (
                  <MobileActionCard
                    key={item._id}
                    to={item.targetTo}
                    icon={item.testId ? ClipboardCheck : BookOpen}
                    iconTone={rem.overdue ? 'rose' : 'amber'}
                    title={item.title}
                    meta={`${item.subjectId?.name || 'Fan'} • ${rem.text} • ${formatDate(item.deadline)}`}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 px-0.5">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Bo‘limlar</span>
          </h2>
          <div className="space-y-2.5">
            <MobileActionCard
              to="/student/homeworks"
              icon={BookOpen}
              iconTone="amber"
              title="Uy vazifalarim"
              meta={`${stats.pendingHomeworks ?? 0} kutilmoqda • ${stats.gradedHomeworks ?? 0} baholangan`}
            />
            <MobileActionCard
              to="/student/tests"
              icon={ClipboardCheck}
              iconTone="indigo"
              title="Onlayn testlar"
              meta={`${stats.pendingTests ?? 0} faol test • ${stats.completedTests ?? 0} topshirilgan`}
            />
            <MobileActionCard
              to="/student/schedule"
              icon={CalendarDays}
              iconTone="orange"
              title="Bugungi darslar"
              meta={`${data?.todayDay || 'Bugun'} • ${data?.todayLessons?.length ?? 0} ta dars`}
            />
            <MobileActionCard
              to="/student/results"
              icon={Award}
              iconTone="emerald"
              title="Natijalarim"
              meta={`O‘rtacha ko‘rsatkich • ${stats.avgScore ?? 0}%`}
            />
            <MobileActionCard
              to="/student/notifications"
              icon={Bell}
              iconTone="rose"
              title="Bildirishnomalar"
              meta={unreadCount > 0 ? `${unreadCount} ta o‘qilmagan xabar` : 'Barcha xabarlar o‘qilgan'}
            />
          </div>
        </div>
      </div>

      {/* Tablet & Desktop view */}
      <div className="hidden md:block space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">O‘quvchi bosh sahifasi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Bugungi darslar, uy vazifalari va natijalaringiz jamlanmasi
          </p>
        </div>
        <Link
          to="/student/homeworks"
          className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition-all hover:-translate-y-0.5"
        >
          <span>Vazifalarni ko‘rish</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPIs */}
      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Kutilayotgan vazifalar"
          value={stats.pendingHomeworks ?? 0}
          subtitle={`Jami ${stats.totalHomeworks ?? 0} ta vazifadan`}
          icon={Clock}
          accent="crimson"
        />
        <StatCard
          title="Baholangan ishlar"
          value={stats.gradedHomeworks ?? 0}
          subtitle={`${stats.submittedHomeworks ?? 0} ta tekshiruvda`}
          icon={BookOpen}
          accent="gold"
        />
        <StatCard
          title="Faol testlar"
          value={stats.pendingTests ?? 0}
          subtitle={`${stats.completedTests ?? 0} ta test topshirilgan`}
          icon={ClipboardCheck}
          accent="navy"
        />
        <StatCard
          title="O‘rtacha ball"
          value={`${stats.avgScore ?? 0}%`}
          subtitle="Vazifalar va testlar bo‘yicha"
          icon={Award}
          accent="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Upcoming homeworks */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Topshirilishi kerak vazifalar</h2>
            <Link to="/student/homeworks" className="text-xs font-bold text-[#B91C1C] hover:underline">
              Barchasi
            </Link>
          </div>
          {upcomingItems.length ? (
            <div className="animate-stagger space-y-3">
              {upcomingItems.slice(0, 5).map((hw) => {
                const rem = getDaysRemaining(hw.deadline);
                return (
                  <div
                    key={hw._id}
                    className="card-lift p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: hw.subjectId?.color || '#D4AF37' }}
                        />
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {hw.subjectId?.name} • {hw.teacherName}
                        </span>
                      </div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white mt-1">{hw.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Muddat: {formatDate(hw.deadline)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={rem.overdue ? 'crimson' : rem.urgent ? 'gold' : 'blue'}>
                        {rem.text}
                      </Badge>
                      <Link
                        to={hw.targetTo}
                        className="px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold"
                      >
                        Topshirish
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              Ajoyib! Hozircha topshirilmagan vazifalar yo‘q.
            </p>
          )}
        </div>

        {/* Today's schedule */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Bugungi darslar ({data?.todayDay})
            </h2>
            <Link to="/student/schedule" className="text-xs font-bold text-[#B48A1E] hover:underline">
              Haftalik jadval
            </Link>
          </div>
          {data?.todayLessons?.length ? (
            <div className="animate-stagger space-y-2.5">
              {data.todayLessons.map((slot) => (
                <div
                  key={slot._id}
                  className="card-lift flex items-center justify-between p-3 rounded-xl bg-amber-50/50 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/25"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-slate-700 hover:bg-amber-100 dark:hover:bg-slate-700 text-xs font-extrabold flex items-center justify-center">
                      {slot.lessonNumber}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{slot.subjectId?.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {slot.teacherId?.name || 'O‘qituvchi'} • {slot.room}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {slot.startTime} - {slot.endTime}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              Bugun dars jadvalida darslar belgilanmagan.
            </p>
          )}
        </div>
      </div>

      {/* Announcements & Notifications */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-4 h-4 text-[#B91C1C]" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">So‘nggi e’lonlar</h2>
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
            <p className="text-sm text-slate-500 dark:text-slate-400">E’lonlar mavjud emas.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D4AF37]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">So‘nggi bildirishnomalar</h2>
            </div>
            <Link to="/student/notifications" className="text-xs font-bold text-[#B91C1C] hover:underline">
              Barchasi
            </Link>
          </div>
          {data?.notifications?.length ? (
            <div className="animate-stagger space-y-2.5">
              {data.notifications.map((n) => (
                <div
                  key={n._id}
                  className={`card-lift p-3 rounded-xl border ${
                    n.isRead ? 'bg-white dark:bg-slate-900 border-slate-200/70 dark:border-slate-700/70' : 'bg-amber-50/60 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Bildirishnomalar yo‘q.</p>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
