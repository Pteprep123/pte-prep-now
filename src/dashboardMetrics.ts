/**
 * Dashboard metrics derived from local practice data (attempts + task completion).
 * Not official PTE scores — visual “prep progress” like course dashboards.
 */

import { countCompleted, type ExamKey } from './taskProgress.ts'
import { getSpeakingItems, type SpeakingTaskType } from './speakingData.ts'
import { getWritingItems, type WritingTaskType } from './writingData.ts'

export type AttemptLite = { kind: string; at: number; textLen: number }

export type EnablingSkill = { key: string; label: string; stars: number; scoreLabel: string }

export type TaskBar = { id: string; label: string; pct: number; icon: string }

export type MockBarRow = { label: string; speaking: number; writing: number; reading: number; listening: number }

export type DashboardMetrics = {
  labels7d: string[]
  trend: Record<'speaking' | 'writing' | 'reading' | 'listening', number[]>
  trendDeltaPct: Record<'speaking' | 'writing' | 'reading' | 'listening', number>
  trendDeltaUp: Record<'speaking' | 'writing' | 'reading' | 'listening', boolean>
  enabling: EnablingSkill[]
  overallScore: number
  mockBars: MockBarRow[]
  speakingTasks: TaskBar[]
  writingTasks: TaskBar[]
  programLabel: string
  totalAttempts: number
}

const DAY = 86400000

function scoreFromDailyAttempts(n: number): number {
  if (n <= 0) return 0
  return Math.min(90, 28 + n * 13)
}

function pctChange(first: number, last: number): { pct: number; up: boolean } {
  if (first <= 0 && last <= 0) return { pct: 0, up: true }
  if (first <= 0) return { pct: 100, up: true }
  const raw = Math.round(((last - first) / first) * 100)
  return { pct: Math.min(999, Math.abs(raw)), up: raw >= 0 }
}

function starsFrom(v: number): number {
  return Math.max(1, Math.min(5, Math.round(v)))
}

