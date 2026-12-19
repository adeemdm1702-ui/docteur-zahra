import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  ShieldAlert,
  Trash2,
  X,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { UI_TEXT } from '../../data/i18n';
import { FollowUp } from '../../types/clinic';

type ClinicalTab = 'medical-records' | 'consultations' | 'diagnoses' | 'follow-ups';

export const ClinicalView: React.FC<{ initialTab: ClinicalTab }> = ({ initialTab }) => {
  const { state, language, addConsultation, addFollowUp, updateFollowUp, deleteFollowUp } = useClinic();
  const t = UI_TEXT[language];
  const today = new Date().toISOString().slice(0, 10);

  const [tab, setTab] = useState<ClinicalTab>(initialTab);
  React.useEffect(() => setTab(initialTab), [initialTab]);

  const [conModalOpen, setConModalOpen] = useState(false);
  const [fuModalOpen, setFuModalOpen] = useState(false);

  const [conForm, setConForm] = useState({
    patientId: state.patients[0]?.id || '',
    serviceId: state.services[0]?.id || '',
    date: today,
    time: '10:00',
    clinicalNotes: '',
    observations: '',
    diagnosis: '',
    followUpPlan: '',
    nextVisitDate: '',
    completed: true,
  });

  const [fuForm, setFuForm] = useState({
    patientId: state.patients[0]?.id || '',
    title: '',
    description: '',
    dueDate: today,
    type: 'reminder' as FollowUp['type'],
    priority: 'normal' as FollowUp['priority'],
  });

  const patientNameOf = (id: string) => state.patients.find((p) => p.id === id)?.fullName || id;

  const groupedFollowUps = useMemo(() => {
    const overdue = state.followUps.filter((f) => !f.completed && f.dueDate < today);
    const upcoming = state.followUps.filter((f) => !f.completed && f.dueDate >= today);
    const done = state.followUps.filter((f) => f.completed);
    return { overdue, upcoming, done };
  }, [state.followUps, today]);

  const handleSaveConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conForm.patientId || !conForm.clinicalNotes.trim()) return;
    addConsultation({
      patientId: conForm.patientId,
      serviceId: conForm.serviceId,
      date: conForm.date,
      time: conForm.time,
      durationMinutes: state.services.find((s) => s.id === conForm.serviceId)?.durationMinutes || 50,
      clinicalNotes: conForm.clinicalNotes.trim(),
      observations: conForm.observations.trim(),
      diagnosis: conForm.diagnosis.trim() || undefined,
      diagnosisApprovedByDoctor: true,
      followUpPlan: conForm.followUpPlan.trim() || undefined,
      nextVisitDate: conForm.nextVisitDate || undefined,
      completed: conForm.completed,
    });
    setConModalOpen(false);
    setConForm((p) => ({ ...p, clinicalNotes: '', observations: '', diagnosis: '', followUpPlan: '', nextVisitDate: '' }));
  };

  const handleSaveFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fuForm.title.trim()) return;
    addFollowUp({
      patientId: fuForm.patientId,
      title: fuForm.title.trim(),
      description: fuForm.description.trim(),
      dueDate: fuForm.dueDate,
      type: fuForm.type,
      priority: fuForm.priority,
      completed: false,
    });
    setFuModalOpen(false);
    setFuForm((p) => ({ ...p, title: '', description: '' }));
  };

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#151E32] text-[#142A35] dark:text-white text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 transition-all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {tab === 'medical-records' && (language === 'ar' ? 'الملفات الطبية السريرية' : 'Dossiers médicaux')}
            {tab === 'consultations' && (language === 'ar' ? 'إدارة الاستشارات' : 'Gestion des consultations')}
            {tab === 'diagnoses' && (language === 'ar' ? 'سجل التشخيصات' : 'Registre des diagnostics')}
            {tab === 'follow-ups' && (language === 'ar' ? 'مركز المتابعة والتذكيرات' : 'Centre de suivi')}
          </h1>
          <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-1">{t.demoBadge}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setConModalOpen(true)}
            className="btn-luxury-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'استشارة جديدة' : 'Nouvelle consultation'}</span>
          </button>
          <button
            type="button"
            onClick={() => setFuModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#32103F] to-[#8739A5] border border-[#CFA6E8]/30 text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'تذكير متابعة' : 'Nouveau suivi'}</span>
          </button>
        </div>
      </div>

      {/* Clinical Responsibility Notice */}
      <div className="p-4 rounded-2xl bg-[#8739A5]/10 dark:bg-[#8739A5]/18 border border-[#8739A5]/25 dark:border-[#CFA6E8]/25 flex items-start gap-3 text-xs text-[#4C295F] dark:text-[#E5CCF4] backdrop-blur-md">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#8739A5] dark:text-[#CFA6E8]" />
        <span>
          {language === 'ar'
            ? 'ضابط مهني: لا تقوم المنصة بتشخيص المرضى تلقائياً أبداً. جميع التشخيصات والملاحظات وخطط المتابعة تُدخل وتُعتمد يدوياً من طرف الدكتورة زهرة بلحسين فقط.'
            : 'Règle clinique : la plateforme n’établit jamais de diagnostic automatique. Toutes les notes et décisions cliniques sont saisies et validées uniquement par le médecin.'}
        </span>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] self-start w-fit backdrop-blur-md">
        {([
          ['medical-records', language === 'ar' ? 'الملفات الطبية' : 'Dossiers'],
          ['consultations', language === 'ar' ? 'الاستشارات' : 'Consultations'],
          ['diagnoses', language === 'ar' ? 'التشخيصات' : 'Diagnostics'],
          ['follow-ups', language === 'ar' ? 'المتابعة' : 'Suivis'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === key
                ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white shadow-md'
                : 'text-[#5E7083] dark:text-[#96A9BC] hover:text-[#142A35] dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* MEDICAL RECORDS / CONSULTATIONS */}
      {(tab === 'medical-records' || tab === 'consultations') && (
        <div className="space-y-4">
          {state.consultations
            .slice()
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((c) => (
              <div
                key={c.id}
                className="luxury-card-hover p-5 sm:p-6 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#142A35] dark:text-white">{patientNameOf(c.patientId)}</h3>
                    <p className="text-xs font-mono text-[#6C7F91] dark:text-[#8498AC] tabular-nums mt-0.5">
                      {c.date} · {c.time} · {c.durationMinutes} min
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#087F83]/12 dark:bg-[#20D9D0]/12 border border-[#20D9D0]/25 text-xs font-semibold text-[#087F83] dark:text-[#20D9D0] self-start sm:self-center">
                    {c.completed ? (language === 'ar' ? 'مكتملة' : 'Terminée') : (language === 'ar' ? 'قيد المتابعة' : 'En cours')}
                  </span>
                </div>
                <p className="text-sm text-[#4C6073] dark:text-[#C8D6E2] leading-relaxed">{c.clinicalNotes}</p>
                {c.observations && (
                  <p className="text-xs text-[#5E7083] dark:text-[#96A9BC]">
                    <strong className="text-[#142A35] dark:text-white">{language === 'ar' ? 'الملاحظات:' : 'Observations :'}</strong> {c.observations}
                  </p>
                )}
                {c.diagnosis && (
                  <div className="p-3.5 rounded-xl bg-[#F4F0F7]/80 dark:bg-[#10182B] border border-[#D8CCE2] dark:border-[#CFA6E8]/20 text-xs">
                    <span className="font-bold text-[#612C7A] dark:text-[#CFA6E8]">
                      {language === 'ar' ? 'التشخيص المعتمد من الدكتورة:' : 'Diagnostic validé par le médecin :'}
                    </span>{' '}
                    {c.diagnosis}
                  </div>
                )}
                {c.followUpPlan && (
                  <p className="text-xs text-[#087F83] dark:text-[#20D9D0] font-medium">
                    <strong>{language === 'ar' ? 'خطة المتابعة:' : 'Plan de suivi :'}</strong> {c.followUpPlan}
                    {c.nextVisitDate ? ` (${language === 'ar' ? 'الزيارة القادمة:' : 'Prochaine visite :'} ${c.nextVisitDate})` : ''}
                  </p>
                )}
              </div>
            ))}
        </div>
      )}

      {/* DIAGNOSES */}
      {tab === 'diagnoses' && (
        <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F0F7]/90 dark:bg-[#10182B] border-b border-[#D8CCE2] dark:border-white/[0.07] text-xs text-[#5E7083] dark:text-[#8CA0B4]">
                <tr>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'المريض' : 'Patient'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'التشخيص السريري' : 'Diagnostic'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الاعتماد' : 'Validation'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DAF0] dark:divide-white/[0.06]">
                {state.consultations
                  .filter((c) => Boolean(c.diagnosis))
                  .map((c) => (
                    <tr key={c.id} className="hover:bg-[#F4F0F7]/65 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3.5 font-bold text-[#142A35] dark:text-white">{patientNameOf(c.patientId)}</td>
                      <td className="px-4 py-3.5 text-xs text-[#4C6073] dark:text-[#B6C5D1]">{c.diagnosis}</td>
                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums">{c.date}</td>
                      <td className="px-4 py-3.5 text-xs font-bold text-[#087F83] dark:text-[#20D9D0]">
                        {c.diagnosisApprovedByDoctor ? (language === 'ar' ? 'معتمد يدوياً' : 'Validé') : '—'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FOLLOW-UPS */}
      {tab === 'follow-ups' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-rose-400/25 p-6 space-y-4">
            <h2 className="text-base font-bold text-rose-600 dark:text-rose-300 inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>
                {language === 'ar' ? 'متابعات متأخرة' : 'Suivis en retard'} ({groupedFollowUps.overdue.length})
              </span>
            </h2>
            <div className="space-y-3">
              {groupedFollowUps.overdue.map((f) => (
                <div key={f.id} className="p-4 rounded-2xl bg-rose-500/8 dark:bg-rose-950/30 border border-rose-400/25 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#142A35] dark:text-white">{f.title}</p>
                      <p className="text-xs text-[#5E7083] dark:text-[#B6C5D1]">
                        {patientNameOf(f.patientId)} · <span className="font-mono tabular-nums">{f.dueDate}</span>
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => updateFollowUp(f.id, { completed: true })}
                        className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/15 transition-colors cursor-pointer"
                        title={language === 'ar' ? 'إتمام' : 'Terminer'}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFollowUp(f.id)}
                        className="p-1.5 rounded-lg text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#4C6073] dark:text-[#CBD9E6]">{f.description}</p>
                </div>
              ))}
              {groupedFollowUps.overdue.length === 0 && (
                <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] py-4">{language === 'ar' ? 'لا توجد متابعات متأخرة.' : 'Aucun suivi en retard.'}</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#087F83] dark:text-[#20D9D0] inline-flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>
                {language === 'ar' ? 'متابعات قادمة ومهام' : 'Suivis à venir'} ({groupedFollowUps.upcoming.length})
              </span>
            </h2>
            <div className="space-y-3">
              {groupedFollowUps.upcoming.map((f) => (
                <div key={f.id} className="p-4 rounded-2xl bg-[#F4F0F7]/75 dark:bg-[#10182B]/90 border border-[#E2D6EC] dark:border-white/[0.07] space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#142A35] dark:text-white">{f.title}</p>
                      <p className="text-xs text-[#5E7083] dark:text-[#96A9BC]">
                        {patientNameOf(f.patientId)} · <span className="font-mono tabular-nums">{f.dueDate}</span>
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => updateFollowUp(f.id, { completed: true })}
                        className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/15 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFollowUp(f.id)}
                        className="p-1.5 rounded-lg text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#4C6073] dark:text-[#CBD9E6]">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* New Consultation Modal */}
      {conModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setConModalOpen(false)} />
          <form
            onSubmit={handleSaveConsultation}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-[#D8CCE2] dark:border-white/[0.12] p-6 sm:p-7 space-y-4 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#142A35] dark:text-white">
                {language === 'ar' ? 'تسجيل استشارة سريرية' : 'Nouvelle consultation'}
              </h3>
              <button type="button" onClick={() => setConModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F0F7] dark:hover:bg-white/[0.08] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select value={conForm.patientId} onChange={(e) => setConForm({ ...conForm, patientId: e.target.value })} className={inputCls}>
              {state.patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={conForm.date} onChange={(e) => setConForm({ ...conForm, date: e.target.value })} className={inputCls} />
              <input type="time" value={conForm.time} onChange={(e) => setConForm({ ...conForm, time: e.target.value })} className={inputCls} />
            </div>
            <textarea required rows={3} value={conForm.clinicalNotes} onChange={(e) => setConForm({ ...conForm, clinicalNotes: e.target.value })} placeholder={language === 'ar' ? 'الملاحظات المهنية للجلسة...' : 'Notes cliniques de la séance...'} className={inputCls} />
            <input type="text" value={conForm.diagnosis} onChange={(e) => setConForm({ ...conForm, diagnosis: e.target.value })} placeholder={language === 'ar' ? 'التشخيص المعتمد يدوياً (اختياري)' : 'Diagnostic validé manuellement (optionnel)'} className={inputCls} />
            <input type="text" value={conForm.followUpPlan} onChange={(e) => setConForm({ ...conForm, followUpPlan: e.target.value })} placeholder={language === 'ar' ? 'خطة المتابعة' : 'Plan de suivi'} className={inputCls} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">
                {t.cancel}
              </button>
              <button type="submit" className="btn-luxury-primary px-5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Follow-up Modal */}
      {fuModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setFuModalOpen(false)} />
          <form
            onSubmit={handleSaveFollowUp}
            className="relative w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-[#D8CCE2] dark:border-white/[0.12] p-6 sm:p-7 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-[#142A35] dark:text-white">
              {language === 'ar' ? 'إضافة تذكير متابعة' : 'Nouveau rappel de suivi'}
            </h3>
            <select value={fuForm.patientId} onChange={(e) => setFuForm({ ...fuForm, patientId: e.target.value })} className={inputCls}>
              {state.patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                </option>
              ))}
            </select>
            <input required type="text" value={fuForm.title} onChange={(e) => setFuForm({ ...fuForm, title: e.target.value })} placeholder={language === 'ar' ? 'عنوان التذكير' : 'Titre du rappel'} className={inputCls} />
            <textarea rows={2} value={fuForm.description} onChange={(e) => setFuForm({ ...fuForm, description: e.target.value })} placeholder={language === 'ar' ? 'تفاصيل التذكير' : 'Description'} className={inputCls} />
            <input type="date" value={fuForm.dueDate} onChange={(e) => setFuForm({ ...fuForm, dueDate: e.target.value })} className={inputCls} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setFuModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">
                {t.cancel}
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#32103F] to-[#8739A5] border border-[#CFA6E8]/25 text-white text-xs font-bold cursor-pointer">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
