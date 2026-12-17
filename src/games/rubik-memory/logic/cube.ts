import { FACE_COLORS, FACE_IDS, type CellValue, type ColorKey, type CubeState, type FaceGrid, type FaceId, type GridSize, type ScoreResult } from './types'

export function createSolvedCube(size: GridSize): CubeState {
  const cube = {} as CubeState
  for (const face of FACE_IDS) {
    cube[face] = Array<CellValue>(size * size).fill(FACE_COLORS[face])
  }
  return cube
}

export function createEmptyCube(size: GridSize): CubeState {
  const cube = {} as CubeState
  for (const face of FACE_IDS) {
    cube[face] = Array<CellValue>(size * size).fill(null)
  }
  return cube
}

export function cloneCube(cube: CubeState): CubeState {
  const next = {} as CubeState
  for (const face of FACE_IDS) {
    next[face] = [...cube[face]]
  }
  return next
}

export function randomFillCube(size: GridSize, palette: ColorKey[]): CubeState {
  const cube = {} as CubeState
  for (const face of FACE_IDS) {
    cube[face] = Array.from({ length: size * size }, () => palette[Math.floor(Math.random() * palette.length)])
  }
  return cube
}

export function countFilled(cube: CubeState): number {
  let filled = 0
  for (const face of FACE_IDS) {
    for (const v of cube[face]) {
      if (v !== null) filled++
    }
  }
  return filled
}

export function scoreCube(target: CubeState, answer: CubeState, size: GridSize): ScoreResult {
  const total = 6 * size * size
  let correct = 0
  for (const face of FACE_IDS) {
    for (let i = 0; i < size * size; i++) {
      if (target[face][i] !== null && target[face][i] === answer[face][i]) correct++
    }
  }
  const wrong = total - correct
  return { correct, total, wrong, percent: total === 0 ? 0 : Math.round((correct / total) * 100) }
}

function idx(row: number, col: number, n: number): number {
  return row * n + col
}

function rotateFaceCW(face: FaceGrid, n: number): FaceGrid {
  const out = [...face]
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out[idx(r, c, n)] = face[idx(n - 1 - c, r, n)]
    }
  }
  return out
}

function getRow(face: FaceGrid, n: number, row: number): CellValue[] {
  const out: CellValue[] = []
  for (let c = 0; c < n; c++) out.push(face[idx(row, c, n)])
  return out
}

function setRow(face: FaceGrid, n: number, row: number, values: CellValue[]): void {
  for (let c = 0; c < n; c++) face[idx(row, c, n)] = values[c]
}

function getCol(face: FaceGrid, n: number, col: number): CellValue[] {
  const out: CellValue[] = []
  for (let r = 0; r < n; r++) out.push(face[idx(r, col, n)])
  return out
}

function setCol(face: FaceGrid, n: number, col: number, values: CellValue[]): void {
  for (let r = 0; r < n; r++) face[idx(r, col, n)] = values[r]
}

function rev(arr: CellValue[]): CellValue[] {
  return [...arr].reverse()
}

function rotateFace(face: FaceGrid, n: number, turnsCW: number): FaceGrid {
  let out = [...face]
  const turns = ((turnsCW % 4) + 4) % 4
  for (let i = 0; i < turns; i++) out = rotateFaceCW(out, n)
  return out
}

function applyRLike(state: CubeState, n: number, layer: number, prime: boolean): void {
  // layer: 0 = outer R, 1 = r (second layer from right)
  const colFromRight = n - 1 - layer
  const turns = prime ? 3 : 1
  for (let t = 0; t < turns; t++) {
    if (layer === 0) state[3] = rotateFaceCW(state[3], n)
    const upCol = getCol(state[5], n, colFromRight)
    const frontCol = getCol(state[1], n, colFromRight)
    const downCol = getCol(state[4], n, colFromRight)
    const backCol = getCol(state[6], n, layer) // mirrored column on back
    // Up <- Front
    setCol(state[5], n, colFromRight, frontCol)
    // Front <- Down
    setCol(state[1], n, colFromRight, downCol)
    // Down <- Back (reversed)
    setCol(state[4], n, colFromRight, rev(backCol))
    // Back <- Up (reversed)
    setCol(state[6], n, layer, rev(upCol))
  }
}

