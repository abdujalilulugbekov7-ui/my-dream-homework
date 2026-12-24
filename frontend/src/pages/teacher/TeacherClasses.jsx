import { useEffect, useState, useCallback } from 'react';
import { Users, Phone, Plus, KeyRound, Copy } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getInitials } from '../../utils/formatters';

export default function TeacherClasses() {
  const { showToast } = useToast();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', classId: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [latestCreated, setLatestCreated] = useState(null);

  const loadClasses = useCallback(async (preferredClassId = null) => {
    try {
      const res = await api.get('/teacher/classes-subjects');
      const list = res.data.data?.classes || [];
      setClasses(list);
      if (list.length) {
        setSelectedClass((prev) => {
          const targetId = preferredClassId || prev?._id;
          return list.find((c) => c._id === targetId) || list[0];
        });
      }
    } catch {
      setClasses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const openAddModal = (clsId = '') => {
    setForm({
      name: '',
      classId: clsId || selectedClass?._id || classes[0]?._id || '',
      phone: '',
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

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/teacher/students', form);
      const created = data.data;
      setLatestCreated(created);
      showToast(`O‘quvchi qo‘shildi! Kirish kodi: ${created?.loginCode}`);
      setModalOpen(false);
      await loadClasses(form.classId || selectedClass?._id);
    } catch (err) {
      showToast(err.response?.data?.message || 'O‘quvchi qo‘shishda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sinflarim</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Maktab sinflari, o‘quvchilar ro‘yxati va kirish kodlari
          </p>
        </div>
        <button
          type="button"
          onClick={() => openAddModal()}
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

      <div className="animate-stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => {
          const active = selectedClass?._id === cls._id;
          return (
            <button
              key={cls._id}
              type="button"
              onClick={() => setSelectedClass(cls)}
              className={`card-lift btn-press text-left p-5 rounded-2xl border transition-all ${
                active
                  ? 'bg-gradient-to-br from-amber-50 to-rose-50 dark:from-slate-900 dark:to-slate-950 text-slate-900 dark:text-white border-[#D4AF37] dark:border-amber-500/50 ring-2 ring-amber-200/70 dark:ring-amber-500/20 shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-200/70 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl font-extrabold">{cls.name}</span>
                <Badge variant={active ? 'gold' : 'slate'}>{cls.studentCount} o‘quvchi</Badge>
              </div>
              <p className={`text-xs mt-2 ${active ? 'text-slate-600 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                Sinf rahbari: {cls.homeroomTeacher?.name || 'Tayinlanmagan'}
              </p>
              <p className={`text-[11px] mt-1 ${active ? 'text-[#B45309] dark:text-amber-300 font-semibold' : 'text-slate-400 dark:text-slate-500'}`}>
                O‘quv yili: {cls.academicYear}
              </p>
            </button>
          );
        })}
      </div>

      {selectedClass && (
        <div key={selectedClass._id} className="animate-tab-panel bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#B91C1C]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {selectedClass.name} sinfi o‘quvchilari ({selectedClass.students?.length || 0})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAddModal(selectedClass._id)}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs font-bold text-amber-900 dark:text-amber-300"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Sinfga qo‘shish</span>
            </button>
          </div>

          {selectedClass.students?.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">Bu sinfda hozircha o‘quvchilar yo‘q.</p>
          ) : (
            <div className="animate-stagger-fast divide-y divide-slate-100 dark:divide-slate-800">
              {selectedClass.students.map((st) => (
                <div key={st._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs text-white"
                      style={{ backgroundColor: st.avatarColor || '#D4AF37' }}
                    >
                      {getInitials(st.name)}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">{st.name}</p>
                      <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px] font-extrabold text-slate-800 dark:text-amber-300">
                        <KeyRound className="w-3 h-3 text-[#D4AF37]" />
                        <span>Kod: {st.loginCode || '—'}</span>
                        {st.loginCode && (
                          <button
                            type="button"
                            onClick={() => copyCode(st.loginCode)}
                            className="text-slate-400 hover:text-slate-700 dark:hover:text-white ml-0.5"
                            title="Kodni nusxalash"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {st.phone && (
                    <span className="text-xs text-slate-600 dark:text-slate-400 inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" /> {st.phone}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yangi o‘quvchi qo‘shish"
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">F.I.Sh</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Masalan: Jasmina Karimova"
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

          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>Saqlanganda o‘quvchiga avtomatik 4 xonali kirish kodi (masalan: p2u5) beriladi.</span>
          </div>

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
              {saving ? 'Saqlanmoqda...' : 'Qo‘shish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
