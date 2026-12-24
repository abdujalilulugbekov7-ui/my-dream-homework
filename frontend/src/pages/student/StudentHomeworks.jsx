import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  Play,
  ClipboardCheck,
} from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, formatFileSize } from '../../utils/formatters';

const STATUS_TABS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'pending', label: 'Topshirilmagan' },
  { key: 'submitted', label: 'Tekshiruvda' },
  { key: 'graded', label: 'Baholangan' },
  { key: 'overdue', label: 'Muddati o‘tgan' },
];

export default function StudentHomeworks() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [homeworks, setHomeworks] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedHw, setSelectedHw] = useState(null);
  const [comment, setComment] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [openingTestId, setOpeningTestId] = useState('');

  const fetchHomeworks = useCallback(async () => {
    setLoading(true);
    try {
      const [hwRes, testRes] = await Promise.all([
        api.get('/student/homeworks'),
        api.get('/student/tests'),
      ]);
      setHomeworks(hwRes.data.data || []);
      setTests(testRes.data.data || []);
    } catch {
      showToast('Vazifalarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchHomeworks();
  }, [fetchHomeworks]);

  const combinedItems = useMemo(() => {
    const linkedIds = new Set();
    const hwItems = homeworks.map((hw) => {
      const tId = hw.testId?._id || hw.testId;
      if (tId) linkedIds.add(String(tId));
      return { ...hw, itemType: 'homework' };
    });

    const now = new Date();
    const extraTestItems = tests
      .filter((t) => !linkedIds.has(String(t._id)))
      .map((t) => ({
        _id: `test-${t._id}`,
        itemType: 'test',
        title: t.title,
        description:
          t.description ||
          `Onlayn test • ${t.questionCount} ta savol • ${t.durationMinutes} daqiqa • Faqat 1 marta topshiriladi`,
        subjectId: t.subjectId,
        teacherId: t.teacherId,
        deadline: t.deadline,
        maxScore: t.totalPoints,
        testId: t,
        testAttempt: t.attempt || null,
        submission: null,
        computedStatus: t.attempt
          ? 'graded'
          : new Date(t.deadline) < now
          ? 'overdue'
          : 'pending',
      }));

    return [...extraTestItems, ...hwItems];
  }, [homeworks, tests]);

  useEffect(() => {
    if (loading || !combinedItems.length) return;
    const submitId = searchParams.get('submit');
    if (!submitId) return;
    const found = combinedItems.find((item) => String(item._id) === submitId);
    if (found) {
      const tId = found.testId?._id || found.testId;
      if (tId) {
        navigate(`/student/tests?start=${tId}`, { replace: true });
      } else if (found.submission?.status !== 'graded') {
        setSelectedHw(found);
        setComment(found.submission?.comment || '');
        setFile(null);
        setSearchParams({}, { replace: true });
      }
    }
  }, [loading, combinedItems, searchParams, setSearchParams, navigate]);

  const openSubmitModal = async (hw) => {
    const directTestId = hw.testId?._id || hw.testId;
    if (directTestId) {
      navigate(`/student/tests?start=${directTestId}`);
      return;
    }

    if (hw.attachment?.url || hw.sourceUrl) {
      setOpeningTestId(hw._id);
      try {
        const { data } = await api.post(`/student/homeworks/${hw._id}/open-test`, {}, { timeout: 60000 });
        if (data?.isTest && data?.testId) {
          navigate(`/student/tests?start=${data.testId}`);
          return;
        }
      } catch {
        // Fallback to manual submission modal if conversion fails
      } finally {
        setOpeningTestId('');
      }
    }

    setSelectedHw(hw);
    setComment(hw.submission?.comment || '');
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !comment.trim()) {
      showToast('Fayl biriktiring yoki javob matnini yozing', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('comment', comment);
      if (file) formData.append('file', file);

      await api.post(`/student/homeworks/${selectedHw._id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Vazifa muvaffaqiyatli topshirildi!');
      setSelectedHw(null);
      await fetchHomeworks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Topshirishda xatolik yuz berdi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = combinedItems.filter((hw) =>
    statusFilter === 'all' ? true : hw.computedStatus === statusFilter
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Uy vazifalarim</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          O‘qituvchilar tomonidan berilgan barcha topshiriqlar va baholar
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`btn-press shrink-0 px-4 py-2 rounded-full sm:rounded-xl text-xs font-bold transition-all border ${
              statusFilter === tab.key
                ? 'bg-[#B91C1C] text-white border-[#B91C1C] dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Vazifalar topilmadi"
          description="Tanlangan holat bo‘yicha hozircha uy vazifalari mavjud emas."
        />
      ) : (
        <div key={statusFilter} className="animate-tab-panel animate-stagger grid gap-4">
          {filtered.map((hw) => {
            const sub = hw.submission;
            const statusMap = {
              pending: { label: 'Topshirilmagan', variant: 'gold', icon: Clock },
              submitted: { label: 'Tekshiruvda', variant: 'blue', icon: Upload },
              graded: { label: 'Baholangan', variant: 'emerald', icon: CheckCircle2 },
              overdue: { label: 'Muddati o‘tgan', variant: 'crimson', icon: AlertTriangle },
            };
            const st = statusMap[hw.computedStatus] || statusMap.pending;

            return (
              <div
                key={hw._id}
                className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:shadow-md transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
                        style={{ backgroundColor: hw.subjectId?.color || '#D4AF37' }}
                      >
                        {hw.subjectId?.name}
                      </span>
                      <Badge variant={st.variant}>{st.label}</Badge>
                      {hw.testId && (
                        <Badge variant="blue">
                          <span className="inline-flex items-center gap-1">
                            <ClipboardCheck className="w-3 h-3" /> Onlayn test
                          </span>
                        </Badge>
                      )}
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        Ustoz: {hw.teacherId?.name}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{hw.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{hw.description}</p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Topshirish muddati: <strong className="text-slate-800 dark:text-slate-200">{formatDateTime(hw.deadline)}</strong>
                      </span>
                      <span>
                        Maksimal ball: <strong className="text-slate-800 dark:text-slate-200">{hw.maxScore}</strong>
                      </span>
                    </div>

                    {hw.attachment?.url && (
                      <div className="pt-2">
                        <a
                          href={hw.attachment.url}
                          download={hw.attachment.originalName}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-bold transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          <span>
                            Topshiriq fayli: {hw.attachment.originalName}{' '}
                            {hw.attachment.size ? `(${formatFileSize(hw.attachment.size)})` : ''}
                          </span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Right action / grade box */}
                  <div className="lg:w-72 shrink-0 flex flex-col gap-3">
                    {hw.testId ? (
                      hw.testAttempt ? (
                        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                              Avtomatik baho
                            </span>
                            <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                              {hw.testAttempt.score} / {hw.testAttempt.maxScore} ({hw.testAttempt.percentage}%)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate(`/student/tests?start=${hw.testId?._id || hw.testId}`)}
                            className="w-full py-2 rounded-lg border border-emerald-300 dark:border-emerald-500/40 text-xs font-bold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/70 dark:hover:bg-emerald-500/20 transition-colors"
                          >
                            Natija tahlilini ko‘rish
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 space-y-3">
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {hw.testId?.isActive === false
                              ? 'Ushbu test o‘qituvchi tomonidan vaqtincha to‘xtatilgan.'
                              : `Onlayn test (${hw.testId?.questionCount || ''} savol • ${hw.testId?.durationMinutes || 20} daq). Faqat 1 marta topshiriladi.`}
                          </p>
                          <button
                            type="button"
                            disabled={hw.testId?.isActive === false}
                            onClick={() => navigate(`/student/tests?start=${hw.testId?._id || hw.testId}`)}
                            className="w-full py-2.5 px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Play className="w-4 h-4" />
                            <span>
                              {hw.testId?.isActive === false ? 'Test to‘xtatilgan' : 'Vazifani topshirish (Test)'}
                            </span>
                          </button>
                        </div>
                      )
                    ) : sub?.status === 'graded' ? (
                      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Qo‘yilgan ball</span>
                          <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                            {sub.score} / {hw.maxScore}
                          </span>
                        </div>
                        {sub.feedback && (
                          <div className="text-xs text-emerald-900 dark:text-emerald-200 bg-white dark:bg-slate-900/80 dark:bg-slate-900/80 p-2.5 rounded-lg border border-emerald-200/70 dark:border-emerald-500/30">
                            <span className="font-bold flex items-center gap-1 mb-0.5">
                              <MessageSquare className="w-3.5 h-3.5" /> Ustoz izohi:
                            </span>
                            {sub.feedback}
                          </div>
                        )}
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          Baholangan: {formatDate(sub.gradedAt)}
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 space-y-3">
                        {sub ? (
                          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                            <p className="font-bold text-slate-900 dark:text-white">Sizning topshirig‘ingiz:</p>
                            {sub.comment && <p className="italic">“{sub.comment}”</p>}
                            {sub.attachment?.url && (
                              <a
                                href={sub.attachment.url}
                                download={sub.attachment.originalName}
                                className="inline-flex items-center gap-1 text-[#B91C1C] font-semibold hover:underline"
                              >
                                <Download className="w-3.5 h-3.5" />
                                {sub.attachment.originalName}
                              </a>
                            )}
                            <p className="text-[11px] text-slate-400 dark:text-slate-500">
                              Yuklangan: {formatDateTime(sub.submittedAt)}
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Vazifani bajarib, fayl yoki izoh ko‘rinishida topshiring.
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => openSubmitModal(hw)}
                          disabled={openingTestId === hw._id}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                        >
                          <Upload className="w-4 h-4" />
                          <span>
                            {openingTestId === hw._id
                              ? 'Test ochilmoqda...'
                              : sub
                              ? 'Qayta yuklash'
                              : 'Vazifani topshirish'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit modal */}
      <Modal
        isOpen={Boolean(selectedHw)}
        onClose={() => setSelectedHw(null)}
        title={selectedHw ? `Topshirish: ${selectedHw.title}` : ''}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Javob izohi (ixtiyoriy, agar fayl yuklasangiz)
            </label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Yechim haqida izoh yozing..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 focus:border-[#D4AF37] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Fayl biriktirish (PDF, Word, Rasm, TXT, ZIP — maks. 10MB)
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-600 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-50 file:text-amber-900 dark:text-amber-200 hover:file:bg-amber-100"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSelectedHw(null)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/80 dark:bg-slate-800/60"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold disabled:opacity-60"
            >
              {submitting ? 'Yuklanmoqda...' : 'Topshirish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
