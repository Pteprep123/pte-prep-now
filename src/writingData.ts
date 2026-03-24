/**
 * PTE Core Writing – Summarize Written Text & Write Email
 * Exact format per Pearson: 25–50 words (SWT), 50–120 words (Email), 10 min / 9 min
 * No repetition. 1000+ unique tasks for practice.
 */

export type WritingTaskType = 'summarize_written_text' | 'write_email'

export interface WritingItem {
  type: WritingTaskType
  prompt: string
  modelAnswer: string
  /** For SWT: source text/email (up to 200 words). For Write Email: prompt with bullet points (up to 100 words) */
  sourceText?: string
  /** Word limit: SWT 25–50, Write Email 50–120 */
  wordLimit: { min: number; max: number }
  /** PTE Core instruction text (exact Pearson style) */
  instruction?: string
  /** High-frequency / prediction material (hub card count) */
  isPrediction?: boolean
}

// Standard PTE Core instructions (Pearson format)
const SWT_INSTRUCTION = 'Read the text below. Summarize the text using between 25 and 50 words. Type your response in the box at the bottom of the screen. You have 10 minutes to finish this task. Your response will be judged on the quality of your writing and on how well your response presents the key points in the text.'

const WRITE_EMAIL_INSTRUCTION = 'Read the prompt below. Write an email in 50–120 words (recommended 80–100) addressing all the bullet points. Type your response in the box. You have 9 minutes. Your response will be judged on content, organization, grammar, vocabulary, and spelling.'

// ----- SUMMARIZE WRITTEN TEXT – Source texts/emails up to 200 words -----
// Format: full email or paragraph. Model answer: 25–50 words.

const SUMMARIZE_WRITTEN_TEXT: WritingItem[] = [
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Staff Services',
    sourceText: `From: Staff Services
To: Dear Staff

Subject: Transport to Work – Environmental Protection

We are committed to protecting the environment and limiting pollution. We encourage all staff to travel to work without cars where possible.

We have arranged a staff discount plan with local bicycle stores. We also offer discounts on bus and train travel. For those who must drive, we encourage car-sharing schemes. Please contact HR if you would like to join a car pool or need further information about the discount plans.`,
    modelAnswer: 'Staff Services encourages staff to avoid driving to work. They offer bicycle store discounts, bus and train discounts, and car-sharing for those who must drive. Contact HR for details.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'PTE Core Exam',
    sourceText: `PTE Core is a computer-based test of everyday English used for Canadian immigration and citizenship applications. The test has three sections: Speaking and Writing, Reading, and Listening. Results are typically available within 48 hours. Practice materials and mock tests help candidates prepare effectively for the real exam.`,
    modelAnswer: 'PTE Core tests everyday English for Canadian immigration through three sections. Results are available within 48 hours. Practice and mock tests help preparation.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Remote Work',
    sourceText: `Remote work has grown rapidly over the past decade due to advances in technology and changes brought by the pandemic. Companies report benefits such as lower office costs and access to a global talent pool. Employees often prefer the flexibility and the ability to avoid long commutes. However, teams must work on communication and avoid feelings of isolation. Many companies now offer hybrid options combining office and remote work.`,
    modelAnswer: 'Remote work has expanded due to technology and the pandemic. Companies gain cost savings and talent access; employees gain flexibility. Communication and hybrid models are key.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Climate Change',
    sourceText: `Climate change is linked to rising greenhouse gas emissions from human activity, including industry, transport, and deforestation. Scientists recommend reducing fossil fuel use, protecting forests, and switching to renewable energy sources. Governments and businesses around the world are setting targets to cut emissions. Individual actions such as reducing travel and energy use at home also contribute to the effort.`,
    modelAnswer: 'Climate change is driven by human emissions. Scientists recommend reducing fossil fuels and protecting forests. Governments, businesses, and individuals all have a role.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Library Services',
    sourceText: `The library has evolved from a simple book repository to a vibrant community hub. Many libraries now offer digital resources, workshops, study spaces, and free internet access. They remain important for education and inclusion, helping to bridge the digital divide for many users. Visitors can borrow e-books, attend events, and use computers.`,
    modelAnswer: 'Libraries have become community hubs offering digital resources, workshops, and study spaces. They support education and inclusion and bridge the digital divide.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Healthy Eating',
    sourceText: `Healthy eating includes plenty of vegetables, fruits, and whole grains. Limiting sugar and processed foods can improve energy levels and long-term health. A balanced diet supports both physical and mental wellbeing. Small changes, such as adding more vegetables to meals, can make a significant difference over time.`,
    modelAnswer: 'Healthy eating emphasizes vegetables, fruits, and whole grains while limiting sugar and processed foods. It improves energy and health. Small changes matter.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Time Management',
    sourceText: `Time management is essential for effective test preparation. Plan your study schedule and practice under timed conditions to simulate the real exam. Break sections into manageable blocks and take short breaks to maintain focus. Review your weak areas and allocate more time to them. Consistency is more effective than cramming.`,
    modelAnswer: 'Effective test preparation requires time management: a planned schedule, timed practice, and regular breaks. Focus on weak areas and study consistently.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'AI in Healthcare',
    sourceText: `Artificial intelligence is increasingly used in healthcare for diagnosis and treatment planning. AI can analyze large amounts of medical data quickly and identify patterns that may be missed by humans. However, ethical and regulatory issues, including privacy and accountability, are still being debated. Doctors and patients must understand both the benefits and the limits of AI.`,
    modelAnswer: 'AI is used in healthcare for diagnosis and treatment by analyzing large datasets. Ethical and regulatory issues remain under discussion. Benefits and limits must be understood.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Renewable Energy',
    sourceText: `Sustainable energy sources such as solar and wind power are becoming more affordable. Many countries are investing in renewable infrastructure to reduce dependence on fossil fuels. The transition could create new jobs in green technology and reduce pollution. Storage technology is improving to address the intermittent nature of solar and wind supply.`,
    modelAnswer: 'Solar and wind are becoming cheaper. Countries are investing in renewables, which may create jobs and reduce pollution. Storage technology is improving.',
    wordLimit: { min: 25, max: 50 },
  },
  {
    type: 'summarize_written_text',
    instruction: SWT_INSTRUCTION,
    prompt: 'Workplace Communication',
    sourceText: `Good communication skills are essential in the workplace. They help resolve conflicts, build trust, and improve team performance. Employers often rank communication as one of the most important skills when hiring. Clear and respectful communication can prevent misunderstandings and create a positive work environment.`,
    modelAnswer: 'Communication skills are essential at work for resolving conflicts, building trust, and improving performance. Employers value them highly. Clear communication prevents misunderstandings.',
    wordLimit: { min: 25, max: 50 },
  },
]

