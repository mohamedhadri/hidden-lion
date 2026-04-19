'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

type LobbyMode = 'select' | 'create' | 'join';

export default function LobbyPage() {
  const router = useRouter();
  const [mode, setMode] = useState<LobbyMode>('select');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!playerName.trim()) {
      setError('أدخل اسمك');
      return;
    }
    // Navigate to game page as host
    const params = new URLSearchParams({
      name: playerName.trim(),
      host: 'true',
    });
    router.push(`/game/new?${params.toString()}`);
  };

  const handleJoin = () => {
    if (!playerName.trim()) {
      setError('أدخل اسمك');
      return;
    }
    if (!roomCode.trim() || roomCode.trim().length !== 6) {
      setError('أدخل رمز الغرفة (6 أحرف)');
      return;
    }
    const params = new URLSearchParams({
      name: playerName.trim(),
      code: roomCode.trim().toUpperCase(),
    });
    router.push(`/game/${roomCode.trim().toUpperCase()}?${params.toString()}`);
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md mx-auto">
        {/* Back button */}
        <button
          onClick={() => mode === 'select' ? router.push('/') : setMode('select')}
          className="mb-8 text-text-light/40 hover:text-text-light transition-colors cursor-pointer"
        >
          ← رجوع
        </button>

        <AnimatePresence mode="wait">
          {mode === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h1 className="text-3xl font-bold text-center mb-8">اللعب أونلاين</h1>

              <button
                onClick={() => { setMode('create'); setError(''); }}
                className="w-full py-4 px-6 rounded-xl text-lg font-bold cursor-pointer
                           bg-revolution-primary hover:bg-revolution-accent
                           transition-all duration-300 text-white"
              >
                أنشئ غرفة جديدة
                <span className="block text-sm font-normal opacity-70 mt-1">
                  أنت المضيف — شارك الرمز مع أصدقائك
                </span>
              </button>

              <button
                onClick={() => { setMode('join'); setError(''); }}
                className="w-full py-4 px-6 rounded-xl text-lg font-bold cursor-pointer
                           bg-white/10 hover:bg-white/15 border border-white/10
                           transition-all duration-300 text-white"
              >
                انضم لغرفة
                <span className="block text-sm font-normal opacity-70 mt-1">
                  أدخل رمز الغرفة للانضمام
                </span>
              </button>
            </motion.div>
          )}

          {mode === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h1 className="text-3xl font-bold text-center mb-8">أنشئ غرفة</h1>

              <div>
                <label className="block text-sm text-text-light/60 mb-2">اسمك</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => { setPlayerName(e.target.value); setError(''); }}
                  placeholder="أدخل اسمك..."
                  maxLength={20}
                  className="w-full py-3 px-4 rounded-lg bg-white/10 border border-white/10
                             text-white placeholder-white/30 text-lg
                             focus:outline-none focus:border-gold-accent transition-colors"
                  dir="rtl"
                />
              </div>

              {error && (
                <p className="text-regime-accent text-sm">{error}</p>
              )}

              <button
                onClick={handleCreate}
                className="w-full py-4 px-6 rounded-xl text-lg font-bold cursor-pointer
                           bg-revolution-primary hover:bg-revolution-accent
                           transition-all duration-300 text-white"
              >
                ابدأ الغرفة
              </button>
            </motion.div>
          )}

          {mode === 'join' && (
            <motion.div
              key="join"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h1 className="text-3xl font-bold text-center mb-8">انضم لغرفة</h1>

              <div>
                <label className="block text-sm text-text-light/60 mb-2">اسمك</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => { setPlayerName(e.target.value); setError(''); }}
                  placeholder="أدخل اسمك..."
                  maxLength={20}
                  className="w-full py-3 px-4 rounded-lg bg-white/10 border border-white/10
                             text-white placeholder-white/30 text-lg
                             focus:outline-none focus:border-gold-accent transition-colors"
                  dir="rtl"
                />
              </div>

              <div>
                <label className="block text-sm text-text-light/60 mb-2">رمز الغرفة</label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => { setRoomCode(e.target.value.toUpperCase()); setError(''); }}
                  placeholder="مثال: A3X9K7"
                  maxLength={6}
                  className="w-full py-3 px-4 rounded-lg bg-white/10 border border-white/10
                             text-white placeholder-white/30 text-2xl text-center tracking-[0.3em]
                             focus:outline-none focus:border-gold-accent transition-colors
                             font-mono"
                  dir="ltr"
                />
              </div>

              {error && (
                <p className="text-regime-accent text-sm">{error}</p>
              )}

              <button
                onClick={handleJoin}
                className="w-full py-4 px-6 rounded-xl text-lg font-bold cursor-pointer
                           bg-gold-accent hover:bg-gold-dark
                           transition-all duration-300 text-white"
              >
                انضم للغرفة
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
