interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left electric blue/violet speech bubble */}
      <path
        d="M15.5 7C9.70101 7 5 11.2533 5 16.5C5 19.1645 6.21216 21.5733 8.16565 23.2974L7 29L12.7124 25.8105C13.6096 25.9355 14.5425 26 15.5 26C21.299 26 26 21.7467 26 16.5C26 11.2533 21.299 7 15.5 7Z"
        fill="url(#ajaira_left)"
      />
      <circle cx="11.5" cy="16.5" r="1.4" fill="white" />
      <circle cx="15.5" cy="16.5" r="1.4" fill="white" />
      <circle cx="19.5" cy="16.5" r="1.4" fill="white" />
      {/* Right vibrant magenta speech bubble */}
      <path
        d="M25.5 15C20.2533 15 16 18.8056 16 23.5C16 28.1944 20.2533 32 25.5 32C26.4055 32 27.2815 31.8866 28.1112 31.6746L33.5 34.5L32.3571 29.4034C33.9985 27.8685 35 25.7927 35 23.5C35 18.8056 30.7467 15 25.5 15Z"
        fill="url(#ajaira_right)"
      />
      <circle cx="22" cy="23.5" r="1.25" fill="white" />
      <circle cx="25.5" cy="23.5" r="1.25" fill="white" />
      <circle cx="29" cy="23.5" r="1.25" fill="white" />
      <defs>
        <linearGradient id="ajaira_left" x1="5" y1="7" x2="26" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="ajaira_right" x1="16" y1="15" x2="35" y2="34.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
      </defs>
    </svg>
  );
}
