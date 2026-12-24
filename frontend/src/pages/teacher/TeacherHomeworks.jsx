import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Download, Trash2, Edit3, PlusCircle, ClipboardCheck } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime, toLocalDateTimeInput } from '../../utils/formatters';

export default function TeacherHomeworks() {
  const { showToast } = useToast();
  const [homeworks, setHomeworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadHomeworks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teacher/homeworks');
      setHomeworks(data.data || []);
    } catch {
      showToast('Vazifalarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHomeworks();
  }, [loadHomeworks]);

  const handleDelete = async (id) => {
    if (!window.confirm('Ushbu vazifani va unga topshirilgan ishlarni o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/teacher/homeworks/${id}`);
      showToast('Vazifa o‘chirildi');
      setHomeworks((prev) => prev.filter((h) => h._id !== id));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/teacher/homeworks/${editItem._id}`, {
        title: editItem.title,
        description: editItem.description,
        deadline: editItem.deadline,
        maxScore: editItem.maxScore,
      });
      showToast('Vazifa yangilandi');
      setEditItem(null);
      await loadHomeworks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Yangilashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Mening vazifalarim</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Yaratilgan uy vazifalari va topshirish statistikasi</p>
        </div>
        <Link
          to="/teacher/create-homework"
          className="btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Vazifa yaratish</span>
        </Link>
      </div>

      {homeworks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Hozircha vazifalar yaratilmagan"
          description="Birinchi uy vazifasini yaratib o‘quvchilarga yuboring."
          action={
            <Link
              to="/teacher/create-homework"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] text-white text-sm font-bold"
            >
              Vazifa yaratish
            </Link>
          }
        />
      ) : (
        <div className="animate-stagger grid gap-4">
          {homeworks.map((hw) => (
            <div key={hw._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:border-amber-300 dark:hover:border-amber-500/40">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: hw.subjectId?.color || '#D4AF37' }}
                    >
                      {hw.subjectId?.name}
                    </span>
                    <Badge variant="slate">{hw.classId?.name} sinfi</Badge>
                    <Badge variant="gold">Maks: {hw.maxScore} ball</Badge>
                    {hw.testId && (
                      <Badge variant="blue">
                        <span className="inline-flex items-center gap-1">
                          <ClipboardCheck className="w-3 h-3" />
                          Onlayn test ({hw.testId.questionCount || 0} savol)
                        </span>
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{hw.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{hw.description}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span>Muddat: {formatDateTime(hw.deadline)}</span>
                    <span>
                      Topshirildi: <strong className="text-slate-900 dark:text-white">{hw.submissionCount} / {hw.totalStudents}</strong>
                    </span>
                    <span>
                      Baholandi: <strong className="text-emerald-700 dark:text-emerald-400">{hw.gradedCount}</strong>
                    </span>
                  </div>
                  {hw.attachment?.url && (
                    <a
                      href={hw.attachment.url}
                      download={hw.attachment.originalName}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] hover:underline pt-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {hw.attachment.originalName}
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={hw.testId ? '/teacher/results' : '/teacher/submissions'}
                    className="btn-press px-4 py-2 rounded-xl bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-slate-700 hover:bg-amber-100 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
                  >
                    {hw.testId ? 'Test natijalari' : 'Ishlarni ko‘rish'}
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setEditItem({
                        ...hw,
                        deadline: toLocalDateTimeInput(hw.deadline),
                      })
                    }
                    className="btn-press p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    title="Tahrirlash"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(hw._id)}
                    className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                    title="O‘chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={Boolean(editItem)} onClose={() => setEditItem(null)} title="Vazifani tahrirlash">
        {editItem && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sarlavha</label>
              <input
                type="text"
                required
                value={editItem.title}
                onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tavsif</label>
              <textarea
                rows={4}
                required
                value={editItem.description}
                onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Muddat</label>
                <input
                  type="datetime-local"
                  required
                  value={editItem.deadline}
                  onChange={(e) => setEditItem({ ...editItem, deadline: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Maks. ball</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={editItem.maxScore}
                  onChange={(e) => setEditItem({ ...editItem, maxScore: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#B91C1C] text-white text-sm font-bold"
              >
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
