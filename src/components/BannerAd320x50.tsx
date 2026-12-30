import type { Language } from '../types/chat';

const AD_IFRAME_SRCDOC = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 320px;
        height: 50px;
        overflow: hidden;
        background: transparent;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : 'cd8b126b3a86025ac284c817ed431652',
        'format' : 'iframe',
        'height' : 50,
        'width' : 320,
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="https://bicea.org/22/cd8b126b3a86025ac284c817ed431652"></script>
  </body>
</html>`;

interface BannerAd320x50Props {
  lang: Language;
  className?: string;
}

export function BannerAd320x50({ lang, className = '' }: BannerAd320x50Props) {
  return (
    <div
      aria-label={lang === 'bn' ? 'বিজ্ঞাপন' : 'Advertisement'}
      className={`mx-auto w-full max-w-full px-2 sm:px-4 ${className}`}
    >
      <div className="mx-auto flex w-fit max-w-full flex-col items-center rounded-xl border border-[#171226]/10 bg-white px-1.5 py-2 shadow-xs sm:px-3 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
        <p className="mb-1 text-center text-[10px] font-medium tracking-wide text-[#7D7496] uppercase dark:text-[#8E84A6]">
          {lang === 'bn' ? 'বিজ্ঞাপন' : 'Sponsored'}
        </p>
        <div className="w-[320px] max-w-full overflow-x-auto overflow-y-hidden rounded-md bg-[#F8F7FC] dark:bg-[#0E0A18]">
          <iframe
            title={lang === 'bn' ? 'ছোট বিজ্ঞাপন ব্যানার' : 'Compact advertisement banner'}
            srcDoc={AD_IFRAME_SRCDOC}
            width={320}
            height={50}
            loading="lazy"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
            className="block h-[50px] w-[320px] border-0"
          />
        </div>
      </div>
    </div>
  );
}
