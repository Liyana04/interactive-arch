import React, { useState } from 'react';
import { BubbleAnimKind } from '../types/arch';

interface BubbleMiniAnimProps {
  kind: BubbleAnimKind;
}

export function BubbleMiniAnim({ kind }: BubbleMiniAnimProps) {
  if (kind === 'webhook') {
    return (
      <svg viewBox="0 0 180 64" className="w-full h-14 overflow-visible" aria-hidden="true">
        <rect x="4" y="14" width="44" height="36" fill="#fffdf8" stroke="#1b2032" strokeWidth="3" />
        <text x="26" y="36" textAnchor="middle" fontSize="9" fontFamily="Silkscreen, monospace" fill="#1b2032">
          CLI
        </text>

        <rect x="132" y="14" width="44" height="36" fill="#e0e7ff" stroke="#1b2032" strokeWidth="3" />
        <text x="154" y="36" textAnchor="middle" fontSize="9" fontFamily="Silkscreen, monospace" fill="#1b2032">
          SRV
        </text>

        <path d="M52 24 L126 24" stroke="#4338ca" strokeWidth="2.5" className="animate-dash" />
        <polygon points="122,19 130,24 122,29" fill="#4338ca" />
        <text x="90" y="16" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#4338ca">
          POST call
        </text>

        <path d="M128 42 L54 42" stroke="#059669" strokeWidth="2.5" className="animate-dash-reverse" />
        <polygon points="58,37 50,42 58,47" fill="#059669" />
        <text x="90" y="55" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#059669">
          200 OK
        </text>

        <rect x="54" y="20" width="8" height="8" fill="#4338ca" className="animate-packet" />
        <rect x="54" y="38" width="8" height="8" fill="#059669" className="animate-packet-back" />
      </svg>
    );
  }

  if (kind === 'queue') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="4" y="16" width="32" height="28" fill="#fef3c7" stroke="#1b2032" strokeWidth="2.5" />
        <text x="20" y="34" textAnchor="middle" fontSize="8" fontFamily="Silkscreen, monospace" fill="#1b2032">
          PUB
        </text>
        <path d="M38 30 L56 30" stroke="#1b2032" strokeWidth="2" className="animate-dash" />
        <rect x="58" y="16" width="64" height="28" fill="#fffdf8" stroke="#1b2032" strokeWidth="2.5" />
        <rect x="64" y="22" width="12" height="16" fill="#d97706" stroke="#1b2032" strokeWidth="1.5" />
        <rect x="80" y="22" width="12" height="16" fill="#d97706" stroke="#1b2032" strokeWidth="1.5" />
        <rect x="96" y="22" width="12" height="16" fill="#fde68a" stroke="#1b2032" strokeWidth="1.5" className="animate-pulse-dot" />
        <path d="M124 30 L142 30" stroke="#059669" strokeWidth="2" className="animate-dash" />
        <rect x="144" y="16" width="32" height="28" fill="#d1fae5" stroke="#1b2032" strokeWidth="2.5" />
        <text x="160" y="34" textAnchor="middle" fontSize="8" fontFamily="Silkscreen, monospace" fill="#1b2032">
          WRK
        </text>
      </svg>
    );
  }

  if (kind === 'scanner') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="14" y="8" width="152" height="44" fill="#161b2e" stroke="#1b2032" strokeWidth="2.5" />
        <text x="26" y="24" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#93c5fd">
          gitleaks .... OK
        </text>
        <text x="26" y="36" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#6ee7b7">
          govulncheck . OK
        </text>
        <text x="26" y="48" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#fcd34d">
          trivy scan .. PASS
        </text>
        <rect x="14" y="10" width="152" height="5" fill="#38bdf8" opacity="0.45" className="animate-scan-sweep" />
      </svg>
    );
  }

  if (kind === 'jwt') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="6" y="16" width="44" height="28" fill="#e0e7ff" stroke="#1b2032" strokeWidth="2.5" />
        <text x="28" y="34" textAnchor="middle" fontSize="8" fontFamily="Silkscreen, monospace" fill="#1b2032">
          USR
        </text>
        <path d="M52 30 L124 30" stroke="#4338ca" strokeWidth="2.5" className="animate-dash" />
        <rect x="68" y="10" width="44" height="14" fill="#fde68a" stroke="#1b2032" strokeWidth="2" />
        <text x="90" y="20" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#1b2032">
          JWT
        </text>
        <rect x="128" y="16" width="46" height="28" fill="#d1fae5" stroke="#1b2032" strokeWidth="2.5" />
        <text x="151" y="34" textAnchor="middle" fontSize="8" fontFamily="Silkscreen, monospace" fill="#1b2032">
          API
        </text>
      </svg>
    );
  }

  if (kind === 'trace') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="6" y="6" width="168" height="48" fill="#161b2e" stroke="#1b2032" strokeWidth="2.5" />
        <rect x="14" y="14" width="144" height="8" fill="#38bdf8" />
        <rect x="28" y="26" width="60" height="8" fill="#818cf8" />
        <rect x="92" y="26" width="54" height="8" fill="#f59e0b" className="animate-pulse-dot" />
        <rect x="116" y="38" width="38" height="8" fill="#ef4444" />
      </svg>
    );
  }

  if (kind === 'circuit') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <line x1="12" y1="32" x2="62" y2="32" stroke="#1b2032" strokeWidth="3" />
        <circle cx="66" cy="32" r="5" fill="#d97706" stroke="#1b2032" strokeWidth="2" />
        <line x1="70" y1="29" x2="108" y2="14" stroke="#dc2626" strokeWidth="3" className="animate-pulse-dot" />
        <circle cx="114" cy="32" r="5" fill="#059669" stroke="#1b2032" strokeWidth="2" />
        <line x1="119" y1="32" x2="168" y2="32" stroke="#1b2032" strokeWidth="3" />
        <text x="90" y="52" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#dc2626">
          OPEN · FAST FAIL
        </text>
      </svg>
    );
  }

  if (kind === 'diff') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="12" y="10" width="72" height="40" fill="#e0e7ff" stroke="#1b2032" strokeWidth="2.5" />
        <text x="48" y="34" textAnchor="middle" fontSize="8" fontFamily="Silkscreen, monospace" fill="#1b2032">
          BASE
        </text>
        <rect x="96" y="10" width="72" height="40" fill="#fee2e2" stroke="#1b2032" strokeWidth="2.5" />
        <rect x="116" y="18" width="16" height="10" fill="#dc2626" className="animate-pulse-dot" />
        <text x="132" y="42" textAnchor="middle" fontSize="7" fontFamily="JetBrains Mono, monospace" fill="#dc2626">
          774px
        </text>
      </svg>
    );
  }

  if (kind === 'funnel') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="16" y="10" width="148" height="10" fill="#4338ca" stroke="#1b2032" strokeWidth="2" />
        <rect x="34" y="25" width="112" height="10" fill="#0284c7" stroke="#1b2032" strokeWidth="2" />
        <rect x="58" y="40" width="64" height="10" fill="#059669" stroke="#1b2032" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'payment') {
    return (
      <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
        <rect x="10" y="14" width="54" height="32" fill="#e0e7ff" stroke="#1b2032" strokeWidth="2.5" />
        <rect x="16" y="22" width="42" height="5" fill="#1b2032" />
        <rect x="16" y="34" width="18" height="5" fill="#d97706" />
        <path d="M68 30 L112 30" stroke="#059669" strokeWidth="2.5" className="animate-dash" />
        <rect x="116" y="14" width="54" height="32" fill="#d1fae5" stroke="#1b2032" strokeWidth="2.5" />
        <text x="143" y="34" textAnchor="middle" fontSize="9" fontFamily="Silkscreen, monospace" fill="#065f46">
          PAY
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 60" className="w-full h-14" aria-hidden="true">
      <rect x="14" y="14" width="62" height="32" fill="#fffdf8" stroke="#1b2032" strokeWidth="2.5" />
      <text x="45" y="34" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#1b2032">
        KEY:uuid
      </text>
      <path d="M78 30 L106 30" stroke="#4338ca" strokeWidth="2.5" className="animate-dash" />
      <rect x="108" y="14" width="58" height="32" fill="#d1fae5" stroke="#1b2032" strokeWidth="2.5" />
      <text x="137" y="34" textAnchor="middle" fontSize="8" fontFamily="Silkscreen, monospace" fill="#065f46">
        1×
      </text>
    </svg>
  );
}

