import { useEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

function readValue<T>(key: string, fallback: T): T {
  try {
    const saved = window.localStorage.getItem(key)
    if (!saved) return fallback
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback) as T
    }
    if (fallback && typeof fallback === 'object' && parsed && typeof parsed === 'object') {
      return { ...fallback, ...parsed }
    }
    return (parsed ?? fallback) as T
  } catch {
    return fallback
  }
}

export function useStoredState<T>(key: string, fallback: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readValue(key, fallback))

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // The app remains usable when storage is unavailable or full.
    }
  }, [key, value])

  return [value, setValue]
}
