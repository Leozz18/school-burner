import type { CSSProperties } from 'react'
import type { StudyFile } from '../types'

interface FilePreviewProps {
  study: StudyFile
  scale?: number
  opacity?: number
  className?: string
  crackLevel?: number
  style?: CSSProperties
}

function FileIcon({ kind }: { kind: StudyFile['kind'] }) {
  if (kind === 'pdf') {
    return (
      <svg viewBox="0 0 64 80" className="h-20 w-16 drop-shadow-lg" aria-hidden>
        <rect x="4" y="4" width="56" height="72" rx="4" fill="#ff4757" opacity="0.9" />
        <text x="32" y="48" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">
          PDF
        </text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 64 80" className="h-20 w-16 drop-shadow-lg" aria-hidden>
      <rect x="4" y="4" width="56" height="72" rx="4" fill="#636e72" />
      <rect x="12" y="20" width="40" height="6" rx="2" fill="#b2bec3" />
      <rect x="12" y="32" width="40" height="6" rx="2" fill="#b2bec3" />
      <rect x="12" y="44" width="28" height="6" rx="2" fill="#b2bec3" />
    </svg>
  )
}

/** Anteprima stilizzata del documento sacrificale */
export function FilePreview({
  study,
  scale = 1,
  opacity = 1,
  className = '',
  crackLevel = 0,
  style,
}: FilePreviewProps) {
  return (
    <div
      className={`relative flex flex-col items-center transition-all duration-300 ${className}`}
      style={{ transform: `scale(${scale})`, opacity, ...style }}
    >
      <div className="relative rounded-xl border border-white/10 bg-gradient-to-b from-[#1e1e2e] to-[#14141f] p-6 shadow-2xl shadow-black/50">
        {study.kind === 'image' && study.previewUrl ? (
          <img
            src={study.previewUrl}
            alt={study.name}
            className="max-h-36 max-w-48 rounded-lg object-contain"
          />
        ) : (
          <FileIcon kind={study.kind} />
        )}

        {/* Crepe per martello */}
        {crackLevel > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 200 200"
            preserveAspectRatio="none"
          >
            {crackLevel >= 1 && (
              <path d="M20 30 L100 100 L40 180" stroke="rgba(0,0,0,0.5)" strokeWidth="2" fill="none" />
            )}
            {crackLevel >= 2 && (
              <path d="M180 20 L100 90 L160 170" stroke="rgba(0,0,0,0.45)" strokeWidth="2" fill="none" />
            )}
            {crackLevel >= 3 && (
              <path d="M100 10 L90 120 L110 190" stroke="rgba(0,0,0,0.55)" strokeWidth="2.5" fill="none" />
            )}
            {crackLevel >= 4 && (
              <>
                <path d="M10 100 L190 100" stroke="rgba(0,0,0,0.4)" strokeWidth="2" fill="none" />
                <path d="M50 50 L150 150" stroke="rgba(0,0,0,0.35)" strokeWidth="1.5" fill="none" />
              </>
            )}
            {crackLevel >= 5 && (
              <path
                d="M30 80 L70 60 L100 100 L130 70 L170 90"
                stroke="rgba(255,71,87,0.6)"
                strokeWidth="2"
                fill="none"
              />
            )}
          </svg>
        )}
      </div>

      <p className="mt-3 max-w-[220px] truncate font-mono text-sm text-white/80">{study.name}</p>
      <p className="font-mono text-xs text-white/40">{study.sizeLabel}</p>
    </div>
  )
}
