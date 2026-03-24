/**
 * PTE Reading Practice – 1000 items (generated + base)
 * MC Single: 200 | MC Multiple: 200 | Reorder: 200 | Fill Blanks Reading: 200 | Fill Blanks R&W: 200
 */

import type { ReadingItem } from './readingData.ts'

// Sentence banks for generation
const PASSAGES = [
  'Climate change affects weather patterns and sea levels worldwide. Scientists urge action to reduce emissions.',
  'PTE Core tests everyday English for Canadian immigration. The exam has three sections. Results come within 48 hours.',
  'Libraries have evolved into community hubs. They offer digital resources and study spaces. Free internet helps many.',
  'Remote work has grown rapidly. Companies benefit from lower costs. Employees gain flexibility. Teams must communicate well.',
  'Canadian immigration uses a points system. Language scores like PTE Core matter. Higher scores increase your points.',
  'Solar and wind power are becoming cheaper. Countries invest in renewable infrastructure. Storage technology is improving.',
  'The global economy has seen fluctuations. Technology and geopolitics shape markets. Businesses must adapt.',
  'Medical research advances quickly. New treatments improve outcomes. Collaboration between scientists is essential.',
  'Education uses technology increasingly. Digital tools enhance learning. Students access materials online.',
  'Public transport reduces congestion and emissions. Cities expand bus and rail. Cycling and bike-sharing grow.',
  'Teamwork improves problem-solving. Diverse teams bring different perspectives. Communication and respect matter.',
  'Customer feedback helps businesses improve. Surveys provide insights. Acting on feedback builds loyalty.',
  'Housing prices have risen in many cities. Young people struggle to buy. Governments explore affordability policies.',
  'Online banking makes managing finances easier. Customers can pay bills and transfer money. Security measures protect accounts.',
  'Sleep is essential for health. Adults need seven to eight hours. Poor sleep affects mood and memory.',
  'Recycling reduces waste. Separate paper, plastic, and metal. Contamination prevents recycling.',
  'Budget planning helps avoid overspending. Track income and expenses. Emergency funds provide security.',
  'Digital security protects information online. Use strong passwords. Be cautious of phishing emails.',
  'Career development involves continuous learning. Seek feedback. Networking opens opportunities.',
  'Healthy eating includes vegetables and whole grains. Limit sugar. Small changes make a difference.',
]

const MC_QUESTIONS = [
  { q: 'What is the main cause?', opts: 'A) Natural cycles  B) Human activity  C) Solar flares  D) Ocean currents', a: 'B) Human activity' },
  { q: 'What is the main idea?', opts: 'A) Outdated  B) Changed and diversified  C) Gone  D) Replaced', a: 'B) Changed and diversified' },
  { q: 'The test is used for:', opts: 'A) Universities only  B) Work and immigration  C) Medical exams  D) Driving', a: 'B) Work and immigration' },
  { q: 'What happened?', opts: 'A) Cancelled  B) Moved  C) Extended  D) Shortened', a: 'B) Moved' },
  { q: 'The primary benefit is:', opts: 'A) Cost  B) Flexibility  C) Speed  D) Size', a: 'B) Flexibility' },
  { q: 'According to the text:', opts: 'A) No change  B) Significant growth  C) Decline  D) Stability', a: 'B) Significant growth' },
  { q: 'The author suggests:', opts: 'A) Ignore  B) Take action  C) Wait  D) Reduce', a: 'B) Take action' },
  { q: 'The main focus is on:', opts: 'A) Past  B) Present and future  C) Criticism  D) History', a: 'B) Present and future' },
  { q: 'Key factor mentioned:', opts: 'A) Location  B) Technology  C) Weather  D) Cost alone', a: 'B) Technology' },
  { q: 'The outcome is:', opts: 'A) Negative  B) Positive overall  C) Unknown  D) Mixed only', a: 'B) Positive overall' },
]

const FILL_BANK = [
  ['adopt', 'adoption', 'reduce', 'reduction'],
  ['require', 'required', 'dead', 'deadline'],
  ['practice', 'Practicing', 'study', 'Studying'],
  ['improve', 'improvement', 'develop', 'development'],
  ['connect', 'connection', 'communicate', 'communication'],
  ['sustain', 'sustainable', 'renew', 'renewable'],
  ['manage', 'management', 'organize', 'organization'],
  ['effective', 'effectively', 'efficient', 'efficiently'],
  ['create', 'creation', 'innovate', 'innovation'],
  ['access', 'accessible', 'available', 'availability'],
]

