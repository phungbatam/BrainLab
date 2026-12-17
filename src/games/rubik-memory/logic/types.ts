export type FaceId = 1 | 2 | 3 | 4 | 5 | 6
export type ColorKey = 'W' | 'Y' | 'R' | 'O' | 'G' | 'B'
export type CellValue = ColorKey | null
export type FaceGrid = CellValue[]
export type CubeState = Record<FaceId, FaceGrid>
export type GridSize = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export type RubikMode = 'flow-a' | 'flow-b'
export type RubikPhase = 'setup' | 'memorize' | 'recall' | 'result'

export const FACE_IDS: FaceId[] = [1, 2, 3, 4, 5, 6]

export const FACE_NAMES: Record<FaceId, string> = {
  1: 'Trước',
  2: 'Trái',
  3: 'Phải',
  4: 'Dưới',
  5: 'Trên',
  6: 'Sau',
}

export const FACE_COLORS: Record<FaceId, ColorKey> = {
  1: 'G', // Front
  2: 'O', // Left
  3: 'R', // Right
  4: 'Y', // Down
  5: 'W', // Up
  6: 'B', // Back
}

export const COLOR_HEX: Record<ColorKey, string> = {
  W: '#f8fafc',
  Y: '#facc15',
  R: '#ef4444',
  O: '#f97316',
  G: '#22c55e',
  B: '#3b82f6',
}

export const COLOR_NAMES: Record<ColorKey, string> = {
  W: 'Trắng',
  Y: 'Vàng',
  R: 'Đỏ',
  O: 'Cam',
  G: 'Xanh lá',
  B: 'Xanh dương',
}

export const PALETTE: ColorKey[] = ['W', 'Y', 'R', 'O', 'G', 'B']

export const SCRAMBLE_MOVES = ['R', 'U', "R'", "U'", 'F', 'r', 'D', "D'", 'L', 'B', "r'", "L'"] as const
export type ScrambleMove = (typeof SCRAMBLE_MOVES)[number]

export interface ScoreResult {
  correct: number
  total: number
  percent: number
  wrong: number
}

export interface RubikConfig {
  size: GridSize
  mode: RubikMode
  memorizeSeconds: number
  scrambleLength: number
  hiddenMode: 'all' | '25' | '50' | '75' | 'faces'
  hiddenFaces: FaceId[]
}

export interface RubikHistoryEntry {
  id: string
  playedAt: number
  size: GridSize
  mode: RubikMode
  scrambleLength: number
  percent: number
  correct: number
  wrong: number
  total: number
}