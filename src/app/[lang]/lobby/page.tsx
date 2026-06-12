'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/i18n/client';
import { LanguageToggle } from '@/components/LanguageToggle';

type LobbyMode = 'select' | 'create' | 'join';

export default function LobbyPage() {
  const router = useRouter();
  const { t, href } = useI18n();
  const [mode, setMode] = useState<LobbyMode>('select');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!playerName.trim()) {
      setError(t.lobby.errorNoName);
      return;
    }
    const params = new URLSearchParams({ name: playerName.trim(), host: 'true' });
    router.push(href(`/game/new?${params.toString()}`));
  };

  const handleJoin = () => {
    if (!playerName.trim()) {
      setError(t.lobby.errorNoName);
      return;
    }
    if (!roomCode.trim() || roomCode.trim().length !== 6) {
      setError(t.lobby.errorNoCode);
      return;
    }
    const params = new URLSearchParams({
      name: playerName.trim(),
      code: roomCode.trim().toUpperCase(),
    });
    router.push(href(`/game/${roomCode.trim().toUpperCase()}?${params.toString()}`));
  };

  return (
    <main
      className="flex-1 flex items-center justify-center"
      style={{ padding: '32px 20px', width: '100%' }}
    >
      <div style={{ width: '100%', maxWidth: 460 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-7)' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => (mode === 'select' ? router.push(href('/')) : setMode('select'))}
          >
            {t.common.back}
          </button>
          <LanguageToggle />
        </div>

        {mode === 'select' && (
          <div className="fade-up">
            <div className="eyebrow">{t.lobby.eyebrow}</div>
            <h1 className="h-display" style={{ fontSize: 'var(--fs-display-lg)', fontWeight: 700, margin: '10px 0 24px' }}>
              {t.lobby.heading}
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
                {t.lobby.btnCreate}
                <span style={{ fontSize: 12, opacity: 0.75, fontWeight: 500, marginInlineStart: 8 }}>
                  {t.lobby.btnCreateHint}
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
                {t.lobby.btnJoin}
                <span style={{ fontSize: 12, opacity: 0.7, fontWeight: 500, marginInlineStart: 8 }}>
                  {t.lobby.btnJoinHint}
                </span>
              </button>
            </div>
          </div>
        )}

        {mode === 'create' && (
          <div className="fade-up">
            <div className="eyebrow">{t.lobby.createEyebrow}</div>
            <h1 className="h-display" style={{ fontSize: 'var(--fs-display-lg)', fontWeight: 700, margin: '10px 0 24px' }}>
              {t.lobby.createHeading}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'block' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  {t.lobby.nameLabel}
                </span>
                <input
                  className="input"
                  type="text"
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    setError('');
                  }}
                  placeholder={t.lobby.namePlaceholder}
                  maxLength={20}
                  dir="rtl"
                />
              </label>

              {error && <p style={{ color: 'var(--regime)', fontSize: 14 }}>{error}</p>}

              <button className="btn btn-primary btn-lg" onClick={handleCreate} style={{ width: '100%', marginTop: 8 }}>
                {t.lobby.btnStartRoom}
              </button>
            </div>
          </div>
        )}

        {mode === 'join' && (
          <div className="fade-up">
            <div className="eyebrow">{t.lobby.joinEyebrow}</div>
            <h1 className="h-display" style={{ fontSize: 'var(--fs-display-lg)', fontWeight: 700, margin: '10px 0 24px' }}>
              {t.lobby.joinHeading}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'block' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  {t.lobby.nameLabel}
                </span>
                <input
                  className="input"
                  type="text"
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    setError('');
                  }}
                  placeholder={t.lobby.namePlaceholder}
                  maxLength={20}
                  dir="rtl"
                />
              </label>

              <label style={{ display: 'block' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  {t.lobby.codeLabel}
                </span>
                <input
                  className="input"
                  type="text"
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase());
                    setError('');
                  }}
                  placeholder={t.lobby.codePlaceholder}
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
                {t.lobby.btnJoinRoom}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
