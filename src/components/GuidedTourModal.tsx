import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CalendarClock,
  Users,
  Wallet,
  ClipboardList,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { LogoMark } from './DoseLogo3D';
import { UI_TEXT } from '../data/i18n';
import { AdminSection } from '../types/clinic';

export const GuidedTourModal: React.FC = () => {
  const { tourOpen, dismissTour, language, setActiveAdminSection } = useClinic();
  const t = UI_TEXT[language];
  const isRtl = language === 'ar';
  const [step, setStep] = useState(0);

  const stops: Array<{
    section: AdminSection;
    icon: React.FC<{ className?: string }>;
    title: string;
    desc: string;
    accent: string;
  }> =
    language === 'ar'
      ? [
          {
            section: 'dashboard',
            icon: LayoutDashboard,
            title: 'مركز القيادة الذكي',
            desc: 'نظرة فورية على مواعيد اليوم، الطلبات المعلقة، المؤشرات المالية، وأولويات المتابعة في مكان واحد.',
            accent: 'from-[#087F83] to-[#20D9D0]',
          },
          {
            section: 'appointments',
            icon: CalendarClock,
            title: 'إدارة المواعيد ومنع التعارض',
            desc: 'راجعي طلبات الحجز الواردة من الموقع أو واتساب، وأكدي أو أعيدي جدولة المواعيد مع منع تضارب الأوقات تلقائياً.',
            accent: 'from-[#8739A5] to-[#CFA6E8]',
          },
          {
            section: 'patients',
            icon: Users,
            title: 'ملفات المرضى ورحلة العلاج',
            desc: 'بطاقة شاملة لكل مريض تضم المعلومات الإدارية، التاريخ السريري، خطط المتابعة، الدفعات، مع طباعة تقرير مهني.',
            accent: 'from-[#043B46] to-[#087F83]',
          },
          {
            section: 'consultations',
            icon: ClipboardList,
            title: 'الاستشارات والتشخيصات والمتابعة',
            desc: 'سجّلي ملاحظات الجلسات والتشخيصات المعتمدة منكِ فقط، مع تذكيرات ذكية للمتابعات القادمة والمتأخرة.',
            accent: 'from-[#32103F] to-[#8739A5]',
          },
          {
            section: 'income',
            icon: Wallet,
            title: 'الإدارة المالية والتحليلات بالدينار الجزائري',
            desc: 'تابعي المداخيل والمصاريف والأرباح الصافية، مع رسوم بيانية تفاعلية وتصدير CSV وتقارير جاهزة للطباعة.',
            accent: 'from-[#087F83] to-[#8739A5]',
          },
        ]
      : [
          {
            section: 'dashboard',
            icon: LayoutDashboard,
            title: 'Centre de commande intelligent',
            desc: 'Vue instantanée sur les rendez-vous du jour, les demandes en attente, les finances et vos priorités.',
            accent: 'from-[#087F83] to-[#20D9D0]',
          },
          {
            section: 'appointments',
            icon: CalendarClock,
            title: 'Gestion des rendez-vous sans conflits',
            desc: 'Examinez les demandes web/WhatsApp, confirmez ou reprogrammez avec détection automatique de chevauchement.',
            accent: 'from-[#8739A5] to-[#CFA6E8]',
          },
          {
            section: 'patients',
            icon: Users,
            title: 'Dossiers patients & parcours complet',
            desc: 'Profil unifié avec informations personnelles, historique clinique, paiements et rapport imprimable.',
            accent: 'from-[#043B46] to-[#087F83]',
          },
          {
            section: 'consultations',
            icon: ClipboardList,
            title: 'Consultations, diagnostics & suivis',
            desc: 'Saisissez vos notes et diagnostics validés manuellement, avec rappels de suivi à venir et en retard.',
            accent: 'from-[#32103F] to-[#8739A5]',
          },
          {
            section: 'income',
            icon: Wallet,
            title: 'Finances & analytique en DZD',
            desc: 'Suivez revenus, dépenses et bénéfice net avec graphiques interactifs, export CSV et rapports PDF.',
            accent: 'from-[#087F83] to-[#8739A5]',
          },
        ];

  const handleClose = () => {
    setStep(0);
    dismissTour();
  };

  const currentStop = step > 0 ? stops[step - 1] : null;
  const NextArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <AnimatePresence>
      {tourOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#090D19]/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg rounded-3xl overflow-hidden bg-[#10182B]/95 backdrop-blur-2xl border border-white/[0.12] shadow-[0_32px_100px_-20px_rgba(0,0,0,0.85)] text-white"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label={t.close}
              className="absolute top-4 end-4 z-10 p-2 rounded-xl text-[#DCE5EC] hover:text-white bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.08] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {step === 0 ? (
              <div>
                <div className="relative bg-gradient-to-br from-[#090D19] via-[#043B46]/65 to-[#32103F] p-9 text-center overflow-hidden">
                  <div className="pointer-events-none absolute -top-16 start-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-[#20D9D0]/20 blur-[70px]" />
                  <div className="relative mx-auto w-20 h-20 rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_rgba(32,217,208,0.28)] ring-1 ring-white/30 mb-6">
                    <LogoMark className="w-full h-full rounded-xl" />
                  </div>
                  <h2 className="relative text-2xl font-extrabold leading-snug tracking-tight">
                    {t.tourWelcomeTitle}
                  </h2>
                  <p className="relative mt-3 text-sm text-[#C6D4E0] leading-relaxed">
                    {t.tourWelcomeSubtitle}
                  </p>
                </div>
                <div className="p-6 space-y-4">
                  <p className="text-xs text-center text-[#94A7B8]">{t.demoBadge}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setActiveAdminSection('dashboard');
                    }}
                    className="btn-luxury-primary w-full py-3.5 px-6 rounded-xl text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{t.tourWelcomeBtn}</span>
                    <NextArrow className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full py-2 text-xs font-medium text-[#94A7B8] hover:text-white transition-colors cursor-pointer"
                  >
                    {language === 'ar' ? 'تخطي الجولة والاستكشاف بحرية' : 'Passer la visite guidée'}
                  </button>
                </div>
              </div>
            ) : (
              currentStop && (
                <div className="p-7 space-y-6">
                  <div className="flex items-center justify-between text-xs text-[#94A7B8]">
                    <span className="font-mono font-semibold text-[#20D9D0]">
                      {step} / {stops.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {stops.map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx + 1 === step
                              ? 'w-7 bg-gradient-to-r from-[#20D9D0] to-[#CFA6E8]'
                              : 'w-2 bg-white/[0.12]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: isRtl ? -12 : 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div
                      className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${currentStop.accent} text-white flex items-center justify-center shadow-lg`}
                    >
                      <currentStop.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{currentStop.title}</h3>
                    <p className="text-sm text-[#B6C5D1] leading-relaxed">{currentStop.desc}</p>
                  </motion.div>

                  <div className="flex items-center justify-between gap-3 pt-5 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="text-xs font-medium text-[#94A7B8] hover:text-white transition-colors cursor-pointer"
                    >
                      {language === 'ar' ? 'إنهاء الجولة' : 'Terminer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (step < stops.length) {
                          const next = step + 1;
                          setStep(next);
                          setActiveAdminSection(stops[next - 1].section);
                        } else {
                          handleClose();
                        }
                      }}
                      className="btn-luxury-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer"
                    >
                      <span>
                        {step < stops.length
                          ? t.next
                          : language === 'ar'
                          ? 'ابدئي العمل'
                          : 'Commencer'}
                      </span>
                      <NextArrow className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
