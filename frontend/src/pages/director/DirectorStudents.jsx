import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Edit3, Trash2, Copy, RefreshCw, KeyRound } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DirectorStudents() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', classId: '', phone: '', isActive: true, regenerateCode: false });
  const [saving, setSaving] = useState(false);
  const [latestCreated, setLatestCreated] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([api.get('/director/students'), api.get('/director/classes')]);
      setStudents(sRes.data.data || []);
      setClasses(cRes.data.data || []);
    } catch {
      showToast('O‘quvchilarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      classId: classes[0]?._id || '',
      phone: '',
      isActive: true,
      regenerateCode: false,
    });
    setModalOpen(true);
  };

  const openEdit = (st) => {
    setEditing(st);
    setForm({
      name: st.name,
      classId: st.classId?._id || '',
      phone: st.phone || '',
      isActive: st.isActive,
      regenerateCode: false,
    });
    setModalOpen(true);
  };

  const copyCode = async (code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Kod nusxalandi: ${code}`);
    } catch {
      showToast(`O‘quvchi kodi: ${code}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/director/students/${editing._id}`, form);
        showToast(data.message || 'O‘quvchi ma’lumotlari yangilandi');
      } else {
        const { data } = await api.post('/director/students', form);
        const created = data.data;
        setLatestCreated(created);
        showToast(`O‘quvchi qo‘shildi! Kirish kodi: ${created?.loginCode}`);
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
    if (!window.confirm('O‘quvchini tizimdan o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/director/students/${id}`);
      showToast('O‘quvchi o‘chirildi');
      setStudents((prev) => prev.filter((s) => s._id !== id));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      s.name.toLowerCase().includes(q) ||
      (s.loginCode || '').toLowerCase().includes(q);
    const matchClass = filterClass ? String(s.classId?._id) === filterClass : true;
    return matchSearch && matchClass;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">O‘quvchilar boshqaruvi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Jami {students.length} nafar o‘quvchi</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>O‘quvchi qo‘shish</span>
        </button>
      </div>

      {latestCreated?.loginCode && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {latestCreated.name} uchun 4 xonali kirish kodi yaratildi
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                O‘quvchi ushbu kod bilan tizimga kiradi:{' '}
                <span className="font-mono text-sm font-extrabold text-[#B91C1C] dark:text-amber-300">
                  {latestCreated.loginCode}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copyCode(latestCreated.loginCode)}
              className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 text-xs font-bold text-slate-800 dark:text-amber-200"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Kodni nusxalash</span>
            </button>
            <button
              type="button"
              onClick={() => setLatestCreated(null)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
            >
              Yopish
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ism yoki 4 xonali kod bo‘yicha qidirish..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:border-[#D4AF37]"
          />
        </div>
        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none"
        >
          <option value="">Barcha sinflar</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="animate-row-stagger w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 font-bold">F.I.Sh</th>
                <th className="px-6 py-3 font-bold">Kirish kodi</th>
                <th className="px-6 py-3 font-bold">Sinf</th>
                <th className="px-6 py-3 font-bold">Telefon</th>
                <th className="px-6 py-3 font-bold">Holat</th>
                <th className="px-6 py-3 font-bold text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    O‘quvchilar topilmadi.
                  </td>
                </tr>
              ) : (
                filtered.map((st) => (
                  <tr key={st._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{st.name}</td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs font-extrabold tracking-wider text-slate-900 dark:text-amber-300">
                        <span>{st.loginCode || '—'}</span>
                        {st.loginCode && (
                          <button
                            type="button"
                            onClick={() => copyCode(st.loginCode)}
                            className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                            title="Kodni nusxalash"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="gold">{st.classId?.name || 'Tayinlanmagan'}</Badge>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{st.phone || '—'}</td>
                    <td className="px-6 py-4">
                      <Badge variant={st.isActive ? 'emerald' : 'crimson'}>
                        {st.isActive ? 'Faol' : 'Nofaol'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => openEdit(st)}
                        className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-slate-800"
                        title="Tahrirlash"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(st._id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="O‘chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'O‘quvchini tahrirlash' : 'Yangi o‘quvchi qo‘shish'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">F.I.Sh</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Masalan: Alisher Valiyev"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sinf</label>
              <select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                <option value="">Tanlanmagan</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Telefon</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+998 90 ..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
          </div>

          {!editing ? (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>Saqlanganda o‘quvchiga avtomatik 4 xonali kirish kodi (masalan: p2u5) beriladi.</span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Joriy kirish kodi</p>
                  <p className="font-mono text-base font-extrabold text-slate-900 dark:text-amber-300">
                    {editing.loginCode || '—'}
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.regenerateCode}
                    onChange={(e) => setForm({ ...form, regenerateCode: e.target.checked })}
                  />
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Yangi kod berish</span>
                </label>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Hisob faol</span>
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
      </Modal>
    </div>
  );
}
