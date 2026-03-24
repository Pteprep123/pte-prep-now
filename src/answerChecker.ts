/**
 * Answer checker: compares user answers to model answers and provides feedback.
 * - Exact-answer tasks: rule-based comparison (MC, fill blanks, dictation, reorder)
 * - Open-ended tasks: optional AI feedback via OpenAI API
 */

export interface CheckResult {
  correct: boolean
  feedback: string
  details?: string
  /** Approximate PTE band score (10–90) from rule-based analysis */
  bandScore?: number
  /** For open-ended: suggests AI feedback if API key available */
  canUseAI?: boolean
}

/** Estimate PTE band score (10–90) from content match and length */
function estimateBandScore(
  userWords: string[],
  modelWords: string[],
  correct: boolean
): number {
  if (modelWords.length === 0) return correct ? 75 : 40
  const overlap = userWords.filter((w) =>
    modelWords.some((mw) => mw.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(mw.toLowerCase()))
  ).length
  const contentRatio = overlap / modelWords.length
  const lengthRatio = modelWords.length > 0 ? Math.min(userWords.length / modelWords.length, 1.5) : 0
  let score = 30
  if (correct) score = 70 + Math.round(contentRatio * 20)
  else score = 30 + Math.round(contentRatio * 35) + Math.round(Math.min(lengthRatio, 1) * 15)
  return Math.max(10, Math.min(90, score))
}

/** Normalize for comparison: trim, lowercase, collapse spaces */
function normalize(s: string): string {
  return (s || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[,;]/g, ' ')
}

/** Extract option letter(s) from answers like "A", "B)", "A, B", "A,B" */
function parseOptions(s: string): string[] {
  const n = normalize(s)
  const letters: string[] = []
  for (const m of n.matchAll(/[a-d]/g)) letters.push(m[0])
  return [...new Set(letters)].sort()
}

/** Check multiple choice single */
function checkMCSingle(user: string, model: string): CheckResult {
  const uOpts = parseOptions(user)
  const mOpts = parseOptions(model)
  if (uOpts.length === 0) {
    return { correct: false, feedback: 'No answer detected. Type the option letter (e.g. A or B) or the full answer.', details: `Expected: ${model}` }
  }
  if (uOpts.length > 1) {
    return { correct: false, feedback: 'Single choice: select only one option.', details: `Expected: ${model}. You selected: ${uOpts.join(', ')}` }
  }
  const correct = mOpts.length > 0 && uOpts[0] === mOpts[0]
  return {
    correct,
    feedback: correct ? 'Correct.' : `Incorrect. Expected: ${model}`,
    details: correct ? undefined : `You selected: ${user.trim() || '(empty)'}. Expected: ${model}`,
    bandScore: correct ? 88 : 45,
  }
}

/** Check multiple choice multiple */
function checkMCMultiple(user: string, model: string): CheckResult {
  const uOpts = parseOptions(user)
  const mOpts = parseOptions(model)
  if (uOpts.length === 0) {
    return { correct: false, feedback: 'No answer detected. Type option letters (e.g. A, B or A B).', details: `Expected: ${model}` }
  }
  const correct = uOpts.length === mOpts.length && uOpts.every((o, i) => o === mOpts[i])
  return {
    correct,
    feedback: correct ? 'Correct.' : `Incorrect. Expected: ${model}`,
    details: correct ? undefined : `You selected: ${uOpts.join(', ')}. Expected: ${mOpts.join(', ')}`,
    bandScore: correct ? 88 : 45,
  }
}

