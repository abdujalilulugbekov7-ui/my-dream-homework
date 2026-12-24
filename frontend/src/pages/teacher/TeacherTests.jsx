import { useEffect, useState, useCallback } from 'react';
import {
  FilePlus2,
  Plus,
  Trash2,
  Power,
  Users,
  Link2,
  Upload,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, toLocalDateTimeInput } from '../../utils/formatters';

const emptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  points: 25,
});

export default function TeacherTests() {
  const { showToast } = useToast();
  const [tests, setTests] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [attemptsModal, setAttemptsModal] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [deadline, setDeadline] = useState('');
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [saving, setSaving] = useState(false);

  const [sourceMode, setSourceMode] = useState('url');
  const [fileUrl, setFileUrl] = useState('');
  const [sourceFile, setSourceFile] = useState(null);
  const [parsingSource, setParsingSource] = useState(false);
  const [importWarnings, setImportWarnings] = useState([]);
  const [importSummary, setImportSummary] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, csRes] = await Promise.all([api.get('/teacher/tests'), api.get('/teacher/classes-subjects')]);
      setTests(tRes.data.data || []);
      const clsList = csRes.data.data?.classes || [];
      const subjList = csRes.data.data?.subjects || [];
      setClasses(clsList);
      setSubjects(subjList);
      if (clsList.length) setClassId(clsList[0]._id);
      if (subjList.length) setSubjectId(subjList[0]._id);
      setDeadline(toLocalDateTimeInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)));
    } catch {
      showToast('Testlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateQuestion = (idx, patch) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const updateOption = (qIdx, oIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const opts = [...q.options];
        opts[oIdx] = value;
        return { ...q, options: opts };
      })
    );
  };

  const buildSourceFormData = () => {
    const formData = new FormData();
    if (sourceMode === 'file') {
      if (!sourceFile) {
        showToast('Avval fayl tanlang (ZIP, PNG, PDF, DOCX, TXT, CSV yoki JSON)', 'error');
        return null;
      }
      formData.append('file', sourceFile);
    } else {
      if (!fileUrl.trim()) {
        showToast('Fayl linkini (URL) kiriting', 'error');
        return null;
      }
      formData.append('fileUrl', fileUrl.trim());
    }
    return formData;
  };

  const handleParseSource = async () => {
    const formData = buildSourceFormData();
    if (!formData) return;

    setParsingSource(true);
    setImportWarnings([]);
    setImportSummary('');
    try {
      const { data } = await api.post('/teacher/tests/parse-source', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      const parsed = data.data;
      if (parsed?.questions?.length) {
        setQuestions(parsed.questions);
        if (!title.trim() && parsed.titleSuggestion) {
          setTitle(parsed.titleSuggestion);
        }
        setImportWarnings(parsed.warnings || []);
        setImportSummary(
          `${parsed.questions.length} ta savol aniqlandi (${parsed.sourceInfo?.detectedAnswers || 0} tasida to‘g‘ri javob topildi).`
        );
        showToast(`${parsed.questions.length} ta savol avtomatik yuklandi!`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Faylni o‘qishda xatolik yuz berdi', 'error');
    } finally {
      setParsingSource(false);
    }
  };

  const handleDirectImport = async () => {
    if (!classId || !subjectId) {
      showToast('Sinf va fanni tanlang', 'error');
      return;
    }
    const formData = buildSourceFormData();
    if (!formData) return;

    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('classId', classId);
    formData.append('subjectId', subjectId);
    formData.append('durationMinutes', String(Number(durationMinutes) || 20));
    formData.append('deadline', deadline);

    setParsingSource(true);
    try {
      const { data } = await api.post('/teacher/tests/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      showToast(data.message || 'Onlayn test avtomatik yaratildi!');
      setModalOpen(false);
      setTitle('');
      setDescription('');
      setFileUrl('');
      setSourceFile(null);
      setImportWarnings([]);
      setImportSummary('');
      setQuestions([emptyQuestion()]);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Fayldan test yaratishda xatolik', 'error');
    } finally {
      setParsingSource(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!classId || !subjectId) {
      showToast('Sinf va fanni tanlang', 'error');
      return;
    }
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const isText = q.questionType === 'text' || !q.options?.length;
      if (!q.questionText.trim() || (!isText && q.options.some((o) => !o.trim()))) {
        showToast(`${i + 1}-savol va uning barcha variantlarini to‘ldiring`, 'error');
        return;
      }
    }

    setSaving(true);
    try {
      await api.post('/teacher/tests', {
        title,
        description,
        classId,
        subjectId,
        durationMinutes: Number(durationMinutes),
        deadline,
        questions,
      });
      showToast('Test yaratildi va o‘quvchilarga bildirishnoma yuborildi!');
      setModalOpen(false);
      setTitle('');
      setDescription('');
      setFileUrl('');
      setSourceFile(null);
      setImportWarnings([]);
      setImportSummary('');
      setQuestions([emptyQuestion()]);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Test yaratishda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.patch(`/teacher/tests/${id}/toggle`);
      showToast(data.message);
      await loadData();
    } catch {
      showToast('Holatni o‘zgartirishda xatolik', 'error');
    }
  };

  const deleteTest = async (id) => {
    if (!window.confirm('Ushbu testni o‘chirmoqchimisiz?')) return;
    try {
      await api.delete(`/teacher/tests/${id}`);
      showToast('Test o‘chirildi');
      setTests((prev) => prev.filter((t) => t._id !== id));
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Test yaratish va boshqarish</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Avtomatik tekshiriladigan testlar tuzing va o‘quvchi natijalarini kuzating
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold transition-colors"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Yangi test yaratish</span>
        </button>
      </div>

      {tests.length === 0 ? (
        <EmptyState
          icon={FilePlus2}
          title="Hozircha testlar yo‘q"
          description="Sinflaringiz uchun birinchi onlayn testni yarating."
        />
      ) : (
        <div className="animate-stagger grid md:grid-cols-2 gap-5">
          {tests.map((t) => (
            <div key={t._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: t.subjectId?.color || '#D4AF37' }}
                  >
                    {t.subjectId?.name}
                  </span>
                  <Badge variant="slate">{t.classId?.name}</Badge>
                  <Badge variant={t.isActive ? 'emerald' : 'crimson'}>
                    {t.isActive ? 'Faol' : 'To‘xtatilgan'}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleStatus(t._id)}
                    className="btn-press p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    title={t.isActive ? 'To‘xtatish' : 'Faollashtirish'}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTest(t._id)}
                    className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    title="O‘chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{t.title}</h3>
                {t.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.description}</p>}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Savollar</p>
                  <p className="font-extrabold text-slate-900 dark:text-white">{t.questions?.length || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Topshirdi</p>
                  <p className="font-extrabold text-slate-900 dark:text-white">{t.attemptsCount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">O‘rtacha</p>
                  <p className="font-extrabold text-emerald-700 dark:text-emerald-400">{t.avgPercentage}%</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Vaqt: {t.durationMinutes} daq • Muddat: {formatDate(t.deadline)}
                </span>
                <button
                  type="button"
                  onClick={() => setAttemptsModal(t)}
                  className="inline-flex items-center gap-1 font-bold text-[#B91C1C] hover:underline"
                >
                  <Users className="w-3.5 h-3.5" /> Natijalar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create test modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yangi test yaratish"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreate} className="space-y-5">
          {/* Auto-import from link or file */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 to-rose-50/70 dark:from-amber-500/10 dark:to-rose-500/10 border border-amber-200/80 dark:border-amber-500/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B91C1C] dark:text-amber-300 shrink-0" />
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Fayl yoki linkdan avtomatik onlayn testga aylantirish
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    ZIP, PNG/JPG (rasm), PDF, DOCX, TXT, CSV yoki JSON fayl/linkini yuboring
                  </p>
                </div>
              </div>
              <div className="inline-flex rounded-xl bg-white/80 dark:bg-slate-900/80 p-1 border border-slate-200 dark:border-slate-700 self-start">
                <button
                  type="button"
                  onClick={() => setSourceMode('url')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    sourceMode === 'url'
                      ? 'bg-[#B91C1C] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" /> Link
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode('file')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    sourceMode === 'file'
                      ? 'bg-[#B91C1C] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" /> Fayl
                </button>
              </div>
            </div>

            {sourceMode === 'url' ? (
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://example.com/test.zip yoki Google Drive / rasm (.png) linki..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:border-[#D4AF37]"
              />
            ) : (
              <input
                type="file"
                accept=".zip,.png,.jpg,.jpeg,.webp,.pdf,.docx,.txt,.md,.csv,.json"
                onChange={(e) => setSourceFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-700 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#B91C1C] file:text-white hover:file:bg-[#991B1B]"
              />
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleParseSource}
                disabled={parsingSource}
                className="btn-press px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
              >
                {parsingSource ? 'O‘qilmoqda...' : 'Savollarni chiqarish (ko‘rib chiqish)'}
              </button>
              <button
                type="button"
                onClick={handleDirectImport}
                disabled={parsingSource || classes.length === 0}
                className="btn-press px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-60"
              >
                {parsingSource ? 'Yaratilmoqda...' : 'Darhol onlayn test yaratish'}
              </button>
            </div>

            {importSummary && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{importSummary}</p>
            )}
            {importWarnings.map((w, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-500/15 px-3 py-2 rounded-xl"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>

          {classes.length === 0 && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
              Hozircha tizimda sinf mavjud emas. Test yaratishdan oldin Direktor panelidan kamida bitta sinf qo‘shing.
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Test nomi</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: 1-chorak yakuniy test"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Sinf</label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Fan</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
              >
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Davomiyligi (daqiqa)</label>
              <input
                type="number"
                min={1}
                max={180}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Topshirish muddati</label>
              <input
                type="datetime-local"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Izoh (ixtiyoriy)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Savollar ({questions.length})</h4>
              <button
                type="button"
                onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Savol qo‘shish
              </button>
            </div>

            {questions.map((q, qIdx) => (
              <div key={qIdx} className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">{qIdx + 1}-savol</span>
                  <div className="flex items-center gap-2">
                    {q.answerDetected === false && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                        Javobni tekshiring
                      </span>
                    )}
                    <input
                      type="number"
                      min={1}
                      value={q.points}
                      onChange={(e) => updateQuestion(qIdx, { points: Number(e.target.value) })}
                      className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                      title="Ball"
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400">ball</span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={q.questionText}
                  onChange={(e) => updateQuestion(qIdx, { questionText: e.target.value })}
                  placeholder="Savol matnini kiriting..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900"
                />
                {q.questionType === 'text' || !q.options?.length ? (
                  <input
                    type="text"
                    value={q.correctText || ''}
                    onChange={(e) => updateQuestion(qIdx, { correctText: e.target.value })}
                    placeholder="To‘g‘ri javob (ixtiyoriy, yozma savol)..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900"
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={q.correctOptionIndex === oIdx}
                          onChange={() => updateQuestion(qIdx, { correctOptionIndex: oIdx })}
                          title="To‘g‘ri javob"
                        />
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                          placeholder={`${String.fromCharCode(65 + oIdx)} variant`}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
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
              className="px-6 py-2.5 rounded-xl bg-[#B91C1C] text-white text-sm font-bold"
            >
              {saving ? 'Saqlanmoqda...' : 'Testni saqlash'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Attempts Modal */}
      <Modal
        isOpen={Boolean(attemptsModal)}
        onClose={() => setAttemptsModal(null)}
        title={attemptsModal ? `Natijalar: ${attemptsModal.title}` : ''}
      >
        {attemptsModal?.attempts?.length ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {attemptsModal.attempts.map((a) => (
              <div key={a._id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{a.studentId?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {a.studentId?.loginCode ? `Kod: ${a.studentId.loginCode}` : a.studentId?.email || '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {a.score} / {a.maxScore}
                  </p>
                  <Badge variant={a.percentage >= 86 ? 'emerald' : a.percentage >= 60 ? 'gold' : 'crimson'}>
                    {a.percentage}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">Hali hech kim testni topshirmagan.</p>
        )}
      </Modal>
    </div>
  );
}
