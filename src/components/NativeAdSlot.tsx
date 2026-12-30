import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types/chat';

const AD_CONTAINER_ID = 'container-d882407117a4e85c2c8453e87c4adef7';
const AD_SCRIPT_SRC = 'https://bicea.org/21/d882407117a4e85c2c8453e87c4adef7';
const AD_SCRIPT_ATTR = 'data-ajaira-ad-script';

interface NativeAdSlotProps {
  lang: Language;
}

export function NativeAdSlot({ lang }: NativeAdSlotProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasContent, setHasContent] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const container = containerRef.current;
    if (!host || !container) return;

    const checkContent = () => {
      const populated =
        container.childNodes.length > 0 && container.getBoundingClientRect().height > 12;
      setHasContent(populated);
    };

    const observer = new MutationObserver(() => {
      checkContent();
    });
    observer.observe(container, { childList: true, subtree: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            checkContent();
          })
        : null;
    resizeObserver?.observe(container);

    // Avoid duplicating the external script during React StrictMode double-mounts
    if (!document.querySelector(`script[${AD_SCRIPT_ATTR}="${AD_CONTAINER_ID}"]`)) {
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.setAttribute(AD_SCRIPT_ATTR, AD_CONTAINER_ID);
      script.src = AD_SCRIPT_SRC;
      host.insertBefore(script, container);
    }

    checkContent();

    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <section
      aria-label={lang === 'bn' ? 'বিজ্ঞাপন' : 'Advertisement'}
      className={hasContent ? 'mx-auto max-w-6xl px-6 pt-10' : 'mx-auto max-w-6xl px-6'}
    >
      <div
        ref={hostRef}
        className={
          hasContent
            ? 'overflow-hidden rounded-2xl border border-[#171226]/10 bg-white p-4 shadow-xs transition-colors sm:p-5 dark:border-[#F4F1FA]/10 dark:bg-[#151022]'
            : 'w-full overflow-hidden'
        }
      >
        {hasContent && (
          <p className="mb-3 text-center text-[11px] font-medium tracking-wide text-[#7D7496] uppercase dark:text-[#8E84A6]">
            {lang === 'bn' ? 'বিজ্ঞাপন' : 'Sponsored'}
          </p>
        )}
        <div ref={containerRef} id={AD_CONTAINER_ID} className="w-full" />
      </div>
    </section>
  );
}
