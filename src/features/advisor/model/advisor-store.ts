import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ScoreStatus = 'green' | 'yellow' | 'red'

export type DailyScore = {
  date: string
  score: number
  status: ScoreStatus
}

export type AdvisorReport = {
  date: string
  type: 'daily' | 'weekly' | 'monthly'
  score: number
  status: ScoreStatus
  highlights: string[]
  warnings: string[]
  suggestions: string[]
  summary: string
}

type AdvisorState = {
  scores: DailyScore[]
  reports: AdvisorReport[]
  isChecking: boolean
  error: string | null
  addScore: (score: DailyScore) => void
  addReport: (report: AdvisorReport) => void
  setChecking: (checking: boolean) => void
  setError: (error: string | null) => void
  getLatestReport: () => AdvisorReport | null
  getRecentScores: (days: number) => DailyScore[]
}

export const useAdvisorStore = create<AdvisorState>()(
  persist(
    (set, get) => ({
      scores: [],
      reports: [],
      isChecking: false,
      error: null,
      addScore: (score) =>
        set((s) => {
          const existing = s.scores.findIndex((sc) => sc.date === score.date)
          const next = [...s.scores]
          if (existing >= 0) next[existing] = score
          else next.push(score)
          return { scores: next.slice(-90) }
        }),
      addReport: (report) =>
        set((s) => ({ reports: [...s.reports, report].slice(-30) })),
      setChecking: (checking) => set({ isChecking: checking }),
      setError: (error) => set({ error }),
      getLatestReport: () => {
        const reports = get().reports
        return reports.length > 0 ? reports[reports.length - 1] : null
      },
      getRecentScores: (days) => {
        const scores = get().scores
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)
        const cutoffStr = cutoff.toISOString().slice(0, 10)
        return scores.filter((s) => s.date >= cutoffStr)
      },
    }),
    { name: 'be-rich-advisor' },
  ),
)
