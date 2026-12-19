import { AppointmentStatus, ExpenseRecord, Language, PaymentMethod, PaymentStatus } from '../types/clinic';

export const STATUS_LABELS: Record<AppointmentStatus, { ar: string; fr: string; badgeClass: string }> = {
  pending: {
    ar: 'قيد الانتظار',
    fr: 'En attente',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/60',
  },
  confirmed: {
    ar: 'مؤكد',
    fr: 'Confirmé',
    badgeClass: 'bg-[#078C91]/10 text-[#086D75] border-[#078C91]/25 dark:bg-[#078C91]/20 dark:text-[#6EE1E5] dark:border-[#078C91]/40',
  },
  rejected: {
    ar: 'مرفوض',
    fr: 'Refusé',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800/60',
  },
  rescheduled: {
    ar: 'أعيد جدولته',
    fr: 'Reprogrammé',
    badgeClass: 'bg-[#913EAA]/10 text-[#612C7A] border-[#913EAA]/25 dark:bg-[#913EAA]/25 dark:text-[#E2B9F2] dark:border-[#913EAA]/40',
  },
  completed: {
    ar: 'مكتمل',
    fr: 'Terminé',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800/60',
  },
  cancelled: {
    ar: 'ملغى',
    fr: 'Annulé',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700',
  },
  'no-show': {
    ar: 'لم يحضر',
    fr: 'Absent',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-200 dark:border-orange-800/60',
  },
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, { ar: string; fr: string; colorClass: string }> = {
  paid: {
    ar: 'مدفوع',
    fr: 'Payé',
    colorClass: 'text-emerald-700 dark:text-emerald-300',
  },
  partial: {
    ar: 'مدفوع جزئياً',
    fr: 'Partiel',
    colorClass: 'text-amber-700 dark:text-amber-300',
  },
  unpaid: {
    ar: 'غير مدفوع',
    fr: 'Impayé',
    colorClass: 'text-rose-700 dark:text-rose-300',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, { ar: string; fr: string }> = {
  cash: { ar: 'نقداً', fr: 'Espèces' },
  baridimob: { ar: 'بريدي موب', fr: 'BaridiMob' },
  bank: { ar: 'تحويل بنكي', fr: 'Virement bancaire' },
  card: { ar: 'بطاقة ذهبية / بنكية', fr: 'Carte CIB / Edahabia' },
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseRecord['category'], { ar: string; fr: string }> = {
  rent: { ar: 'إيجار العيادة', fr: 'Loyer du cabinet' },
  utilities: { ar: 'ماء وكهرباء وإنترنت', fr: 'Charges & Internet' },
  supplies: { ar: 'مستلزمات مكتبية واختبارات', fr: 'Fournitures & supports' },
  maintenance: { ar: 'صيانة وتنظيف', fr: 'Entretien & maintenance' },
  software: { ar: 'برامج واشتراكات', fr: 'Logiciels & abonnements' },
  marketing: { ar: 'إعلان وتواصل', fr: 'Communication' },
  other: { ar: 'مصاريف أخرى', fr: 'Autres dépenses' },
};

export const NAV_LABELS = {
  ar: {
    dashboard: 'لوحة التحكم',
    'command-center': 'مركز القيادة',
    patients: 'المرضى',
    appointments: 'المواعيد',
    calendar: 'التقويم',
    'medical-records': 'الملفات الطبية',
    consultations: 'الاستشارات',
    diagnoses: 'التشخيصات',
    'follow-ups': 'خطط المتابعة',
    income: 'المداخيل',
    expenses: 'المصاريف',
    'financial-reports': 'التقارير المالية',
    analytics: 'التحليلات',
    notifications: 'الإشعارات',
    settings: 'الإعدادات',
  },
  fr: {
    dashboard: 'Tableau de bord',
    'command-center': 'Centre de commande',
    patients: 'Patients',
    appointments: 'Rendez-vous',
    calendar: 'Calendrier',
    'medical-records': 'Dossiers médicaux',
    consultations: 'Consultations',
    diagnoses: 'Diagnostics',
    'follow-ups': 'Plans de suivi',
    income: 'Revenus',
    expenses: 'Dépenses',
    'financial-reports': 'Rapports financiers',
    analytics: 'Analytique',
    notifications: 'Notifications',
    settings: 'Paramètres',
  },
};

export const UI_TEXT = {
  ar: {
    brand: "Dose d'espoir",
    doctorName: 'د. زهرة بلحسين',
    doctorTitle: 'أخصائية نفسانية',
    locationShort: 'حي روسو، تيارت، الجزائر',
    // Top bar
    navAbout: 'عن الدكتورة',
    navServices: 'الخدمات',
    navProcess: 'كيف نحجز',
    navContact: 'تواصل معنا',
    navDoctorPortal: 'بوابة الدكتورة',
    ctaBook: 'احجز موعداً',
    // Hero
    heroKicker: 'عيادة Dose d’espoir · تيارت، الجزائر',
    heroHeadline: 'رحلتك نحو التوازن تبدأ من هنا',
    heroSubtitle: 'مساحة من الأمل، الثقة والاهتمام بصحتك النفسية.',
    heroBookBtn: 'احجزي موعدك الآن',
    heroServicesBtn: 'اكتشفي خدماتنا',
    heroWhatsappBtn: 'تواصل عبر واتساب',
    heroDragHint: 'اسحب أو حرّك المؤشر لتدوير الشعار ثلاثي الأبعاد',
    heroSkipIntro: 'تخطي المقدمة',
    // About
    aboutTitle: 'عن الدكتورة زهرة بلحسين',
    aboutLead: 'مرافقة نفسية إنسانية تقوم على الاستماع المهني، السرية التامة، واحترام وتيرة كل شخص.',
    aboutSpecialtyLabel: 'التخصص',
    aboutSpecialtyValue: 'علم النفس — مرافقة واستشارات نفسية',
    aboutEducationLabel: 'التكوين الأكاديمي',
    aboutEducationValue: 'علم النفس البشري',
    aboutPhilosophyTitle: 'فلسفة العيادة',
    aboutPhilosophyText:
      'نؤمن في Dose d’espoir أن كل إنسان يستحق مساحة آمنة وخالية من الأحكام ليعبّر عمّا يشعر به بصدق. هدفنا هو مرافقتك بفهم واحترام نحو وعي أعمق بذاتك وتوازن أكثر استقراراً في حياتك اليومية.',
    aboutPortraitNote: 'مساحة مخصصة للصورة الشخصية الرسمية للدكتورة زهرة بلحسين',
    // Services
    servicesTitle: 'الخدمات النفسية',
    servicesSubtitle: 'استشارات ومرافقة متخصصة تشمل الجوانب النفسية، الانفعالية، المعرفية، والأسرية. لا نعد بنتائج مضمونة مسبقاً، بل نلتزم بمسار مهني محترم ودقيق.',
    filterAll: 'الكل',
    filterClinical: 'سريرية',
    filterEmotional: 'انفعالية',
    filterCognitive: 'معرفية ودراسية',
    filterRelational: 'أسرية واجتماعية',
    learnMore: 'اقرأ المزيد',
    bookThisService: 'طلب موعد لهذه الخدمة',
    // Why us
    whyTitle: 'لماذا Dose d’espoir',
    whySubtitle: 'مبادئ مهنية واضحة تحكم كل جلسة وتجربة داخل العيادة.',
    // Process
    processTitle: 'كيف تسير خطوات الحجز',
    processSubtitle: 'أربع خطوات بسيطة وواضحة تضمن تنظيم المواعيد وتأكيدها شخصياً من طرف الدكتورة.',
    // FAQ
    faqTitle: 'الأسئلة الشائعة',
    faqSubtitle: 'إجابات واضحة على أبرز الاستفسارات حول المواعيد، السرية، وطبيعة الجلسات.',
    // Contact
    contactTitle: 'التواصل والموقع',
    contactSubtitle: 'يسعدنا استقبال استفساراتكم وطلبات المواعيد عبر الهاتف أو واتساب أو مباشرة داخل العيادة.',
    openMaps: 'فتح الموقع في الخرائط',
    facebookNotConfigured: 'لم يتم ضبط رابط صفحة فيسبوك بعد من إعدادات العيادة.',
    // Booking wizard
    bookingTitle: 'طلب موعد جديد',
    bookingSubtitle: 'يتم مراجعة جميع الطلبات وتأكيدها يدوياً عبر الهاتف من طرف الدكتورة زهرة بلحسين.',
    step1Title: 'بيانات المريض',
    step2Title: 'تفاصيل الموعد',
    step3Title: 'الرسالة والموافقة',
    step4Title: 'المراجعة والإرسال',
    fullName: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    consultationType: 'نوع الاستشارة',
    preferredDate: 'التاريخ المفضل',
    preferredTime: 'الوقت المفضل',
    consultationMode: 'طريقة الاستشارة',
    modeInPerson: 'حضوري في العيادة',
    modeRemote: 'عن بُعد (أونلاين)',
    optionalMessage: 'رسالة اختيارية (دون ذكر تفاصيل حساسة)',
    consentLabel: 'أوافق على معالجة بيانات الاتصال الخاصة بي لغرض مراجعة طلب الموعد فقط ضمن إطار السرية.',
    next: 'التالي',
    previous: 'السابق',
    submitRequest: 'تأكيد إرسال الطلب',
    requestSavedTitle: 'تم تسجيل طلب الموعد بنجاح (قيد الانتظار)',
    requestRefLabel: 'رقم مرجع الطلب',
    manualConfirmNote: 'تنبيه هام: الموعد غير مؤكد تلقائياً. ستتواصل معك الدكتورة يدوياً عبر الهاتف لتأكيد التوفر.',
    sendViaWhatsapp: 'إرسال عبر واتساب',
    sendViaMessenger: 'إرسال عبر فيسبوك ماسنجر',
    copyMessage: 'نسخ رسالة الطلب',
    messageCopied: 'تم نسخ الرسالة',
    // Demo & Login
    demoBadge: 'وضع العرض التجريبي · بيانات وهمية بالكامل',
    tourWelcomeTitle: 'مرحباً بك في العالم الرقمي لعيادة Dose d’espoir',
    tourWelcomeSubtitle: 'نظام ذكي يساعدك على تنظيم عيادتك ومتابعة مرضاك وتسيير نشاطك بكل سهولة.',
    tourWelcomeBtn: 'اكتشفي عالمك الرقمي',
    // Dashboard welcome
    dashWelcome: 'مرحباً دكتورة زهرة',
    dashSubtitle: 'كل تفاصيل عيادتك في مكان واحد.',
    backToSite: 'الموقع العام',
    logout: 'تسجيل الخروج',
    resetDemo: 'إعادة ضبط البيانات التجريبية',
    currency: 'د.ج',
    // Common
    search: 'بحث...',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    close: 'إغلاق',
    add: 'إضافة',
    exportCsv: 'تصدير CSV',
    printReport: 'طباعة / PDF',
    noResults: 'لا توجد نتائج مطابقة.',
    loading: 'جاري التحميل...',
  },
  fr: {
    brand: "Dose d'espoir",
    doctorName: 'Dr. Zahra Belhocine',
    doctorTitle: 'Psychologue',
    locationShort: 'Cité Rousseau, Tiaret, Algérie',
    // Top bar
    navAbout: 'À propos',
    navServices: 'Services',
    navProcess: 'Déroulement',
    navContact: 'Contact',
    navDoctorPortal: 'Espace Médecin',
    ctaBook: 'Prendre rendez-vous',
    // Hero
    heroKicker: 'Cabinet Dose d’espoir · Tiaret, Algérie',
    heroHeadline: 'Votre voyage vers l’équilibre commence ici',
    heroSubtitle: 'Un espace d’espoir, de confiance et d’attention pour votre santé mentale.',
    heroBookBtn: 'Réservez votre rendez-vous',
    heroServicesBtn: 'Découvrez nos services',
    heroWhatsappBtn: 'Contacter sur WhatsApp',
    heroDragHint: 'Glissez ou déplacez le curseur pour orienter le logo 3D',
    heroSkipIntro: 'Passer l’intro',
    // About
    aboutTitle: 'À propos du Dr. Zahra Belhocine',
    aboutLead: 'Un accompagnement psychologique humain fondé sur l’écoute professionnelle, la confidentialité absolue et le respect de votre rythme.',
    aboutSpecialtyLabel: 'Spécialité',
    aboutSpecialtyValue: 'Psychologie — Écoute et accompagnement psychologique',
    aboutEducationLabel: 'Formation',
    aboutEducationValue: 'Psychologie humaine',
    aboutPhilosophyTitle: 'Philosophie du cabinet',
    aboutPhilosophyText:
      'Chez Dose d’espoir, nous pensons que chaque personne mérite un cadre sécurisant et sans jugement pour s’exprimer librement. Notre engagement est de vous accompagner avec écoute et respect vers une meilleure compréhension de soi.',
    aboutPortraitNote: 'Emplacement réservé au portrait officiel du Dr. Zahra Belhocine',
    // Services
    servicesTitle: 'Services psychologiques',
    servicesSubtitle: 'Accompagnement psychologique, émotionnel, cognitif et familial. Sans promesse de résultat garanti, avec un cadre rigoureux et humain.',
    filterAll: 'Tous',
    filterClinical: 'Clinique',
    filterEmotional: 'Émotionnel',
    filterCognitive: 'Cognitif & Scolaire',
    filterRelational: 'Familial & Social',
    learnMore: 'En savoir plus',
    bookThisService: 'Demander ce service',
    // Why us
    whyTitle: 'Pourquoi choisir Dose d’espoir',
    whySubtitle: 'Des valeurs claires qui guident chaque consultation au cabinet.',
    // Process
    processTitle: 'Comment prendre rendez-vous',
    processSubtitle: 'Quatre étapes claires pour organiser votre consultation, confirmée manuellement par le médecin.',
    // FAQ
    faqTitle: 'Questions fréquentes',
    faqSubtitle: 'Des réponses précises sur les rendez-vous, la confidentialité et le déroulement des séances.',
    // Contact
    contactTitle: 'Contact & Localisation',
    contactSubtitle: 'Nous restons à votre disposition par téléphone, WhatsApp ou au cabinet à Tiaret.',
    openMaps: 'Ouvrir l’itinéraire',
    facebookNotConfigured: 'Le lien de la page Facebook n’est pas encore configuré dans les paramètres.',
    // Booking wizard
    bookingTitle: 'Demande de rendez-vous',
    bookingSubtitle: 'Chaque demande est examinée et confirmée manuellement par téléphone par le Dr. Zahra Belhocine.',
    step1Title: 'Informations du patient',
    step2Title: 'Détails du rendez-vous',
    step3Title: 'Message & Consentement',
    step4Title: 'Vérification & Envoi',
    fullName: 'Nom complet',
    phone: 'Numéro de téléphone',
    consultationType: 'Type de consultation',
    preferredDate: 'Date souhaitée',
    preferredTime: 'Heure souhaitée',
    consultationMode: 'Mode de consultation',
    modeInPerson: 'En présentiel au cabinet',
    modeRemote: 'À distance (en ligne)',
    optionalMessage: 'Message optionnel (évitez les détails médicaux sensibles)',
    consentLabel: 'J’accepte que mes coordonnées soient utilisées uniquement pour traiter cette demande en toute confidentialité.',
    next: 'Suivant',
    previous: 'Précédent',
    submitRequest: 'Envoyer la demande',
    requestSavedTitle: 'Demande enregistrée avec succès (En attente)',
    requestRefLabel: 'Référence de la demande',
    manualConfirmNote: 'Important : le rendez-vous n’est pas confirmé automatiquement. Le médecin vous contactera par téléphone pour confirmer la disponibilité.',
    sendViaWhatsapp: 'Envoyer sur WhatsApp',
    sendViaMessenger: 'Envoyer sur Messenger',
    copyMessage: 'Copier le message',
    messageCopied: 'Message copié',
    // Demo & Login
    demoBadge: 'Mode démonstration · Données entièrement fictives',
    tourWelcomeTitle: 'Bienvenue dans l’univers numérique de Dose d’espoir',
    tourWelcomeSubtitle: 'Un système intelligent pour organiser votre cabinet, suivre vos patients et piloter votre activité en toute sérénité.',
    tourWelcomeBtn: 'Découvrir mon espace',
    // Dashboard welcome
    dashWelcome: 'Bonjour Dr. Zahra',
    dashSubtitle: 'Tous les détails de votre cabinet au même endroit.',
    backToSite: 'Site public',
    logout: 'Déconnexion',
    resetDemo: 'Réinitialiser la démo',
    currency: 'DZD',
    // Common
    search: 'Rechercher...',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    close: 'Fermer',
    add: 'Ajouter',
    exportCsv: 'Exporter CSV',
    printReport: 'Imprimer / PDF',
    noResults: 'Aucun résultat trouvé.',
    loading: 'Chargement...',
  },
} as const;

export function formatCurrency(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'fr-DZ' : 'fr-DZ', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${lang === 'ar' ? 'د.ج' : 'DZD'}`;
}

export function formatDateDisplay(isoDate: string, format: 'DD/MM/YYYY' | 'YYYY-MM-DD' = 'DD/MM/YYYY'): string {
  if (!isoDate) return '';
  if (format === 'YYYY-MM-DD') return isoDate;
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function buildWhatsappMessage(params: {
  name: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  modeLabel: string;
  reference: string;
  lang: Language;
}): string {
  if (params.lang === 'fr') {
    return `Bonjour Dr. Zahra.\n\nJe souhaite demander un rendez-vous au cabinet Dose d'espoir.\n\nNom : ${params.name}\nTéléphone : ${params.phone}\nType de consultation : ${params.service}\nDate souhaitée : ${params.date}\nHeure souhaitée : ${params.time}\nMode de consultation : ${params.modeLabel}\n\nRéférence : ${params.reference}\n\nMerci de confirmer le rendez-vous après vérification des disponibilités.\n\nMerci beaucoup.`;
  }
  return `السلام عليكم دكتورة زهرة.\n\nأرغب في طلب موعد بعيادة Dose d'espoir.\n\nالاسم: ${params.name}\nالهاتف: ${params.phone}\nنوع الاستشارة: ${params.service}\nالتاريخ المفضل: ${params.date}\nالوقت المفضل: ${params.time}\nطريقة الاستشارة: ${params.modeLabel}\n\nرقم الطلب: ${params.reference}\n\nأرجو تأكيد الموعد بعد التحقق من التوفر.\n\nشكراً لكم.`;
}
