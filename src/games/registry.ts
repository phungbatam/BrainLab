import { rubikMemoryGame } from './rubik-memory'

import type { GameDefinition } from '../hub/types'

/**
 * Game registry (plugin-like):
 * Để thêm game mới, tạo module trong src/games/<ten-game>/ và thêm 1 entry vào mảng này.
 * Hub sẽ tự hiển thị card và điều hướng.
 */
export const gameRegistry: GameDefinition[] = [
  rubikMemoryGame,
  {
    id: 'english',
    name: 'Tiếng Anh',
    description: 'Luyện từ vựng, phản xạ và ghi nhớ ngôn ngữ.',
    icon: 'EN',
    status: 'coming-soon',
    tags: ['Ngôn ngữ', 'Trí nhớ'],
    categories: ['Ngôn ngữ', 'Trí nhớ'],
    iconKey: 'languages',
    accent: 'sky',
  },
  {
    id: 'physics',
    name: 'Vật lý',
    description: 'Câu đố trực quan về lực, chuyển động và năng lượng.',
    icon: 'PH',
    status: 'coming-soon',
    tags: ['STEM', 'Logic'],
    categories: ['STEM', 'Logic'],
    iconKey: 'atom',
    accent: 'amber',
  },
  {
    id: 'chemistry',
    name: 'Hóa học',
    description: 'Nhận diện nguyên tố, phản ứng và công thức cơ bản.',
    icon: 'CH',
    status: 'coming-soon',
    tags: ['STEM', 'Ghi nhớ'],
    categories: ['STEM', 'Trí nhớ'],
    iconKey: 'flask',
    accent: 'emerald',
  },
  {
    id: 'math',
    name: 'Toán học',
    description: 'Tính nhẩm, quy luật số và tư duy logic.',
    icon: 'MA',
    status: 'coming-soon',
    tags: ['Logic', 'Tốc độ'],
    categories: ['Logic'],
    iconKey: 'sigma',
    accent: 'rose',
  },
]

export function getGameById(id: string): GameDefinition | undefined {
  return gameRegistry.find((g) => g.id === id)
}