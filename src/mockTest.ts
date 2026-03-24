/**
 * PTE Core Mock Test – original + generated from question banks.
 * Tests 1–3: curated sets. Tests 4–1000+: generated from 1000+ question bank.
 */

import { getReadAloudParagraphs } from './speakingData'
import { generateMockTest } from './mockTestGenerator.ts'

export type TestSection = 'intro' | 'sw' | 'reading' | 'listening' | 'results'

export interface MockTask {
  id: string
  type: string
  prompt: string
  wordLimit?: { min: number; max: number }
  audioText?: string
  options?: string[]
}

export const SECTION_TIMES: Record<TestSection, number> = {
  intro: 0,
  sw: 54 * 60,
  reading: 30 * 60,
  listening: 30 * 60,
  results: 0,
}

export const MINI_SECTION_TIMES: Record<TestSection, number> = {
  intro: 0,
  sw: 5 * 60,
  reading: 3 * 60,
  listening: 3 * 60,
  results: 0,
}

const READ_ALOUD_FOR_MOCK = getReadAloudParagraphs(10) // 4–5 line paragraphs for mock tests

const makeSw = (prefix: string, tasks: Omit<MockTask, 'id'>[]): MockTask[] =>
  tasks.map((t, i) => ({ ...t, id: `${prefix}sw${i + 1}` }))
const makeR = (prefix: string, tasks: Omit<MockTask, 'id'>[]): MockTask[] =>
  tasks.map((t, i) => ({ ...t, id: `${prefix}r${i + 1}` }))
const makeL = (prefix: string, tasks: Omit<MockTask, 'id'>[]): MockTask[] =>
  tasks.map((t, i) => ({ ...t, id: `${prefix}l${i + 1}` }))

