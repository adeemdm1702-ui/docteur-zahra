import React from 'react';
import { Bell, CheckCheck, Trash2, ArrowUpRight } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';

export const NotificationsView: React.FC = () => {
  const {
    state,
    language,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    setActiveAdminSection,
  } = useClinic();

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142A35] dark:text-white tracking-tight">
            {language === 'ar' ? 'مركز الإشعارات' : 'Centre de notifications'}
          </h1>
          <p className="text-xs text-[#5E7083] dark:text-[#96A9BC] mt-1 tabular-nums">
            <span className="font-mono font-bold text-[#087F83] dark:text-[#20D9D0]">{unreadCount}</span>{' '}
            {language === 'ar' ? 'غير مقروءة' : 'non lue(s)'}
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] bg-white/90 dark:bg-[#151E32]/85 hover:border-[#20D9D0]/50 text-xs font-semibold transition-colors cursor-pointer self-start backdrop-blur-md"
        >
          <CheckCheck className="w-4 h-4 text-[#087F83] dark:text-[#20D9D0]" />
          <span>{language === 'ar' ? 'تحديد الكل كمقروء' : 'Tout marquer comme lu'}</span>
        </button>
      </div>

      <div className="space-y-3">
        {state.notifications.map((n) => (
          <div
            key={n.id}
            className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all backdrop-blur-xl ${
              n.read
                ? 'bg-white/85 dark:bg-[#151E32]/75 border-[#D8CCE2]/80 dark:border-white/[0.07]'
                : 'bg-gradient-to-r from-[#087F83]/10 via-white/90 to-[#8739A5]/10 dark:from-[#087F83]/22 dark:via-[#151E32]/90 dark:to-[#8739A5]/18 border-[#20D9D0]/45 shadow-[0_12px_32px_-16px_rgba(32,217,208,0.45)]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl shrink-0 border ${
                  n.read
                    ? 'bg-[#F4F0F7] dark:bg-[#10182B] border-[#E2D6EC] dark:border-white/[0.08] text-[#6C7F91] dark:text-[#8498AC]'
                    : 'bg-gradient-to-br from-[#087F83] to-[#8739A5] border-white/20 text-white shadow-md'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#142A35] dark:text-white">{n.title[language]}</p>
                <p className="text-xs text-[#4C6073] dark:text-[#B6C5D1] mt-1 leading-relaxed">{n.message[language]}</p>
                <p className="text-[11px] font-mono text-[#6C7F91] dark:text-[#8498AC] mt-1.5 tabular-nums">{n.createdAt}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {n.targetSection && (
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id, true);
                    setActiveAdminSection(n.targetSection!);
                  }}
                  className="btn-luxury-primary inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-white text-xs font-bold cursor-pointer"
                >
                  <span>{language === 'ar' ? 'فتح' : 'Ouvrir'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => markNotificationRead(n.id, !n.read)}
                className="px-3 py-1.5 rounded-xl border border-[#D8CCE2] dark:border-white/[0.12] bg-white/60 dark:bg-[#10182B] text-xs font-medium hover:border-[#20D9D0]/45 transition-colors cursor-pointer"
              >
                {n.read ? (language === 'ar' ? 'غير مقروء' : 'Non lu') : (language === 'ar' ? 'مقروء' : 'Lu')}
              </button>
              <button
                type="button"
                onClick={() => deleteNotification(n.id)}
                className="p-2 rounded-xl text-[#6C7F91] hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {state.notifications.length === 0 && (
          <div className="py-14 rounded-2xl bg-white/80 dark:bg-[#151E32]/70 border border-[#D8CCE2] dark:border-white/[0.08] text-center text-sm text-[#6C7F91] dark:text-[#8498AC]">
            {language === 'ar' ? 'لا توجد إشعارات حالياً.' : 'Aucune notification.'}
          </div>
        )}
      </div>
    </div>
  );
};
