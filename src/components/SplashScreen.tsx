import { motion } from 'motion/react';

export default function SplashScreen({ onComplete }: { onComplete: () => void; key?: string }) {
  return (
    <motion.div 
      className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50"
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ 
          type: "spring",
          stiffness: 260,
          damping: 20,
          duration: 1 
        }}
        className="text-red-600 font-black text-9xl tracking-tighter drop-shadow-[0_0_30px_rgba(229,9,20,0.8)]"
      >
        M
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="mt-8 text-red-500 tracking-[0.3em] font-bold text-sm"
      >
        MOVIE PLAY
      </motion.div>
    </motion.div>
  );
}
