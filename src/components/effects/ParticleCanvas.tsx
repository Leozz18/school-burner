import { useEffect, useRef } from 'react'
import type { Particle } from '../../lib/particles'
import { drawParticles, updateParticles } from '../../lib/particles'

interface ParticleCanvasProps {
  particlesRef: React.MutableRefObject<Particle[]>
  active: boolean
  className?: string
}

/** Canvas overlay per fuoco, cenere e frammenti */
export function ParticleCanvas({ particlesRef, active, className = '' }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const loop = () => {
      if (active || particlesRef.current.length > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        updateParticles(particlesRef.current)
        drawParticles(ctx, particlesRef.current)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [active, particlesRef])

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 z-20 ${className}`}
      aria-hidden
    />
  )
}
