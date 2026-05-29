import type { Weapon } from '../types'
import { WEAPON_META } from '../types'

interface WeaponToolbarProps {
  selected: Weapon | null
  onSelect: (weapon: Weapon) => void
  disabled?: boolean
}

const WEAPONS: Weapon[] = ['bonfire', 'flamethrower', 'hammer', 'shredder']

/** Toolbar selezione arma */
export function WeaponToolbar({ selected, onSelect, disabled }: WeaponToolbarProps) {
  return (
    <div className="w-full">
      <p className="mb-3 text-center text-xs font-medium uppercase tracking-widest text-white/40">
        Scegli la tua arma
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
        {WEAPONS.map((w) => {
          const meta = WEAPON_META[w]
          const active = selected === w
          return (
            <button
              key={w}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(w)}
              title={meta.hint}
              className={`
                flex flex-col items-center gap-1 rounded-xl border px-4 py-3 transition-all duration-200
                disabled:opacity-40
                ${
                  active
                    ? 'border-accent bg-accent/20 shadow-lg shadow-accent/20 scale-105'
                    : 'border-panel-border bg-panel/80 hover:border-white/20 hover:bg-panel'
                }
              `}
            >
              <span className="text-2xl">{meta.emoji}</span>
              <span className="text-xs font-medium text-white/90">{meta.label}</span>
            </button>
          )
        })}
      </div>
      {selected && (
        <p className="mt-3 text-center text-sm text-white/50">{WEAPON_META[selected].hint}</p>
      )}
    </div>
  )
}
