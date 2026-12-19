import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Brain,
  Calendar,
  ChevronDown,
  Clock,
  CloudSun,
  Compass,
  Ear,
  ExternalLink,
  Focus,
  GraduationCap,
  Heart,
  HeartHandshake,
  Home,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Repeat,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { DoseLogo3D, LogoMark } from './DoseLogo3D';
import { BookingWizard } from './BookingWizard';
import { UI_TEXT } from '../data/i18n';
import { ServiceItem } from '../types/clinic';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Brain,
  Activity,
  ShieldAlert,
  UsersRound,
  CloudSun,
  Repeat,
  HeartHandshake,
  Focus,
  BookOpen,
  GraduationCap,
  Home,
  Users,
  Heart,
};

function formatAlgerianWa(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return `213${digits.slice(1)}`;
  return digits.startsWith('213') ? digits : `213${digits}`;
}

const FAQ_ITEMS = {
  ar: [
    {
      q: 'هل يتم تأكيد الموعد مباشرة بعد إرسال الطلب عبر الموقع؟',
      a: 'لا، يتم تسجيل الطلب بحالة "قيد الانتظار" فقط. تقوم الدكتورة زهرة بلحسين بمراجعة التوفر والتواصل معك هاتفياً لتأكيد الموعد يدوياً.',
    },
    {
      q: 'كيف يتم حفظ سرية معلوماتي الشخصية وجلساتي؟',
      a: 'السرية المهنية ركيزة أساسية في عيادة Dose d’espoir. جميع البيانات والمحادثات والجلسات تبقى سرية تماماً ولا يتم مشاركتها مع أي طرف.',
    },
    {
      q: 'هل تتوفر استشارات عن بُعد إلى جانب الجلسات الحضورية؟',
      a: 'تظهر إمكانية اختيار الاستشارة عن بُعد داخل نموذج الحجز فقط عندما تكون مفعّلة من طرف الدكتورة في إعدادات العيادة.',
    },
    {
      q: 'ما هي المدة المعتادة للاستشارة النفسية؟',
      a: 'تتراوح أغلب الجلسات الفردية بين 50 و60 دقيقة، بينما تمتد الجلسات الأسرية والزوجية إلى 75 دقيقة، والعلاج الجماعي إلى 90 دقيقة.',
    },
    {
      q: 'هل أحتاج إلى ذكر تفاصيل حساسة عند إرسال رسالة واتساب؟',
      a: 'لا يُنصح بذكر تفاصيل طبية أو شخصية حساسة في الرسالة الأولية؛ يكفي الاسم ورقم الهاتف ونوع الاستشارة والوقت المفضل.',
    },
  ],
  fr: [
    {
      q: 'Le rendez-vous est-il confirmé automatiquement après l’envoi du formulaire ?',
      a: 'Non. La demande est enregistrée avec le statut « En attente ». Le Dr. Zahra Belhocine vérifie ses disponibilités et vous contacte manuellement par téléphone pour confirmer.',
    },
    {
      q: 'Comment la confidentialité des échanges est-elle préservée ?',
      a: 'La confidentialité professionnelle est une valeur centrale de Dose d’espoir. Vos informations et séances restent strictement confidentielles.',
    },
    {
      q: 'Proposez-vous des consultations à distance ?',
      a: 'L’option de consultation à distance est proposée dans le formulaire uniquement lorsqu’elle est activée par le médecin dans les paramètres du cabinet.',
    },
    {
      q: 'Quelle est la durée d’une consultation ?',
      a: 'Les séances individuelles durent en moyenne 50 à 60 minutes, les thérapies familiales ou de couple 75 minutes, et les séances de groupe 90 minutes.',
    },
    {
      q: 'Dois-je décrire des détails sensibles sur WhatsApp ?',
      a: 'Non, il suffit d’indiquer votre nom, téléphone, le type de consultation souhaité et vos préférences horaires.',
    },
  ],
};

