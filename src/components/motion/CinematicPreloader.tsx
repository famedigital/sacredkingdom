import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function CinematicPreloader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('skt_preloader_seen');
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('skt_preloader_seen', '1');
      setVisible(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="skt-preloader"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
          onClick={() => {
            sessionStorage.setItem('skt_preloader_seen', '1');
            setVisible(false);
          }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#0A0A0A] text-[#F4F1EA]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex flex-col items-center gap-5 px-6 text-center"
          >
            <img
              src="/brand/logo-3d-quiet-luxury.png"
              alt="Sacred Kingdom Travel"
              className="h-16 w-auto object-contain drop-shadow-[0_0_24px_rgba(196,163,90,0.35)]"
            />
            <div className="h-px w-40 bg-gradient-to-r from-transparent via-[#C4A35A] to-transparent" />
            <p className="font-accent text-xl tracking-[0.22em] text-[#E8D5A3] uppercase">
              Sacred Kingdom Travel
            </p>
            <p className="text-[11px] tracking-[0.3em] text-[#C4A35A]/75 uppercase">
              Kingdom of Bhutan · Est. Thimphu
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
