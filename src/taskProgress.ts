/**
 * Per-task-type completion progress (like mobile PTE apps: X / total, New, Prediction).
 * Stored in localStorage by exam mode (core / academic).
 */

export type ExamKey = 'core' | 'academic'

const STORAGE_KEY = 'pte_task_progress_v2'

/** skill -> taskType -> set of completed item indices (0-based within that task type list) */
export type ProgressRoot = Record<
  ExamKey,
  {
    speaking: Record<string, number[]>
    writing: Record<string, number[]>
    reading: Record<string, number[]>
    listening: Record<string, number[]>
  }
>

const emptyBranch = () => ({
  speaking: {} as Record<string, number[]>,
  writing: {} as Record<string, number[]>,
  reading: {} as Record<string, number[]>,
  listening: {} as Record<string, number[]>,
})

function defaultProgress(): ProgressRoot {
  return { core: emptyBranch(), academic: emptyBranch() }
}

export function loadProgress(): ProgressRoot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress()
    const p = JSON.parse(raw) as ProgressRoot
    if (!p?.core || !p?.academic) return defaultProgress()
    if (!p.core.reading) p.core.reading = {}
    if (!p.core.listening) p.core.listening = {}
    if (!p.academic.reading) p.academic.reading = {}
    if (!p.academic.listening) p.academic.listening = {}
    return p
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(root: ProgressRoot): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(root))
}

export function getCompletedSet(
  exam: ExamKey,
  skill: 'speaking' | 'writing' | 'reading' | 'listening',
  taskType: string
): Set<number> {
  const root = loadProgress()
  const arr = root[exam][skill][taskType] ?? []
  return new Set(arr.filter((n) => typeof n === 'number' && n >= 0))
}

export function markItemComplete(
  exam: ExamKey,
  skill: 'speaking' | 'writing' | 'reading' | 'listening',
  taskType: string,
  itemIndex: number
): void {
  if (itemIndex < 0) return
  const root = loadProgress()
  const branch = root[exam][skill]
  if (!branch[taskType]) branch[taskType] = []
  if (!branch[taskType].includes(itemIndex)) {
    branch[taskType].push(itemIndex)
    branch[taskType].sort((a, b) => a - b)
  }
  saveProgress(root)
}

export function countCompleted(
  exam: ExamKey,
  skill: 'speaking' | 'writing' | 'reading' | 'listening',
  taskType: string
): number {
  return getCompletedSet(exam, skill, taskType).size
}

export function clearAllTaskProgress(): void {
  localStorage.removeItem(STORAGE_KEY)
}
