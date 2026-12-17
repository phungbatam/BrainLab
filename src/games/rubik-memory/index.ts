import type { GameDefinition } from '../../hub/types'
import { RubikMemoryGame } from './RubikMemoryGame'

export const rubikMemoryGame: GameDefinition = {
  id: 'rubik-memory',
  name: 'Rubik Memory Trainer',
  description: 'Ghi nhớ & nhập lại màu 6 mặt Rubik (3x3 đến 10x10). Có chế độ xáo ngẫu nhiên.',
  icon: 'RB',
  status: 'available',
  tags: ['Trí nhớ', 'Không gian', 'Rubik'],
  categories: ['Trí nhớ', 'Không gian'],
  iconKey: 'box',
  accent: 'indigo',
  Component: RubikMemoryGame,
}