export const PublicWebsite: React.FC = () => {
  const { state, language, theme, setLanguage, setTheme, setViewMode } = useClinic();
  const t = UI_TEXT[language];

  const [scrolled, setScrolled] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [serviceFilter, setServiceFilter] = useState<'all' | ServiceItem['category']>('all');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fbNotice, setFbNotice] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const logoParallaxY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const logoScrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.91]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filteredServices = useMemo(() => {
    if (serviceFilter === 'all') return state.services;
    return state.services.filter((s) => s.category === serviceFilter);
  }, [serviceFilter, state.services]);

  const openBookingFor = (srvId?: string) => {
    setBookingServiceId(srvId);
    setSelectedService(null);
    setBookingOpen(true);
  };

  const whatsappDirectUrl = `https://wa.me/${formatAlgerianWa(state.settings.whatsapp || '0555677160')}?text=${encodeURIComponent(
    language === 'ar'
      ? "السلام عليكم دكتورة زهرة، أرغب في الاستفسار حول المواعيد في عيادة Dose d'espoir."
      : "Bonjour Dr. Zahra, je souhaite des informations sur les consultations au cabinet Dose d'espoir."
  )}`;

  const whyPillars =
    language === 'ar'
      ? [
          { icon: Ear, title: 'استماع مهني عميق', desc: 'إصغاء دقيق يحترم مشاعرك وقصتك دون تسرّع أو أحكام مسبقة.' },
          { icon: Lock, title: 'سرية وخصوصية تامة', desc: 'إطار مهني واضح يحفظ خصوصية كل مراجع وبياناته الشخصية.' },
          { icon: HeartHandshake, title: 'احترام وإنسانية', desc: 'علاقة علاجية قائمة على الأمان والتقدير المتبادل.' },
          { icon: Compass, title: 'متابعة فردية مخصصة', desc: 'تنظيم وتيرة الجلسات وخطط المتابعة بما يلائم وضع كل حالة.' },
          { icon: ShieldCheck, title: 'مرافقة مسؤولة', desc: 'رعاية نفسية واضحة ومهنية دون وعود مبالغ فيها بنتائج مضمونة.' },
          { icon: Sparkles, title: 'بيئة هادئة ومريحة', desc: 'مساحة استقبال واستشارة مصممة لمنحك الطمأنينة والراحة في تيارت.' },
        ]
      : [
          { icon: Ear, title: 'Écoute professionnelle', desc: 'Une écoute attentive et respectueuse de votre parcours, sans jugement.' },
          { icon: Lock, title: 'Confidentialité absolue', desc: 'Un cadre déontologique strict protégeant vos échanges et coordonnées.' },
          { icon: HeartHandshake, title: 'Respect & bienveillance', desc: 'Une alliance thérapeutique fondée sur la confiance mutuelle.' },
          { icon: Compass, title: 'Suivi personnalisé', desc: 'Un rythme et un accompagnement ajustés à la singularité de chaque situation.' },
          { icon: ShieldCheck, title: 'Accompagnement responsable', desc: 'Une pratique transparente, sans promesse de résultat garanti.' },
          { icon: Sparkles, title: 'Cadre apaisant', desc: 'Un espace calme et accueillant à Cité Rousseau, Tiaret.' },
        ];

  const steps =
    language === 'ar'
      ? [
          { n: '01', title: 'اكتشف الخدمات', desc: 'تصفح مجالات المرافقة النفسية لاختيار نوع الاستشارة الأقرب لاحتياجك.' },
          { n: '02', title: 'قدّم طلب موعد', desc: 'املأ نموذج الحجز البسيط أو تواصل عبر واتساب برقم مرجع الطلب.' },
          { n: '03', title: 'تأكيد من الدكتورة', desc: 'تراجع الدكتورة الطلب وتتصل بك هاتفياً لتأكيد الوقت المناسب.' },
          { n: '04', title: 'احضر الاستشارة', desc: 'التقِ بالدكتورة في بيئة هادئة وسرية داخل العيادة أو عن بُعد.' },
        ]
      : [
          { n: '01', title: 'Découvrez les services', desc: 'Parcourez nos domaines d’accompagnement selon vos besoins.' },
          { n: '02', title: 'Envoyez une demande', desc: 'Complétez le formulaire multi-étapes ou utilisez WhatsApp avec votre référence.' },
          { n: '03', title: 'Confirmation du médecin', desc: 'Le Dr. Zahra examine la demande et vous appelle pour confirmer le créneau.' },
          { n: '04', title: 'Assistez à la séance', desc: 'Rendez-vous au cabinet à Tiaret ou à distance selon votre choix validé.' },
        ];

  const handleFacebookClick = () => {
    if (state.settings.facebookPageUrl.trim()) {
      window.open(state.settings.facebookPageUrl.trim(), '_blank', 'noopener,noreferrer');
    } else {
      setFbNotice(true);
      setTimeout(() => setFbNotice(false), 3600);
    }
  };

  return (
    <div className="min-h-screen bg-[#090D19] text-[#F2F5F9] overflow-x-clip">
      {/* Floating Transparent Dark Glass Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-40 transition-all duration-300 px-3 sm:px-6 pt-3">
        <div
          className={`max-w-7xl mx-auto flex items-center justify-between gap-6 transition-all duration-300 ${
            scrolled
              ? 'h-14 px-5 rounded-2xl glass-nav-dark border border-white/12 shadow-[0_14px_45px_rgba(4,12,24,0.65)]'
              : 'h-16 px-4 rounded-2xl bg-[#090D19]/35 backdrop-blur-md border-b border-white/[0.08]'
          }`}
        >
          {/* Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <LogoMark className="w-8 h-8 rounded-lg border border-white/20 shadow-[0_0_16px_rgba(32,217,208,0.25)]" />
            <span
              className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-[#DCE5EC] to-[#CFA6E8] bg-clip-text text-transparent"
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              Dose d&apos;espoir
            </span>
          </a>

          {/* 5 Concise Single-line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]">
            {[
              { href: '#about', label: t.navAbout },
              { href: '#services', label: t.navServices },
              { href: '#process', label: t.navProcess },
              { href: '#contact', label: t.navContact },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 hover:text-[#20D9D0] transition-colors whitespace-nowrap shrink-0 group"
              >
                {item.label}
                <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-[#20D9D0] to-[#8739A5] scale-x-0 group-hover:scale-x-100 transition-transform origin-center" />
              </a>
            ))}
            <button
              type="button"
              onClick={() => setViewMode('login')}
              className="relative py-1 text-[#CFA6E8] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
            >
              {t.navDoctorPortal}
              <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-[#CFA6E8] to-[#20D9D0] scale-x-0 group-hover:scale-x-100 transition-transform origin-center" />
            </button>
          </nav>

          {/* Primary Gradient CTA + Mobile Menu */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openBookingFor()}
              className="btn-luxury-primary px-4 sm:px-5 py-2 rounded-xl text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.ctaBook}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-white bg-white/[0.06] border border-white/10 cursor-pointer"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Glass Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="lg:hidden mt-2 mx-auto max-w-7xl rounded-2xl glass-nav-dark border border-white/12 p-5 shadow-2xl"
            >
              <div className="flex flex-col gap-3 text-sm font-medium text-[#DCE5EC]">
                <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#20D9D0]">
                  {t.navAbout}
                </a>
                <a href="#services" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#20D9D0]">
                  {t.navServices}
                </a>
                <a href="#process" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#20D9D0]">
                  {t.navProcess}
                </a>
                <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-2 hover:text-[#20D9D0]">
                  {t.navContact}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setViewMode('login');
                  }}
                  className="py-2 text-start text-[#CFA6E8] font-semibold cursor-pointer"
                >
                  {t.navDoctorPortal}
                </button>
                <div className="pt-3 border-t border-white/10 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
                    className="px-3.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer"
                  >
                    {language === 'ar' ? 'Français' : 'العربية'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    className="p-2 rounded-lg bg-white/10 cursor-pointer"
                    aria-label="Toggle theme"
                  >
                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ===================================================================== */}
      {/* A. FULL-SCREEN CINEMATIC HERO SECTION (#090D19)                       */}
      {/* ===================================================================== */}
      <section
        ref={heroRef}
        id="top"
        className="relative min-h-screen flex flex-col justify-between bg-[#090D19] pt-24 pb-10 overflow-hidden"
      >
        {/* Atmospheric volumetric light rays & deep glowing gradients */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 75% 35%, rgba(8,127,131,0.28) 0%, transparent 65%), radial-gradient(ellipse 60% 55% at 22% 72%, rgba(135,57,165,0.28) 0%, transparent 65%), radial-gradient(ellipse 40% 35% at 50% 50%, rgba(50,16,63,0.45) 0%, transparent 72%)',
          }}
        />
        {/* Subtle volumetric light beam */}
        <div
          className="pointer-events-none absolute -top-32 start-1/2 -translate-x-1/2 w-[900px] h-[520px] opacity-30 blur-[80px]"
          style={{
            background: 'linear-gradient(180deg, rgba(32,217,208,0.28) 0%, rgba(135,57,165,0.18) 55%, transparent 100%)',
          }}
        />
        {/* Fine architectural star-dot grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #DCE5EC 1px, transparent 0)',
            backgroundSize: '42px 42px',
          }}
        />
        {/* Floating translucent geometric glass elements */}
        <div className="pointer-events-none hidden sm:block absolute top-[22%] start-[7%] w-16 h-16 rounded-2xl border border-[#20D9D0]/22 bg-[#20D9D0]/[0.04] backdrop-blur-sm rotate-12 animate-gentle-float" />
        <div className="pointer-events-none hidden md:block absolute bottom-[24%] start-[12%] w-10 h-10 rounded-full border border-[#CFA6E8]/30 bg-[#8739A5]/[0.08] backdrop-blur-sm animate-gentle-float" />
        <div className="pointer-events-none hidden lg:block absolute top-[18%] end-[8%] w-20 h-20 rounded-3xl border border-[#CFA6E8]/20 bg-white/[0.02] backdrop-blur-sm -rotate-12 animate-spin-slow" />

        {/* Subtle Hero Utility Row (Language + Theme) */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 flex items-center justify-between text-xs text-[#A6B4C8]">
          <span className="inline-flex items-center gap-2 font-medium tracking-wide">
            <span className="h-[1px] w-6 bg-gradient-to-r from-[#20D9D0] to-[#8739A5]" />
            {t.heroKicker}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
              className="hover:text-[#20D9D0] transition-colors font-semibold cursor-pointer"
            >
              {language === 'ar' ? 'Français' : 'العربية'}
            </button>
            <span className="opacity-35">·</span>
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="inline-flex items-center gap-1.5 hover:text-[#CFA6E8] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {theme === 'light' ? (language === 'ar' ? 'داكن' : 'Sombre') : language === 'ar' ? 'فاتح' : 'Clair'}
              </span>
            </button>
          </div>
        </div>

        {/* Centerpiece Hero Split */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 my-auto py-8 lg:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-7 text-center lg:text-start"
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md">
                <span className="text-xs font-semibold text-[#20D9D0]">{state.settings.doctorName}</span>
                <span className="opacity-35">·</span>
                <span className="text-xs text-[#DCE5EC]">{t.doctorTitle}</span>
              </div>

              <h1
                className="font-extrabold leading-[1.18] tracking-tight bg-gradient-to-b from-white via-[#F2F5F9] to-[#CFA6E8] bg-clip-text text-transparent"
                style={{ fontSize: 'clamp(2.35rem, 4.9vw, 4.35rem)', textWrap: 'balance' }}
              >
                {t.heroHeadline}
              </h1>

              <p className="text-base sm:text-xl leading-relaxed text-[#C2CEDE] max-w-xl mx-auto lg:mx-0">
                {t.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => openBookingFor()}
                  className="btn-luxury-primary px-8 py-4 rounded-2xl text-white text-sm sm:text-base font-bold whitespace-nowrap cursor-pointer"
                >
                  {t.heroBookBtn}
                </button>
                <a
                  href="#services"
                  className="btn-luxury-secondary px-7 py-4 rounded-2xl text-sm sm:text-base font-semibold whitespace-nowrap"
                >
                  {t.heroServicesBtn}
                </a>
              </div>

              <div className="pt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-[#9BB0C4]">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#20D9D0] hover:underline font-medium"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span className="tabular-nums" dir="ltr">{state.settings.phone}</span>
                </a>
                <span className="opacity-35">·</span>
                <span>{state.settings.location[language]}</span>
                <span className="opacity-35">·</span>
                <span className="tabular-nums">{state.services.length} {language === 'ar' ? 'مجالات استشارة' : 'services'}</span>
              </div>
            </motion.div>

            {/* Monumental Floating 3D Emblem Centerpiece with scroll depth */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.0, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              style={{ y: logoParallaxY, scale: logoScrollScale }}
              className="lg:col-span-6 relative flex flex-col items-center will-change-transform"
            >
              <div className="relative w-full max-w-[540px] mx-auto">
                <DoseLogo3D className="w-full h-[360px] sm:h-[460px] lg:h-[520px]" theme="dark" />
              </div>
              <p className="mt-1 text-xs text-[#9BB0C4]/80 tracking-wide">
                {t.heroDragHint}
              </p>
            </motion.div>
          </div>
        </div>

        {/* Animated Scroll Indicator */}
        <motion.a
          href="#about"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.6 }}
          className="relative z-10 mx-auto inline-flex flex-col items-center gap-2 text-[11px] text-[#9BB0C4] hover:text-[#20D9D0] transition-colors"
        >
          <span>{language === 'ar' ? 'اكتشفي المزيد' : 'Défiler'}</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-8 h-8 rounded-full border border-[#20D9D0]/35 bg-[#151E32]/60 flex items-center justify-center"
          >
            <ArrowDown className="w-4 h-4 text-[#20D9D0]" />
          </motion.span>
        </motion.a>
      </section>

      {/* ===================================================================== */}
      {/* B. ABOUT THE DOCTOR (#10182B atmospheric split)                       */}
      {/* ===================================================================== */}
      <section
        id="about"
        className="relative py-24 lg:py-32 bg-gradient-to-b from-[#10182B] via-[#121A30] to-[#0D1426] border-y border-white/[0.06] overflow-hidden"
      >
        <div className="pointer-events-none absolute -top-20 end-[-80px] w-[420px] h-[420px] rounded-full bg-[#8739A5]/18 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 start-[-80px] w-[380px] h-[380px] rounded-full bg-[#087F83]/18 blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            {/* Glowing Portrait Frame */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-5 flex"
            >
              <div className="relative w-full rounded-[28px] p-[1.5px] bg-gradient-to-br from-[#20D9D0]/55 via-[#8739A5]/40 to-[#CFA6E8]/55 shadow-[0_30px_90px_rgba(4,20,38,0.65)]">
                <div className="w-full h-full rounded-[27px] bg-gradient-to-br from-[#151E32] via-[#1B1633] to-[#0E2630] p-8 sm:p-10 flex flex-col items-center justify-center text-center min-h-[400px] relative overflow-hidden">
                  <div className="pointer-events-none absolute top-6 start-6 w-12 h-12 rounded-xl border border-[#20D9D0]/25 rotate-12" />
                  <div className="pointer-events-none absolute bottom-8 end-6 w-16 h-16 rounded-full border border-[#CFA6E8]/25" />

                  <div className="relative p-2 rounded-[26px] bg-gradient-to-br from-[#20D9D0]/40 to-[#8739A5]/50 shadow-[0_0_50px_rgba(135,57,165,0.35)]">
                    <LogoMark className="w-36 h-36 sm:w-44 sm:h-44 rounded-[20px]" />
                  </div>
                  <h3 className="mt-7 text-xl font-bold text-white">{state.settings.doctorName}</h3>
                  <p className="mt-1 text-sm text-[#20D9D0] font-semibold">{t.doctorTitle}</p>
                  <p className="mt-4 text-xs text-[#A6B4C8] max-w-xs leading-relaxed">
                    {t.aboutPortraitNote}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Editorial Bio */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-7 flex flex-col justify-center space-y-7"
            >
              <div>
                <p className="text-xs font-bold tracking-wide text-[#CFA6E8] mb-3">
                  Dose d&apos;espoir · {t.locationShort}
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {t.aboutTitle}
                </h2>
                <p className="mt-5 text-base sm:text-lg text-[#B8C4D6] leading-relaxed">
                  {t.aboutLead}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl glass-panel luxury-card-hover">
                  <p className="text-xs font-medium text-[#20D9D0]">{t.aboutSpecialtyLabel}</p>
                  <p className="mt-2 text-sm sm:text-base font-bold text-white">
                    {state.settings.specialty[language]}
                  </p>
                </div>
                <div className="p-6 rounded-2xl glass-panel luxury-card-hover">
                  <p className="text-xs font-medium text-[#CFA6E8]">{t.aboutEducationLabel}</p>
                  <p className="mt-2 text-sm sm:text-base font-bold text-white">
                    {state.settings.education[language]}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-white/10">
                <h3 className="text-base font-bold text-white">{t.aboutPhilosophyTitle}</h3>
                <p className="mt-2.5 text-sm sm:text-base text-[#A6B4C8] leading-relaxed">
                  {t.aboutPhilosophyText}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* C. PSYCHOLOGICAL SERVICES (13 Dark Glass Cards #090D19)               */}
      {/* ===================================================================== */}
      <section id="services" className="relative py-24 lg:py-32 bg-[#090D19] overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 20%, rgba(8,127,131,0.16), transparent 42%), radial-gradient(circle at 82% 80%, rgba(135,57,165,0.18), transparent 44%)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#20D9D0] mb-3">
                {state.services.length} {language === 'ar' ? 'خدمة نفسية متخصصة' : 'services psychologiques'}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                {t.servicesTitle}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#A6B4C8] leading-relaxed">
                {t.servicesSubtitle}
              </p>
            </div>

            {/* Interactive Glass Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl glass-panel self-start">
              {[
                { key: 'all', label: t.filterAll },
                { key: 'clinical', label: t.filterClinical },
                { key: 'emotional', label: t.filterEmotional },
                { key: 'cognitive', label: t.filterCognitive },
                { key: 'relational', label: t.filterRelational },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setServiceFilter(tab.key as typeof serviceFilter)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    serviceFilter === tab.key
                      ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white shadow-[0_6px_18px_rgba(32,217,208,0.25)]'
                      : 'text-[#A6B4C8] hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((srv, idx) => {
              const Icon = ICON_MAP[srv.icon] || Brain;
              const isPurple = idx % 2 === 1;
              return (
                <motion.button
                  key={srv.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.03, 0.2) }}
                  type="button"
                  onClick={() => setSelectedService(srv)}
                  className="group relative text-start p-7 rounded-[24px] bg-gradient-to-br from-[#151E32]/95 to-[#10182B]/90 border border-white/[0.09] luxury-card-hover flex flex-col justify-between gap-6 overflow-hidden cursor-pointer"
                >
                  {/* Hover glow corner wash */}
                  <div
                    className={`pointer-events-none absolute -top-16 -end-16 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-65 transition-opacity duration-500 ${
                      isPurple ? 'bg-[#8739A5]/50' : 'bg-[#20D9D0]/40'
                    }`}
                  />

                  <div className="relative">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-13 h-13 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1 shadow-lg ${
                          isPurple
                            ? 'bg-gradient-to-br from-[#8739A5] to-[#32103F] text-[#F2E0FA] shadow-[#8739A5]/30'
                            : 'bg-gradient-to-br from-[#20D9D0] to-[#043B46] text-white shadow-[#087F83]/35'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono text-[#9BB0C4] tabular-nums">
                        {srv.durationMinutes} min
                      </span>
                    </div>

                    <h3 className="mt-6 text-lg font-bold text-white group-hover:text-[#20D9D0] transition-colors">
                      {srv.title[language]}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#A6B4C8] leading-relaxed">
                      {srv.shortDescription[language]}
                    </p>
                  </div>

                  <div className="relative pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-bold">
                    <span className={isPurple ? 'text-[#CFA6E8]' : 'text-[#20D9D0]'}>
                      {t.learnMore}
                    </span>
                    <ArrowUpRight
                      className={`w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isPurple ? 'text-[#CFA6E8]' : 'text-[#20D9D0]'
                      }`}
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* D. WHY CHOOSE US (Deep Royal Purple to Navy #261038 → #0C1526)        */}
      {/* ===================================================================== */}
      <section className="relative py-24 lg:py-32 bg-gradient-to-br from-[#1C0F2B] via-[#12162D] to-[#07242C] border-y border-white/[0.07] overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              {t.whyTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#C2CEDE]">
              {t.whySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyPillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="p-7 rounded-2xl glass-panel luxury-card-hover space-y-4"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      i % 2 === 0
                        ? 'bg-[#20D9D0]/15 text-[#20D9D0] border border-[#20D9D0]/30'
                        : 'bg-[#CFA6E8]/15 text-[#CFA6E8] border border-[#CFA6E8]/30'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{p.title}</h3>
                  <p className="text-sm text-[#B4C0D2] leading-relaxed">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* E. HOW IT WORKS — Horizontal Cinematic Timeline (#090D19)             */}
      {/* ===================================================================== */}
      <section id="process" className="relative py-24 lg:py-32 bg-[#090D19] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-16">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              {t.processTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#A6B4C8]">
              {t.processSubtitle}
            </p>
          </div>

          <div className="relative">
            {/* Animated connecting luminous horizontal line (desktop) */}
            <div className="hidden lg:block absolute top-11 inset-x-10 h-[2px] bg-gradient-to-r from-[#20D9D0] via-[#8739A5] to-[#CFA6E8] opacity-45 animate-shimmer-line" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {steps.map((s) => (
                <div
                  key={s.n}
                  className="p-7 rounded-2xl bg-[#151E32]/85 border border-white/[0.08] luxury-card-hover space-y-5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#087F83] to-[#8739A5] flex items-center justify-center font-mono text-base font-bold text-white shadow-[0_0_24px_rgba(32,217,208,0.3)] tabular-nums">
                    {s.n}
                  </div>
                  <h3 className="text-lg font-bold text-white">{s.title}</h3>
                  <p className="text-sm text-[#A6B4C8] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 text-center">
            <button
              type="button"
              onClick={() => openBookingFor()}
              className="btn-luxury-primary px-9 py-4 rounded-2xl text-white text-sm sm:text-base font-bold cursor-pointer"
            >
              {t.heroBookBtn}
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* F. FAQ (#10182B Glass Accordions)                                     */}
      {/* ===================================================================== */}
      <section className="py-24 lg:py-28 bg-[#10182B] border-y border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t.faqTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A6B4C8]">
              {t.faqSubtitle}
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS[language].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'bg-[#151E32] border-[#20D9D0]/40 shadow-[0_12px_36px_rgba(4,59,70,0.3)]'
                      : 'bg-[#151E32]/65 border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start font-bold text-sm sm:text-base text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#20D9D0]' : 'text-[#9BB0C4]'
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm text-[#B8C4D6] leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* G. ATMOSPHERIC CONTACT & LOCATION (#090D19)                           */}
      {/* ===================================================================== */}
      <section id="contact" className="relative py-24 lg:py-32 bg-[#090D19] overflow-hidden">
        <div className="pointer-events-none absolute -bottom-24 start-1/4 w-[520px] h-[360px] rounded-full bg-[#8739A5]/18 blur-[130px]" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                  {t.contactTitle}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#A6B4C8] leading-relaxed">
                  {t.contactSubtitle}
                </p>

                <div className="mt-8 space-y-3.5 text-sm">
                  <div className="p-4 rounded-2xl glass-panel flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#20D9D0] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">{state.settings.clinicName}</p>
                      <p className="text-[#A6B4C8] text-xs mt-0.5">{state.settings.location[language]}</p>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl glass-panel flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-[#20D9D0] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white tabular-nums" dir="ltr">{state.settings.phone}</p>
                      <p className="text-[#A6B4C8] text-xs mt-0.5">
                        {language === 'ar' ? 'هاتف وواتساب رسمي للعيادة' : 'Téléphone & WhatsApp officiel'}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl glass-panel flex items-start gap-3.5">
                    <Mail className="w-5 h-5 text-[#CFA6E8] shrink-0 mt-0.5" />
                    <a
                      href={`mailto:${state.settings.email}`}
                      className="font-medium text-white hover:text-[#CFA6E8] transition-colors break-all"
                      dir="ltr"
                    >
                      {state.settings.email}
                    </a>
                  </div>
                  <div className="p-4 rounded-2xl glass-panel flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#CFA6E8] shrink-0 mt-0.5" />
                    <p className="text-[#A6B4C8] text-xs leading-relaxed">
                      {language === 'ar'
                        ? 'الأحد – الأربعاء: 09:00–17:00 · الخميس: 09:00–15:00 · السبت: 09:30–14:00'
                        : 'Dim – Mer : 09:00–17:00 · Jeu : 09:00–15:00 · Sam : 09:30–14:00'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#1AA659] to-[#128445] hover:opacity-95 text-white text-sm font-bold shadow-[0_8px_24px_rgba(26,166,89,0.3)]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleFacebookClick}
                    className="btn-luxury-secondary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    <span>Facebook</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
                {fbNotice && (
                  <p className="text-xs text-amber-200 bg-amber-950/50 px-3.5 py-2.5 rounded-xl border border-amber-500/35">
                    {t.facebookNotConfigured}
                  </p>
                )}
              </div>
            </div>

            {/* Luminous Framed Map Container */}
            <div className="lg:col-span-7 flex flex-col rounded-[26px] p-[1.5px] bg-gradient-to-br from-[#20D9D0]/45 via-white/10 to-[#8739A5]/45 shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
              <div className="flex-1 flex flex-col rounded-[25px] overflow-hidden bg-[#10182B] min-h-[380px]">
                <iframe
                  title="Dose d'espoir — Tiaret, Algeria"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=1.2960%2C35.3560%2C1.3390%2C35.3860&layer=mapnik&marker=35.3710%2C1.3170"
                  className="w-full flex-1 min-h-[340px] border-0 opacity-90"
                  loading="lazy"
                />
                <div className="px-6 py-4 bg-[#151E32] border-t border-white/10 flex items-center justify-between gap-4 text-xs">
                  <span className="text-[#DCE5EC] font-medium">
                    {state.settings.location[language]}
                  </span>
                  <a
                    href="https://www.openstreetmap.org/?mlat=35.3710&mlon=1.3170#map=15/35.3710/1.3170"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-[#20D9D0] hover:underline whitespace-nowrap"
                  >
                    <span>{t.openMaps}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Atmospheric Footer */}
      <footer className="border-t border-white/[0.08] bg-[#070A14] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#8FA2BA]">
          <div className="flex items-center gap-3">
            <LogoMark className="w-8 h-8 rounded-lg border border-white/15" />
            <span>
              © {new Date().getFullYear()} Dose d&apos;espoir · {state.settings.doctorName} · {t.locationShort}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
              className="hover:text-[#20D9D0] transition-colors font-semibold cursor-pointer"
            >
              {language === 'ar' ? 'Français' : 'العربية'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('login')}
              className="hover:text-[#CFA6E8] transition-colors font-semibold cursor-pointer"
            >
              {t.navDoctorPortal}
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Contact Button */}
      <a
        href={whatsappDirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 end-5 z-30 inline-flex items-center gap-2 px-4 py-3.5 rounded-full bg-gradient-to-r from-[#1AA659] to-[#128445] text-white shadow-[0_10px_30px_rgba(26,166,89,0.45)] transition-transform hover:scale-105 text-sm font-bold"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Service Details Slide-In Glass Drawer */}
      <AnimatePresence>
        {selectedService && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedService(null)}
              className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ x: language === 'ar' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? '-100%' : '100%' }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md h-full overflow-y-auto bg-gradient-to-b from-[#151E32]/95 via-[#10182B]/98 to-[#1B1230]/98 border-s border-[#20D9D0]/25 p-7 sm:p-8 shadow-[0_0_90px_rgba(0,0,0,0.85)] flex flex-col justify-between gap-6 text-white backdrop-blur-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono font-semibold text-[#20D9D0] tabular-nums">
                      {selectedService.durationMinutes} min
                    </p>
                    <h3 className="mt-2 text-2xl font-extrabold text-white leading-snug">
                      {selectedService.title[language]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/14 border border-white/[0.08] cursor-pointer shrink-0"
                    aria-label={t.close}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-[#CBD5E1]">
                  {selectedService.fullDescription[language]}
                </p>

                <div className="space-y-4 pt-4 border-t border-white/10 text-sm">
                  <div className="p-4 rounded-2xl bg-[#090D19]/65 border border-[#CFA6E8]/20">
                    <p className="text-xs font-bold text-[#CFA6E8]">
                      {language === 'ar' ? 'الفئة المستهدفة' : 'Public concerné'}
                    </p>
                    <p className="mt-1.5 text-[#CBD5E1] text-xs leading-relaxed">
                      {selectedService.audience[language]}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#090D19]/65 border border-[#20D9D0]/20">
                    <p className="text-xs font-bold text-[#20D9D0]">
                      {language === 'ar' ? 'طبيعة المرافقة' : 'Approche d’accompagnement'}
                    </p>
                    <p className="mt-1.5 text-[#CBD5E1] text-xs leading-relaxed">
                      {selectedService.approach[language]}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openBookingFor(selectedService.id)}
                className="btn-luxury-primary w-full py-4 px-6 rounded-2xl text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Calendar className="w-4 h-4" />
                <span>{t.bookThisService}</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Multi-step Glass Booking Wizard */}
      <BookingWizard
        open={bookingOpen}
        initialServiceId={bookingServiceId}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
};
