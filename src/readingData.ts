/**
 * PTE Reading Practice – 1000 unique items for Practice page.
 * Task types match PTE Core / Academic style (MC, reorder, fill blanks) like common prep platforms.
 * Content is original practice material—not copied from third-party question banks.
 */

import { READING_ITEMS_EXTRA } from './readingDataExtra.ts'

export type ReadingTaskType =
  | 'multiple_choice_single'
  | 'multiple_choice_multiple'
  | 'reorder_paragraphs'
  | 'fill_blanks_reading'
  | 'fill_blanks_rw'

export interface ReadingItem {
  type: ReadingTaskType
  prompt: string
  text: string
  modelAnswer: string
  /** For MC: options like "A) X  B) Y  C) Z  D) W" */
  options?: string
  isPrediction?: boolean
}

export function getReadingItems(_examType: 'core' | 'academic'): ReadingItem[] {
  return READING_ITEMS_EXTRA
}

export function getReadingCount(examType?: 'core' | 'academic'): number {
  return getReadingItems(examType || 'core').length
}

export function getReadingItemsByType(
  examType: 'core' | 'academic',
  taskType?: ReadingTaskType
): ReadingItem[] {
  const all = getReadingItems(examType)
  return taskType ? all.filter((i) => i.type === taskType) : all
}
