import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  Calendar,
  Clock,
  Phone,
  User,
  MessageCircle,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Video,
  MapPin,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext';
import { buildWhatsappMessage, UI_TEXT } from '../data/i18n';
import { Appointment, ConsultationMode } from '../types/clinic';

interface BookingWizardProps {
  open: boolean;
  initialServiceId?: string;
  onClose: () => void;
}

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:30', '14:00', '15:00', '15:30', '16:00'];

function formatAlgerianWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return `213${digits.slice(1)}`;
  if (digits.startsWith('213')) return digits;
  return `213${digits}`;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({ open, initialServiceId, onClose }) => {
  const { state, language, createAppointmentRequest } = useClinic();
  const t = UI_TEXT[language];
  const isRtl = language === 'ar';

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState(initialServiceId || state.services[0]?.id || '');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState('10:00');
  const [mode, setMode] = useState<ConsultationMode>('in-person');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submittedApt, setSubmittedApt] = useState<Appointment | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (open) {
      setStep(1);
      setError('');
      setSubmittedApt(null);
      setCopied(false);
      if (initialServiceId) setServiceId(initialServiceId);
    }
  }, [open, initialServiceId]);

  const selectedService = useMemo(
    () => state.services.find((s) => s.id === serviceId) || state.services[0],
    [state.services, serviceId]
  );

  const modeLabel = mode === 'remote' ? t.modeRemote : t.modeInPerson;

  const whatsappText = useMemo(() => {
    if (!submittedApt) return '';
    return buildWhatsappMessage({
      name: submittedApt.patientName,
      phone: submittedApt.phone,
      service: submittedApt.serviceLabel,
      date: submittedApt.date,
      time: submittedApt.time,
      modeLabel: submittedApt.mode === 'remote' ? t.modeRemote : t.modeInPerson,
      reference: submittedApt.reference,
      lang: language,
    });
  }, [submittedApt, language, t.modeInPerson, t.modeRemote]);

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (fullName.trim().length < 3) {
        setError(language === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Veuillez saisir votre nom complet.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 9) {
        setError(language === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Veuillez saisir un numéro de téléphone valide.');
        return;
      }
    }
    if (step === 2) {
      if (!date || !time || !serviceId) {
        setError(language === 'ar' ? 'يرجى اختيار الخدمة والتاريخ والوقت.' : 'Veuillez sélectionner le service, la date et l’heure.');
        return;
      }
    }
    if (step === 3) {
      if (!consent) {
        setError(
          language === 'ar'
            ? 'يرجى الموافقة على شروط الخصوصية لإرسال طلب الموعد.'
            : 'Veuillez accepter la confidentialité pour envoyer votre demande.'
        );
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = (source: 'web' | 'whatsapp' | 'messenger' = 'web') => {
    if (!selectedService) return;
    const created = createAppointmentRequest({
      patientName: fullName.trim(),
      phone: phone.trim(),
      serviceId: selectedService.id,
      serviceLabel: selectedService.title[language],
      date,
      time,
      durationMinutes: selectedService.durationMinutes,
      mode: state.settings.remoteConsultationsEnabled ? mode : 'in-person',
      notes: message.trim() || undefined,
      source,
    });
    setSubmittedApt(created);
  };

  const handleOpenWhatsApp = () => {
    const waNumber = formatAlgerianWhatsapp(state.settings.whatsapp || '0555677160');
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(whatsappText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenMessenger = () => {
    if (!state.settings.facebookPageUrl.trim()) {
      setError(t.facebookNotConfigured);
      return;
    }
    navigator.clipboard?.writeText(whatsappText).catch(() => {});
    setCopied(true);
    window.open(state.settings.facebookPageUrl.trim(), '_blank', 'noopener,noreferrer');
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(whatsappText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const NextArrow = isRtl ? ArrowLeft : ArrowRight;
  const PrevArrow = isRtl ? ArrowRight : ArrowLeft;

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-white/12 bg-[#090D19]/80 text-white placeholder-[#6F8299] text-sm focus:outline-none focus:ring-2 focus:ring-[#20D9D0]/45 focus:border-[#20D9D0] transition-all';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#090D19]/82 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[28px] p-[1.5px] bg-gradient-to-br from-[#20D9D0]/55 via-white/10 to-[#8739A5]/55 shadow-[0_32px_100px_rgba(0,0,0,0.75)]"
          >
            <div className="rounded-[27px] bg-gradient-to-br from-[#10182B] via-[#151E32] to-[#1D1230] text-white">
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-[#10182B]/90 backdrop-blur-md border-b border-white/10 rounded-t-[27px]">
                <div>
                  <h2 className="text-xl font-extrabold bg-gradient-to-r from-white to-[#CFA6E8] bg-clip-text text-transparent">
                    {t.bookingTitle}
                  </h2>
                  <p className="mt-1 text-xs text-[#A6B4C8]">{t.bookingSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-[#A6B4C8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label={t.close}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-7">
                {!submittedApt ? (
                  <>
                    {/* Luminous Progress Indicator */}
                    <div className="mb-8 grid grid-cols-4 gap-2.5">
                      {[t.step1Title, t.step2Title, t.step3Title, t.step4Title].map((label, idx) => {
                        const sNum = idx + 1;
                        const active = step === sNum;
                        const done = step > sNum;
                        return (
                          <div key={label} className="flex flex-col gap-2">
                            <div
                              className={`h-1.5 rounded-full transition-all duration-300 ${
                                done || active
                                  ? 'bg-gradient-to-r from-[#20D9D0] to-[#8739A5] shadow-[0_0_12px_rgba(32,217,208,0.45)]'
                                  : 'bg-white/10'
                              }`}
                            />
                            <span
                              className={`text-[11px] font-semibold truncate ${
                                active ? 'text-[#20D9D0]' : done ? 'text-[#CFA6E8]' : 'text-[#6F8299]'
                              }`}
                            >
                              {sNum}. {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={step}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.22 }}
                      >
                        {step === 1 && (
                          <div className="space-y-5">
                            <div>
                              <label className="block text-sm font-semibold mb-2 text-[#DCE5EC]">{t.fullName}</label>
                              <div className="relative">
                                <User className="w-4 h-4 text-[#20D9D0] absolute top-1/2 -translate-y-1/2 start-3.5" />
                                <input
                                  type="text"
                                  value={fullName}
                                  onChange={(e) => setFullName(e.target.value)}
                                  placeholder={language === 'ar' ? 'مثال: سارة بن علي' : 'Ex : Sara Benali'}
                                  className={`${inputClass} ps-10`}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-semibold mb-2 text-[#DCE5EC]">{t.phone}</label>
                              <div className="relative">
                                <Phone className="w-4 h-4 text-[#CFA6E8] absolute top-1/2 -translate-y-1/2 start-3.5" />
                                <input
                                  type="tel"
                                  dir="ltr"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  placeholder="0555 00 00 00"
                                  className={`${inputClass} ps-10 tabular-nums`}
                                />
                              </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#8739A5]/15 border border-[#CFA6E8]/25 text-xs text-[#E8D2F5] flex items-start gap-3">
                              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#CFA6E8]" />
                              <span>
                                {language === 'ar'
                                  ? 'يتم حفظ بياناتك لأغراض التنسيق الهاتفي وتأكيد الموعد فقط ضمن سرية تامة.'
                                  : 'Vos coordonnées sont utilisées uniquement pour la confirmation téléphonique en toute confidentialité.'}
                              </span>
                            </div>
                          </div>
                        )}

                        {step === 2 && (
                          <div className="space-y-5">
                            <div>
                              <label className="block text-sm font-semibold mb-2 text-[#DCE5EC]">{t.consultationType}</label>
                              <select
                                value={serviceId}
                                onChange={(e) => setServiceId(e.target.value)}
                                className={inputClass}
                              >
                                {state.services.map((s) => (
                                  <option key={s.id} value={s.id} className="bg-[#10182B]">
                                    {s.title[language]} — {s.durationMinutes} min
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2.5">
                                <label className="text-sm font-semibold text-[#DCE5EC] inline-flex items-center gap-1.5">
                                  <Calendar className="w-4 h-4 text-[#20D9D0]" />
                                  <span>{t.preferredDate}</span>
                                </label>
                                <input
                                  type="date"
                                  value={date}
                                  min={new Date().toISOString().slice(0, 10)}
                                  onChange={(e) => setDate(e.target.value)}
                                  className="px-2.5 py-1 rounded-lg border border-white/12 bg-[#090D19]/80 text-[#DCE5EC] text-xs tabular-nums focus:outline-none focus:border-[#20D9D0]"
                                />
                              </div>
                              <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
                                {Array.from({ length: 7 }, (_, i) => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + i + 1);
                                  const iso = d.toISOString().slice(0, 10);
                                  const selected = date === iso;
                                  return (
                                    <button
                                      key={iso}
                                      type="button"
                                      onClick={() => setDate(iso)}
                                      className={`py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                                        selected
                                          ? 'bg-gradient-to-br from-[#087F83] to-[#8739A5] border-[#20D9D0]/60 text-white shadow-[0_0_20px_rgba(32,217,208,0.3)]'
                                          : 'bg-[#090D19]/65 border-white/10 text-[#A6B4C8] hover:border-[#20D9D0]/45 hover:text-white'
                                      }`}
                                    >
                                      <span className="block text-[10px] font-medium opacity-85 truncate">
                                        {d.toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'fr-FR', { weekday: 'short' })}
                                      </span>
                                      <span className="block font-mono text-sm font-bold tabular-nums mt-0.5">
                                        {d.getDate()}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <label className="text-sm font-semibold mb-2.5 text-[#DCE5EC] inline-flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-[#CFA6E8]" />
                                <span>{t.preferredTime}</span>
                              </label>
                              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                {TIME_SLOTS.map((slot) => {
                                  const active = time === slot;
                                  return (
                                    <button
                                      key={slot}
                                      type="button"
                                      onClick={() => setTime(slot)}
                                      className={`py-2 rounded-xl border font-mono text-xs font-bold tabular-nums transition-all cursor-pointer ${
                                        active
                                          ? 'bg-gradient-to-r from-[#20D9D0]/25 to-[#8739A5]/35 border-[#20D9D0] text-white shadow-[0_0_16px_rgba(32,217,208,0.28)]'
                                          : 'bg-[#090D19]/65 border-white/10 text-[#A6B4C8] hover:border-[#CFA6E8]/50 hover:text-white'
                                      }`}
                                    >
                                      {slot}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {state.settings.remoteConsultationsEnabled && (
                              <div>
                                <label className="block text-sm font-semibold mb-2 text-[#DCE5EC]">{t.consultationMode}</label>
                                <div className="grid grid-cols-2 gap-3">
                                  <button
                                    type="button"
                                    onClick={() => setMode('in-person')}
                                    className={`flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                                      mode === 'in-person'
                                        ? 'border-[#20D9D0] bg-[#20D9D0]/15 text-[#20D9D0] shadow-[0_0_20px_rgba(32,217,208,0.2)]'
                                        : 'border-white/12 bg-[#090D19]/60 text-[#A6B4C8] hover:text-white'
                                    }`}
                                  >
                                    <MapPin className="w-4 h-4" />
                                    <span>{t.modeInPerson}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setMode('remote')}
                                    className={`flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                                      mode === 'remote'
                                        ? 'border-[#CFA6E8] bg-[#8739A5]/25 text-[#CFA6E8] shadow-[0_0_20px_rgba(135,57,165,0.28)]'
                                        : 'border-white/12 bg-[#090D19]/60 text-[#A6B4C8] hover:text-white'
                                    }`}
                                  >
                                    <Video className="w-4 h-4" />
                                    <span>{t.modeRemote}</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {step === 3 && (
                          <div className="space-y-5">
                            <div>
                              <label className="block text-sm font-semibold mb-2 text-[#DCE5EC]">{t.optionalMessage}</label>
                              <textarea
                                rows={4}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder={
                                  language === 'ar'
                                    ? 'يمكنك كتابة الوقت الأنسب للاتصال بك أو أي ملاحظة تنظيمية...'
                                    : 'Vous pouvez préciser vos disponibilités téléphoniques ou une note organisationnelle...'
                                }
                                className={inputClass}
                              />
                            </div>
                            <label className="flex items-start gap-3 p-4 rounded-2xl border border-white/12 bg-[#090D19]/65 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={consent}
                                onChange={(e) => setConsent(e.target.checked)}
                                className="mt-1 w-4 h-4 accent-[#20D9D0]"
                              />
                              <span className="text-xs leading-relaxed text-[#CBD5E1]">{t.consentLabel}</span>
                            </label>
                          </div>
                        )}

                        {step === 4 && selectedService && (
                          <div className="space-y-5">
                            <div className="rounded-2xl border border-white/12 divide-y divide-white/[0.08] bg-[#090D19]/75 overflow-hidden">
                              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                                <span className="text-[#9BB0C4]">{t.fullName}</span>
                                <span className="font-bold text-white">{fullName}</span>
                              </div>
                              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                                <span className="text-[#9BB0C4]">{t.phone}</span>
                                <span className="font-bold tabular-nums text-[#20D9D0]" dir="ltr">{phone}</span>
                              </div>
                              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                                <span className="text-[#9BB0C4]">{t.consultationType}</span>
                                <span className="font-bold text-white text-end">{selectedService.title[language]}</span>
                              </div>
                              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                                <span className="text-[#9BB0C4]">
                                  {t.preferredDate} · {t.preferredTime}
                                </span>
                                <span className="font-bold font-mono tabular-nums text-[#CFA6E8]" dir="ltr">
                                  {date} · {time}
                                </span>
                              </div>
                              <div className="flex justify-between gap-4 px-5 py-3.5 text-sm">
                                <span className="text-[#9BB0C4]">{t.consultationMode}</span>
                                <span className="font-bold text-white">{modeLabel}</span>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/35 text-xs text-amber-200 leading-relaxed">
                              {t.manualConfirmNote}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSubmit('web')}
                              className="btn-luxury-primary w-full py-4 px-6 rounded-2xl text-white font-bold text-sm cursor-pointer"
                            >
                              {t.submitRequest}
                            </button>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {error && (
                      <p className="mt-4 text-xs font-semibold text-rose-200 bg-rose-950/50 px-4 py-2.5 rounded-xl border border-rose-500/40">
                        {error}
                      </p>
                    )}

                    <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setStep((s) => s - 1);
                          }}
                          className="btn-luxury-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                        >
                          <PrevArrow className="w-4 h-4" />
                          <span>{t.previous}</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      {step < 4 && (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="btn-luxury-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer"
                        >
                          <span>{t.next}</span>
                          <NextArrow className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6 text-center py-2"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                      className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#20D9D0] to-[#087F83] text-white flex items-center justify-center shadow-[0_0_40px_rgba(32,217,208,0.45)]"
                    >
                      <CheckCircle2 className="w-9 h-9" />
                    </motion.div>
                    <div>
                      <h3 className="text-xl font-extrabold text-white">{t.requestSavedTitle}</h3>
                      <p className="mt-2 text-sm text-[#A6B4C8]">
                        {t.requestRefLabel}:{' '}
                        <span className="font-mono font-bold text-[#20D9D0]" dir="ltr">
                          {submittedApt.reference}
                        </span>
                      </p>
                    </div>

                    <div className="text-start p-4 rounded-2xl bg-[#090D19]/80 border border-white/10 text-xs whitespace-pre-line leading-relaxed text-[#CBD5E1]">
                      {whatsappText}
                    </div>

                    <p className="text-xs text-amber-200 bg-amber-950/35 p-3.5 rounded-2xl border border-amber-500/35">
                      {t.manualConfirmNote}
                    </p>

                    {error && (
                      <p className="text-xs text-rose-200 bg-rose-950/50 p-3 rounded-xl border border-rose-500/40">
                        {error}
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={handleOpenWhatsApp}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#1AA659] to-[#128445] text-white text-sm font-bold shadow-[0_10px_28px_rgba(26,166,89,0.35)] hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t.sendViaWhatsapp}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenMessenger}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#8739A5] to-[#32103F] border border-[#CFA6E8]/35 text-white text-sm font-bold shadow-[0_10px_28px_rgba(135,57,165,0.38)] hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t.sendViaMessenger}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20D9D0] hover:underline cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? t.messageCopied : t.copyMessage}</span>
                      </button>
                      <span className="text-white/25">·</span>
                      <button
                        type="button"
                        onClick={onClose}
                        className="text-xs font-semibold text-[#A6B4C8] hover:text-white cursor-pointer"
                      >
                        {t.close}
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
