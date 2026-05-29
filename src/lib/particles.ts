/** Particella generica per canvas */
export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  gravity?: number
  fade?: number
  shape?: 'circle' | 'rect' | 'ember'
}

export function spawnFireBurst(
  particles: Particle[],
  cx: number,
  cy: number,
  count: number,
  spread = 40,
): void {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.2
    const speed = 1.5 + Math.random() * 4
    const hue = Math.random() > 0.5 ? '#ff6b35' : '#f7931e'
    particles.push({
      x: cx + (Math.random() - 0.5) * spread,
      y: cy + (Math.random() - 0.5) * spread * 0.5,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2,
      vy: Math.sin(angle) * speed - Math.random() * 2,
      life: 0,
      maxLife: 30 + Math.random() * 40,
      size: 2 + Math.random() * 6,
      color: hue,
      gravity: -0.02 + Math.random() * 0.04,
      shape: Math.random() > 0.6 ? 'ember' : 'circle',
    })
  }
}

export function spawnAsh(
  particles: Particle[],
  cx: number,
  cy: number,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: cx + (Math.random() - 0.5) * 60,
      y: cy,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -0.5 - Math.random() * 2,
      life: 0,
      maxLife: 60 + Math.random() * 80,
      size: 1 + Math.random() * 3,
      color: `rgba(${120 + Math.random() * 40}, ${120 + Math.random() * 40}, ${130 + Math.random() * 30}, 0.8)`,
      gravity: 0.03,
      shape: 'circle',
    })
  }
}

export function spawnShards(
  particles: Particle[],
  cx: number,
  cy: number,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 2 + Math.random() * 8
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 0,
      maxLife: 50 + Math.random() * 50,
      size: 3 + Math.random() * 8,
      color: `hsl(${40 + Math.random() * 20}, 30%, ${55 + Math.random() * 25}%)`,
      gravity: 0.15,
      shape: 'rect',
    })
  }
}

export function updateParticles(particles: Particle[]): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life++
    p.x += p.vx
    p.y += p.vy
    if (p.gravity) p.vy += p.gravity
    p.vx *= 0.98
    if (p.life >= p.maxLife) particles.splice(i, 1)
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    const alpha = 1 - p.life / p.maxLife
    ctx.globalAlpha = alpha * (p.fade ?? 1)
    ctx.fillStyle = p.color

    if (p.shape === 'rect') {
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.life * 0.1)
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.4)
      ctx.restore()
    } else if (p.shape === 'ember') {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
      g.addColorStop(0, '#fff5e6')
      g.addColorStop(0.4, p.color)
      g.addColorStop(1, 'transparent')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}
