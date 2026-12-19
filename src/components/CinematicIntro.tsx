import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OFFICIAL_LOGO_SRC } from './DoseLogo3D';
import { Language } from '../types/clinic';
import { UI_TEXT } from '../data/i18n';

interface CinematicIntroProps {
  language: Language;
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ language, onComplete }) => {
  const [visible, setVisible] = useState(true);
  const t = UI_TEXT[language];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(false);
      onComplete();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      window.setTimeout(onComplete, 450);
    }, 2100);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    window.setTimeout(onComplete, 300);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090D19] text-white overflow-hidden"
        >
          {/* Volumetric turquoise + royal purple light rays */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1.15 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(32,217,208,0.32)_0%,rgba(135,57,165,0.28)_40%,transparent_72%)] blur-2xl pointer-events-none"
          />

          {/* Orbiting luminous rings */}
          <div className="pointer-events-none absolute w-[310px] h-[310px] sm:w-[390px] sm:h-[390px] rounded-full border border-[#20D9D0]/25 animate-spin-slow" />
          <div className="pointer-events-none absolute w-[350px] h-[350px] sm:w-[440px] sm:h-[440px] rounded-full border border-[#CFA6E8]/20 animate-spin-slow-reverse" />

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center text-center px-6"
          >
            <div className="relative p-1.5 rounded-[30px] bg-gradient-to-br from-[#20D9D0]/75 via-[#DCE5EC]/40 to-[#8739A5]/80 shadow-[0_24px_90px_rgba(32,217,208,0.35),0_12px_45px_rgba(135,57,165,0.35)]">
              <img
                src={OFFICIAL_LOGO_SRC}
                alt="Dose d'espoir"
                referrerPolicy="no-referrer"
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-[24px] object-cover bg-white"
              />
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#20D9D0] via-white to-[#CFA6E8] bg-clip-text text-transparent"
              style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              Dose d&apos;espoir
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.58, duration: 0.65 }}
              className="mt-2.5 text-sm text-[#DCE5EC]/80"
            >
              Dr. Zahra Belhocine · {t.doctorTitle}
            </motion.p>

            <div className="mt-8 w-48 h-[2px] bg-white/10 overflow-hidden rounded-full">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
                className="w-full h-full bg-gradient-to-r from-[#20D9D0] to-[#8739A5]"
              />
            </div>
          </motion.div>

          <button
            type="button"
            onClick={handleSkip}
            className="absolute bottom-8 px-4 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-medium text-[#DCE5EC]/85 hover:text-white hover:border-[#20D9D0]/50 transition-colors cursor-pointer"
          >
            {t.heroSkipIntro}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
