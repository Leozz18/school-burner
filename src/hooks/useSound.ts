import { useCallback, useRef } from 'react'
import type { Weapon } from '../types'

/**
 * Audio con fallback Web Audio API.
 * Sostituisci i file in /public/sounds/ (stesso nome) per suoni royalty-free.
 */
const SOUND_FILES: Partial<Record<string, string>> = {
  hammer: '/sounds/hammer.mp3',
  fire: '/sounds/fire.mp3',
  shred: '/sounds/shred.mp3',
  celebrate: '/sounds/celebrate.mp3',
}

export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null)

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext()
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume()
    }
    return ctxRef.current
  }, [])

  const playFile = useCallback((key: string, volume = 0.5) => {
    const src = SOUND_FILES[key]
    if (!src) return false
    const audio = new Audio(src)
    audio.volume = volume
    audio.play().catch(() => false)
    return true
  }, [])

  const synthHammer = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    osc.type = 'square'
    osc.frequency.setValueAtTime(180, t)
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.08)
    filter.type = 'lowpass'
    filter.frequency.value = 800
    gain.gain.setValueAtTime(0.35, t)
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12)
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.12)

    // click metallico
    const noise = ctx.createBufferSource()
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
    noise.buffer = buffer
    const nGain = ctx.createGain()
    nGain.gain.value = 0.15
    noise.connect(nGain)
    nGain.connect(ctx.destination)
    noise.start(t)
  }, [getCtx])

  const synthFire = useCallback((intensity = 0.3) => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const bufferSize = 2 * ctx.sampleRate
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const output = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.5
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 400 + intensity * 600
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(intensity * 0.08, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(t)
    noise.stop(t + 0.3)
  }, [getCtx])

  const synthShred = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(120, t)
    osc.frequency.linearRampToValueAtTime(40, t + 0.4)
    gain.gain.setValueAtTime(0.06, t)
    gain.gain.linearRampToValueAtTime(0, t + 0.4)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.45)
  }, [getCtx])

  const synthCelebrate = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      const start = t + i * 0.1
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.12, start + 0.05)
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.4)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.45)
    })
  }, [getCtx])

  const playHammer = useCallback(() => {
    if (!playFile('hammer')) synthHammer()
  }, [playFile, synthHammer])

  const playFire = useCallback(
    (intensity?: number) => {
      if (!playFile('fire', 0.35)) synthFire(intensity)
    },
    [playFile, synthFire],
  )

  const playShred = useCallback(() => {
    if (!playFile('shred')) synthShred()
  }, [playFile, synthShred])

  const playCelebrate = useCallback(() => {
    if (!playFile('celebrate')) synthCelebrate()
  }, [playFile, synthCelebrate])

  const playForWeapon = useCallback(
    (weapon: Weapon) => {
      if (weapon === 'hammer') playHammer()
      else if (weapon === 'shredder') playShred()
      else playFire(0.4)
    },
    [playHammer, playFire, playShred],
  )

  return { playHammer, playFire, playShred, playCelebrate, playForWeapon }
}
