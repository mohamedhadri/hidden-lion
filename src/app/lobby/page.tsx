'use client';

import { useState } from 'react';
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
    const params = new URLSearchParams({ name: playerName.trim(), host: 'true' });
    router.push(`/game/new?${params.toString()}`);
  };

  const handleJoin = () => {
    if (!playerName.trim()) {
      setError('أدخل اسمك');
      return;
    }
    if (!roomCode.trim() || roomCode.trim().length !== 6) {
      setError('أدخل رمز الغرفة (٦ أحرف)');
      return;
    }
    const params = new URLSearchParams({
      name: playerName.trim(),
      code: roomCode.trim().toUpperCase(),
    });
    router.push(`/game/${roomCode.trim().toUpperCase()}?${params.toString()}`);
  };

  return (
    <main
      className="flex-1 flex items-center justify-center"
      style={{ padding: '32px 20px', width: '100%' }}
    >
      <div style={{ width: '100%', maxWidth: 460 }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => (mode === 'select' ? router.push('/') : setMode('select'))}
          style={{ marginBottom: 28 }}
        >
          → عودة
        </button>

        {mode === 'select' && (
          <div className="fade-up">
            <div className="eyebrow">الغرفة</div>
            <h1 className="h-display" style={{ fontSize: 40, fontWeight: 800, margin: '10px 0 24px' }}>
              اللعب أونلاين
            </h1>

            <div className="hairline" style={{ margin: '0 0 24px' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  setMode('create');
                  setError('');
                }}
                style={{ width: '100%' }}
              >
                أنشئ غرفة جديدة
                <span style={{ fontSize: 12, opacity: 0.75, fontWeight: 500, marginInlineStart: 8 }}>
                  أنت المضيف — شارك الرمز مع أصدقائك
                </span>
              </button>
              <button
                className="btn btn-ghost btn-lg"
                onClick={() => {
                  setMode('join');
                  setError('');
                }}
                style={{ width: '100%' }}
              >
                انضم لغرفة
                <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 500, marginInlineStart: 8 }}>
                  أدخل رمز الغرفة للانضمام
                </span>
              </button>
            </div>
          </div>
        )}

        {mode === 'create' && (
          <div className="fade-up">
            <div className="eyebrow">إنشاء غرفة</div>
            <h1 className="h-display" style={{ fontSize: 40, fontWeight: 800, margin: '10px 0 24px' }}>
              أنشئ غرفة
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'block' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  اسمك
                </span>
                <input
                  className="input"
                  type="text"
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    setError('');
                  }}
                  placeholder="أدخل اسمك..."
                  maxLength={20}
                  dir="rtl"
                />
              </label>

              {error && <p style={{ color: 'var(--regime)', fontSize: 14 }}>{error}</p>}

              <button className="btn btn-primary btn-lg" onClick={handleCreate} style={{ width: '100%', marginTop: 8 }}>
                ابدأ الغرفة
              </button>
            </div>
          </div>
        )}

        {mode === 'join' && (
          <div className="fade-up">
            <div className="eyebrow">انضمام</div>
            <h1 className="h-display" style={{ fontSize: 40, fontWeight: 800, margin: '10px 0 24px' }}>
              انضم لغرفة
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'block' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  اسمك
                </span>
                <input
                  className="input"
                  type="text"
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    setError('');
                  }}
                  placeholder="أدخل اسمك..."
                  maxLength={20}
                  dir="rtl"
                />
              </label>

              <label style={{ display: 'block' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  رمز الغرفة
                </span>
                <input
                  className="input"
                  type="text"
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase());
                    setError('');
                  }}
                  placeholder="A3X9K7"
                  maxLength={6}
                  dir="ltr"
                  style={{
                    textAlign: 'center',
                    fontSize: 24,
                    letterSpacing: '0.3em',
                    fontFamily: 'var(--font-display)',
                  }}
                />
              </label>

              {error && <p style={{ color: 'var(--regime)', fontSize: 14 }}>{error}</p>}

              <button className="btn btn-primary btn-lg" onClick={handleJoin} style={{ width: '100%', marginTop: 8 }}>
                انضم للغرفة
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
