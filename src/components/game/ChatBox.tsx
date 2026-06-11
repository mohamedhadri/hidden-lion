'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/client';

interface ChatMessage {
  id: string;
  playerId: string;
  name: string;
  message: string;
  timestamp: number;
}

interface ChatBoxProps {
  messages: ChatMessage[];
  onSend: (message: string) => void;
  myPlayerId: string;
  isAlive: boolean;
}

/**
 * ChatBox — in-game text chat for online multiplayer discussion.
 */
export function ChatBox({ messages, onSend, myPlayerId, isAlive }: ChatBoxProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [unread, setUnread] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(messages.length);

  // Track unread messages when chat is closed
  useEffect(() => {
    if (!isOpen && messages.length > prevMessageCount.current) {
      setUnread(prev => prev + (messages.length - prevMessageCount.current));
    }
    prevMessageCount.current = messages.length;
  }, [messages.length, isOpen]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isOpen]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !isAlive) return;
    onSend(trimmed);
    setInput('');
  };

  const handleOpen = () => {
    setIsOpen(true);
    setUnread(0);
  };

  return (
    <>
      {/* Chat toggle button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={handleOpen}
          className="fixed bottom-4 right-4 z-30 w-12 h-12 rounded-full
                     bg-gold-accent/20 border border-gold-accent/30
                     flex items-center justify-center
                     hover:bg-gold-accent/30 transition cursor-pointer"
        >
          <span className="text-xl">💬</span>
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-regime-accent
                             text-xs text-white flex items-center justify-center font-bold">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </motion.button>
      )}

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-4 right-4 z-30 w-80 max-sm:w-[calc(100vw-2rem)] h-96 rounded-2xl
                       bg-bg-darker/95 backdrop-blur-sm border border-white/10
                       flex flex-col overflow-hidden shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="font-bold text-sm">{t.chat.header}</span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-text-light/40 hover:text-text-light text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.length === 0 && (
                <p className="text-center text-text-light/20 text-sm py-8">
                  {t.chat.empty}
                </p>
              )}
              {messages.map((msg) => {
                const isMe = msg.playerId === myPlayerId;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-text-light/30 mb-0.5">
                        {isMe ? t.chat.you : msg.name}
                      </span>
                      <span className="text-[9px] text-text-light/15 mb-0.5">
                        {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className={`max-w-[80%] py-1.5 px-3 rounded-xl text-sm
                      ${isMe
                        ? 'bg-gold-accent/15 text-text-light rounded-br-sm'
                        : 'bg-white/8 text-text-light/80 rounded-bl-sm'
                      }`}
                    >
                      {msg.message}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Input */}
            <div className="p-2 border-t border-white/10">
              {isAlive ? (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      placeholder={t.chat.placeholder}
                      maxLength={200}
                      className="w-full py-2 px-3 rounded-lg bg-white/5 border border-white/10
                                 text-sm text-white placeholder-white/20
                                 focus:outline-none focus:border-gold-accent/50"
                      dir="rtl"
                    />
                    {input.length > 0 && (
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-text-light/20">
                        {input.length}/200
                      </span>
                    )}
                  </div>
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="py-2 px-3 rounded-lg bg-gold-accent/20 text-gold-accent
                               hover:bg-gold-accent/30 transition cursor-pointer
                               disabled:opacity-30 disabled:cursor-default"
                  >
                    ↵
                  </button>
                </div>
              ) : (
                <p className="text-center text-text-light/20 text-xs py-2">
                  {t.chat.arrested}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
