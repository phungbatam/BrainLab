import { create } from 'zustand'
import { createEmptyCube, createSolvedCube, cloneCube, randomFillCube, scoreCube, countFilled, applyMoves, applyMove } from '../logic/cube'
import { generateScramble } from '../logic/scramble'
import { FACE_IDS, PALETTE, type ColorKey, type CubeState, type FaceId, type GridSize, type RubikConfig, type RubikPhase, type ScoreResult, type ScrambleMove, type RubikHistoryEntry } from '../logic/types'

export type HiddenMask = Record<FaceId, boolean[]>

const HISTORY_KEY = 'rubik-memory-history-v1'

function loadHistory(): RubikHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) as RubikHistoryEntry[] : []
  } catch {
    return []
  }
}

function saveHistory(history: RubikHistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)))
  } catch {
    // The game remains usable if browser storage is unavailable.
  }
}

function createHiddenMask(size: GridSize, mode: RubikConfig['hiddenMode'], faces: FaceId[]): HiddenMask {
  const mask = {} as HiddenMask
  for (const face of FACE_IDS) mask[face] = Array(size * size).fill(false)

  if (mode === 'faces') {
    for (const face of faces) mask[face] = Array(size * size).fill(true)
    return mask
  }

  const percent = mode === 'all' ? 100 : Number(mode)
  for (const face of FACE_IDS) {
    const count = Math.max(0, Math.round((size * size * percent) / 100))
    const indices = Array.from({ length: size * size }, (_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indices[i], indices[j]] = [indices[j], indices[i]]
    }
    indices.slice(0, count).forEach((i) => { mask[face][i] = true })
  }
  return mask
}

export function countHidden(mask: HiddenMask): number {
  return FACE_IDS.reduce((sum, face) => sum + mask[face].filter(Boolean).length, 0)
}

export function mergeVisibleAnswer(target: CubeState, answer: CubeState, mask: HiddenMask): CubeState {
  const result = cloneCube(answer)
  for (const face of FACE_IDS) {
    result[face] = answer[face].map((value, i) => mask[face][i] ? value : target[face][i])
  }
  return result
}

export interface RubikStore {
  config: RubikConfig
  phase: RubikPhase
  targetCube: CubeState
  answerCube: CubeState
  selectedColor: ColorKey
  scramble: ScrambleMove[]
  score: ScoreResult | null
  lastRunAt: number | null
  history: RubikHistoryEntry[]
  hiddenMask: HiddenMask
  playbackIndex: number
  playbackCube: CubeState
  playbackStates: CubeState[]

  setConfig: (patch: Partial<RubikConfig>) => void
  setSelectedColor: (c: ColorKey) => void
  startMemorize: () => void
  hideAndRecall: () => void
  paintCell: (face: FaceId, index: number) => void
  setAnswerCube: (cube: CubeState) => void
  submit: () => void
  resetToSetup: () => void
  fillSample: () => void
  clearAnswer: () => void
  clearHistory: () => void
  setPlaybackIndex: (index: number) => void
}

const defaultConfig: RubikConfig = {
  size: 3,
  mode: 'flow-b',
  memorizeSeconds: 30,
  scrambleLength: 15,
  hiddenMode: 'all',
  hiddenFaces: [1, 2, 3, 4, 5, 6],
}

function makeTarget(config: RubikConfig): { target: CubeState; scramble: ScrambleMove[] } {
  const solved = createSolvedCube(config.size)
  if (config.mode === 'flow-b') {
    const scramble = generateScramble(config.scrambleLength)
    return { target: applyMoves(solved, scramble, config.size), scramble }
  }
  // Flow A: start from solved (user can paint their own pattern before starting in setup)
  return { target: solved, scramble: [] }
}

