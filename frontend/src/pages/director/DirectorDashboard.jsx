import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  UserCheck,
  School,
  Library,
  ShieldCheck,
  Megaphone,
  Plus,
  TrendingUp,
  FileBarChart2,
  BarChart3,
  Zap,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  MobileGreetingHero,
  MobileKpiStrip,
  MobileActionCard,
} from '../../components/common/MobileDashboardWidgets';
import { formatDate } from '../../utils/formatters';

export default function DirectorDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [annModal, setAnnModal] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annRole, setAnnRole] = useState('all');
  const [annPriority, setAnnPriority] = useState('muhim');
  const [saving, setSaving] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/director/dashboard');
      setData(res.data.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/announcements', {
        title: annTitle,
        content: annContent,
        targetRole: annRole,
        priority: annPriority,
      });
      showToast('Maktab e’loni yuborildi!');
      setAnnModal(false);
      setAnnTitle('');
      setAnnContent('');
      await loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Xatolik yuz berdi', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const stats = data?.stats || {};

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      {/* Mobile-first view */}
      <div className="md:hidden space-y-4">
        <MobileGreetingHero
          name={user?.name}
          subtitle="Maktab jarayonlari ustidan nazorat"
          badgeText={`${stats.classCount ?? 0} sinf`}
          badgeIcon={School}
        />

        <MobileKpiStrip
          items={[
            { value: stats.studentCount ?? 0, label: "o'quvchi", tone: 'default' },
            { value: `${stats.avgHomeworkScore ?? 0}%`, label: "o'zlashtirish", tone: 'emerald' },
            { value: stats.teacherCount ?? 0, label: "o'qituvchi", tone: 'amber' },
          ]}
        />

        <div className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 px-0.5">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Boshqaruv bo‘limlari</span>
          </h2>
          <div className="space-y-2.5">
            <MobileActionCard
              onClick={() => setAnnModal(true)}
              icon={Megaphone}
              iconTone="rose"
              title="Maktab e’loni berish"
              meta="O‘quvchi va o‘qituvchilarga tezkor xabar"
            />
            <MobileActionCard
              to="/director/students"
              icon={GraduationCap}
              iconTone="amber"
              title="O‘quvchilar"
              meta={`${stats.studentCount ?? 0} ta faol o‘quvchi`}
            />
            <MobileActionCard
              to="/director/teachers"
              icon={UserCheck}
              iconTone="indigo"
              title="O‘qituvchilar"
              meta={`${stats.teacherCount ?? 0} ta pedagog`}
            />
            <MobileActionCard
              to="/director/classes"
              icon={School}
              iconTone="orange"
              title="Sinflar va jadval"
              meta={`${stats.classCount ?? 0} ta sinf • ${stats.subjectCount ?? 0} ta fan`}
            />
            <MobileActionCard
              to="/director/homeworks"
              icon={ShieldCheck}
              iconTone="emerald"
              title="Vazifalar nazorati"
              meta={`${stats.homeworkCount ?? 0} ta vazifa • ${stats.gradingRate ?? 0}% tekshirilgan`}
            />
            <MobileActionCard
              to="/director/reports"
              icon={FileBarChart2}
              iconTone="amber"
              title="Hisobotlar"
              meta="Sinf va fan kesimidagi yakuniy natijalar"
            />
            <MobileActionCard
              to="/director/statistics"
              icon={BarChart3}
              iconTone="indigo"
              title="Statistikalar"
              meta={`Test o‘rtachasi: ${stats.avgTestScore ?? 0}%`}
            />
          </div>
        </div>
      </div>

      {/* Tablet & Desktop view */}
      <div className="hidden md:block space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Boshqaruv markazi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Maktabning barcha ko‘rsatkichlari va jarayonlari ustidan markazlashgan nazorat
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAnnModal(true)}
          className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>Maktab e’loni berish</span>
        </button>
      </div>

      {/* Primary KPIs */}
      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="O‘quvchilar" value={stats.studentCount ?? 0} subtitle="Faol o‘quvchilar" icon={GraduationCap} accent="gold" />
        <StatCard title="O‘qituvchilar" value={stats.teacherCount ?? 0} subtitle="Pedagoglar jamoasi" icon={UserCheck} accent="crimson" />
        <StatCard title="Sinflar" value={stats.classCount ?? 0} subtitle={`${stats.subjectCount ?? 0} ta fan`} icon={School} accent="navy" />
        <StatCard
          title="O‘rtacha o‘zlashtirish"
          value={`${stats.avgHomeworkScore ?? 0}%`}
          subtitle={`Testlar: ${stats.avgTestScore ?? 0}%`}
          icon={TrendingUp}
          accent="emerald"
        />
      </div>

      {/* Secondary KPIs */}
      <div className="animate-stagger grid sm:grid-cols-3 gap-4">
        <div className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Jami uy vazifalari</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.homeworkCount ?? 0}</p>
          </div>
          <Library className="w-8 h-8 text-amber-500" />
        </div>
        <div className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Topshirilgan ishlar</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.submissionCount ?? 0}</p>
          </div>
          <ShieldCheck className="w-8 h-8 text-blue-600" />
        </div>
        <div className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Tekshirilish darajasi</p>
            <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{stats.gradingRate ?? 0}%</p>
          </div>
          <Badge variant="emerald">{stats.gradedCount ?? 0} baholangan</Badge>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Recent homeworks */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">So‘nggi berilgan vazifalar</h2>
            <Link to="/director/homeworks" className="text-xs font-bold text-[#B91C1C] hover:underline">
              Nazorat paneli
            </Link>
          </div>
          {data?.recentHomeworks?.length ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.recentHomeworks.map((hw) => (
                <div key={hw._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{hw.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {hw.classId?.name} • {hw.subjectId?.name} • Ustoz: {hw.teacherId?.name}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                    Muddat: {formatDate(hw.deadline)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">Vazifalar mavjud emas.</p>
          )}
        </div>

        {/* Announcements */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-4 h-4 text-[#B91C1C]" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Maktab e’lonlari</h2>
          </div>
          {data?.recentAnnouncements?.length ? (
            <div className="animate-stagger space-y-3">
              {data.recentAnnouncements.map((a) => (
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

      <Modal isOpen={annModal} onClose={() => setAnnModal(false)} title="Yangi maktab e’loni">
        <form onSubmit={handleCreateAnnouncement} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sarlavha</label>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Kimga</label>
              <select
                value={annRole}
                onChange={(e) => setAnnRole(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                <option value="all">Barchaga</option>
                <option value="student">O‘quvchilarga</option>
                <option value="teacher">O‘qituvchilarga</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Muhimlik</label>
              <select
                value={annPriority}
                onChange={(e) => setAnnPriority(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                <option value="muhim">Muhim</option>
                <option value="oddiy">Oddiy</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Matn</label>
            <textarea
              rows={4}
              required
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAnnModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#B91C1C] text-white text-sm font-bold"
            >
              {saving ? 'Yuborilmoqda...' : 'E’lon berish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
