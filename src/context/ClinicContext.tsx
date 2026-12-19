import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createDemoSeed } from '../data/demoSeed';
import {
  AdminSection,
  Appointment,
  AppointmentStatus,
  ClinicSettings,
  ClinicState,
  Consultation,
  ExpenseRecord,
  FollowUp,
  IncomeRecord,
  Language,
  Patient,
  ServiceItem,
  ThemeMode,
} from '../types/clinic';

const STORAGE_KEY = 'dose_despoir_demo_state_v1';
const PREFS_KEY = 'dose_despoir_prefs_v1';

interface Preferences {
  language: Language;
  theme: ThemeMode;
  tourDismissed: boolean;
}

interface ClinicContextValue {
  state: ClinicState;
  language: Language;
  theme: ThemeMode;
  isAuthenticated: boolean;
  viewMode: 'public' | 'login' | 'admin';
  activeAdminSection: AdminSection;
  tourOpen: boolean;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setViewMode: (mode: 'public' | 'login' | 'admin') => void;
  setActiveAdminSection: (section: AdminSection) => void;
  setTourOpen: (open: boolean) => void;
  dismissTour: () => void;
  loginDemo: () => void;
  logout: () => void;
  resetDemoData: () => void;
  // Appointments
  createAppointmentRequest: (
    apt: Omit<Appointment, 'id' | 'reference' | 'createdAt' | 'isDemo' | 'status'>
  ) => Appointment;
  addAdminAppointment: (apt: Omit<Appointment, 'id' | 'reference' | 'createdAt' | 'isDemo'>) => {
    appointment?: Appointment;
    conflictError?: string;
  };
  updateAppointmentStatus: (
    id: string,
    status: AppointmentStatus,
    extra?: Partial<Pick<Appointment, 'date' | 'time' | 'arrived' | 'notes'>>
  ) => { ok: boolean; error?: string };
  deleteAppointment: (id: string) => void;
  // Patients
  addPatient: (patient: Omit<Patient, 'id' | 'code' | 'registrationDate' | 'archived' | 'isDemo'>) => Patient;
  updatePatient: (id: string, patch: Partial<Patient>) => void;
  archivePatient: (id: string, archived: boolean) => void;
  deletePatient: (id: string) => void;
  // Consultations
  addConsultation: (consultation: Omit<Consultation, 'id' | 'createdAt' | 'isDemo'>) => Consultation;
  updateConsultation: (id: string, patch: Partial<Consultation>) => void;
  // Follow-ups
  addFollowUp: (followUp: Omit<FollowUp, 'id' | 'createdAt' | 'isDemo'>) => FollowUp;
  updateFollowUp: (id: string, patch: Partial<FollowUp>) => void;
  deleteFollowUp: (id: string) => void;
  // Finance
  addIncome: (income: Omit<IncomeRecord, 'id' | 'reference' | 'isDemo'>) => IncomeRecord;
  updateIncome: (id: string, patch: Partial<IncomeRecord>) => void;
  deleteIncome: (id: string) => void;
  addExpense: (expense: Omit<ExpenseRecord, 'id' | 'reference' | 'isDemo'>) => ExpenseRecord;
  deleteExpense: (id: string) => void;
  // Notifications
  markNotificationRead: (id: string, read: boolean) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  // Settings & Services
  updateSettings: (patch: Partial<ClinicSettings>) => void;
  updateService: (id: string, patch: Partial<ServiceItem>) => void;
  // Conflict check utility
  hasConfirmedConflict: (date: string, time: string, durationMinutes: number, excludeId?: string) => Appointment | null;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

function loadState(): ClinicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClinicState;
      if (parsed && Array.isArray(parsed.patients) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh seed
  }
  return createDemoSeed();
}