interface HoverBubbleProps {
  title: string;
  caption: string;
  anim: BubbleAnimKind;
  onInspect: () => void;
  onHoverSound?: () => void;
  position?: 'top' | 'bottom' | 'right';
  alwaysHint?: boolean;
  children: React.ReactNode;
}

export function HoverBubble({
  title,
  caption,
  anim,
  onInspect,
  onHoverSound,
  position = 'top',
  alwaysHint = false,
  children,
}: HoverBubbleProps) {
  const [open, setOpen] = useState(alwaysHint);

  const handleEnter = () => {
    setOpen(true);
    if (onHoverSound) onHoverSound();
  };

  const posClass =
    position === 'bottom'
      ? 'top-full left-1/2 -translate-x-1/2 mt-3'
      : position === 'right'
        ? 'left-full top-1/2 -translate-y-1/2 ml-3'
        : 'bottom-full left-1/2 -translate-x-1/2 mb-3';

  return (
    <div
      className="relative inline-block w-full"
      onMouseEnter={handleEnter}
      onMouseLeave={() => !alwaysHint && setOpen(false)}
      onFocus={handleEnter}
      onBlur={(e) => {
        if (!alwaysHint && !e.currentTarget.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      {children}

      {open && (
        <div className={`absolute z-30 w-64 sm:w-72 ${posClass}`}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect();
            }}
            className="pixel-bubble animate-float-bubble w-full bg-[#fffdf8] p-3 text-left cursor-pointer hover:bg-[#fefce8] transition-colors"
            aria-label={`Open full simulation for ${title}`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-pixel text-[11px] uppercase tracking-wide text-[#1b2032]">
                {title}
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#4338ca]">
                CLICK → 80%
              </span>
            </div>

            <div className="bg-[#f4efe6] border-2 border-[#1b2032] px-2 py-1 mb-2">
              <BubbleMiniAnim kind={anim} />
            </div>

            <p className="text-[11px] leading-snug text-[#334155]">
              {caption}
            </p>
          </button>
        </div>
      )}
    </div>
  );
}
