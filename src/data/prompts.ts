import type { Language, ReactionEmoji, ReportReason } from '../types/chat';

export const AVAILABLE_INTERESTS = [
  'Music',
  'Cricket',
  'Late Night',
  'Movies',
  'Coding',
  'Travel',
  'Study',
  'Tea & Cha',
  'Books',
  'Gaming',
] as const;

export const REACTION_EMOJIS: ReactionEmoji[] = ['👍', '😂', '❤️', '😮', '🙏'];

export const QUICK_EMOJIS = [
  '😄', '😂', '🥲', '😅', '😊', '😎', '🤔', '😮',
  '❤️', '🔥', '👍', '🙏', '👋', '☕', '🌧️', '🌙',
  '🎧', '🏏', '📚', '✨', '💯', '🤷', '👀', '🎉',
];

export interface CuratedGalleryItem {
  id: string;
  src: string;
  labelBn: string;
  labelEn: string;
  alt: string;
}

export const CURATED_GALLERY: CuratedGalleryItem[] = [
  {
    id: 'hello_wave',
    src: '/src/assets/images/gallery_hello_wave_1798560555804.jpg',
    labelBn: 'হ্যালো!',
    labelEn: 'Hello!',
    alt: 'Friendly waving hand illustration',
  },
  {
    id: 'cha_cup',
    src: '/src/assets/images/gallery_cha_cup_1798560555484.jpg',
    labelBn: 'চা খাবেন?',
    labelEn: 'Want tea?',
    alt: 'Steaming cup of milk tea illustration',
  },
  {
    id: 'two_cups',
    src: '/src/assets/images/gallery_two_cups_1798560556618.jpg',
    labelBn: 'আড্ডা হোক',
    labelEn: 'Cheers!',
    alt: 'Two ceramic coffee cups clinking together',
  },
  {
    id: 'rainy_night',
    src: '/src/assets/images/gallery_rainy_night_1798560554603.jpg',
    labelBn: 'বৃষ্টির রাত',
    labelEn: 'Rainy night',
    alt: 'Rain-streaked window overlooking glowing night city lights',
  },
  {
    id: 'music_moon',
    src: '/src/assets/images/gallery_music_moon_1798560556160.jpg',
    labelBn: 'রাতের গান',
    labelEn: 'Late-night music',
    alt: 'Lavender headphones beside a crescent moon and stars',
  },
  {
    id: 'cricket_vibe',
    src: '/src/assets/images/gallery_cricket_vibe_1798560555602.jpg',
    labelBn: 'ক্রিকেট আড্ডা',
    labelEn: 'Cricket vibe',
    alt: 'Wooden cricket bats and red leather ball illustration',
  },
];

export const CURATED_GALLERY_MAP = new Map<string, CuratedGalleryItem>(
  CURATED_GALLERY.map((item) => [item.id, item]),
);

export const REPORT_REASONS: ReportReason[] = [
  {
    id: 'harassment',
    label: 'Harassment or hate',
    labelBn: 'হয়রানি বা গালিগালাজ',
    description: 'Threats, slurs, bullying, or targeted abuse.',
    descriptionBn: 'হুমকি, কটূক্তি বা অপমানজনক আচরণ।',
  },
  {
    id: 'inappropriate',
    label: 'Inappropriate content',
    labelBn: 'অশালীন বা অনুপযুক্ত বার্তা',
    description: 'Explicit, sexually suggestive, or disturbing messages.',
    descriptionBn: 'অশালীন, কুরুচিপূর্ণ বা অস্বস্তিকর বার্তা।',
  },
  {
    id: 'spam',
    label: 'Spam or promotion',
    labelBn: 'স্প্যাম বা প্রচারণা',
    description: 'Unsolicited links, ads, phone numbers, or bots.',
    descriptionBn: 'অযাচিত লিংক, বিজ্ঞাপন, ফোন নম্বর বা বট।',
  },
  {
    id: 'scam',
    label: 'Scam or impersonation',
    labelBn: 'প্রতারণা বা ছদ্মবেশ',
    description: 'Attempts to trick, phish, or collect personal info.',
    descriptionBn: 'ব্যক্তিগত তথ্য নেওয়ার চেষ্টা বা প্রতারণা।',
  },
  {
    id: 'other',
    label: 'Something else',
    labelBn: 'অন্য কোনো কারণ',
    description: 'Other behavior that made you uncomfortable.',
    descriptionBn: 'অন্য কোনো আচরণ, যা আপনাকে অস্বস্তিতে ফেলেছে।',
  },
];

export interface IcebreakerPrompt {
  id: string;
  lang: 'en' | 'bn';
  category: 'Would You Rather' | 'Fun' | 'Deep' | 'Local Life';
  categoryBn: string;
  text: string;
}

