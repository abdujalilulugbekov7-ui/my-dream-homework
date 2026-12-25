import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Trash2, School, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DirectorClasses() {
  const { showToast } = useToast();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', gradeLevel: 10, academicYear: '2026-2027', homeroomTeacher: '' });
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, tRes] = await Promise.all([
        api.get('/director/classes'),
        api.get('/director/teachers'),
      ]);
      setClasses(cRes.data.data || []);
      setTeachers(tRes.data.data || []);
    } catch {
      showToast('Sinflarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', gradeLevel: 10, academicYear: '2026-2027', homeroomTeacher: '' });
    setModalOpen(true);
  };

  const openEdit = (cls) => {
    setEditing(cls);
    setForm({
      name: cls.name,
      gradeLevel: cls.gradeLevel,
      academicYear: cls.academicYear || '2026-2027',
      homeroomTeacher: cls.homeroomTeacher?._id || '',
    });
    setModalOpen(true);
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/director/classes/${editing._id}`, form);
        showToast('Sinf yangilandi');
      } else {
        await api.post('/director/classes', form);
        showToast('Yangi sinf yaratildi');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Saqlashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm('Sinfni o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/director/classes/${id}`);
      showToast('Sinf o‘chirildi');
      setClasses((prev) => prev.filter((c) => c._id !== id));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sinflar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Sinflar va sinf rahbarlarini boshqarish</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-press btn-shine group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-md shadow-red-900/15 hover:shadow-lg hover:shadow-red-700/25 transition-all duration-200"
        >
          <Plus className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
          <span>Sinf qo‘shish</span>
        </button>
      </div>

      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map((cls) => (
          <div key={cls._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-4 hover:border-amber-300 dark:hover:border-amber-500/40">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{cls.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{cls.academicYear} o‘quv yili</p>
              </div>
              <Badge variant="gold">{cls.studentCount} o‘quvchi</Badge>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <p>
                <strong>Sinf rahbari:</strong> {cls.homeroomTeacher?.name || 'Tayinlanmagan'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => openEdit(cls)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Tahrirlash</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteClass(cls._id)}
                className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Class Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Sinfni tahrirlash' : 'Yangi sinf yaratish'}
        subtitle={
          editing
            ? 'Sinf nomi, rahbari va o‘quv yilini tahrirlang'
            : 'Maktabda yangi sinf oching va sinf rahbarini belgilang'
        }
        icon={editing ? Edit3 : School}
      >
        <form onSubmit={handleSaveClass} className="animate-modal-stagger space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sinf nomi</label>
              <input
                type="text"
                required
                placeholder="10-A"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sinf darajasi (1-11)</label>
              <input
                type="number"
                required
                min={1}
                max={11}
                value={form.gradeLevel}
                onChange={(e) => setForm({ ...form, gradeLevel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sinf rahbari</label>
            <select
              value={form.homeroomTeacher}
              onChange={(e) => setForm({ ...form, homeroomTeacher: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900 outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
            >
              <option value="">Tayinlanmagan</option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">O‘quv yili</label>
            <input
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-press px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-press btn-shine inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-red-900/20 transition-all duration-200"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
