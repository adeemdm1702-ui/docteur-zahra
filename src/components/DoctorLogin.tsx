import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Lock, ShieldAlert, Mail, KeyRound, Sparkles } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { DoseLogo3D } from './DoseLogo3D';
import { UI_TEXT } from '../data/i18n';

export const DoctorLogin: React.FC = () => {
  const { language, setLanguage, setViewMode, loginDemo, state } = useClinic();
  const t = UI_TEXT[language];
  const isRtl = language === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState(state.settings.email);
  const [passcode, setPasscode] = useState('••••••••');
  const [infoNotice, setInfoNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginDemo();
  };

  return (
    <div className="relative min-h-screen bg-[#090D19] text-white flex flex-col lg:flex-row overflow-hidden">
      {/* Volumetric Ambient Light Fields */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 start-[-120px] w-[520px] h-[520px] rounded-full bg-[#087F83]/22 blur-[140px] animate-aura-breath" />
        <div className="absolute bottom-[-160px] end-[-100px] w-[580px] h-[580px] rounded-full bg-[#8739A5]/22 blur-[150px] animate-aura-breath" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(32,217,208,0.06),transparent_55%)]" />
      </div>

      {/* Left Luxury Brand Showcase */}
      <div className="relative lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-between bg-gradient-to-br from-[#090D19] via-[#10182B]/90 to-[#32103F]/80 border-b lg:border-b-0 lg:border-e border-white/[0.08]">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setViewMode('public')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-[#DCE5EC] hover:text-white transition-all cursor-pointer backdrop-blur-md"
          >
            <BackIcon className="w-4 h-4" />
            <span>{t.backToSite}</span>
          </button>
          <button
            type="button"
            onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
            className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-[#DCE5EC] hover:text-white transition-all cursor-pointer backdrop-blur-md"
          >
            {language === 'ar' ? 'Français' : 'العربية'}
          </button>
        </div>

        <div className="relative z-10 my-10 flex flex-col items-center lg:items-start text-center lg:text-start space-y-6 max-w-lg mx-auto lg:mx-0">
          {/* Luminous 3D Emblem Pedestal */}
          <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-3xl bg-[#10182B]/70 border border-white/[0.12] shadow-[0_24px_80px_-20px_rgba(32,217,208,0.28)] overflow-hidden backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#087F83]/15 via-transparent to-[#8739A5]/20" />
            <DoseLogo3D compact className="w-full h-full" theme="dark" />
          </div>

          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#20D9D0] tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dose d&apos;espoir · {t.locationShort}</span>
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white via-[#DCE5EC] to-[#CFA6E8] bg-clip-text text-transparent">
              {language === 'ar'
                ? 'بوابة إدارة عيادة Dose d’espoir'
                : 'Espace d’administration Dose d’espoir'}
            </h1>
            <p className="text-sm sm:text-base text-[#B6C5D1] leading-relaxed">
              {language === 'ar'
                ? 'نظام خاص ومصمم حصرياً للدكتورة زهرة بلحسين لإدارة المواعيد، ملفات المرضى، الاستشارات، المتابعة، والمالية.'
                : 'Espace privé conçu pour le Dr. Zahra Belhocine afin de gérer rendez-vous, patients, consultations, suivis et finances.'}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#8FA2B2] pt-6 border-t border-white/[0.06]">
          <span>{state.settings.doctorName}</span>
          <span className="font-mono text-[#20D9D0]/80">{state.settings.phone}</span>
        </div>
      </div>

      {/* Right Glassmorphic Login Form */}
      <div className="relative z-10 lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md rounded-3xl bg-[#10182B]/80 backdrop-blur-2xl border border-white/[0.1] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)] p-7 sm:p-9 space-y-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8739A5]/20 border border-[#CFA6E8]/25 text-xs font-semibold text-[#CFA6E8]">
              <Lock className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'دخول خاص · وضع العرض التجريبي' : 'Accès privé · Mode démo'}</span>
            </div>
            <h2 className="mt-4 text-2xl sm:text-[26px] font-bold text-white tracking-tight">
              {language === 'ar' ? 'تسجيل دخول الدكتورة' : 'Connexion du médecin'}
            </h2>
            <p className="mt-2 text-sm text-[#9FB2C2] leading-relaxed">
              {language === 'ar'
                ? 'لغرض العرض التجريبي التفاعلي، لا يتم استخدام بيانات اعتماد حقيقية أو قاعدة بيانات طبية فعلية.'
                : 'Pour cette démonstration interactive, aucune authentification de production ni donnée réelle n’est utilisée.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#C6D4E0]">
                {language === 'ar' ? 'البريد الإلكتروني المهني (عرض تجريبي)' : 'Email professionnel (démo)'}
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-[#7E94A8] group-focus-within:text-[#20D9D0] transition-colors absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full ps-10 pe-4 py-3 rounded-xl border border-white/[0.1] bg-[#151E32]/90 text-white placeholder-[#6D8194] text-sm focus:outline-none focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/25 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#C6D4E0]">
                {language === 'ar' ? 'رمز الدخول (محاكاة للعرض)' : 'Mot de passe (simulation démo)'}
              </label>
              <div className="relative group">
                <KeyRound className="w-4 h-4 text-[#7E94A8] group-focus-within:text-[#20D9D0] transition-colors absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  type="password"
                  dir="ltr"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full ps-10 pe-4 py-3 rounded-xl border border-white/[0.1] bg-[#151E32]/90 text-white placeholder-[#6D8194] text-sm focus:outline-none focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/25 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-luxury-primary w-full py-3.5 px-6 rounded-xl text-white text-sm font-bold cursor-pointer mt-2"
            >
              {language === 'ar' ? 'الدخول إلى مركز القيادة (تجريبي)' : 'Accéder au tableau de bord (démo)'}
            </button>
          </form>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-start gap-3 text-xs text-amber-200/95 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
            <div>
              <p className="font-semibold text-amber-200 mb-0.5">
                {language === 'ar' ? 'ملاحظة معمارية وأمنية' : 'Note de sécurité et d’architecture'}
              </p>
              <p className="text-amber-100/80">
                {language === 'ar'
                  ? 'التغييرات محفوظة محلياً داخل المتصفح فقط لأغراض العرض. عند النشر الفعلي للعيادة يجب ربط البوابة بمصادقة خادم حقيقية، قاعدة بيانات مشفرة، وصلاحيات وصول محمية.'
                  : 'Les données sont stockées localement dans le navigateur pour cette démo. En production, une authentification serveur sécurisée et une base de données chiffrée sont requises.'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setInfoNotice((v) => !v)}
              className="text-xs font-semibold text-[#20D9D0] hover:text-[#CFA6E8] transition-colors cursor-pointer"
            >
              {language === 'ar' ? 'ماذا يتضمن الوضع التجريبي؟' : 'Que contient le mode démonstration ?'}
            </button>
            {infoNotice && (
              <p className="text-xs text-[#9FB2C2] leading-relaxed p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                {language === 'ar'
                  ? '12 ملف مريض وهمي، 8 طلبات مواعيد قيد الانتظار، 6 مواعيد مؤكدة، استشارات وتشخيصات تجريبية، خطط متابعة، مداخيل ومصاريف بالدينار الجزائري، وتحليلات تفاعلية.'
                  : '12 patients fictifs, 8 demandes en attente, 6 rendez-vous confirmés, consultations et diagnostics fictifs, suivis, revenus/dépenses en DZD et analytique interactive.'}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