export const ICEBREAKERS: IcebreakerPrompt[] = [
  {
    id: 'bn-1',
    lang: 'bn',
    category: 'Local Life',
    categoryBn: 'দেশি আড্ডা',
    text: 'বৃষ্টির বিকেলে টংয়ের চা বেশি ভালো লাগে, নাকি ছাদে বসে আড্ডা?',
  },
  {
    id: 'bn-2',
    lang: 'bn',
    category: 'Deep',
    categoryBn: 'মনের কথা',
    text: 'কোন গানটা শুনলে হঠাৎ কোনো পুরোনো স্মৃতি মনে পড়ে যায়?',
  },
  {
    id: 'bn-3',
    lang: 'bn',
    category: 'Would You Rather',
    categoryBn: 'কোনটা বেছে নেবে?',
    text: 'পাহাড়ে ঘুরতে যাওয়া বেশি পছন্দ, নাকি সমুদ্রের পাড়ে?',
  },
  {
    id: 'bn-4',
    lang: 'bn',
    category: 'Fun',
    categoryBn: 'মজার প্রশ্ন',
    text: 'এমন একটা মজার বা অদ্ভুত অভ্যাস বলো, যেটা শুধু তোমারই আছে!',
  },
  {
    id: 'bn-5',
    lang: 'bn',
    category: 'Local Life',
    categoryBn: 'দেশি আড্ডা',
    text: 'রাত দুইটায় হঠাৎ খিদে লাগলে কী খেতে ইচ্ছে করে?',
  },
  {
    id: 'bn-6',
    lang: 'bn',
    category: 'Deep',
    categoryBn: 'মনের কথা',
    text: 'আজকের দিনটা কেমন গেল? এক লাইনে বলো তো।',
  },
  {
    id: 'en-1',
    lang: 'en',
    category: 'Local Life',
    categoryBn: 'দেশি আড্ডা',
    text: 'Tong er cha on a rainy evening, or cold coffee at a rooftop cafe?',
  },
  {
    id: 'en-2',
    lang: 'en',
    category: 'Would You Rather',
    categoryBn: 'কোনটা বেছে নেবে?',
    text: 'Would you rather give up music for a year or never watch another movie?',
  },
  {
    id: 'en-3',
    lang: 'en',
    category: 'Deep',
    categoryBn: 'মনের কথা',
    text: 'What is one small memory from this year you hope you never forget?',
  },
  {
    id: 'en-4',
    lang: 'en',
    category: 'Fun',
    categoryBn: 'মজার প্রশ্ন',
    text: 'Two truths and a lie about yourself — go!',
  },
  {
    id: 'en-5',
    lang: 'en',
    category: 'Local Life',
    categoryBn: 'দেশি আড্ডা',
    text: 'If you could escape Dhaka traffic for one weekend right now, where are you going?',
  },
  {
    id: 'en-6',
    lang: 'en',
    category: 'Would You Rather',
    categoryBn: 'কোনটা বেছে নেবে?',
    text: 'Know every language on earth, or be able to play every instrument?',
  },
];

export interface LegalPageContent {
  title: Record<Language, string>;
  updated: Record<Language, string>;
  intro: Record<Language, string>;
  sections: Array<{
    heading: Record<Language, string>;
    body: Record<Language, string>;
  }>;
}

