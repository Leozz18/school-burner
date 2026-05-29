import { useCallback, useEffect, useState } from 'react'
import { CelebrationModal } from './components/CelebrationModal'
import { DestructionArena } from './components/effects/DestructionArena'
import { FilePreview } from './components/FilePreview'
import { SacrificeZone } from './components/SacrificeZone'
import { WeaponToolbar } from './components/WeaponToolbar'
import { cursorForWeapon } from './lib/cursors'
import { celebrationMessage, revokeStudyFile } from './lib/fileHelpers'
import { useSound } from './hooks/useSound'
import type { AppPhase, StudyFile, Weapon } from './types'
import { WEAPON_META } from './types'

function App() {
  const [phase, setPhase] = useState<AppPhase>('upload')
  const [studyFile, setStudyFile] = useState<StudyFile | null>(null)
  const [weapon, setWeapon] = useState<Weapon | null>(null)
  const [filesLiberated, setFilesLiberated] = useState(0)
  const [celebrationText, setCelebrationText] = useState('')
  const { playHammer, playFire, playShred, playCelebrate, playForWeapon } = useSound()

  // Cursore globale in base all'arma
  useEffect(() => {
    document.body.style.cursor = cursorForWeapon(weapon)
    return () => {
      document.body.style.cursor = 'default'
    }
  }, [weapon])

  const handleFileReady = useCallback((file: StudyFile) => {
    setStudyFile(file)
    setWeapon(null)
    setPhase('armed')
  }, [])

  const handleWeaponSelect = useCallback((w: Weapon) => {
    setWeapon(w)
    playForWeapon(w)
  }, [playForWeapon])

  const startDestruction = useCallback(() => {
    if (!studyFile || !weapon) return
    if (weapon === 'hammer') {
      // Il martello parte al primo click nell'arena
      setPhase('destroying')
      return
    }
    playForWeapon(weapon)
    setPhase('destroying')
  }, [studyFile, weapon, playForWeapon])

  const handleDestructionComplete = useCallback(() => {
    if (!studyFile) return
    setCelebrationText(celebrationMessage(studyFile.name))
    setFilesLiberated((n) => n + 1)
    playCelebrate()
    revokeStudyFile(studyFile)
    setStudyFile(null)
    setWeapon(null)
    setPhase('celebration')
  }, [studyFile, playCelebrate])

  const handleContinue = useCallback(() => {
    setPhase('upload')
    setCelebrationText('')
  }, [])

  const canDestroy = studyFile && weapon && phase === 'armed'

  return (
    <>
      <div className="app-bg" aria-hidden />

      <div className="relative mx-auto flex min-h-svh max-w-3xl flex-col px-4 py-8 md:py-12">
        {/* Header */}
        <header className="mb-10 text-center">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-accent/80">
            Fine della scuola superiore
          </p>
          <h1 className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent md:text-5xl">
            School<span className="text-accent">Burner</span>
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-white/50">
            Carica i tuoi file di studio e liberatene per sempre. Tutto avviene nel browser — nessun
            server, nessuna traccia.
          </p>
          {filesLiberated > 0 && phase !== 'celebration' && (
            <p className="mt-4 inline-block rounded-full border border-accent/30 bg-accent/10 px-4 py-1 font-mono text-sm text-accent-glow">
              File liberati: {filesLiberated}
            </p>
          )}
        </header>

        <main className="flex flex-1 flex-col gap-8">
          {/* Upload o anteprima */}
          {phase === 'upload' && (
            <SacrificeZone onFileReady={handleFileReady} />
          )}

          {studyFile && phase !== 'upload' && phase !== 'celebration' && phase !== 'destroying' && (
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm text-white/40">Vittima designata</p>
              <FilePreview study={studyFile} className="animate-float" />
            </div>
          )}

          {/* Toolbar armi */}
          {studyFile && (phase === 'armed' || phase === 'destroying') && (
            <WeaponToolbar
              selected={weapon}
              onSelect={handleWeaponSelect}
              disabled={phase === 'destroying'}
            />
          )}

          {/* Pulsante distruzione (non martello: auto; martello: entra in arena) */}
          {canDestroy && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={startDestruction}
                className="rounded-xl bg-gradient-to-r from-accent via-ember to-flame px-8 py-3 font-bold text-white shadow-lg shadow-accent/30 transition hover:scale-105 hover:brightness-110 active:scale-95"
              >
                {weapon ? WEAPON_META[weapon].actionLabel : 'Scegli un\'arma'}
              </button>
            </div>
          )}

          {/* Arena distruzione */}
          {phase === 'destroying' && studyFile && weapon && (
            <DestructionArena
              study={studyFile}
              weapon={weapon}
              onComplete={handleDestructionComplete}
              playFire={playFire}
              playHammer={playHammer}
              playShred={playShred}
            />
          )}
        </main>

        <footer className="mt-12 text-center text-xs text-white/25">
          SchoolBurner — distruzione 100% locale · I tuoi file non lasciano mai il dispositivo
        </footer>
      </div>

      {phase === 'celebration' && (
        <CelebrationModal
          message={celebrationText}
          filesLiberated={filesLiberated}
          onContinue={handleContinue}
        />
      )}
    </>
  )
}

export default App