/** Check fill blanks – user may type comma-separated or space-separated words */
function checkFillBlanks(user: string, model: string): CheckResult {
  const uParts = normalize(user).split(/\s*[,，]\s*|\s+/).filter(Boolean)
  const mParts = normalize(model).split(/\s*[,，]\s*|\s+/).filter(Boolean)
  if (uParts.length === 0) {
    return { correct: false, feedback: 'Please type the missing word(s).', details: `Expected: ${model}` }
  }
  const matches = uParts.map((u, i) => i < mParts.length && u === mParts[i])
  const correctCount = matches.filter(Boolean).length
  const correct = correctCount === mParts.length && uParts.length === mParts.length
  if (correct) {
    return { correct: true, feedback: 'Correct.', bandScore: 88 }
  }
  const mistakes: string[] = []
  mParts.forEach((m, i) => {
    const u = uParts[i] ?? '(missing)'
    if (u !== m) mistakes.push(`Blank ${i + 1}: you wrote "${u}", expected "${m}"`)
  })
  if (uParts.length > mParts.length) {
    mistakes.push(`You provided ${uParts.length} word(s) but only ${mParts.length} blank(s).`)
  }
  const uWords = uParts
  const mWords = mParts
  return {
    correct: false,
    feedback: `${correctCount}/${mParts.length} correct.`,
    details: mistakes.length ? mistakes.join('\n') : `Expected: ${model}. You wrote: ${user.trim()}`,
    bandScore: estimateBandScore(uWords, mWords, false),
  }
}

/** Common word confusions (phonetically similar, different meaning) – for feedback hint */
const WORD_CONFUSIONS: [string, string][] = [
  ['argue', 'urge'],
  ['their', 'there'],
  ['your', 'you\'re'],
  ['its', 'it\'s'],
  ['effect', 'affect'],
  ['accept', 'except'],
  ['quite', 'quiet'],
]

function getConfusionHint(userWord: string, modelWord: string): string | null {
  const uw = userWord.toLowerCase()
  const mw = modelWord.toLowerCase()
  for (const [a, b] of WORD_CONFUSIONS) {
    if ((uw === a && mw === b) || (uw === b && mw === a)) {
      return `Note: "${userWord}" and "${modelWord}" sound similar but mean different things.`
    }
  }
  return null
}

/** Check write from dictation / read aloud / repeat sentence – word-by-word comparison */
function checkDictation(user: string, model: string): CheckResult {
  const u = normalize(user)
  const m = normalize(model)
  if (!u) {
    return { correct: false, feedback: 'Please type what you said or heard.', details: `Expected: ${model}` }
  }
  if (/^\[?inaudible\]?$/i.test(u) || u === '[inaudible]') {
    return {
      correct: false,
      feedback: 'Transcription failed – no speech detected.',
      details: `The transcription got "[inaudible]". Try speaking more clearly, or type what you said manually. Expected: ${model}`,
      bandScore: 30,
    }
  }
  const exactMatch = u === m
  const uWords = u.split(/\s+/).filter(Boolean)
  const mWords = m.split(/\s+/).filter(Boolean)
  const wordMatch = uWords.length === mWords.length
  const similarity = wordMatch && u.length >= m.length * 0.8
  if (exactMatch) {
    return { correct: true, feedback: 'Correct. Exact match.', bandScore: 90 }
  }
  const correctWords = mWords.filter((mw, i) => (uWords[i] || '').toLowerCase() === mw.toLowerCase()).length
  const wordAccuracy = mWords.length > 0 ? correctWords / mWords.length : 0
  let dictationScore = Math.round(40 + wordAccuracy * 50)

  const diff: string[] = []
  const confusionHints: string[] = []
  mWords.forEach((mw, i) => {
    const uw = (uWords[i] ?? '').toLowerCase()
    const mwLower = mw.toLowerCase()
    if (uw !== mwLower) {
      diff.push(`"${uWords[i] ?? '(missing)'}" → "${mw}"`)
      const hint = getConfusionHint(uWords[i] ?? '', mw)
      if (hint) confusionHints.push(hint)
    }
  })

  if (similarity) {
    const detailsContent = [
      ...diff,
      ...confusionHints,
      diff.length === 0 ? `Expected: ${model}\nYou wrote: ${user.trim()}` : '',
    ].filter(Boolean).join('\n')
    return {
      correct: false,
      feedback: `Close – ${correctWords}/${mWords.length} words correct. Check spelling and word order.`,
      details: detailsContent,
      bandScore: Math.max(40, Math.min(85, dictationScore)),
    }
  }
  const detailsContent = [
    ...confusionHints,
    `Expected: ${model}`,
    `You wrote: ${user.trim()}`,
  ].filter(Boolean).join('\n')
  return {
    correct: false,
    feedback: `Incorrect – ${correctWords}/${mWords.length} words correct. Listen again and try to catch each word.`,
    details: detailsContent,
    bandScore: Math.max(30, Math.min(75, dictationScore)),
  }
}

