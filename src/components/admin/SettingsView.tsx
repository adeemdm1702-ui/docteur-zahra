import React, { useState } from 'react';
import { Moon, RotateCcw, Save, Sun, ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { formatCurrency, UI_TEXT } from '../../data/i18n';

export const SettingsView: React.FC = () => {
  const {
    state,
    language,
    theme,
    setLanguage,
    setTheme,
    updateSettings,
    updateService,
    resetDemoData,
  } = useClinic();
  const t = UI_TEXT[language];

  const [form, setForm] = useState({
    doctorName: state.settings.doctorName,
    clinicName: state.settings.clinicName,
    phone: state.settings.phone,
    whatsapp: state.settings.whatsapp,
    email: state.settings.email,
    facebookPageUrl: state.settings.facebookPageUrl,
    remoteConsultationsEnabled: state.settings.remoteConsultationsEnabled,
    defaultDurationMinutes: state.settings.defaultDurationMinutes,
    dateFormat: state.settings.dateFormat,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      doctorName: form.doctorName.trim(),
      clinicName: form.clinicName.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim(),
      email: form.email.trim(),
      facebookPageUrl: form.facebookPageUrl.trim(),
      remoteConsultationsEnabled: form.remoteConsultationsEnabled,
      defaultDurationMinutes: Number(form.defaultDurationMinutes) || 50,
      dateFormat: form.dateFormat,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#10182B] text-[#142A35] dark:text-white text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 transition-all';

  return (
    <div className="space-y-7 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
          {language === 'ar' ? 'إعدادات العيادة والمنصة' : 'Paramètres du cabinet'}
        </h1>
        <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-1">{t.demoBadge}</p>
      </div>

      {savedNotice && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/12 border border-emerald-400/35 text-xs font-semibold text-emerald-700 dark:text-emerald-200">
          {language === 'ar'
            ? 'تم حفظ الإعدادات وتطبيقها مباشرة على الموقع العام ولوحة التحكم.'
            : 'Paramètres enregistrés et appliqués.'}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6 space-y-5"
      >
        <h2 className="text-base font-bold text-[#142A35] dark:text-white">
          {language === 'ar' ? 'بيانات العيادة والتواصل' : 'Identité & contact'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] mb-1.5">
              {language === 'ar' ? 'اسم العيادة' : 'Nom du cabinet'}
            </label>
            <input type="text" value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] mb-1.5">
              {language === 'ar' ? 'اسم الدكتورة' : 'Nom du médecin'}
            </label>
            <input type="text" value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] mb-1.5">
              {language === 'ar' ? 'رقم الهاتف' : 'Téléphone'}
            </label>
            <input type="text" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`${inputCls} font-mono tabular-nums`} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] mb-1.5">
              {language === 'ar' ? 'رقم واتساب' : 'WhatsApp'}
            </label>
            <input type="text" dir="ltr" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={`${inputCls} font-mono tabular-nums`} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] mb-1.5">
              {language === 'ar' ? 'البريد الإلكتروني الرسمي' : 'Email officiel'}
            </label>
            <input type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] mb-1.5">
              {language === 'ar'
                ? 'رابط صفحة فيسبوك / ماسنجر (اختياري — اتركيه فارغاً إذا لم يُضف بعد)'
                : 'URL Page Facebook / Messenger (configurable)'}
            </label>
            <input type="url" dir="ltr" value={form.facebookPageUrl} onChange={(e) => setForm({ ...form, facebookPageUrl: e.target.value })} placeholder="https://www.facebook.com/..." className={inputCls} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E2D6EC] dark:border-white/[0.07]">
          <label className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F4F0F7]/75 dark:bg-[#10182B] border border-[#D8CCE2] dark:border-white/[0.08] cursor-pointer">
            <span className="text-xs font-semibold">
              {language === 'ar' ? 'تفعيل الاستشارات عن بُعد في نموذج الحجز' : 'Activer la consultation à distance'}
            </span>
            <input
              type="checkbox"
              checked={form.remoteConsultationsEnabled}
              onChange={(e) => setForm({ ...form, remoteConsultationsEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#087F83]"
            />
          </label>
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC] shrink-0">
              {language === 'ar' ? 'صيغة التاريخ' : 'Format date'}
            </label>
            <select
              value={form.dateFormat}
              onChange={(e) => setForm({ ...form, dateFormat: e.target.value as 'DD/MM/YYYY' | 'YYYY-MM-DD' })}
              className="flex-1 px-3 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#10182B] text-xs"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="btn-luxury-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{t.save}</span>
          </button>
        </div>
      </form>

      {/* Appearance & Language */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#142A35] dark:text-white">
            {language === 'ar' ? 'اللغة والمظهر' : 'Langue et thème'}
          </h2>
          <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] mt-1">
            {language === 'ar'
              ? 'تبديل فوري بين العربية (RTL) والفرنسية (LTR) والوضع الداكن/الفاتح.'
              : 'Basculez entre Arabe (RTL), Français (LTR) et thème clair/sombre.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage('ar')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              language === 'ar'
                ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white border-transparent shadow-md'
                : 'border-[#D8CCE2] dark:border-white/[0.12] bg-[#F4F0F7]/70 dark:bg-[#10182B]'
            }`}
          >
            العربية
          </button>
          <button
            type="button"
            onClick={() => setLanguage('fr')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              language === 'fr'
                ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white border-transparent shadow-md'
                : 'border-[#D8CCE2] dark:border-white/[0.12] bg-[#F4F0F7]/70 dark:bg-[#10182B]'
            }`}
          >
            Français
          </button>
          <button
            type="button"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] bg-[#F4F0F7]/70 dark:bg-[#10182B] hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-[#612C7A]" />
            ) : (
              <Sun className="w-4 h-4 text-[#20D9D0]" />
            )}
          </button>
        </div>
      </div>

      {/* Service pricing quick editor */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6 space-y-4">
        <h2 className="text-base font-bold text-[#142A35] dark:text-white">
          {language === 'ar' ? 'أسعار ومدد الخدمات' : 'Tarifs et durées des services'}
        </h2>
        <div className="divide-y divide-[#E2D6EC] dark:divide-white/[0.06]">
          {state.services.map((srv) => (
            <div key={srv.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#142A35] dark:text-white">{srv.title[language]}</span>
              <div className="flex items-center gap-2 text-xs">
                <input
                  type="number"
                  value={srv.durationMinutes}
                  onChange={(e) => updateService(srv.id, { durationMinutes: Number(e.target.value) || 50 })}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#10182B] font-mono tabular-nums"
                />
                <span className="text-[#6C7F91] dark:text-[#8498AC]">min</span>
                <input
                  type="number"
                  value={srv.priceDzd}
                  onChange={(e) => updateService(srv.id, { priceDzd: Number(e.target.value) || 0 })}
                  className="w-24 px-2.5 py-1.5 rounded-lg border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#10182B] font-mono tabular-nums"
                />
                <span className="text-[#087F83] dark:text-[#20D9D0] font-semibold w-16">
                  {formatCurrency(srv.priceDzd, language).split(' ')[1]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit log & Reset demo data */}
      <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#8739A5] dark:text-[#CFA6E8]" />
            <h2 className="text-base font-bold text-[#142A35] dark:text-white">
              {language === 'ar' ? 'سجل التدقيق وإعادة ضبط العرض التجريبي' : 'Journal d’audit & réinitialisation'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-400/40 bg-rose-500/8 text-rose-600 dark:text-rose-300 text-xs font-bold hover:bg-rose-500/18 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetDemo}</span>
          </button>
        </div>
        <div className="max-h-52 overflow-y-auto divide-y divide-[#E2D6EC] dark:divide-white/[0.06] text-xs">
          {state.auditLogs.slice(0, 12).map((log) => (
            <div key={log.id} className="py-2.5 flex justify-between gap-3">
              <span>
                {log.action} · <span className="text-[#6C7F91] dark:text-[#8498AC]">{log.entity}</span>
              </span>
              <span className="font-mono text-[#087F83] dark:text-[#20D9D0] tabular-nums shrink-0">
                {log.timestamp.slice(11, 16)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
