import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Moon, Sun } from 'lucide-react';
import { AVAILABLE_INTERESTS } from '../data/prompts';
import type { Gender, Language, LiveStats, Region } from '../types/chat';
import { BannerAd320x50 } from './BannerAd320x50';
import { BrandMark } from './BrandMark';

interface GenderSelectViewProps {
  lang: Language;
  gender: Gender | null;
  onGenderChange: (gender: Gender) => void;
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
  gender,
  onGenderChange,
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
  const canProceed = gender !== null && ageConfirmed;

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
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]">
              {lang === 'bn' ? 'আপনার Gender নির্বাচন করুন' : 'Choose your gender'}
            </h1>
            <p className="mt-2 text-sm text-[#524B68] dark:text-[#AEA5C6]">
              {lang === 'bn'
                ? 'ম্যাচিংয়ে প্রথম ১২ সেকেন্ড বিপরীত Gender-কে অগ্রাধিকার দেওয়া হবে।'
                : 'Our engine prioritizes opposite-gender matching for up to 12 seconds.'}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Select gender"
            className="mt-6 grid grid-cols-2 gap-3"
          >
            <button
              type="button"
              role="radio"
              aria-checked={gender === 'male'}
              onClick={() => onGenderChange('male')}
              className={`relative flex flex-col items-center rounded-xl border px-4 py-5 text-center transition-all cursor-pointer ${
                gender === 'male'
                  ? 'border-violet-600 bg-violet-50 text-violet-950 dark:border-violet-400 dark:bg-violet-500/15 dark:text-white'
                  : 'border-[#171226]/12 bg-[#F8F7FC] text-[#3E3752] hover:border-violet-400/60 dark:border-[#F4F1FA]/12 dark:bg-[#1C162D] dark:text-[#CFC6E5]'
              }`}
            >
              {gender === 'male' && (
                <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-violet-700 text-white dark:bg-violet-400 dark:text-[#0E0A18]">
                  <Check className="h-3 w-3" />
                </span>
              )}
              <span className="font-display text-lg font-bold">
                {lang === 'bn' ? 'ছেলে (Male)' : 'Male'}
              </span>
              <span className="mt-1 font-mono text-xs text-[#655D7A] tabular-nums dark:text-[#9A90B3]">
                {stats.maleOnline} {lang === 'bn' ? 'অনলাইন' : 'online'}
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={gender === 'female'}
              onClick={() => onGenderChange('female')}
              className={`relative flex flex-col items-center rounded-xl border px-4 py-5 text-center transition-all cursor-pointer ${
                gender === 'female'
                  ? 'border-fuchsia-600 bg-fuchsia-50 text-fuchsia-950 dark:border-fuchsia-400 dark:bg-fuchsia-500/15 dark:text-white'
                  : 'border-[#171226]/12 bg-[#F8F7FC] text-[#3E3752] hover:border-fuchsia-400/60 dark:border-[#F4F1FA]/12 dark:bg-[#1C162D] dark:text-[#CFC6E5]'
              }`}
            >
              {gender === 'female' && (
                <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-fuchsia-600 text-white dark:bg-fuchsia-400 dark:text-[#0E0A18]">
                  <Check className="h-3 w-3" />
                </span>
              )}
              <span className="font-display text-lg font-bold">
                {lang === 'bn' ? 'মেয়ে (Female)' : 'Female'}
              </span>
              <span className="mt-1 font-mono text-xs text-[#655D7A] tabular-nums dark:text-[#9A90B3]">
                {stats.femaleOnline} {lang === 'bn' ? 'অনলাইন' : 'online'}
              </span>
            </button>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#655D7A] dark:text-[#9A90B3]">
            {lang === 'bn'
              ? 'দ্রষ্টব্য: Gender নির্বাচন ব্যবহারকারীর নিজের দেওয়া তথ্য—এটি যাচাইকৃত পরিচয় নয় এবং ১০০% বিপরীত-Gender ম্যাচ নিশ্চিত করে না।'
              : 'Note: Gender is self-reported and unverified. The matcher cannot guarantee 100% opposite-gender pairings.'}
          </p>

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
            disabled={!canProceed}
            onClick={onContinue}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'চালিয়ে যান' : 'Continue'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>

      <footer className="pb-6 pt-2">
        <BannerAd320x50 lang={lang} />
      </footer>
    </div>
  );
}
