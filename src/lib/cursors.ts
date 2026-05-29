import type { Weapon } from '../types'

/** Cursori SVG inline per ogni arma (data URI) */
const hammerCursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ctext y='24' font-size='22'%3E🔨%3C/text%3E%3C/svg%3E") 4 28, pointer`

const flameCursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ctext y='24' font-size='22'%3E🔥%3C/text%3E%3C/svg%3E") 8 24, crosshair`

const flamethrowerCursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ctext y='24' font-size='22'%3E🧯%3C/text%3E%3C/svg%3E") 4 16, crosshair`

const shredderCursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ctext y='24' font-size='22'%3E📠%3C/text%3E%3C/svg%3E") 16 16, cell`

export function cursorForWeapon(weapon: Weapon | null): string {
  switch (weapon) {
    case 'hammer':
      return hammerCursor
    case 'bonfire':
      return flameCursor
    case 'flamethrower':
      return flamethrowerCursor
    case 'shredder':
      return shredderCursor
    default:
      return 'default'
  }
}
