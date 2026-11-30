import { useEffect, useState } from 'react'

export function usePersistentState<T extends object>(
  key: string,
  fallback: () => T,
  volatileKeys: Array<keyof T> = [],
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? { ...fallback(), ...JSON.parse(raw) } : fallback()
    } catch {
      return fallback()
    }
  })

  useEffect(() => {
    try {
      const persisted = Object.fromEntries(Object.entries(value))
      volatileKeys.forEach((volatileKey) => {
        delete persisted[String(volatileKey)]
      })
      localStorage.setItem(key, JSON.stringify(persisted))
    } catch {
      // O composer continua funcionando sem persistência.
    }
  }, [key, value, volatileKeys])

  return [value, setValue] as const
}
