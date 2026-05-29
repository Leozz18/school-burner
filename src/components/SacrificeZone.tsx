import { useCallback, useRef, useState } from 'react'
import { FILE_ACCEPT, createStudyFile } from '../lib/fileHelpers'
import type { StudyFile } from '../types'

interface SacrificeZoneProps {
  onFileReady: (file: StudyFile) => void
  disabled?: boolean
}

/** Zona drag-and-drop centrale */
export function SacrificeZone({ onFileReady, disabled }: SacrificeZoneProps) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(
    (list: FileList | null) => {
      if (!list?.length || disabled) return
      const file = list[0]
      onFileReady(createStudyFile(file))
    },
    [onFileReady, disabled],
  )

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
      }}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        handleFiles(e.dataTransfer.files)
      }}
      className={`
        group relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center
        rounded-2xl border-2 border-dashed px-8 py-12 text-center transition-all duration-300
        ${dragOver ? 'border-accent bg-accent/10 scale-[1.02]' : 'border-panel-border bg-panel/60 hover:border-accent/50 hover:bg-panel/80'}
        ${disabled ? 'pointer-events-none opacity-50' : 'animate-pulse-glow'}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={FILE_ACCEPT}
        className="hidden"
        disabled={disabled}
        onChange={(e) => handleFiles(e.target.files)}
      />

      <span className="mb-4 text-5xl transition-transform group-hover:scale-110">📚</span>
      <h2 className="text-xl font-semibold text-white md:text-2xl">
        Trascina qui i tuoi incubi scolastici
      </h2>
      <p className="mt-2 max-w-md text-sm text-white/50">
        PDF, appunti, immagini — restano solo sul tuo dispositivo. Nessun upload, massima privacy.
      </p>
      <p className="mt-4 rounded-full bg-white/5 px-4 py-1.5 font-mono text-xs text-accent-glow">
        oppure clicca per scegliere un file
      </p>
    </div>
  )
}
