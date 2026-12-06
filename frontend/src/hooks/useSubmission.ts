import { useRef, useState } from 'react'

export function useSubmission() {
  const locked = useRef(false)
  const [pending, setPending] = useState(false)

  async function run(submit: () => Promise<void>) {
    if (locked.current) return
    locked.current = true
    setPending(true)
    try {
      await submit()
    } finally {
      locked.current = false
      setPending(false)
    }
  }

  return { pending, run }
}
