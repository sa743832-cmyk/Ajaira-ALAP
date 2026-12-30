import type { Language, PageView } from '../types/chat';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  lang: Language;
  onStartChat: () => void;
  onNavigatePage: (page: PageView) => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  lang,
  onStartChat,
  onNavigatePage,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#171226]/10 bg-[#F8F7FC]/90 backdrop-blur-md dark:border-[#F4F1FA]/10 dark:bg-[#0E0A18]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigatePage('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#171226] whitespace-nowrap shrink-0 dark:text-[#F4F1FA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span>
            AJaira <span className="text-violet-700 dark:text-fuchsia-400">ALAP</span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[#524B68] md:flex dark:text-[#AEA5C6]">
          <button
            type="button"
            onClick={onStartChat}
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-[#171226] hover:underline dark:hover:text-[#F4F1FA] cursor-pointer"
          >
            {lang === 'bn' ? 'চ্যাট' : 'Chat'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('how-it-works')}
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-[#171226] hover:underline dark:hover:text-[#F4F1FA] cursor-pointer"
          >
            {lang === 'bn' ? 'কীভাবে কাজ করে' : 'How it works'}
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('safety')}
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-[#171226] hover:underline dark:hover:text-[#F4F1FA] cursor-pointer"
          >
            {lang === 'bn' ? 'নিরাপত্তা' : 'Safety'}
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('about')}
            className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-[#171226] hover:underline dark:hover:text-[#F4F1FA] cursor-pointer"
          >
            {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About'}
          </button>
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onStartChat}
            className="rounded-lg bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-92 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 cursor-pointer"
          >
            {lang === 'bn' ? 'চ্যাট শুরু করুন' : 'Start Chat'}
          </button>
        </div>
      </div>
    </header>
  );
}
