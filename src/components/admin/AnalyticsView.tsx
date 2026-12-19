import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { formatCurrency } from '../../data/i18n';

export const AnalyticsView: React.FC = () => {
  const { state, language, theme } = useClinic();
  const isDark = theme === 'dark';
  const [range, setRange] = useState<'today' | 'week' | 'month' | 'year' | 'custom'>('year');
  const [customStart, setCustomStart] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 3);
    return d.toISOString().slice(0, 10);
  });
  const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().slice(0, 10));

  const bounds = useMemo(() => {
    const now = new Date();
    const end = now.toISOString().slice(0, 10);
    if (range === 'today') return { start: end, end };
    if (range === 'week') {
      const s = new Date(now);
      s.setDate(s.getDate() - 7);
      return { start: s.toISOString().slice(0, 10), end };
    }
    if (range === 'month') {
      return { start: `${end.slice(0, 7)}-01`, end };
    }
    if (range === 'custom') return { start: customStart, end: customEnd };
    const y = new Date(now);
    y.setFullYear(y.getFullYear() - 1);
    return { start: y.toISOString().slice(0, 10), end };
  }, [range, customStart, customEnd]);

  const stats = useMemo(() => {
    const inRange = (d: string) => d >= bounds.start && d <= bounds.end;
    const newPatients = state.patients.filter((p) => inRange(p.registrationDate)).length;
    const returningPatients = Math.max(0, state.patients.length - newPatients);
    const completed = state.appointments.filter((a) => a.status === 'completed' && inRange(a.date)).length;
    const cancelled = state.appointments.filter((a) => a.status === 'cancelled' && inRange(a.date)).length;
    const revenue = state.incomes.filter((i) => inRange(i.date)).reduce((a, i) => a + i.paidAmountDzd, 0);
    const expenses = state.expenses.filter((e) => inRange(e.date)).reduce((a, e) => a + e.amountDzd, 0);
    return {
      totalPatients: state.patients.length,
      newPatients,
      returningPatients,
      completed,
      cancelled,
      revenue,
      expenses,
      netProfit: revenue - expenses,
    };
  }, [state, bounds]);

  // Privacy-safe anonymized service volume
  const serviceVolume = useMemo(() => {
    return state.services
      .map((srv) => ({
        name: srv.title[language].slice(0, 22),
        count: state.appointments.filter((a) => a.serviceId === srv.id).length,
      }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [state.services, state.appointments, language]);

  const monthlyTrend = useMemo(() => {
    const rows: Array<{ label: string; revenue: number; profit: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const rev = state.incomes.filter((x) => x.date.startsWith(key)).reduce((a, x) => a + x.paidAmountDzd, 0);
      const exp = state.expenses.filter((x) => x.date.startsWith(key)).reduce((a, x) => a + x.amountDzd, 0);
      rows.push({
        label: d.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-FR', { month: 'short' }),
        revenue: rev,
        profit: rev - exp,
      });
    }
    return rows;
  }, [state.incomes, state.expenses, language]);

  const tooltipStyle = isDark
    ? {
        backgroundColor: 'rgba(11, 16, 32, 0.94)',
        borderColor: 'rgba(255,255,255,0.12)',
        borderRadius: 14,
        fontSize: 12,
        color: '#F3F6F8',
      }
    : {
        backgroundColor: 'rgba(255,255,255,0.97)',
        borderColor: '#D8CCE2',
        borderRadius: 14,
        fontSize: 12,
        color: '#142A35',
      };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {language === 'ar' ? 'التحليلات المتقدمة (مجهولة الهوية)' : 'Analytique avancée (anonymisée)'}
          </h1>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#087F83] dark:text-[#20D9D0] mt-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {language === 'ar'
                ? 'لا تُعرض أي هويات للمرضى داخل الإحصائيات العامة التزاماً بالخصوصية.'
                : 'Aucune identité de patient n’est exposée dans les statistiques générales.'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] self-start backdrop-blur-md">
          {([
            ['today', language === 'ar' ? 'اليوم' : 'Aujourd’hui'],
            ['week', language === 'ar' ? 'الأسبوع' : 'Semaine'],
            ['month', language === 'ar' ? 'الشهر' : 'Mois'],
            ['year', language === 'ar' ? 'السنة' : 'Année'],
            ['custom', language === 'ar' ? 'مخصص' : 'Personnalisé'],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setRange(k)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                range === k
                  ? 'bg-gradient-to-r from-[#087F83] to-[#8739A5] text-white shadow-md'
                  : 'text-[#5E7083] dark:text-[#96A9BC] hover:text-[#142A35] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap items-center gap-3">
          <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="px-3.5 py-2 rounded-xl border bg-white/90 dark:bg-[#151E32] border-[#D8CCE2] dark:border-white/[0.1] text-xs" />
          <span className="text-xs text-[#6C7F91]">→</span>
          <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="px-3.5 py-2 rounded-xl border bg-white/90 dark:bg-[#151E32] border-[#D8CCE2] dark:border-white/[0.1] text-xs" />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="luxury-card-hover p-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08]">
          <p className="text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC]">{language === 'ar' ? 'إجمالي الملفات' : 'Total dossiers'}</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#142A35] dark:text-white">{stats.totalPatients}</p>
          <p className="mt-1.5 text-xs font-medium text-[#087F83] dark:text-[#20D9D0] tabular-nums">
            +{stats.newPatients} {language === 'ar' ? 'جديد' : 'nouveaux'} · {stats.returningPatients} {language === 'ar' ? 'متابع' : 'récurrents'}
          </p>
        </div>
        <div className="luxury-card-hover p-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08]">
          <p className="text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC]">{language === 'ar' ? 'مكتملة / ملغاة' : 'Terminés / Annulés'}</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#142A35] dark:text-white">
            {stats.completed} / {stats.cancelled}
          </p>
        </div>
        <div className="luxury-card-hover p-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08]">
          <p className="text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC]">{language === 'ar' ? 'مداخيل الفترة' : 'Revenus période'}</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#087F83] dark:text-[#20D9D0]">
            {formatCurrency(stats.revenue, language)}
          </p>
        </div>
        <div className="luxury-card-hover p-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08]">
          <p className="text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC]">{language === 'ar' ? 'صافي ربح الفترة' : 'Profit net période'}</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#612C7A] dark:text-[#CFA6E8]">
            {formatCurrency(stats.netProfit, language)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          <h2 className="text-base font-bold mb-4 text-[#142A35] dark:text-white">
            {language === 'ar' ? 'تطور النشاط المالي وصافي الربح' : 'Évolution revenus & bénéfice net'}
          </h2>
          <div className="h-[290px]" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="anaRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D9D0" stopOpacity={0.36} />
                    <stop offset="95%" stopColor="#20D9D0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="anaProfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8739A5" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#8739A5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(97,44,122,0.1)'} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: isDark ? '#8FA2B2' : '#5E7083' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: isDark ? '#8FA2B2' : '#5E7083' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatCurrency(Number(v), language)} contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="revenue" name={language === 'ar' ? 'مداخيل' : 'Revenus'} stroke="#20D9D0" strokeWidth={2.5} fill="url(#anaRevGrad)" />
                <Area type="monotone" dataKey="profit" name={language === 'ar' ? 'صافي الربح' : 'Bénéfice'} stroke="#8739A5" strokeWidth={2.5} fill="url(#anaProfGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
          <h2 className="text-base font-bold mb-4 text-[#142A35] dark:text-white">
            {language === 'ar' ? 'حجم الطلبات حسب نوع الاستشارة' : 'Demandes par type de service'}
          </h2>
          <div className="h-[290px]" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serviceVolume} layout="vertical" margin={{ left: 20 }}>
                <defs>
                  <linearGradient id="anaBarGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#087F83" />
                    <stop offset="100%" stopColor="#CFA6E8" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(97,44,122,0.1)'} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: isDark ? '#8FA2B2' : '#5E7083' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={135} tick={{ fontSize: 11, fill: isDark ? '#B6C5D1' : '#4C6073' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name={language === 'ar' ? 'المواعيد' : 'RDV'} fill="url(#anaBarGrad)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
