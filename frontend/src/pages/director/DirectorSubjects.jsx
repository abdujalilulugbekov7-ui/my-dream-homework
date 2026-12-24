import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit3, Trash2, BookOpen, Check, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const COLORS = ['#D4AF37', '#B91C1C', '#1E3A8A', '#0F766E', '#9333EA', '#B45309'];

export default function DirectorSubjects() {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', color: '#D4AF37', description: '' });
  const [saving, setSaving] = useState(false);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/director/subjects');
      setSubjects(data.data || []);
    } catch {
      showToast('Fanlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', code: '', color: '#D4AF37', description: '' });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({ name: s.name, code: s.code, color: s.color || '#D4AF37', description: s.description || '' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/director/subjects/${editing._id}`, form);
        showToast('Fan yangilandi');
      } else {
        await api.post('/director/subjects', form);
        showToast('Yangi fan qo‘shildi');
      }
      setModalOpen(false);
      await loadSubjects();
    } catch (err) {
      showToast(err.response?.data?.message || 'Saqlashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Fanni o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/director/subjects/${id}`);
      showToast('Fan o‘chirildi');
      setSubjects((prev) => prev.filter((s) => s._id !== id));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Fanlar katalogi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Maktabda o‘qitiladigan barcha fanlar</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-press btn-shine group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-md shadow-red-900/15 hover:shadow-lg hover:shadow-red-700/25 transition-all duration-200"
        >
          <Plus className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
          <span>Fan qo‘shish</span>
        </button>
      </div>

      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {subjects.map((s) => (
          <div key={s._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] flex flex-col justify-between gap-4 hover:border-amber-300 dark:hover:border-amber-500/40">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="px-3 py-1 rounded-lg text-xs font-extrabold text-white"
                  style={{ backgroundColor: s.color || '#D4AF37' }}
                >
                  {s.code}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="btn-press p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s._id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-3">{s.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.description || 'Tavsif kiritilmagan'}</p>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Fanni tahrirlash' : 'Yangi fan qo‘shish'}
        subtitle={
          editing
            ? 'Fan nomi, kodi, rangi va tavsifini yangilang'
            : 'Maktab fanlar katalogiga yangi fan qo‘shing'
        }
        icon={editing ? Edit3 : BookOpen}
      >
        <form onSubmit={handleSave} className="animate-modal-stagger space-y-4">
          {/* Live animated preview card */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="px-3 py-1 rounded-lg text-xs font-extrabold text-white shadow-sm transition-colors duration-300 shrink-0"
                style={{ backgroundColor: form.color || '#D4AF37' }}
              >
                {form.code || 'KOD'}
              </span>
              <span className="text-sm font-bold text-slate-800 dark:text-white truncate">
                {form.name || 'Yangi fan nomi'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 shrink-0">
              Ko‘rinishi
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Fan nomi</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Kimyo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Kod</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="KIM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm uppercase outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Rang</label>
            <div className="flex items-center gap-2.5">
              {COLORS.map((c) => {
                const active = form.color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setForm({ ...form, color: c })}
                    aria-label={`Rang ${c}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 ${
                      active
                        ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-110 shadow-md'
                        : 'hover:scale-110 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {active && <Check className="w-4 h-4 text-white drop-shadow animate-scale-in" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tavsif</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Fan haqida qisqacha ma'lumot..."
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
