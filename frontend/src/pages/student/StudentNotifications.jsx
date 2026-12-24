import { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck, Trash2, Megaphone } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export default function StudentNotifications() {
  const { setUnreadCount } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [nRes, aRes] = await Promise.all([api.get('/notifications'), api.get('/announcements')]);
      setNotifications(nRes.data.data || []);
      setUnreadCount(nRes.data.unreadCount || 0);
      setAnnouncements(aRes.data.data || []);
    } catch {
      showToast('Ma’lumotlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      showToast('Xatolik yuz berdi', 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      showToast('Barchasi o‘qilgan deb belgilandi');
    } catch {
      showToast('Xatolik yuz berdi', 'error');
    }
  };

  const deleteNotif = async (id, wasUnread) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Bildirishnomalar va e’lonlar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Yangi vazifalar, baholar va maktab yangiliklari
          </p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-slate-700 hover:bg-amber-100 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Barchasini o‘qilgan qilish</span>
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Notifications */}
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Shaxsiy bildirishnomalar
          </h2>
          {notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="Bildirishnomalar yo‘q"
              description="Hozircha yangi bildirishnomalar mavjud emas."
            />
          ) : (
            <div className="animate-stagger space-y-3">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className={`card-lift p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                    n.isRead ? 'bg-white dark:bg-slate-900 border-slate-200/70 dark:border-slate-800' : 'bg-amber-50/70 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]'
                  }`}
                >
                  <div className="space-y-1 flex-1 cursor-pointer" onClick={() => !n.isRead && markRead(n._id)}>
                    <div className="flex items-center gap-2">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />}
                      <p className="font-bold text-sm text-slate-900 dark:text-white">{n.title}</p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">{formatDateTime(n.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => markRead(n._id)}
                        className="btn-press px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        O‘qildi
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteNotif(n._id, !n.isRead)}
                      className="btn-press p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      title="O‘chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Announcements */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#B91C1C]" /> Maktab e’lonlari
          </h2>
          {announcements.length === 0 ? (
            <EmptyState icon={Megaphone} title="E’lonlar yo‘q" />
          ) : (
            <div className="animate-stagger space-y-3">
              {announcements.map((a) => (
                <div key={a._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{a.title}</h3>
                    {a.priority === 'muhim' && <Badge variant="crimson">Muhim</Badge>}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{a.content}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-1">
                    {a.authorId?.name} • {formatDateTime(a.createdAt)}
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
