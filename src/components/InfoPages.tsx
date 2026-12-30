import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { LEGAL_CONTENT } from '../data/prompts';
import type { Language, PageView } from '../types/chat';
import { BannerAd320x50 } from './BannerAd320x50';
import { BrandMark } from './BrandMark';

interface InfoPagesProps {
  page: 'privacy' | 'terms' | 'guidelines' | 'about';
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigatePage: (page: PageView) => void;
  onStartChat: () => void;
}

export function InfoPages({
  page,
  lang,
  onLangChange,
  theme,
  onToggleTheme,
  onNavigatePage,
  onStartChat,
}: InfoPagesProps) {
  const content = LEGAL_CONTENT[page];

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#171226] dark:bg-[#0E0A18] dark:text-[#F4F1FA]">
      <header className="sticky top-0 z-30 border-b border-[#171226]/10 bg-[#F8F7FC]/90 backdrop-blur-md dark:border-[#F4F1FA]/10 dark:bg-[#0E0A18]/90">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-6">
          <button
            type="button"
            onClick={() => onNavigatePage('landing')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#524B68] hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:text-[#F4F1FA] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{lang === 'bn' ? 'ফিরে যান' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigatePage('landing')}
            className="inline-flex items-center gap-2 font-display text-lg font-bold cursor-pointer"
          >
            <BrandMark className="h-6 w-6" />
            <span>
              AJaira <span className="text-violet-700 dark:text-fuchsia-400">ALAP</span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onLangChange(lang === 'bn' ? 'en' : 'bn')}
              className="rounded-lg border border-[#171226]/12 px-2.5 py-1.5 text-xs font-medium hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:hover:bg-[#1E1630] cursor-pointer"
            >
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#171226]/12 hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:hover:bg-[#1E1630] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14">
        <p className="text-xs font-medium text-violet-700 dark:text-fuchsia-300">
          {content.updated[lang]}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171226] sm:text-4xl dark:text-[#F4F1FA]">
          {content.title[lang]}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#524B68] dark:text-[#B5ACC9]">
          {content.intro[lang]}
        </p>

        <div className="mt-10 divide-y divide-[#171226]/10 border-t border-[#171226]/10 dark:divide-[#F4F1FA]/10 dark:border-[#F4F1FA]/10">
          {content.sections.map((sec) => (
            <section key={sec.heading.en} className="py-7">
              <h2 className="font-display text-xl font-semibold text-[#171226] dark:text-[#F4F1FA]">
                {sec.heading[lang]}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#524B68] dark:text-[#B5ACC9]">
                {sec.body[lang]}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#171226]/10 pt-8 dark:border-[#F4F1FA]/10">
          <div className="flex flex-wrap gap-4 text-xs text-[#655D7A] dark:text-[#9A90B3]">
            {(['privacy', 'terms', 'guidelines', 'about'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onNavigatePage(item)}
                className={`capitalize hover:text-violet-700 dark:hover:text-fuchsia-300 cursor-pointer ${
                  page === item ? 'font-semibold text-violet-700 dark:text-fuchsia-300' : ''
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onStartChat}
            className="rounded-lg bg-gradient-to-r from-violet-700 to-fuchsia-600 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            {lang === 'bn' ? 'চ্যাট শুরু করুন' : 'Start Chat'}
          </button>
        </div>

        <BannerAd320x50 lang={lang} className="mt-10" />
      </main>
    </div>
  );
}