export const useRubikStore = create<RubikStore>((set, get) => ({
  config: defaultConfig,
  phase: 'setup',
  targetCube: createSolvedCube(defaultConfig.size),
  answerCube: createEmptyCube(defaultConfig.size),
  selectedColor: 'W',
  scramble: [],
  score: null,
  lastRunAt: null,
  history: loadHistory(),
  hiddenMask: createHiddenMask(defaultConfig.size, defaultConfig.hiddenMode, defaultConfig.hiddenFaces),
  playbackIndex: 0,
  playbackCube: createSolvedCube(defaultConfig.size),
  playbackStates: [createSolvedCube(defaultConfig.size)],

  setConfig: (patch) => {
    const next = { ...get().config, ...patch }
    if (patch.mode && patch.mode !== get().config.mode) {
      set({
        config: next,
        phase: 'setup',
        targetCube: createSolvedCube(next.size),
        answerCube: createEmptyCube(next.size),
        scramble: [],
        score: null,
        hiddenMask: createHiddenMask(next.size, next.hiddenMode, next.hiddenFaces),
        playbackIndex: 0,
        playbackCube: createSolvedCube(next.size),
      })
      return
    }
    if (patch.size && patch.size !== get().config.size) {
      set({
        config: next,
        phase: 'setup',
        targetCube: createSolvedCube(next.size),
        answerCube: createEmptyCube(next.size),
        scramble: [],
        score: null,
        hiddenMask: createHiddenMask(next.size, next.hiddenMode, next.hiddenFaces),
        playbackIndex: 0,
        playbackCube: createSolvedCube(next.size),
      })
      return
    }
    set({
      config: next,
      hiddenMask: createHiddenMask(next.size, next.hiddenMode, next.hiddenFaces),
    })
  },

  setSelectedColor: (c) => set({ selectedColor: c }),

  startMemorize: () => {
    const { config, phase, targetCube } = get()
    const hiddenMask = createHiddenMask(config.size, config.hiddenMode, config.hiddenFaces)
    if (config.mode === 'flow-b') {
      const { target, scramble } = makeTarget(config)
      let playbackCube = createSolvedCube(config.size)
      const playbackStates = [cloneCube(playbackCube)]
      for (const move of scramble) {
        playbackCube = applyMove(playbackCube, move, config.size)
        playbackStates.push(cloneCube(playbackCube))
      }
      set({
        phase: 'memorize',
        targetCube: target,
        answerCube: createEmptyCube(config.size),
        scramble,
        score: null,
        lastRunAt: Date.now(),
        hiddenMask,
        playbackIndex: 0,
        playbackCube: playbackStates[0],
        playbackStates,
      })
      return
    }
    // Flow A: use the cube the user painted in setup as the target.
    // If the user left it as solved/untouched that's fine too.
    const base = phase === 'setup' ? cloneCube(targetCube) : cloneCube(targetCube)
    set({
      phase: 'memorize',
      targetCube: base,
      answerCube: createEmptyCube(config.size),
      scramble: [],
      score: null,
      lastRunAt: Date.now(),
      hiddenMask,
      playbackIndex: 0,
      playbackCube: cloneCube(base),
      playbackStates: [cloneCube(base)],
    })
  },

  hideAndRecall: () => {
    const { phase, targetCube, hiddenMask } = get()
    if (phase !== 'memorize') return
    const answer = createEmptyCube(get().config.size)
    set({
      phase: 'recall',
      answerCube: mergeVisibleAnswer(targetCube, answer, hiddenMask),
    })
  },

  paintCell: (face, index) => {
    const { phase, selectedColor, targetCube, answerCube, config } = get()
    if (phase === 'setup') {
      const next = cloneCube(targetCube)
      next[face] = [...next[face]]
      next[face][index] = selectedColor
      set({ targetCube: next })
      return
    }
    if (phase === 'recall') {
      if (!get().hiddenMask[face][index]) return
      const next = cloneCube(answerCube)
      next[face] = [...next[face]]
      next[face][index] = selectedColor
      set({ answerCube: next })
      return
    }
  },

  setAnswerCube: (cube) => set({ answerCube: cube }),

  submit: () => {
    const { targetCube, answerCube, config, hiddenMask, history } = get()
    const mergedAnswer = mergeVisibleAnswer(targetCube, answerCube, hiddenMask)
    const total = countHidden(hiddenMask)
    let correct = 0
    for (const face of FACE_IDS) {
      for (let i = 0; i < config.size * config.size; i++) {
        if (hiddenMask[face][i] && targetCube[face][i] === mergedAnswer[face][i]) correct++
      }
    }
    const wrong = total - correct
    const score: ScoreResult = {
      correct,
      wrong,
      total,
      percent: total === 0 ? 100 : Math.round((correct / total) * 100),
    }
    const entry: RubikHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      playedAt: Date.now(),
      size: config.size,
      mode: config.mode,
      scrambleLength: config.mode === 'flow-b' ? config.scrambleLength : 0,
      percent: score.percent,
      correct: score.correct,
      wrong: score.wrong,
      total: score.total,
    }
    const nextHistory = [entry, ...history].slice(0, 50)
    saveHistory(nextHistory)
    set({ score, phase: 'result', answerCube: mergedAnswer, history: nextHistory })
  },

  resetToSetup: () => {
    const { config } = get()
    set({
      phase: 'setup',
      targetCube: createSolvedCube(config.size),
      answerCube: createEmptyCube(config.size),
      scramble: [],
      score: null,
      hiddenMask: createHiddenMask(config.size, config.hiddenMode, config.hiddenFaces),
      playbackIndex: 0,
      playbackCube: createSolvedCube(config.size),
      playbackStates: [createSolvedCube(config.size)],
    })
  },

  fillSample: () => {
    const { phase, config, targetCube } = get()
    if (phase === 'setup') {
      // for flow A, make a sample pattern to memorize
      set({ targetCube: randomFillCube(config.size, PALETTE) })
      return
    }
    if (phase === 'recall') {
      // helper for quick testing: partially/random fill answer
      const current = cloneCube(get().answerCube)
      // fill only empty cells to be gentle
      for (const f of (Object.keys(current) as unknown as FaceId[])) {
        current[f] = current[f].map((v) => (v === null ? PALETTE[Math.floor(Math.random() * PALETTE.length)] : v))
      }
      set({ answerCube: current })
    }
  },

  clearAnswer: () => {
    const { config, phase } = get()
    if (phase === 'setup') {
      set({ targetCube: createSolvedCube(config.size) })
    } else if (phase === 'recall') {
      const { targetCube, hiddenMask } = get()
      set({ answerCube: mergeVisibleAnswer(targetCube, createEmptyCube(config.size), hiddenMask) })
    }
  },
  clearHistory: () => {
    saveHistory([])
    set({ history: [] })
  },
  setPlaybackIndex: (index) => {
    const { playbackStates } = get()
    if (playbackStates.length === 0) return
    const clamped = Math.max(0, Math.min(playbackStates.length - 1, index))
    set({ playbackIndex: clamped, playbackCube: cloneCube(playbackStates[clamped]) })
  },
}))

export function getFilledCount(cube: CubeState): number {
  return countFilled(cube)
}
