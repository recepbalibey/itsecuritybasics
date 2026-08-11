import { useEffect, useState } from 'react'

export interface TransformRow {
  key: string
  from: string
  to: string
}

interface TransformStripProps {
  rows: TransformRow[]
  runToken: number
  ariaLabel?: string
}

/* Horizontal plaintext → ciphertext mapping. The sweep highlights each
   transformation in order so the animation communicates, not decorates. */
export function TransformStrip({ rows, runToken, ariaLabel }: TransformStripProps) {
  const [done, setDone] = useState(rows.length)
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (rows.length === 0) return
    setDone(0)
    if (reduceMotion) {
      setDone(rows.length)
      return
    }
    let index = 0
    const t = window.setInterval(() => {
      index += 1
      setDone(index)
      if (index >= rows.length) window.clearInterval(t)
    }, 120)
    return () => window.clearInterval(t)
  }, [runToken, rows.length, reduceMotion])

  if (rows.length === 0) return null

  return (
    <div className="c2-strip" role="group" aria-label={ariaLabel}>
      {rows.map((row, i) => (
        <span key={`${row.key}-${i}`} className={`c2-strip__pair${i < done ? ' is-lit' : ''}`}>
          <span className="c2-strip__char">{row.from}</span>
          <span className="c2-strip__arrow" aria-hidden>
            →
          </span>
          <span className="c2-strip__char">{row.to}</span>
        </span>
      ))}
    </div>
  )
}