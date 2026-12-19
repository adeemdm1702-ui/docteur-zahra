import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Plus, Printer, Trash2, X, Wallet, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import {
  EXPENSE_CATEGORY_LABELS,
  formatCurrency,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  UI_TEXT,
} from '../../data/i18n';
import { ExpenseRecord, PaymentMethod, PaymentStatus } from '../../types/clinic';

type FinanceTab = 'income' | 'expenses' | 'financial-reports';
const PIE_COLORS = ['#20D9D0', '#8739A5', '#087F83', '#CFA6E8', '#10B981', '#F472B6', '#94A3B8'];

export const FinanceView: React.FC<{ initialTab: FinanceTab }> = ({ initialTab }) => {
  const { state, language, theme, addIncome, deleteIncome, addExpense, deleteExpense } = useClinic();
  const t = UI_TEXT[language];
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<FinanceTab>(initialTab);
  React.useEffect(() => setTab(initialTab), [initialTab]);

  const [incomeModal, setIncomeModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);

  const [incForm, setIncForm] = useState({
    patientLabel: state.patients[0]?.fullName || '',
    amountDzd: '3000',
    paidAmountDzd: '3000',
    paymentMethod: 'cash' as PaymentMethod,
    status: 'paid' as PaymentStatus,
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const [expForm, setExpForm] = useState({
    category: 'supplies' as ExpenseRecord['category'],
    amountDzd: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
  });

  const summary = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const month = today.slice(0, 7);
    const year = today.slice(0, 4);
    const totalIncome = state.incomes.reduce((a, i) => a + i.paidAmountDzd, 0);
    const totalExpenses = state.expenses.reduce((a, e) => a + e.amountDzd, 0);
    const monthlyIncome = state.incomes.filter((i) => i.date.startsWith(month)).reduce((a, i) => a + i.paidAmountDzd, 0);
    const dailyIncome = state.incomes.filter((i) => i.date === today).reduce((a, i) => a + i.paidAmountDzd, 0);
    const annualIncome = state.incomes.filter((i) => i.date.startsWith(year)).reduce((a, i) => a + i.paidAmountDzd, 0);
    const outstanding = state.incomes.reduce((a, i) => a + Math.max(0, i.amountDzd - i.paidAmountDzd), 0);
    return {
      totalIncome,
      totalExpenses,
      netProfit: totalIncome - totalExpenses,
      monthlyIncome,
      dailyIncome,
      annualIncome,
      outstanding,
    };
  }, [state.incomes, state.expenses]);

  const expenseBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    state.expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amountDzd;
    });
    return Object.entries(map).map(([cat, value]) => ({
      name: EXPENSE_CATEGORY_LABELS[cat as ExpenseRecord['category']][language],
      value,
    }));
  }, [state.expenses, language]);

  const comparisonData = useMemo(() => {
    const rows: Array<{ month: string; income: number; expense: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-FR', { month: 'short' });
      rows.push({
        month: label,
        income: state.incomes.filter((x) => x.date.startsWith(key)).reduce((a, x) => a + x.paidAmountDzd, 0),
        expense: state.expenses.filter((x) => x.date.startsWith(key)).reduce((a, x) => a + x.amountDzd, 0),
      });
    }
    return rows;
  }, [state.incomes, state.expenses, language]);

  const exportCsv = () => {
    const headers = ['Type', 'Reference', 'Date', 'Label/Category', 'AmountDZD', 'PaidDZD', 'Status'];
    const rows = [
      ...state.incomes.map((i) => ['Income', i.reference, i.date, i.patientLabel, i.amountDzd, i.paidAmountDzd, i.status]),
      ...state.expenses.map((e) => ['Expense', e.reference, e.date, e.category, e.amountDzd, e.amountDzd, 'paid']),
    ];
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dose-despoir-finance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(incForm.amountDzd) || 0;
    const paid = Number(incForm.paidAmountDzd) || 0;
    addIncome({
      patientLabel: incForm.patientLabel.trim() || (language === 'ar' ? 'مريض عام' : 'Patient'),
      amountDzd: amount,
      paidAmountDzd: paid,
      paymentMethod: incForm.paymentMethod,
      date: incForm.date,
      status: paid >= amount ? 'paid' : paid > 0 ? 'partial' : 'unpaid',
      notes: incForm.notes.trim() || undefined,
    });
    setIncomeModal(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(expForm.amountDzd) || 0;
    if (!amount) return;
    addExpense({
      category: expForm.category,
      amountDzd: amount,
      date: expForm.date,
      description: expForm.description.trim() || EXPENSE_CATEGORY_LABELS[expForm.category][language],
    });
    setExpenseModal(false);
    setExpForm((p) => ({ ...p, amountDzd: '', description: '' }));
  };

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

  const inputCls =
    'w-full px-4 py-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] bg-[#F4F0F7]/70 dark:bg-[#151E32] text-[#142A35] dark:text-white text-sm focus:outline-none focus:border-[#087F83] dark:focus:border-[#20D9D0]/60 focus:ring-2 focus:ring-[#20D9D0]/20 transition-all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {tab === 'income' && (language === 'ar' ? 'إدارة المداخيل' : 'Gestion des revenus')}
            {tab === 'expenses' && (language === 'ar' ? 'إدارة المصاريف' : 'Gestion des dépenses')}
            {tab === 'financial-reports' && (language === 'ar' ? 'التقارير المالية' : 'Rapports financiers')}
          </h1>
          <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-1">
            {language === 'ar' ? 'بالدينار الجزائري (DZD) · وضع العرض التجريبي' : 'En Dinars Algériens (DZD) · Mode démo'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIncomeModal(true)}
            className="btn-luxury-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'مدخول' : 'Revenu'}</span>
          </button>
          <button
            type="button"
            onClick={() => setExpenseModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#32103F] to-[#8739A5] border border-[#CFA6E8]/30 text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'مصروف' : 'Dépense'}</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] bg-white/85 dark:bg-[#151E32]/85 text-xs font-semibold hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#087F83] dark:text-[#20D9D0]" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] bg-white/85 dark:bg-[#151E32]/85 text-xs font-semibold hover:border-[#CFA6E8]/50 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#612C7A] dark:text-[#CFA6E8]" />
            <span>{t.printReport}</span>
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#151E32]/85 border border-[#D8CCE2] dark:border-white/[0.08] w-fit no-print backdrop-blur-md">
        {([
          ['income', language === 'ar' ? 'المداخيل' : 'Revenus'],
          ['expenses', language === 'ar' ? 'المصاريف' : 'Dépenses'],
          ['financial-reports', language === 'ar' ? 'التقارير والرسوم' : 'Rapports'],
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

      {/* Fintech-Grade KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: language === 'ar' ? 'إجمالي المداخيل المحصّلة' : 'Total encaissé',
            value: formatCurrency(summary.totalIncome, language),
            color: 'text-[#087F83] dark:text-[#20D9D0]',
            icon: Wallet,
            iconBg: 'bg-gradient-to-br from-[#087F83] to-[#20D9D0]',
          },
          {
            label: language === 'ar' ? 'إجمالي المصاريف' : 'Total dépenses',
            value: formatCurrency(summary.totalExpenses, language),
            color: 'text-[#612C7A] dark:text-[#CFA6E8]',
            icon: CreditCard,
            iconBg: 'bg-gradient-to-br from-[#32103F] to-[#8739A5]',
          },
          {
            label: language === 'ar' ? 'صافي الربح' : 'Bénéfice net',
            value: formatCurrency(summary.netProfit, language),
            color: 'text-emerald-600 dark:text-emerald-300',
            icon: TrendingUp,
            iconBg: 'bg-gradient-to-br from-emerald-700 to-emerald-400',
          },
          {
            label: language === 'ar' ? 'أرصدة مستحقة' : 'Soldes restants',
            value: formatCurrency(summary.outstanding, language),
            color: 'text-amber-600 dark:text-amber-300',
            icon: AlertCircle,
            iconBg: 'bg-gradient-to-br from-amber-600 to-amber-400',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="luxury-card-hover p-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#5E7083] dark:text-[#96A9BC]">{card.label}</p>
                <div className={`w-9 h-9 rounded-xl ${card.iconBg} flex items-center justify-center shadow-md`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className={`mt-3 text-2xl font-extrabold tabular-nums tracking-tight ${card.color}`}>
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* INCOME TABLE */}
      {tab === 'income' && (
        <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F0F7]/90 dark:bg-[#10182B] border-b border-[#D8CCE2] dark:border-white/[0.07] text-xs text-[#5E7083] dark:text-[#8CA0B4]">
                <tr>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'المرجع' : 'Référence'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'المريض / البيان' : 'Patient / Libellé'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الطريقة' : 'Méthode'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="text-end px-4 py-3.5 font-semibold">{language === 'ar' ? 'المدفوع' : 'Payé'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الحالة' : 'Statut'}</th>
                  <th className="text-end px-4 py-3.5 font-semibold no-print" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DAF0] dark:divide-white/[0.06]">
                {state.incomes
                  .slice()
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((inc) => (
                    <tr key={inc.id} className="hover:bg-[#F4F0F7]/65 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs text-[#087F83] dark:text-[#20D9D0] tabular-nums">{inc.reference}</td>
                      <td className="px-4 py-3.5 font-bold text-[#142A35] dark:text-white">{inc.patientLabel}</td>
                      <td className="px-4 py-3.5 text-xs text-[#6C7F91] dark:text-[#8498AC]">{PAYMENT_METHOD_LABELS[inc.paymentMethod][language]}</td>
                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums">{inc.date}</td>
                      <td className="px-4 py-3.5 text-end font-extrabold tabular-nums">{formatCurrency(inc.paidAmountDzd, language)}</td>
                      <td className={`px-4 py-3.5 text-xs font-bold ${PAYMENT_STATUS_LABELS[inc.status].colorClass}`}>
                        {PAYMENT_STATUS_LABELS[inc.status][language]}
                      </td>
                      <td className="px-4 py-3.5 text-end no-print">
                        <button type="button" onClick={() => deleteIncome(inc.id)} className="p-1.5 rounded-lg text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EXPENSES TABLE */}
      {tab === 'expenses' && (
        <div className="rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F0F7]/90 dark:bg-[#10182B] border-b border-[#D8CCE2] dark:border-white/[0.07] text-xs text-[#5E7083] dark:text-[#8CA0B4]">
                <tr>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'المرجع' : 'Référence'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الفئة' : 'Catégorie'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'الوصف' : 'Description'}</th>
                  <th className="text-start px-4 py-3.5 font-semibold">{language === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="text-end px-4 py-3.5 font-semibold">{language === 'ar' ? 'المبلغ' : 'Montant'}</th>
                  <th className="text-end px-4 py-3.5 font-semibold no-print" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DAF0] dark:divide-white/[0.06]">
                {state.expenses
                  .slice()
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((exp) => (
                    <tr key={exp.id} className="hover:bg-[#F4F0F7]/65 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs text-[#612C7A] dark:text-[#CFA6E8] tabular-nums">{exp.reference}</td>
                      <td className="px-4 py-3.5 font-bold text-xs">{EXPENSE_CATEGORY_LABELS[exp.category][language]}</td>
                      <td className="px-4 py-3.5 text-xs text-[#4C6073] dark:text-[#B6C5D1]">{exp.description}</td>
                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums">{exp.date}</td>
                      <td className="px-4 py-3.5 text-end font-extrabold tabular-nums">{formatCurrency(exp.amountDzd, language)}</td>
                      <td className="px-4 py-3.5 text-end no-print">
                        <button type="button" onClick={() => deleteExpense(exp.id)} className="p-1.5 rounded-lg text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FINANCIAL REPORTS & CHARTS */}
      {tab === 'financial-reports' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
            <h2 className="text-base font-bold mb-4 text-[#142A35] dark:text-white">
              {language === 'ar' ? 'مقارنة المداخيل والمصاريف الشهرية' : 'Comparaison revenus & dépenses'}
            </h2>
            <div className="h-[290px]" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <defs>
                    <linearGradient id="finIncGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#20D9D0" />
                      <stop offset="100%" stopColor="#087F83" />
                    </linearGradient>
                    <linearGradient id="finExpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#CFA6E8" />
                      <stop offset="100%" stopColor="#8739A5" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(97,44,122,0.1)'} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: isDark ? '#8FA2B2' : '#5E7083' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? '#8FA2B2' : '#5E7083' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v), language)} contentStyle={tooltipStyle} />
                  <Bar dataKey="income" name={language === 'ar' ? 'مداخيل' : 'Revenus'} fill="url(#finIncGrad)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" name={language === 'ar' ? 'مصاريف' : 'Dépenses'} fill="url(#finExpGrad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-2xl bg-white/90 dark:bg-[#151E32]/85 backdrop-blur-xl border border-[#D8CCE2]/85 dark:border-white/[0.08] p-6">
            <h2 className="text-base font-bold mb-4 text-[#142A35] dark:text-white">
              {language === 'ar' ? 'توزيع المصاريف حسب الفئة' : 'Répartition des dépenses'}
            </h2>
            <div className="h-[290px]" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={98}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {expenseBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(Number(v), language)} contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Income Modal */}
      {incomeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setIncomeModal(false)} />
          <form onSubmit={handleAddIncome} className="relative w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl p-6 sm:p-7 space-y-4 shadow-2xl border border-[#D8CCE2] dark:border-white/[0.12]">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#142A35] dark:text-white">{language === 'ar' ? 'تسجيل مدخول جديد' : 'Nouveau revenu'}</h3>
              <button type="button" onClick={() => setIncomeModal(false)} className="p-1.5 rounded-lg hover:bg-[#F4F0F7] dark:hover:bg-white/[0.08] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" required value={incForm.patientLabel} onChange={(e) => setIncForm({ ...incForm, patientLabel: e.target.value })} placeholder={language === 'ar' ? 'المريض / المرجع' : 'Patient / Référence'} className={inputCls} />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" required value={incForm.amountDzd} onChange={(e) => setIncForm({ ...incForm, amountDzd: e.target.value })} placeholder="المبلغ (DZD)" className={inputCls} />
              <input type="number" required value={incForm.paidAmountDzd} onChange={(e) => setIncForm({ ...incForm, paidAmountDzd: e.target.value })} placeholder="المدفوع (DZD)" className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={incForm.paymentMethod} onChange={(e) => setIncForm({ ...incForm, paymentMethod: e.target.value as PaymentMethod })} className={inputCls}>
                {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((m) => (
                  <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m][language]}</option>
                ))}
              </select>
              <input type="date" value={incForm.date} onChange={(e) => setIncForm({ ...incForm, date: e.target.value })} className={inputCls} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIncomeModal(false)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">{t.cancel}</button>
              <button type="submit" className="btn-luxury-primary px-5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer">{t.save}</button>
            </div>
          </form>
        </div>
      )}

      {/* Expense Modal */}
      {expenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <div className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-md" onClick={() => setExpenseModal(false)} />
          <form onSubmit={handleAddExpense} className="relative w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl p-6 sm:p-7 space-y-4 shadow-2xl border border-[#D8CCE2] dark:border-white/[0.12]">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#142A35] dark:text-white">{language === 'ar' ? 'تسجيل مصروف جديد' : 'Nouvelle dépense'}</h3>
              <button type="button" onClick={() => setExpenseModal(false)} className="p-1.5 rounded-lg hover:bg-[#F4F0F7] dark:hover:bg-white/[0.08] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <select value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value as ExpenseRecord['category'] })} className={inputCls}>
              {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseRecord['category'][]).map((c) => (
                <option key={c} value={c}>{EXPENSE_CATEGORY_LABELS[c][language]}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" required value={expForm.amountDzd} onChange={(e) => setExpForm({ ...expForm, amountDzd: e.target.value })} placeholder="المبلغ (DZD)" className={inputCls} />
              <input type="date" value={expForm.date} onChange={(e) => setExpForm({ ...expForm, date: e.target.value })} className={inputCls} />
            </div>
            <input type="text" value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} placeholder={language === 'ar' ? 'وصف المصروف' : 'Description'} className={inputCls} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setExpenseModal(false)} className="px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] text-xs font-semibold cursor-pointer">{t.cancel}</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#32103F] to-[#8739A5] border border-[#CFA6E8]/25 text-white text-xs font-bold cursor-pointer">{t.save}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
