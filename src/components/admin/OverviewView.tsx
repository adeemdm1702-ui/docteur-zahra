import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarCheck2,
  Check,
  Clock,
  PlayCircle,
  UserCheck,
  XCircle,
  ArrowUpRight,
  AlertCircle,
  Users,
  Stethoscope,
  Wallet,
  CreditCard,
  TrendingUp,
  BellRing,
  Sparkles,
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { DoseLogo3D } from '../DoseLogo3D';
import { formatCurrency, STATUS_LABELS, UI_TEXT } from '../../data/i18n';

interface OverviewViewProps {
  mode: 'dashboard' | 'command-center';
  onQuickAction: (action: string) => void;
}

const useAnimatedNumber = (target: number, duration = 650) => {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const initial = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(initial + (target - initial) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
};

interface KpiCardItem {
  label: string;
  rawValue: number;
  isCurrency?: boolean;
  sub: string;
  icon: React.FC<{ className?: string }>;
  accentHex: string;
  iconBg: string;
  borderHover: string;
  sparkData: Array<{ v: number }>;
  section:
    | 'calendar'
    | 'appointments'
    | 'patients'
    | 'consultations'
    | 'follow-ups'
    | 'income'
    | 'expenses'
    | 'financial-reports';
}

const KpiGlassCard: React.FC<{
  card: KpiCardItem;
  language: 'ar' | 'fr';
  onClick: () => void;
}> = ({ card, language, onClick }) => {
  const animated = useAnimatedNumber(card.rawValue);
  const Icon = card.icon;

  const formatted = card.isCurrency
    ? formatCurrency(animated, language)
    : animated.toLocaleString(language === 'ar' ? 'ar-DZ' : 'fr-FR');

  return (
    <button
      type="button"
      onClick={onClick}
      className={`luxury-card-hover group relative text-start p-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] ${card.borderHover} overflow-hidden cursor-pointer`}
    >
      {/* Subtle corner glow */}
      <div
        className="pointer-events-none absolute -top-10 -end-10 w-28 h-28 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"
        style={{ background: `${card.accentHex}38` }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div
          className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center shadow-lg border border-white/15 shrink-0`}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>

        {/* Mini Sparkline */}
        <div className="w-20 h-10 opacity-85" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={card.sparkData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={card.accentHex}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="relative mt-4 text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC]">
        {card.label}
      </p>
      <p
        className="relative mt-1.5 text-2xl font-extrabold tabular-nums tracking-tight text-[#142A35] dark:text-white"
      >
        {formatted}
      </p>
      <div className="relative mt-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-[#6C7F91] dark:text-[#8498AC] tabular-nums truncate">
          {card.sub}
        </p>
        <ArrowUpRight className="w-3.5 h-3.5 text-[#7A8EA1] group-hover:text-[#087F83] dark:group-hover:text-[#20D9D0] transition-colors shrink-0" />
      </div>
    </button>
  );
};

export const OverviewView: React.FC<OverviewViewProps> = ({ mode, onQuickAction }) => {
  const { state, language, theme, updateAppointmentStatus, setActiveAdminSection } = useClinic();
  const t = UI_TEXT[language];
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  const [agendaFeedback, setAgendaFeedback] = useState<string>('');
  const isDark = theme === 'dark';

  const metrics = useMemo(() => {
    const todayApts = state.appointments.filter((a) => a.date === today && a.status !== 'cancelled');
    const pendingRequests = state.appointments.filter((a) => a.status === 'pending');
    const activePatients = state.patients.filter((p) => !p.archived);
    const newPatientsMonth = activePatients.filter((p) => p.registrationDate.startsWith(currentMonth));
    const completedConsultations = state.consultations.filter((c) => c.completed);
    const upcomingFollowUps = state.followUps.filter((f) => !f.completed && f.dueDate >= today);
    const overdueFollowUps = state.followUps.filter((f) => !f.completed && f.dueDate < today);
    const outstandingPayments = state.incomes.reduce(
      (acc, inc) => acc + Math.max(0, inc.amountDzd - inc.paidAmountDzd),
      0
    );
    const monthlyRevenue = state.incomes
      .filter((i) => i.date.startsWith(currentMonth))
      .reduce((acc, i) => acc + i.paidAmountDzd, 0);
    const monthlyExpenses = state.expenses
      .filter((e) => e.date.startsWith(currentMonth))
      .reduce((acc, e) => acc + e.amountDzd, 0);
    return {
      todayApts,
      pendingRequests,
      activePatientsCount: activePatients.length,
      newPatientsCount: newPatientsMonth.length,
      completedConsultationsCount: completedConsultations.length,
      upcomingFollowUpsCount: upcomingFollowUps.length,
      overdueFollowUpsCount: overdueFollowUps.length,
      outstandingPayments,
      monthlyRevenue,
      monthlyExpenses,
      netProfit: monthlyRevenue - monthlyExpenses,
    };
  }, [state, today, currentMonth]);

  // 6-month financial series
  const financialSeries = useMemo(() => {
    const months: Array<{ key: string; label: string; revenue: number; expenses: number; profit: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-FR', { month: 'short' });
      const revenue = state.incomes
        .filter((inc) => inc.date.startsWith(key))
        .reduce((acc, inc) => acc + inc.paidAmountDzd, 0);
      const expenses = state.expenses
        .filter((exp) => exp.date.startsWith(key))
        .reduce((acc, exp) => acc + exp.amountDzd, 0);
      months.push({ key, label, revenue, expenses, profit: revenue - expenses });
    }
    return months;
  }, [state.incomes, state.expenses, language]);

  const statusChart = useMemo(() => {
    const keys = ['pending', 'confirmed', 'completed', 'rescheduled', 'cancelled'] as const;
    return keys.map((k) => ({
      name: STATUS_LABELS[k][language],
      count: state.appointments.filter((a) => a.status === k).length,
    }));
  }, [state.appointments, language]);

  const handleStatusChange = (
    id: string,
    status: 'confirmed' | 'completed' | 'cancelled',
    arrived?: boolean
  ) => {
    const res = updateAppointmentStatus(id, status, arrived !== undefined ? { arrived } : undefined);
    if (!res.ok && res.error) {
      setAgendaFeedback(res.error);
      setTimeout(() => setAgendaFeedback(''), 4000);
    } else {
      setAgendaFeedback(language === 'ar' ? 'تم تحديث حالة الموعد.' : 'Statut du rendez-vous mis à jour.');
      setTimeout(() => setAgendaFeedback(''), 2500);
    }
  };

  const revSpark = financialSeries.map((m) => ({ v: m.revenue || 2000 }));
  const expSpark = financialSeries.map((m) => ({ v: m.expenses || 1000 }));
  const profitSpark = financialSeries.map((m) => ({ v: Math.max(0, m.profit) }));

  const kpiCards: KpiCardItem[] = [
    {
      label: language === 'ar' ? 'مواعيد اليوم' : 'RDV aujourd’hui',
      rawValue: metrics.todayApts.length,
      sub: language === 'ar' ? 'جدول اليوم النشط' : 'Agenda du jour',
      icon: CalendarCheck2,
      accentHex: '#20D9D0',
      iconBg: 'bg-gradient-to-br from-[#087F83] to-[#20D9D0]',
      borderHover: 'hover:border-[#087F83]/60 dark:hover:border-[#20D9D0]/50',
      sparkData: [{ v: 3 }, { v: 5 }, { v: 4 }, { v: 6 }, { v: 5 }, { v: Math.max(2, metrics.todayApts.length) }],
      section: 'calendar',
    },
    {
      label: language === 'ar' ? 'طلبات قيد الانتظار' : 'Demandes en attente',
      rawValue: metrics.pendingRequests.length,
      sub: language === 'ar' ? 'تحتاج تأكيداً هاتفياً' : 'À confirmer',
      icon: BellRing,
      accentHex: '#F59E0B',
      iconBg: 'bg-gradient-to-br from-amber-600 to-amber-400',
      borderHover: 'hover:border-amber-400/60',
      sparkData: [{ v: 2 }, { v: 4 }, { v: 3 }, { v: 6 }, { v: 5 }, { v: Math.max(1, metrics.pendingRequests.length) }],
      section: 'appointments',
    },
    {
      label: language === 'ar' ? 'المرضى المسجلون' : 'Patients enregistrés',
      rawValue: metrics.activePatientsCount,
      sub: `+${metrics.newPatientsCount} ${language === 'ar' ? 'هذا الشهر' : 'ce mois'}`,
      icon: Users,
      accentHex: '#CFA6E8',
      iconBg: 'bg-gradient-to-br from-[#32103F] to-[#8739A5]',
      borderHover: 'hover:border-[#8739A5]/60 dark:hover:border-[#CFA6E8]/50',
      sparkData: [{ v: 6 }, { v: 8 }, { v: 9 }, { v: 10 }, { v: 11 }, { v: Math.max(1, metrics.activePatientsCount) }],
      section: 'patients',
    },
    {
      label: language === 'ar' ? 'استشارات مكتملة' : 'Consultations terminées',
      rawValue: metrics.completedConsultationsCount,
      sub: language === 'ar' ? 'إجمالي السجل السريري' : 'Total enregistré',
      icon: Stethoscope,
      accentHex: '#10B981',
      iconBg: 'bg-gradient-to-br from-emerald-700 to-emerald-400',
      borderHover: 'hover:border-emerald-400/60',
      sparkData: [{ v: 2 }, { v: 3 }, { v: 4 }, { v: 4 }, { v: 5 }, { v: Math.max(2, metrics.completedConsultationsCount) }],
      section: 'consultations',
    },
    {
      label: language === 'ar' ? 'متابعات قادمة' : 'Suivis à venir',
      rawValue: metrics.upcomingFollowUpsCount,
      sub: `${metrics.overdueFollowUpsCount} ${language === 'ar' ? 'متأخرة' : 'en retard'}`,
      icon: Clock,
      accentHex: '#A855F7',
      iconBg: 'bg-gradient-to-br from-[#612C7A] to-[#A855F7]',
      borderHover: 'hover:border-purple-400/60',
      sparkData: [{ v: 3 }, { v: 2 }, { v: 4 }, { v: 3 }, { v: 5 }, { v: Math.max(1, metrics.upcomingFollowUpsCount) }],
      section: 'follow-ups',
    },
    {
      label: language === 'ar' ? 'مداخيل الشهر' : 'Revenus du mois',
      rawValue: metrics.monthlyRevenue,
      isCurrency: true,
      sub: language === 'ar' ? 'محصّلة فعلياً' : 'Encaissés',
      icon: Wallet,
      accentHex: '#20D9D0',
      iconBg: 'bg-gradient-to-br from-[#043B46] to-[#087F83]',
      borderHover: 'hover:border-[#087F83]/70 dark:hover:border-[#20D9D0]/55',
      sparkData: revSpark,
      section: 'income',
    },
    {
      label: language === 'ar' ? 'مصاريف الشهر' : 'Dépenses du mois',
      rawValue: metrics.monthlyExpenses,
      isCurrency: true,
      sub: language === 'ar' ? 'تكاليف العيادة' : 'Charges cabinet',
      icon: CreditCard,
      accentHex: '#F472B6',
      iconBg: 'bg-gradient-to-br from-rose-700 to-pink-500',
      borderHover: 'hover:border-pink-400/60',
      sparkData: expSpark,
      section: 'expenses',
    },
    {
      label: language === 'ar' ? 'صافي الربح' : 'Bénéfice net',
      rawValue: metrics.netProfit,
      isCurrency: true,
      sub: `${language === 'ar' ? 'مستحق:' : 'Reste:'} ${formatCurrency(metrics.outstandingPayments, language)}`,
      icon: TrendingUp,
      accentHex: '#8739A5',
      iconBg: 'bg-gradient-to-br from-[#087F83] via-[#5E4595] to-[#8739A5]',
      borderHover: 'hover:border-[#8739A5]/70 dark:hover:border-[#CFA6E8]/55',
      sparkData: profitSpark,
      section: 'financial-reports',
    },
  ];

  const tooltipStyle = isDark
    ? {
        backgroundColor: 'rgba(11, 16, 32, 0.94)',
        borderColor: 'rgba(255,255,255,0.12)',
        borderRadius: 14,
        fontSize: 12,
        color: '#F3F6F8',
        boxShadow: '0 20px 45px rgba(0,0,0,0.5)',
      }
    : {
        backgroundColor: 'rgba(255,255,255,0.97)',
        borderColor: '#D8CCE2',
        borderRadius: 14,
        fontSize: 12,
        color: '#142A35',
        boxShadow: '0 14px 34px rgba(50,16,63,0.12)',
      };

  return (
    <div className="space-y-7">
      {/* Monumental Luxury Command Center Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#090D19] via-[#043B46]/80 to-[#32103F] text-white p-6 sm:p-8 lg:p-9 border border-white/[0.1] shadow-[0_28px_80px_-24px_rgba(4,59,70,0.65)] overflow-hidden">
        <div className="pointer-events-none absolute -top-24 start-[-40px] w-80 h-80 rounded-full bg-[#20D9D0]/18 blur-[100px] animate-aura-breath" />
        <div className="pointer-events-none absolute -bottom-24 end-[-40px] w-80 h-80 rounded-full bg-[#8739A5]/28 blur-[110px] animate-aura-breath" />

        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.07] border border-[#20D9D0]/30 text-xs font-semibold text-[#20D9D0]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {mode === 'command-center'
                  ? language === 'ar'
                    ? 'مركز القيادة اليومي · Dose d’espoir'
                    : 'Centre de commande quotidien · Dose d’espoir'
                  : t.demoBadge}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              {t.dashWelcome}
            </h1>
            <p className="text-sm sm:text-base text-[#C8D6E2] max-w-2xl leading-relaxed">
              {t.dashSubtitle}{' '}
              {language === 'ar'
                ? `لديك اليوم ${metrics.todayApts.length} مواعيد مجدولة و${metrics.pendingRequests.length} طلبات جديدة بانتظار المراجعة.`
                : `Vous avez ${metrics.todayApts.length} rendez-vous aujourd’hui et ${metrics.pendingRequests.length} nouvelles demandes en attente.`}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onQuickAction('appointment')}
                className="btn-luxury-primary px-5 py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer"
              >
                {language === 'ar' ? '+ موعد جديد' : '+ Nouveau RDV'}
              </button>
              <button
                type="button"
                onClick={() => onQuickAction('consultation')}
                className="px-5 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.14] text-white text-xs font-semibold transition-all cursor-pointer backdrop-blur-md"
              >
                {language === 'ar' ? 'تسجيل استشارة' : 'Saisir consultation'}
              </button>
              <button
                type="button"
                onClick={() => setActiveAdminSection('appointments')}
                className="px-4 py-2.5 rounded-xl text-[#CFA6E8] hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ar' ? 'مراجعة الطلبات المعلقة' : 'Voir les demandes'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl bg-[#0B1020]/65 border border-white/[0.14] shadow-[0_20px_60px_-15px_rgba(32,217,208,0.28)] overflow-hidden backdrop-blur-xl">
              <DoseLogo3D compact className="w-full h-full" theme="dark" />
            </div>
          </div>
        </div>
      </div>

      {/* Luxury Glass KPI Metrics Grid with Animated Counters & Mini Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <KpiGlassCard
            key={card.label}
            card={card}
            language={language}
            onClick={() => setActiveAdminSection(card.section)}
          />
        ))}
      </div>

      {/* Smart Daily Agenda + Pending Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-bold text-[#142A35] dark:text-white">
                {language === 'ar' ? 'جدول مواعيد اليوم الذكي' : 'Agenda intelligent du jour'}
              </h2>
              <p className="text-xs font-mono text-[#6C7F91] dark:text-[#8498AC] tabular-nums mt-0.5">
                {today}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveAdminSection('calendar')}
              className="px-3.5 py-1.5 rounded-xl bg-[#087F83]/10 dark:bg-[#20D9D0]/10 border border-[#087F83]/20 dark:border-[#20D9D0]/25 text-xs font-bold text-[#087F83] dark:text-[#20D9D0] hover:bg-[#087F83]/20 transition-colors cursor-pointer"
            >
              {language === 'ar' ? 'عرض التقويم' : 'Ouvrir calendrier'}
            </button>
          </div>

          {agendaFeedback && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#087F83]/12 dark:bg-[#20D9D0]/12 border border-[#20D9D0]/25 text-[#043B46] dark:text-[#20D9D0] text-xs font-semibold">
              {agendaFeedback}
            </div>
          )}

          {metrics.todayApts.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#6C7F91] dark:text-[#8498AC]">
              {language === 'ar' ? 'لا توجد مواعيد مسجلة لهذا اليوم.' : 'Aucun rendez-vous prévu aujourd’hui.'}
            </p>
          ) : (
            <div className="space-y-3">
              {metrics.todayApts
                .slice()
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((apt) => (
                  <div
                    key={apt.id}
                    className="p-4 rounded-2xl bg-[#F4F0F7]/70 dark:bg-[#10182B]/90 border border-[#E2D6EC] dark:border-white/[0.06] hover:border-[#087F83]/45 dark:hover:border-[#20D9D0]/35 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-[#151E32] border border-[#D8CCE2] dark:border-white/[0.08] text-center shrink-0">
                        <p className="font-mono text-sm font-bold tabular-nums text-[#087F83] dark:text-[#20D9D0]">
                          {apt.time}
                        </p>
                        <p className="text-[11px] text-[#6C7F91] dark:text-[#8498AC] tabular-nums">
                          {apt.durationMinutes}m
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#142A35] dark:text-white">{apt.patientName}</p>
                        <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-0.5">
                          {apt.serviceLabel} · {STATUS_LABELS[apt.status][language]}
                          {apt.arrived ? (language === 'ar' ? ' · وصل' : ' · Arrivé(e)') : ''}
                        </p>
                        {apt.notes && (
                          <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] mt-1">{apt.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {!apt.arrived && apt.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(apt.id, 'confirmed', true)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#8739A5]/15 dark:bg-[#8739A5]/25 border border-[#CFA6E8]/30 text-[#612C7A] dark:text-[#CFA6E8] text-xs font-semibold hover:opacity-90 cursor-pointer"
                          title={language === 'ar' ? 'تأكيد الوصول' : 'Marquer arrivé'}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{language === 'ar' ? 'وصل' : 'Arrivé'}</span>
                        </button>
                      )}
                      {apt.status === 'confirmed' && (
                        <>
                          <button
                            type="button"
                            onClick={() => setActiveAdminSection('consultations')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#087F83]/15 dark:bg-[#20D9D0]/15 border border-[#20D9D0]/30 text-[#043B46] dark:text-[#20D9D0] text-xs font-semibold hover:opacity-90 cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'بدء' : 'Démarrer'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(apt.id, 'completed')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'إنهاء' : 'Terminer'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Pending Requests Queue */}
        <div className="xl:col-span-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-base font-bold text-[#142A35] dark:text-white">
              {language === 'ar' ? 'طلبات تحتاج تأكيداً' : 'Demandes à confirmer'}
            </h2>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-xs font-mono font-bold text-amber-700 dark:text-amber-300 tabular-nums">
              {metrics.pendingRequests.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {metrics.pendingRequests.slice(0, 5).map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-2xl bg-[#F4F0F7]/70 dark:bg-[#10182B]/90 border border-[#E2D6EC] dark:border-white/[0.06] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#142A35] dark:text-white truncate">{req.patientName}</p>
                  <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] font-mono tabular-nums truncate mt-0.5">
                    {req.date} · {req.time}
                  </p>
                  <p className="text-[11px] text-[#612C7A] dark:text-[#CFA6E8] truncate mt-0.5">
                    {req.serviceLabel}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(req.id, 'confirmed')}
                    className="p-2.5 rounded-xl bg-[#087F83]/15 dark:bg-[#20D9D0]/15 border border-[#20D9D0]/25 text-[#087F83] dark:text-[#20D9D0] hover:bg-[#20D9D0]/25 transition-colors cursor-pointer"
                    title={language === 'ar' ? 'تأكيد الموعد' : 'Confirmer'}
                  >
                    <CalendarCheck2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(req.id, 'cancelled')}
                    className="p-2.5 rounded-xl bg-rose-500/12 border border-rose-400/25 text-rose-600 dark:text-rose-300 hover:bg-rose-500/22 transition-colors cursor-pointer"
                    title={language === 'ar' ? 'رفض/إلغاء' : 'Annuler'}
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {metrics.pendingRequests.length === 0 && (
              <p className="py-10 text-center text-sm text-[#6C7F91] dark:text-[#8498AC]">
                {language === 'ar' ? 'لا توجد طلبات معلقة حالياً.' : 'Aucune demande en attente.'}
              </p>
            )}
          </div>

          {metrics.overdueFollowUpsCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveAdminSection('follow-ups')}
              className="mt-4 w-full px-4 py-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center gap-2.5 hover:bg-amber-500/15 transition-colors cursor-pointer"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-300" />
              <span>
                {language === 'ar'
                  ? `${metrics.overdueFollowUpsCount} تذكيرات متابعة متأخرة تحتاج إلى مراجعة.`
                  : `${metrics.overdueFollowUpsCount} rappels de suivi en retard à vérifier.`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Luminous Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-[#142A35] dark:text-white">
                {language === 'ar' ? 'المداخيل مقابل المصاريف (6 أشهر)' : 'Revenus vs Dépenses (6 mois)'}
              </h2>
              <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] mt-0.5">
                {language === 'ar' ? 'بالدينار الجزائري (بيانات تجريبية)' : 'En DZD (données fictives)'}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#087F83] dark:text-[#20D9D0]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#20D9D0]" />
                {language === 'ar' ? 'المداخيل' : 'Revenus'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#8739A5] dark:text-[#CFA6E8]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8739A5]" />
                {language === 'ar' ? 'المصاريف' : 'Dépenses'}
              </span>
            </div>
          </div>
          <div className="h-[275px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financialSeries}>
                <defs>
                  <linearGradient id="revGradLuxury" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D9D0" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#20D9D0" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="expGradLuxury" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8739A5" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#8739A5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(97,44,122,0.1)'}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: isDark ? '#8FA2B2' : '#5E7083' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: isDark ? '#8FA2B2' : '#5E7083' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value), language)}
                  contentStyle={tooltipStyle}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={language === 'ar' ? 'المداخيل' : 'Revenus'}
                  stroke="#20D9D0"
                  strokeWidth={2.5}
                  fill="url(#revGradLuxury)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name={language === 'ar' ? 'المصاريف' : 'Dépenses'}
                  stroke="#8739A5"
                  strokeWidth={2.5}
                  fill="url(#expGradLuxury)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-[#142A35] dark:text-white">
                {language === 'ar' ? 'توزيع حالات المواعيد' : 'Statuts des rendez-vous'}
              </h2>
              <p className="text-xs text-[#6C7F91] dark:text-[#8498AC] mt-0.5">
                {language === 'ar' ? 'إجمالي الحركة' : 'Répartition globale'}
              </p>
            </div>
            <Clock className="w-4 h-4 text-[#087F83] dark:text-[#20D9D0]" />
          </div>
          <div className="h-[275px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChart}>
                <defs>
                  <linearGradient id="barGradLuxury" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#20D9D0" />
                    <stop offset="100%" stopColor="#8739A5" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(97,44,122,0.1)'}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: isDark ? '#8FA2B2' : '#5E7083' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: isDark ? '#8FA2B2' : '#5E7083' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(8,127,131,0.06)' }} />
                <Bar
                  dataKey="count"
                  name={language === 'ar' ? 'العدد' : 'Nombre'}
                  fill="url(#barGradLuxury)"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
