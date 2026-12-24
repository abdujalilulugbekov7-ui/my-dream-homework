import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardCheck, Clock, CheckCircle2, Play, Award, Eye, XCircle } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function StudentTests() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTest, setActiveTest] = useState(null);
  const [reviewTest, setReviewTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const handledAutoStartRef = useRef('');

  const fetchTests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/student/tests');
      setTests(data.data || []);
    } catch {
      showToast('Testlarni yuklashda xatolik', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const handleSubmitTest = useCallback(async () => {
    if (!activeTest || submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/student/tests/${activeTest._id}/submit`, { answers });
      showToast(`Test yakunlandi! Natija: ${data.data.score}/${data.data.maxScore} (${data.data.percentage}%)`);
      setActiveTest(null);
      await fetchTests();
    } catch (err) {
      showToast(err.response?.data?.message || 'Testni yuborishda xatolik', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [activeTest, answers, submitting, showToast, fetchTests]);

  useEffect(() => {
    if (!activeTest || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, timeLeft, handleSubmitTest]);

  const startTest = useCallback((test) => {
    setActiveTest(test);
    setAnswers(
      test.questions.map((q) =>
        q.questionType === 'text' || !q.options?.length ? '' : -1
      )
    );
    setTimeLeft((test.durationMinutes || 15) * 60);
  }, []);

  useEffect(() => {
    if (loading) return;
    const startTarget = searchParams.get('start') || searchParams.get('testId');
    if (!startTarget || handledAutoStartRef.current === startTarget) return;

    const targetTest =
      startTarget === 'first'
        ? tests.find((t) => !t.attempt) || tests[0]
        : tests.find((t) => String(t._id) === startTarget);

    handledAutoStartRef.current = startTarget;
    if (targetTest) {
      if (targetTest.attempt) {
        setReviewTest(targetTest);
      } else {
        startTest(targetTest);
      }
    } else {
      showToast('Ushbu test hozircha faol emas yoki topilmadi', 'error');
    }
    setSearchParams({}, { replace: true });
  }, [loading, tests, searchParams, setSearchParams, startTest, showToast]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="animate-header-enter">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Onlayn testlar</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Sinfingiz uchun ochiq testlarni ishlang va natijangizni darhol bilib oling
        </p>
      </div>

      {tests.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Hozircha testlar mavjud emas"
          description="O‘qituvchilar tomonidan yangi test yaratilganda bu yerda ko‘rinadi."
        />
      ) : (
        <div className="animate-stagger grid md:grid-cols-2 gap-5">
          {tests.map((test) => {
            const done = Boolean(test.attempt);
            return (
              <div
                key={test._id}
                className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: test.subjectId?.color || '#D4AF37' }}
                    >
                      {test.subjectId?.name}
                    </span>
                    <Badge variant={done ? 'emerald' : 'gold'}>
                      {done ? 'Topshirilgan' : 'Ochiq'}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{test.title}</h3>
                  {test.description && <p className="text-sm text-slate-600 dark:text-slate-400">{test.description}</p>}
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {test.durationMinutes} daqiqa
                    </span>
                    <span>{test.questionCount} ta savol</span>
                    <span>Maks. ball: {test.totalPoints}</span>
                    <span>Muddat: {formatDate(test.deadline)}</span>
                  </div>
                </div>

                {done ? (
                  <div className="space-y-2.5">
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200">
                        <Award className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div>
                          <p className="text-xs font-bold">Sizning natijangiz (1 marta topshirildi)</p>
                          <p className="text-xs text-emerald-700 dark:text-emerald-400">
                            {test.attempt.score} / {test.attempt.maxScore} ball
                          </p>
                        </div>
                      </div>
                      <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                        {test.attempt.percentage}%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReviewTest(test)}
                      className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Javoblar tahlilini ko‘rish</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                      Faqat 1 marta topshiriladi • Yakunlagach avtomatik baholanadi
                    </p>
                    <button
                      type="button"
                      onClick={() => startTest(test)}
                      className="w-full py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <Play className="w-4 h-4" />
                      <span>Testni boshlash</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Test taking modal */}
      <Modal
        isOpen={Boolean(activeTest)}
        onClose={() => {
          if (window.confirm('Testni yakunlamasdan chiqmoqchimisiz?')) setActiveTest(null);
        }}
        title={activeTest?.title || 'Test'}
        maxWidth="max-w-2xl"
      >
        {activeTest && (
          <div className="space-y-5">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-2 p-3.5 rounded-xl bg-gradient-to-r from-amber-50 to-rose-50 dark:from-slate-900 dark:to-slate-950 text-slate-900 dark:text-white border border-amber-200/70 dark:border-slate-800 shadow-sm">
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#B45309] dark:text-amber-300 block truncate">
                  {activeTest.subjectId?.name} •{' '}
                  {answers.filter((a) => (typeof a === 'string' ? a.trim() !== '' : a >= 0)).length}/
                  {activeTest.questions.length} javob
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Faqat 1 marta topshiriladi
                </span>
              </div>
              <span className="text-sm font-extrabold font-mono text-[#B91C1C] dark:text-rose-400 shrink-0">
                {formatTimer(timeLeft)}
              </span>
            </div>

            <div className="space-y-5">
              {activeTest.questions.map((q, qIdx) => (
                <div key={q._id || qIdx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                  <p className="font-bold text-sm text-slate-900 dark:text-white mb-3">
                    {qIdx + 1}. {q.questionText}{' '}
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">({q.points} ball)</span>
                  </p>
                  <div className="grid gap-2">
                    {q.questionType === 'text' || !q.options?.length ? (
                      <input
                        type="text"
                        value={typeof answers[qIdx] === 'string' ? answers[qIdx] : ''}
                        onChange={(e) => {
                          const next = [...answers];
                          next[qIdx] = e.target.value;
                          setAnswers(next);
                        }}
                        placeholder="Javobingizni kiriting..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:border-[#D4AF37] outline-none"
                      />
                    ) : (
                      q.options.map((opt, oIdx) => {
                        const selected = answers[qIdx] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              const next = [...answers];
                              next[qIdx] = oIdx;
                              setAnswers(next);
                            }}
                            className={`text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center gap-3 ${
                              selected
                                ? 'bg-amber-50 dark:bg-amber-500/15 border-[#D4AF37] text-slate-900 dark:text-white font-bold'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                                selected ? 'bg-[#B91C1C] border-[#B91C1C] text-white' : 'border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleSubmitTest}
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Yuborilmoqda...' : 'Testni yakunlash va yuborish'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Review Modal */}
      <Modal
        isOpen={Boolean(reviewTest)}
        onClose={() => setReviewTest(null)}
        title={reviewTest ? `Natija tahlili: ${reviewTest.title}` : ''}
        maxWidth="max-w-2xl"
      >
        {reviewTest && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between">
              <span className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                Umumiy ball: {reviewTest.attempt?.score} / {reviewTest.attempt?.maxScore}
              </span>
              <Badge variant="emerald">{reviewTest.attempt?.percentage}%</Badge>
            </div>

            <div className="space-y-3">
              {reviewTest.questions.map((q, qIdx) => {
                const ans = reviewTest.attempt?.answers?.find((a) => a.questionIndex === qIdx);
                const selectedIdx = ans?.selectedOptionIndex ?? -1;
                const isCorrect = Boolean(ans?.isCorrect);
                return (
                  <div
                    key={q._id || qIdx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.questionText}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                          isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {ans?.earnedPoints ?? 0}/{q.points}
                      </span>
                    </div>
                    <div className="grid gap-1.5">
                      {q.questionType === 'text' || !q.options?.length ? (
                        <div className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs space-y-1">
                          <p className="text-slate-700 dark:text-slate-200">
                            <strong>Sizning javobingiz:</strong> {ans?.textAnswer || '—'}
                          </p>
                          {q.correctText && (
                            <p className="text-emerald-700 dark:text-emerald-400">
                              <strong>To‘g‘ri javob:</strong> {q.correctText}
                            </p>
                          )}
                        </div>
                      ) : (
                        q.options.map((opt, oIdx) => {
                          const isRightOpt = q.correctOptionIndex === oIdx;
                          const isUserOpt = selectedIdx === oIdx;
                          let style = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300';
                          if (isRightOpt) {
                            style = 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-bold';
                          } else if (isUserOpt && !isRightOpt) {
                            style = 'bg-rose-50 dark:bg-rose-500/15 border-rose-400 text-rose-900 dark:text-rose-200 font-bold';
                          }
                          return (
                            <div key={oIdx} className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${style}`}>
                              <span>
                                {String.fromCharCode(65 + oIdx)}) {opt}
                              </span>
                              {isRightOpt && <span className="text-[10px] uppercase">To‘g‘ri</span>}
                              {isUserOpt && !isRightOpt && <span className="text-[10px] uppercase">Sizning javob</span>}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
