import type { FileKind, StudyFile } from '../types'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function detectKind(file: File): FileKind {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return 'pdf'
  }
  if (file.type.startsWith('image/')) return 'image'
  return 'other'
}

/** Crea un oggetto StudyFile da un File del browser */
export function createStudyFile(file: File): StudyFile {
  const kind = detectKind(file)
  const previewUrl = kind === 'image' ? URL.createObjectURL(file) : undefined
  return {
    id: crypto.randomUUID(),
    file,
    name: file.name,
    kind,
    previewUrl,
    sizeLabel: formatBytes(file.size),
  }
}

export function revokeStudyFile(study: StudyFile): void {
  if (study.previewUrl) URL.revokeObjectURL(study.previewUrl)
}

const ACCEPT = [
  'application/pdf',
  'image/*',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.txt',
  '.doc',
  '.docx',
].join(',')

export const FILE_ACCEPT = ACCEPT

/** Messaggi celebrativi basati sul nome file */
export function celebrationMessage(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '').toLowerCase()
  const subjects: Record<string, string> = {
    matematic: 'La matematica è stata eradicata con successo!',
    math: 'La matematica è stata eradicata con successo!',
    fisica: 'La fisica non esiste più nel tuo universo!',
    physics: 'La fisica non esiste più nel tuo universo!',
    latino: 'Veni, vidi, incendi! Il latino è cenere.',
    storia: 'La storia è stata riscritta — senza di te!',
    inglese: 'English? Gone. Forever.',
    chimica: 'Reazione completata: 100% liberazione.',
    filosofia: 'Finalmente una risposta definitiva: fuoco.',
    compito: 'Un compito in meno, una vita in più.',
    verifica: 'Verifica? Più come veri-FUOCO.',
    appunti: 'Gli appunti hanno trovato la pace.',
  }

  for (const [key, msg] of Object.entries(subjects)) {
    if (base.includes(key)) return `${msg} 🎉`
  }

  return `"${fileName}" è stato liberato per sempre! 🎉`
}
