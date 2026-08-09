import type { CSSProperties } from 'react'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  radius?: string
  style?: CSSProperties
  className?: string
}

export function Skeleton({ width, height = 14, radius = '6px', style, className }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={`skeleton ${className ?? ''}`}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        borderRadius: radius,
        ...style,
      }}
    />
  )
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <span className="stack-2" aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i % 2 === 0 ? '100%' : '72%'} />
      ))}
    </span>
  )
}