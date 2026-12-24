import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, UploadCloud, Link2, Sparkles } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { toLocalDateTimeInput } from '../../utils/formatters';

export default function TeacherCreateHomework() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [maxScore, setMaxScore] = useState(100);
  const [file, setFile] = useState(null);
  const [fileUrl, setFileUrl] = useState('');
  const [convertToTest, setConvertToTest] = useState(true);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/teacher/classes-subjects')
      .then((res) => {
        const clsList = res.data.data?.classes || [];
        const subjList = res.data.data?.subjects || [];
        const mySubjs = res.data.data?.mySubjects || [];
        setClasses(clsList);
        setSubjects(subjList);
        if (clsList.length) setClassId(clsList[0]._id);
        if (mySubjs.length) setSubjectId(mySubjs[0]._id);
        else if (subjList.length) setSubjectId(subjList[0]._id);

        const defaultDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
        setDeadline(toLocalDateTimeInput(defaultDate));
      })
      .catch(() => showToast('Ma’lumotlarni yuklashda xatolik', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('classId', classId);
      formData.append('subjectId', subjectId);
      formData.append('deadline', deadline);
      formData.append('maxScore', maxScore);
      if (file) formData.append('file', file);
      if (fileUrl.trim()) formData.append('fileUrl', fileUrl.trim());
      formData.append('convertToTest', String(convertToTest && Boolean(file || fileUrl.trim())));
      formData.append('durationMinutes', String(Number(durationMinutes) || 20));

      const { data } = await api.post('/teacher/homeworks', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      showToast(data.message || 'Uy vazifasi yaratildi va o‘quvchilarga bildirishnoma yuborildi!');
      navigate('/teacher/homeworks');
    } catch (err) {
      showToast(err.response?.data?.message || 'Vazifa yaratishda xatolik', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger max-w-3xl space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Yangi vazifa yaratish</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Sinf, fan, muddatni belgilang va kerakli topshiriq faylini biriktiring
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 sm:p-8 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Vazifa sarlavhasi</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masalan: 15-mavzu bo‘yicha misollar yechish"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Sinf</label>
            <select
              required
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm bg-white dark:bg-slate-900"
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.studentCount} o‘quvchi)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Fan</label>
            <select
              required
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm bg-white dark:bg-slate-900"
            >
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Topshirish muddati</label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Maksimal ball</label>
            <input
              type="number"
              min={1}
              max={100}
              required
              value={maxScore}
              onChange={(e) => setMaxScore(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Vazifa tavsifi va ko‘rsatmalar</label>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="O‘quvchilar nima qilishi kerakligini batafsil yozing..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
          />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Fayl biriktirish (ixtiyoriy — ZIP, PNG/JPG, PDF, Word, TXT, CSV, JSON, maks. 10MB)
            </label>
            <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#D4AF37] cursor-pointer bg-slate-50/80 dark:bg-slate-800/50 transition-colors">
              <UploadCloud className="w-6 h-6 text-[#D4AF37] shrink-0" />
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {file ? (
                  <span className="font-bold text-slate-900 dark:text-white">{file.name}</span>
                ) : (
                  <span>ZIP, PNG/rasm, PDF, Word yoki TXT faylni tanlash uchun bosing</span>
                )}
              </div>
              <input
                type="file"
                accept=".zip,.png,.jpg,.jpeg,.webp,.pdf,.doc,.docx,.txt,.md,.csv,.json"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Yoki test fayl linki (URL — Google Drive, Dropbox, GitHub, to‘g‘ridan-to‘g‘ri link)
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://example.com/test.zip yoki .png linki..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          {(file || fileUrl.trim()) && (
            <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={convertToTest}
                  onChange={(e) => setConvertToTest(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-[#B91C1C] focus:ring-[#D4AF37]"
                />
                <div>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#B91C1C] dark:text-amber-300" />
                    Fayl/linkni avtomatik onlayn testga aylantirish
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    O‘quvchi “Vazifani topshirish”ni bosganda avtomatik test ochiladi va 1 marta bajargach tizim baholaydi.
                  </p>
                </div>
              </label>

              {convertToTest && (
                <div className="sm:w-48">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Test davomiyligi (daqiqa)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/teacher/homeworks')}
            className="btn-press px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] disabled:opacity-60"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{submitting ? 'Saqlanmoqda...' : 'Vazifani yaratish'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