export function buildDashboardMetrics(attempts: AttemptLite[], exam: ExamKey): DashboardMetrics {
  const now = Date.now()
  const labels7d: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * DAY)
    labels7d.push(d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }))
  }

  const kinds = ['speaking', 'writing', 'reading', 'listening'] as const
  const trend = {
    speaking: [] as number[],
    writing: [] as number[],
    reading: [] as number[],
    listening: [] as number[],
  }

  for (let i = 6; i >= 0; i--) {
    const day = new Date(now - i * DAY)
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime()
    const dayEnd = dayStart + DAY
    for (const k of kinds) {
      const n = attempts.filter((a) => a.kind === k && a.at >= dayStart && a.at < dayEnd).length
      trend[k].push(scoreFromDailyAttempts(n))
    }
  }

  const trendDeltaPct = {} as DashboardMetrics['trendDeltaPct']
  const trendDeltaUp = {} as DashboardMetrics['trendDeltaUp']
  for (const k of kinds) {
    const arr = trend[k]
    const { pct, up } = pctChange(arr[0] || 0, arr[arr.length - 1] || 0)
    trendDeltaPct[k] = pct
    trendDeltaUp[k] = up
  }

  const total = attempts.length
  const avgLen = total ? attempts.reduce((s, a) => s + a.textLen, 0) / total : 0
  const sp = attempts.filter((a) => a.kind === 'speaking').length
  const wr = attempts.filter((a) => a.kind === 'writing').length
  const rd = attempts.filter((a) => a.kind === 'reading').length
  const ls = attempts.filter((a) => a.kind === 'listening').length
  const maxK = Math.max(sp, wr, rd, ls, 1)

  const g = starsFrom(2.8 + (wr / maxK) * 2 + Math.min(1.5, avgLen / 400))
  const spel = starsFrom(3 + (wr / maxK) * 1.8)
  const oral = starsFrom(2.5 + (sp / maxK) * 2.2)
  const pron = starsFrom(2.4 + (sp / maxK) * 2)
  const cont = starsFrom(2.6 + (total / Math.max(maxK * 4, 8)) * 1.8)
  const voc = starsFrom(2.7 + (rd / maxK) * 1.2 + (ls / maxK) * 1.2)

  const enabling: EnablingSkill[] = [
    { key: 'grammar', label: 'Grammar', stars: g, scoreLabel: `${g}/5` },
    { key: 'spelling', label: 'Spelling', stars: spel, scoreLabel: `${spel}/5` },
    { key: 'oral', label: 'Oral fluency', stars: oral, scoreLabel: `${oral}/5` },
    { key: 'pron', label: 'Pronunciation', stars: pron, scoreLabel: `${pron}/5` },
    { key: 'content', label: 'Content', stars: cont, scoreLabel: `${cont}/5` },
    { key: 'vocab', label: 'Vocab', stars: voc, scoreLabel: `${voc}/5` },
  ]

  const speakingItems = getSpeakingItems(exam)
  const speakingTypes: SpeakingTaskType[] = ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'answer_short_question']

  const labelMap: Record<string, string> = {
    read_aloud: 'Read aloud',
    repeat_sentence: 'Repeat sentence',
    describe_image: 'Describe image',
    respond_to_situation: 'Respond to situation',
    retell_lecture: 'Re-tell lecture',
    answer_short_question: 'Answer short question',
  }
  const iconMap: Record<string, string> = {
    read_aloud: '🎤',
    repeat_sentence: '🔊',
    describe_image: '🖼️',
    respond_to_situation: '💬',
    retell_lecture: '📝',
    answer_short_question: '❓',
  }

  const speakingTasks: TaskBar[] = speakingTypes.map((tt) => {
    const totalT = speakingItems.filter((i) => i.type === tt).length
    const done = countCompleted(exam, 'speaking', tt)
    const pct = totalT ? Math.round((100 * done) / totalT) : 0
    return { id: tt, label: labelMap[tt] || tt, pct, icon: iconMap[tt] || '▪' }
  })

  const writingTypes: string[] = ['summarize_written_text', 'write_email']
  const wLabel: Record<string, string> = {
    summarize_written_text: 'Summarize written text',
    write_email: 'Write email',
    write_essay: 'Write essay',
  }
  const wIcon: Record<string, string> = {
    summarize_written_text: '📄',
    write_email: '✉️',
    write_essay: '✍️',
  }

  const writingTasks: TaskBar[] = writingTypes.map((tt) => {
    const totalT = getWritingItems(tt as WritingTaskType).length
    const done = countCompleted(exam, 'writing', tt)
    const pct = totalT ? Math.round((100 * done) / totalT) : 0
    return { id: tt, label: wLabel[tt] || tt, pct, icon: wIcon[tt] || '▪' }
  })

  const taskPcts = [...speakingTasks.map((t) => t.pct), ...writingTasks.map((t) => t.pct)]
  const avgTaskPct = taskPcts.length ? taskPcts.reduce((a, b) => a + b, 0) / taskPcts.length : 0
  const lastDayAvg = kinds.reduce((s, k) => s + (trend[k][6] || 0), 0) / 4
  const overallScore = Math.round(Math.min(90, avgTaskPct * 0.55 + lastDayAvg * 0.35 + Math.min(15, total * 0.4)))

  const sorted = [...attempts].sort((a, b) => a.at - b.at)
  const mockBars: MockBarRow[] = ['Mock 1', 'Mock 2', 'Mock 3', 'Mock 4'].map((label, i) => {
    const n = sorted.length
    const start = n ? Math.floor((i * n) / 4) : 0
    const end = n ? Math.floor(((i + 1) * n) / 4) : 0
    const chunk = n ? sorted.slice(start, Math.max(start + 1, end)) : []
    const byKind = (kind: (typeof kinds)[number]) => {
      const c = chunk.filter((a) => a.kind === kind).length
      return chunk.length ? Math.min(90, 22 + c * 16) : 0
    }
    return {
      label,
      speaking: byKind('speaking'),
      writing: byKind('writing'),
      reading: byKind('reading'),
      listening: byKind('listening'),
    }
  })

  // If almost no data, show gentle demo curve so charts aren’t empty
  if (total < 3) {
    for (const k of kinds) {
      if (trend[k].every((v) => v === 0)) {
        trend[k] = [35, 38, 36, 42, 45, 48, 50].map((x) => Math.min(90, x + (k === 'speaking' ? 8 : k === 'writing' ? 4 : 0)))
      }
    }
    if (mockBars.every((m) => m.speaking + m.writing + m.reading + m.listening === 0)) {
      mockBars[0] = { label: 'Mock 1', speaking: 52, writing: 48, reading: 55, listening: 50 }
      mockBars[1] = { label: 'Mock 2', speaking: 58, writing: 55, reading: 52, listening: 54 }
      mockBars[2] = { label: 'Mock 3', speaking: 62, writing: 60, reading: 58, listening: 56 }
      mockBars[3] = { label: 'Mock 4', speaking: 68, writing: 64, reading: 62, listening: 60 }
    }
  }

  return {
    labels7d,
    trend,
    trendDeltaPct,
    trendDeltaUp,
    enabling,
    overallScore,
    mockBars,
    speakingTasks,
    writingTasks,
    programLabel: 'PTE Core',
    totalAttempts: total,
  }
}