const REORDER_SETS = [
  { pars: ['First, review the task.', 'Then type your response.', 'Finally, check for errors.', 'Use the preparation time.'], order: 'A, D, B, C' },
  { pars: ['Climate change is a global issue.', 'Scientists recommend reducing emissions.', 'Governments are setting targets.', 'Individual actions also matter.'], order: 'A, B, C, D' },
  { pars: ['The meeting was productive.', 'We discussed the budget.', 'Decisions were made.', 'Follow-up is needed next week.'], order: 'A, B, C, D' },
  { pars: ['Online learning has grown.', 'It offers flexibility.', 'Quality varies by provider.', 'Research before enrolling.'], order: 'A, B, C, D' },
  { pars: ['Teams need clear goals.', 'Communication is essential.', 'Roles should be defined.', 'Trust builds over time.'], order: 'A, B, C, D' },
  { pars: ['Start with an outline.', 'Draft the main points.', 'Revise for clarity.', 'Proofread before submitting.'], order: 'A, B, C, D' },
  { pars: ['Identify the problem.', 'Gather relevant information.', 'Evaluate options.', 'Implement the solution.'], order: 'A, B, C, D' },
  { pars: ['Read the instructions.', 'Plan your approach.', 'Execute the task.', 'Review your work.'], order: 'A, B, C, D' },
  { pars: ['Prepare your materials.', 'Set a quiet environment.', 'Focus on the task.', 'Take short breaks.'], order: 'A, B, C, D' },
  { pars: ['Analyze the data.', 'Draw conclusions.', 'Present findings.', 'Recommend actions.'], order: 'A, B, C, D' },
]

function buildItems(): ReadingItem[] {
  const items: ReadingItem[] = []

  // MC Single - 200
  for (let i = 0; i < 200; i++) {
    const p = PASSAGES[i % PASSAGES.length]
    const mq = MC_QUESTIONS[i % MC_QUESTIONS.length]
    items.push({
      type: 'multiple_choice_single',
      prompt: `"${p}" ${mq.q}`,
      text: p,
      modelAnswer: mq.a,
      options: mq.opts,
      isPrediction: i < 40,
    })
  }

  // MC Multiple - 200
  const mcMultiOpts = 'A) First point  B) Second point  C) Third point  D) Fourth point'
  const mcMultiAns = 'A, B'
  for (let i = 0; i < 200; i++) {
    const p = PASSAGES[(i + 3) % PASSAGES.length]
    items.push({
      type: 'multiple_choice_multiple',
      prompt: `"${p}" Select all that apply.`,
      text: p,
      modelAnswer: mcMultiAns,
      options: mcMultiOpts,
      isPrediction: i < 40,
    })
  }

  // Reorder - 200
  for (let i = 0; i < 200; i++) {
    const rs = REORDER_SETS[i % REORDER_SETS.length]
    const labeled = rs.pars.map((x, j) => `${String.fromCharCode(65 + j)}) ${x}`).join(' ')
    items.push({
      type: 'reorder_paragraphs',
      prompt: `Put in correct order: ${labeled}`,
      text: labeled,
      modelAnswer: rs.order,
      isPrediction: i < 40,
    })
  }

  // Fill Blanks Reading - 200
  for (let i = 0; i < 200; i++) {
    const fb = FILL_BANK[i % FILL_BANK.length]
    const sentence = `The _____ of renewable energy has led to a _____ in fossil fuel use.`
    const opts = `Options: ${fb[0]}/${fb[1]} | ${fb[2]}/${fb[3]}`
    items.push({
      type: 'fill_blanks_reading',
      prompt: `${sentence}\n${opts}`,
      text: sentence,
      modelAnswer: `${fb[1]}, ${fb[3]}`,
      options: opts,
      isPrediction: i < 40,
    })
  }

  // Fill Blanks R&W - 200
  const rwSentences = [
    'Students are _____ to submit assignments before the _____.',
    'Regular _____ improves your score. _____ daily is more effective.',
    'The _____ of technology has changed how we _____.',
    'Good _____ skills are _____ in the workplace.',
  ]
  for (let i = 0; i < 200; i++) {
    const fb = FILL_BANK[i % FILL_BANK.length]
    const sent = rwSentences[i % rwSentences.length]
    const opts = `Options: ${fb[0]}/${fb[1]} | ${fb[2]}/${fb[3]}`
    items.push({
      type: 'fill_blanks_rw',
      prompt: `${sent}\n${opts}`,
      text: sent,
      modelAnswer: `${fb[1]}, ${fb[3]}`,
      options: opts,
      isPrediction: i < 40,
    })
  }

  return items
}

export const READING_ITEMS_EXTRA: ReadingItem[] = buildItems()
