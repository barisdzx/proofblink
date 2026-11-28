export function ProofBlinkLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Patlama efekti için arka plan ışınları */}
      <path d="M12 2L13.5 8.5L19 5L16.5 10L22 12L16.5 14L19 19L13.5 15.5L12 22L10.5 15.5L5 19L7.5 14L2 12L7.5 10L5 5L10.5 8.5L12 2Z" fill="url(#grad-explosion)" opacity="0.3" />
      
      {/* İç kalkan ve tik (Proof) */}
      <path d="M12 6C12 6 16 7 17 9V13C17 16 14 18 12 19C10 18 7 16 7 13V9C8 7 12 6 12 6Z" fill="url(#grad-shield)" />
      <path d="M9.5 12L11 13.5L14.5 10" stroke="#06070b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      
      <defs>
        <linearGradient id="grad-explosion" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#14F195" />
          <stop offset="1" stopColor="#9945FF" />
        </linearGradient>
        <linearGradient id="grad-shield" x1="7" y1="6" x2="17" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9945FF" />
          <stop offset="1" stopColor="#14F195" />
        </linearGradient>
      </defs>
    </svg>
  );
}