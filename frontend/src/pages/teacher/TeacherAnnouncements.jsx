import { useEffect, useState, useCallback } from 'react';
import { Megaphone, Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export default function TeacherAnnouncements() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetClassId, setTargetClassId] = useState('');
  const [priority, setPriority] = useState('oddiy');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, csRes] = await Promise.all([
        api.get('/announcements'),
        api.get('/teacher/classes-subjects'),
      ]);
      setAnnouncements(aRes.data.data || []);
      setClasses(csRes.data.data?.classes || []);
    } catch {
      showToast('E’lonlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/announcements', {
        title,
        content,
        targetRole: 'student',
        targetClassId: targetClassId || null,
        priority,
      });
      showToast('E’lon joylandi va o‘quvchilarga bildirishnoma yuborildi!');
      setTitle('');
      setContent('');
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'E’lon yaratishda xatolik', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('E’lonni o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      showToast('E’lon o‘chirildi');
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || 'O‘chirishda xatolik', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">E’lonlar</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Sinflar yoki barcha o‘quvchilar uchun muhim xabarlarni joylang
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-4 h-fit"
        >
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#B91C1C]" /> Yangi e’lon joylash
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sarlavha</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masalan: Qo‘shimcha dars vaqti"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Qaysi sinfga</label>
              <select
                value={targetClassId}
                onChange={(e) => setTargetClassId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                <option value="">Barcha o‘quvchilarga</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Muhimlik</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                <option value="oddiy">Oddiy</option>
                <option value="muhim">Muhim</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Matn</label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="E’lon tafsilotlarini yozing..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold"
          >
            {submitting ? 'Yuborilmoqda...' : 'E’lon qilish'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {announcements.length === 0 ? (
            <EmptyState icon={Megaphone} title="E’lonlar mavjud emas" />
          ) : (
            <div className="animate-stagger space-y-4">
              {announcements.map((a) => (
                <div key={a._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{a.title}</h3>
                        {a.priority === 'muhim' && <Badge variant="crimson">Muhim</Badge>}
                        {a.targetClassId?.name && <Badge variant="gold">{a.targetClassId.name}</Badge>}
                      </div>
                    </div>
                    {String(a.authorId?._id) === String(user?._id) && (
                      <button
                        type="button"
                        onClick={() => handleDelete(a._id)}
                        className="btn-press p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{a.content}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 pt-1">
                    Muallif: {a.authorId?.name} • {formatDateTime(a.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
