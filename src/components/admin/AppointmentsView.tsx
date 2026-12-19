import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
  Calendar,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { STATUS_LABELS, UI_TEXT } from '../../data/i18n';
import { Appointment, AppointmentStatus, ConsultationMode } from '../../types/clinic';

const ALL_STATUSES: Array<'all' | AppointmentStatus> = [
  'all',
  'pending',
  'confirmed',
  'rescheduled',
  'completed',
  'cancelled',
  'rejected',
  'no-show',
];

export const AppointmentsView: React.FC = () => {
  const { state, language, addAdminAppointment, updateAppointmentStatus, deleteAppointment } = useClinic();
  const t = UI_TEXT[language];

  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [createForm, setCreateForm] = useState({
    patientName: '',
    phone: '',
    serviceId: state.services[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
    time: '10:00',
    mode: 'in-person' as ConsultationMode,
    status: 'confirmed' as AppointmentStatus,
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.appointments
      .filter((a) => {
        if (statusFilter !== 'all' && a.status !== statusFilter) return false;
        if (!q) return true;
        return (
          a.patientName.toLowerCase().includes(q) ||
          a.reference.toLowerCase().includes(q) ||
          a.phone.includes(q) ||
          a.serviceLabel.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }, [state.appointments, statusFilter, query]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleStatus = (apt: Appointment, status: AppointmentStatus) => {
    const res = updateAppointmentStatus(apt.id, status);
    if (!res.ok && res.error) {
      showMsg('err', res.error);
    } else {
      showMsg('ok', `${apt.reference} → ${STATUS_LABELS[status][language]}`);
    }
  };

  const handleRescheduleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    const res = updateAppointmentStatus(rescheduleTarget.id, 'rescheduled', { date: newDate, time: newTime });
    if (res.ok) {
      showMsg('ok', language === 'ar' ? 'تمت إعادة جدولة الموعد.' : 'Rendez-vous reprogrammé.');
      setRescheduleTarget(null);
    } else if (res.error) {
      showMsg('err', res.error);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const srv = state.services.find((s) => s.id === createForm.serviceId) || state.services[0];
    if (!srv || !createForm.patientName.trim()) return;
    const res = addAdminAppointment({
      patientName: createForm.patientName.trim(),
      phone: createForm.phone.trim(),
      serviceId: srv.id,
      serviceLabel: srv.title[language],
      date: createForm.date,
      time: createForm.time,
      durationMinutes: srv.durationMinutes,
      mode: createForm.mode,
      status: createForm.status,
      notes: createForm.notes.trim() || undefined,
      source: 'admin',
    });
    if (res.conflictError) {
      showMsg('err', res.conflictError);
      return;
    }
    showMsg('ok', language === 'ar' ? 'تم إنشاء الموعد بنجاح.' : 'Rendez-vous créé avec succès.');
    setAddOpen(false);
    setCreateForm((prev) => ({ ...prev, patientName: '', phone: '', notes: '' }));
  };

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#151E32] text-[#142A35] dark:text-white text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 transition-all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {language === 'ar' ? 'إدارة المواعيد والطلبات' : 'Gestion des rendez-vous'}
          </h1>
          <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-1">
            {language === 'ar'
              ? 'جميع الطلبات العامة تصل بحالة قيد الانتظار ويجب تأكيدها يدوياً مع منع تضارب الأوقات المؤكدة.'
              : 'Toutes les demandes web arrivent en attente et sont confirmées manuellement sans chevauchement.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="btn-luxury-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'ar' ? 'موعد جديد' : 'Nouveau RDV'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-semibold border backdrop-blur-md ${
            feedback.type === 'err'
              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-200 border-rose-400/35'
              : 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 border-emerald-400/35'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Search & Status Tabs */}
      <div className="space-y-3">
        <div className="relative max-w-md group">
          <Search className="w-4 h-4 text-[#7E94A8] group-focus-within:text-[#20D9D0] transition-colors absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'ar' ? 'بحث بالاسم، المرجع، الهاتف...' : 'Rechercher nom, réf, téléphone...'}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-white/90 dark:bg-[#151E32]/85 text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 backdrop-blur-md"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUSES.map((st) => {
            const count =
              st === 'all' ? state.appointments.length : state.appointments.filter((a) => a.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white border-transparent shadow-md'
                    : 'bg-white/85 dark:bg-[#151E32]/80 text-[#5E7083] dark:text-[#96A9BC] border-[#D8CCE2] dark:border-white/[0.08] hover:border-[#20D9D0]/45'
                }`}
              >
                {st === 'all' ? (language === 'ar' ? 'الكل' : 'Tous') : STATUS_LABELS[st][language]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F0F7]/90 dark:bg-[#10182B] border-b border-[#D8CCE2] dark:border-white/[0.07] text-xs text-[#5E7083] dark:text-[#8CA0B4]">
              <tr>
                <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'المريض والمرجع' : 'Patient & Réf'}</th>
                <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الاستشارة' : 'Service'}</th>
                <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الموعد' : 'Date & Heure'}</th>
                <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الحالة' : 'Statut'}</th>
                <th className="text-end px-4 py-3.5 font-semibold">{language === 'ar' ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DAF0] dark:divide-white/[0.06]">
              {filtered.map((apt) => {
                const stMeta = STATUS_LABELS[apt.status];
                const waDigits = apt.phone.replace(/\D/g, '');
                const waNum = waDigits.startsWith('0') ? `213${waDigits.slice(1)}` : `213${waDigits}`;
                const waMsg =
                  language === 'ar'
                    ? `السلام عليكم ${apt.patientName}، بخصوص طلب موعدكم (${apt.reference}) بعيادة Dose d'espoir ليوم ${apt.date} على الساعة ${apt.time}.`
                    : `Bonjour ${apt.patientName}, concernant votre demande de rendez-vous (${apt.reference}) chez Dose d'espoir le ${apt.date} à ${apt.time}.`;
                return (
                  <tr key={apt.id} className="hover:bg-[#F4F0F7]/65 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#142A35] dark:text-white">{apt.patientName}</p>
                      <p className="text-[11px] font-mono text-[#6C7F91] dark:text-[#8498AC] tabular-nums" dir="ltr">
                        {apt.reference} · {apt.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-[#142A35] dark:text-white">{apt.serviceLabel}</p>
                      <p className="text-[#6C7F91] dark:text-[#8498AC]">
                        {apt.mode === 'remote' ? t.modeRemote : t.modeInPerson} · {apt.durationMinutes} min
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-mono tabular-nums whitespace-nowrap" dir="ltr">
                      <div className="inline-flex items-center gap-1.5 font-semibold text-[#142A35] dark:text-white">
                        <Calendar className="w-3.5 h-3.5 text-[#087F83] dark:text-[#20D9D0]" />
                        {apt.date}
                      </div>
                      <div className="text-[#6C7F91] dark:text-[#8498AC] mt-0.5 inline-flex items-center gap-1 ms-2">
                        <Clock className="w-3 h-3" />
                        {apt.time}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${stMeta.badgeClass}`}>
                        {stMeta[language]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {apt.status !== 'confirmed' && apt.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleStatus(apt, 'confirmed')}
                            className="p-1.5 rounded-lg text-[#087F83] dark:text-[#20D9D0] hover:bg-[#20D9D0]/15 transition-colors cursor-pointer"
                            title={language === 'ar' ? 'تأكيد' : 'Confirmer'}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(apt);
                            setNewDate(apt.date);
                            setNewTime(apt.time);
                          }}
                          className="p-1.5 rounded-lg text-[#612C7A] dark:text-[#CFA6E8] hover:bg-[#8739A5]/20 transition-colors cursor-pointer"
                          title={language === 'ar' ? 'إعادة جدولة' : 'Reprogrammer'}
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                        {apt.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStatus(apt, 'completed')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold cursor-pointer"
                          >
                            {language === 'ar' ? 'مكتمل' : 'Terminé'}
                          </button>
                        )}
                        <a
                          href={`https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15 transition-colors"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteAppointment(apt.id)}
                          className="p-1.5 rounded-lg text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
                          title={t.delete}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-[#6C7F91] dark:text-[#8498AC]">
                    {t.noResults}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reschedule modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setRescheduleTarget(null)} />
          <form
            onSubmit={handleRescheduleSave}
            className="relative w-full max-w-sm rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-[#D8CCE2] dark:border-white/[0.12] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-bold text-[#142A35] dark:text-white">
              {language === 'ar' ? 'إعادة جدولة الموعد' : 'Reprogrammer le rendez-vous'}
            </h3>
            <p className="text-xs text-[#6C7F91] dark:text-[#8498AC]">{rescheduleTarget.patientName}</p>
            <input type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)} className={inputCls} />
            <input type="time" required value={newTime} onChange={(e) => setNewTime(e.target.value)} className={inputCls} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRescheduleTarget(null)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">
                {t.cancel}
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#32103F] to-[#8739A5] border border-[#CFA6E8]/25 text-white text-xs font-bold cursor-pointer">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Appointment Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setAddOpen(false)} />
          <form
            onSubmit={handleCreate}
            className="relative w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-[#D8CCE2] dark:border-white/[0.12] p-6 sm:p-7 space-y-4 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#142A35] dark:text-white">
                {language === 'ar' ? 'إضافة موعد جديد' : 'Nouveau rendez-vous'}
              </h3>
              <button type="button" onClick={() => setAddOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F0F7] dark:hover:bg-white/[0.08] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input required type="text" value={createForm.patientName} onChange={(e) => setCreateForm({ ...createForm, patientName: e.target.value })} placeholder={t.fullName} className={inputCls} />
            <input required type="tel" dir="ltr" value={createForm.phone} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} placeholder={t.phone} className={inputCls} />
            <select value={createForm.serviceId} onChange={(e) => setCreateForm({ ...createForm, serviceId: e.target.value })} className={inputCls}>
              {state.services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title[language]}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" required value={createForm.date} onChange={(e) => setCreateForm({ ...createForm, date: e.target.value })} className={inputCls} />
              <input type="time" required value={createForm.time} onChange={(e) => setCreateForm({ ...createForm, time: e.target.value })} className={inputCls} />
            </div>
            <select value={createForm.status} onChange={(e) => setCreateForm({ ...createForm, status: e.target.value as AppointmentStatus })} className={inputCls}>
              <option value="confirmed">{STATUS_LABELS.confirmed[language]}</option>
              <option value="pending">{STATUS_LABELS.pending[language]}</option>
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">
                {t.cancel}
              </button>
              <button type="submit" className="btn-luxury-primary px-5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
