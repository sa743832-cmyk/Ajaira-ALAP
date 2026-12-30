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
        width: 300px;
        height: 250px;
        overflow: hidden;
        background: transparent;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '3a4c7471b3513e8cc17e75f12ed53f13',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="https://bicea.org/22/3a4c7471b3513e8cc17e75f12ed53f13"></script>
  </body>
</html>`;

interface BannerAd300x250Props {
  lang: Language;
}

export function BannerAd300x250({ lang }: BannerAd300x250Props) {
  return (
    <section
      aria-label={lang === 'bn' ? 'বিজ্ঞাপন' : 'Advertisement'}
      className="mx-auto max-w-6xl px-3 py-10 sm:px-6 sm:py-12"
    >
      <div className="mx-auto flex w-fit max-w-full flex-col items-center rounded-2xl border border-[#171226]/10 bg-white px-2 py-3 shadow-xs sm:px-5 sm:py-4 dark:border-[#F4F1FA]/10 dark:bg-[#151022]">
        <p className="mb-2.5 text-center text-[11px] font-medium tracking-wide text-[#7D7496] uppercase dark:text-[#8E84A6]">
          {lang === 'bn' ? 'বিজ্ঞাপন' : 'Sponsored'}
        </p>
        <div className="w-[300px] max-w-full overflow-x-auto overflow-y-hidden rounded-lg bg-[#F8F7FC] dark:bg-[#0E0A18]">
          <iframe
            title={lang === 'bn' ? 'বিজ্ঞাপন ব্যানার' : 'Advertisement banner'}
            srcDoc={AD_IFRAME_SRCDOC}
            width={300}
            height={250}
            loading="lazy"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
            className="block h-[250px] w-[300px] border-0"
          />
        </div>
      </div>
    </section>
  );
}
