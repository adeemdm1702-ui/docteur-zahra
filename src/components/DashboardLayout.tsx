import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  CalendarCheck2,
  ClipboardList,
  Compass,
  CreditCard,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Receipt,
  Settings,
  Stethoscope,
  Sun,
  TrendingUp,
  Users,
  Wallet,
  X,
  Printer,
  Clock,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { LogoMark } from './DoseLogo3D';
import { GuidedTourModal } from './GuidedTourModal';
import { OverviewView } from './admin/OverviewView';
import { PatientsView } from './admin/PatientsView';
import { AppointmentsView } from './admin/AppointmentsView';
import { CalendarView } from './admin/CalendarView';
import { ClinicalView } from './admin/ClinicalView';
import { FinanceView } from './admin/FinanceView';
import { AnalyticsView } from './admin/AnalyticsView';
import { NotificationsView } from './admin/NotificationsView';
import { SettingsView } from './admin/SettingsView';
import { NAV_LABELS, UI_TEXT } from '../data/i18n';
import { AdminSection } from '../types/clinic';

const SIDEBAR_ITEMS: Array<{
  key: AdminSection;
  icon: React.FC<{ className?: string }>;
  group: 'main' | 'clinical' | 'finance' | 'system';
}> = [
  { key: 'dashboard', icon: LayoutDashboard, group: 'main' },
  { key: 'command-center', icon: Compass, group: 'main' },
  { key: 'patients', icon: Users, group: 'main' },
  { key: 'appointments', icon: CalendarCheck2, group: 'main' },
  { key: 'calendar', icon: Calendar, group: 'main' },
  { key: 'medical-records', icon: FileText, group: 'clinical' },
  { key: 'consultations', icon: Stethoscope, group: 'clinical' },
  { key: 'diagnoses', icon: ClipboardList, group: 'clinical' },
  { key: 'follow-ups', icon: Clock, group: 'clinical' },
  { key: 'income', icon: Wallet, group: 'finance' },
  { key: 'expenses', icon: CreditCard, group: 'finance' },
  { key: 'financial-reports', icon: Receipt, group: 'finance' },
  { key: 'analytics', icon: BarChart3, group: 'system' },
  { key: 'notifications', icon: Bell, group: 'system' },
  { key: 'settings', icon: Settings, group: 'system' },
];

