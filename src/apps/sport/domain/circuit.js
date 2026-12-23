// Ajoute ou retire des tours pendant une séance, sans toucher au programme.
import { toSegments } from '../programTypes.js'

export const roundSegments = ({ type, blocks }) => blocks.flatMap((block, b) =>
  Array.from({ length: block.rounds }, (_, round) =>
    toSegments({ type, blocks: [{ rounds: 1, steps: block.steps }] }).map(s => ({ ...s, block: b, round }))).flat())

const lastRound = (segments, block) => Math.max(...segments.filter(s => s.block === block).map(s => s.round))

export function addRound(segments, block) {
  const round = lastRound(segments, block)
  const copy = segments.filter(s => s.block === block && s.round === round).map(s => ({ ...s, round: round + 1 }))
  return segments.toSpliced(segments.findLastIndex(s => s.block === block) + 1, 0, ...copy)
}
// Seul un tour pas encore commencé peut être retiré.
export function canRemoveRound(segments, block, index) {
  const round = lastRound(segments, block)
  return round > 0 && segments.findIndex(s => s.block === block && s.round === round) > index
}
export function removeRound(segments, block) {
  const round = lastRound(segments, block)
  return segments.filter(s => s.block !== block || s.round !== round)
}
