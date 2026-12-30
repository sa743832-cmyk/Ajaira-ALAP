import { useState } from 'react';
import { X } from 'lucide-react';
import { REPORT_REASONS } from '../data/prompts';
import type { Language } from '../types/chat';

interface ReportModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onSubmit: (reason: string, block: boolean) => void;
}

export function ReportModal({ open, lang, onClose, onSubmit }: ReportModalProps) {
  const [reason, setReason] = useState<string>('harassment');
  const [blockPartner, setBlockPartner] = useState(true);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px] cursor-pointer"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#171226]/12 bg-white p-6 shadow-xl dark:border-[#F4F1FA]/12 dark:bg-[#161024]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="report-dialog-title"
              className="font-display text-xl font-bold text-[#171226] dark:text-[#F4F1FA]"
            >
              {lang === 'bn' ? 'রিপোর্ট ও ব্লক' : 'Report & Block'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#655D7A] dark:text-[#9A90B3]">
              {lang === 'bn'
                ? 'কোনো চ্যাট বার্তা স্থায়ীভাবে সংরক্ষণ করা ছাড়াই নিরাপদে রিপোর্ট জমা দিন।'
                : 'Reports help keep chats safe without storing conversation text permanently.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#655D7A] hover:bg-violet-50 dark:text-[#9A90B3] dark:hover:bg-[#221936] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <fieldset className="mt-5 space-y-2">
          <legend className="sr-only">Select reason for reporting</legend>
          {REPORT_REASONS.map((item) => {
            const active = reason === item.id;
            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                  active
                    ? 'border-violet-600 bg-violet-50/70 dark:border-fuchsia-400 dark:bg-fuchsia-500/10'
                    : 'border-[#171226]/10 hover:border-[#171226]/25 dark:border-[#F4F1FA]/10 dark:hover:border-[#F4F1FA]/25'
                }`}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={item.id}
                  checked={active}
                  onChange={() => setReason(item.id)}
                  className="mt-0.5 accent-violet-700 dark:accent-fuchsia-400"
                />
                <div>
                  <div className="text-sm font-semibold text-[#171226] dark:text-[#F4F1FA]">
                    {lang === 'bn' ? item.labelBn : item.label}
                  </div>
                  <div className="text-xs text-[#655D7A] dark:text-[#9A90B3]">
                    {lang === 'bn' ? item.descriptionBn : item.description}
                  </div>
                </div>
              </label>
            );
          })}
        </fieldset>

        <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs text-[#3E3752] dark:text-[#D1C9E5]">
          <input
            type="checkbox"
            checked={blockPartner}
            onChange={(e) => setBlockPartner(e.target.checked)}
            className="h-4 w-4 rounded accent-violet-700 dark:accent-fuchsia-400"
          />
          <span>
            {lang === 'bn'
              ? 'চ্যাট বন্ধ করুন এবং এই ব্যবহারকারীর সঙ্গে পুনরায় ম্যাচ করবেন না'
              : 'Disconnect and block this user from matching again'}
          </span>
        </label>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#524B68] hover:bg-violet-50 dark:text-[#AEA5C6] dark:hover:bg-[#221936] cursor-pointer"
          >
            {lang === 'bn' ? 'বাতিল' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => onSubmit(reason, blockPartner)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 cursor-pointer"
          >
            {lang === 'bn' ? 'রিপোর্ট জমা দিন' : 'Submit report'}
          </button>
        </div>
      </div>
    </div>
  );
}
