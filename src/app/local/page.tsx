'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function LocalSetupPage() {
  const router = useRouter();
  const [playerNames, setPlayerNames] = useState<string[]>(['', '', '', '', '']);
  const [error, setError] = useState('');

  const addPlayer = () => {
    if (playerNames.length >= 10) return;
    setPlayerNames([...playerNames, '']);
  };

  const removePlayer = (index: number) => {
    if (playerNames.length <= 5) return;
    setPlayerNames(playerNames.filter((_, i) => i !== index));
  };

  const updateName = (index: number, name: string) => {
    const updated = [...playerNames];
    updated[index] = name;
    setPlayerNames(updated);
    setError('');
  };

  const startGame = () => {
    const names = playerNames.map(n => n.trim()).filter(n => n.length > 0);
    if (names.length < 5) {
      setError('يجب إدخال أسماء 5 لاعبين على الأقل');
      return;
    }
    if (new Set(names).size !== names.length) {
      setError('لا يمكن تكرار الأسماء');
      return;
    }
    // Store names in sessionStorage and navigate to local game
    sessionStorage.setItem('localPlayers', JSON.stringify(names));
    router.push('/local/play');
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md mx-auto">
        <button
          onClick={() => router.push('/')}
          className="mb-6 text-text-light/40 hover:text-text-light transition-colors cursor-pointer"
        >
          ← رجوع
        </button>

        <h1 className="text-3xl font-bold text-center mb-2">اللعب المحلي</h1>
        <p className="text-center text-text-light/40 text-sm mb-8">
          أدخل أسماء اللاعبين (5-10)
        </p>

        <div className="space-y-3 mb-6">
          {playerNames.map((name, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-2"
            >
              <span className="text-text-light/30 text-sm w-6 text-left">{i + 1}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
                placeholder={`اللاعب ${i + 1}`}
                maxLength={20}
                className="flex-1 py-2.5 px-4 rounded-lg bg-white/10 border border-white/10
                           text-white placeholder-white/20 text-base
                           focus:outline-none focus:border-gold-accent transition-colors"
                dir="rtl"
              />
              {playerNames.length > 5 && (
                <button
                  onClick={() => removePlayer(i)}
                  className="w-8 h-8 rounded-lg bg-regime-primary/20 text-regime-accent
                             hover:bg-regime-primary/40 transition text-sm cursor-pointer"
                >
                  ✕
                </button>
              )}
            </motion.div>
          ))}
        </div>

        {playerNames.length < 10 && (
          <button
            onClick={addPlayer}
            className="w-full py-2 rounded-lg bg-white/5 border border-dashed border-white/10
                       text-text-light/30 hover:text-text-light/60 hover:border-white/20
                       transition mb-6 cursor-pointer"
          >
            + إضافة لاعب
          </button>
        )}

        {error && (
          <p className="text-regime-accent text-sm mb-4 text-center">{error}</p>
        )}

        <button
          onClick={startGame}
          className="w-full py-4 rounded-xl text-lg font-bold cursor-pointer
                     bg-gradient-to-l from-brown-border to-gold-dark
                     hover:from-gold-accent hover:to-brown-border
                     transition-all text-white"
        >
          ابدأ اللعبة
        </button>

        <p className="text-center text-text-light/20 text-xs mt-4">
          سيتم تمرير الجهاز بين اللاعبين في كل دور
        </p>
      </div>
    </main>
  );
}
