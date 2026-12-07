const ACCESS_KEY = 'work_hub_access_token'
const REFRESH_KEY = 'work_hub_refresh_token'
const USER_KEY = 'work_hub_user'

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}

export function getStoredUser(): string | null {
  return localStorage.getItem(USER_KEY)
}

export function setSession(accessToken: string, refreshToken: string, userJson: string): void {
  localStorage.setItem(ACCESS_KEY, accessToken)
  localStorage.setItem(REFRESH_KEY, refreshToken)
  localStorage.setItem(USER_KEY, userJson)
}

export function updateTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(ACCESS_KEY, accessToken)
  localStorage.setItem(REFRESH_KEY, refreshToken)
}

export function clearSession(): void {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

function readsKey(userId: number): string {
  return `work_hub_last_read_${userId}`
}

function unreadKey(userId: number): string {
  return `work_hub_unread_${userId}`
}

function readMap(key: string): Record<string, string | number> {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      return {}
    }
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, string | number>
    }
  } catch {
    // ignore invalid cache
  }
  return {}
}

export function loadLastRead(userId: number): Record<number, string> {
  const stored = readMap(readsKey(userId))
  const result: Record<number, string> = {}
  for (const [key, value] of Object.entries(stored)) {
    const id = Number(key)
    if (Number.isInteger(id) && typeof value === 'string') {
      result[id] = value
    }
  }
  return result
}

export function saveLastRead(userId: number, values: Record<number, string>): void {
  localStorage.setItem(readsKey(userId), JSON.stringify(values))
}

export function loadUnreadCounts(userId: number): Record<number, number> {
  const stored = readMap(unreadKey(userId))
  const result: Record<number, number> = {}
  for (const [key, value] of Object.entries(stored)) {
    const id = Number(key)
    const count = Number(value)
    if (Number.isInteger(id) && count > 0) {
      result[id] = count
    }
  }
  return result
}

export function saveUnreadCounts(userId: number, values: Record<number, number>): void {
  localStorage.setItem(unreadKey(userId), JSON.stringify(values))
}

function notifySoundKey(userId: number): string {
  return `work_hub_notify_sound_${userId}`
}

function notifySoundVersionKey(userId: number): string {
  return `work_hub_notify_sound_version_${userId}`
}

const SOUND_PREF_VERSION = '2'

/** Ids de antes da renumeração em que o antigo Som 12 virou Som 01. */
const LEGACY_SOUND_IDS: Record<string, string> = {
  'som-12': 'som-01',
  'som-01': 'som-02',
  'som-03': 'som-03',
  'som-04': 'som-04',
  'som-05': 'som-05',
  'som-06': 'som-06',
  'som-07': 'som-07',
  'som-08': 'som-08',
  'som-09': 'som-09',
  'som-10': 'som-10',
  'som-11': 'som-11',
  'som-13': 'som-12',
  'som-14': 'som-13',
  'som-15': 'som-14',
  'som-17': 'som-15',
}

export function getStoredUserId(): number | null {
  const raw = getStoredUser()
  if (!raw) {
    return null
  }
  try {
    const parsed = JSON.parse(raw) as { id?: unknown }
    const id = Number(parsed.id)
    return Number.isInteger(id) ? id : null
  } catch {
    return null
  }
}

export function loadNotificationSoundId(userId: number): string | null {
  const stored = localStorage.getItem(notifySoundKey(userId))
  if (localStorage.getItem(notifySoundVersionKey(userId)) === SOUND_PREF_VERSION) {
    return stored
  }
  const migrated = stored ? (LEGACY_SOUND_IDS[stored] ?? null) : null
  if (migrated) {
    localStorage.setItem(notifySoundKey(userId), migrated)
  } else if (stored) {
    localStorage.removeItem(notifySoundKey(userId))
  }
  localStorage.setItem(notifySoundVersionKey(userId), SOUND_PREF_VERSION)
  return migrated
}

export function saveNotificationSoundId(userId: number, soundId: string): void {
  localStorage.setItem(notifySoundKey(userId), soundId)
}

