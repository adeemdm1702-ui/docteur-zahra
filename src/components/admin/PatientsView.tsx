import React, { useMemo, useState } from 'react';
import {
  Archive,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  X,
  Edit3,
  User,
  FileText,
  Wallet,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { formatCurrency, formatDateDisplay, PAYMENT_STATUS_LABELS, STATUS_LABELS, UI_TEXT } from '../../data/i18n';
import { Patient } from '../../types/clinic';

export const PatientsView: React.FC = () => {
  const { state, language, addPatient, updatePatient, archivePatient, deletePatient } = useClinic();
  const t = UI_TEXT[language];

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<'personal' | 'medical' | 'financial'>('personal');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    age: '',
    city: 'تيارت',
    initialReason: '',
    consentGiven: true,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.patients.filter((p) => {
      if (filter === 'active' && p.archived) return false;
      if (filter === 'archived' && !p.archived) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.initialReason.toLowerCase().includes(q)
      );
    });
  }, [state.patients, query, filter]);

  const selectedPatient = useMemo(
    () => state.patients.find((p) => p.id === selectedId) || null,
    [state.patients, selectedId]
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ fullName: '', phone: '', email: '', age: '', city: language === 'ar' ? 'تيارت' : 'Tiaret', initialReason: '', consentGiven: true });
    setFormOpen(true);
  };

  const openEdit = (p: Patient) => {
    setEditing(p);
    setForm({
      fullName: p.fullName,
      phone: p.phone,
      email: p.email || '',
      age: p.age ? String(p.age) : '',
      city: p.city || '',
      initialReason: p.initialReason,
      consentGiven: p.consentGiven,
    });
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim()) return;
    if (editing) {
      updatePatient(editing.id, {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        age: form.age ? Number(form.age) : undefined,
        city: form.city.trim() || undefined,
        initialReason: form.initialReason.trim(),
        consentGiven: form.consentGiven,
      });
    } else {
      const created = addPatient({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        age: form.age ? Number(form.age) : undefined,
        city: form.city.trim() || undefined,
        initialReason: form.initialReason.trim() || (language === 'ar' ? 'استشارة أولية' : 'Consultation initiale'),
        consentGiven: form.consentGiven,
      });
      setSelectedId(created.id);
    }
    setFormOpen(false);
  };

  const patientConsultations = selectedPatient
    ? state.consultations.filter((c) => c.patientId === selectedPatient.id).sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const patientAppointments = selectedPatient
    ? state.appointments.filter((a) => a.patientId === selectedPatient.id).sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const patientFollowUps = selectedPatient
    ? state.followUps.filter((f) => f.patientId === selectedPatient.id)
    : [];
  const patientIncomes = selectedPatient
    ? state.incomes.filter((i) => i.patientId === selectedPatient.id)
    : [];
  const patientBalance = patientIncomes.reduce((acc, i) => acc + Math.max(0, i.amountDzd - i.paidAmountDzd), 0);

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#151E32] text-[#142A35] dark:text-white text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 transition-all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {language === 'ar' ? 'إدارة المرضى' : 'Gestion des patients'}
          </h1>
          <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-1">
            {t.demoBadge} · <span className="font-mono text-[#087F83] dark:text-[#20D9D0]">{state.patients.length}</span>{' '}
            {language === 'ar' ? 'ملفاً' : 'dossiers'}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-luxury-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'ar' ? 'إضافة مريض' : 'Ajouter un patient'}</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between no-print">
        <div className="relative flex-1 max-w-md group">
          <Search className="w-4 h-4 text-[#7E94A8] group-focus-within:text-[#20D9D0] transition-colors absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'ar' ? 'ابحث بالاسم، الهاتف، أو الرمز...' : 'Rechercher par nom, téléphone ou code...'}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-white/90 dark:bg-[#151E32]/85 text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 transition-all backdrop-blur-md"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] self-start backdrop-blur-md">
          {([
            ['active', language === 'ar' ? 'النشطون' : 'Actifs'],
            ['archived', language === 'ar' ? 'المؤرشفون' : 'Archivés'],
            ['all', language === 'ar' ? 'الكل' : 'Tous'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filter === key
                  ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white shadow-md'
                  : 'text-[#5E7083] dark:text-[#96A9BC] hover:text-[#142A35] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Table */}
        <div className="xl:col-span-7 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] overflow-hidden no-print">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F0F7]/90 dark:bg-[#10182B] border-b border-[#D8CCE2] dark:border-white/[0.07] text-xs text-[#5E7083] dark:text-[#8CA0B4]">
                <tr>
                  <th className="text-start px-4 py-3.5 font-semibold">{t.fullName}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{t.phone}</th>
                  <th className="text-start px-4 py-3.5 font-semibold hidden sm:table-cell">
                    {language === 'ar' ? 'سبب المتابعة' : 'Motif'}
                  </th>
                  <th className="text-end px-4 py-3.5 font-semibold">{language === 'ar' ? 'إجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DAF0] dark:divide-white/[0.06]">
                {filtered.map((p) => {
                  const active = selectedId === p.id;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => {
                        setSelectedId(p.id);
                        setProfileTab('personal');
                      }}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#087F83]/10 dark:bg-[#20D9D0]/10'
                          : 'hover:bg-[#F4F0F7]/65 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#142A35] dark:text-white">{p.fullName}</p>
                        <p className="text-[11px] font-mono text-[#087F83] dark:text-[#20D9D0] tabular-nums">{p.code}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-mono tabular-nums whitespace-nowrap text-[#4C6073] dark:text-[#B6C5D1]" dir="ltr">
                        {p.phone}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5E7083] dark:text-[#96A9BC] hidden sm:table-cell max-w-[180px] truncate">
                        {p.initialReason}
                      </td>
                      <td className="px-4 py-3.5 text-end whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg text-[#6C7F91] hover:text-[#20D9D0] hover:bg-[#20D9D0]/10 transition-colors cursor-pointer"
                          title={t.edit}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => archivePatient(p.id, !p.archived)}
                          className="p-1.5 rounded-lg text-[#6C7F91] hover:text-[#CFA6E8] hover:bg-[#8739A5]/15 transition-colors cursor-pointer"
                          title={p.archived ? (language === 'ar' ? 'استعادة' : 'Restaurer') : (language === 'ar' ? 'أرشفة' : 'Archiver')}
                        >
                          {p.archived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="p-1.5 rounded-lg text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
                          title={t.delete}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-[#6C7F91] dark:text-[#8498AC]">
                      {t.noResults}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Profile Detail Panel */}
        <div className="xl:col-span-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          {selectedPatient ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold text-[#087F83] dark:text-[#20D9D0] tabular-nums">
                    {selectedPatient.code}
                  </p>
                  <h2 className="text-xl font-extrabold text-[#142A35] dark:text-white mt-0.5">
                    {selectedPatient.fullName}
                  </h2>
                  <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] mt-1">
                    {formatDateDisplay(selectedPatient.registrationDate, state.settings.dateFormat)}
                    {selectedPatient.city ? ` · ${selectedPatient.city}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] bg-[#F4F0F7]/70 dark:bg-[#10182B] text-xs font-semibold hover:border-[#20D9D0]/50 transition-colors cursor-pointer no-print"
                >
                  <Printer className="w-3.5 h-3.5 text-[#087F83] dark:text-[#20D9D0]" />
                  <span>{t.printReport}</span>
                </button>
              </div>

              {/* Distinct Profile Sub-tabs */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F0F7] dark:bg-[#10182B] border border-[#E2D6EC] dark:border-white/[0.07] no-print">
                {[
                  { key: 'personal', label: language === 'ar' ? 'شخصية' : 'Personnel', icon: User },
                  { key: 'medical', label: language === 'ar' ? 'سريرية' : 'Médical', icon: FileText },
                  { key: 'financial', label: language === 'ar' ? 'مالية' : 'Finances', icon: Wallet },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setProfileTab(tab.key as typeof profileTab)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        profileTab === tab.key
                          ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white shadow-sm'
                          : 'text-[#5E7083] dark:text-[#96A9BC] hover:text-[#142A35] dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {profileTab === 'personal' && (
                <div className="p-4 rounded-2xl bg-[#F4F0F7]/70 dark:bg-[#10182B]/90 border border-[#E2D6EC] dark:border-white/[0.06] space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-[#E2D6EC] dark:border-white/[0.06]">
                    <span className="text-[#6C7F91] dark:text-[#8498AC]">{t.phone}</span>
                    <span className="font-mono font-semibold tabular-nums" dir="ltr">{selectedPatient.phone}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E2D6EC] dark:border-white/[0.06]">
                    <span className="text-[#6C7F91] dark:text-[#8498AC]">{language === 'ar' ? 'السن' : 'Âge'}</span>
                    <span className="font-semibold tabular-nums">{selectedPatient.age ?? '—'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[#E2D6EC] dark:border-white/[0.06]">
                    <span className="text-[#6C7F91] dark:text-[#8498AC]">{language === 'ar' ? 'الموافقة والخصوصية' : 'Consentement'}</span>
                    <span className="font-semibold text-[#087F83] dark:text-[#20D9D0]">
                      {selectedPatient.consentGiven ? (language === 'ar' ? 'ممنوحة' : 'Accordé') : (language === 'ar' ? 'معلقة' : 'En attente')}
                    </span>
                  </div>
                  <div className="pt-1">
                    <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] mb-1">{language === 'ar' ? 'سبب المتابعة الأولي' : 'Motif initial'}</p>
                    <p className="text-sm font-medium text-[#142A35] dark:text-white leading-relaxed">{selectedPatient.initialReason}</p>
                  </div>
                </div>
              )}

              {profileTab === 'medical' && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#612C7A] dark:text-[#CFA6E8]">
                    {language === 'ar' ? 'خط رحلة المريض السريري (بيانات تجريبية سرية)' : 'Chronologie clinique du patient (données fictives)'}
                  </p>
                  {patientConsultations.length === 0 && patientAppointments.length === 0 && (
                    <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] py-4">{language === 'ar' ? 'لا توجد جلسات مسجلة بعد.' : 'Aucune consultation enregistrée.'}</p>
                  )}
                  <div className="space-y-3">
                    {patientConsultations.map((c) => (
                      <div key={c.id} className="p-4 rounded-2xl bg-[#F4F0F7]/70 dark:bg-[#10182B]/90 border border-[#E2D6EC] dark:border-white/[0.07] space-y-1.5 text-xs">
                        <div className="flex justify-between font-bold">
                          <span className="text-[#142A35] dark:text-white">{language === 'ar' ? 'استشارة مكتملة' : 'Consultation'}</span>
                          <span className="font-mono tabular-nums text-[#087F83] dark:text-[#20D9D0]">{c.date}</span>
                        </div>
                        {c.diagnosis && (
                          <p className="font-semibold text-[#612C7A] dark:text-[#CFA6E8]">{c.diagnosis}</p>
                        )}
                        <p className="text-[#4C6073] dark:text-[#B6C5D1] leading-relaxed">{c.clinicalNotes}</p>
                        {c.followUpPlan && (
                          <p className="text-[#087F83] dark:text-[#20D9D0] pt-1 font-medium">
                            {language === 'ar' ? 'خطة المتابعة:' : 'Suivi :'} {c.followUpPlan}
                          </p>
                        )}
                      </div>
                    ))}
                    {patientAppointments.slice(0, 4).map((a) => (
                      <div key={a.id} className="flex justify-between items-center py-2 border-b border-[#E2D6EC] dark:border-white/[0.06] text-xs">
                        <span className="font-medium">{a.serviceLabel}</span>
                        <span className="font-mono tabular-nums text-[#6C7F91] dark:text-[#8498AC]">
                          {a.date} · {STATUS_LABELS[a.status][language]}
                        </span>
                      </div>
                    ))}
                    {patientFollowUps.length > 0 && (
                      <div className="pt-2">
                        <p className="text-xs font-bold mb-2 text-[#142A35] dark:text-white">
                          {language === 'ar' ? 'تذكيرات المتابعة' : 'Rappels de suivi'}
                        </p>
                        {patientFollowUps.map((f) => (
                          <p key={f.id} className="text-xs text-[#4C6073] dark:text-[#B6C5D1] py-1">
                            • {f.title} ({f.dueDate})
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {profileTab === 'financial' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#F4F0F7] to-white dark:from-[#10182B] dark:to-[#1D1530] border border-[#D8CCE2] dark:border-white/[0.08] flex justify-between items-center">
                    <span className="text-xs font-semibold text-[#6C7F91] dark:text-[#96A9BC]">
                      {language === 'ar' ? 'الرصيد المتبقي' : 'Solde restant'}
                    </span>
                    <span className={`text-xl font-extrabold tabular-nums ${patientBalance > 0 ? 'text-rose-500 dark:text-rose-300' : 'text-emerald-600 dark:text-emerald-300'}`}>
                      {formatCurrency(patientBalance, language)}
                    </span>
                  </div>
                  <div className="divide-y divide-[#E2D6EC] dark:divide-white/[0.06]">
                    {patientIncomes.map((inc) => (
                      <div key={inc.id} className="py-3 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-mono font-bold text-[#142A35] dark:text-white">{inc.reference}</p>
                          <p className="text-[#6C7F91] dark:text-[#8498AC] tabular-nums">{inc.date}</p>
                        </div>
                        <div className="text-end">
                          <p className="font-bold tabular-nums">{formatCurrency(inc.paidAmountDzd, language)}</p>
                          <p className={PAYMENT_STATUS_LABELS[inc.status].colorClass}>
                            {PAYMENT_STATUS_LABELS[inc.status][language]}
                          </p>
                        </div>
                      </div>
                    ))}
                    {patientIncomes.length === 0 && (
                      <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] py-4">{language === 'ar' ? 'لا توجد دفعات مسجلة.' : 'Aucun paiement enregistré.'}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-[#6C7F91] dark:text-[#8498AC] space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F4F0F7] dark:bg-[#10182B] border border-[#D8CCE2] dark:border-white/[0.08] flex items-center justify-center">
                <User className="w-6 h-6 text-[#087F83] dark:text-[#20D9D0] opacity-70" />
              </div>
              <p>
                {language === 'ar'
                  ? 'اختر مريضاً من القائمة لعرض ملفه الكامل وتاريخه العلاجي.'
                  : 'Sélectionnez un patient pour afficher son dossier complet.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setFormOpen(false)} />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-[#D8CCE2] dark:border-white/[0.12] p-6 sm:p-7 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#142A35] dark:text-white">
                {editing ? (language === 'ar' ? 'تعديل ملف مريض' : 'Modifier le patient') : (language === 'ar' ? 'إضافة مريض جديد' : 'Nouveau patient')}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F0F7] dark:hover:bg-white/[0.08] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input required type="text" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder={t.fullName} className={inputCls} />
            <div className="grid grid-cols-2 gap-3">
              <input required type="tel" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t.phone} className={`${inputCls} tabular-nums`} />
              <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder={language === 'ar' ? 'السن' : 'Âge'} className={`${inputCls} tabular-nums`} />
            </div>
            <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder={language === 'ar' ? 'المدينة / البلدية' : 'Ville'} className={inputCls} />
            <input type="text" value={form.initialReason} onChange={(e) => setForm({ ...form, initialReason: e.target.value })} placeholder={language === 'ar' ? 'سبب المتابعة الأولي' : 'Motif initial'} className={inputCls} />
            <label className="flex items-center gap-2 text-xs text-[#4C6073] dark:text-[#B6C5D1]">
              <input
                type="checkbox"
                checked={form.consentGiven}
                onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
                className="accent-[#087F83]"
              />
              <span>{language === 'ar' ? 'موافقة المريض على حفظ الملف الإداري' : 'Consentement administratif obtenu'}</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-sm font-medium cursor-pointer">
                {t.cancel}
              </button>
              <button type="submit" className="btn-luxury-primary px-5 py-2 rounded-xl text-white text-sm font-bold cursor-pointer">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Modal with retention note */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setConfirmDeleteId(null)} />
          <div className="relative w-full max-w-sm rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-rose-400/30 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-rose-600 dark:text-rose-300">
              {language === 'ar' ? 'تأكيد حذف ملف المريض' : 'Confirmer la suppression'}
            </h3>
            <p className="text-xs text-[#4C6073] dark:text-[#B6C5D1] leading-relaxed">
              {language === 'ar'
                ? 'سيؤدي الحذف إلى إزالة الملف التجريبي والسجلات المرتبطة به. في بيئة الإنتاج يُنصح باستخدام الأرشفة بدلاً من الحذف التام.'
                : 'Cette action supprime le dossier fictif et les notes associées. En production, l’archivage est recommandé.'}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePatient(confirmDeleteId);
                  if (selectedId === confirmDeleteId) setSelectedId(null);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                {t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