const MOCK_SETS: Array<Record<Exclude<TestSection, 'intro' | 'results'>, MockTask[]>> = [
  {
    sw: makeSw('1', [
      { type: 'Read aloud', prompt: `Read the following text aloud:\n\n"${READ_ALOUD_FOR_MOCK[0]}"`, wordLimit: { min: 40, max: 80 } },
      { type: 'Repeat sentence', prompt: 'Listen and repeat: "Please submit your application before the end of the month."', audioText: 'Please submit your application before the end of the month.', wordLimit: { min: 5, max: 15 } },
      { type: 'Describe image', prompt: 'Describe: A bar chart shows employment growth in three sectors from 2020 to 2024. Technology sector shows the highest increase.', wordLimit: { min: 40, max: 80 } },
      { type: 'Respond to a situation', prompt: 'Your manager emails: "We need to postpone tomorrow\'s meeting. Can you inform the team and suggest a new time next week?" Respond (type as if speaking, 40 sec).', wordLimit: { min: 30, max: 80 } },
      { type: 'Answer short question', prompt: 'What do we call a person who designs buildings?', wordLimit: { min: 1, max: 5 } },
      { type: 'Summarize written text', prompt: 'Summarize in one sentence (25–50 words for PTE Core): "PTE Core is a computer-based test of everyday English for Canadian immigration and citizenship. The test has three sections: Speaking & Writing, Reading, and Listening. Results are available within 48 hours."', wordLimit: { min: 25, max: 50 } },
      { type: 'Write email', prompt: 'Your colleague is away. Write an email (50–150 words) to your manager asking to cover a client meeting. Use greeting, body, closing.', wordLimit: { min: 50, max: 150 } },
    ]),
    reading: makeR('1', [
      { type: 'Fill in the blanks', prompt: 'The _____ of renewable energy has led to a _____ in carbon emissions.\nOptions: adopt/adoption | reduce/reduction', wordLimit: { min: 2, max: 5 } },
      { type: 'Multiple choice', prompt: '"Libraries have evolved from book repositories to community hubs." The main idea is:\nA) Libraries are outdated  B) Libraries have changed and offer more  C) Books are gone  D) Community hubs replaced books', wordLimit: { min: 1, max: 2 } },
      { type: 'Reorder paragraphs', prompt: 'Put in order:\nA) As a result, many companies now offer flexible work.\nB) Remote work became common during the pandemic.\nC) Technology made this shift possible.\nD) Employees and employers both see benefits.', wordLimit: { min: 4, max: 10 } },
    ]),
    listening: makeL('1', [
      { type: 'Summarize spoken text', prompt: 'Listen and summarize in 50–70 words. Click Play.', audioText: 'Climate change is driven by human activity. Greenhouse gases from industry and transport are the main causes. Scientists recommend reducing fossil fuel use and switching to renewables.', wordLimit: { min: 50, max: 70 } },
      { type: 'Write from dictation', prompt: 'Listen and type exactly. Click Play.', audioText: 'The conference will be held in the main auditorium at three o\'clock.', wordLimit: { min: 8, max: 15 } },
      { type: 'Write from dictation', prompt: 'Listen and type exactly. Click Play.', audioText: 'Students must bring their identification to the exam center.', wordLimit: { min: 6, max: 12 } },
    ]),
  },
  {
    sw: makeSw('2', [
      { type: 'Read aloud', prompt: `Read the following text aloud:\n\n"${READ_ALOUD_FOR_MOCK[1]}"`, wordLimit: { min: 40, max: 80 } },
      { type: 'Repeat sentence', prompt: 'Listen and repeat.', audioText: 'The new policy will take effect from the beginning of next month.', wordLimit: { min: 5, max: 15 } },
      { type: 'Describe image', prompt: 'Describe: A pie chart of workplace communication: email 40%, meetings 30%, chat 20%, other 10%.', wordLimit: { min: 35, max: 70 } },
      { type: 'Respond to a situation', prompt: 'A customer emails: "My order arrived damaged. What can you do?" Type your response (as if speaking).', wordLimit: { min: 25, max: 70 } },
      { type: 'Answer short question', prompt: 'What do we call the study of the weather?', wordLimit: { min: 1, max: 5 } },
      { type: 'Summarize written text', prompt: 'Summarize (25–50 words for PTE Core): "Remote work has grown due to technology. Companies save on office costs. Employees gain flexibility. Many now prefer hybrid models."', wordLimit: { min: 25, max: 50 } },
      { type: 'Write email', prompt: 'Request time off for a medical appointment. Write an email (50–150 words) to your supervisor. Use proper format.', wordLimit: { min: 50, max: 150 } },
    ]),
    reading: makeR('2', [
      { type: 'Multiple choice', prompt: '"Time management is essential for exam success." The main idea:\nA) Exams are hard  B) Planning helps  C) Time is limited  D) Success is random', wordLimit: { min: 1, max: 2 } },
      { type: 'Fill in the blanks', prompt: 'Students are _____ to submit assignments before the _____.\nOptions: require/required | dead/deadline', wordLimit: { min: 2, max: 5 } },
      { type: 'Reorder paragraphs', prompt: 'Put in order:\nA) Digestion begins in the mouth when food is chewed.\nB) Nutrients are absorbed in the small intestine.\nC) The process continues in the stomach.\nD) Waste is eliminated.', wordLimit: { min: 4, max: 10 } },
    ]),
    listening: makeL('2', [
      { type: 'Summarize spoken text', prompt: 'Listen and summarize. Click Play.', audioText: 'Sleep is essential for health. Most adults need seven to eight hours per night. Poor sleep affects mood, memory, and concentration. Keep a regular schedule and avoid screens before bed.', wordLimit: { min: 50, max: 70 } },
      { type: 'Write from dictation', prompt: 'Listen and type. Click Play.', audioText: 'Research shows that regular exercise improves mental health.', wordLimit: { min: 6, max: 12 } },
      { type: 'Write from dictation', prompt: 'Listen and type. Click Play.', audioText: 'All participants must complete the registration form before the deadline.', wordLimit: { min: 6, max: 15 } },
    ]),
  },
  {
    sw: makeSw('3', [
      { type: 'Read aloud', prompt: `Read the following text aloud:\n\n"${READ_ALOUD_FOR_MOCK[2]}"`, wordLimit: { min: 40, max: 80 } },
      { type: 'Repeat sentence', prompt: 'Listen and repeat.', audioText: 'Environmental awareness has increased significantly in recent years.', wordLimit: { min: 5, max: 12 } },
      { type: 'Describe image', prompt: 'Describe: A line graph of online vs in-store sales 2018–2024. Online rises steadily; in-store stays flat.', wordLimit: { min: 35, max: 75 } },
      { type: 'Respond to a situation', prompt: 'Your team member asks: "Can you help me with the report by Friday?" Type your response.', wordLimit: { min: 25, max: 60 } },
      { type: 'Answer short question', prompt: 'Which organ pumps blood around the body?', wordLimit: { min: 1, max: 5 } },
      { type: 'Summarize written text', prompt: 'Summarize (25–50 words for PTE Core): "Libraries now offer e-books, workshops, and study spaces. They remain important for communities. Many provide free internet access."', wordLimit: { min: 25, max: 50 } },
      { type: 'Write email', prompt: 'Thank a colleague who helped you on a project. Write 50–150 words.', wordLimit: { min: 50, max: 150 } },
    ]),
    reading: makeR('3', [
      { type: 'Fill in the blanks', prompt: 'The _____ of the internet has changed how people work.\nOptions: invent/invention/invented', wordLimit: { min: 1, max: 3 } },
      { type: 'Multiple choice', prompt: '"Exercise improves physical and mental health." Implied:\nA) Only physical  B) Both benefit  C) No link  D) Only mental', wordLimit: { min: 1, max: 2 } },
      { type: 'Reorder paragraphs', prompt: 'Put in order:\nA) Finally, present your findings to the team.\nB) First, gather the required data.\nC) Next, analyze the results.\nD) Then, create a report.', wordLimit: { min: 4, max: 10 } },
    ]),
    listening: makeL('3', [
      { type: 'Summarize spoken text', prompt: 'Listen and summarize. Click Play.', audioText: 'PTE Core tests everyday English. It is accepted for Canadian immigration. The test has three sections. Results are available within 48 hours. Practice helps improve scores.', wordLimit: { min: 50, max: 70 } },
      { type: 'Write from dictation', prompt: 'Listen and type. Click Play.', audioText: 'The company announced record profits for the third quarter.', wordLimit: { min: 6, max: 12 } },
      { type: 'Write from dictation', prompt: 'Listen and type. Click Play.', audioText: 'Please submit your application before the end of the month.', wordLimit: { min: 6, max: 12 } },
    ]),
  },
]

