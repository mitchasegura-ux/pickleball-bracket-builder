import { create } from 'zustand'
import { generateSchedule } from '../lib/scheduler'

const useStore = create((set, get) => ({
  config: null,
  schedule: null,
  courtNames: [],
  bracketName: '',
  bracketDate: '',

  generate(config) {
    const schedule = generateSchedule(config)
    set({ config, schedule, courtNames: config.courtNames })
  },

  reset() {
    set({ config: null, schedule: null, bracketName: '', bracketDate: '' })
  },

  updateMetadata(name, date) {
    set({ bracketName: name, bracketDate: date })
  },

  swapPlayers(srcId, dstId) {
    // IDs are "r{round}-c{court}-t{team}-p{player}"
    const parse = id => {
      const [r, c, t, p] = id.split('-').map(s => parseInt(s.slice(1)))
      return { r, c, t, p }
    }
    const src = parse(srcId)
    const dst = parse(dstId)
    if (srcId === dstId) return

    set(state => {
      const schedule = state.schedule.map(round => ({
        ...round,
        matches: round.matches.map(m => ({
          ...m,
          teams: m.teams.map(t => [...t]),
        })),
      }))

      const srcMatch = schedule[src.r].matches[src.c]
      const dstMatch = schedule[dst.r].matches[dst.c]

      const srcPlayer = srcMatch.teams[src.t][src.p]
      const dstPlayer = dstMatch.teams[dst.t][dst.p]

      srcMatch.teams[src.t][src.p] = dstPlayer
      dstMatch.teams[dst.t][dst.p] = srcPlayer

      return { schedule }
    })
  },

  updateMatchCourt(roundIdx, matchIdx, courtName) {
    set(state => {
      const schedule = state.schedule.map((round, ri) => {
        if (ri !== roundIdx) return round
        return {
          ...round,
          matches: round.matches.map((m, mi) =>
            mi === matchIdx ? { ...m, courtName } : m
          ),
        }
      })
      return { schedule }
    })
  },

  loadBracket(state) {
    const { config, schedule, courtNames, bracketName, bracketDate } = state
    set({ config, schedule, courtNames, bracketName, bracketDate })
  },
}))

export default useStore
