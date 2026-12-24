import { useState } from 'react';
import { Save, Lock, User } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInitials, getRoleLabel } from '../../utils/formatters';

const AVATAR_COLORS = ['#D4AF37', '#B91C1C', '#1E3A8A', '#0F766E', '#9333EA', '#B45309'];

export default function StudentProfile() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || '#D4AF37');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name, phone, bio, avatarColor };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      updateLocalUser(data.user);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Profil muvaffaqiyatli yangilandi!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Profilni yangilashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-window-enter animate-section-stagger max-w-3xl space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Shaxsiy profil</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Ma’lumotlaringiz va parolingizni boshqaring</p>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 sm:p-8 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-extrabold text-white shadow-md shrink-0"
            style={{ backgroundColor: avatarColor }}
          >
            {getInitials(name || user?.name)}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{user?.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {getRoleLabel(user?.role)} {user?.classId?.name ? `• ${user.classId.name} sinfi` : ''} • Kirish kodi:{' '}
              <span className="font-mono font-bold text-slate-800 dark:text-amber-300">{user?.loginCode || '—'}</span>
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Avatar rangi:</span>
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    avatarColor === c ? 'border-slate-950 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> F.I.Sh
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Telefon raqam</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123 45 67"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">O‘zim haqimda (Bio)</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Qiziqishlaringiz va maqsadlaringiz..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
          />
        </div>

        {user?.role !== 'student' && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#B91C1C]" /> Parolni o‘zgartirish (ixtiyoriy)
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Joriy parol</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Yangi parol</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Kamida 6 ta belgi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-press inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] disabled:opacity-60 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
