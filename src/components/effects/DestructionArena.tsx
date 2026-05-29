import { useCallback, useEffect, useRef, useState } from 'react'
import { FilePreview } from '../FilePreview'
import { ParticleCanvas } from './ParticleCanvas'
import type { Particle } from '../../lib/particles'
import {
  spawnAsh,
  spawnFireBurst,
  spawnShards,
} from '../../lib/particles'
import type { StudyFile, Weapon } from '../../types'
import { WEAPON_META } from '../../types'

interface DestructionArenaProps {
  study: StudyFile
  weapon: Weapon
  onComplete: () => void
  onHammerHit?: () => void
  playFire: (intensity?: number) => void
  playHammer: () => void
  playShred: () => void
}

const HAMMER_HITS_REQUIRED = 8

/**
 * Arena centrale: esegue l'animazione di distruzione in base all'arma scelta.
 */
export function DestructionArena({
  study,
  weapon,
  onComplete,
  onHammerHit,
  playFire,
  playHammer,
  playShred,
}: DestructionArenaProps) {
  const particlesRef = useRef<Particle[]>([])
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [scale, setScale] = useState(1)
  const [opacity, setOpacity] = useState(1)
  const [crackLevel, setCrackLevel] = useState(0)
  const [hammerHits, setHammerHits] = useState(0)
  const [shake, setShake] = useState(false)
  const [shredProgress, setShredProgress] = useState(0)
  const [flameIntensity, setFlameIntensity] = useState(0)
  const arenaRef = useRef<HTMLDivElement>(null)
  const completedRef = useRef(false)

  const finish = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    setPhase('done')
    onComplete()
  }, [onComplete])

  const getCenter = useCallback(() => {
    const el = arenaRef.current
    if (!el) return { x: 200, y: 150 }
    return { x: el.clientWidth / 2, y: el.clientHeight / 2 }
  }, [])

  // —— Falò ——
  const runBonfire = useCallback(() => {
    setPhase('running')
    playFire(0.5)
    let frame = 0
    const maxFrames = 180
    const interval = setInterval(() => {
      frame++
      const { x, y } = getCenter()
      spawnFireBurst(particlesRef.current, x, y - 20 + frame * 0.1, 4, 50)
      if (frame % 8 === 0) playFire(0.25)
      if (frame > 60) {
        setScale(1 - (frame - 60) / 200)
        setOpacity(1 - (frame - 60) / 150)
        spawnAsh(particlesRef.current, x, y, 2)
      }
      if (frame >= maxFrames) {
        clearInterval(interval)
        spawnAsh(particlesRef.current, x, y, 40)
        finish()
      }
    }, 33)
    return () => clearInterval(interval)
  }, [getCenter, playFire, finish])

  // —— Lanciafiamme ——
  const runFlamethrower = useCallback(() => {
    setPhase('running')
    playFire(0.6)
    let frame = 0
    const maxFrames = 150
    const interval = setInterval(() => {
      frame++
      setFlameIntensity(Math.min(1, frame / 40))
      const { x, y } = getCenter()
      const jetX = 20
      const jetY = y + (Math.random() - 0.5) * 30
      for (let i = 0; i < 6; i++) {
        spawnFireBurst(
          particlesRef.current,
          jetX + i * 25,
          jetY,
          2,
          15,
        )
      }
      if (frame % 5 === 0) playFire(0.35)
      setOpacity(1 - frame / maxFrames)
      setScale(1 - frame / 250)
      if (frame >= maxFrames) {
        clearInterval(interval)
        spawnAsh(particlesRef.current, x, y, 30)
        finish()
      }
    }, 33)
    return () => clearInterval(interval)
  }, [getCenter, playFire, finish])

  // —— Martello (click) ——
  const handleHammerClick = useCallback(() => {
    if (weapon !== 'hammer' || phase === 'done') return
    if (phase === 'idle') setPhase('running')

    const hits = hammerHits + 1
    setHammerHits(hits)
    setCrackLevel(Math.min(5, Math.ceil((hits / HAMMER_HITS_REQUIRED) * 5)))
    setShake(true)
    setTimeout(() => setShake(false), 350)
    playHammer()
    onHammerHit?.()

    const { x, y } = getCenter()
    spawnFireBurst(particlesRef.current, x + (Math.random() - 0.5) * 40, y, 3, 20)

    if (hits >= HAMMER_HITS_REQUIRED) {
      spawnShards(particlesRef.current, x, y, 50)
      setOpacity(0)
      setScale(0.3)
      setTimeout(finish, 400)
    }
  }, [weapon, phase, hammerHits, playHammer, onHammerHit, getCenter, finish])

  // —— Tritadocumenti ——
  const runShredder = useCallback(() => {
    setPhase('running')
    playShred()
    let progress = 0
    const interval = setInterval(() => {
      progress += 1.2
      setShredProgress(progress)
      if (progress % 15 < 2) playShred()
      if (progress >= 100) {
        clearInterval(interval)
        const { x, y } = getCenter()
        spawnAsh(particlesRef.current, x, y + 60, 20)
        setOpacity(0)
        finish()
      }
    }, 40)
    return () => clearInterval(interval)
  }, [playShred, getCenter, finish])

  // Avvio automatico per armi non-martello
  useEffect(() => {
    if (weapon === 'hammer') return
    const cleanups: (() => void)[] = []
    if (weapon === 'bonfire') cleanups.push(runBonfire())
    else if (weapon === 'flamethrower') cleanups.push(runFlamethrower())
    else if (weapon === 'shredder') cleanups.push(runShredder())
    return () => cleanups.forEach((fn) => fn())
  }, [weapon, runBonfire, runFlamethrower, runShredder])

  const shredStrips =
    weapon === 'shredder' && shredProgress > 0
      ? Array.from({ length: 24 }, (_, i) => ({
          id: i,
          delay: i * 0.03,
          left: 15 + i * 3.2,
        }))
      : []

  return (
    <div
      ref={arenaRef}
      className={`relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-panel-border bg-void/50 ${shake ? 'animate-shake' : ''}`}
      style={{
        cursor: weapon === 'hammer' ? undefined : 'default',
      }}
      onClick={weapon === 'hammer' ? handleHammerClick : undefined}
      role={weapon === 'hammer' ? 'button' : undefined}
      aria-label={weapon === 'hammer' ? 'Colpisci il file con il martello' : undefined}
    >
      <ParticleCanvas particlesRef={particlesRef} active={phase !== 'done'} />

      {/* Getto lanciafiamme */}
      {weapon === 'flamethrower' && phase === 'running' && (
        <div
          className="pointer-events-none absolute left-0 top-1/2 z-10 h-24 w-2/3 -translate-y-1/2"
          style={{ opacity: flameIntensity }}
        >
          <div className="flame-jet h-full w-full" />
        </div>
      )}

      {/* Falò: alone di fiamme */}
      {weapon === 'bonfire' && phase === 'running' && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center pb-8">
          <div className="bonfire-glow h-32 w-48 rounded-full blur-2xl" />
        </div>
      )}

      {/* Tritadocumenti: slot superiore */}
      {weapon === 'shredder' && (
        <div className="pointer-events-none absolute top-0 z-30 flex w-full justify-center">
          <div className="flex h-10 w-64 items-center justify-center rounded-b-lg border-x border-b border-panel-border bg-[#2d2d3a] shadow-lg">
            <div className="flex gap-1">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-4 w-1 rounded-full bg-white/30" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Striscioline triturate */}
      {shredStrips.map((strip) => (
        <div
          key={strip.id}
          className="shred-strip pointer-events-none z-20"
          style={{
            left: `${strip.left}%`,
            top: `${8 + shredProgress * 0.5}%`,
            width: '2%',
            height: `${Math.min(120, shredProgress * 1.8)}px`,
            opacity: Math.min(1, shredProgress / 30),
            animation: `shred-fall 1.2s ease-in ${strip.delay}s forwards`,
          }}
        />
      ))}

      {phase !== 'done' && (
        <FilePreview
          study={study}
          scale={scale}
          opacity={opacity}
          crackLevel={crackLevel}
          className={`relative z-10 ${weapon === 'shredder' ? 'transition-transform duration-100' : ''}`}
          style={
            weapon === 'shredder'
              ? { transform: `translateY(${shredProgress * 2}px) scale(${scale})` }
              : undefined
          }
        />
      )}

      {weapon === 'hammer' && phase !== 'done' && (
        <p className="absolute bottom-4 z-10 font-mono text-xs text-white/50">
          Colpi: {hammerHits} / {HAMMER_HITS_REQUIRED}
        </p>
      )}

      {weapon === 'hammer' && phase === 'idle' && (
        <p className="absolute bottom-4 z-10 animate-pulse font-medium text-accent-glow">
          {WEAPON_META.hammer.actionLabel} — clicca sul file
        </p>
      )}

      <style>{`
        .bonfire-glow {
          background: radial-gradient(ellipse at center, rgba(255,107,53,0.7) 0%, rgba(255,71,87,0.3) 40%, transparent 70%);
          animation: flicker 0.15s infinite alternate;
        }
        .flame-jet {
          background: linear-gradient(90deg,
            rgba(255,200,100,0.9) 0%,
            rgba(255,107,53,0.8) 30%,
            rgba(255,71,87,0.4) 60%,
            transparent 100%);
          filter: blur(4px);
          animation: jet-pulse 0.1s infinite alternate;
        }
        @keyframes flicker {
          from { transform: scale(1) rotate(-2deg); opacity: 0.85; }
          to { transform: scale(1.08) rotate(2deg); opacity: 1; }
        }
        @keyframes jet-pulse {
          from { filter: blur(3px) brightness(1); }
          to { filter: blur(6px) brightness(1.2); }
        }
        @keyframes shred-fall {
          to {
            transform: translateY(80px) rotate(5deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
