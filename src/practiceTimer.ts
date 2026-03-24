/**
 * Practice task timer – real exam time limits with Pause (practice mode).
 * Time limits in seconds, matching PTE Core/Academic format.
 */

export const TASK_TIME_LIMITS: Record<string, number> = {
  // Speaking (seconds)
  read_aloud: 45,
  repeat_sentence: 20,
  describe_image: 40,
  respond_to_situation: 50,
  retell_lecture: 55,
  answer_short_question: 15,
  // Writing
  summarize_written_text: 600,
  write_email: 540,
  write_essay: 1200,
  // Reading
  multiple_choice_single: 120,
  multiple_choice_multiple: 150,
  reorder_paragraphs: 120,
  fill_blanks_reading: 90,
  fill_blanks_rw: 90,
  // Listening
  summarize_spoken_text: 600,
  fill_blanks_listening: 45,
  write_from_dictation: 30,
}

export function getTaskTimeLimit(taskType: string): number {
  return TASK_TIME_LIMITS[taskType] ?? 120
}

export function formatPracticeTime(sec: number): string {
  if (sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `0:${s.toString().padStart(2, '0')}`
}
