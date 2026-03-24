/**
 * Generates 1000+ unique mock tests by sampling from question banks.
 * Uses test number as seed for deterministic, repeatable tests.
 */

import type { MockTask, TestSection } from './mockTest.ts'
import { getSpeakingItems } from './speakingData.ts'
import { getWritingItems } from './writingData.ts'
import { getReadingItems } from './readingData.ts'
import { getListeningItems } from './listeningData.ts'
import type { SpeakingItem } from './speakingData.ts'
import type { WritingItem } from './writingData.ts'
import type { ReadingItem } from './readingData.ts'
import type { ListeningItem } from './listeningData.ts'

const MOCK_TYPE_LABELS: Record<string, string> = {
  read_aloud: 'Read aloud',
  repeat_sentence: 'Repeat sentence',
  describe_image: 'Describe image',
  respond_to_situation: 'Respond to a situation',
  retell_lecture: 'Re-tell lecture',
  answer_short_question: 'Answer short question',
  summarize_written_text: 'Summarize written text',
  write_email: 'Write email',
  multiple_choice_single: 'Multiple choice',
  multiple_choice_multiple: 'Multiple choice',
  reorder_paragraphs: 'Reorder paragraphs',
  fill_blanks_reading: 'Fill in the blanks',
  fill_blanks_rw: 'Fill in the blanks',
  summarize_spoken_text: 'Summarize spoken text',
  fill_blanks_listening: 'Fill in blanks',
  write_from_dictation: 'Write from dictation',
}

/** Deterministic index from seed - avoids same item in one test */
function pickIndex(seed: number, poolSize: number, slot: number): number {
  if (poolSize <= 0) return 0
  const h = (seed * 31 + slot * 17) % 100003
  return Math.abs(h) % poolSize
}

function toMockTask(
  id: string,
  type: string,
  prompt: string,
  opts: { wordLimit?: { min: number; max: number }; audioText?: string; options?: string[] }
): MockTask {
  const label = MOCK_TYPE_LABELS[type] || type
  return {
    id,
    type: label,
    prompt,
    wordLimit: opts.wordLimit,
    audioText: opts.audioText,
    options: opts.options,
  }
}

// SW order: Read aloud, Repeat sentence, Describe image, Respond/Retell, ASQ, SWT, Write email
const SW_SLOTS = [
  { type: 'read_aloud', wordLimit: { min: 40, max: 80 } },
  { type: 'repeat_sentence', wordLimit: { min: 5, max: 15 } },
  { type: 'describe_image', wordLimit: { min: 40, max: 80 } },
  { type: 'respond_to_situation', wordLimit: { min: 30, max: 80 } }, // or retell_lecture
  { type: 'answer_short_question', wordLimit: { min: 1, max: 5 } },
  { type: 'summarize_written_text', wordLimit: { min: 25, max: 50 } },
  { type: 'write_email', wordLimit: { min: 50, max: 150 } },
]

export function generateMockTest(testNumber: number): Record<Exclude<TestSection, 'intro' | 'results'>, MockTask[]> {
  const seed = testNumber
  const speaking = getSpeakingItems('core')
  const writing = getWritingItems()
  const reading = getReadingItems('core')
  const listening = getListeningItems('core')

  const sw: MockTask[] = []

  // Slots 0–4: Speaking
  const speakSlots = SW_SLOTS.slice(0, 5)
  speakSlots.forEach((slot, i) => {
    let pool = speaking.filter((x) => x.type === slot.type) as SpeakingItem[]
    if (pool.length === 0 && slot.type === 'respond_to_situation') {
      pool = speaking.filter((x) => x.type === 'retell_lecture') as SpeakingItem[]
    }
    if (pool.length === 0) return
    const idx = pickIndex(seed, pool.length, i)
    const item = pool[idx]!
    let prompt = item.prompt
    if (item.type === 'read_aloud') {
      prompt = `Read the following text aloud:\n\n"${item.modelAnswer}"`
    } else if (item.type === 'repeat_sentence' && item.audioText) {
      prompt = `Listen and repeat: "${item.audioText}"`
    } else if (item.type === 'describe_image') {
      prompt = `${item.prompt} (Describe the main points and trends. In the real exam you see the chart.)`
    }
    sw.push(
      toMockTask(`g${seed}sw${i + 1}`, item.type, prompt, {
        wordLimit: slot.wordLimit,
        audioText: item.audioText || (item.type === 'repeat_sentence' ? item.modelAnswer : undefined),
      })
    )
  })

  // Slots 5–6: Writing (SWT, Write email)
  const swt = writing.filter((x) => x.type === 'summarize_written_text') as WritingItem[]
  const we = writing.filter((x) => x.type === 'write_email') as WritingItem[]
  if (swt.length > 0) {
    const idx = pickIndex(seed, swt.length, 10)
    const w = swt[idx]!
    const src = w.sourceText || w.prompt
    sw.push(
      toMockTask(`g${seed}sw6`, 'summarize_written_text', `Summarize in one sentence (25–50 words): "${src}"`, {
        wordLimit: w.wordLimit,
      })
    )
  }
  if (we.length > 0) {
    const idx = pickIndex(seed, we.length, 11)
    const w = we[idx]!
    const src = w.sourceText || w.prompt
    sw.push(toMockTask(`g${seed}sw7`, 'write_email', src, { wordLimit: w.wordLimit }))
  }

  const readingTasks: MockTask[] = []
  const rTypes = ['fill_blanks_reading', 'multiple_choice_single', 'reorder_paragraphs'] as const
  rTypes.forEach((rt, i) => {
    const pool = reading.filter((x) => x.type === rt) as ReadingItem[]
    if (pool.length === 0) return
    const idx = pickIndex(seed, pool.length, 20 + i)
    const r = pool[idx]!
    const prompt = r.text ? `${r.text}\n\n${r.prompt}` : r.prompt
    readingTasks.push(
      toMockTask(`g${seed}r${i + 1}`, r.type, prompt, {
        wordLimit: { min: 1, max: 10 },
        options: r.options ? [r.options] : undefined,
      })
    )
  })

  const listeningTasks: MockTask[] = []
  const sst = listening.filter((x) => x.type === 'summarize_spoken_text') as ListeningItem[]
  const wfd = listening.filter((x) => x.type === 'write_from_dictation') as ListeningItem[]
  if (sst.length > 0) {
    const idx = pickIndex(seed, sst.length, 30)
    const l = sst[idx]!
    listeningTasks.push(
      toMockTask(`g${seed}l1`, 'summarize_spoken_text', 'Listen and summarize in 50-70 words. Click Play.', {
        wordLimit: { min: 50, max: 70 },
        audioText: l.audioText,
      })
    )
  }
  for (let i = 0; i < 2; i++) {
    if (wfd.length > 0) {
      const idx = pickIndex(seed, wfd.length, 31 + i)
      const l = wfd[idx]!
      listeningTasks.push(
        toMockTask(`g${seed}l${2 + i}`, 'write_from_dictation', 'Listen and type exactly. Click Play.', {
          wordLimit: { min: 6, max: 15 },
          audioText: l.audioText,
        })
      )
    }
  }

  return {
    sw,
    reading: readingTasks,
    listening: listeningTasks,
  }
}
