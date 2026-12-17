import type { ComponentType } from 'react'

export type GameStatus = 'available' | 'coming-soon'

export interface GameComponentProps {
  onReportResult?: (summary: GameResultSummary) => void
}

export interface GameDefinition {
  id: string
  name: string
  description: string
  icon: string
  status: GameStatus
  tags: string[]
  categories?: string[]
  iconKey?: 'box' | 'languages' | 'atom' | 'flask' | 'sigma'
  accent?: 'indigo' | 'sky' | 'amber' | 'emerald' | 'rose'
  Component?: ComponentType<GameComponentProps>
}

export interface GameResultSummary {
  gameId: string
  label: string
  correct: number
  total: number
  percent: number
  at: number
}