export const DashboardLayout: React.FC = () => {
  const {
    state,
    language,
    theme,
    activeAdminSection,
    setActiveAdminSection,
    setLanguage,
    setTheme,
    setViewMode,
    setTourOpen,
    logout,
  } = useClinic();
  const t = UI_TEXT[language];
  const labels = NAV_LABELS[language];

  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const pendingCount = state.appointments.filter((a) => a.status === 'pending').length;

  const formattedDate = new Date().toLocaleDateString(
    language === 'ar' ? 'ar-DZ' : 'fr-FR',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
  );

  const handleQuickAction = (action: string) => {
    setFabOpen(false);
    if (action === 'patient') setActiveAdminSection('patients');
    else if (action === 'appointment') setActiveAdminSection('appointments');
    else if (action === 'consultation') setActiveAdminSection('consultations');
    else if (action === 'diagnosis') setActiveAdminSection('diagnoses');
    else if (action === 'follow-up') setActiveAdminSection('follow-ups');
    else if (action === 'income') setActiveAdminSection('income');
    else if (action === 'expense') setActiveAdminSection('expenses');
    else if (action === 'report') setActiveAdminSection('financial-reports');
  };

  const groupLabels: Record<'main' | 'clinical' | 'finance' | 'system', string> =
    language === 'ar'
      ? {
          main: 'الإدارة الرئيسية',
          clinical: 'السجل السريري',
          finance: 'المالية',
          system: 'التحليلات والنظام',
        }
      : {
          main: 'Principal',
          clinical: 'Clinique',
          finance: 'Finances',
          system: 'Système',
        };

  const renderSidebarContent = (isCompact: boolean, onNavigate?: () => void) => (
    <div className="relative flex flex-col h-full bg-[#0B1020] text-[#CBD9E6] border-e border-white/[0.07] overflow-hidden">
      {/* Subtle sidebar atmospheric glows */}
      <div className="pointer-events-none absolute -top-20 -start-20 w-52 h-52 rounded-full bg-[#087F83]/18 blur-[80px]" />
      <div className="pointer-events-none absolute bottom-10 -end-16 w-48 h-48 rounded-full bg-[#8739A5]/18 blur-[80px]" />

      {/* Brand */}
      <div
        className={`relative z-10 h-18 flex items-center ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        } border-b border-white/[0.07] shrink-0`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-0.5 rounded-xl bg-gradient-to-br from-[#20D9D0]/50 to-[#CFA6E8]/50 shrink-0 shadow-[0_0_20px_rgba(32,217,208,0.2)]">
            <LogoMark className="w-9 h-9 rounded-[10px]" />
          </div>
          {!isCompact && (
            <div className="min-w-0">
              <p
                className="text-sm font-extrabold text-white tracking-tight truncate"
                style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
              >
                Dose d&apos;espoir
              </p>
              <p className="text-[11px] text-[#20D9D0]/85 truncate">{state.settings.doctorName}</p>
            </div>
          )}
        </div>
        {!onNavigate && !isCompact && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label={language === 'ar' ? 'طي القائمة' : 'Réduire'}
            className="p-1.5 rounded-lg text-[#889EB2] hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {!onNavigate && isCompact && (
        <div className="relative z-10 flex justify-center pt-3">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label={language === 'ar' ? 'توسيع القائمة' : 'Développer'}
            className="p-2 rounded-xl text-[#889EB2] hover:text-[#20D9D0] hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation items grouped */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-2.5 py-4 space-y-4">
        {(['main', 'clinical', 'finance', 'system'] as const).map((groupKey) => {
          const items = SIDEBAR_ITEMS.filter((i) => i.group === groupKey);
          return (
            <div key={groupKey} className="space-y-1">
              {!isCompact && (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#62778D]">
                  {groupLabels[groupKey]}
                </p>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const active = activeAdminSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    title={isCompact ? labels[item.key] : undefined}
                    onClick={() => {
                      setActiveAdminSection(item.key);
                      onNavigate?.();
                    }}
                    className={`relative w-full flex items-center ${
                      isCompact ? 'justify-center px-2' : 'justify-between px-3'
                    } py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer group ${
                      active ? 'text-white' : 'text-[#A2B6C9] hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={onNavigate ? 'mobileSidebarActiveGlow' : 'desktopSidebarActiveGlow'}
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#087F83]/35 via-[#087F83]/18 to-[#8739A5]/28 border border-[#20D9D0]/35 shadow-[0_0_24px_-6px_rgba(32,217,208,0.45)]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? 'text-[#20D9D0]' : 'text-[#7A90A6] group-hover:text-[#CFA6E8]'
                        }`}
                      />
                      {!isCompact && <span className="truncate">{labels[item.key]}</span>}
                    </span>
                    {!isCompact && item.key === 'appointments' && pendingCount > 0 && (
                      <span className="relative z-10 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-400/15 text-amber-300 border border-amber-400/25 tabular-nums">
                        {pendingCount}
                      </span>
                    )}
                    {!isCompact && item.key === 'notifications' && unreadCount > 0 && (
                      <span className="relative z-10 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#20D9D0]/15 text-[#20D9D0] border border-[#20D9D0]/30 tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="relative z-10 p-2.5 border-t border-white/[0.07] space-y-1 shrink-0">
        <button
          type="button"
          title={isCompact ? (language === 'ar' ? 'الجولة التعريفية' : 'Visite guidée') : undefined}
          onClick={() => {
            setTourOpen(true);
            onNavigate?.();
          }}
          className={`w-full flex items-center ${
            isCompact ? 'justify-center' : ''
          } gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#CFA6E8] hover:bg-[#8739A5]/15 transition-colors cursor-pointer`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          {!isCompact && <span>{language === 'ar' ? 'الجولة التعريفية' : 'Visite guidée'}</span>}
        </button>
        <button
          type="button"
          title={isCompact ? t.backToSite : undefined}
          onClick={() => setViewMode('public')}
          className={`w-full flex items-center ${
            isCompact ? 'justify-center' : ''
          } gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#A2B6C9] hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer`}
        >
          <Globe className="w-4 h-4 shrink-0" />
          {!isCompact && <span>{t.backToSite}</span>}
        </button>
        <button
          type="button"
          title={isCompact ? t.logout : undefined}
          onClick={logout}
          className={`w-full flex items-center ${
            isCompact ? 'justify-center' : ''
          } gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/12 transition-colors cursor-pointer`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCompact && <span>{t.logout}</span>}
        </button>
      </div>
    </div>
  );

  const quickActions = [
    { key: 'patient', icon: Users, label: language === 'ar' ? 'إضافة مريض' : 'Ajouter patient', color: 'text-[#20D9D0]' },
    { key: 'appointment', icon: CalendarCheck2, label: language === 'ar' ? 'إنشاء موعد' : 'Créer RDV', color: 'text-[#CFA6E8]' },
    { key: 'consultation', icon: Stethoscope, label: language === 'ar' ? 'تسجيل استشارة' : 'Consultation', color: 'text-emerald-400' },
    { key: 'diagnosis', icon: ClipboardList, label: language === 'ar' ? 'إضافة تشخيص' : 'Diagnostic', color: 'text-[#CFA6E8]' },
    { key: 'follow-up', icon: Clock, label: language === 'ar' ? 'إنشاء متابعة' : 'Suivi', color: 'text-amber-300' },
    { key: 'income', icon: TrendingUp, label: language === 'ar' ? 'إضافة مدخول' : 'Revenu', color: 'text-[#20D9D0]' },
    { key: 'expense', icon: Activity, label: language === 'ar' ? 'إضافة مصروف' : 'Dépense', color: 'text-rose-300' },
    { key: 'report', icon: Printer, label: language === 'ar' ? 'تقرير مالي' : 'Rapport', color: 'text-sky-300' },
  ];

  const doctorInitials = language === 'ar' ? 'ز.ب' : 'ZB';

  return (
    <div className="relative min-h-screen flex bg-[#F4F0F7] dark:bg-[#090D19] text-[#142A35] dark:text-[#EEF3F8] transition-colors duration-300">
      {/* Background atmospheric glow layer in dark mode */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden hidden dark:block no-print">
        <div className="absolute top-[-140px] start-[18%] w-[520px] h-[520px] rounded-full bg-[#087F83]/10 blur-[140px]" />
        <div className="absolute bottom-[-180px] end-[-60px] w-[520px] h-[520px] rounded-full bg-[#8739A5]/10 blur-[150px]" />
      </div>

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen no-print transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] z-20 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileDrawer && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawer(false)}
              className="absolute inset-0 bg-[#090D19]/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: language === 'ar' ? 290 : -290 }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? 290 : -290 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 bottom-0 start-0 w-72 max-w-[84vw] shadow-2xl"
            >
              {renderSidebarContent(false, () => setMobileDrawer(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Luxury Glass Top Header */}
        <header className="sticky top-0 z-30 h-18 px-4 sm:px-7 bg-white/80 dark:bg-[#0B1020]/75 backdrop-blur-xl border-b border-[#D8CCE2]/80 dark:border-white/[0.08] flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              className="lg:hidden p-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.1] hover:bg-[#EEE4F4] dark:hover:bg-white/[0.08] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <p className="text-sm sm:text-base font-extrabold text-[#142A35] dark:text-white truncate">
                  {language === 'ar' ? 'مرحباً دكتورة زهرة' : 'Bienvenue, Dr. Zahra'}
                </p>
                <span className="hidden md:inline-block h-1 w-1 rounded-full bg-[#087F83] dark:bg-[#20D9D0]" />
                <span className="hidden md:inline-block text-xs font-semibold text-[#612C7A] dark:text-[#CFA6E8] truncate">
                  {labels[activeAdminSection]}
                </span>
              </div>
              <p className="text-[11px] text-[#5F7182] dark:text-[#8CA0B4] truncate mt-0.5 capitalize">
                {formattedDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveAdminSection('notifications')}
              className="relative p-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.09] bg-white/70 dark:bg-white/[0.04] hover:border-[#087F83] dark:hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-[#142A35] dark:text-[#DCE5EC]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#8739A5] to-[#20D9D0] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-md">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
              className="px-3 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.09] bg-white/70 dark:bg-white/[0.04] text-xs font-bold hover:border-[#087F83] dark:hover:border-[#20D9D0]/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'ar' ? 'FR' : 'ع'}
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.09] bg-white/70 dark:bg-white/[0.04] hover:border-[#8739A5] dark:hover:border-[#CFA6E8]/50 transition-colors cursor-pointer"
              aria-label="Theme"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-[#612C7A]" />
              ) : (
                <Sun className="w-4 h-4 text-[#20D9D0]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveAdminSection('settings')}
              className="hidden sm:flex items-center gap-2 ps-1.5 pe-3 py-1 rounded-xl border border-[#D8CCE2] dark:border-white/[0.09] bg-white/70 dark:bg-white/[0.04] hover:border-[#087F83] dark:hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#087F83] to-[#8739A5] text-white text-[11px] font-bold flex items-center justify-center">
                {doctorInitials}
              </span>
              <span className="text-xs font-semibold text-[#142A35] dark:text-[#EEF3F8] hidden xl:inline">
                {language === 'ar' ? 'د. زهرة بلحسين' : 'Dr. Zahra B.'}
              </span>
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 sm:p-7 pb-28 lg:pb-14 max-w-[1460px] w-full mx-auto">
          {(activeAdminSection === 'dashboard' || activeAdminSection === 'command-center') && (
            <OverviewView mode={activeAdminSection} onQuickAction={handleQuickAction} />
          )}
          {activeAdminSection === 'patients' && <PatientsView />}
          {activeAdminSection === 'appointments' && <AppointmentsView />}
          {activeAdminSection === 'calendar' && <CalendarView />}
          {(activeAdminSection === 'medical-records' ||
            activeAdminSection === 'consultations' ||
            activeAdminSection === 'diagnoses' ||
            activeAdminSection === 'follow-ups') && (
            <ClinicalView initialTab={activeAdminSection} />
          )}
          {(activeAdminSection === 'income' ||
            activeAdminSection === 'expenses' ||
            activeAdminSection === 'financial-reports') && (
            <FinanceView initialTab={activeAdminSection} />
          )}
          {activeAdminSection === 'analytics' && <AnalyticsView />}
          {activeAdminSection === 'notifications' && <NotificationsView />}
          {activeAdminSection === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Animated Floating Action Center (Desktop & Mobile) */}
      <div className="fixed bottom-20 lg:bottom-6 end-5 z-40 flex flex-col items-end gap-3 no-print">
        <AnimatePresence>
          {fabOpen && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.92 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-white/95 dark:bg-[#10182B]/95 backdrop-blur-2xl border border-[#D8CCE2] dark:border-white/[0.12] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.6)] w-[270px]"
            >
              {quickActions.map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.key}
                    type="button"
                    onClick={() => handleQuickAction(qa.key)}
                    className="flex flex-col items-start gap-1.5 p-3 rounded-xl bg-[#F4F0F7] dark:bg-[#151E32] border border-[#E5DAF0] dark:border-white/[0.06] hover:border-[#087F83]/50 dark:hover:border-[#20D9D0]/45 text-start transition-all cursor-pointer"
                  >
                    <Icon className={`w-4 h-4 ${qa.color}`} />
                    <span className="text-[11px] font-semibold leading-tight text-[#142A35] dark:text-[#EEF3F8]">
                      {qa.label}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setFabOpen((v) => !v)}
          aria-label="Quick Actions"
          className="btn-luxury-primary w-13 h-13 rounded-2xl text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <motion.span
            animate={{ rotate: fabOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
          >
            {fabOpen ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </motion.span>
        </button>
      </div>

      {/* Mobile Glass Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/90 dark:bg-[#0B1020]/90 backdrop-blur-xl border-t border-[#D8CCE2] dark:border-white/[0.08] grid grid-cols-5 no-print">
        {[
          { key: 'dashboard' as const, icon: LayoutDashboard, label: language === 'ar' ? 'اليوم' : 'Accueil' },
          { key: 'appointments' as const, icon: CalendarCheck2, label: language === 'ar' ? 'الطلبات' : 'RDV' },
          { key: 'patients' as const, icon: Users, label: language === 'ar' ? 'المرضى' : 'Patients' },
          { key: 'income' as const, icon: Wallet, label: language === 'ar' ? 'المالية' : 'Finance' },
          { key: 'follow-ups' as const, icon: Clock, label: language === 'ar' ? 'المتابعة' : 'Suivi' },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeAdminSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveAdminSection(item.key)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                active ? 'text-[#087F83] dark:text-[#20D9D0]' : 'text-[#6A7F92] dark:text-[#7E94A8]'
              }`}
            >
              {active && (
                <span className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-gradient-to-r from-[#20D9D0] to-[#CFA6E8]" />
              )}
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Guided Product Tour */}
      <GuidedTourModal />
    </div>
  );
};
