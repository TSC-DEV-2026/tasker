export type NotificationSound = {
  id: string
  label: string
  file: string
}

/**
 * Lista de toques. O primeiro é o padrão.
 * Os MP3 ficam em `frontend/public/sounds/`.
 */
export const NOTIFICATION_SOUNDS: NotificationSound[] = [
  { id: 'som-01', label: 'Som 01', file: 'som-01.mp3' },
  { id: 'som-02', label: 'Som 02', file: 'som-02.mp3' },
  { id: 'som-03', label: 'Som 03', file: 'som-03.mp3' },
  { id: 'som-04', label: 'Som 04', file: 'som-04.mp3' },
  { id: 'som-05', label: 'Som 05', file: 'som-05.mp3' },
  { id: 'som-06', label: 'Som 06', file: 'som-06.mp3' },
  { id: 'som-07', label: 'Som 07', file: 'som-07.mp3' },
  { id: 'som-08', label: 'Som 08', file: 'som-08.mp3' },
  { id: 'som-09', label: 'Som 09', file: 'som-09.mp3' },
  { id: 'som-10', label: 'Som 10', file: 'som-10.mp3' },
  { id: 'som-11', label: 'Som 11', file: 'som-11.mp3' },
  { id: 'som-12', label: 'Som 12', file: 'som-12.mp3' },
  { id: 'som-13', label: 'Som 13', file: 'som-13.mp3' },
  { id: 'som-14', label: 'Som 14', file: 'som-14.mp3' },
  { id: 'som-15', label: 'Som 15', file: 'som-15.mp3' },
]

export const DEFAULT_NOTIFICATION_SOUND_ID = NOTIFICATION_SOUNDS[0].id

export function notificationSoundSrc(sound: NotificationSound): string {
  return `/sounds/${sound.file}`
}

export function getNotificationSound(id: string | null | undefined): NotificationSound {
  return NOTIFICATION_SOUNDS.find((item) => item.id === id) ?? NOTIFICATION_SOUNDS[0]
}
