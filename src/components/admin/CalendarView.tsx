import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Phone,
  MessageCircle,
  Calendar as CalendarIcon,
  Check,
  XCircle,
  X,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { STATUS_LABELS, UI_TEXT } from '../../data/i18n';
import { Appointment } from '../../types/clinic';

export const CalendarView: React.FC = () => {
  const { state, language, updateAppointmentStatus } = useClinic();
  const t = UI_TEXT[language];
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [drawerNotice, setDrawerNotice] = useState<string>('');

  const iso = (d: Date) => d.toISOString().slice(0, 10);

  const shiftAnchor = (dir: number) => {
    const next = new Date(anchorDate);
    if (view === 'day') next.setDate(next.getDate() + dir);
    if (view === 'week') next.setDate(next.getDate() + dir * 7);
    if (view === 'month') next.setMonth(next.getMonth() + dir);
    setAnchorDate(next);
  };

  const weekDays = useMemo(() => {
    const start = new Date(anchorDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [anchorDate]);

  const monthDays = useMemo(() => {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = Array.from({ length: startOffset }, () => null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [anchorDate]);

  const dayApts = state.appointments
    .filter((a) => a.date === iso(anchorDate))
    .sort((a, b) => a.time.localeCompare(b.time));

  const liveSelected = selectedApt
    ? state.appointments.find((a) => a.id === selectedApt.id) || null
    : null;

  const handleStatusAction = (id: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    const res = updateAppointmentStatus(id, status);
    if (!res.ok && res.error) {
      setDrawerNotice(res.error);
    } else {
      setDrawerNotice(`${STATUS_LABELS[status][language]}`);
    }
    setTimeout(() => setDrawerNotice(''), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {language === 'ar' ? 'التقويم التفاعلي للمواعيد' : 'Calendrier des rendez-vous'}
          </h1>
          <p className="text-xs font-semibold text-[#087F83] dark:text-[#20D9D0] mt-1 capitalize">
            {anchorDate.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-FR', {
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] backdrop-blur-md">
            {([
              ['day', language === 'ar' ? 'يومي' : 'Jour'],
              ['week', language === 'ar' ? 'أسبوعي' : 'Semaine'],
              ['month', language === 'ar' ? 'شهري' : 'Mois'],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setView(k)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  view === k
                    ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white shadow-md'
                    : 'text-[#5E7083] dark:text-[#96A9BC] hover:text-[#142A35] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftAnchor(-1)}
              className="p-2 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate(new Date())}
              className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] hover:border-[#20D9D0]/50 text-xs font-semibold transition-colors cursor-pointer"
            >
              {language === 'ar' ? 'اليوم' : 'Aujourd’hui'}
            </button>
            <button
              type="button"
              onClick={() => shiftAnchor(1)}
              className="p-2 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
            </button>
          </div>
        </div>
      </div>

      {/* DAY VIEW */}
      {view === 'day' && (
        <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6 space-y-4">
          <h2 className="text-base font-mono font-bold text-[#087F83] dark:text-[#20D9D0] tabular-nums">
            {iso(anchorDate)}
          </h2>
          {dayApts.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#6C7F91] dark:text-[#8498AC]">
              {language === 'ar' ? 'لا توجد مواعيد في هذا اليوم.' : 'Aucun rendez-vous ce jour.'}
            </p>
          ) : (
            <div className="space-y-3">
              {dayApts.map((apt) => (
                <button
                  key={apt.id}
                  type="button"
                  onClick={() => setSelectedApt(apt)}
                  className="w-full text-start p-4 rounded-2xl bg-[#F4F0F7]/75 dark:bg-[#10182B]/90 border border-[#E2D6EC] dark:border-white/[0.07] hover:border-[#20D9D0]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#151E32] border border-[#D8CCE2] dark:border-white/[0.08] font-mono text-sm font-bold text-[#087F83] dark:text-[#20D9D0] tabular-nums">
                      {apt.time}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#142A35] dark:text-white">{apt.patientName}</p>
                      <p className="text-xs text-[#6C7F91] dark:text-[#8498AC]">
                        {apt.serviceLabel} · {apt.durationMinutes} min
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border self-start sm:self-center ${STATUS_LABELS[apt.status].badgeClass}`}>
                    {STATUS_LABELS[apt.status][language]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WEEK VIEW */}
      {view === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((d) => {
            const key = iso(d);
            const list = state.appointments
              .filter((a) => a.date === key)
              .sort((a, b) => a.time.localeCompare(b.time));
            const isToday = key === iso(new Date());
            return (
              <div
                key={key}
                className={`rounded-2xl p-3.5 border min-h-[210px] flex flex-col gap-2.5 backdrop-blur-xl transition-all ${
                  isToday
                    ? 'bg-gradient-to-b from-[#087F83]/15 to-[#8739A5]/10 border-[#20D9D0]/55 shadow-[0_0_24px_-8px_rgba(32,217,208,0.4)]'
                    : 'bg-white/90 dark:bg-[#151E32]/85 border-[#D8CCE2]/85 dark:border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E2D6EC] dark:border-white/[0.07]">
                  <span className="font-semibold text-[#5E7083] dark:text-[#A2B6C9]">
                    {d.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-FR', { weekday: 'short' })}
                  </span>
                  <span
                    className={`font-mono tabular-nums font-bold px-2 py-0.5 rounded-md ${
                      isToday ? 'bg-[#20D9D0]/20 text-[#043B46] dark:text-[#20D9D0]' : ''
                    }`}
                  >
                    {d.getDate()}
                  </span>
                </div>
                <div className="space-y-2">
                  {list.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedApt(a)}
                      className={`w-full text-start p-2.5 rounded-xl border text-[11px] leading-snug hover:scale-[1.02] transition-transform cursor-pointer ${STATUS_LABELS[a.status].badgeClass}`}
                    >
                      <p className="font-mono font-bold tabular-nums">{a.time}</p>
                      <p className="font-semibold truncate">{a.patientName}</p>
                      <p className="opacity-80">{STATUS_LABELS[a.status][language]}</p>
                    </button>
                  ))}
                  {list.length === 0 && <p className="text-[11px] text-[#7E94A8]">—</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MONTH VIEW */}
      {view === 'month' && (
        <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-4 sm:p-5 overflow-x-auto">
          <div className="grid grid-cols-7 gap-2 min-w-[640px]">
            {monthDays.map((d, idx) => {
              if (!d) return <div key={`empty-${idx}`} className="h-22" />;
              const key = iso(d);
              const count = state.appointments.filter((a) => a.date === key).length;
              const isToday = key === iso(new Date());
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setAnchorDate(d);
                    setView('day');
                  }}
                  className={`h-22 p-2.5 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    isToday
                      ? 'border-[#20D9D0] bg-[#087F83]/15 shadow-[0_0_20px_-8px_rgba(32,217,208,0.45)]'
                      : 'border-[#E2D6EC] dark:border-white/[0.07] bg-[#F4F0F7]/50 dark:bg-[#10182B]/70 hover:border-[#20D9D0]/45'
                  }`}
                >
                  <span className="font-mono text-xs font-bold tabular-nums">{d.getDate()}</span>
                  {count > 0 && (
                    <span className="inline-flex w-fit px-2 py-0.5 rounded-md bg-[#087F83]/15 dark:bg-[#20D9D0]/15 text-[10px] font-bold text-[#087F83] dark:text-[#20D9D0] tabular-nums">
                      {count} {language === 'ar' ? 'موعد' : 'RDV'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Slide-in Appointment Detail Glass Drawer */}
      <AnimatePresence>
        {liveSelected && (
          <div className="fixed inset-0 z-50 flex justify-end no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedApt(null)}
              className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ x: language === 'ar' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? '-100%' : '100%' }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md h-full overflow-y-auto bg-white/95 dark:bg-[#10182B]/98 border-s border-[#D8CCE2] dark:border-[#20D9D0]/25 p-6 sm:p-7 shadow-2xl flex flex-col justify-between gap-6 backdrop-blur-2xl"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#087F83] dark:text-[#20D9D0]">
                      {liveSelected.reference}
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-[#142A35] dark:text-white">
                      {liveSelected.patientName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedApt(null)}
                    className="p-2 rounded-xl bg-[#F4F0F7] dark:bg-white/[0.06] hover:bg-[#EAE3F0] dark:hover:bg-white/[0.12] cursor-pointer"
                    aria-label={t.close}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <span className={`inline-flex text-xs font-bold px-3 py-1.5 rounded-xl border ${STATUS_LABELS[liveSelected.status].badgeClass}`}>
                  {STATUS_LABELS[liveSelected.status][language]}
                </span>

                <div className="p-4 rounded-2xl bg-[#F4F0F7]/75 dark:bg-[#151E32]/90 border border-[#D8CCE2] dark:border-white/[0.08] space-y-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <CalendarIcon className="w-4 h-4 text-[#087F83] dark:text-[#20D9D0]" />
                    <span className="font-mono font-semibold tabular-nums">{liveSelected.date}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#612C7A] dark:text-[#CFA6E8]" />
                    <span className="font-mono font-semibold tabular-nums">
                      {liveSelected.time} ({liveSelected.durationMinutes} min)
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#087F83] dark:text-[#20D9D0]" />
                    <span className="font-mono font-semibold tabular-nums" dir="ltr">
                      {liveSelected.phone}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E2D6EC] dark:border-white/[0.06] text-xs">
                    <p className="font-bold text-[#142A35] dark:text-white">{liveSelected.serviceLabel}</p>
                    <p className="text-[#6C7F91] dark:text-[#8498AC] mt-0.5">
                      {liveSelected.mode === 'remote' ? t.modeRemote : t.modeInPerson}
                    </p>
                  </div>
                  {liveSelected.notes && (
                    <p className="text-xs text-[#4C6073] dark:text-[#B6C5D1] pt-2 border-t border-[#E2D6EC] dark:border-white/[0.06] leading-relaxed">
                      {liveSelected.notes}
                    </p>
                  )}
                </div>

                {drawerNotice && (
                  <p className="px-3.5 py-2.5 rounded-xl bg-[#087F83]/15 border border-[#20D9D0]/30 text-xs font-semibold text-[#043B46] dark:text-[#20D9D0]">
                    {drawerNotice}
                  </p>
                )}
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[#E2D6EC] dark:border-white/[0.08]">
                <div className="grid grid-cols-2 gap-2">
                  {liveSelected.status !== 'confirmed' && liveSelected.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusAction(liveSelected.id, 'confirmed')}
                      className="btn-luxury-primary inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-white text-xs font-bold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'تأكيد' : 'Confirmer'}</span>
                    </button>
                  )}
                  {liveSelected.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusAction(liveSelected.id, 'completed')}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'إتمام' : 'Terminer'}</span>
                    </button>
                  )}
                  {liveSelected.status !== 'cancelled' && liveSelected.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusAction(liveSelected.id, 'cancelled')}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'إلغاء' : 'Annuler'}</span>
                    </button>
                  )}
                </div>

                {(() => {
                  const digits = liveSelected.phone.replace(/\D/g, '');
                  const waNum = digits.startsWith('0') ? `213${digits.slice(1)}` : `213${digits}`;
                  const msg =
                    language === 'ar'
                      ? `السلام عليكم ${liveSelected.patientName}، بخصوص موعدكم (${liveSelected.reference}) بعيادة Dose d'espoir ليوم ${liveSelected.date} على الساعة ${liveSelected.time}.`
                      : `Bonjour ${liveSelected.patientName}, concernant votre rendez-vous (${liveSelected.reference}) chez Dose d'espoir le ${liveSelected.date} à ${liveSelected.time}.`;
                  return (
                    <a
                      href={`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#1AA659] to-[#128445] text-white text-xs font-bold shadow-lg"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{language === 'ar' ? 'التواصل عبر واتساب' : 'Contacter sur WhatsApp'}</span>
                    </a>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
