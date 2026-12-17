import { SCRAMBLE_MOVES, type ScrambleMove } from './types'

function rand(max: number): number {
  return Math.floor(Math.random() * max)
}

function base(move: ScrambleMove): string {
  return move.replace("'", '').toLowerCase()
}

export function generateScramble(length: number): ScrambleMove[] {
  const clamped = Math.max(5, Math.min(50, length))
  const result: ScrambleMove[] = []
  while (result.length < clamped) {
    const next = SCRAMBLE_MOVES[rand(SCRAMBLE_MOVES.length)]
    const last = result[result.length - 1]
    // avoid immediate same-face inverse spam (e.g. R R' or r r')
    if (last && base(last) === base(next)) continue
    result.push(next)
  }
  return result
}