function applyLLike(state: CubeState, n: number, prime: boolean): void {
  const turns = prime ? 3 : 1
  for (let t = 0; t < turns; t++) {
    state[2] = rotateFaceCW(state[2], n)
    const upCol = getCol(state[5], n, 0)
    const backCol = getCol(state[6], n, n - 1)
    const downCol = getCol(state[4], n, 0)
    const frontCol = getCol(state[1], n, 0)
    // Up <- Back (reversed)
    setCol(state[5], n, 0, rev(backCol))
    // Back <- Down (reversed)
    setCol(state[6], n, n - 1, rev(downCol))
    // Down <- Front
    setCol(state[4], n, 0, frontCol)
    // Front <- Up
    setCol(state[1], n, 0, upCol)
  }
}

function applyULike(state: CubeState, n: number, prime: boolean): void {
  const turns = prime ? 3 : 1
  for (let t = 0; t < turns; t++) {
    state[5] = rotateFaceCW(state[5], n)
    const frontRow = getRow(state[1], n, 0)
    const rightRow = getRow(state[3], n, 0)
    const backRow = getRow(state[6], n, 0)
    const leftRow = getRow(state[2], n, 0)
    setRow(state[1], n, 0, rightRow)
    setRow(state[3], n, 0, backRow)
    setRow(state[6], n, 0, leftRow)
    setRow(state[2], n, 0, frontRow)
  }
}

function applyDLike(state: CubeState, n: number, prime: boolean): void {
  const turns = prime ? 3 : 1
  for (let t = 0; t < turns; t++) {
    state[4] = rotateFaceCW(state[4], n)
    const frontRow = getRow(state[1], n, n - 1)
    const leftRow = getRow(state[2], n, n - 1)
    const backRow = getRow(state[6], n, n - 1)
    const rightRow = getRow(state[3], n, n - 1)
    setRow(state[1], n, n - 1, leftRow)
    setRow(state[2], n, n - 1, backRow)
    setRow(state[6], n, n - 1, rightRow)
    setRow(state[3], n, n - 1, frontRow)
  }
}

function applyFLike(state: CubeState, n: number, prime: boolean): void {
  const turns = prime ? 3 : 1
  for (let t = 0; t < turns; t++) {
    state[1] = rotateFaceCW(state[1], n)
    const upRow = getRow(state[5], n, n - 1)
    const rightCol = getCol(state[3], n, 0)
    const downRow = getRow(state[4], n, 0)
    const leftCol = getCol(state[2], n, n - 1)
    // Up -> Right
    setCol(state[3], n, 0, upRow)
    // Right -> Down (reversed)
    setRow(state[4], n, 0, rev(rightCol))
    // Down -> Left
    setCol(state[2], n, n - 1, downRow)
    // Left -> Up (reversed)
    setRow(state[5], n, n - 1, rev(leftCol))
  }
}

function applyBLike(state: CubeState, n: number, prime: boolean): void {
  const turns = prime ? 3 : 1
  for (let t = 0; t < turns; t++) {
    state[6] = rotateFaceCW(state[6], n)
    const upRow = getRow(state[5], n, 0)
    const leftCol = getCol(state[2], n, 0)
    const downRow = getRow(state[4], n, n - 1)
    const rightCol = getCol(state[3], n, n - 1)
    // Up -> Left
    setCol(state[2], n, 0, rev(upRow))
    // Left -> Down
    setRow(state[4], n, n - 1, leftCol)
    // Down -> Right (reversed)
    setCol(state[3], n, n - 1, rev(downRow))
    // Right -> Up
    setRow(state[5], n, 0, rightCol)
  }
}

export type MoveToken = "R" | "U" | "R'" | "U'" | "F" | "F'" | "r" | "D" | "D'" | "L" | "B" | "B'" | "r'" | "L'"

export function applyMove(state: CubeState, move: MoveToken, size: GridSize): CubeState {
  const next = cloneCube(state)
  switch (move) {
    case 'R': applyRLike(next, size, 0, false); break
    case "R'": applyRLike(next, size, 0, true); break
    case 'r': applyRLike(next, size, Math.min(1, size - 1), false); break
    case "r'": applyRLike(next, size, Math.min(1, size - 1), true); break
    case 'L': applyLLike(next, size, false); break
    case "L'": applyLLike(next, size, true); break
    case 'U': applyULike(next, size, false); break
    case "U'": applyULike(next, size, true); break
    case 'D': applyDLike(next, size, false); break
    case "D'": applyDLike(next, size, true); break
    case 'F': applyFLike(next, size, false); break
    case "F'": applyFLike(next, size, true); break
    case 'B': applyBLike(next, size, false); break
    case "B'": applyBLike(next, size, true); break
    default: break
  }
  return next
}

export function applyMoves(state: CubeState, moves: MoveToken[], size: GridSize): CubeState {
  return moves.reduce((s, m) => applyMove(s, m, size), state)
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

