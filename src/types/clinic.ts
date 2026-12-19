export type Language = 'ar' | 'fr';
export type ThemeMode = 'light' | 'dark';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'rescheduled'
  | 'completed'
  | 'cancelled'
  | 'no-show';

export type ConsultationMode = 'in-person' | 'remote';

export type PaymentMethod = 'cash' | 'baridimob' | 'bank' | 'card';
export type PaymentStatus = 'paid' | 'partial' | 'unpaid';

export type AdminSection =
  | 'dashboard'
  | 'command-center'
  | 'patients'
  | 'appointments'
  | 'calendar'
  | 'medical-records'
  | 'consultations'
  | 'diagnoses'
  | 'follow-ups'
  | 'income'
  | 'expenses'
  | 'financial-reports'
  | 'analytics'
  | 'notifications'
  | 'settings';

export interface LocalizedText {
  ar: string;
  fr: string;
}

export interface ServiceItem {
  id: string;
  icon: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  audience: LocalizedText;
  approach: LocalizedText;
  durationMinutes: number;
  priceDzd: number;
  category: 'clinical' | 'emotional' | 'cognitive' | 'relational';
}

export interface Patient {
  id: string;
  code: string;
  fullName: string;
  phone: string;
  email?: string;
  age?: number;
  gender?: 'female' | 'male' | 'unspecified';
  city?: string;
  registrationDate: string;
  emergencyContact?: string;
  initialReason: string;
  archived: boolean;
  consentGiven: boolean;
  isDemo: boolean;
}

export interface Appointment {
  id: string;
  reference: string;
  patientId?: string;
  patientName: string;
  phone: string;
  serviceId: string;
  serviceLabel: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  mode: ConsultationMode;
  status: AppointmentStatus;
  notes?: string;
  source: 'web' | 'whatsapp' | 'messenger' | 'phone' | 'admin';
  arrived?: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface Consultation {
  id: string;
  patientId: string;
  appointmentId?: string;
  date: string; // YYYY-MM-DD
  time: string;
  serviceId: string;
  durationMinutes: number;
  clinicalNotes: string;
  observations: string;
  diagnosis?: string;
  diagnosisApprovedByDoctor: boolean;
  followUpPlan?: string;
  nextVisitDate?: string;
  completed: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface FollowUp {
  id: string;
  patientId: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  type: 'session' | 'reminder' | 'admin-contact';
  priority: 'normal' | 'important';
  completed: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface IncomeRecord {
  id: string;
  reference: string;
  patientId?: string;
  patientLabel: string;
  consultationId?: string;
  amountDzd: number;
  paidAmountDzd: number;
  paymentMethod: PaymentMethod;
  date: string;
  status: PaymentStatus;
  notes?: string;
  isDemo: boolean;
}

export interface ExpenseRecord {
  id: string;
  reference: string;
  category: 'rent' | 'utilities' | 'supplies' | 'maintenance' | 'software' | 'marketing' | 'other';
  amountDzd: number;
  date: string;
  description: string;
  isDemo: boolean;
}

export interface NotificationItem {
  id: string;
  type:
    | 'appointment-request'
    | 'appointment-confirmed'
    | 'appointment-rescheduled'
    | 'upcoming-appointment'
    | 'follow-up-reminder'
    | 'unpaid-balance'
    | 'admin-reminder';
  title: LocalizedText;
  message: LocalizedText;
  createdAt: string;
  read: boolean;
  targetSection?: AdminSection;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entity: string;
  timestamp: string;
  actor: string;
}

export interface WorkingHoursDay {
  dayKey: 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
  enabled: boolean;
  open: string;
  close: string;
}

export interface ClinicSettings {
  clinicName: string;
  doctorName: string;
  specialty: LocalizedText;
  education: LocalizedText;
  phone: string;
  whatsapp: string;
  email: string;
  facebookPageUrl: string;
  location: LocalizedText;
  remoteConsultationsEnabled: boolean;
  defaultDurationMinutes: number;
  dateFormat: 'DD/MM/YYYY' | 'YYYY-MM-DD';
  workingHours: WorkingHoursDay[];
}

export interface ClinicState {
  patients: Patient[];
  appointments: Appointment[];
  consultations: Consultation[];
  followUps: FollowUp[];
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  services: ServiceItem[];
  settings: ClinicSettings;
}
