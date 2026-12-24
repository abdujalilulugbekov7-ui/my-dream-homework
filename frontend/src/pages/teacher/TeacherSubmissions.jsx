import { useEffect, useState, useCallback } from 'react';
import { FileCheck2, Download, CheckCircle2, Clock } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export default function TeacherSubmissions() {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedSub, setSelectedSub] = useState(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teacher/submissions');
      setSubmissions(data.data || []);
    } catch {
      showToast('Topshiriqlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const openGradeModal = (sub) => {
    setSelectedSub(sub);
    setScore(sub.score !== null && sub.score !== undefined ? String(sub.score) : '');
    setFeedback(sub.feedback || '');
  };

  const handleGrade = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/teacher/submissions/${selectedSub._id}/grade`, {
        score: Number(score),
        feedback,
      });
      showToast('Ish muvaffaqiyatli baholandi va o‘quvchiga xabar yuborildi!');
      setSelectedSub(null);
      await loadSubmissions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Baholashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = submissions.filter((s) => (filterStatus === 'all' ? true : s.status === filterStatus));

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">O‘quvchilar ishlari</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Topshirilgan fayllarni yuklab oling, tekshiring, ball va izoh qoldiring
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `Barchasi (${submissions.length})` },
          {
            key: 'submitted',
            label: `Tekshirilmagan (${submissions.filter((s) => s.status === 'submitted').length})`,
          },
          {
            key: 'graded',
            label: `Baholangan (${submissions.filter((s) => s.status === 'graded').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterStatus(tab.key)}
            className={`btn-press px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              filterStatus === tab.key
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
          icon={FileCheck2}
          title="Topshirilgan ishlar yo‘q"
          description="Tanlangan holat bo‘yicha o‘quvchilar ishlari topilmadi."
        />
      ) : (
        <div key={filterStatus} className="animate-tab-panel animate-stagger grid gap-4">
          {filtered.map((sub) => (
            <div key={sub._id} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:border-amber-300 dark:hover:border-amber-500/40">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={sub.status === 'graded' ? 'emerald' : 'gold'}>
                      {sub.status === 'graded' ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Baholangan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Kutilmoqda
                        </span>
                      )}
                    </Badge>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {sub.homeworkId?.classId?.name} • {sub.homeworkId?.subjectId?.name}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {sub.studentId?.name}{' '}
                    {(sub.studentId?.loginCode || sub.studentId?.email) && (
                      <span className="font-normal text-slate-500 dark:text-slate-400 text-xs">
                        ({sub.studentId?.loginCode ? `Kod: ${sub.studentId.loginCode}` : sub.studentId.email})
                      </span>
                    )}
                  </h3>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Vazifa: {sub.homeworkId?.title}
                  </p>
                  {sub.comment && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                      <strong>O‘quvchi izohi:</strong> {sub.comment}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span>Topshirilgan: {formatDateTime(sub.submittedAt)}</span>
                    {sub.attachment?.url && (
                      <a
                        href={sub.attachment.url}
                        download={sub.attachment.originalName}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-bold text-[#B91C1C] hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Yuklab olish: {sub.attachment.originalName}</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="lg:w-64 shrink-0 flex flex-col gap-2 items-stretch">
                  {sub.status === 'graded' && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs">
                      <p className="font-extrabold text-emerald-800 dark:text-emerald-300">
                        Ball: {sub.score} / {sub.homeworkId?.maxScore || 100}
                      </p>
                      {sub.feedback && <p className="text-emerald-700 dark:text-emerald-400 mt-1">{sub.feedback}</p>}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => openGradeModal(sub)}
                    className="px-4 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold"
                  >
                    {sub.status === 'graded' ? 'Bahoni tahrirlash' : 'Baholash va izoh yozish'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedSub)}
        onClose={() => setSelectedSub(null)}
        title={selectedSub ? `Baholash: ${selectedSub.studentId?.name}` : ''}
      >
        {selectedSub && (
          <form onSubmit={handleGrade} className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">{selectedSub.homeworkId?.title}</p>
              <p className="text-slate-500 dark:text-slate-400">
                Maksimal ball: {selectedSub.homeworkId?.maxScore || 100}
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Ball (0 - {selectedSub.homeworkId?.maxScore || 100})
              </label>
              <input
                type="number"
                required
                min={0}
                max={selectedSub.homeworkId?.maxScore || 100}
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Ustoz izohi</label>
              <textarea
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="O‘quvchi ishi bo‘yicha fikr va tavsiyalar..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
              >
                {saving ? 'Saqlanmoqda...' : 'Bahoni saqlash'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