function loadPrefs(): Preferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Preferences>;
      return {
        language: parsed.language === 'fr' ? 'fr' : 'ar',
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        tourDismissed: Boolean(parsed.tourDismissed),
      };
    }
  } catch {
    // Default preferences
  }
  return { language: 'ar', theme: 'dark', tourDismissed: false };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function randomDigits(len = 4): string {
  return String(Math.floor(1000 + Math.random() * 8999)).slice(0, len);
}

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ClinicState>(() => loadState());
  const [prefs, setPrefs] = useState<Preferences>(() => loadPrefs());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'public' | 'login' | 'admin'>('public');
  const [activeAdminSection, setActiveAdminSection] = useState<AdminSection>('dashboard');
  const [tourOpen, setTourOpen] = useState<boolean>(false);

  // Persist clinic state to localStorage (demo mode layer)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Persist preferences & sync HTML lang/dir/dark class
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore quota errors
    }
    const html = document.documentElement;
    html.lang = prefs.language;
    html.dir = prefs.language === 'ar' ? 'rtl' : 'ltr';
    if (prefs.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [prefs]);

  const appendAudit = useCallback((prev: ClinicState, action: string, entity: string): ClinicState['auditLogs'] => {
    return [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        action,
        entity,
        timestamp: new Date().toISOString(),
        actor: isAuthenticated ? 'Dr. Zahra (Demo)' : 'Public Visitor',
      },
      ...prev.auditLogs.slice(0, 49),
    ];
  }, [isAuthenticated]);

  const hasConfirmedConflict = useCallback(
    (date: string, time: string, durationMinutes: number, excludeId?: string): Appointment | null => {
      const startA = toMinutes(time);
      const endA = startA + (durationMinutes || 50);
      for (const apt of state.appointments) {
        if (apt.id === excludeId) continue;
        if (apt.status !== 'confirmed') continue;
        if (apt.date !== date) continue;
        const startB = toMinutes(apt.time);
        const endB = startB + (apt.durationMinutes || 50);
        if (startA < endB && endA > startB) {
          return apt;
        }
      }
      return null;
    },
    [state.appointments]
  );

  const setLanguage = useCallback((language: Language) => {
    setPrefs((prev) => ({ ...prev, language }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  }, []);

  const dismissTour = useCallback(() => {
    setTourOpen(false);
    setPrefs((prev) => ({ ...prev, tourDismissed: true }));
  }, []);

  const loginDemo = useCallback(() => {
    setIsAuthenticated(true);
    setViewMode('admin');
    setActiveAdminSection('dashboard');
    if (!prefs.tourDismissed) {
      setTourOpen(true);
    }
  }, [prefs.tourDismissed]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setViewMode('public');
    setTourOpen(false);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createDemoSeed();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  const createAppointmentRequest = useCallback(
    (apt: Omit<Appointment, 'id' | 'reference' | 'createdAt' | 'isDemo' | 'status'>): Appointment => {
      const created: Appointment = {
        ...apt,
        id: `apt-${Date.now()}`,
        reference: `DDE-${new Date().getFullYear()}-${randomDigits(4)}`,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        appointments: [created, ...prev.appointments],
        notifications: [
          {
            id: `not-${Date.now()}`,
            type: 'appointment-request',
            title: { ar: 'طلب موعد جديد قيد الانتظار', fr: 'Nouvelle demande en attente' },
            message: {
              ar: `${created.patientName} — ${created.date} (${created.time}) · مرجع ${created.reference}`,
              fr: `${created.patientName} — ${created.date} (${created.time}) · Réf ${created.reference}`,
            },
            createdAt: new Date().toISOString().slice(0, 10),
            read: false,
            targetSection: 'appointments',
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(prev, 'طلب موعد جديد (Pending)', created.reference),
      }));
      return created;
    },
    [appendAudit]
  );

  const addAdminAppointment = useCallback(
    (
      apt: Omit<Appointment, 'id' | 'reference' | 'createdAt' | 'isDemo'>
    ): { appointment?: Appointment; conflictError?: string } => {
      if (apt.status === 'confirmed') {
        const conflict = hasConfirmedConflict(apt.date, apt.time, apt.durationMinutes);
        if (conflict) {
          return {
            conflictError:
              prefs.language === 'ar'
                ? `يوجد تعارض مع موعد مؤكد للمريض ${conflict.patientName} الساعة ${conflict.time}`
                : `Conflit avec un rendez-vous confirmé pour ${conflict.patientName} à ${conflict.time}`,
          };
        }
      }
      const created: Appointment = {
        ...apt,
        id: `apt-${Date.now()}`,
        reference: `DDE-${new Date().getFullYear()}-${randomDigits(4)}`,
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        appointments: [created, ...prev.appointments],
        auditLogs: appendAudit(prev, 'إنشاء موعد من الإدارة', created.reference),
      }));
      return { appointment: created };
    },
    [appendAudit, hasConfirmedConflict, prefs.language]
  );

  const updateAppointmentStatus = useCallback(
    (
      id: string,
      status: AppointmentStatus,
      extra?: Partial<Pick<Appointment, 'date' | 'time' | 'arrived' | 'notes'>>
    ): { ok: boolean; error?: string } => {
      const target = state.appointments.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Not found' };
      const checkDate = extra?.date ?? target.date;
      const checkTime = extra?.time ?? target.time;
      if (status === 'confirmed') {
        const conflict = hasConfirmedConflict(checkDate, checkTime, target.durationMinutes, id);
        if (conflict) {
          return {
            ok: false,
            error:
              prefs.language === 'ar'
                ? `تعذر التأكيد: يوجد موعد مؤكد آخر (${conflict.patientName}) في نفس التوقيت (${conflict.time}).`
                : `Confirmation impossible : conflit avec ${conflict.patientName} (${conflict.time}).`,
          };
        }
      }
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id ? { ...a, ...extra, status } : a
        ),
        auditLogs: appendAudit(prev, `تحديث حالة موعد إلى ${status}`, target.reference),
      }));
      return { ok: true };
    },
    [appendAudit, hasConfirmedConflict, prefs.language, state.appointments]
  );

  const deleteAppointment = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.filter((a) => a.id !== id),
        auditLogs: appendAudit(prev, 'حذف موعد', id),
      }));
    },
    [appendAudit]
  );

  const addPatient = useCallback(
    (patient: Omit<Patient, 'id' | 'code' | 'registrationDate' | 'archived' | 'isDemo'>): Patient => {
      const created: Patient = {
        ...patient,
        id: `pat-${Date.now()}`,
        code: `DDE-P${String(state.patients.length + 1).padStart(3, '0')}`,
        registrationDate: new Date().toISOString().slice(0, 10),
        archived: false,
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        patients: [created, ...prev.patients],
        auditLogs: appendAudit(prev, 'إضافة ملف مريض', created.code),
      }));
      return created;
    },
    [appendAudit, state.patients.length]
  );

  const updatePatient = useCallback(
    (id: string, patch: Partial<Patient>) => {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        auditLogs: appendAudit(prev, 'تعديل ملف مريض', id),
      }));
    },
    [appendAudit]
  );

  const archivePatient = useCallback(
    (id: string, archived: boolean) => {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => (p.id === id ? { ...p, archived } : p)),
        auditLogs: appendAudit(prev, archived ? 'أرشفة ملف مريض' : 'استعادة ملف مريض', id),
      }));
    },
    [appendAudit]
  );

  const deletePatient = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        patients: prev.patients.filter((p) => p.id !== id),
        consultations: prev.consultations.filter((c) => c.patientId !== id),
        followUps: prev.followUps.filter((f) => f.patientId !== id),
        auditLogs: appendAudit(prev, 'حذف ملف مريض مع السجلات المرتبطة', id),
      }));
    },
    [appendAudit]
  );

  const addConsultation = useCallback(
    (consultation: Omit<Consultation, 'id' | 'createdAt' | 'isDemo'>): Consultation => {
      const created: Consultation = {
        ...consultation,
        id: `con-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        consultations: [created, ...prev.consultations],
        appointments: consultation.appointmentId && consultation.completed
          ? prev.appointments.map((a) =>
              a.id === consultation.appointmentId ? { ...a, status: 'completed' } : a
            )
          : prev.appointments,
        auditLogs: appendAudit(prev, 'تسجيل استشارة طبية', created.id),
      }));
      return created;
    },
    [appendAudit]
  );

  const updateConsultation = useCallback(
    (id: string, patch: Partial<Consultation>) => {
      setState((prev) => ({
        ...prev,
        consultations: prev.consultations.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        auditLogs: appendAudit(prev, 'تحديث استشارة / تشخيص', id),
      }));
    },
    [appendAudit]
  );

  const addFollowUp = useCallback(
    (followUp: Omit<FollowUp, 'id' | 'createdAt' | 'isDemo'>): FollowUp => {
      const created: FollowUp = {
        ...followUp,
        id: `fu-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        followUps: [created, ...prev.followUps],
        auditLogs: appendAudit(prev, 'إنشاء تذكير متابعة', created.title),
      }));
      return created;
    },
    [appendAudit]
  );

  const updateFollowUp = useCallback(
    (id: string, patch: Partial<FollowUp>) => {
      setState((prev) => ({
        ...prev,
        followUps: prev.followUps.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
    },
    []
  );

  const deleteFollowUp = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      followUps: prev.followUps.filter((f) => f.id !== id),
    }));
  }, []);

  const addIncome = useCallback(
    (income: Omit<IncomeRecord, 'id' | 'reference' | 'isDemo'>): IncomeRecord => {
      const created: IncomeRecord = {
        ...income,
        id: `inc-${Date.now()}`,
        reference: `REC-${randomDigits(4)}`,
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        incomes: [created, ...prev.incomes],
        auditLogs: appendAudit(prev, 'إضافة مدخول', created.reference),
      }));
      return created;
    },
    [appendAudit]
  );

  const updateIncome = useCallback((id: string, patch: Partial<IncomeRecord>) => {
    setState((prev) => ({
      ...prev,
      incomes: prev.incomes.map((inc) => (inc.id === id ? { ...inc, ...patch } : inc)),
    }));
  }, []);

  const deleteIncome = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((inc) => inc.id !== id),
    }));
  }, []);

  const addExpense = useCallback(
    (expense: Omit<ExpenseRecord, 'id' | 'reference' | 'isDemo'>): ExpenseRecord => {
      const created: ExpenseRecord = {
        ...expense,
        id: `exp-${Date.now()}`,
        reference: `EXP-${randomDigits(4)}`,
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        expenses: [created, ...prev.expenses],
        auditLogs: appendAudit(prev, 'إضافة مصروف', created.reference),
      }));
      return created;
    },
    [appendAudit]
  );

  const deleteExpense = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((exp) => exp.id !== id),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string, read: boolean) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<ClinicSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
        auditLogs: appendAudit(prev, 'تحديث إعدادات العيادة', 'Settings'),
      }));
    },
    [appendAudit]
  );

  const updateService = useCallback((id: string, patch: Partial<ServiceItem>) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  return (
    <ClinicContext.Provider
      value={{
        state,
        language: prefs.language,
        theme: prefs.theme,
        isAuthenticated,
        viewMode,
        activeAdminSection,
        tourOpen,
        setLanguage,
        setTheme,
        setViewMode,
        setActiveAdminSection,
        setTourOpen,
        dismissTour,
        loginDemo,
        logout,
        resetDemoData,
        createAppointmentRequest,
        addAdminAppointment,
        updateAppointmentStatus,
        deleteAppointment,
        addPatient,
        updatePatient,
        archivePatient,
        deletePatient,
        addConsultation,
        updateConsultation,
        addFollowUp,
        updateFollowUp,
        deleteFollowUp,
        addIncome,
        updateIncome,
        deleteIncome,
        addExpense,
        deleteExpense,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        updateSettings,
        updateService,
        hasConfirmedConflict,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export function useClinic(): ClinicContextValue {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
}
