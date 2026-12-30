import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Link2,
  Moon,
  ShieldCheck,
  Smile,
  Sun,
  UserX,
  Zap,
} from 'lucide-react';
import type { Language, LiveStats, PageView } from '../types/chat';
import { BannerAd300x250 } from './BannerAd300x250';
import { Header } from './Header';
import { NativeAdSlot } from './NativeAdSlot';

interface LandingPageProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  stats: LiveStats;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onStartChat: () => void;
  onCreateInviteRoom: () => void;
  onNavigatePage: (page: PageView) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_late_night_desk_1798556179319.jpg';
const TEA_IMAGE = '/src/assets/images/editorial_tea_cups_1798556179022.jpg';
const GLASS_IMAGE = '/src/assets/images/editorial_fluted_glass_1798556177345.jpg';

function SafeEditorialImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-end bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-950 p-6 text-white ${className}`}
      >
        <p className="font-display text-lg font-semibold">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function LandingPage({
  lang,
  onLangChange,
  stats,
  theme,
  onToggleTheme,
  onStartChat,
  onCreateInviteRoom,
  onNavigatePage,
}: LandingPageProps) {
  const [inviteCopied, setInviteCopied] = useState(false);

  const navigateSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyInvite = () => {
    onCreateInviteRoom();
    setInviteCopied(true);
    window.setTimeout(() => setInviteCopied(false), 1800);
  };

  const counterItems = [
    {
      label: lang === 'bn' ? 'মোট অনলাইন' : 'Total Online',
      value: stats.totalOnline,
    },
    {
      label: lang === 'bn' ? 'ছেলে অনলাইন' : 'Male Online',
      value: stats.maleOnline,
    },
    {
      label: lang === 'bn' ? 'মেয়ে অনলাইন' : 'Female Online',
      value: stats.femaleOnline,
    },
    {
      label: lang === 'bn' ? 'অপেক্ষায় (ছেলে)' : 'Waiting Male',
      value: stats.waitingMale,
    },
    {
      label: lang === 'bn' ? 'অপেক্ষায় (মেয়ে)' : 'Waiting Female',
      value: stats.waitingFemale,
    },
    {
      label: lang === 'bn' ? 'চলমান চ্যাট' : 'Active Chats',
      value: stats.activeChats,
    },
  ];

  return (
    <div
      id="top"
      className="min-h-screen bg-[#F8F7FC] text-[#171226] transition-colors dark:bg-[#0E0A18] dark:text-[#F4F1FA]"
    >
      <Header
        lang={lang}
        onStartChat={onStartChat}
        onNavigatePage={onNavigatePage}
        onNavigateSection={navigateSection}
      />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left column */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-violet-700 dark:text-fuchsia-300">
                    {lang === 'bn'
                      ? 'আজাইরা আলাপ · বাংলাদেশ ফার্স্ট'
                      : 'Bangladesh first · Anonymous chat'}
                  </p>

                  <div className="flex items-center gap-2">
                    <div
                      role="group"
                      aria-label="Language switch"
                      className="inline-flex items-center rounded-lg border border-[#171226]/10 bg-white p-0.5 text-xs font-medium dark:border-[#F4F1FA]/12 dark:bg-[#181228]"
                    >
                      <button
                        type="button"
                        onClick={() => onLangChange('bn')}
                        className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                          lang === 'bn'
                            ? 'bg-violet-700 text-white dark:bg-violet-500'
                            : 'text-[#524B68] hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:text-[#F4F1FA]'
                        }`}
                      >
                        বাংলা
                      </button>
                      <button
                        type="button"
                        onClick={() => onLangChange('en')}
                        className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                          lang === 'en'
                            ? 'bg-violet-700 text-white dark:bg-violet-500'
                            : 'text-[#524B68] hover:text-[#171226] dark:text-[#AEA5C6] dark:hover:text-[#F4F1FA]'
                        }`}
                      >
                        English
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onToggleTheme}
                      aria-label={
                        lang === 'bn'
                          ? theme === 'dark'
                            ? 'লাইট মোডে যান'
                            : 'ডার্ক মোডে যান'
                          : `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`
                      }
                      title={
                        lang === 'bn'
                          ? theme === 'dark'
                            ? 'লাইট থিম'
                            : 'ডার্ক থিম'
                          : theme === 'dark'
                            ? 'Light theme'
                            : 'Dark theme'
                      }
                      className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-[#171226]/10 bg-white px-2.5 text-xs font-medium text-[#171226] transition-colors hover:bg-violet-50 dark:border-[#F4F1FA]/12 dark:bg-[#181228] dark:text-[#F4F1FA] dark:hover:bg-[#231B38] cursor-pointer whitespace-nowrap"
                    >
                      {theme === 'dark' ? (
                        <Sun className="h-3.5 w-3.5 text-amber-400" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-violet-700" />
                      )}
                      <span>
                        {lang === 'bn'
                          ? theme === 'dark'
                            ? 'লাইট'
                            : 'ডার্ক'
                          : theme === 'dark'
                            ? 'Light'
                            : 'Dark'}
                      </span>
                    </button>
                  </div>
                </div>

                <h1
                  className="mt-5 font-display font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]"
                  style={{
                    fontSize: 'clamp(2.35rem, 4.5vw, 3.8rem)',
                    lineHeight: 1.08,
                    textWrap: 'balance',
                  }}
                >
                  {lang === 'bn' ? (
                    <>
                      অচেনা মানুষ,
                      <br />
                      <span className="bg-gradient-to-r from-violet-700 to-fuchsia-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-pink-400">
                        আজাইরা গল্প!
                      </span>
                    </>
                  ) : (
                    <>
                      Meet strangers,
                      <br />
                      <span className="bg-gradient-to-r from-violet-700 to-fuchsia-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-pink-400">
                        share real stories.
                      </span>
                    </>
                  )}
                </h1>

                <p className="mt-5 max-w-lg text-base leading-relaxed text-[#524B68] dark:text-[#B5ACC9]">
                  {lang === 'bn'
                    ? 'কোনো সাইন-আপ, নাম, ফোন নম্বর বা ইমেইল ছাড়াই সম্পূর্ণ পরিচয় গোপন রেখে লাইভ টেক্সট চ্যাট করুন। নিজের Gender বেছে নিন এবং ১২ সেকেন্ডের স্মার্ট ম্যাচিংয়ে নতুন কারও সঙ্গে গল্প করুন।'
                    : 'Start anonymous one-on-one text chats with zero sign-up, phone numbers, or profiles. Select your gender, confirm 18+, and get paired with our 12-second smart matching engine.'}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onStartChat}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-8 py-3 text-sm font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-92 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 cursor-pointer"
                  >
                    <span>{lang === 'bn' ? 'চ্যাট শুরু করুন' : 'Start Chat Now'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="inline-flex min-h-[50px] items-center gap-2 rounded-xl border border-[#171226]/12 bg-white px-5 py-3 text-sm font-medium text-[#171226] whitespace-nowrap transition-colors hover:border-violet-600/40 hover:bg-violet-50/60 dark:border-[#F4F1FA]/14 dark:bg-[#171226] dark:text-[#F4F1FA] dark:hover:border-violet-400/40 dark:hover:bg-[#201835] cursor-pointer"
                  >
                    {inviteCopied ? (
                      <>
                        <Check className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
                        <span>{lang === 'bn' ? 'রুম খুলছে…' : 'Opening room…'}</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-4 w-4 text-violet-700 dark:text-violet-300" />
                        <span>{lang === 'bn' ? 'ইনভাইট লিংক' : 'Create invite link'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#171226]/10 pt-5 text-xs text-[#655D7A] dark:border-[#F4F1FA]/10 dark:text-[#9A90B3]">
                <span>{lang === 'bn' ? 'শুধু ১৮+' : '18+ only'}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'bn' ? 'কিউরেটেড গ্যালারি' : 'Curated gallery'}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'bn' ? 'কোনো হিস্ট্রি থাকে না' : 'No saved history'}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'bn' ? 'বাংলা ও English' : 'বাংলা + English'}</span>
              </div>
            </div>

            {/* Right column: Atmospheric twilight hero photograph */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#171226]/10 bg-[#150E26] dark:border-[#F4F1FA]/12 lg:min-h-[420px]">
                <SafeEditorialImage
                  src={HERO_IMAGE}
                  alt="Late night desk with warm tea overlooking Dhaka city lights through a rainy window"
                  className="h-full w-full object-cover"
                  fallbackTitle="অচেনা মানুষ, আজাইরা গল্প!"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#1B0C36]/85 via-[#4C1D95]/30 to-[#BE185D]/35" />
                <div className="absolute right-0 bottom-0 left-0 p-6 sm:p-8">
                  <p className="font-display text-xl font-semibold text-white">
                    {lang === 'bn'
                      ? 'প্রোফাইল ছাড়াই প্রাণখুলে আড্ডা'
                      : 'Open conversation, zero pressure'}
                  </p>
                  <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-white/85">
                    {lang === 'bn'
                      ? 'চ্যাট শেষ হলেই সব বার্তা সার্ভার মেমোরি থেকে মুছে যায়।'
                      : 'The moment either person leaves, every message is cleared from memory.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width Live Counter Strip (100% real server counts) */}
          <div
            aria-label="Live online statistics"
            className="mt-10 grid grid-cols-2 divide-x divide-y divide-[#171226]/8 overflow-hidden rounded-2xl border border-[#171226]/10 bg-white sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0 dark:divide-[#F4F1FA]/8 dark:border-[#F4F1FA]/10 dark:bg-[#151022]"
          >
            {counterItems.map((item) => (
              <div key={item.label} className="px-4 py-4 text-center sm:px-5">
                <p className="font-mono text-2xl font-semibold text-[#171226] tabular-nums dark:text-[#F4F1FA]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#655D7A] dark:text-[#9A90B3]">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-center text-[11px] text-[#6F6785] dark:text-[#8E84A6]">
            {lang === 'bn'
              ? 'সব সংখ্যা সরাসরি সার্ভার থেকে আপডেট হয়। Gender ব্যবহারকারীর নিজের দেওয়া তথ্য—যাচাইকৃত পরিচয় নয়।'
              : 'All counters update live from active server sessions. Gender is self-reported and unverified.'}
          </p>
        </section>

        {/* Why Choose AJaira ALAP */}
        <section className="border-t border-[#171226]/10 bg-white/75 py-16 lg:py-20 dark:border-[#F4F1FA]/10 dark:bg-[#120D1F]">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-center font-display text-3xl font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]">
              {lang === 'bn' ? (
                <>
                  কেন <span className="text-violet-700 dark:text-fuchsia-400">AJaira ALAP</span>?
                </>
              ) : (
                <>
                  Why choose{' '}
                  <span className="text-violet-700 dark:text-fuchsia-400">AJaira ALAP</span>?
                </>
              )}
            </h2>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-5 dark:border-[#F4F1FA]/10 dark:bg-[#181228]">
                <Zap className="h-5 w-5 text-amber-500" />
                <h3 className="mt-3 font-display text-base font-semibold text-[#171226] dark:text-[#F4F1FA]">
                  {lang === 'bn' ? 'তাৎক্ষণিক সংযোগ' : 'Instant Connection'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                  {lang === 'bn'
                    ? '১২ সেকেন্ডের বিপরীত Gender অগ্রাধিকারসহ রিয়েল-টাইম ম্যাচিং।'
                    : 'Fast real-time pairing with a 12-second cross-gender priority window.'}
                </p>
              </div>

              <div className="rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-5 dark:border-[#F4F1FA]/10 dark:bg-[#181228]">
                <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="mt-3 font-display text-base font-semibold text-[#171226] dark:text-[#F4F1FA]">
                  {lang === 'bn' ? 'নিরাপদ ও গোপনীয়' : 'Safe & Private'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                  {lang === 'bn'
                    ? 'ব্যক্তিগত গ্যালারি আপলোড ছাড়া নিরাপদ চ্যাট, রিপোর্ট, ব্লক ও অ্যাডমিন মডারেশন।'
                    : 'Safe chats with no personal uploads, one-tap report and block, and moderation.'}
                </p>
              </div>

              <div className="rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-5 dark:border-[#F4F1FA]/10 dark:bg-[#181228]">
                <UserX className="h-5 w-5 text-violet-700 dark:text-violet-400" />
                <h3 className="mt-3 font-display text-base font-semibold text-[#171226] dark:text-[#F4F1FA]">
                  {lang === 'bn' ? 'অ্যাকাউন্ট লাগে না' : 'No Account Needed'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                  {lang === 'bn'
                    ? 'কোনো সাইন-আপ, ফোন নম্বর, পাসওয়ার্ড বা প্রোফাইল ছাড়াই শুরু করুন।'
                    : 'No sign-up, phone number, password, or public profile required.'}
                </p>
              </div>

              <div className="rounded-xl border border-[#171226]/10 bg-[#F8F7FC] p-5 dark:border-[#F4F1FA]/10 dark:bg-[#181228]">
                <Smile className="h-5 w-5 text-fuchsia-600 dark:text-pink-400" />
                <h3 className="mt-3 font-display text-base font-semibold text-[#171226] dark:text-[#F4F1FA]">
                  {lang === 'bn' ? 'গ্যালারি ও মিনি-গেম' : 'Gallery & Mini-Games'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                  {lang === 'bn'
                    ? 'চ্যাটের মাঝেই কিউরেটেড ছবি, ইমোজি, লাইভ Tic-Tac-Toe এবং আইসব্রেকার।'
                    : 'Share curated gallery images, emojis, live Tic-Tac-Toe, and prompts.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Native Sponsored Slot */}
        <NativeAdSlot lang={lang} />

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#171226]/10 dark:border-[#F4F1FA]/10">
                <SafeEditorialImage
                  src={TEA_IMAGE}
                  alt="Two ceramic tea cups placed side by side near window light"
                  className="h-full w-full object-cover"
                  fallbackTitle="কীভাবে কাজ করে"
                />
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-4">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]">
                {lang === 'bn' ? 'কীভাবে কাজ করে' : 'How it works'}
              </h2>
              <ol className="mt-8 space-y-6 border-t border-[#171226]/10 pt-6 dark:border-[#F4F1FA]/10">
                <li>
                  <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums dark:text-fuchsia-400">
                    01
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#171226] dark:text-[#F4F1FA]">
                    {lang === 'bn'
                      ? 'Gender নির্বাচন ও ১৮+ নিশ্চিতকরণ'
                      : 'Select gender & confirm 18+'}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                    {lang === 'bn'
                      ? 'ছেলে বা মেয়ে বেছে নিয়ে ১৮+ নিশ্চিত করুন। চাইলে Only Bangladesh অথবা Worldwide নির্বাচন করতে পারবেন।'
                      : 'Choose Male or Female and confirm you are 18 or older. Filter between Only Bangladesh and Worldwide anytime.'}
                  </p>
                </li>
                <li>
                  <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums dark:text-fuchsia-400">
                    02
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#171226] dark:text-[#F4F1FA]">
                    {lang === 'bn'
                      ? '১২ সেকেন্ডের স্মার্ট ম্যাচিং'
                      : '12-second priority matching'}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                    {lang === 'bn'
                      ? 'প্রথম ১২ সেকেন্ড বিপরীত Gender-কে অগ্রাধিকার দেওয়া হয়। এর মধ্যে ম্যাচ না হলে যেকোনো অপেক্ষমাণ ব্যবহারকারীর সঙ্গে যুক্ত হবেন।'
                      : 'For the first 12 seconds, the matcher prioritizes opposite-gender pairing, then expands to anyone waiting so you never get stuck.'}
                  </p>
                </li>
                <li>
                  <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums dark:text-fuchsia-400">
                    03
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#171226] dark:text-[#F4F1FA]">
                    {lang === 'bn'
                      ? 'লাইভ চ্যাট, পরবর্তী বন্ধু বা সমাপ্তি'
                      : 'Chat live, skip, or end anytime'}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                    {lang === 'bn'
                      ? 'আলাপ শেষ করতে End Chat চাপুন অথবা নতুন কারও জন্য Next ব্যবহার করুন। ব্লক করা ব্যবহারকারীর সঙ্গে পুনরায় ম্যাচ করা হয় না।'
                      : 'Use Next Stranger for a fresh room or End Chat to stop. Blocked sessions are never paired with you again.'}
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Safety Section */}
        <section
          id="safety"
          className="border-t border-[#171226]/10 bg-white/75 py-20 dark:border-[#F4F1FA]/10 dark:bg-[#120D1F]"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="order-2 lg:order-1 lg:col-span-6 lg:pr-4">
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#171226] dark:text-[#F4F1FA]">
                  {lang === 'bn'
                    ? 'নিরাপত্তা ও গোপনীয়তার নিশ্চয়তা'
                    : 'Safety built into every room'}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#524B68] dark:text-[#AEA5C6]">
                  {lang === 'bn'
                    ? 'অপরিচিত মানুষের সঙ্গে কথা বলার সময় নিরাপত্তাই সবচেয়ে জরুরি। তাই ব্যক্তিগত গ্যালারি থেকে ছবি, ভিডিও বা ফাইল আপলোড বন্ধ রেখে শুধু পূর্বনির্ধারিত ছবি ও টেক্সট চ্যাট চালু রাখা হয়েছে।'
                    : 'Anonymous chat works best when rooms stay simple and safe. Personal gallery uploads, video, audio, and file sharing are disabled—only text and curated stickers are allowed.'}
                </p>

                <ul className="mt-6 space-y-3 border-t border-[#171226]/10 pt-6 text-sm text-[#3E3752] dark:border-[#F4F1FA]/10 dark:text-[#D1C9E5]">
                  <li>
                    {lang === 'bn'
                      ? '• ১৮ বছরের নিচে ব্যবহার সম্পূর্ণ নিষিদ্ধ।'
                      : '• Strictly 18+ with mandatory confirmation before matching.'}
                  </li>
                  <li>
                    {lang === 'bn'
                      ? '• স্প্যাম প্রতিরোধে সার্ভার-সাইড রেট লিমিটিং চালু আছে।'
                      : '• Server-side message and queue rate limiting stops spam.'}
                  </li>
                  <li>
                    {lang === 'bn'
                      ? '• Report & Block করলে সেশনটি সঙ্গে সঙ্গে বিচ্ছিন্ন হয়।'
                      : '• One-tap Report & Block disconnects and prevents re-matching.'}
                  </li>
                  <li>
                    {lang === 'bn'
                      ? '• ফোন নম্বর, ঠিকানা বা পাসওয়ার্ড কখনো শেয়ার করবেন না।'
                      : '• Never share phone numbers, addresses, or passwords.'}
                  </li>
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onStartChat}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92 cursor-pointer"
                  >
                    <span>{lang === 'bn' ? 'এখনই চ্যাট করুন' : 'Start chatting'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('guidelines')}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#171226]/14 px-5 py-2.5 text-sm font-medium text-[#171226] hover:bg-violet-50/70 dark:border-[#F4F1FA]/14 dark:text-[#F4F1FA] dark:hover:bg-[#1E1630] cursor-pointer"
                  >
                    {lang === 'bn' ? 'নির্দেশিকা পড়ুন' : 'Read guidelines'}
                  </button>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#171226]/10 bg-[#150E26] dark:border-[#F4F1FA]/10">
                  <SafeEditorialImage
                    src={GLASS_IMAGE}
                    alt="Frosted fluted glass panels diffusing soft twilight light"
                    className="h-full w-full object-cover"
                    fallbackTitle="নিরাপদ ও গোপনীয়"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Isolated 300x250 Sponsored Banner */}
        <BannerAd300x250 lang={lang} />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#171226]/10 py-10 dark:border-[#F4F1FA]/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#655D7A] dark:text-[#9A90B3]">
            <span className="font-display text-sm font-bold text-[#171226] dark:text-[#F4F1FA]">
              AJaira ALAP
            </span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'bn' ? 'অচেনা মানুষ, আজাইরা গল্প!' : 'Anonymous 1-on-1 Chat'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#524B68] dark:text-[#AEA5C6]">
            <button
              type="button"
              onClick={() => onNavigatePage('privacy')}
              className="hover:text-violet-700 dark:hover:text-fuchsia-300 cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('terms')}
              className="hover:text-violet-700 dark:hover:text-fuchsia-300 cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'শর্তাবলী' : 'Terms'}
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('guidelines')}
              className="hover:text-violet-700 dark:hover:text-fuchsia-300 cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'নির্দেশিকা' : 'Guidelines'}
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('about')}
              className="hover:text-violet-700 dark:hover:text-fuchsia-300 cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us'}
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('admin')}
              className="hover:text-violet-700 dark:hover:text-fuchsia-300 cursor-pointer whitespace-nowrap"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#171226]/12 px-2.5 py-1.5 text-xs font-medium text-[#171226] transition-colors hover:bg-violet-50 dark:border-[#F4F1FA]/14 dark:text-[#F4F1FA] dark:hover:bg-[#1E1630] cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>
                {lang === 'bn'
                  ? theme === 'dark'
                    ? 'লাইট'
                    : 'ডার্ক'
                  : theme === 'dark'
                    ? 'Light'
                    : 'Dark'}
              </span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