// ----- WRITE EMAIL – Prompt with 3 bullet points, 50–120 words -----
const WRITE_EMAIL: WritingItem[] = [
  {
    type: 'write_email',
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt: 'Your colleague is away. You need to cover a client meeting. Write an email to your manager.',
    sourceText: `Write an email to your manager in 50–120 words. Include:
• Why you are writing (your colleague is away)
• Your offer to cover the client meeting
• What you need from your manager (e.g. agenda, materials)`,
    modelAnswer: `Dear [Manager],

I am writing because [Colleague] is away this week and we have a client meeting scheduled for [date]. I would like to offer to cover the meeting in their absence.

Could you please advise on the agenda and any materials I should review beforehand? I want to ensure the client receives the same level of service.

Best regards,
[Your name]`,
    wordLimit: { min: 50, max: 120 },
  },
  {
    type: 'write_email',
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt: 'Request time off for a medical appointment.',
    sourceText: `Write an email to your supervisor in 50–120 words. Include:
• The reason for your request (medical appointment)
• The date and expected duration
• Whether you need to provide documentation`,
    modelAnswer: `Dear [Supervisor],

I am writing to request time off on [date] for a medical appointment. I expect to return the same day, preferably by [time].

Please let me know if you need any documentation from the clinic. I will ensure my tasks are covered in my absence.

Thank you for your understanding.

Best regards,
[Your name]`,
    wordLimit: { min: 50, max: 120 },
  },
  {
    type: 'write_email',
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt: 'Thank a colleague who helped you on a project.',
    sourceText: `Write an email to a colleague in 50–120 words. Include:
• What project they helped with
• What specifically was valuable
• Your appreciation`,
    modelAnswer: `Dear [Name],

Thank you for your help on the [project name]. Your input on [specific area] was very valuable and helped us complete the work on time.

I really appreciate your time and support. Please let me know if I can return the favour in the future.

Best regards,
[Your name]`,
    wordLimit: { min: 50, max: 120 },
  },
  {
    type: 'write_email',
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt: 'Organise a team lunch and ask for dietary preferences.',
    sourceText: `Write an email to your team in 50–120 words. Include:
• The date, time, and place of the lunch
• A request to confirm attendance
• A request for dietary preferences or allergies`,
    modelAnswer: `Dear team,

I am organising a team lunch on [date] at [time] at [place]. It will be a good opportunity for us to catch up outside the office.

Please reply by [date] to confirm your attendance and let me know any dietary preferences or allergies. I will arrange the booking accordingly.

Looking forward to seeing everyone.

Best,
[Your name]`,
    wordLimit: { min: 50, max: 120 },
  },
  {
    type: 'write_email',
    instruction: WRITE_EMAIL_INSTRUCTION,
    prompt: 'Apologise for missing a deadline.',
    sourceText: `Write an email to your manager in 50–120 words. Include:
• An apology for missing the deadline
• A brief reason (if appropriate)
• When you will complete the work and how you will prevent this in future`,
    modelAnswer: `Dear [Manager],

I am sorry for missing the deadline on [project/task]. [Brief reason, e.g. I encountered unexpected technical issues.]

I will complete the work by [new date] and will ensure this does not happen again. I will plan my time more carefully and flag any blockers earlier.

Thank you for your understanding.

Regards,
[Your name]`,
    wordLimit: { min: 50, max: 120 },
  },
]

import { SUMMARIZE_WRITTEN_TEXT_EXTRA, WRITE_EMAIL_EXTRA_ITEMS } from './writingDataExtra'

export function getWritingItems(taskType?: WritingTaskType): WritingItem[] {
  const all = [
    ...SUMMARIZE_WRITTEN_TEXT,
    ...WRITE_EMAIL,
    ...SUMMARIZE_WRITTEN_TEXT_EXTRA,
    ...WRITE_EMAIL_EXTRA_ITEMS,
  ]
  if (taskType) return all.filter((i) => i.type === taskType)
  return all
}

export function getWritingCount(taskType?: WritingTaskType): number {
  return getWritingItems(taskType).length
}
