interface CelebrationModalProps {
  message: string
  filesLiberated: number
  onContinue: () => void
}

/** Popup celebrativo post-distruzione */
export function CelebrationModal({
  message,
  filesLiberated,
  onContinue,
}: CelebrationModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        className="relative max-w-md animate-float rounded-2xl border border-accent/40 bg-panel p-8 text-center shadow-2xl shadow-accent/20"
        role="dialog"
        aria-labelledby="celebration-title"
      >
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">🎓🔥</div>
        <h2 id="celebration-title" className="mt-4 text-2xl font-bold text-white">
          Liberazione completata!
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-accent-glow">{message}</p>
        <div className="mt-6 rounded-xl bg-void/80 px-4 py-3">
          <p className="text-xs uppercase tracking-wider text-white/40">File liberati</p>
          <p className="font-mono text-4xl font-bold text-accent">{filesLiberated}</p>
        </div>
        <button
          type="button"
          onClick={onContinue}
          className="mt-8 w-full rounded-xl bg-gradient-to-r from-accent to-ember py-3 font-semibold text-white transition hover:brightness-110 active:scale-[0.98]"
        >
          Sacrifica un altro incubo →
        </button>
      </div>
    </div>
  )
}
