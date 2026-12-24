import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Edit3, Trash2, UserPlus, Check, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DirectorTeachers() {
  const { showToast } = useToast();
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', subjects: [], phone: '', isActive: true });
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, sRes] = await Promise.all([api.get('/director/teachers'), api.get('/director/subjects')]);
      setTeachers(tRes.data.data || []);
      setSubjects(sRes.data.data || []);
    } catch {
      showToast('O‘qituvchilarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', email: '', password: '', subjects: [], phone: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name,
      email: t.email,
      password: '',
      subjects: (t.subjects || []).map((s) => s._id || s),
      phone: t.phone || '',
      isActive: t.isActive,
    });
    setModalOpen(true);
  };

  const toggleSubject = (subjId) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(subjId)
        ? prev.subjects.filter((id) => id !== subjId)
        : [...prev.subjects, subjId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/director/teachers/${editing._id}`, form);
        showToast('O‘qituvchi ma’lumotlari yangilandi');
      } else {
        await api.post('/director/teachers', form);
        showToast('Yangi o‘qituvchi qo‘shildi');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Saqlashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('O‘qituvchini o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/director/teachers/${id}`);
      showToast('O‘qituvchi o‘chirildi');
      setTeachers((prev) => prev.filter((t) => t._id !== id));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  const filtered = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">O‘qituvchilar boshqaruvi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Jami {teachers.length} nafar o‘qituvchi</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-press btn-shine group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-md shadow-red-900/15 hover:shadow-lg hover:shadow-red-700/25 transition-all duration-200"
        >
          <Plus className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
          <span>O‘qituvchi qo‘shish</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="O‘qituvchi ismi yoki email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none"
        />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">F.I.Sh</th>
                <th className="px-6 py-3 font-bold">Email</th>
                <th className="px-6 py-3 font-bold">Fanlari</th>
                <th className="px-6 py-3 font-bold">Telefon</th>
                <th className="px-6 py-3 font-bold">Holat</th>
                <th className="px-6 py-3 font-bold text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{t.name}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{t.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {(t.subjects || []).length ? (
                        t.subjects.map((s) => (
                          <Badge key={s._id} variant="gold">
                            {s.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{t.phone || '—'}</td>
                  <td className="px-6 py-4">
                    <Badge variant={t.isActive ? 'emerald' : 'crimson'}>
                      {t.isActive ? 'Faol' : 'Nofaol'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => openEdit(t)}
                      className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-slate-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t._id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'O‘qituvchini tahrirlash' : 'Yangi o‘qituvchi qo‘shish'}
        subtitle={
          editing
            ? 'O‘qituvchi ma’lumotlari va fanlarini yangilang'
            : 'Yangi o‘qituvchi uchun tizim hisobini yarating'
        }
        icon={editing ? Edit3 : UserPlus}
      >
        <form onSubmit={handleSubmit} className="animate-modal-stagger space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">F.I.Sh</label>
            <input
              type="text"
              required
              placeholder="Masalan: Dilshod Rahimov"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input
                type="email"
                required
                placeholder="teacher@school.uz"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Telefon</label>
              <input
                type="text"
                placeholder="+998 90 123 45 67"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Dars beradigan fanlari</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => {
                const selected = form.subjects.includes(s._id);
                return (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => toggleSubject(s._id)}
                    className={`btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all duration-200 ${
                      selected
                        ? 'bg-[#B91C1C] text-white border-[#B91C1C] dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500 shadow-sm shadow-red-900/20 -translate-y-0.5'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40 hover:-translate-y-0.5'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 animate-scale-in" />}
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {editing ? 'Yangi parol (ixtiyoriy)' : 'Parol (sukut bo‘yicha: password123)'}
            </label>
            <input
              type="password"
              placeholder="••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm outline-none transition-all duration-200 focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          {editing && (
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#B91C1C] rounded"
              />
              <span>Hisob faol</span>
            </label>
          )}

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