export const LEGAL_CONTENT: Record<'privacy' | 'terms' | 'guidelines' | 'about', LegalPageContent> = {
  privacy: {
    title: { bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' },
    updated: { bn: 'সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬', en: 'Last updated: December 2026' },
    intro: {
      bn: 'AJaira ALAP ব্যবহারের জন্য কোনো নাম, ফোন নম্বর, ইমেইল বা অ্যাকাউন্ট প্রয়োজন হয় না। আপনার পরিচয় ও কথোপকথনের গোপনীয়তা রক্ষাই আমাদের প্রথম অগ্রাধিকার।',
      en: 'AJaira ALAP does not require your name, phone number, email, or an account. Protecting your anonymity and keeping chats ephemeral is our highest priority.',
    },
    sections: [
      {
        heading: { bn: '১. আমরা যা সংরক্ষণ করি না', en: '1. What we do not store' },
        body: {
          bn: 'আপনার চ্যাট বার্তা স্থায়ীভাবে কোনো ডেটাবেসে সংরক্ষণ করা হয় না। উভয় ব্যবহারকারী চ্যাট শেষ করলে বা পরবর্তী অপরিচিত মানুষের কাছে গেলে সার্ভার মেমোরি থেকে কথোপকথন তাৎক্ষণিকভাবে মুছে ফেলা হয়।',
          en: 'Chat messages are not permanently stored in a database. As soon as either participant ends the chat or skips to a new stranger, room state is cleared from server memory immediately.',
        },
      },
      {
        heading: { bn: '২. অস্থায়ী সেশন তথ্য', en: '2. Ephemeral session data' },
        body: {
          bn: 'ম্যাচিং এবং লাইভ কাউন্টার দেখানোর জন্য শুধু নির্বাচিত Gender, অঞ্চল এবং আগ্রহ অস্থায়ী সেশনে রাখা হয়। স্প্যাম ও ব্যান ব্যবস্থাপনার জন্য IP অ্যাড্রেস কখনো সরাসরি রাখা হয় না—এর বদলে রানটাইম সল্টেড হ্যাশ ব্যবহার করা হয়।',
          en: 'Only your selected gender, region, and optional interests live in your active session for matching and live statistics. Raw IP addresses are never stored; spam and ban checks use a salted runtime hash.',
        },
      },
      {
        heading: { bn: '৩. ব্রাউজার পছন্দসমূহ', en: '3. Local browser preferences' },
        body: {
          bn: 'শুধু থিম (লাইট বা ডার্ক), ভাষা (বাংলা বা English) এবং সাউন্ড টগল আপনার ব্রাউজারে সেভ থাকে। কোনো চ্যাট বার্তা ব্রাউজার স্টোরেজে রাখা হয় না।',
          en: 'Only your theme (light/dark), language preference, and sound cue toggle are saved in your browser. Chat messages are never saved to localStorage.',
        },
      },
    ],
  },
  terms: {
    title: { bn: 'শর্তাবলী', en: 'Terms & Conditions' },
    updated: { bn: 'সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬', en: 'Last updated: December 2026' },
    intro: {
      bn: 'AJaira ALAP ব্যবহার করে আপনি নিচের শর্তগুলো মেনে নিচ্ছেন। নিরাপদ ও সুস্থ পরিবেশ বজায় রাখতে এই শর্তগুলো সবার জন্য প্রযোজ্য।',
      en: 'By using AJaira ALAP, you agree to these terms designed to keep the platform safe, lawful, and respectful for everyone.',
    },
    sections: [
      {
        heading: { bn: '১. ন্যূনতম বয়স (১৮+)', en: '1. Minimum age (18+)' },
        body: {
          bn: 'এই প্ল্যাটফর্মটি শুধু ১৮ বছর বা তার বেশি বয়সী ব্যবহারকারীদের জন্য। চ্যাট শুরু করার আগে বয়স নিশ্চিত করা বাধ্যতামূলক।',
          en: 'This platform is strictly for adults aged 18 and older. Confirming your age before entering the matching queue is mandatory.',
        },
      },
      {
        heading: { bn: '২. Gender ও ম্যাচিং সংক্রান্ত তথ্য', en: '2. Self-reported gender & matching' },
        body: {
          bn: 'Gender নির্বাচন ব্যবহারকারীর নিজের দেওয়া তথ্য—এটি যাচাইকৃত পরিচয় নয়। সিস্টেম প্রথম ১২ সেকেন্ড বিপরীত Gender-কে অগ্রাধিকার দেয়, তবে ১০০% বিপরীত-Gender ম্যাচ কখনোই নিশ্চিত করে না।',
          en: 'Gender selection is self-reported and unverified. Our engine prioritizes cross-gender pairing for up to 12 seconds before opening to any waiting user, and cannot guarantee 100% opposite-gender matches.',
        },
      },
      {
        heading: { bn: '৩. নিষিদ্ধ কার্যক্রম', en: '3. Prohibited conduct' },
        body: {
          bn: 'হুমকি, হয়রানি, স্প্যাম, প্রতারণা, ব্যক্তিগত তথ্য ফাঁস করা কিংবা বেআইনি বিষয়বস্তু শেয়ার করা সম্পূর্ণ নিষিদ্ধ। নীতিমালা ভাঙলে আপনার সেশন তাৎক্ষণিকভাবে ব্যান করা হতে পারে।',
          en: 'Harassment, threats, spam, scams, doxxing, or illegal content are strictly prohibited. Violating these rules may result in an immediate session ban.',
        },
      },
    ],
  },
  guidelines: {
    title: { bn: 'কমিউনিটি নির্দেশিকা', en: 'Community Guidelines' },
    updated: { bn: 'নিরাপদ আড্ডার সহজ নিয়ম', en: 'Simple rules for respectful chats' },
    intro: {
      bn: 'অচেনা মানুষের সঙ্গে গল্প তখনই আনন্দদায়ক হয়, যখন দুজনেই পরস্পরের প্রতি সম্মান দেখান।',
      en: 'Conversations with strangers are only enjoyable when both people feel safe and respected.',
    },
    sections: [
      {
        heading: { bn: '১. সম্মানের সঙ্গে কথা বলুন', en: '1. Be respectful' },
        body: {
          bn: 'কথোপকথনের শুরুতে ভদ্র ও স্বাভাবিক আচরণ করুন। কারও সঙ্গে গল্প না জমলে তর্ক না করে সহজভাবে পরবর্তী অপরিচিত মানুষের কাছে চলে যান।',
          en: 'Treat every stranger like a real person. If a chat does not click, politely skip with Next instead of arguing.',
        },
      },
      {
        heading: { bn: '২. ব্যক্তিগত তথ্য শেয়ার করবেন না', en: '2. Protect your personal info' },
        body: {
          bn: 'নিজের ফোন নম্বর, ঠিকানা, পাসওয়ার্ড, ব্যাংক বা মোবাইল ব্যাংকিং তথ্য কিংবা ব্যক্তিগত সোশ্যাল মিডিয়া আইডি অপরিচিত কারও সঙ্গে শেয়ার করবেন না।',
          en: 'Never share your phone number, home address, passwords, financial details, or personal social media handles with strangers.',
        },
      },
      {
        heading: { bn: '৩. পূর্বনির্ধারিত গ্যালারি ও টেক্সট নিরাপত্তা', en: '3. Curated gallery & text-only safety' },
        body: {
          bn: 'অযাচিত ছবি বা ক্ষতিকর ফাইল ঠেকাতে ডিভাইসের ব্যক্তিগত গ্যালারি থেকে আপলোড বন্ধ রাখা হয়েছে। শুধু অ্যাপের পূর্বনির্ধারিত ছবি ও ইমোজি পাঠানো যায়। কোনো অস্বস্তিকর আচরণ দেখলে সাথে সাথে রিপোর্ট করুন।',
          en: 'Personal gallery uploads are disabled to prevent unwanted media. You can safely share curated stickers and emojis from the built-in gallery. Report immediately if someone makes you uncomfortable.',
        },
      },
    ],
  },
  about: {
    title: { bn: 'AJaira ALAP সম্পর্কে', en: 'About AJaira ALAP' },
    updated: { bn: 'বাংলাদেশ ফার্স্ট · বাংলা ও English', en: 'Bangladesh First · বাংলা + English' },
    intro: {
      bn: 'AJaira ALAP হলো বাংলাদেশের মানুষের জন্য তৈরি একটি দ্রুত, পরিচ্ছন্ন ও গোপনীয় বেনামি টেক্সট চ্যাট প্ল্যাটফর্ম—“অচেনা মানুষ, আজাইরা গল্প!”',
      en: 'AJaira ALAP is a fast, minimal, privacy-focused anonymous random text chat platform built with Bangladesh first — “New strangers, effortless stories!”',
    },
    sections: [
      {
        heading: { bn: 'কেন তৈরি করা হয়েছে', en: 'Why we built it' },
        body: {
          bn: 'মাঝেমধ্যে ভারী সোশ্যাল মিডিয়ার বাইরে এসে প্রোফাইল, লাইক বা ফলোয়ারের চাপ ছাড়াই অচেনা কারও সঙ্গে দুটো ভালো গল্প করার জায়গা দরকার হয়। সেজন্যই কোনো সাইন-আপ ছাড়াই সরাসরি আড্ডার এই ব্যবস্থা।',
          en: 'Sometimes you just want to talk to someone new without profiles, likes, followers, or awkward sign-up forms. AJaira ALAP gives you a clean room that resets when you leave.',
        },
      },
      {
        heading: { bn: 'ভবিষ্যৎ পরিকল্পনা', en: 'Roadmap' },
        body: {
          bn: 'প্রথম সংস্করণে টেক্সট চ্যাট, পূর্বনির্ধারিত ছবির গ্যালারি, লাইভ কাউন্টার, ১২ সেকেন্ডের স্মার্ট ম্যাচিং, টিক-ট্যাক-টো, আইসব্রেকার এবং অ্যাডমিন মডারেশন যুক্ত রয়েছে। ভবিষ্যতে প্ল্যাটফর্মটি বিনামূল্যে সচল রাখতে চ্যাটের বাইরে বিরক্তিকর নয় এমন বিজ্ঞাপন যুক্ত হতে পারে।',
          en: 'Version one includes fast text chat, a curated image gallery, real live counters, 12-second priority matching, Tic-Tac-Toe, bilingual icebreakers, and admin moderation. Non-intrusive ad placements outside active chats may be introduced later to keep the platform free.',
        },
      },
    ],
  },
};
