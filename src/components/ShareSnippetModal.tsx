import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { CURATED_GALLERY_MAP } from '../data/prompts';
import type { ChatMessage, Language, Region } from '../types/chat';

interface ShareSnippetModalProps {
  open: boolean;
  lang: Language;
  messages: ChatMessage[];
  region: Region;
  onClose: () => void;
}

export function ShareSnippetModal({
  open,
  lang,
  messages,
  region,
  onClose,
}: ShareSnippetModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const userMessages = messages.filter((m) => m.sender !== 'system').slice(-10);

  const handleCopyText = async () => {
    const formatted = userMessages
      .map((m) => {
        const who = m.sender === 'me' ? (lang === 'bn' ? 'আপনি' : 'You') : lang === 'bn' ? 'বন্ধু' : 'Stranger';
        if (m.stickerId) {
          const item = CURATED_GALLERY_MAP.get(m.stickerId);
          const label = item ? (lang === 'bn' ? item.labelBn : item.labelEn) : 'Sticker';
          return `${who}: [${label}]${m.text ? ` ${m.text}` : ''}`;
        }
        return `${who}: ${m.text}`;
      })
      .join('\n');
    const finalOutput = `${formatted}\n\n— AJaira ALAP (${
      region === 'bangladesh'
        ? lang === 'bn'
          ? 'শুধু বাংলাদেশ'
          : 'Only Bangladesh'
        : lang === 'bn'
          ? 'সারাবিশ্ব'
          : 'Worldwide'
    })`;

    try {
      await navigator.clipboard.writeText(finalOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted in sandbox
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-snippet-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close share modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px] cursor-pointer"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#171226]/12 bg-white p-6 shadow-xl dark:border-[#F4F1FA]/12 dark:bg-[#161024]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="share-snippet-title"
              className="font-display text-xl font-bold text-[#171226] dark:text-[#F4F1FA]"
            >
              {lang === 'bn' ? 'চ্যাটের অংশ শেয়ার করুন' : 'Share snippet'}
            </h2>
            <p className="mt-1 text-xs text-[#655D7A] dark:text-[#9A90B3]">
              {lang === 'bn'
                ? 'এই প্রিভিউ শুধু আপনার ব্রাউজারেই তৈরি হয়—কোনো কিছু আপলোড হয় না।'
                : 'Preview generated locally in your browser. Nothing is uploaded.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#655D7A] hover:bg-violet-50 dark:text-[#9A90B3] dark:hover:bg-[#221936] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="chat-scroll mt-5 max-h-[360px] overflow-y-auto rounded-xl border border-[#171226]/10 bg-gradient-to-br from-[#170F2B] to-[#28133D] p-5 text-[#F4F1FA] dark:border-[#F4F1FA]/10">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 text-xs text-white/65">
            <span className="font-display text-sm font-bold text-white">
              AJaira <span className="text-fuchsia-400">ALAP</span>
            </span>
            <span>
              {region === 'bangladesh'
                ? lang === 'bn'
                  ? 'শুধু বাংলাদেশ'
                  : 'Only Bangladesh'
                : lang === 'bn'
                  ? 'সারাবিশ্ব'
                  : 'Worldwide'}
            </span>
          </div>

          {userMessages.length === 0 ? (
            <p className="py-8 text-center text-sm text-white/60">
              {lang === 'bn'
                ? 'শেয়ার করার আগে কয়েকটি বার্তা পাঠান।'
                : 'Send a few messages first to create a snippet.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {userMessages.map((msg) => {
                const sticker = msg.stickerId ? CURATED_GALLERY_MAP.get(msg.stickerId) : undefined;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                  >
                    {sticker ? (
                      <div className="overflow-hidden rounded-xl border border-white/15 bg-white/10 p-1.5">
                        <img
                          src={sticker.src}
                          alt={sticker.alt}
                          referrerPolicy="no-referrer"
                          className="h-28 w-28 rounded-lg object-cover"
                        />
                        <p className="pt-1 text-center text-[11px] text-white/85">
                          {lang === 'bn' ? sticker.labelBn : sticker.labelEn}
                        </p>
                      </div>
                    ) : (
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                          msg.sender === 'me'
                            ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                            : 'bg-white/12 text-white'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#524B68] hover:bg-violet-50 dark:text-[#AEA5C6] dark:hover:bg-[#221936] cursor-pointer"
          >
            {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
          <button
            type="button"
            disabled={userMessages.length === 0}
            onClick={handleCopyText}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:opacity-45 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {copied
                ? lang === 'bn'
                  ? 'কপি হয়েছে'
                  : 'Copied text'
                : lang === 'bn'
                  ? 'টেক্সট কপি করুন'
                  : 'Copy transcript'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
