import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Moon, Sun, Zap } from 'lucide-react';
import { AVAILABLE_INTERESTS } from '../data/prompts';
import type { Language, LiveStats, Region } from '../types/chat';
import { BrandMark } from './BrandMark';

interface GenderSelectViewProps {
  lang: Language;
  ageConfirmed: boolean;
  onAgeConfirmChange: (confirmed: boolean) => void;
  region: Region;
  onRegionChange: (region: Region) => void;
  selectedInterests: string[];
  onToggleInterest: (topic: string) => void;
  stats: LiveStats;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
  onContinue: () => void;
}

export function GenderSelectView({
  lang,
  ageConfirmed,
  onAgeConfirmChange,
  region,
  onRegionChange,
  selectedInterests,
  onToggleInterest,
  stats,
  theme,
  onToggleTheme,
  onBack,
  onContinue,
}: GenderSelectViewProps) {
  const [showTopics, setShowTopics] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FC] text-[#171226] dark:bg-[#0E0A18] dark:text-[#F4F1FA]">
      <header className="flex h-16 items-center justify-between border-b border-[#171226]/10 bg-white/90 px-4 sm:px-6 dark:border-[#F4F1FA]/10 dark:bg-[#120D1F]/90">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-[#524B68] hover:bg-violet-50 hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:bg-[#1E1630] dark:hover:text-[#F4F1FA] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'bn' ? 'হোম' : 'Home'}</span>
        </button>

        <div className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <BrandMark className="h-6 w-6" />
          <span>
            AJaira <span className="text-violet-700 dark:text-fuchsia-400">ALAP</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            lang === 'bn'
              ? theme === 'dark'
                ? 'লাইট মোডে যান'
                : 'ডার্ক মোডে যান'
              : 'Toggle theme'
          }
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#171226]/10 text-[#524B68] hover:bg-violet-50 dark:border-[#F4F1FA]/12 dark:text-[#AEA5C6] dark:hover:bg-[#1E1630] cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[#171226]/10 bg-white p-6 shadow-sm sm:p-8 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 to-fuchsia-600 text-white shadow-xs">
              <Zap className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]">
              {lang === 'bn' ? 'দ্রুত র‍্যান্ডম চ্যাট শুরু করুন' : 'Start Fast Random Chat'}
            </h1>
            <p className="mt-2 text-sm text-[#524B68] dark:text-[#AEA5C6]">
              {lang === 'bn'
                ? 'কোনো Gender নির্বাচন ছাড়াই মুহূর্তেই অনলাইনে থাকা অচেনা মানুষের সঙ্গে যুক্ত হোন।'
                : 'Get paired immediately with anyone online — completely random, with zero gender selection.'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 divide-x divide-[#171226]/10 overflow-hidden rounded-xl border border-[#171226]/10 bg-[#F8F7FC] dark:divide-[#F4F1FA]/10 dark:border-[#F4F1FA]/10 dark:bg-[#1C162D]">
            <div className="px-4 py-3 text-center">
              <p className="font-mono text-xl font-semibold text-[#171226] tabular-nums dark:text-[#F4F1FA]">
                {stats.totalOnline}
              </p>
              <p className="text-[11px] text-[#655D7A] dark:text-[#9A90B3]">
                {lang === 'bn' ? 'মোট অনলাইন' : 'Online now'}
              </p>
            </div>
            <div className="px-4 py-3 text-center">
              <p className="font-mono text-xl font-semibold text-violet-700 tabular-nums dark:text-fuchsia-300">
                {stats.waitingCount}
              </p>
              <p className="text-[11px] text-[#655D7A] dark:text-[#9A90B3]">
                {lang === 'bn' ? 'ম্যাচের অপেক্ষায়' : 'Waiting now'}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#524B68] dark:text-[#AEA5C6]">
              <span>{lang === 'bn' ? 'ম্যাচিং অঞ্চল' : 'Region'}</span>
              <button
                type="button"
                onClick={() => setShowTopics((prev) => !prev)}
                className="inline-flex items-center gap-1 text-violet-700 hover:underline dark:text-fuchsia-300 cursor-pointer"
              >
                <span>
                  {selectedInterests.length > 0
                    ? `${lang === 'bn' ? 'আগ্রহ' : 'Topics'} (${selectedInterests.length})`
                    : lang === 'bn'
                      ? 'আগ্রহ যোগ করুন'
                      : 'Add topics'}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showTopics ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
            <div className="grid grid-cols-2 rounded-xl border border-[#171226]/10 bg-[#EFECF7] p-1 dark:border-[#F4F1FA]/10 dark:bg-[#1E1730]">
              <button
                type="button"
                onClick={() => onRegionChange('bangladesh')}
                className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                  region === 'bangladesh'
                    ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                    : 'text-[#524B68] dark:text-[#AEA5C6]'
                }`}
              >
                {lang === 'bn' ? 'শুধু বাংলাদেশ' : 'Only Bangladesh'}
              </button>
              <button
                type="button"
                onClick={() => onRegionChange('worldwide')}
                className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                  region === 'worldwide'
                    ? 'bg-white text-[#171226] shadow-xs dark:bg-[#2C2245] dark:text-white'
                    : 'text-[#524B68] dark:text-[#AEA5C6]'
                }`}
              >
                {lang === 'bn' ? 'সারাবিশ্ব' : 'Worldwide'}
              </button>
            </div>

            {showTopics && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {AVAILABLE_INTERESTS.map((topic) => {
                  const active = selectedInterests.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onToggleInterest(topic)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'border-violet-600 bg-violet-600/10 text-violet-800 dark:border-fuchsia-400 dark:bg-fuchsia-400/15 dark:text-fuchsia-200'
                          : 'border-[#171226]/12 text-[#524B68] hover:border-violet-400/50 dark:border-[#F4F1FA]/12 dark:text-[#AEA5C6]'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-3.5 dark:border-[#F4F1FA]/10 dark:bg-[#1C162D]">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => onAgeConfirmChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-violet-700 dark:accent-fuchsia-400"
            />
            <span className="text-xs leading-relaxed text-[#3E3752] dark:text-[#D1C9E5]">
              {lang === 'bn'
                ? 'আমি নিশ্চিত করছি যে আমার বয়স ১৮ বছর বা তার বেশি এবং আমি কমিউনিটি নির্দেশিকা মেনে চলব।'
                : 'I confirm that I am 18 years or older and agree to follow the community guidelines.'}
            </span>
          </label>

          <button
            type="button"
            disabled={!ageConfirmed}
            onClick={onContinue}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'ম্যাচিং শুরু করুন' : 'Start Fast Matching'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
