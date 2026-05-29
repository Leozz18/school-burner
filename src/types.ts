/** Armi di distruzione disponibili */
export type Weapon = 'bonfire' | 'flamethrower' | 'hammer' | 'shredder'

/** Fasi dell'esperienza utente */
export type AppPhase = 'upload' | 'armed' | 'destroying' | 'celebration'

export type FileKind = 'pdf' | 'image' | 'other'

/** File caricato in memoria (mai inviato a server) */
export interface StudyFile {
  id: string
  file: File
  name: string
  kind: FileKind
  /** Object URL per anteprima immagine */
  previewUrl?: string
  sizeLabel: string
}

export const WEAPON_META: Record<
  Weapon,
  { label: string; emoji: string; hint: string; actionLabel: string }
> = {
  bonfire: {
    label: 'Falò',
    emoji: '🔥',
    hint: 'Avvolgi il file nelle fiamme fino alle ceneri',
    actionLabel: 'Accendi il falò',
  },
  flamethrower: {
    label: 'Lanciafiamme',
    emoji: '🧯',
    hint: 'Investi il file con un getto continuo di fuoco',
    actionLabel: 'Spara!',
  },
  hammer: {
    label: 'Martello',
    emoji: '🔨',
    hint: 'Clicca ripetutamente sul file fino a frantumarlo',
    actionLabel: 'Colpisci!',
  },
  shredder: {
    label: 'Tritadocumenti',
    emoji: '📠',
    hint: 'Il file scivola e viene tagliato in striscioline',
    actionLabel: 'Trita!',
  },
}
