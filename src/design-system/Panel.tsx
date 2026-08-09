import type { HTMLAttributes, ReactNode } from 'react'

type Emphasis = 'flat' | 'elevated' | 'glass' | 'inset'

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section' | 'aside'
  emphasis?: Emphasis
  children: ReactNode
}

const emphasisClass = (emphasis: Emphasis) => {
  switch (emphasis) {
    case 'elevated':
      return 'panel panel--elevated'
    case 'glass':
      return 'panel panel--glass'
    case 'inset':
      return 'panel panel--inset'
    case 'flat':
      return 'panel panel--flat'
  }
}

export function Panel({ as: Tag = 'div', emphasis = 'elevated', children, className, ...rest }: PanelProps) {
  return (
    <Tag className={[emphasisClass(emphasis), className ?? ''].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Tag>
  )
}

interface PanelHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function PanelHeader({ children, className, ...rest }: PanelHeaderProps) {
  return (
    <div className={`panel-header ${className ?? ''}`} {...rest}>
      {children}
    </div>
  )
}