/** Check reorder paragraphs – user types order like "B, C, D, A" or "B C D A" */
function checkReorder(user: string, model: string): CheckResult {
  const uOrder = parseOptions(user).join('')
  const mStr = model.replace(/[^a-dA-D]/g, '').toLowerCase()
  const mOrder = [...mStr].filter((c, i, a) => a.indexOf(c) === i).join('')
  if (!uOrder) {
    return { correct: false, feedback: 'Please type the correct order (e.g. B, C, D, A).', details: `Expected: ${model}` }
  }
  const correct = uOrder === mOrder
  return {
    correct,
    feedback: correct ? 'Correct order.' : `Incorrect. Expected order: ${model}`,
    details: correct ? undefined : `Your order: ${user.trim()}. Expected: ${model}`,
    bandScore: correct ? 88 : 50,
  }
}

/** Min words for open-ended tasks that need full responses */
const MIN_WORDS_FULL_RESPONSE = 15

/** Check open-ended (summarize, essay, describe, respond, retell, etc.) – rule-based */
function checkOpenEnded(user: string, model: string, taskType: string): CheckResult {
  const u = (user || '').trim()
  if (!u) {
    return {
      correct: false,
      feedback: 'Please write your answer first.',
      details: `Correct answer: ${model}`,
      canUseAI: true,
    }
  }

  const uWords = u.split(/\s+/).filter(Boolean)
  const mWords = model.split(/\s+/).filter(Boolean)
  const userWordCount = uWords.length
  const modelWordCount = mWords.length

  // Short-answer tasks (e.g. answer_short_question) – can be 1–5 words
  const isShortAnswerTask = taskType === 'answer_short_question'
  if (isShortAnswerTask) {
    const overlap = uWords.filter((w) => mWords.some((mw) => mw.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(mw.toLowerCase()))).length
    const matchRatio = modelWordCount > 0 ? overlap / modelWordCount : 0
    if (matchRatio >= 0.7) {
      return { correct: true, feedback: 'Correct. Good answer.', bandScore: 78 }
    }
    return {
      correct: false,
      feedback: 'Incorrect or incomplete.',
      details: `Your answer: "${u}"\n\nMistake: Missing key information.\n\nCorrect answer: ${model}`,
      bandScore: estimateBandScore(uWords, mWords, false),
      canUseAI: true,
    }
  }

  // Full-response tasks – need substantial answer
  const tooShort = userWordCount < MIN_WORDS_FULL_RESPONSE && modelWordCount >= 15
  if (tooShort) {
    return {
      correct: false,
      feedback: 'Your answer is too short.',
      details: `Your answer: "${u}"\n\nMistake: You need to give a full response (e.g. full sentence/s) addressing the task – not just a single word or phrase.\n\nCorrect answer (model):\n${model}`,
      bandScore: estimateBandScore(uWords, mWords, false),
      canUseAI: true,
    }
  }

  // Check if answer covers a reasonable amount of the model
  const overlap = uWords.filter((w) => mWords.some((mw) => mw.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(mw.toLowerCase()))).length
  const contentCoverage = modelWordCount > 0 ? overlap / modelWordCount : 0

  if (contentCoverage >= 0.5 && userWordCount >= modelWordCount * 0.4) {
    return {
      correct: true,
      feedback: 'Good. Your answer covers the main points.',
      details: `Compare with model for structure and wording:\n${model}`,
      bandScore: estimateBandScore(uWords, mWords, true),
      canUseAI: true,
    }
  }

  // Inadequate – missing key content
  return {
    correct: false,
    feedback: 'Your answer is incomplete or missing key points.',
    details: `Your answer: "${u.slice(0, 200)}${u.length > 200 ? '...' : ''}"\n\nMistake: Your response does not fully address the task. Check structure, key ideas, and completeness.\n\nCorrect answer (model):\n${model}`,
    bandScore: estimateBandScore(uWords, mWords, false),
    canUseAI: true,
  }
}

