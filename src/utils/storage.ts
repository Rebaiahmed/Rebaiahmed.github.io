import { reportError } from './errors'

// localStorage throws when storage is disabled (private mode, blocked cookies)
// or when the quota is exceeded, so every access goes through these helpers.
export const readStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key)
  } catch (error) {
    reportError(`storage.read:${key}`, error)
    return null
  }
}

export const writeStorage = (key: string, value: string): boolean => {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch (error) {
    reportError(`storage.write:${key}`, error)
    return false
  }
}