// Default/fallback: use set 1
export const MOCK_TASKS = MOCK_SETS[0]

const USE_GENERATOR_FROM = 4

export function getMockTasksForTest(testNumber: number): Record<Exclude<TestSection, 'intro' | 'results'>, MockTask[]> {
  if (testNumber >= USE_GENERATOR_FROM) {
    return generateMockTest(testNumber)
  }
  const idx = (testNumber - 1) % MOCK_SETS.length
  return MOCK_SETS[idx]
}

/** Mini mock: 2 SW + 2 Reading + 2 Listening (~10–12 min total) */
export function getMiniMockTasks(): Record<Exclude<TestSection, 'intro' | 'results'>, MockTask[]> {
  const full = MOCK_SETS[0]
  return {
    sw: full.sw.slice(0, 2).map((t, i) => ({ ...t, id: `minisw${i + 1}` })),
    reading: full.reading.slice(0, 2).map((t, i) => ({ ...t, id: `minir${i + 1}` })),
    listening: full.listening.slice(0, 2).map((t, i) => ({ ...t, id: `minil${i + 1}` })),
  }
}

export function getSectionLabel(s: TestSection): string {
  const labels: Record<TestSection, string> = {
    intro: 'Instructions',
    sw: 'Speaking & Writing',
    reading: 'Reading',
    listening: 'Listening',
    results: 'Results',
  }
  return labels[s]
}

export function estimateScore(answers: Record<string, string>, tasks: MockTask[]): number {
  let score = 0
  const total = tasks.length
  for (const t of tasks) {
    const ans = (answers[t.id] || '').trim()
    if (ans.length > 0) score += 1
    if (t.wordLimit && ans.length >= (t.wordLimit.min || 0) && ans.length <= (t.wordLimit.max || 999)) {
      score += 1
    }
  }
  return Math.round((score / (total * 2)) * 90)
}
