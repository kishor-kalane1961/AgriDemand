import { useCallback, useEffect, useState } from 'react'

export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<{ data: T | null; error: Error | null }>({ data: null, error: null })
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => {
    setResult({ data: null, error: null })
    setVersion(value => value + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ data, error: null })
      },
      (failure: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ data: null, error: failure instanceof Error ? failure : new Error('Unable to load this information.') })
        }
      },
    )
    return () => controller.abort()
  }, [load, version])

  return {
    ...result,
    reload,
    replace(data: T) {
      setResult({ data, error: null })
    },
  }
}
