import Link from "next/link";

interface OldLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  href?: string;
}

export function OldLogo({
  variant = "dark",
  showTagline = true,
  href = "/",
}: OldLogoProps) {
  const primaryColor = variant === "light" ? "text-[#FAF7F2]" : "text-[#4A3728]";
  const strokeColor = variant === "light" ? "#FAF7F2" : "#4A3728";
  const dividerColor = variant === "light" ? "bg-[#FAF7F2]/30" : "bg-[#D5C9B8]";
  const taglineColor = variant === "light" ? "text-[#FAF7F2]/80" : "text-[#57534E]";

  const content = (
    <div className="inline-flex items-center gap-3 sm:gap-4 shrink-0">
      <div className="flex flex-col items-center leading-none">
        {/* Toit architectural au-dessus de OLD */}
        <svg
          viewBox="0 0 110 20"
          className="w-16 sm:w-20 h-3.5 -mb-1"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 17 L55 3 L106 17"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 12 V7"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
        <span
          className={`font-editorial text-2xl sm:text-[28px] font-semibold tracking-wider leading-none ${primaryColor}`}
        >
          OLD
        </span>
        <span
          className={`font-editorial text-[11px] sm:text-xs tracking-wide -mt-0.5 ${primaryColor}`}
        >
          Ameublement
        </span>
      </div>

      {showTagline && (
        <>
          <span
            className={`hidden sm:block h-8 w-px ${dividerColor}`}
            aria-hidden="true"
          />
          <span
            className={`hidden sm:block font-editorial italic text-xs lg:text-sm leading-tight max-w-[165px] ${taglineColor}`}
          >
            Fabrication sur mesure &amp; finitions durables.
          </span>
        </>
      )}
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center group">
      {content}
    </Link>
  );
}
