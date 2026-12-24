import { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin, User } from 'lucide-react';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

export default function StudentSchedule() {
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/schedule')
      .then((res) => setScheduleData(res.data.data))
      .catch(() => setScheduleData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const slots = scheduleData?.schedule || [];

  return (
    <div className="animate-window-enter animate-section-stagger space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="animate-header-enter">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Dars jadvali</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {scheduleData?.className ? `${scheduleData.className} sinfi` : 'Sinf'} •{' '}
            {scheduleData?.academicYear || '2026-2027'} o‘quv yili
            {scheduleData?.homeroomTeacher?.name && ` • Sinf rahbari: ${scheduleData.homeroomTeacher.name}`}
          </p>
        </div>
      </div>

      {slots.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Dars jadvali kiritilmagan"
          description="Sinfingiz uchun dars jadvali direktor tomonidan tez orada qo‘shiladi."
        />
      ) : (
        <div className="animate-stagger grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {DAYS.map((day) => {
            const daySlots = slots
              .filter((s) => s.day === day)
              .sort((a, b) => a.lessonNumber - b.lessonNumber);

            return (
              <div key={day} className="card-lift bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] overflow-hidden">
                <div className="px-5 py-3.5 bg-gradient-to-r from-amber-50 to-rose-50 dark:from-slate-900 dark:to-slate-950 text-slate-900 dark:text-white border-b border-amber-200/70 dark:border-slate-800 flex items-center justify-between">
                  <span className="font-extrabold text-sm text-[#B45309] dark:text-amber-300">{day}</span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{daySlots.length} ta dars</span>
                </div>
                <div className="animate-stagger-fast p-4 space-y-2.5">
                  {daySlots.length === 0 ? (
                    <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">Darslar yo‘q</p>
                  ) : (
                    daySlots.map((slot) => (
                      <div
                        key={slot._id}
                        className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex items-start gap-3"
                      >
                        <span
                          className="w-7 h-7 rounded-lg text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
                          style={{ backgroundColor: slot.subjectId?.color || '#D4AF37' }}
                        >
                          {slot.lessonNumber}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {slot.subjectId?.name || 'Fan'}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {slot.startTime} - {slot.endTime}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {slot.room}
                            </span>
                            {slot.teacherId?.name && (
                              <span className="inline-flex items-center gap-1">
                                <User className="w-3 h-3" /> {slot.teacherId.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
