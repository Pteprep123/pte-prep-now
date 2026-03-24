/**
 * PTE Listening Practice – 1000 unique items for Practice page.
 * Summarize spoken text, MC single/multiple, fill blanks, write from dictation.
 */

import { LISTENING_ITEMS_EXTRA } from './listeningDataExtra.ts'

export type ListeningTaskType =
  | 'summarize_spoken_text'
  | 'multiple_choice_single'
  | 'multiple_choice_multiple'
  | 'fill_blanks_listening'
  | 'write_from_dictation'

export interface ListeningItem {
  type: ListeningTaskType
  prompt: string
  modelAnswer: string
  audioText: string
  isPrediction?: boolean
}

export function getListeningItems(_examType: 'core' | 'academic'): ListeningItem[] {
  return LISTENING_ITEMS_EXTRA
}

export function getListeningCount(examType?: 'core' | 'academic'): number {
  return getListeningItems(examType || 'core').length
}

export function getListeningItemsByType(
  examType: 'core' | 'academic',
  taskType?: ListeningTaskType
): ListeningItem[] {
  const all = getListeningItems(examType)
  return taskType ? all.filter((i) => i.type === taskType) : all
}
