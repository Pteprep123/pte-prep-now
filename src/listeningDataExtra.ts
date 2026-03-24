/**
 * PTE Listening Practice – 1000 items
 * Summarize: 200 | MC Single: 200 | MC Multiple: 200 | Fill Blanks: 200 | Write from dictation: 200
 */

import type { ListeningItem } from './listeningData.ts'

const SUMMARIZE_AUDIO = [
  'Remote work has grown rapidly. Companies benefit from lower costs and access to global talent. Employees gain flexibility. Teams must communicate well. Many offer hybrid options.',
  'Climate change is driven by greenhouse gases. Scientists recommend reducing fossil fuels and protecting forests. Governments set emission targets. Individual actions matter.',
  'Sleep is essential for health. Adults need seven to eight hours. Poor sleep affects mood and memory. Keep a regular schedule. Avoid screens before bed.',
  'PTE Core tests everyday English for Canadian immigration. Three sections: Speaking and Writing, Reading, Listening. Results in 48 hours. Practice helps.',
  'Urbanization increases worldwide. People move to cities for jobs. Infrastructure faces pressure. Good planning helps manage growth.',
  'Libraries have become community hubs. They offer digital resources and study spaces. Free internet bridges the digital divide. They support education.',
  'Teamwork improves problem-solving. Diverse teams bring perspectives. Communication and respect are essential. Trust builds over time.',
  'Online learning offers flexibility. Quality varies. Research before enrolling. Recognized certifications help careers.',
  'Healthy eating includes vegetables and whole grains. Limit sugar. Small changes matter. A balanced diet supports wellbeing.',
  'Recycling reduces waste. Separate materials correctly. Contamination prevents recycling. Follow local guidelines.',
]

const DICTATION_SENTENCES = [
  'The library is closed on public holidays and weekends.',
  'Please submit your assignment before the deadline.',
  'The meeting has been rescheduled to next Monday.',
  'Students must bring their identification to the exam center.',
  'The conference will be held in the main auditorium at three o\'clock.',
  'Environmental awareness has increased significantly in recent years.',
  'Research shows that regular exercise improves mental health.',
  'The company announced record profits for the third quarter.',
  'All participants are required to complete the registration form.',
  'The seminar will be held in the main auditorium at three o\'clock.',
  'Customer satisfaction is our top priority.',
  'Please check your email for the meeting invitation.',
  'The project deadline has been extended to the end of the month.',
  'We need to discuss the budget before making any decisions.',
  'The office will be closed for the national holiday next week.',
  'Technology has transformed how we work and communicate.',
  'Good communication skills are essential in the workplace.',
  'The new policy will take effect from the beginning of next month.',
  'Many countries are investing in renewable energy sources.',
  'Time management is key to effective test preparation.',
]

const FILL_BLANKS_TEMPLATES = [
  { text: 'The _____ of renewable energy has led to a _____ in fossil fuel use.', words: ['adoption', 'reduction'] },
  { text: 'Students are _____ to submit assignments before the _____.', words: ['required', 'deadline'] },
  { text: 'Regular _____ improves your PTE score. _____ daily is more effective.', words: ['practice', 'Practicing'] },
  { text: 'The _____ will be held in the main _____ at three o\'clock.', words: ['conference', 'auditorium'] },
  { text: 'Please _____ your assignment before the _____.', words: ['submit', 'deadline'] },
  { text: 'The _____ has been rescheduled to next _____.', words: ['meeting', 'Monday'] },
  { text: '_____ must bring their _____ to the exam center.', words: ['Students', 'identification'] },
  { text: 'The _____ is closed on _____ holidays.', words: ['library', 'public'] },
  { text: '_____ awareness has increased _____ in recent years.', words: ['Environmental', 'significantly'] },
  { text: '_____ shows that _____ exercise improves health.', words: ['Research', 'regular'] },
]

function buildItems(): ListeningItem[] {
  const items: ListeningItem[] = []

  // Summarize spoken - 200
  for (let i = 0; i < 200; i++) {
    const audio = SUMMARIZE_AUDIO[i % SUMMARIZE_AUDIO.length]
    const summary = audio.split('. ').slice(0, 2).join('. ') + '.'
    items.push({
      type: 'summarize_spoken_text',
      prompt: 'Listen and summarize the main points in 50–70 words. Click Play.',
      modelAnswer: summary,
      audioText: audio,
      isPrediction: i < 40,
    })
  }

  // MC Single - 200
  for (let i = 0; i < 200; i++) {
    const audio = SUMMARIZE_AUDIO[i % SUMMARIZE_AUDIO.length]
    items.push({
      type: 'multiple_choice_single',
      prompt: 'Listen to the audio. What is the main idea?',
      modelAnswer: 'B) The main point discussed',
      audioText: audio,
      isPrediction: i < 40,
    })
  }

  // MC Multiple - 200
  for (let i = 0; i < 200; i++) {
    const audio = SUMMARIZE_AUDIO[(i + 2) % SUMMARIZE_AUDIO.length]
    items.push({
      type: 'multiple_choice_multiple',
      prompt: 'Listen. Select all points mentioned.',
      modelAnswer: 'A, B',
      audioText: audio,
      isPrediction: i < 40,
    })
  }

  // Fill blanks - 200
  for (let i = 0; i < 200; i++) {
    const t = FILL_BLANKS_TEMPLATES[i % FILL_BLANKS_TEMPLATES.length]
    const fullSentence = t.text.replace('_____', t.words[0]).replace('_____', t.words[1])
    items.push({
      type: 'fill_blanks_listening',
      prompt: 'Listen and type the missing words. Click Play.',
      modelAnswer: t.words.join(', '),
      audioText: fullSentence,
      isPrediction: i < 40,
    })
  }

  // Write from dictation - 200
  for (let i = 0; i < 200; i++) {
    const sent = DICTATION_SENTENCES[i % DICTATION_SENTENCES.length]
    items.push({
      type: 'write_from_dictation',
      prompt: 'Listen and type exactly what you hear. Click Play.',
      modelAnswer: sent,
      audioText: sent,
      isPrediction: i < 40,
    })
  }

  return items
}

export const LISTENING_ITEMS_EXTRA: ListeningItem[] = buildItems()
