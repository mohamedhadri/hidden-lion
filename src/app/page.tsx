"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";

export default function Home() {
  const router = useRouter();

  return (
    <main className="flex-1 flex flex-col items-center justify-between p-6 py-8 relative overflow-hidden min-h-dvh">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-20 right-20 w-64 h-64 rounded-full bg-revolution-primary blur-3xl" />
        <div className="absolute bottom-20 left-20 w-64 h-64 rounded-full bg-regime-primary blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center max-w-lg mx-auto flex flex-col items-center flex-1 justify-center w-full">
        {/* Logo / Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-6 md:mb-8">
          {/* Character image */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="w-30 h-36 md:w-36 md:h-36 mx-auto mb-3 rounded-2xl overflow-hidden border-2 border-regime-primary/40 shadow-lg shadow-regime-primary/20">
            <Image
              src="/images/characters/hidden-lion.png"
              alt="الأسد الخفي"
              width={128}
              height={128}
              className="w-full h-full object-cover"
              priority
            />
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-black mb-3 leading-tight whitespace-nowrap">
            <span className="text-gold-accent">الأسد </span>
            <span className="text-white">الخفي</span>
          </h1>
          <div className="w-24 h-1 bg-gold-accent mx-auto rounded-full mb-3" />
          <p className="text-text-light/60 text-base md:text-lg">لعبة ورق سياسية استراتيجية</p>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-text-light/40 text-sm mb-8 md:mb-12 max-w-sm mx-auto leading-relaxed">
          هل ستنتصر الثورة وتبني الدولة؟ أم ستعود الديكتاتورية بوجه جديد؟
        </motion.p>

        {/* Play mode buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="space-y-3 md:space-y-4 w-full">
          {/* Online Play */}
          <button
            onClick={() => router.push("/lobby")}
            className="w-full py-3.5 md:py-4 px-8 rounded-xl text-xl font-bold cursor-pointer
                       bg-gradient-to-l from-revolution-primary to-revolution-dark
                       hover:from-revolution-accent hover:to-revolution-primary
                       transition-all duration-300 transform hover:scale-[1.02]
                       shadow-lg hover:shadow-revolution-primary/30
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark
                       text-white">
            اللعب أونلاين
            <span className="block text-sm font-normal opacity-70 mt-0.5">العب مع أصدقائك عبر الإنترنت</span>
          </button>

          {/* Local Play */}
          <button
            onClick={() => router.push("/local")}
            className="w-full py-3.5 md:py-4 px-8 rounded-xl text-xl font-bold cursor-pointer
                       bg-gradient-to-l from-brown-border to-gold-dark
                       hover:from-gold-accent hover:to-brown-border
                       transition-all duration-300 transform hover:scale-[1.02]
                       shadow-lg hover:shadow-gold-accent/30
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark
                       text-white">
            اللعب المحلي
            <span className="block text-sm font-normal opacity-70 mt-0.5">مرر الجهاز بين اللاعبين</span>
          </button>

          {/* Rules */}
          <button
            onClick={() => router.push("/rules")}
            className="w-full py-2.5 md:py-3 px-8 rounded-xl text-lg font-medium cursor-pointer
                       bg-white/5 hover:bg-white/10
                       border border-white/10 hover:border-white/20
                       transition-all duration-300
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark
                       text-text-light/60 hover:text-text-light">
            قواعد اللعبة
          </button>
        </motion.div>

        {/* Player count info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-6 text-text-light/30 text-xs">
          5 - 10 لاعبين
        </motion.p>
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="relative z-10 text-center text-text-light/20 text-xs pt-4">
        سوريا على مفترق طرق — دمشق 2024
      </motion.footer>
    </main>
  );
}
