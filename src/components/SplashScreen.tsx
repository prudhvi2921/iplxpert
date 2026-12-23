import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export const SplashScreen: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-obsidian-950 overflow-hidden"
    >
      {/* Stadium Glows */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 2.2, repeat: Infinity }}
        className="absolute w-[520px] h-[520px] rounded-full bg-royal-500/20 blur-[120px] -top-24 -left-24"
      />
      <motion.div
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 2.2, repeat: Infinity }}
        className="absolute w-[520px] h-[520px] rounded-full bg-volt-500/20 blur-[120px] -bottom-24 -right-24"
      />

      {/* Animated Cricket Ball / Radar Crest */}
      <div className="relative flex items-center justify-center mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          className="w-28 h-28 rounded-full border border-dashed border-volt-400/50"
        />
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'backOut' }}
          className="absolute w-20 h-20 rounded-2xl bg-gradient-to-br from-royal-500 via-obsidian-850 to-volt-500 p-[2px] shadow-glow-purple"
        >
          <div className="w-full h-full rounded-[14px] bg-obsidian-950 flex items-center justify-center">
            <span className="font-display font-black text-2xl text-gradient-brand tracking-tighter">
              IX
            </span>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-volt-400 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Initializing AI Cricket Engine
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          IPL <span className="text-gradient-brand">XPERT</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1.5 font-mono">
          Syncing 10 franchises · 12 venues · Dec 2026 auction squads
        </p>
      </motion.div>

      <div className="w-56 h-1 bg-white/10 rounded-full overflow-hidden mt-7">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '0%' }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="h-full bg-gradient-to-r from-royal-500 via-volt-500 to-gold-400"
        />
      </div>
    </motion.div>
  );
};