export type TaskTypeForCheck =
  | 'multiple_choice_single'
  | 'multiple_choice_multiple'
  | 'fill_blanks_reading'
  | 'fill_blanks_rw'
  | 'fill_blanks_listening'
  | 'reorder_paragraphs'
  | 'write_from_dictation'
  | 'summarize_spoken_text'
  | 'summarize_written_text'
  | 'write_email'
  | 'read_aloud'
  | 'repeat_sentence'
  | 'describe_image'
  | 'respond_to_situation'
  | 'retell_lecture'
  | 'answer_short_question'

export function checkAnswer(
  taskType: TaskTypeForCheck,
  userAnswer: string,
  modelAnswer: string,
  taskLabel?: string
): CheckResult {
  const u = (userAnswer || '').trim()
  const m = (modelAnswer || '').trim()

  switch (taskType) {
    case 'multiple_choice_single':
      return checkMCSingle(u, m)
    case 'multiple_choice_multiple':
      return checkMCMultiple(u, m)
    case 'fill_blanks_reading':
    case 'fill_blanks_rw':
    case 'fill_blanks_listening':
      return checkFillBlanks(u, m)
    case 'reorder_paragraphs':
      return checkReorder(u, m)
    case 'write_from_dictation':
    case 'read_aloud':
    case 'repeat_sentence':
      return checkDictation(u, m)
    default:
      return checkOpenEnded(u, m, taskLabel || taskType)
  }
}

/** Transcribe audio using OpenAI Whisper. Returns the transcribed text. */
export async function transcribeAudio(blob: Blob, apiKey: string): Promise<string> {
  const formData = new FormData()
  const ext = blob.type.includes('webm') ? 'webm' : blob.type.includes('mp4') ? 'm4a' : 'webm'
  const file = new File([blob], `recording.${ext}`, { type: blob.type })
  formData.append('file', file)
  formData.append('model', 'whisper-1')

  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData,
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Transcription failed: ${res.status} – ${err}`)
  }

  const data = (await res.json()) as { text?: string }
  return (data.text || '').trim()
}

export interface AIFeedbackResult {
  feedback: string
  bandScore?: number
}

/** Call OpenAI to get AI feedback with band score (PTE 10–90). */
export async function getAIFeedbackWithScore(
  taskType: string,
  taskPrompt: string,
  userAnswer: string,
  modelAnswer: string,
  apiKey: string
): Promise<AIFeedbackResult> {
  const prompt = `You are a PTE exam tutor. A student attempted a ${taskType} task.

TASK/PROMPT:
${taskPrompt}

STUDENT'S ANSWER:
${userAnswer}

MODEL ANSWER (reference):
${modelAnswer}

Provide feedback in this EXACT format:

## Band Score: [number 10-90]
(Estimate PTE band score based on content, grammar, vocabulary, and task completion)

## What you did well:
- [1-2 points]

## Mistakes to fix:
- [List specific errors: grammar, word choice, missing content, pronunciation issues in reading]

## How to improve:
- [1-2 clear suggestions]

Keep it concise (under 200 words). Be specific about mistakes.`

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 400,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`API error: ${res.status} – ${err}`)
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  const content = data.choices?.[0]?.message?.content?.trim() || 'No feedback returned.'

  const bandMatch = content.match(/## Band Score:\s*(\d{2})/i) || content.match(/Band Score:\s*(\d{2})/i)
  const bandScore = bandMatch ? parseInt(bandMatch[1], 10) : undefined
  if (bandScore !== undefined && (bandScore < 10 || bandScore > 90)) {
    return { feedback: content, bandScore: undefined }
  }

  return { feedback: content, bandScore }
}

/** Legacy: feedback without band score */
export async function getAIFeedback(
  taskType: string,
  taskPrompt: string,
  userAnswer: string,
  modelAnswer: string,
  apiKey: string
): Promise<string> {
  const r = await getAIFeedbackWithScore(taskType, taskPrompt, userAnswer, modelAnswer, apiKey)
  return r.feedback
}
