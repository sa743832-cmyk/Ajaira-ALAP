import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { ICEBREAKERS } from '../data/prompts';
import type { Language, TicTacToeState } from '../types/chat';
import { TicTacToePanel } from './TicTacToePanel';

interface SidePanelProps {
  lang: Language;
  open: boolean;
  initialTab: 'game' | 'prompts';
  game: TicTacToeState | null;
  connected: boolean;
  onClose: () => void;
  onStartGame: () => void;
  onMove: (index: number) => void;
  onRematch: () => void;
  onSendPrompt: (text: string) => void;
}

export function SidePanel({
  lang,
  open,
  initialTab,
  game,
  connected,
  onClose,
  onStartGame,
  onMove,
  onRematch,
  onSendPrompt,
}: SidePanelProps) {
  const [tab, setTab] = useState<'game' | 'prompts'>(initialTab);
  const [promptLang, setPromptLang] = useState<'bn' | 'en'>(lang);

  if (!open) return null;

  const filteredPrompts = ICEBREAKERS.filter((item) => item.lang === promptLang);

  return (
    <div className="fixed inset-0 z-40 flex justify-end lg:static lg:inset-auto lg:z-auto lg:w-[340px] lg:shrink-0">
      <button
        type="button"
        aria-label={lang === 'bn' ? 'প্যানেল বন্ধ করুন' : 'Close panel'}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px] lg:hidden cursor-pointer"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[360px] flex-col border-l border-[#171226]/10 bg-white dark:border-[#F4F1FA]/10 dark:bg-[#130E20] lg:max-w-none">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#171226]/10 px-4 dark:border-[#F4F1FA]/10">
          <div className="flex items-center gap-1 rounded-lg bg-[#ECE7F6] p-1 dark:bg-[#1D1630]">
            <button
              type="button"
              onClick={() => setTab('game')}
              className={`rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'game'
                  ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                  : 'text-[#524B68] hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:text-white'
              }`}
            >
              {lang === 'bn' ? 'টিক-ট্যাক-টো' : 'Tic-Tac-Toe'}
            </button>
            <button
              type="button"
              onClick={() => setTab('prompts')}
              className={`rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'prompts'
                  ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                  : 'text-[#524B68] hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:text-white'
              }`}
            >
              {lang === 'bn' ? 'আইসব্রেকার' : 'Icebreakers'}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'প্যানেল বন্ধ করুন' : 'Close side panel'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#655D7A] hover:bg-violet-50 hover:text-[#171226] dark:text-[#9A90B3] dark:hover:bg-[#1E1630] dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="chat-scroll flex-1 overflow-y-auto p-4">
          {tab === 'game' ? (
            <TicTacToePanel
              lang={lang}
              game={game}
              connected={connected}
              onStartGame={onStartGame}
              onMove={onMove}
              onRematch={onRematch}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#655D7A] dark:text-[#9A90B3]">
                  {lang === 'bn' ? 'পাঠাতে যেকোনো প্রশ্নে চাপ দিন' : 'Tap a question to send it'}
                </p>
                <div className="flex items-center gap-1 rounded-lg bg-[#ECE7F6] p-0.5 dark:bg-[#1D1630]">
                  <button
                    type="button"
                    onClick={() => setPromptLang('bn')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      promptLang === 'bn'
                        ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                        : 'text-[#524B68] dark:text-[#AEA5C6]'
                    }`}
                  >
                    বাংলা
                  </button>
                  <button
                    type="button"
                    onClick={() => setPromptLang('en')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      promptLang === 'en'
                        ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                        : 'text-[#524B68] dark:text-[#AEA5C6]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    type="button"
                    disabled={!connected}
                    onClick={() => {
                      onSendPrompt(prompt.text);
                      if (window.innerWidth < 1024) {
                        onClose();
                      }
                    }}
                    className="group w-full rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-3.5 text-left transition-colors hover:border-violet-500/50 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#F4F1FA]/10 dark:bg-[#1A142B] dark:hover:border-fuchsia-400/50 dark:hover:bg-[#221A38] cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#655D7A] dark:text-[#9A90B3]">
                      <span>{promptLang === 'bn' ? prompt.categoryBn : prompt.category}</span>
                      <Send className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 text-violet-700 dark:text-fuchsia-400" />
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#171226] dark:text-[#F4F1FA]">
                      {prompt.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
