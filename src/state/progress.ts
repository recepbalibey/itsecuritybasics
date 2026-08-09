import { useCallback, useEffect, useRef, useState } from 'react'

export interface StudentProgress {
  completedLabs: number[]
  bestScore: number | null
  lastScore: number | null
}

const KEY = 'itsb-progress'

const EMPTY: StudentProgress = { completedLabs: [], bestScore: null, lastScore: null }

function load(): StudentProgress {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as StudentProgress
    return {
      completedLabs: Array.isArray(parsed.completedLabs) ? parsed.completedLabs : [],
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : null,
      lastScore: typeof parsed.lastScore === 'number' ? parsed.lastScore : null,
    }
  } catch {
    return EMPTY
  }
}

function persist(p: StudentProgress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable — progress stays in memory */
  }
}

const listeners = new Set<() => void>()

export function useStudentProgress() {
  const [progress, setProgress] = useState<StudentProgress>(load)

  useEffect(() => {
    const update = () => setProgress(load())
    listeners.add(update)
    return () => {
      listeners.delete(update)
    }
  }, [])

  const current = useRef(progress)
  current.current = progress

  const commit = useCallback((updater: (prev: StudentProgress) => StudentProgress) => {
    const next = updater(current.current)
    current.current = next
    persist(next)
    setProgress(next)
    // Notify other subscribers outside the current render/effect phase.
    queueMicrotask(() => listeners.forEach((l) => l()))
  }, [])

  const recordResult = useCallback(
    (labId: number, score: number) => {
      commit((prev) => ({
        completedLabs: prev.completedLabs.includes(labId) ? prev.completedLabs : [...prev.completedLabs, labId],
        bestScore: prev.bestScore === null ? score : Math.max(prev.bestScore, score),
        lastScore: score,
      }))
    },
    [commit],
  )

  return { progress, recordResult }
}