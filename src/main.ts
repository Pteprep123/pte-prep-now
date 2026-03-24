import './style.css'
import { supabase, isSupabaseConfigured } from './supabaseClient.ts'
import { getAuthUser, getProfile, initAuth, refetchAuthProfile } from './authState.ts'
import {
  getBankItems,
  getTaskTypesInBank,
  TASK_LABELS,
  type Skill,
  type TaskType,
  type BankItem,
  type ExamType,
} from './questions.ts'
import {
  SECTION_TIMES,
  MINI_SECTION_TIMES,
  getSectionLabel,
  estimateScore,
  getMockTasksForTest,
  getMiniMockTasks,
  type TestSection,
} from './mockTest.ts'
import { getSpeakingItems, getSpeakingCount, type SpeakingItem, type SpeakingTaskType } from './speakingData.ts'
import { getWritingItems, getWritingCount, type WritingItem, type WritingTaskType } from './writingData.ts'
import {
  getReadingItems,
  getReadingCount,
  getReadingItemsByType,
  type ReadingItem,
  type ReadingTaskType,
} from './readingData.ts'
import {
  getListeningItems,
  getListeningCount,
  getListeningItemsByType,
  type ListeningItem,
  type ListeningTaskType,
} from './listeningData.ts'
import { countCompleted, markItemComplete, clearAllTaskProgress, type ExamKey } from './taskProgress.ts'
import { checkAnswer, transcribeAudio, getAIFeedbackWithScore, type TaskTypeForCheck } from './answerChecker.ts'
import { transcribeFree } from './freeTranscribe.ts'
import { getTaskTimeLimit, formatPracticeTime } from './practiceTimer.ts'
import { buildDashboardMetrics, type DashboardMetrics } from './dashboardMetrics.ts'
import { renderHomeDashboardSection } from './dashboardView.ts'
import { destroyDashboardCharts } from './chartRegistry.ts'
import {
  startRecording,
  stopRecording,
  pauseRecording,
  resumeRecording,
  isRecordingPaused,
  isRecordingActive,
  resetRecorder,
  hasRecording,
  getRecordedBlob,
  waitForRecordingBlob,
  getPlaybackUrl,
  getActiveMediaStream,
} from './speakingRecorder.ts'
import { startWaveform, stopWaveform } from './recordingWaveform.ts'

type Page =
  | 'home'
  | 'practice'
  | 'mock'
  | 'materials'
  | 'bank'
  | 'progress'
  | 'guide'
  | 'videos'
  | 'tips'
  | 'test'
  | 'dashboard'
  | 'account'
type AttemptKind = 'speaking' | 'writing' | 'reading' | 'listening'

type Attempt = {
  kind: AttemptKind
  at: number // epoch ms
  textLen: number
}

const appRoot = document.querySelector<HTMLDivElement>('#app')
if (!appRoot) throw new Error('Missing #app root')

const storageKey = 'pte_attempts_v1'

const bankState = { skill: 'speaking' as Skill, taskType: undefined as TaskType | undefined, index: 0, answerVisible: false, examType: 'core' as ExamType }
type PracticeView = 'hub' | 'task'
const speakingState = {
  taskType: undefined as SpeakingTaskType | undefined,
  index: 0,
  diImageIndex: 0,
  answerVisible: false,
  predictionOnly: false,
  practiceView: 'task' as PracticeView,
}
const writingState = {
  taskType: undefined as WritingTaskType | undefined,
  index: 0,
  answerVisible: false,
  practiceView: 'task' as PracticeView,
}
const readingState = {
  taskType: undefined as ReadingTaskType | undefined,
  index: 0,
  answerVisible: false,
  practiceView: 'task' as PracticeView,
}
const listeningState = {
  taskType: undefined as ListeningTaskType | undefined,
  index: 0,
  answerVisible: false,
  practiceView: 'task' as PracticeView,
}
type TestMode = 'core' | 'academic'
type PracticeSkill = 'speaking' | 'writing' | 'reading' | 'listening'
const appState = { testMode: 'core' as TestMode, practiceSkill: 'speaking' as PracticeSkill }

const practiceTimerState = {
  timeRemaining: 0,
  isPaused: true,
  taskType: '',
  taskKey: '',
  timerId: null as number | null,
  autoStartNextDiImage: false,
}
/** Persist feedback so it survives timer-triggered re-renders */
const practiceFeedbackState: Record<string, { html: string; status: 'correct' | 'incorrect' }> = {}
function feedbackKey(skill: string, taskType: string, idx: number): string {
  return `${skill}:${taskType}:${idx}`
}
function setStoredFeedback(skill: string, taskType: string, idx: number, html: string, status: 'correct' | 'incorrect') {
  practiceFeedbackState[feedbackKey(skill, taskType, idx)] = { html, status }
}
function getStoredFeedback(skill: string, taskType: string, idx: number): { html: string; status: string } | undefined {
  return practiceFeedbackState[feedbackKey(skill, taskType, idx)]
}

function stopPracticeTimer() {
  if (practiceTimerState.timerId) {
    clearInterval(practiceTimerState.timerId)
    practiceTimerState.timerId = null
  }
}

function maybeStartPracticeTimer(skill: PracticeSkill, taskType: string, onTick: () => void, onTimeUp?: () => void) {
  const idx = skill === 'speaking' ? (taskType === 'describe_image' ? `${speakingState.index}:${speakingState.diImageIndex}` : speakingState.index) : skill === 'writing' ? writingState.index : skill === 'reading' ? readingState.index : listeningState.index
  const key = `${skill}:${taskType}:${idx}`
  if (key === practiceTimerState.taskKey && practiceTimerState.timerId) return
  practiceTimerState.taskKey = key
  stopPracticeTimer()
  practiceTimerState.taskType = taskType
  practiceTimerState.timeRemaining = getTaskTimeLimit(taskType)
  practiceTimerState.isPaused = taskType === 'describe_image' && practiceTimerState.autoStartNextDiImage ? false : true
  practiceTimerState.autoStartNextDiImage = false
  practiceTimerState.timerId = window.setInterval(() => {
    if (!practiceTimerState.isPaused && practiceTimerState.timeRemaining > 0) {
      practiceTimerState.timeRemaining -= 1
      onTick()
      if (practiceTimerState.timeRemaining <= 0) {
        if (onTimeUp) onTimeUp()
        stopPracticeTimer()
        toast("Time's up! (Practice mode – you can continue.)")
      }
    }
  }, 1000) as unknown as number
}

function practiceTimerHtml(taskType: string, hideTimerButton?: boolean): string {
  const limit = getTaskTimeLimit(taskType)
  const isCurrentTask = practiceTimerState.taskType === taskType
  const displaySec = isCurrentTask ? practiceTimerState.timeRemaining : limit
  const isPaused = !isCurrentTask || practiceTimerState.isPaused
  const isZero = displaySec <= 0
  const notStarted = isPaused && displaySec >= limit && displaySec > 0
  const btnLabel = isPaused ? (notStarted ? 'Start' : 'Resume') : 'Pause'
  const btnAria = isPaused ? (notStarted ? 'Start timer' : 'Resume') : 'Pause'
  const btnIcon = isPaused ? '▶' : '⏸'
  const btnHtml = hideTimerButton ? '' : `<button type="button" class="pte-btn pte-btn--timer-start pte-btn--small pte-practice-timer-pause" aria-label="${btnAria}">${btnIcon} ${btnLabel}</button>`
  return `
  <div class="pte-practice-timer" data-task-type="${taskType}">
    <span class="pte-practice-timer__label">Time limit (real exam):</span>
    <span class="pte-practice-timer__display ${isZero ? 'pte-practice-timer__display--zero' : ''}">${formatPracticeTime(displaySec)}</span>
    ${btnHtml}
  </div>`
}

type TestSectionKey = Exclude<TestSection, 'intro' | 'results'>
const testState = {
  active: false,
  section: 'intro' as TestSection,
  timeRemaining: 0,
  timerId: null as ReturnType<typeof setInterval> | null,
  answers: {} as Record<string, string>,
  currentTaskIndex: 0,
  score: 0,
  mockTestId: 1 as number,
  isMiniMock: false,
}

const getAttempts = (): Attempt[] => {
  const raw = localStorage.getItem(storageKey)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x) => {
      if (!x || typeof x !== 'object') return false
      const r = x as Partial<Attempt>
      return       (
        ['speaking', 'writing', 'reading', 'listening'].includes(r.kind || '') &&
        typeof r.at === 'number' &&
        typeof r.textLen === 'number'
      )
    })
  } catch {
    return []
  }
}

const saveAttempt = (attempt: Attempt) => {
  const all = getAttempts()
  all.push(attempt)
  localStorage.setItem(storageKey, JSON.stringify(all))
}

/** Store and retrieve saved answer text per item (so it stays visible after save) */
const SAVED_ANSWERS_KEY = 'pte_saved_answers_v1'
function getSavedAnswersRoot(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SAVED_ANSWERS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}
function savedAnswerKey(exam: string, skill: string, taskType: string, idx: number): string {
  return `${exam}_${skill}_${taskType}_${idx}`
}
function getSavedAnswer(exam: string, skill: string, taskType: string, idx: number): string {
  const root = getSavedAnswersRoot()
  return root[savedAnswerKey(exam, skill, taskType, idx)] ?? ''
}
function setSavedAnswer(exam: string, skill: string, taskType: string, idx: number, text: string): void {
  const root = getSavedAnswersRoot()
  root[savedAnswerKey(exam, skill, taskType, idx)] = text
  localStorage.setItem(SAVED_ANSWERS_KEY, JSON.stringify(root))
}

const OPENAI_KEY_STORAGE = 'pte_openai_key'
function getOpenAIKey(): string {
  return localStorage.getItem(OPENAI_KEY_STORAGE) || import.meta.env.VITE_OPENAI_API_KEY || ''
}
function setOpenAIKey(key: string): void {
  if (key.trim()) localStorage.setItem(OPENAI_KEY_STORAGE, key.trim())
  else localStorage.removeItem(OPENAI_KEY_STORAGE)
}

const pageFromHash = (): Page => {
  const hash = window.location.hash || ''
  const normalized = hash.replace('#/', '').trim()
  if (
    [
      'practice',
      'mock',
      'materials',
      'bank',
      'progress',
      'guide',
      'videos',
      'tips',
      'home',
      'test',
      'dashboard',
      'account',
    ].includes(normalized)
  ) {
    return normalized as Page
  }
  return 'home'
}

const setHash = (page: Page) => {
  window.location.hash = `#/${page}`
}

const formatTime = (epochMs: number): string => {
  const d = new Date(epochMs)
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const escapeForText = (s: string): string => s.replace(/\s+/g, ' ').trim()
const escapeForTextarea = (s: string): string =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeAttr = (s: string): string => escapeForTextarea(s).replace(/"/g, '&quot;')

let audioPlaybackRate = 1
const AUDIO_SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5]
const audioSpeedSelectHtml = () =>
  `<label class="pte-audio-speed-wrap"><span class="pte-audio-speed-label muted">Speed</span><select class="pte-audio-speed" title="Playback speed">${AUDIO_SPEED_OPTIONS.map((r) => `<option value="${r}" ${r === audioPlaybackRate ? 'selected' : ''}>${r}x</option>`).join('')}</select></label>`

const playListeningAudio = (text: string, rate?: number) => {
  if (!('speechSynthesis' in window)) {
    toast('Audio not supported in this browser.')
    return
  }
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = rate ?? audioPlaybackRate
  u.pitch = 1
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  if (voices.length) u.voice = voices[0]
  window.speechSynthesis.speak(u)
  toast('Playing... Click Stop to stop.')
}

const stopListeningAudio = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    toast('Stopped.')
  }
}

const toast = (message: string) => {
  const el = document.querySelector<HTMLDivElement>('#pte-toast')
  if (!el) return
  el.textContent = message
  el.dataset.visible = 'true'
  window.setTimeout(() => {
    // In case user navigated quickly, this is safe.
    el.dataset.visible = 'false'
  }, 2500)
}

const renderHeader = (active: Page) => {
  if (active === 'test') {
    return `<header class="pte-header pte-header--minimal"><div class="pte-brand pte-brand--center"><span class="pte-brand__title">Prepare for your PTE Core exam — Canadian immigration &amp; citizenship</span></div></header>`
  }
  const user = getAuthUser()
  const profile = getProfile()
  const accountLabelRaw = user ? (profile?.display_name?.trim() || user.email || 'Account') : ''
  const accountLabel = escapeForTextarea(accountLabelRaw.length > 28 ? `${accountLabelRaw.slice(0, 26)}…` : accountLabelRaw)
  const authHtml = !isSupabaseConfigured()
    ? ''
    : user
      ? `<a href="#/account" class="pte-header-auth-link pte-header-chip pte-header-chip--account" title="Account">${accountLabel}</a>`
      : `<span class="pte-header-auth-pair">
          <a href="#/account" class="pte-header-auth-link pte-header-chip pte-header-chip--signin">Sign in</a>
          <a href="#/account" class="pte-header-auth-link pte-header-chip pte-header-chip--signup">Sign up</a>
        </span>`
  const headphoneSvg = `<svg class="pte-brand__headphone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`
  return `
    <header class="pte-header pte-header--centered">
      <a href="#/home" class="pte-logo-link" aria-label="PTE home">
        <div class="pte-brand pte-brand--center">
          <span class="pte-brand__title">${headphoneSvg}<span class="pte-brand__word">PTE</span> <span class="pte-brand__by">(Shiv)</span></span>
          <span class="pte-brand__tag">Prepare for your PTE Core exam — Canadian immigration &amp; citizenship</span>
          <span class="pte-brand__sub">Practice • Mock Test • Real Exam Ready</span>
        </div>
      </a>
      <div class="pte-header-actions">
        <a href="#/home" class="pte-header-bar-link pte-header-chip pte-header-chip--home">← Home</a>
        ${authHtml}
      </div>
    </header>
  `
}

const renderHome = (m: DashboardMetrics): string => {
  return `
    <main class="pte-main pte-main--home-combined">
      <section class="pte-hero pte-hero--infographic">
        <div class="pte-hero__actions-stack">
          <div class="pte-hero__actions-center pte-hero__actions-top">
            <button type="button" class="pte-btn pte-btn--hero pte-btn--start" data-go="practice">
              <span class="pte-btn__icon">▶</span> Start Practice
            </button>
            <button type="button" class="pte-btn pte-btn--hero pte-btn--start pte-btn--tips" data-go="tips">Tips &amp; Tricks</button>
          </div>
          <div class="pte-hero__actions-row pte-hero__actions-row--five">
            <button type="button" class="pte-btn pte-btn--hero pte-btn--color-2" data-go="mock">Mock Test</button>
            <button type="button" class="pte-btn pte-btn--hero pte-btn--color-3" id="pte-jump-overview">Charts &amp; progress</button>
            <button type="button" class="pte-btn pte-btn--hero pte-btn--color-4" data-scroll-to="pte-clb-section">CLB Score Table</button>
            <button type="button" class="pte-btn pte-btn--hero pte-btn--color-5" data-go="guide">How to Practice</button>
          </div>
        </div>
      </section>

      <section class="pte-home-clb pte-card" id="pte-clb-section">
        <h2 class="pte-home-clb__title">PTE Core vs PTE Academic Scores</h2>
        <p class="pte-home-clb__intro">PTE Core and PTE Academic both use the 10–90 scoring scale. <strong>PTE Core scores are aligned with Canadian Language Benchmarks (CLB)</strong> for immigration and work visa applications. PTE Academic scores are used directly for university admission.</p>

        <div class="pte-clb-table-wrap">
          <table class="pte-clb-table" cellspacing="0" cellpadding="0">
            <thead>
              <tr>
                <th colspan="5" class="pte-clb-table__main-header">PTE Core → CLB Score Conversion</th>
              </tr>
              <tr>
                <th class="pte-clb-table__clb-header">CLB Level</th>
                <th class="pte-clb-table__teal-header">Listening</th>
                <th class="pte-clb-table__pink-header">Reading</th>
                <th class="pte-clb-table__teal-header">Speaking</th>
                <th class="pte-clb-table__pink-header">Writing</th>
              </tr>
            </thead>
            <tbody>
              <tr><td class="pte-clb-table__clb-cell">10</td><td class="pte-clb-table__teal-cell">89–90</td><td class="pte-clb-table__pink-cell">88–90</td><td class="pte-clb-table__teal-cell">89–90</td><td class="pte-clb-table__pink-cell">90</td></tr>
              <tr><td class="pte-clb-table__clb-cell">9</td><td class="pte-clb-table__teal-cell">82–88</td><td class="pte-clb-table__pink-cell">78–87</td><td class="pte-clb-table__teal-cell">84–88</td><td class="pte-clb-table__pink-cell">88–89</td></tr>
              <tr><td class="pte-clb-table__clb-cell">8</td><td class="pte-clb-table__teal-cell">71–81</td><td class="pte-clb-table__pink-cell">69–77</td><td class="pte-clb-table__teal-cell">76–83</td><td class="pte-clb-table__pink-cell">79–87</td></tr>
              <tr><td class="pte-clb-table__clb-cell">7</td><td class="pte-clb-table__teal-cell">60–70</td><td class="pte-clb-table__pink-cell">60–68</td><td class="pte-clb-table__teal-cell">68–75</td><td class="pte-clb-table__pink-cell">69–78</td></tr>
              <tr><td class="pte-clb-table__clb-cell">6</td><td class="pte-clb-table__teal-cell">50–59</td><td class="pte-clb-table__pink-cell">51–59</td><td class="pte-clb-table__teal-cell">59–67</td><td class="pte-clb-table__pink-cell">60–68</td></tr>
              <tr><td class="pte-clb-table__clb-cell">5</td><td class="pte-clb-table__teal-cell">39–49</td><td class="pte-clb-table__pink-cell">42–50</td><td class="pte-clb-table__teal-cell">51–58</td><td class="pte-clb-table__pink-cell">51–59</td></tr>
              <tr><td class="pte-clb-table__clb-cell">4</td><td class="pte-clb-table__teal-cell">28–38</td><td class="pte-clb-table__pink-cell">33–41</td><td class="pte-clb-table__teal-cell">42–50</td><td class="pte-clb-table__pink-cell">41–50</td></tr>
              <tr><td class="pte-clb-table__clb-cell">3</td><td class="pte-clb-table__teal-cell">18–27</td><td class="pte-clb-table__pink-cell">24–32</td><td class="pte-clb-table__teal-cell">34–41</td><td class="pte-clb-table__pink-cell">32–40</td></tr>
            </tbody>
          </table>
        </div>

        <div class="pte-comparison-section">
          <h3 class="pte-comparison__title">PTE Core vs PTE Academic: Key Differences</h3>
          <div class="pte-comparison-grid">
            <div class="pte-comparison-card pte-comparison-card--core">
              <h4>PTE Core</h4>
              <p><strong>Purpose:</strong> For permanent residency (PR), work visas, and immigration.</p>
              <p><strong>Accepted by:</strong> IRCC (Canadian immigration authority).</p>
              <p><strong>Speaking &amp; Writing tasks:</strong> Personal Introduction (unscored), Read Aloud, Repeat Sentence, Describe Image, Respond to Situation, Answer Short Question, Summarize Written Text, Write Email.</p>
              <p><strong>Task focus:</strong> Work and life-focused. Writing emails for workplace communication. Responding to real-life situations. Directly aligned with CLB for immigration.</p>
            </div>
            <div class="pte-comparison-card pte-comparison-card--academic">
              <h4>PTE Academic</h4>
              <p><strong>Purpose:</strong> For student visas and university or college admissions.</p>
              <p><strong>Accepted by:</strong> Universities and colleges abroad, governments for study permits.</p>
              <p><strong>Speaking &amp; Writing tasks:</strong> Personal Introduction, Read Aloud, Repeat Sentence, Describe Image, Re-tell Lecture, Respond to Situation, Summarize Group Discussion, Answer Short Question, Summarize Written Text, Write Essay.</p>
              <p><strong>Task focus:</strong> Academic-focused. Re-telling lectures, 200–300 word essays, summarizing group discussions. Tests university-level lectures and formal academic writing.</p>
            </div>
          </div>
          <p class="pte-comparison__note muted"><em>Note: PTE Academic is also accepted for Australia PR.</em></p>
        </div>

        <div class="pte-reddit-insight pte-card">
          <strong>Reddit Insights:</strong> Based on test-taker experiences, many candidates find PTE Core speaking tasks more practical, while PTE Academic writing requires stronger academic vocabulary and structure.
        </div>
      </section>

      ${renderHomeDashboardSection(m)}
    </main>
  `
}

const WRITING_TASK_LABELS: Record<WritingTaskType, string> = {
  summarize_written_text: 'Summarize written text',
  write_email: 'Write email',
}

const SPEAKING_TASK_LABELS: Record<SpeakingTaskType, string> = {
  read_aloud: 'Read aloud',
  repeat_sentence: 'Repeat sentence',
  describe_image: 'Describe image',
  respond_to_situation: 'Respond to a situation',
  retell_lecture: 'Re-tell lecture',
  answer_short_question: 'Answer short question',
}

const SPEAKING_TASK_ABBR: Record<SpeakingTaskType, string> = {
  read_aloud: 'RA',
  repeat_sentence: 'RS',
  describe_image: 'DI',
  respond_to_situation: 'RTS',
  retell_lecture: 'RL',
  answer_short_question: 'ASQ',
}

const SPEAKING_ORDER_CORE: SpeakingTaskType[] = ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'answer_short_question']
function getNextSpeakingIndex(all: SpeakingItem[], currentType: SpeakingTaskType): number {
  const order = SPEAKING_ORDER_CORE
  const idx = order.indexOf(currentType)
  const nextType = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : order[0]
  const first = all.findIndex((i) => i.type === nextType)
  return first >= 0 ? first : 0
}

const READING_TASK_LABELS: Record<ReadingTaskType, string> = {
  multiple_choice_single: 'Multiple choice (single)',
  multiple_choice_multiple: 'Multiple choice (multiple)',
  reorder_paragraphs: 'Re-order paragraphs',
  fill_blanks_reading: 'Fill in blanks (Reading)',
  fill_blanks_rw: 'Fill in blanks (R&W)',
}
const READING_TASK_ABBR: Record<ReadingTaskType, string> = {
  multiple_choice_single: 'MCS',
  multiple_choice_multiple: 'MCM',
  reorder_paragraphs: 'ROP',
  fill_blanks_reading: 'FIB-R',
  fill_blanks_rw: 'FIB-RW',
}
const LISTENING_TASK_LABELS: Record<ListeningTaskType, string> = {
  summarize_spoken_text: 'Summarize spoken text',
  multiple_choice_single: 'Multiple choice (single)',
  multiple_choice_multiple: 'Multiple choice (multiple)',
  fill_blanks_listening: 'Fill in blanks',
  write_from_dictation: 'Write from dictation',
}
const LISTENING_TASK_ABBR: Record<ListeningTaskType, string> = {
  summarize_spoken_text: 'SST',
  multiple_choice_single: 'MCS',
  multiple_choice_multiple: 'MCM',
  fill_blanks_listening: 'FIB',
  write_from_dictation: 'WFD',
}

/** Mobile-style hub card: progress, New, Prediction (top-to-bottom list). */
const hubCardHtml = (opts: {
  abbr: string
  title: string
  skill: 'speaking' | 'writing' | 'reading' | 'listening'
  taskType: string
  total: number
  completed: number
  predictionCount: number
}): string => {
  const { abbr, title, skill, taskType, total, completed, predictionCount } = opts
  const newCount = Math.max(0, total - completed)
  const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 1000) / 10) : 0
  return `
    <button type="button" class="pte-task-hub-card" data-hub-skill="${skill}" data-hub-task="${taskType.replace(/"/g, '')}">
      <span class="pte-task-hub-card__icon" aria-hidden="true"><span class="pte-task-hub-card__abbr">${abbr}</span></span>
      <div class="pte-task-hub-card__body">
        <div class="pte-task-hub-card__row">
          <span class="pte-task-hub-card__title">${title}</span>
          <span class="pte-task-hub-card__fraction">${completed} / ${total}</span>
        </div>
        <div class="pte-task-hub-card__bar" role="progressbar" aria-valuenow="${completed}" aria-valuemax="${total}" aria-label="Progress">
          <span class="pte-task-hub-card__bar-fill" style="width:${pct}%"></span>
        </div>
        <div class="pte-task-hub-card__meta">
          <div><span class="pte-task-hub-card__meta-num">${newCount}</span><span class="pte-task-hub-card__meta-label">New</span></div>
          <div><span class="pte-task-hub-card__meta-num">${predictionCount}</span><span class="pte-task-hub-card__meta-label">Prediction</span></div>
        </div>
      </div>
    </button>`
}

const renderPractice = (): string => {
  const skill = appState.practiceSkill
  const examKey = 'core' as ExamKey

  const allWritingItems = getWritingItems()
  let filteredWriting = writingState.taskType ? allWritingItems.filter((i) => i.type === writingState.taskType) : allWritingItems
  const totalWriting = filteredWriting.length
  const writingIndex = totalWriting > 0 ? Math.min(writingState.index, totalWriting - 1) : 0
  const currentWriting: WritingItem | null = filteredWriting[writingIndex] ?? null

  const writingStableIndex =
    currentWriting
      ? allWritingItems.filter((i) => i.type === currentWriting.type).findIndex((i) => i === currentWriting)
      : -1

  const writingTaskTypesOrder: WritingTaskType[] = ['summarize_written_text', 'write_email']
  const writingAllDone = writingTaskTypesOrder.reduce((sum, t) => sum + countCompleted(examKey, 'writing', t), 0)
  const writingExamOrderCard =
    allWritingItems.length > 0
      ? `<button type="button" class="pte-task-hub-card pte-task-hub-card--exam" data-hub-skill="writing" data-hub-task="all">
    <span class="pte-task-hub-card__icon" aria-hidden="true"><span class="pte-task-hub-card__abbr">EXAM</span></span>
    <div class="pte-task-hub-card__body">
      <div class="pte-task-hub-card__row">
        <span class="pte-task-hub-card__title">Real exam order – tasks 1 after another</span>
        <span class="pte-task-hub-card__fraction">${writingAllDone} / ${allWritingItems.length}</span>
      </div>
      <div class="pte-task-hub-card__bar" role="progressbar" aria-valuenow="${writingAllDone}" aria-valuemax="${allWritingItems.length}" aria-label="Progress">
        <span class="pte-task-hub-card__bar-fill" style="width:${allWritingItems.length > 0 ? Math.min(100, (writingAllDone / allWritingItems.length) * 100) : 0}%"></span>
      </div>
      <p class="pte-task-hub-card__hint muted">SWT → Write Email (like the real test)</p>
    </div>
  </button>`
      : ''
  const writingHubCards =
    allWritingItems.length > 0
      ? writingTaskTypesOrder
          .map((t) => {
            const items = allWritingItems.filter((i) => i.type === t)
            const total = items.length
            if (total === 0) return ''
            const done = countCompleted(examKey, 'writing', t)
            const pred = items.filter((w) => (w as WritingItem & { isPrediction?: boolean }).isPrediction).length
            const abbr = t === 'summarize_written_text' ? 'SWT' : 'WE'
            return hubCardHtml({
              abbr,
              title: WRITING_TASK_LABELS[t],
              skill: 'writing',
              taskType: t,
              total,
              completed: done,
              predictionCount: pred,
            })
          })
          .join('')
      : ''

  const writingHubSection = `
    <section class="pte-writing-practice pte-writing-practice--hub" aria-label="Writing tasks">
      ${hubSampleCardHtml('writing')}
      <p class="pte-task-hub-hint muted">Tasks are listed <strong>top to bottom</strong>. Open a task, answer, then <strong>Save attempt</strong> to mark it complete.</p>
      <div class="pte-task-hub-list">${writingExamOrderCard}${writingHubCards}</div>
    </section>`

  // Speaking: use new ~1000 samples, one-at-a-time UI
  const allSpeakingItems = getSpeakingItems('core')
  const speakingTaskTypes: SpeakingTaskType[] = ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'answer_short_question']
  let filteredSpeaking = speakingState.taskType
    ? allSpeakingItems.filter((i) => i.type === speakingState.taskType)
    : allSpeakingItems
  const hasPrediction = ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'answer_short_question'].includes(speakingState.taskType || '')
  if (hasPrediction && speakingState.predictionOnly) {
    filteredSpeaking = filteredSpeaking.filter((i) => (i as SpeakingItem & { isPrediction?: boolean }).isPrediction)
  }
  const totalSpeaking = filteredSpeaking.length
  const currentItemIsDi = filteredSpeaking[Math.min(speakingState.index, totalSpeaking - 1)]?.type === 'describe_image'
  const isDescribeImageBatch = speakingState.taskType === 'describe_image' || (!speakingState.taskType && currentItemIsDi)
  const firstDiIndex = speakingState.taskType === 'describe_image'
    ? 0
    : allSpeakingItems.findIndex((i) => i.type === 'describe_image')
  const batchStart = isDescribeImageBatch
    ? speakingState.taskType === 'describe_image'
      ? Math.min(Math.floor(speakingState.index / 3) * 3, Math.max(0, totalSpeaking - 1))
      : Math.min(firstDiIndex + Math.floor((speakingState.index - firstDiIndex) / 3) * 3, Math.max(0, totalSpeaking - 3))
    : speakingState.index
  const maxDiInBatch = isDescribeImageBatch ? Math.min(2, Math.max(0, totalSpeaking - 1 - batchStart)) : 0
  const safeDiIndex = isDescribeImageBatch ? Math.min(speakingState.diImageIndex, maxDiInBatch) : 0
  if (isDescribeImageBatch && speakingState.diImageIndex > maxDiInBatch) speakingState.diImageIndex = maxDiInBatch
  const speakingIndex = totalSpeaking > 0 ? Math.min(isDescribeImageBatch ? batchStart + safeDiIndex : speakingState.index, totalSpeaking - 1) : 0
  const currentSpeaking: SpeakingItem | null = filteredSpeaking[speakingIndex] ?? null

  const speakingStableIndex = currentSpeaking
    ? allSpeakingItems.filter((i) => i.type === currentSpeaking.type).findIndex((i) => i === currentSpeaking)
    : -1

  const speakingAllDone = speakingTaskTypes.reduce((sum, t) => sum + countCompleted(examKey, 'speaking', t), 0)
  const speakingExamOrderCard = `<button type="button" class="pte-task-hub-card pte-task-hub-card--exam" data-hub-skill="speaking" data-hub-task="all">
    <span class="pte-task-hub-card__icon" aria-hidden="true"><span class="pte-task-hub-card__abbr">EXAM</span></span>
    <div class="pte-task-hub-card__body">
      <div class="pte-task-hub-card__row">
        <span class="pte-task-hub-card__title">Real exam order – tasks 1 after another</span>
        <span class="pte-task-hub-card__fraction">${speakingAllDone} / ${allSpeakingItems.length}</span>
      </div>
      <div class="pte-task-hub-card__bar" role="progressbar" aria-valuenow="${speakingAllDone}" aria-valuemax="${allSpeakingItems.length}" aria-label="Progress">
        <span class="pte-task-hub-card__bar-fill" style="width:${allSpeakingItems.length > 0 ? Math.min(100, (speakingAllDone / allSpeakingItems.length) * 100) : 0}%"></span>
      </div>
      <p class="pte-task-hub-card__hint muted">RA → RS → DI → RTS → ASQ (like the real test)</p>
    </div>
  </button>`

  const speakingHubCards = speakingTaskTypes
    .map((t) => {
      const items = allSpeakingItems.filter((i) => i.type === t)
      const total = items.length
      const done = countCompleted(examKey, 'speaking', t)
      const pred = items.filter((i) => (i as SpeakingItem & { isPrediction?: boolean }).isPrediction).length
      return hubCardHtml({
        abbr: SPEAKING_TASK_ABBR[t],
        title: SPEAKING_TASK_LABELS[t],
        skill: 'speaking',
        taskType: t,
        total,
        completed: done,
        predictionCount: pred,
      })
    })
    .join('')

  const speakingHubSection = `
    <section class="pte-speaking-practice pte-speaking-practice--hub" aria-label="Speaking tasks">
      ${hubSampleCardHtml('speaking')}
      <p class="pte-task-hub-hint muted">Tasks are listed <strong>top to bottom</strong>. Open a task, answer, then <strong>Save attempt</strong> to mark it complete.</p>
      <div class="pte-task-hub-list">${speakingExamOrderCard}${speakingHubCards}</div>
    </section>`

  const speakingTaskTabs = speakingTaskTypes
    .map((t) => {
      const count = allSpeakingItems.filter((i) => i.type === t).length
      const label = SPEAKING_TASK_LABELS[t]
      const active = speakingState.taskType === t
      return `<button type="button" class="pte-speaking-task-tab ${active ? 'is-active' : ''}" data-speaking-task="${t}">${label} (${count})</button>`
    })
    .join('')

  const allTabHtml = `<button type="button" class="pte-speaking-task-tab ${!speakingState.taskType ? 'is-active' : ''}" data-speaking-task="">All (${getSpeakingCount('core')})</button>`

  const speakingCardHtml = currentSpeaking
    ? (() => {
        const p = currentSpeaking
        const showSpokenRecorder = ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'retell_lecture', 'answer_short_question'].includes(p.type)
        const transcribeBtnHtml = showSpokenRecorder
          ? '<button type="button" class="pte-btn pte-btn--outline pte-transcribe-free-btn">Transcribe (free)</button>'
          : ''
        const storedFb = getStoredFeedback('speaking', p.type, speakingStableIndex >= 0 ? speakingStableIndex : 0)
        const feedbackHtml = storedFb
          ? ` <div class="pte-check-feedback pte-check-feedback--${storedFb.status}" aria-live="polite">${storedFb.html}</div>`
          : ` <div class="pte-check-feedback pte-check-feedback--hidden" aria-live="polite"></div>`
        const modelHtml = `<div class="pte-model-answer-wrap">
            ${transcribeBtnHtml}
            <button type="button" class="pte-btn pte-btn--outline pte-check-answer-btn">Check my answer</button>
            <button type="button" class="pte-btn pte-btn--outline pte-show-answer-btn" id="pte-speaking-show-answer">Show answer</button>
            <div class="pte-model-answer pte-model-answer--hidden muted" id="pte-speaking-answer"><strong>Model:</strong> ${p.modelAnswer.replace(/</g, '&lt;')}</div>
          </div>${feedbackHtml}`
        const imgHtml = p.imageSvg ? `<div class="pte-describe-image-wrap">${p.imageSvg}</div>` : ''
        const audioHtml =
          p.audioText || (p.type === 'respond_to_situation' || p.type === 'retell_lecture' || p.type === 'repeat_sentence')
            ? `<div class="pte-audio-btns">
              <button type="button" class="pte-audio-btn pte-audio-btn--play" data-audio="${String(p.audioText || p.modelAnswer).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/\n/g, ' ')}" title="Play"><span class="pte-audio-btn__icon">▶</span> Play</button>
              <button type="button" class="pte-audio-btn pte-audio-btn--stop" title="Stop"><span class="pte-audio-btn__icon">■</span> Stop</button>
              ${audioSpeedSelectHtml()}
            </div>`
            : ''
        const showPassage = p.type === 'read_aloud'
        const passageHtml = showPassage ? `<div class="pte-read-aloud-passage">${p.modelAnswer.replace(/</g, '&lt;')}</div>` : ''
        const recorderHint =
          p.type === 'repeat_sentence'
            ? '1) <strong>Play</strong> to listen → 2) Click <strong>Record</strong> when ready → 3) Repeat the sentence → 4) <strong>Transcribe</strong> → 5) <strong>Check</strong>. No text is shown.'
            : p.type === 'describe_image'
              ? 'Click <strong>Record</strong> when ready. Real exam: 3 images, 40 sec each. Describe within 40 sec, then <strong>Transcribe</strong> and <strong>Check</strong>.'
              : '<strong>Click Record when you are ready.</strong> Do not rush. Use prep time. Then <strong>Transcribe (free)</strong> → <strong>Check my answer</strong>.'
        const recorderHtml = showSpokenRecorder
          ? `<div class="pte-speaking-recorder" id="pte-speaking-recorder">
        <div class="pte-speaking-start-prompt">
          <p class="pte-speaking-start-text">Ready? Click below to start speaking.</p>
          <p class="pte-speaking-recorder__hint muted">${recorderHint}</p>
        </div>
        <div class="pte-speaking-recorder__row">
          <button type="button" class="pte-btn pte-btn--primary pte-btn--large pte-btn--rec-start" id="pte-speaking-rec-start" aria-label="Start recording">● Start speaking</button>
          <button type="button" class="pte-btn pte-btn--rec-stop" id="pte-speaking-rec-stop" disabled aria-label="Stop recording">■ Stop</button>
          <button type="button" class="pte-btn pte-btn--outline" id="pte-speaking-rec-pause" disabled aria-label="Pause recording">⏸ Pause</button>
          <button type="button" class="pte-btn pte-btn--outline" id="pte-speaking-rec-play" disabled aria-label="Play recording">▶ Play</button>
          <button type="button" class="pte-btn pte-btn--outline" id="pte-speaking-rec-clear" disabled>Re-record</button>
        </div>
        <p class="pte-speaking-recorder__status muted" id="pte-speaking-rec-status" aria-live="polite">Ready to record.</p>
        <canvas class="pte-speaking-waveform" id="pte-speaking-waveform" width="280" height="48" aria-hidden="true"></canvas>
        <audio class="pte-speaking-recorder__audio" id="pte-speaking-rec-playback" controls></audio>
      </div>`
          : ''
        const responseLabel = showSpokenRecorder ? 'Type what you said (to check your answer)' : 'Your response'
        const responsePlaceholder = showSpokenRecorder
          ? 'Type what you said here, then click Check to compare with the model…'
          : 'Type or paste your response...'
        return `
    <div class="pte-card pte-practice-card pte-practice-card--speaking" data-kind="speaking" data-skill="speaking" data-task-type="${p.type}" data-item-index="${speakingStableIndex >= 0 ? speakingStableIndex : ''}" data-speaking-task-type="${p.type}" data-speaking-item-index="${speakingStableIndex >= 0 ? speakingStableIndex : ''}" data-di-batch-start="${p.type === 'describe_image' ? batchStart : ''}" data-di-image-index="${p.type === 'describe_image' ? safeDiIndex : ''}" data-total-speaking="${p.type === 'describe_image' ? totalSpeaking : ''}">
      <div class="pte-speaking-header">
        <span class="pte-speaking-type">${SPEAKING_TASK_LABELS[p.type]}</span>
        ${(p as SpeakingItem & { isPrediction?: boolean }).isPrediction ? '<span class="pte-badge pte-badge--prediction" title="High-frequency / prediction material">Prediction</span>' : ''}
        <span class="pte-speaking-counter">${p.type === 'describe_image' ? `Image ${safeDiIndex + 1} of ${maxDiInBatch + 1} — Question ${Math.floor(batchStart / 3) + 1}` : `Sample ${speakingIndex + 1} of ${totalSpeaking}`}</span>
      </div>
      ${practiceTimerHtml(p.type, true)}
      <div class="pte-prompt">
        ${imgHtml}
        <div class="pte-prompt__text">${(p.type === 'repeat_sentence' ? 'You will hear a sentence once. After the audio ends, repeat it clearly.' : p.prompt).replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>
        ${passageHtml}
        ${audioHtml || ''}
      </div>
      ${recorderHtml}
      <label class="pte-label">${responseLabel}</label>
      <textarea class="pte-textarea pte-practice-input" id="pte-speaking-input" rows="3" placeholder="${responsePlaceholder.replace(/"/g, '&quot;')}">${escapeForTextarea(getSavedAnswer('core', 'speaking', p.type, speakingStableIndex >= 0 ? speakingStableIndex : 0))}</textarea>
      <div class="pte-actions">
        <button type="button" class="pte-btn pte-btn--primary pte-practice-submit">Save attempt</button>
        ${modelHtml}
      </div>
      <div class="pte-speaking-nav">
        <button type="button" class="pte-btn" id="pte-speaking-prev" ${speakingIndex <= 0 ? 'disabled' : ''}>← Previous</button>
        <button type="button" class="pte-btn" id="pte-speaking-next" ${speakingIndex >= totalSpeaking - 1 ? 'disabled' : ''}>Next →</button>
      </div>
    </div>`
      })()
    : `
    <div class="pte-card pte-practice-card pte-practice-card--speaking">
      <p class="muted">Select a task type above to start practicing. You have ${getSpeakingCount('core')} speaking samples.</p>
    </div>`

  const predictionCount = speakingState.taskType
    ? allSpeakingItems.filter((i) => i.type === speakingState.taskType && (i as SpeakingItem & { isPrediction?: boolean }).isPrediction).length
    : 0
  const taskTotalCount = speakingState.taskType
    ? allSpeakingItems.filter((i) => i.type === speakingState.taskType).length
    : 0
  const predictionToggleHtml =
    skill === 'speaking' && hasPrediction && predictionCount > 0
      ? `<label class="pte-prediction-toggle"><input type="checkbox" id="pte-prediction-only" ${speakingState.predictionOnly ? 'checked' : ''}> Prediction only (${predictionCount} of ${taskTotalCount}) – higher chance in exam</label>`
      : ''

  const speakingSectionHtml =
    skill === 'speaking'
      ? speakingState.practiceView === 'hub'
        ? speakingHubSection
        : `
      <section class="pte-speaking-practice pte-speaking-practice--task">
        <button type="button" class="pte-task-hub-back" id="pte-speaking-hub-back">← All speaking tasks</button>
        <div class="pte-speaking-tabs-wrap">
          <div class="pte-speaking-tabs">
            ${allTabHtml}
            ${speakingTaskTabs}
          </div>
          ${predictionToggleHtml}
        </div>
        <div class="pte-speaking-content">
          ${speakingCardHtml}
        </div>
      </section>`
      : ''

  // PTE Core: one-at-a-time writing UI (Pearson format – instructions, source text, word count, Cut/Copy/Paste)
  const writingSectionHtml =
    skill === 'writing'
      ? allWritingItems.length > 0
        ? writingState.practiceView === 'hub'
          ? writingHubSection
          : `
      <section class="pte-writing-practice pte-writing-practice--task">
        <button type="button" class="pte-task-hub-back" id="pte-writing-hub-back">← All writing tasks</button>
        <div class="pte-writing-tabs-wrap">
          <div class="pte-speaking-tabs">
            <button type="button" class="pte-speaking-task-tab ${!writingState.taskType ? 'is-active' : ''}" data-writing-task="">All (${getWritingCount()})</button>
            <button type="button" class="pte-speaking-task-tab ${writingState.taskType === 'summarize_written_text' ? 'is-active' : ''}" data-writing-task="summarize_written_text">Summarize written text (${getWritingCount('summarize_written_text')})</button>
            <button type="button" class="pte-speaking-task-tab ${writingState.taskType === 'write_email' ? 'is-active' : ''}" data-writing-task="write_email">Write email (${getWritingCount('write_email')})</button>
          </div>
        </div>
        <div class="pte-writing-content">
          ${
            currentWriting
              ? `
          <div class="pte-card pte-practice-card pte-practice-card--writing" data-kind="writing" data-skill="writing" data-task-type="${currentWriting.type}" data-item-index="${writingStableIndex >= 0 ? writingStableIndex : ''}" data-writing-task-type="${currentWriting.type}" data-writing-item-index="${writingStableIndex >= 0 ? writingStableIndex : ''}">
            <div class="pte-speaking-header">
              <span class="pte-speaking-type">${WRITING_TASK_LABELS[currentWriting.type]}</span>
              <span class="pte-speaking-counter">Sample ${writingIndex + 1} of ${totalWriting}</span>
            </div>
            ${practiceTimerHtml(currentWriting.type)}
            <div class="pte-prompt">
              ${currentWriting.instruction ? `<p class="pte-instruction muted">${currentWriting.instruction.replace(/</g, '&lt;')}</p>` : ''}
              <div class="pte-prompt__label">${currentWriting.prompt.replace(/</g, '&lt;')}</div>
              <div class="pte-prompt__text">${(currentWriting.sourceText || currentWriting.prompt).replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>
            </div>
            <label class="pte-label">Your answer (${currentWriting.wordLimit.min}–${currentWriting.wordLimit.max} words)</label>
            <textarea class="pte-textarea pte-practice-input pte-writing-input" id="pte-writing-input" rows="5" placeholder="Type your response...">${escapeForTextarea(getSavedAnswer('core', 'writing', currentWriting.type, writingStableIndex >= 0 ? writingStableIndex : 0))}</textarea>
            <div class="pte-writing-toolbar">
              <button type="button" class="pte-btn pte-btn--outline pte-btn--small" data-action="cut">Cut</button>
              <button type="button" class="pte-btn pte-btn--outline pte-btn--small" data-action="copy">Copy</button>
              <button type="button" class="pte-btn pte-btn--outline pte-btn--small" data-action="paste">Paste</button>
              <span class="pte-word-count muted">Total Word Count: <strong id="pte-writing-word-count">0</strong></span>
            </div>
            <div class="pte-actions">
              <button type="button" class="pte-btn pte-btn--primary pte-practice-submit">Save attempt</button>
              <div class="pte-model-answer-wrap">
                <button type="button" class="pte-btn pte-btn--outline pte-check-answer-btn">Check my answer</button>
                <button type="button" class="pte-btn pte-btn--outline pte-show-answer-btn" id="pte-writing-show-answer">Show answer</button>
                <div class="pte-model-answer pte-model-answer--hidden muted" id="pte-writing-answer"><strong>Model:</strong> ${currentWriting.modelAnswer.replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>
              </div>
            </div>
            ${((): string => { const w = getStoredFeedback('writing', currentWriting.type, writingStableIndex >= 0 ? writingStableIndex : 0); return w ? `<div class="pte-check-feedback pte-check-feedback--${w.status}" aria-live="polite">${w.html}</div>` : '<div class="pte-check-feedback pte-check-feedback--hidden" aria-live="polite"></div>'; })()}
            <div class="pte-speaking-nav">
              <button type="button" class="pte-btn" id="pte-writing-prev" ${writingIndex <= 0 ? 'disabled' : ''}>← Previous</button>
              <button type="button" class="pte-btn" id="pte-writing-next" ${writingIndex >= totalWriting - 1 ? 'disabled' : ''}>Next →</button>
            </div>
          </div>`
              : `
          <div class="pte-card pte-practice-card pte-practice-card--writing">
            <p class="muted">Select a task type above. You have ${getWritingCount()} writing samples.</p>
          </div>`
          }
        </div>
      </section>`
        : `
      <section class="pte-writing-practice">
        <div class="pte-card pte-practice-card pte-practice-card--writing"><p class="muted">PTE Core writing: Summarize written text (25–50 words) and Write email (50–150 words). ${getWritingCount()} tasks available.</p></div>
      </section>`
    : ''

  const allReadingItems = getReadingItems('core')
  const readingTaskTypes: ReadingTaskType[] = [
    'multiple_choice_single',
    'multiple_choice_multiple',
    'reorder_paragraphs',
    'fill_blanks_reading',
    'fill_blanks_rw',
  ]
  let filteredReading = readingState.taskType
    ? allReadingItems.filter((i) => i.type === readingState.taskType)
    : allReadingItems
  const totalReading = filteredReading.length
  const readingIndex = totalReading > 0 ? Math.min(readingState.index, totalReading - 1) : 0
  const currentReading: ReadingItem | null = filteredReading[readingIndex] ?? null
  const readingStableIndex =
    currentReading
      ? allReadingItems.filter((i) => i.type === currentReading.type).findIndex((i) => i === currentReading)
      : -1

  const readingAllDone = readingTaskTypes.reduce((sum, t) => sum + countCompleted(examKey, 'reading', t), 0)
  const readingExamOrderCard = `<button type="button" class="pte-task-hub-card pte-task-hub-card--exam" data-hub-skill="reading" data-hub-task="all">
    <span class="pte-task-hub-card__icon" aria-hidden="true"><span class="pte-task-hub-card__abbr">EXAM</span></span>
    <div class="pte-task-hub-card__body">
      <div class="pte-task-hub-card__row">
        <span class="pte-task-hub-card__title">Real exam order – tasks 1 after another</span>
        <span class="pte-task-hub-card__fraction">${readingAllDone} / ${allReadingItems.length}</span>
      </div>
      <div class="pte-task-hub-card__bar" role="progressbar" aria-valuenow="${readingAllDone}" aria-valuemax="${allReadingItems.length}" aria-label="Progress">
        <span class="pte-task-hub-card__bar-fill" style="width:${allReadingItems.length > 0 ? Math.min(100, (readingAllDone / allReadingItems.length) * 100) : 0}%"></span>
      </div>
      <p class="pte-task-hub-card__hint muted">MCS → MCM → Reorder → FIB-R → FIB-RW (like the real test)</p>
    </div>
  </button>`

  const readingHubCards = readingTaskTypes
    .map((t) => {
      const items = allReadingItems.filter((i) => i.type === t)
      const total = items.length
      const done = countCompleted(examKey, 'reading', t)
      const pred = items.filter((i) => (i as ReadingItem & { isPrediction?: boolean }).isPrediction).length
      return hubCardHtml({
        abbr: READING_TASK_ABBR[t],
        title: READING_TASK_LABELS[t],
        skill: 'reading',
        taskType: t,
        total,
        completed: done,
        predictionCount: pred,
      })
    })
    .join('')

  const readingHubSection = `
    <section class="pte-reading-practice pte-reading-practice--hub" aria-label="Reading tasks">
      ${hubSampleCardHtml('reading')}
      <p class="pte-task-hub-hint muted">Tasks are listed <strong>top to bottom</strong>. Open a task, answer, then <strong>Save attempt</strong> to mark it complete.</p>
      <div class="pte-task-hub-list">${readingExamOrderCard}${readingHubCards}</div>
    </section>`

  const readingTaskTabs = readingTaskTypes
    .map((t) => {
      const count = allReadingItems.filter((i) => i.type === t).length
      const active = readingState.taskType === t
      return `<button type="button" class="pte-speaking-task-tab ${active ? 'is-active' : ''}" data-reading-task="${t}">${READING_TASK_LABELS[t]} (${count})</button>`
    })
    .join('')
  const readingAllTabHtml = `<button type="button" class="pte-speaking-task-tab ${!readingState.taskType ? 'is-active' : ''}" data-reading-task="">All (${getReadingCount('core')})</button>`

  const readingCardHtml = currentReading
    ? (() => {
        const p = currentReading
        return `
    <div class="pte-card pte-practice-card pte-practice-card--reading" data-kind="reading" data-skill="reading" data-task-type="${p.type}" data-item-index="${readingStableIndex >= 0 ? readingStableIndex : ''}" data-reading-task-type="${p.type}" data-reading-item-index="${readingStableIndex >= 0 ? readingStableIndex : ''}">
      <div class="pte-speaking-header">
        <span class="pte-speaking-type">${READING_TASK_LABELS[p.type]}</span>
        ${(p as ReadingItem & { isPrediction?: boolean }).isPrediction ? '<span class="pte-badge pte-badge--prediction" title="Prediction">Prediction</span>' : ''}
        <span class="pte-speaking-counter">Sample ${readingIndex + 1} of ${totalReading}</span>
      </div>
      ${practiceTimerHtml(p.type)}
      <div class="pte-prompt">
        <div class="pte-prompt__text">${p.prompt.replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>
        ${p.options ? `<div class="pte-prompt__options muted">${p.options.replace(/</g, '&lt;')}</div>` : ''}
      </div>
      <label class="pte-label">Your response</label>
      <textarea class="pte-textarea pte-practice-input" id="pte-reading-input" rows="3" placeholder="Type or paste your answer...">${escapeForTextarea(getSavedAnswer('core', 'reading', p.type, readingStableIndex >= 0 ? readingStableIndex : 0))}</textarea>
      <div class="pte-actions">
        <button type="button" class="pte-btn pte-btn--primary pte-practice-submit">Save attempt</button>
        <div class="pte-model-answer-wrap">
          <button type="button" class="pte-btn pte-btn--outline pte-check-answer-btn">Check my answer</button>
          <button type="button" class="pte-btn pte-btn--outline pte-show-answer-btn" id="pte-reading-show-answer">Show answer</button>
          <div class="pte-model-answer pte-model-answer--hidden muted" id="pte-reading-answer"><strong>Model:</strong> ${p.modelAnswer.replace(/</g, '&lt;')}</div>
        </div>
      </div>
      ${((): string => { const w = getStoredFeedback('reading', p.type, readingStableIndex >= 0 ? readingStableIndex : 0); return w ? `<div class="pte-check-feedback pte-check-feedback--${w.status}" aria-live="polite">${w.html}</div>` : '<div class="pte-check-feedback pte-check-feedback--hidden" aria-live="polite"></div>'; })()}
      <div class="pte-speaking-nav">
        <button type="button" class="pte-btn" id="pte-reading-prev" ${readingIndex <= 0 ? 'disabled' : ''}>← Previous</button>
        <button type="button" class="pte-btn" id="pte-reading-next" ${readingIndex >= totalReading - 1 ? 'disabled' : ''}>Next →</button>
      </div>
    </div>`
      })()
    : `
    <div class="pte-card pte-practice-card pte-practice-card--reading">
      <p class="muted">Select a task type above to start. You have ${getReadingCount('core')} reading samples.</p>
    </div>`

  const readingSectionHtml =
    skill === 'reading'
      ? readingState.practiceView === 'hub'
        ? readingHubSection
        : `
      <section class="pte-reading-practice pte-reading-practice--task">
        <button type="button" class="pte-task-hub-back" id="pte-reading-hub-back">← All reading tasks</button>
        <div class="pte-speaking-tabs-wrap">
          <div class="pte-speaking-tabs">${readingAllTabHtml}${readingTaskTabs}</div>
        </div>
        <div class="pte-speaking-content">${readingCardHtml}</div>
      </section>`
      : ''

  const allListeningItems = getListeningItems('core')
  const listeningTaskTypes: ListeningTaskType[] = [
    'summarize_spoken_text',
    'multiple_choice_single',
    'multiple_choice_multiple',
    'fill_blanks_listening',
    'write_from_dictation',
  ]
  let filteredListening = listeningState.taskType
    ? allListeningItems.filter((i) => i.type === listeningState.taskType)
    : allListeningItems
  const totalListening = filteredListening.length
  const listeningIndex = totalListening > 0 ? Math.min(listeningState.index, totalListening - 1) : 0
  const currentListening: ListeningItem | null = filteredListening[listeningIndex] ?? null
  const listeningStableIndex =
    currentListening
      ? allListeningItems.filter((i) => i.type === currentListening.type).findIndex((i) => i === currentListening)
      : -1

  const listeningAllDone = listeningTaskTypes.reduce((sum, t) => sum + countCompleted(examKey, 'listening', t), 0)
  const listeningExamOrderCard = `<button type="button" class="pte-task-hub-card pte-task-hub-card--exam" data-hub-skill="listening" data-hub-task="all">
    <span class="pte-task-hub-card__icon" aria-hidden="true"><span class="pte-task-hub-card__abbr">EXAM</span></span>
    <div class="pte-task-hub-card__body">
      <div class="pte-task-hub-card__row">
        <span class="pte-task-hub-card__title">Real exam order – tasks 1 after another</span>
        <span class="pte-task-hub-card__fraction">${listeningAllDone} / ${allListeningItems.length}</span>
      </div>
      <div class="pte-task-hub-card__bar" role="progressbar" aria-valuenow="${listeningAllDone}" aria-valuemax="${allListeningItems.length}" aria-label="Progress">
        <span class="pte-task-hub-card__bar-fill" style="width:${allListeningItems.length > 0 ? Math.min(100, (listeningAllDone / allListeningItems.length) * 100) : 0}%"></span>
      </div>
      <p class="pte-task-hub-card__hint muted">SST → MCS → MCM → Fill blanks → WFD (like the real test)</p>
    </div>
  </button>`

  const listeningHubCards = listeningTaskTypes
    .map((t) => {
      const items = allListeningItems.filter((i) => i.type === t)
      const total = items.length
      const done = countCompleted(examKey, 'listening', t)
      const pred = items.filter((i) => (i as ListeningItem & { isPrediction?: boolean }).isPrediction).length
      return hubCardHtml({
        abbr: LISTENING_TASK_ABBR[t],
        title: LISTENING_TASK_LABELS[t],
        skill: 'listening',
        taskType: t,
        total,
        completed: done,
        predictionCount: pred,
      })
    })
    .join('')

  const listeningHubSection = `
    <section class="pte-listening-practice pte-listening-practice--hub" aria-label="Listening tasks">
      ${hubSampleCardHtml('listening')}
      <p class="pte-task-hub-hint muted">Tasks are listed <strong>top to bottom</strong>. Use <strong>Play</strong> to hear audio, then answer and <strong>Save attempt</strong>.</p>
      <div class="pte-task-hub-list">${listeningExamOrderCard}${listeningHubCards}</div>
    </section>`

  const listeningTaskTabs = listeningTaskTypes
    .map((t) => {
      const count = allListeningItems.filter((i) => i.type === t).length
      const active = listeningState.taskType === t
      return `<button type="button" class="pte-speaking-task-tab ${active ? 'is-active' : ''}" data-listening-task="${t}">${LISTENING_TASK_LABELS[t]} (${count})</button>`
    })
    .join('')
  const listeningAllTabHtml = `<button type="button" class="pte-speaking-task-tab ${!listeningState.taskType ? 'is-active' : ''}" data-listening-task="">All (${getListeningCount('core')})</button>`

  const listeningCardHtml = currentListening
    ? (() => {
        const p = currentListening
        const audioHtml = `<div class="pte-audio-btns">
          <button type="button" class="pte-audio-btn pte-audio-btn--play" data-audio="${String(p.audioText).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/\n/g, ' ')}" title="Play"><span class="pte-audio-btn__icon">▶</span> Play</button>
          <button type="button" class="pte-audio-btn pte-audio-btn--stop" title="Stop"><span class="pte-audio-btn__icon">■</span> Stop</button>
          ${audioSpeedSelectHtml()}
        </div>`
        return `
    <div class="pte-card pte-practice-card pte-practice-card--listening" data-kind="listening" data-skill="listening" data-task-type="${p.type}" data-item-index="${listeningStableIndex >= 0 ? listeningStableIndex : ''}" data-listening-task-type="${p.type}" data-listening-item-index="${listeningStableIndex >= 0 ? listeningStableIndex : ''}">
      <div class="pte-speaking-header">
        <span class="pte-speaking-type">${LISTENING_TASK_LABELS[p.type]}</span>
        ${(p as ListeningItem & { isPrediction?: boolean }).isPrediction ? '<span class="pte-badge pte-badge--prediction" title="Prediction">Prediction</span>' : ''}
        <span class="pte-speaking-counter">Sample ${listeningIndex + 1} of ${totalListening}</span>
      </div>
      ${practiceTimerHtml(p.type)}
      <div class="pte-prompt">
        <div class="pte-prompt__text">${p.prompt.replace(/</g, '&lt;')}</div>
        ${audioHtml}
      </div>
      <label class="pte-label">Your response</label>
      <textarea class="pte-textarea pte-practice-input" id="pte-listening-input" rows="3" placeholder="Type your answer after listening...">${escapeForTextarea(getSavedAnswer('core', 'listening', p.type, listeningStableIndex >= 0 ? listeningStableIndex : 0))}</textarea>
      <div class="pte-actions">
        <button type="button" class="pte-btn pte-btn--primary pte-practice-submit">Save attempt</button>
        <div class="pte-model-answer-wrap">
          <button type="button" class="pte-btn pte-btn--outline pte-check-answer-btn">Check my answer</button>
          <button type="button" class="pte-btn pte-btn--outline pte-show-answer-btn" id="pte-listening-show-answer">Show answer</button>
          <div class="pte-model-answer pte-model-answer--hidden muted" id="pte-listening-answer"><strong>Model:</strong> ${p.modelAnswer.replace(/</g, '&lt;')}</div>
        </div>
      </div>
      ${((): string => { const w = getStoredFeedback('listening', p.type, listeningStableIndex >= 0 ? listeningStableIndex : 0); return w ? `<div class="pte-check-feedback pte-check-feedback--${w.status}" aria-live="polite">${w.html}</div>` : '<div class="pte-check-feedback pte-check-feedback--hidden" aria-live="polite"></div>'; })()}
      <div class="pte-speaking-nav">
        <button type="button" class="pte-btn" id="pte-listening-prev" ${listeningIndex <= 0 ? 'disabled' : ''}>← Previous</button>
        <button type="button" class="pte-btn" id="pte-listening-next" ${listeningIndex >= totalListening - 1 ? 'disabled' : ''}>Next →</button>
      </div>
    </div>`
      })()
    : `
    <div class="pte-card pte-practice-card pte-practice-card--listening">
      <p class="muted">Select a task type above to start. You have ${getListeningCount('core')} listening samples.</p>
    </div>`

  const listeningSectionHtml =
    skill === 'listening'
      ? listeningState.practiceView === 'hub'
        ? listeningHubSection
        : `
      <section class="pte-listening-practice pte-listening-practice--task">
        <button type="button" class="pte-task-hub-back" id="pte-listening-hub-back">← All listening tasks</button>
        <div class="pte-speaking-tabs-wrap">
          <div class="pte-speaking-tabs">${listeningAllTabHtml}${listeningTaskTabs}</div>
        </div>
        <div class="pte-speaking-content">${listeningCardHtml}</div>
      </section>`
      : ''

  const skillContent: Record<PracticeSkill, string> = {
    speaking: speakingSectionHtml,
    writing: writingSectionHtml,
    reading: readingSectionHtml,
    listening: listeningSectionHtml,
  }
  const content = skillContent[skill]
  const isSpeaking = skill === 'speaking'
  const isWriting = skill === 'writing'
  const isReading = skill === 'reading'
  const isListening = skill === 'listening'
  const practiceHubLayout =
    (isSpeaking && speakingState.practiceView === 'hub') ||
    (isWriting && writingState.practiceView === 'hub' && allWritingItems.length > 0) ||
    (isReading && readingState.practiceView === 'hub') ||
    (isListening && listeningState.practiceView === 'hub')

  const skillTabs = (['speaking', 'writing', 'reading', 'listening'] as const)
    .map((s) => `<button type="button" class="pte-skill-tab pte-skill-tab--${s} ${s === skill ? 'is-active' : ''}" data-skill="${s}">${s.charAt(0).toUpperCase() + s.slice(1)}</button>`)
    .join('')

  return `
    <main class="pte-main">
      <section class="pte-practice-intro pte-card">
        <h2>PTE Core Practice</h2>
        <p class="muted">Real exam format: Read aloud, Repeat sentence, Describe image, Respond to situation, Answer short question, Summarize written text, Write email. Tasks flow <strong>one after another</strong>. <a href="#/tips" class="pte-link">Tips & Tricks</a></p>
        <div class="pte-practice-intro-actions">
          <div class="pte-skill-tabs">${skillTabs}</div>
          <button type="button" class="pte-btn pte-btn--outline pte-btn--small" id="pte-start-over">Clear attempts &amp; start over</button>
        </div>
      </section>
      <section class="pte-practice-section pte-practice-section--${skill} ${practiceHubLayout ? 'pte-practice-section--hub' : ''}">
        ${!practiceHubLayout && skill !== 'speaking' ? `<h3 class="pte-practice-section__title">${skill.charAt(0).toUpperCase() + skill.slice(1)} only</h3>` : ''}
        <div class="${practiceHubLayout ? 'pte-speaking-wrapper pte-speaking-wrapper--hub' : 'pte-speaking-wrapper'}">${content}</div>
        <div class="pte-practice-more">
          <p><strong>Need more?</strong> <a href="#/bank" class="pte-link" id="pte-practice-bank">PTE Core Question Bank</a></p>
        </div>
      </section>
    </main>
  `
}

const MOCK_TEST_COUNT = 1000
const PRACTICE_TESTS = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  name: `Practice Test ${i + 1}`,
  duration: '~2 hours',
  sections: 'SW, Reading, Listening',
}))

const formatTimer = (sec: number): string => {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

const startTestTimer = () => {
  if (testState.timerId) clearInterval(testState.timerId)
  testState.timerId = setInterval(() => {
    testState.timeRemaining = Math.max(0, testState.timeRemaining - 1)
    render()
    if (testState.timeRemaining <= 0 && testState.timerId) {
      clearInterval(testState.timerId)
      testState.timerId = null
    }
  }, 1000)
}

const stopTestTimer = () => {
  if (testState.timerId) {
    clearInterval(testState.timerId)
    testState.timerId = null
  }
}

const renderTest = (): string => {
  const s = testState.section
  const isMini = testState.isMiniMock
  if (s === 'intro') {
    return `
    <main class="pte-main pte-test-view">
      <div class="pte-test-intro pte-card">
        <h1>${isMini ? 'Mini Mock Test' : 'PTE Core Mock Test'}</h1>
        <p class="pte-test-intro__desc">${isMini ? 'Quick practice • ~12 min • 6 tasks total' : 'Prepare for the real exam • Full test structure • ~2 hours • Accurate timings'}</p>
        <ul class="pte-test-intro__list">
          <li><strong>Section 1:</strong> Speaking & Writing (${isMini ? '5 min' : '54 min'})</li>
          <li><strong>Section 2:</strong> Reading (${isMini ? '3 min' : '30 min'})</li>
          <li><strong>Section 3:</strong> Listening (${isMini ? '3 min' : '30 min'})</li>
        </ul>
        <p class="muted">${isMini ? '2 tasks per section. Perfect for daily practice.' : 'Same format as the real PTE Core test. One task at a time. Use the timer. Click "Next" to move on. Your answers are saved.'}</p>
        <div class="pte-test-intro__actions">
          <button type="button" class="pte-btn pte-btn--primary" id="pte-test-begin">${isMini ? 'Begin mini test' : 'Begin test'}</button>
          <button type="button" class="pte-btn" data-go="mock">Back</button>
        </div>
      </div>
    </main>`
  }
  if (s === 'results') {
    const mockTasks = testState.isMiniMock ? getMiniMockTasks() : getMockTasksForTest(testState.mockTestId)
    const totalTasks = mockTasks.sw.length + mockTasks.reading.length + mockTasks.listening.length
    const answered = Object.keys(testState.answers).length
    const allTasks = [...mockTasks.sw, ...mockTasks.reading, ...mockTasks.listening]
    const score = estimateScore(testState.answers, allTasks)
    return `
    <main class="pte-main pte-test-view">
      <div class="pte-test-results pte-card">
        <h1>Test complete</h1>
        <div class="pte-test-score">${score}</div>
        <p class="pte-test-score-label">Estimated score (practice only – not official PTE score)</p>
        <p class="muted">You answered ${answered} of ${totalTasks} tasks. This is a simplified practice score.</p>
        <div class="pte-test-intro__actions">
          <button type="button" class="pte-btn pte-btn--primary" data-go="mock">Back to Mock Tests</button>
          <button type="button" class="pte-btn" id="pte-test-retry">Take another test</button>
        </div>
      </div>
    </main>`
  }

  const mockTasks = testState.isMiniMock ? getMiniMockTasks() : getMockTasksForTest(testState.mockTestId)
  const tasks = mockTasks[s as TestSectionKey] || []
  const task = tasks[testState.currentTaskIndex]
  const taskNum = testState.currentTaskIndex + 1
  const totalTasks = tasks.length
  const isLast = testState.currentTaskIndex >= totalTasks - 1

  const nextSection: TestSection | null = s === 'sw' ? 'reading' : s === 'reading' ? 'listening' : 'results'
  const audioBtns = task?.audioText ? `
    <div class="pte-audio-btns">
      <button type="button" class="pte-audio-btn pte-audio-btn--play" data-audio="${String(task.audioText).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/\n/g, ' ')}">▶ Play</button>
      <button type="button" class="pte-audio-btn pte-audio-btn--stop">■ Stop</button>
    </div>` : ''

  return `
  <main class="pte-main pte-test-view">
    <div class="pte-test-bar">
      <span class="pte-test-bar__section">${getSectionLabel(s)}</span>
      <span class="pte-test-bar__timer">${formatTimer(testState.timeRemaining)}</span>
      <span class="pte-test-bar__progress">Task ${taskNum} of ${totalTasks}</span>
      <button type="button" class="pte-btn pte-btn--small" data-go="mock">Exit test</button>
    </div>
    <div class="pte-test-task pte-card">
      <div class="pte-test-task__type">${task?.type || ''}</div>
      <div class="pte-test-task__prompt">${(task?.prompt || '').replace(/\n/g, '<br>')}</div>
      ${audioBtns}
      ${task?.wordLimit ? `<p class="pte-test-task__limit">${task.wordLimit.min}–${task.wordLimit.max} words</p>` : ''}
      <textarea class="pte-textarea pte-test-answer" id="pte-test-answer" rows="5" placeholder="Type your answer...">${testState.answers[task?.id || ''] || ''}</textarea>
      <div class="pte-test-task__actions">
        <button type="button" class="pte-btn" id="pte-test-prev" ${testState.currentTaskIndex <= 0 ? 'disabled' : ''}>Previous</button>
        ${isLast ? `
          <button type="button" class="pte-btn pte-btn--primary" id="pte-test-next-section">${nextSection === 'results' ? 'Finish test' : 'Next section'}</button>
        ` : `
          <button type="button" class="pte-btn pte-btn--primary" id="pte-test-next">Next</button>
        `}
      </div>
    </div>
  </main>`
}

const renderMock = (): string => {
  const miniCard = `
    <div class="pte-test-card pte-test-card--mini">
      <div class="pte-test-card__info">
        <h3 class="pte-test-card__name">Mini Mock</h3>
        <p class="pte-test-card__meta">~12 min • 6 tasks • Quick daily practice</p>
      </div>
      <div class="pte-test-card__actions">
        <button type="button" class="pte-btn pte-btn--primary pte-start-test" data-start-test="mini">Start mini</button>
      </div>
    </div>`
  const testsHtml = miniCard + PRACTICE_TESTS.map(
    (t) => `
    <div class="pte-test-card">
      <div class="pte-test-card__info">
        <h3 class="pte-test-card__name">${t.name}</h3>
        <p class="pte-test-card__meta">${t.duration} • ${t.sections}</p>
      </div>
      <div class="pte-test-card__actions">
        <button type="button" class="pte-btn pte-btn--primary pte-start-test" data-start-test="${t.id}">Start test</button>
      </div>
    </div>`
  ).join('')

  return `
    <main class="pte-main">
      <section class="pte-mock-intro pte-card">
        <h2>PTE Core Mock Test</h2>
        <p class="muted">Full-length practice tests (~2 hours each). Same structure as the real PTE Core exam: Speaking & Writing, Reading, and Listening. <strong>1000 unique mock tests</strong> — one daily = nearly 3 years of practice.</p>
      </section>
      <section class="pte-test-list">
        ${testsHtml}
      </section>
      <section class="pte-mock-pick pte-card">
        <h3>Pick any test (1–${MOCK_TEST_COUNT})</h3>
        <div class="pte-mock-pick__row">
          <input type="number" id="pte-mock-test-num" class="pte-mock-pick__input" min="1" max="${MOCK_TEST_COUNT}" value="1" placeholder="1–${MOCK_TEST_COUNT}" />
          <button type="button" class="pte-btn pte-btn--primary" id="pte-mock-start-num">Start test</button>
          <button type="button" class="pte-btn pte-btn--outline" id="pte-mock-random">Random test</button>
        </div>
      </section>
    </main>
  `
}

const PRACTICE_GUIDE_STEPS = [
  { step: 1, title: 'Start with one skill', desc: 'Pick Speaking, Writing, Reading, or Listening. Do not mix skills in one session. Focus builds confidence.', icon: '🎯' },
  { step: 2, title: 'Do 3–5 tasks daily', desc: 'Quality over quantity. Complete each task fully before moving on. Use model answers to improve.', icon: '📝' },
  { step: 3, title: 'Use timed practice', desc: 'Set a timer for each task type (e.g. 10 min for Summarize written text). Match real exam timings.', icon: '⏱️' },
  { step: 4, title: 'Take a mock test weekly', desc: 'Full mock test (~2 hours) once a week. Practice under exam conditions with no breaks.', icon: '📋' },
  { step: 5, title: 'Review your mistakes', desc: 'Check model answers and note patterns. Focus your next practice on weak areas.', icon: '✅' },
  { step: 6, title: 'Watch YouTube practice', desc: 'Search "PTE Core mock test" or "PTE practice" on YouTube. Watch and practice along with free videos.', icon: '🎬' },
]

const renderGuide = (): string => {
  const stepsHtml = PRACTICE_GUIDE_STEPS.map((s) => `
    <div class="pte-guide-step pte-card">
      <div class="pte-guide-step__num">${s.icon}</div>
      <div class="pte-guide-step__content">
        <h3>Step ${s.step}: ${s.title}</h3>
        <p>${s.desc}</p>
      </div>
    </div>`).join('')
  return `
    <main class="pte-main">
      <section class="pte-guide pte-card">
        <h1>How to Practice</h1>
        <p class="pte-guide__intro">Follow this step-by-step guide to prepare effectively for the PTE Core exam. Consistency beats cramming.</p>
        <div class="pte-guide__steps">${stepsHtml}</div>
        <div class="pte-guide__actions">
          <button type="button" class="pte-btn pte-btn--primary" data-go="practice">Start Practicing</button>
          <button type="button" class="pte-btn" data-go="tips">Tips & Tricks</button>
          <button type="button" class="pte-btn" data-go="videos">Watch YouTube Practice</button>
        </div>
      </section>
    </main>`
}

const TIPS_AND_TRICKS = {
  examDay: [
    'Arrive 30 minutes early. You need time for check-in and ID verification.',
    'Bring valid ID (passport or national ID). The name must match your booking exactly.',
    'Use the toilet before the test. Breaks are limited during the exam.',
    'Stay calm if others are speaking. Use headphones and focus on your screen.',
    'Do not leave any task blank. A wrong answer is better than no answer.',
  ],
  speaking: [
    '**Pause at punctuation:** Take a brief pause (0.3–0.5 sec) at commas. Take a longer pause (0.5–1 sec) after full stops. This sounds natural and improves fluency score.',
    '**Read aloud:** Use prep time to read silently first. Speak at a steady pace – not too fast. Pause slightly at commas, longer at full stops.',
    '**Repeat sentence:** Focus on the middle part. Start speaking as soon as you hear the beep. Accuracy matters more than speed.',
    '**Describe image:** Intro ("This chart shows...") → main points (trends, numbers) → short conclusion. 40–80 words.',
    '**Respond to situation:** Listen fully. Reply with a clear action in 2–3 sentences.',
    '**Answer short question:** One word or short phrase. Be concise.',
    '**How to get 100% in Speaking:** Clear pronunciation, natural pace, correct pauses at punctuation. Do not stay silent – keep speaking even if you make a mistake.',
  ],
  writing: [
    'Summarize written text: One sentence only, 25–50 words (Core). Include the main idea and key details.',
    'Write email: Use greeting (Dear X), body (2–3 short paragraphs), closing (Best regards). 50–150 words.',
    'Check word count. Going under or over the limit can lose marks.',
    'Use linking words: however, therefore, furthermore, in addition. They improve cohesion.',
    '**How to get 100% in Writing:** Stay within word limits. One sentence for SWT. Correct grammar and spelling.',
  ],
  reading: [
    'Skim the passage first. Get the main idea before answering.',
    'Re-order paragraphs: Find the topic sentence (introduces the subject). It usually comes first.',
    'Fill in the blanks: Read the full sentence. Check grammar (verb form, singular/plural) and meaning.',
    'Multiple choice: Eliminate wrong answers first. Then choose the best remaining option.',
    '**How to get 100% in Reading:** Manage time. Do not spend more than 2 min per question. Guess if unsure.',
  ],
  listening: [
    'Take notes while listening. You cannot replay the audio.',
    'Summarize spoken text: Write 50–70 words. Focus on main ideas, not every detail.',
    'Write from dictation: Listen for articles (a, the) and prepositions. Type exactly what you hear.',
    '**How to get 100% in Listening:** Use headphones. Take notes. Do not leave WFD blank – guess if unsure.',
  ],
  mistakes: [
    'Speaking too fast or too slow. Aim for natural, clear speech.',
    'Writing more than one sentence for Summarize written text. It must be one sentence.',
    'Ignoring word limits. Stay within 5–75 for SWT, 50–150 for email.',
    'Leaving Repeat sentence or Write from dictation blank. Guess if unsure.',
    'Spending too long on one Reading question. Move on and return if time allows.',
  ],
}

const renderTips = (): string => {
  const tip = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  const section = (title: string, tips: string[], color: string) => `
    <div class="pte-tips-section pte-card">
      <h2 class="pte-tips-section__title" style="border-left-color: ${color}">${title}</h2>
      <ul class="pte-tips-list">
        ${tips.map((t) => `<li>${tip(t)}</li>`).join('')}
      </ul>
    </div>`
  return `
    <main class="pte-main">
      <section class="pte-tips-intro pte-card">
        <h1>Tips & Tricks for PTE Core</h1>
        <p class="muted">Our own strategies to help you prepare and perform better. Use these with Practice and Mock Tests.</p>
      </section>
      <section class="pte-tips-grid">
        ${section('Exam day', TIPS_AND_TRICKS.examDay, '#4A76A8')}
        ${section('Speaking', TIPS_AND_TRICKS.speaking, '#4A76A8')}
        ${section('Writing', TIPS_AND_TRICKS.writing, '#7CB342')}
        ${section('Reading', TIPS_AND_TRICKS.reading, '#4A76A8')}
        ${section('Listening', TIPS_AND_TRICKS.listening, '#7CB342')}
        ${section('Common mistakes to avoid', TIPS_AND_TRICKS.mistakes, '#dc2626')}
      </section>
      <section class="pte-tips-actions">
        <button type="button" class="pte-btn pte-btn--primary" data-go="practice">Start Practice</button>
      </section>
    </main>`
}

const YOUTUBE_VIDEOS = [
  { id: '6WOv-BkFiYg', title: 'PTE Full Course in 2 Hours – Tips & Strategies', desc: 'All sections: Speaking, Writing, Reading, Listening' },
  { id: 'bH9TIUa07Ns', title: 'Read Aloud – Real Exam Questions (Oct 2024)', desc: 'Language Academy PTE' },
  { id: 'DCQs6z0T-1w', title: 'PTE Core Listening Mock Test', desc: 'Full listening section practice' },
  { id: '_y_AR7U9C14', title: 'Writing & Speaking Tips – Score 90', desc: 'Core tips and tricks' },
  { id: 'H3hUrW42WuY', title: 'PTE Core Listening Live Mock', desc: 'Live practice session' },
]

/** In-app sample card for each hub – how to attempt (no external video) */
const HUB_SAMPLES: Record<PracticeSkill, { taskType: string; icon: string; title: string; steps: string[] }> = {
  speaking: {
    taskType: 'read_aloud',
    icon: '🎤',
    title: 'Read Aloud',
    steps: [
      'Read the paragraph silently during prep time',
      'Pause briefly at commas (0.3–0.5 sec) and longer after full stops (0.5–1 sec) – natural rhythm boosts your fluency score',
      'Click "Start speaking" when ready – do not rush. Speak at a steady pace.',
      'Transcribe (free) → Check my answer for band score',
    ],
  },
  writing: {
    taskType: 'summarize_written_text',
    icon: '✍️',
    title: 'Summarize Written Text',
    steps: ['Read the passage fully', 'Write ONE sentence (25–50 words for PTE Core) capturing the main idea', 'Check word count and grammar before Save attempt'],
  },
  reading: {
    taskType: 'fill_blanks_reading',
    icon: '📖',
    title: 'Fill in the Blanks',
    steps: ['Read the passage with gaps', 'Choose the correct word from the dropdown for each blank', 'Use grammar and context to decide'],
  },
  listening: {
    taskType: 'write_from_dictation',
    icon: '🎧',
    title: 'Write From Dictation',
    steps: ['Click Play to hear the sentence', 'Type exactly what you hear', 'Check spelling and punctuation before Save attempt'],
  },
}

const hubSampleCardHtml = (skill: PracticeSkill): string => {
  const s = HUB_SAMPLES[skill]
  const stepsHtml = s.steps.map((step) => `<li class="pte-hub-sample-step">${step}</li>`).join('')
  const skillVideo =
    skill === 'speaking'
      ? { src: '/speaking-demo.mp4', caption: 'Watch how to attempt each speaking task' }
      : skill === 'writing'
        ? { src: '/writing-demo.mp4', caption: 'Watch how to attempt each writing task' }
        : skill === 'reading'
          ? { src: '/reading-demo.mp4', caption: 'Watch how to attempt each reading task' }
          : skill === 'listening'
            ? { src: '/listening-demo.mp4', caption: 'Watch how to attempt each listening task' }
            : null
  const videoHtml =
    skillVideo
      ? `
      <div class="pte-hub-sample-video">
        <video controls preload="metadata" class="pte-hub-demo-video">
          <source src="${skillVideo.src}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
        <p class="pte-hub-sample-video-caption muted">${skillVideo.caption}</p>
      </div>`
      : ''
  return `
    <div class="pte-hub-sample-card pte-card">
      <div class="pte-hub-sample-header">
        <span class="pte-hub-sample-icon" aria-hidden="true">${s.icon}</span>
        <h3 class="pte-hub-sample-title">How to attempt – ${s.title}</h3>
      </div>
      <ol class="pte-hub-sample-steps">${stepsHtml}</ol>
      ${videoHtml}
      <div class="pte-hub-sample-actions">
        <a href="#/practice" class="pte-btn pte-btn--primary" data-go-practice data-skill="${skill}" data-task-type="${s.taskType}">Try ${s.title} sample</a>
      </div>
    </div>`
}

const renderVideos = (): string => {
  const videosHtml = YOUTUBE_VIDEOS.map((v) => `
    <div class="pte-video-card pte-card">
      <div class="pte-video-wrap">
        <iframe src="https://www.youtube.com/embed/${v.id}" title="${v.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
      <div class="pte-video-info">
        <h3>${v.title}</h3>
        <p class="muted">${v.desc}</p>
      </div>
    </div>`).join('')
  return `
    <main class="pte-main">
      <section class="pte-videos-intro pte-card">
        <h1>YouTube Practice Videos</h1>
        <p class="muted">Watch real PTE Core practice from YouTube. These channels show Speaking, Writing, Reading, and Listening with test dates and real exam-style questions. Practice along with the videos.</p>
      </section>
      <section class="pte-videos-grid">${videosHtml}</section>
    </main>`
}

const TASK_TYPE_LABELS: Record<string, string> = {
  ...SPEAKING_TASK_LABELS,
  ...WRITING_TASK_LABELS,
  ...READING_TASK_LABELS,
  ...LISTENING_TASK_LABELS,
}

function getWeakAreas(examKey: ExamKey): Array<{ skill: string; taskType: string; label: string; rate: number }> {
  const areas: Array<{ skill: string; taskType: string; label: string; total: number; done: number; rate: number }> = []
  const add = (skill: string, taskType: string, total: number) => {
    if (total < 3) return
    const done = countCompleted(examKey, skill as 'speaking' | 'writing' | 'reading' | 'listening', taskType)
    const rate = total > 0 ? done / total : 0
    areas.push({ skill, taskType, label: TASK_TYPE_LABELS[taskType] || taskType, total, done, rate })
  }
  ;(['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'retell_lecture', 'answer_short_question'] as const).forEach((t) =>
    add('speaking', t, getSpeakingItems(examKey).filter((i) => i.type === t).length)
  )
  ;(['summarize_written_text', 'write_email'] as const).forEach((t) => add('writing', t, getWritingCount(t)))
  ;(['multiple_choice_single', 'multiple_choice_multiple', 'reorder_paragraphs', 'fill_blanks_reading', 'fill_blanks_rw'] as const).forEach((t) =>
    add('reading', t, getReadingItemsByType(examKey, t).length)
  )
  ;(['summarize_spoken_text', 'multiple_choice_single', 'multiple_choice_multiple', 'fill_blanks_listening', 'write_from_dictation'] as const).forEach((t) =>
    add('listening', t, getListeningItemsByType(examKey, t).length)
  )
  const totalAttempts = areas.reduce((s, a) => s + a.done, 0)
  if (totalAttempts < 5) return []
  return areas
    .filter((a) => a.rate < 0.4 && a.total >= 5)
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 4)
    .map(({ skill, taskType, label, rate }) => ({ skill, taskType, label, rate }))
}

const renderProgress = (): string => {
  const attempts = getAttempts()
  const speakingCount = attempts.filter((a) => a.kind === 'speaking').length
  const writingCount = attempts.filter((a) => a.kind === 'writing').length
  const readingCount = attempts.filter((a) => a.kind === 'reading').length
  const listeningCount = attempts.filter((a) => a.kind === 'listening').length
  const last = attempts.length ? attempts[attempts.length - 1] : null
  const examKey = 'core' as ExamKey
  const weakAreas = getWeakAreas(examKey)
  const weakAreasHtml =
    weakAreas.length > 0
      ? `
          <div class="pte-divider"></div>
          <div class="pte-weak-areas">
            <h3 class="pte-weak-areas__title">Suggested practice (weak areas)</h3>
            <ul class="pte-weak-areas__list">
              ${weakAreas
                .map(
                  (w) =>
                    `<li><a href="#/practice" class="pte-weak-areas__link" data-go-practice data-skill="${w.skill}" data-task-type="${w.taskType}">${w.label}</a> — ${Math.round(w.rate * 100)}% completed</li>`
                )
                .join('')}
            </ul>
          </div>`
      : ''

  return `
    <main class="pte-main">
      <section class="pte-grid pte-grid--one">
        <div class="pte-card">
          <h2>Your Progress</h2>
          <div class="pte-progress-kpis">
            <div class="pte-kpi">
              <div class="pte-kpi__value">${speakingCount}</div>
              <div class="pte-kpi__label">Speaking attempts</div>
            </div>
            <div class="pte-kpi">
              <div class="pte-kpi__value">${writingCount}</div>
              <div class="pte-kpi__label">Writing attempts</div>
            </div>
            <div class="pte-kpi">
              <div class="pte-kpi__value">${readingCount}</div>
              <div class="pte-kpi__label">Reading attempts</div>
            </div>
            <div class="pte-kpi">
              <div class="pte-kpi__value">${listeningCount}</div>
              <div class="pte-kpi__label">Listening attempts</div>
            </div>
          </div>
          ${weakAreasHtml}
          <div class="pte-divider"></div>

          <div class="pte-small muted">
            ${last ? `Last saved: ${formatTime(last.at)} (${last.kind}, ${last.textLen} chars)` : 'No attempts saved yet. Go to Practice to begin.'}
          </div>

          <div class="pte-actions">
            <button type="button" class="pte-btn" id="pte-clear-progress">Clear saved progress</button>
          </div>
        </div>
      </section>
    </main>
  `
}

const materialsState = { examType: 'core' as ExamType }

const CORE_MATERIALS = [
  { skill: 'Speaking', tasks: [
    { name: 'Read aloud', count: '6–7', time: '30–40 sec prep', limit: 'Read clearly', tip: 'Use prep time. Steady pace.' },
    { name: 'Repeat sentence', count: '10–12', time: '~15 sec', limit: 'Repeat exactly', tip: 'Focus on middle. Start on beep.' },
    { name: 'Describe image', count: '3–4', time: '25 sec prep, 40 sec speak', limit: '40–80 words', tip: 'You always see an image (chart, graph, photo). Intro, main points, conclusion.' },
    { name: 'Respond to a situation', count: '1–2', time: '60 sec audio, 40 sec response', limit: 'PTE Core only', tip: 'Listen full scenario. Give clear action.' },
    { name: 'Answer short question', count: '5–6', time: '~10 sec', limit: 'One word or short phrase', tip: 'Be concise.' },
  ]},
  { skill: 'Writing', tasks: [
    { name: 'Summarize written text', count: '1–2', time: '10 min', limit: '25–50 words, one sentence (Core)', tip: 'Main idea + key details. Stricter limit than Academic.' },
    { name: 'Write email', count: '1', time: '10 min', limit: '50–150 words', tip: 'PTE Core only. Greeting, body, closing.' },
  ]},
  { skill: 'Reading', tasks: [
    { name: 'Multiple choice (single)', count: '2–3', time: '~2 min each', limit: 'Choose one', tip: 'Eliminate wrong answers first.' },
    { name: 'Multiple choice (multiple)', count: '1–2', time: '~2 min each', limit: 'Choose all correct', tip: 'Read carefully.' },
    { name: 'Re-order paragraphs', count: '2–3', time: '~2 min each', limit: 'Drag into order', tip: 'Find topic sentence first.' },
    { name: 'Fill in the blanks (Reading)', count: '4–5', time: '~1 min each', limit: 'Choose from dropdown', tip: 'Check grammar.' },
    { name: 'Fill in the blanks (R&W)', count: '5–6', time: '~1 min each', limit: 'Type the word', tip: 'Context + grammar.' },
  ]},
  { skill: 'Listening', tasks: [
    { name: 'Summarize spoken text', count: '1–2', time: '10 min', limit: '50–70 words', tip: 'Main ideas. Use Play for practice.' },
    { name: 'Multiple choice', count: '2–3', time: 'After audio', limit: 'Single or multiple', tip: 'Take notes.' },
    { name: 'Fill in the blanks', count: '2–3', time: '~30 sec each', limit: 'Type missing words', tip: 'Listen for articles.' },
    { name: 'Write from dictation', count: '3–4', time: '~20 sec each', limit: 'Type exactly', tip: 'Use Play for practice.' },
  ]},
]

const renderMaterials = (): string => {
  const materials = CORE_MATERIALS
  const examLabel = 'PTE Core'
  const examDesc = 'Canadian immigration & citizenship. Everyday English.'

  const sectionsHtml = materials.map((section) => {
    const tasksHtml = section.tasks.map((t) => `
      <div class="pte-material-task">
        <div class="pte-material-task__name">${t.name}</div>
        <div class="pte-material-task__meta">${t.count} tasks • ${t.time}</div>
        <div class="pte-material-task__limit">Limit: ${t.limit}</div>
        <div class="pte-material-task__tip">Tip: ${t.tip}</div>
      </div>`).join('')
    const skillClass = section.skill.toLowerCase()
    return `
      <div class="pte-material-section pte-card pte-material-card--${skillClass}">
        <h2 class="pte-material-card__title">${section.skill}</h2>
        <div class="pte-material-tasks">${tasksHtml}</div>
        <button type="button" class="pte-btn pte-btn--primary pte-material-practice" data-go="practice" data-skill="${section.skill.toLowerCase()}">Practice ${section.skill}</button>
      </div>`
  }).join('')

  return `
    <main class="pte-main">
      <section class="pte-materials-intro pte-card">
        <h1>Study Materials</h1>
        <p class="muted">Clear breakdown of all PTE Core task types.</p>
        <div class="pte-materials-tabs">
          <h2 class="pte-materials-title">PTE Core Materials</h2>
        </div>
        <p class="pte-materials-desc"><strong>${examLabel}:</strong> ${examDesc}</p>
      </section>
      <section class="pte-materials-sections">
        ${sectionsHtml}
      </section>
    </main>
  `
}

const renderBank = (): string => {
  bankState.examType = 'core'
  const examType = 'core'
  const list = getBankItems(bankState.skill, bankState.taskType, examType)
  const total = list.length
  const idx = total > 0 ? Math.min(bankState.index, total - 1) : 0
  const item: BankItem | null = list[idx] ?? null

  const skillOptions: Skill[] = ['speaking', 'writing', 'reading', 'listening']
  const taskTypes = getTaskTypesInBank(bankState.skill, examType)
  const taskOptions = [{ value: '', label: 'All' }, ...taskTypes.map((t) => ({ value: t, label: TASK_LABELS[t] }))]

  const skillSelect = skillOptions
    .map((s) => `<option value="${s}" ${bankState.skill === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`)
    .join('')
  const taskSelect = taskOptions
    .map((t) => `<option value="${t.value}" ${(bankState.taskType ?? '') === t.value ? 'selected' : ''}>${t.label}</option>`)
    .join('')

  const promptHtml = item ? item.prompt.replace(/\n/g, '<br>') : '<p class="muted">No questions in this category.</p>'
  const answerHtml = item && bankState.answerVisible ? `<div class="pte-bank-answer"><strong>Model answer:</strong><p>${item.modelAnswer.replace(/\n/g, '<br>')}</p></div>` : ''
  const showAnswerBtn = item && !bankState.answerVisible ? '<button type="button" class="pte-btn pte-btn--primary" id="pte-bank-show-answer">Show model answer</button>' : ''
  const listeningAudioBtns = item && bankState.skill === 'listening' ? `
    <button type="button" class="pte-btn pte-audio-btn pte-audio-btn--play" data-audio="${String(item.modelAnswer).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/\n/g, ' ')}" title="Play audio">▶ Play</button>
    <button type="button" class="pte-btn pte-audio-btn pte-audio-btn--stop" title="Stop audio">■ Stop</button>
  ` : ''
  const nextPrev = total > 0 ? `
    <div class="pte-bank-nav">
      <button type="button" class="pte-btn" id="pte-bank-prev" ${idx <= 0 ? 'disabled' : ''}>Previous</button>
      <span class="pte-bank-counter">Question ${idx + 1} of ${total}</span>
      <button type="button" class="pte-btn" id="pte-bank-next" ${idx >= total - 1 ? 'disabled' : ''}>Next</button>
    </div>` : ''

  return `
    <main class="pte-main">
      <section class="pte-bank">
        <div class="pte-bank-header pte-card">
          <h2>PTE Core Question Bank</h2>
          <p class="muted">Canadian immigration &amp; citizenship. Summarize written text, Write email, Read aloud, Repeat sentence, Describe image, Respond to situation, Answer short question. Browse ${list.length} questions.</p>
          <div class="pte-bank-filters">
            <label class="pte-bank-filter">
              <span>Skill</span>
              <select id="pte-bank-skill" class="pte-bank-select">${skillSelect}</select>
            </label>
            <label class="pte-bank-filter">
              <span>Task type</span>
              <select id="pte-bank-task" class="pte-bank-select">${taskSelect}</select>
            </label>
          </div>
        </div>
        <div class="pte-bank-card pte-card">
          ${item ? `<div class="pte-bank-task-label">${TASK_LABELS[item.taskType]}</div>` : ''}
          <div class="pte-bank-prompt">${promptHtml}</div>
          ${answerHtml}
          <div class="pte-bank-actions">
            ${listeningAudioBtns}
            ${showAnswerBtn}
            ${nextPrev}
          </div>
        </div>
      </section>
    </main>
  `
}

const renderAccount = (): string => {
  if (!isSupabaseConfigured()) {
    return `
    <main class="pte-main">
      <section class="pte-guide pte-card pte-auth-card">
        <h1>Account</h1>
        <p class="muted">Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart the dev server.</p>
      </section>
    </main>`
  }
  const user = getAuthUser()
  const profile = getProfile()
  if (user) {
    const email = escapeForTextarea(user.email || '')
    const role = profile?.role === 'admin' ? 'Admin' : 'Student'
    const nameVal = escapeAttr(profile?.display_name || '')
    return `
    <main class="pte-main">
      <section class="pte-guide pte-card pte-auth-card">
        <h1>Account</h1>
        <p class="pte-auth-email muted">Signed in as <strong>${email}</strong></p>
        <p class="muted">Role: <strong>${role}</strong></p>
        <p class="muted">Display name is saved to your profile in Supabase.</p>
        <form id="pte-auth-profile-form" class="pte-auth-form">
          <label class="pte-auth-label">Display name
            <input type="text" name="display_name" class="pte-input" maxlength="120" value="${nameVal}" placeholder="Your name" autocomplete="name" />
          </label>
          <button type="submit" class="pte-btn pte-btn--primary">Save profile</button>
        </form>
        <button type="button" id="pte-auth-signout" class="pte-btn pte-btn--hero pte-btn--start pte-auth-signout">Sign out</button>
      </section>
    </main>`
  }
  return `
    <main class="pte-main">
      <section class="pte-guide pte-card pte-auth-card">
        <h1>Sign in</h1>
        <p class="muted">Use your email and password. New here? Create an account — it&apos;s free.</p>
        <form id="pte-auth-credentials-form" class="pte-auth-form">
          <label class="pte-auth-label">Email
            <input type="email" name="email" class="pte-input" required autocomplete="email" />
          </label>
          <label class="pte-auth-label">Password
            <input type="password" name="password" class="pte-input" required minlength="6" autocomplete="current-password" />
          </label>
          <label class="pte-auth-label">Display name <span class="muted">(for new accounts only)</span>
            <input type="text" name="display_name" class="pte-input" maxlength="120" placeholder="Optional" autocomplete="name" />
          </label>
          <div class="pte-auth-actions">
            <button type="button" id="pte-auth-signin" class="pte-btn pte-btn--primary">Sign in</button>
            <button type="button" id="pte-auth-signup" class="pte-btn pte-btn--hero pte-btn--start">Create account</button>
          </div>
        </form>
        <p id="pte-auth-feedback" class="pte-auth-feedback muted" aria-live="polite"></p>
      </section>
    </main>`
}

const render = () => {
  const active = pageFromHash()
  const attempts = getAttempts()

  if (active !== 'practice') {
    resetRecorder()
  }

  if (active !== 'test' && testState.timerId) {
    stopTestTimer()
  }

  destroyDashboardCharts()

  const examKey = 'core' as ExamKey
  const isHomeCombined = active === 'home' || active === 'dashboard'
  const dashboardMetrics = isHomeCombined ? buildDashboardMetrics(attempts, examKey) : null
  const headerActive: Page = active === 'dashboard' ? 'home' : active

  const standardMain = `
      ${renderHeader(headerActive)}
      ${isHomeCombined && dashboardMetrics ? renderHome(dashboardMetrics) : ''}
      ${active === 'guide' ? renderGuide() : ''}
      ${active === 'tips' ? renderTips() : ''}
      ${active === 'videos' ? renderVideos() : ''}
      ${active === 'materials' ? renderMaterials() : ''}
      ${active === 'bank' ? renderBank() : ''}
      ${active === 'practice' ? renderPractice() : ''}
      ${active === 'mock' ? renderMock() : ''}
      ${active === 'test' ? renderTest() : ''}
      ${active === 'progress' ? renderProgress() : ''}
      ${active === 'account' ? renderAccount() : ''}
  `

  appRoot.innerHTML = `
    <div class="pte-app">
      ${standardMain}
      <div id="pte-toast" class="pte-toast" data-visible="false"></div>
    </div>
  `

  if (dashboardMetrics) {
    void import('./dashboardCharts.ts').then((m) => m.initDashboardCharts(dashboardMetrics))
  }

  const speakingCount = attempts.filter((a) => a.kind === 'speaking').length
  const writingCount = attempts.filter((a) => a.kind === 'writing').length
  const kpiSpeaking = document.querySelector<HTMLDivElement>('#kpi-speaking')
  const kpiWriting = document.querySelector<HTMLDivElement>('#kpi-writing')
  if (kpiSpeaking) kpiSpeaking.textContent = String(speakingCount)
  if (kpiWriting) kpiWriting.textContent = String(writingCount)

  // Navigation
  document.querySelectorAll<HTMLButtonElement>('.pte-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => setHash(btn.dataset.nav as Page))
  })

  document.querySelector<HTMLButtonElement>('#pte-jump-overview')?.addEventListener('click', () => {
    document.getElementById('prep-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })

  document.querySelectorAll<HTMLButtonElement>('[data-scroll-to]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.scrollTo
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  })

  document.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.skill && ['speaking', 'writing', 'reading', 'listening'].includes(btn.dataset.skill)) {
        appState.practiceSkill = btn.dataset.skill as PracticeSkill
        if (btn.dataset.skill === 'speaking') {
          resetRecorder()
          speakingState.practiceView = 'task'
          speakingState.taskType = undefined
          speakingState.index = 0
          speakingState.diImageIndex = 0
        }
        if (btn.dataset.skill === 'writing') {
          writingState.practiceView = 'task'
          writingState.taskType = undefined
          writingState.index = 0
        }
        if (btn.dataset.skill === 'reading') {
          readingState.practiceView = 'task'
          readingState.taskType = undefined
          readingState.index = 0
        }
        if (btn.dataset.skill === 'listening') {
          listeningState.practiceView = 'task'
          listeningState.taskType = undefined
          listeningState.index = 0
        }
      }
      setHash(btn.dataset.go as Page)
    })
  })

  if (active === 'account' && supabase) {
    const sb = supabase
    document.querySelector('#pte-auth-credentials-form')?.addEventListener('submit', (e) => {
      e.preventDefault()
    })
    document.querySelector('#pte-auth-signin')?.addEventListener('click', async () => {
      const form = document.querySelector<HTMLFormElement>('#pte-auth-credentials-form')
      if (!form) return
      const fb = document.querySelector<HTMLParagraphElement>('#pte-auth-feedback')
      // type="button" skips native validation — empty fields hit /signup as anonymous and fail
      if (!form.reportValidity()) return
      const fd = new FormData(form)
      const email = String(fd.get('email') || '').trim()
      const password = String(fd.get('password') || '')
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) {
        if (fb) fb.textContent = error.message
        toast(error.message)
      } else {
        if (fb) fb.textContent = ''
        toast('Signed in')
      }
    })
    document.querySelector('#pte-auth-signup')?.addEventListener('click', async () => {
      const form = document.querySelector<HTMLFormElement>('#pte-auth-credentials-form')
      if (!form) return
      const fb = document.querySelector<HTMLParagraphElement>('#pte-auth-feedback')
      if (!form.reportValidity()) return
      const fd = new FormData(form)
      const email = String(fd.get('email') || '').trim()
      const password = String(fd.get('password') || '')
      const display_name = String(fd.get('display_name') || '').trim()
      const { error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { display_name: display_name || undefined } },
      })
      if (error) {
        if (fb) fb.textContent = error.message
        toast(error.message)
      } else {
        if (fb)
          fb.textContent =
            'If email confirmation is on, check your inbox. You can sign in once your email is confirmed.'
        toast('Account created')
      }
    })
    document.querySelector('#pte-auth-signout')?.addEventListener('click', async () => {
      const { error } = await sb.auth.signOut()
      if (error) toast(error.message)
      else toast('Signed out')
    })
    document.querySelector('#pte-auth-profile-form')?.addEventListener('submit', async (e) => {
      e.preventDefault()
      const u = getAuthUser()
      if (!u) return
      const form = e.target as HTMLFormElement
      const fd = new FormData(form)
      const display_name = String(fd.get('display_name') || '').trim()
      const { error } = await sb.from('profiles').update({ display_name: display_name || null }).eq('id', u.id)
      if (error) toast(error.message)
      else {
        await refetchAuthProfile()
        toast('Profile saved')
        render()
      }
    })
  }

  document.querySelectorAll<HTMLAnchorElement>('[data-go-practice]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault()
      const skill = a.dataset.skill as PracticeSkill
      const taskType = a.dataset.taskType
      if (skill && taskType && ['speaking', 'writing', 'reading', 'listening'].includes(skill)) {
        appState.practiceSkill = skill
        if (skill === 'speaking') {
          speakingState.practiceView = 'task'
          speakingState.taskType = taskType as SpeakingTaskType
          speakingState.index = 0
        } else if (skill === 'writing') {
          writingState.practiceView = 'task'
          writingState.taskType = taskType as WritingTaskType
          writingState.index = 0
        } else if (skill === 'reading') {
          readingState.practiceView = 'task'
          readingState.taskType = taskType as ReadingTaskType
          readingState.index = 0
        } else if (skill === 'listening') {
          listeningState.practiceView = 'task'
          listeningState.taskType = taskType as ListeningTaskType
          listeningState.index = 0
        }
        setHash('practice')
        render()
      }
    })
  })

  document.querySelector<HTMLAnchorElement>('#pte-practice-bank')?.addEventListener('click', (e) => {
    e.preventDefault()
    bankState.examType = 'core'
    bankState.index = 0
    bankState.answerVisible = false
    setHash('bank')
  })

  // Materials: exam type tabs
  document.querySelectorAll<HTMLButtonElement>('[data-materials-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      materialsState.examType = btn.dataset.materialsExam as ExamType
      render()
    })
  })

  // Home: PTE Core / PTE Academic mode buttons
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.testMode = btn.dataset.mode as TestMode
      render()
    })
  })

  // Practice: skill filter tabs – go straight to task 1 (exam order), one after another
  document.querySelectorAll<HTMLButtonElement>('.pte-skill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prev = appState.practiceSkill
      const next = btn.dataset.skill as PracticeSkill
      if (prev === 'speaking' && next !== 'speaking') {
        resetRecorder()
      }
      stopPracticeTimer()
      practiceTimerState.taskKey = ''
      appState.practiceSkill = next
      if (next === 'speaking') {
        resetRecorder()
        speakingState.practiceView = 'task'
        speakingState.taskType = undefined
        speakingState.index = 0
        speakingState.diImageIndex = 0
      }
      if (next === 'writing') {
        writingState.practiceView = 'task'
        writingState.taskType = undefined
        writingState.index = 0
      }
      if (next === 'reading') {
        readingState.practiceView = 'task'
        readingState.taskType = undefined
        readingState.index = 0
      }
      if (next === 'listening') {
        listeningState.practiceView = 'task'
        listeningState.taskType = undefined
        listeningState.index = 0
      }
      render()
    })
  })

  // Practice: Speaking / Writing hub cards (mobile-style list, top → bottom)
  document.querySelectorAll<HTMLButtonElement>('.pte-task-hub-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sk = btn.dataset.hubSkill
      const tt = btn.dataset.hubTask
      if (!sk || !tt) return
      if (sk === 'speaking') {
        resetRecorder()
        speakingState.taskType = (tt === 'all' || tt === '') ? undefined : (tt as SpeakingTaskType)
        speakingState.practiceView = 'task'
        speakingState.index = 0
        speakingState.diImageIndex = 0
        speakingState.predictionOnly = false
      }
      if (sk === 'writing') {
        writingState.taskType = (tt === 'all' || tt === '') ? undefined : (tt as WritingTaskType)
        writingState.practiceView = 'task'
        writingState.index = 0
      }
      if (sk === 'reading') {
        readingState.taskType = (tt === 'all' || tt === '') ? undefined : (tt as ReadingTaskType)
        readingState.practiceView = 'task'
        readingState.index = 0
      }
      if (sk === 'listening') {
        listeningState.taskType = (tt === 'all' || tt === '') ? undefined : (tt as ListeningTaskType)
        listeningState.practiceView = 'task'
        listeningState.index = 0
      }
      render()
    })
  })

  document.querySelector<HTMLButtonElement>('#pte-speaking-hub-back')?.addEventListener('click', () => {
    resetRecorder()
    stopPracticeTimer()
    practiceTimerState.taskKey = ''
    speakingState.practiceView = 'hub'
    speakingState.taskType = undefined
    speakingState.index = 0
    speakingState.diImageIndex = 0
    render()
  })
  document.querySelector<HTMLButtonElement>('#pte-writing-hub-back')?.addEventListener('click', () => {
    stopPracticeTimer()
    practiceTimerState.taskKey = ''
    writingState.practiceView = 'hub'
    writingState.taskType = undefined
    writingState.index = 0
    render()
  })
  document.querySelector<HTMLButtonElement>('#pte-reading-hub-back')?.addEventListener('click', () => {
    stopPracticeTimer()
    practiceTimerState.taskKey = ''
    readingState.practiceView = 'hub'
    readingState.taskType = undefined
    readingState.index = 0
    render()
  })
  document.querySelector<HTMLButtonElement>('#pte-listening-hub-back')?.addEventListener('click', () => {
    stopPracticeTimer()
    practiceTimerState.taskKey = ''
    listeningState.practiceView = 'hub'
    listeningState.taskType = undefined
    listeningState.index = 0
    render()
  })

  // Practice: Reading task type tabs
  document.querySelectorAll<HTMLButtonElement>('[data-reading-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const task = btn.dataset.readingTask || undefined
      readingState.taskType = (task as ReadingTaskType) || undefined
      readingState.index = 0
      readingState.answerVisible = false
      render()
    })
  })
  // Practice: Listening task type tabs
  document.querySelectorAll<HTMLButtonElement>('[data-listening-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const task = btn.dataset.listeningTask || undefined
      listeningState.taskType = (task as ListeningTaskType) || undefined
      listeningState.index = 0
      listeningState.answerVisible = false
      render()
    })
  })

  // Practice: Speaking task type tabs
  document.querySelectorAll<HTMLButtonElement>('.pte-speaking-task-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetRecorder()
      const task = btn.dataset.speakingTask || undefined
      speakingState.taskType = (task as SpeakingTaskType) || undefined
      speakingState.index = 0
      speakingState.diImageIndex = 0
      speakingState.answerVisible = false
      speakingState.predictionOnly = false
      render()
    })
  })

  // Practice: Read aloud – Prediction only toggle
  const predictionOnlyCheckbox = document.querySelector<HTMLInputElement>('#pte-prediction-only')
  if (predictionOnlyCheckbox) {
    predictionOnlyCheckbox.addEventListener('change', () => {
      resetRecorder()
      speakingState.predictionOnly = predictionOnlyCheckbox.checked
      speakingState.index = 0
      render()
    })
  }

  // Practice: Speaking prev/next
  const speakingPrev = document.querySelector<HTMLButtonElement>('#pte-speaking-prev')
  if (speakingPrev) {
    speakingPrev.addEventListener('click', () => {
      resetRecorder()
      const all = getSpeakingItems('core')
      const filtered = speakingState.taskType ? all.filter((i) => i.type === speakingState.taskType) : all
      const isDi = speakingState.taskType === 'describe_image' || (!speakingState.taskType && filtered[Math.min(speakingState.index, filtered.length - 1)]?.type === 'describe_image')
      if (isDi) {
        if (speakingState.diImageIndex > 0) {
          speakingState.diImageIndex--
        } else {
          const firstDi = speakingState.taskType === 'describe_image' ? 0 : all.findIndex((i) => i.type === 'describe_image')
          const bs = speakingState.taskType === 'describe_image'
            ? Math.floor(speakingState.index / 3) * 3
            : firstDi + Math.floor((speakingState.index - firstDi) / 3) * 3
          const prevBatchStart = speakingState.taskType === 'describe_image'
            ? Math.max(0, bs - 3)
            : Math.max(0, firstDi, bs - 3)
          speakingState.index = prevBatchStart
          speakingState.diImageIndex = Math.min(2, Math.max(0, filtered.length - 1 - prevBatchStart))
        }
      } else {
        speakingState.index = Math.max(0, speakingState.index - 1)
      }
      speakingState.answerVisible = false
      render()
    })
  }
  const speakingNext = document.querySelector<HTMLButtonElement>('#pte-speaking-next')
  if (speakingNext) {
    speakingNext.addEventListener('click', () => {
      const all = getSpeakingItems('core')
      let filtered = speakingState.taskType ? all.filter((i) => i.type === speakingState.taskType) : all
      const hasPred = ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'retell_lecture', 'answer_short_question'].includes(speakingState.taskType || '')
      if (hasPred && speakingState.predictionOnly) {
        filtered = filtered.filter((i) => (i as SpeakingItem & { isPrediction?: boolean }).isPrediction)
      }
      resetRecorder()
      const isDi = speakingState.taskType === 'describe_image' || (!speakingState.taskType && filtered[Math.min(speakingState.index, filtered.length - 1)]?.type === 'describe_image')
      if (isDi) {
        const firstDi = speakingState.taskType === 'describe_image' ? 0 : all.findIndex((i) => i.type === 'describe_image')
        const batchStart = speakingState.taskType === 'describe_image'
          ? Math.floor(speakingState.index / 3) * 3
          : firstDi + Math.floor((speakingState.index - firstDi) / 3) * 3
        const maxDiInBatch = Math.min(2, Math.max(0, filtered.length - 1 - batchStart))
        // Real exam: 3 images per Describe Image block, then next section. Next: image 0→1→2, then next section.
        if (speakingState.diImageIndex < maxDiInBatch) {
          speakingState.diImageIndex++
        } else {
          const nextIndex = batchStart + 3
          if (nextIndex >= filtered.length) {
            if (speakingState.taskType === 'describe_image') {
              speakingState.index = batchStart + maxDiInBatch
              speakingState.diImageIndex = maxDiInBatch
            } else {
              const firstRts = all.findIndex((i) => i.type === 'respond_to_situation' || i.type === 'retell_lecture')
              speakingState.index = firstRts >= 0 ? firstRts : filtered.length - 1
              speakingState.diImageIndex = 0
            }
          } else {
            speakingState.index = nextIndex
            speakingState.diImageIndex = 0
          }
        }
      } else {
        const currentType = filtered[Math.min(speakingState.index, filtered.length - 1)]?.type as SpeakingTaskType | undefined
        if (currentType) {
          speakingState.taskType = undefined
          speakingState.index = getNextSpeakingIndex(all, currentType)
        } else {
          speakingState.index = Math.min(filtered.length - 1, speakingState.index + 1)
        }
        speakingState.diImageIndex = 0
      }
      speakingState.answerVisible = false
      render()
    })
  }

  // Practice: Speaking show answer
  const speakingShowAnswer = document.querySelector<HTMLButtonElement>('#pte-speaking-show-answer')
  if (speakingShowAnswer) {
    speakingShowAnswer.addEventListener('click', () => {
      const answerEl = document.getElementById('pte-speaking-answer')
      if (!answerEl) return
      const isHidden = answerEl.classList.contains('pte-model-answer--hidden')
      if (isHidden) {
        answerEl.classList.remove('pte-model-answer--hidden')
        speakingShowAnswer.textContent = 'Hide answer'
      } else {
        answerEl.classList.add('pte-model-answer--hidden')
        speakingShowAnswer.textContent = 'Show answer'
      }
    })
  }

  // Practice: Writing task type tabs
  document.querySelectorAll<HTMLButtonElement>('[data-writing-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const task = btn.dataset.writingTask || undefined
      writingState.taskType = (task as WritingTaskType) || undefined
      writingState.index = 0
      render()
    })
  })

  // Practice: Writing prev/next
  const writingPrev = document.querySelector<HTMLButtonElement>('#pte-writing-prev')
  if (writingPrev) {
    writingPrev.addEventListener('click', () => {
      writingState.index = Math.max(0, writingState.index - 1)
      render()
    })
  }
  const writingNext = document.querySelector<HTMLButtonElement>('#pte-writing-next')
  if (writingNext) {
    writingNext.addEventListener('click', () => {
      const all = getWritingItems(writingState.taskType)
      writingState.index = Math.min(all.length - 1, writingState.index + 1)
      render()
    })
  }

  // Practice: Writing show answer
  const writingShowAnswer = document.querySelector<HTMLButtonElement>('#pte-writing-show-answer')
  if (writingShowAnswer) {
    writingShowAnswer.addEventListener('click', () => {
      const answerEl = document.getElementById('pte-writing-answer')
      if (!answerEl) return
      const isHidden = answerEl.classList.contains('pte-model-answer--hidden')
      if (isHidden) {
        answerEl.classList.remove('pte-model-answer--hidden')
        writingShowAnswer.textContent = 'Hide answer'
      } else {
        answerEl.classList.add('pte-model-answer--hidden')
        writingShowAnswer.textContent = 'Show answer'
      }
    })
  }

  // Practice: Reading prev/next
  const readingPrev = document.querySelector<HTMLButtonElement>('#pte-reading-prev')
  if (readingPrev) {
    readingPrev.addEventListener('click', () => {
      readingState.index = Math.max(0, readingState.index - 1)
      readingState.answerVisible = false
      render()
    })
  }
  const readingNext = document.querySelector<HTMLButtonElement>('#pte-reading-next')
  if (readingNext) {
    readingNext.addEventListener('click', () => {
      const all = getReadingItems('core')
      const filtered = readingState.taskType ? all.filter((i) => i.type === readingState.taskType) : all
      readingState.index = Math.min(filtered.length - 1, readingState.index + 1)
      readingState.answerVisible = false
      render()
    })
  }
  const readingShowAnswer = document.querySelector<HTMLButtonElement>('#pte-reading-show-answer')
  if (readingShowAnswer) {
    readingShowAnswer.addEventListener('click', () => {
      const answerEl = document.getElementById('pte-reading-answer')
      if (!answerEl) return
      const isHidden = answerEl.classList.contains('pte-model-answer--hidden')
      if (isHidden) {
        answerEl.classList.remove('pte-model-answer--hidden')
        readingShowAnswer.textContent = 'Hide answer'
      } else {
        answerEl.classList.add('pte-model-answer--hidden')
        readingShowAnswer.textContent = 'Show answer'
      }
    })
  }

  // Practice: Listening prev/next
  const listeningPrev = document.querySelector<HTMLButtonElement>('#pte-listening-prev')
  if (listeningPrev) {
    listeningPrev.addEventListener('click', () => {
      listeningState.index = Math.max(0, listeningState.index - 1)
      listeningState.answerVisible = false
      render()
    })
  }
  const listeningNext = document.querySelector<HTMLButtonElement>('#pte-listening-next')
  if (listeningNext) {
    listeningNext.addEventListener('click', () => {
      const all = getListeningItems('core')
      const filtered = listeningState.taskType ? all.filter((i) => i.type === listeningState.taskType) : all
      listeningState.index = Math.min(filtered.length - 1, listeningState.index + 1)
      listeningState.answerVisible = false
      render()
    })
  }
  const listeningShowAnswer = document.querySelector<HTMLButtonElement>('#pte-listening-show-answer')
  if (listeningShowAnswer) {
    listeningShowAnswer.addEventListener('click', () => {
      const answerEl = document.getElementById('pte-listening-answer')
      if (!answerEl) return
      const isHidden = answerEl.classList.contains('pte-model-answer--hidden')
      if (isHidden) {
        answerEl.classList.remove('pte-model-answer--hidden')
        listeningShowAnswer.textContent = 'Hide answer'
      } else {
        answerEl.classList.add('pte-model-answer--hidden')
        listeningShowAnswer.textContent = 'Show answer'
      }
    })
  }

  // Practice: Writing word count + Cut/Copy/Paste + debounced auto-save
  const writingInput = document.querySelector<HTMLTextAreaElement>('#pte-writing-input')
  const wordCountEl = document.getElementById('pte-writing-word-count')
  const updateWordCount = () => {
    if (wordCountEl && writingInput) {
      const words = writingInput.value.trim().split(/\s+/).filter(Boolean)
      wordCountEl.textContent = String(words.length)
    }
  }
  if (writingInput) {
    let autoSaveTimer: number | undefined
    const scheduleAutoSave = () => {
      if (autoSaveTimer) window.clearTimeout(autoSaveTimer)
      autoSaveTimer = window.setTimeout(() => {
        autoSaveTimer = undefined
        const card = writingInput.closest('.pte-practice-card')
        if (!card) return
        const kind = card.getAttribute('data-kind') || 'writing'
        const taskType = card.getAttribute('data-writing-task-type') || card.getAttribute('data-task-type')
        const idxStr = card.getAttribute('data-writing-item-index') ?? card.getAttribute('data-item-index')
        if (taskType && idxStr !== null && idxStr !== '') {
          const idx = parseInt(idxStr, 10)
          if (!Number.isNaN(idx) && idx >= 0) {
            const exam = 'core' as ExamKey
            setSavedAnswer(exam, kind, taskType, idx, writingInput.value)
          }
        }
      }, 600)
    }
    writingInput.addEventListener('input', () => {
      updateWordCount()
      scheduleAutoSave()
    })
    writingInput.addEventListener('paste', () => setTimeout(() => { updateWordCount(); scheduleAutoSave() }, 0))
  }
  document.querySelectorAll<HTMLButtonElement>('.pte-writing-toolbar [data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action
      const ta = document.querySelector<HTMLTextAreaElement>('#pte-writing-input')
      if (!ta) return
      ta.focus()
      if (action === 'cut') {
        const sel = ta.value.substring(ta.selectionStart, ta.selectionEnd)
        if (sel && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(sel).then(() => {
            ta.setRangeText('')
            updateWordCount()
          })
        } else document.execCommand('cut')
      } else if (action === 'copy') {
        const sel = ta.value.substring(ta.selectionStart, ta.selectionEnd)
        if (sel && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(sel)
        } else document.execCommand('copy')
      } else if (action === 'paste') {
        if (navigator.clipboard?.readText) {
          navigator.clipboard.readText().then((text) => {
            const start = ta.selectionStart
            const end = ta.selectionEnd
            const before = ta.value.substring(0, start)
            const after = ta.value.substring(end)
            ta.value = before + text + after
            ta.selectionStart = ta.selectionEnd = start + text.length
            updateWordCount()
          })
        } else document.execCommand('paste')
        setTimeout(updateWordCount, 0)
      }
    })
  })

  // Practice: Read aloud / Repeat sentence — microphone recorder
  const recWrap = document.getElementById('pte-speaking-recorder')
  if (!recWrap) stopWaveform()
  if (recWrap) {
    const startBtn = document.getElementById('pte-speaking-rec-start') as HTMLButtonElement | null
    const stopBtn = document.getElementById('pte-speaking-rec-stop') as HTMLButtonElement | null
    const playBtn = document.getElementById('pte-speaking-rec-play') as HTMLButtonElement | null
    const pauseBtn = document.getElementById('pte-speaking-rec-pause') as HTMLButtonElement | null
    const clearBtn = document.getElementById('pte-speaking-rec-clear') as HTMLButtonElement | null
    const statusEl = document.getElementById('pte-speaking-rec-status')
    const audioEl = document.getElementById('pte-speaking-rec-playback') as HTMLAudioElement | null
    const waveformCanvas = document.getElementById('pte-speaking-waveform') as HTMLCanvasElement | null

    const syncRecorderUi = () => {
      if (waveformCanvas) waveformCanvas.hidden = !isRecordingActive()
      const url = getPlaybackUrl()
      if (audioEl) {
        if (url) {
          audioEl.src = url
          audioEl.hidden = false
          audioEl.load()
        } else {
          audioEl.removeAttribute('src')
          audioEl.hidden = true
        }
      }
      if (playBtn) playBtn.disabled = !hasRecording()
      if (clearBtn) clearBtn.disabled = !hasRecording()
      if (startBtn) startBtn.disabled = isRecordingActive()
      if (stopBtn) stopBtn.disabled = !isRecordingActive()
      if (pauseBtn) {
        pauseBtn.disabled = !isRecordingActive()
        pauseBtn.textContent = isRecordingPaused() ? '▶ Resume' : '⏸ Pause'
      }
      if (statusEl && !hasRecording() && !isRecordingActive()) {
        statusEl.textContent = 'Ready to record.'
      }
    }

    let tick: number | undefined
    let recStart = 0
    let pauseStart = 0
    startBtn?.addEventListener('click', async () => {
      const ok = await startRecording((msg) => toast(msg))
      if (!ok) return
      practiceTimerState.isPaused = false
      recStart = Date.now()
      pauseStart = 0
      const stream = getActiveMediaStream()
      if (stream && waveformCanvas) startWaveform(stream, waveformCanvas)
      syncRecorderUi()
      tick = window.setInterval(() => {
        if (!isRecordingActive()) return
        if (statusEl) {
          const s = isRecordingPaused()
            ? Math.floor((pauseStart - recStart) / 1000)
            : Math.floor((Date.now() - recStart) / 1000)
          statusEl.textContent = isRecordingPaused()
            ? `Paused — ${s}s recorded. Click Resume or Stop.`
            : `Recording… ${s}s — click Pause or Stop.`
        }
      }, 400)
    })
    stopBtn?.addEventListener('click', () => {
      if (tick) {
        clearInterval(tick)
        tick = undefined
      }
      stopWaveform()
      stopRecording()
      setTimeout(() => {
        syncRecorderUi()
        if (statusEl) {
          statusEl.textContent = hasRecording()
            ? 'Play to review. Type what you said in the notes to check, or Save attempt.'
            : 'Ready to record.'
        }
      }, 250)
    })
    pauseBtn?.addEventListener('click', () => {
      if (isRecordingPaused()) {
        recStart += Date.now() - pauseStart
        resumeRecording()
      } else {
        pauseStart = Date.now()
        pauseRecording()
      }
      syncRecorderUi()
    })
    playBtn?.addEventListener('click', () => {
      const url = getPlaybackUrl()
      if (!url || !audioEl) return
      audioEl.src = url
      audioEl.hidden = false
      void audioEl.play().catch(() => toast('Could not play audio.'))
    })
    clearBtn?.addEventListener('click', () => {
      if (tick) {
        clearInterval(tick)
        tick = undefined
      }
      stopWaveform()
      resetRecorder()
      syncRecorderUi()
      if (statusEl) statusEl.textContent = 'Ready to record.'
    })
    syncRecorderUi()
  }

  // More dropdown
  const moreBtn = document.querySelector<HTMLButtonElement>('#pte-more-btn')
  const moreDropdown = document.querySelector<HTMLDivElement>('#pte-more-dropdown')
  if (moreBtn && moreDropdown) {
    moreBtn.addEventListener('click', () => {
      const isHidden = moreDropdown.hidden
      moreDropdown.hidden = !isHidden
    })
    document.addEventListener('click', (e) => {
      if (!moreBtn.contains(e.target as Node) && !moreDropdown.contains(e.target as Node)) {
        moreDropdown.hidden = true
      }
    })
  }
  document.querySelectorAll<HTMLButtonElement>('.pte-more-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelector<HTMLDivElement>('#pte-more-dropdown')!.hidden = true
      if (btn.dataset.bankExam) {
        bankState.examType = btn.dataset.bankExam as ExamType
        bankState.index = 0
        bankState.answerVisible = false
      }
      setHash(btn.dataset.nav as Page)
    })
  })

  // Start mock test
  const startMockTest = (testId: number, mini = false) => {
    testState.isMiniMock = mini
    testState.mockTestId = testId
    testState.active = true
    testState.section = 'intro'
    testState.answers = {}
    testState.currentTaskIndex = 0
    setHash('test')
    render()
  }
  document.querySelectorAll<HTMLButtonElement>('[data-start-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.dataset.startTest || '1'
      startMockTest(raw === 'mini' ? 1 : parseInt(raw, 10), raw === 'mini')
    })
  })
  const mockStartNum = document.getElementById('pte-mock-start-num')
  const mockTestNumInput = document.getElementById('pte-mock-test-num') as HTMLInputElement | null
  if (mockStartNum && mockTestNumInput) {
    mockStartNum.addEventListener('click', () => {
      let n = parseInt(mockTestNumInput.value, 10)
      if (Number.isNaN(n) || n < 1) n = 1
      if (n > MOCK_TEST_COUNT) n = MOCK_TEST_COUNT
      mockTestNumInput.value = String(n)
      startMockTest(n)
    })
  }
  const mockRandomBtn = document.getElementById('pte-mock-random')
  if (mockRandomBtn) {
    mockRandomBtn.addEventListener('click', () => {
      const n = Math.floor(Math.random() * MOCK_TEST_COUNT) + 1
      const input = document.getElementById('pte-mock-test-num') as HTMLInputElement | null
      if (input) input.value = String(n)
      startMockTest(n)
    })
  }

  // Test: Begin
  const testBegin = document.querySelector<HTMLButtonElement>('#pte-test-begin')
  if (testBegin) {
    testBegin.addEventListener('click', () => {
      const times = testState.isMiniMock ? MINI_SECTION_TIMES : SECTION_TIMES
      testState.section = 'sw'
      testState.timeRemaining = times.sw
      testState.currentTaskIndex = 0
      startTestTimer()
      render()
    })
  }

  const saveCurrentAnswer = () => {
    const mockTasks = testState.isMiniMock ? getMiniMockTasks() : getMockTasksForTest(testState.mockTestId)
    const tasks = mockTasks[testState.section as TestSectionKey]
    const task = tasks?.[testState.currentTaskIndex]
    const ta = document.querySelector<HTMLTextAreaElement>('#pte-test-answer')
    if (task && ta) testState.answers[task.id] = ta.value
  }

  // Test: Next
  const testNext = document.querySelector<HTMLButtonElement>('#pte-test-next')
  if (testNext) {
    testNext.addEventListener('click', () => {
      saveCurrentAnswer()
      testState.currentTaskIndex += 1
      render()
    })
  }

  // Test: Previous
  const testPrev = document.querySelector<HTMLButtonElement>('#pte-test-prev')
  if (testPrev) {
    testPrev.addEventListener('click', () => {
      saveCurrentAnswer()
      testState.currentTaskIndex = Math.max(0, testState.currentTaskIndex - 1)
      render()
    })
  }

  // Test: Next section / Finish
  const testNextSection = document.querySelector<HTMLButtonElement>('#pte-test-next-section')
  if (testNextSection) {
    testNextSection.addEventListener('click', () => {
      saveCurrentAnswer()
      stopTestTimer()
      const next: TestSection = testState.section === 'sw' ? 'reading' : testState.section === 'reading' ? 'listening' : 'results'
      testState.section = next
      testState.currentTaskIndex = 0
      if (next === 'results') {
        testState.active = false
      } else {
        const times = testState.isMiniMock ? MINI_SECTION_TIMES : SECTION_TIMES
        testState.timeRemaining = times[next]
        startTestTimer()
      }
      render()
    })
  }

  // Test: Retry
  const testRetry = document.querySelector<HTMLButtonElement>('#pte-test-retry')
  if (testRetry) {
    testRetry.addEventListener('click', () => {
      testState.section = 'intro'
      testState.answers = {}
      testState.currentTaskIndex = 0
      testState.isMiniMock = false
      render()
    })
  }

  // Test: audio buttons
  if (active === 'test') {
    document.querySelectorAll<HTMLButtonElement>('.pte-audio-btn--play').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-audio')
        if (t) playListeningAudio(t)
      })
    })
    document.querySelectorAll<HTMLButtonElement>('.pte-audio-btn--stop').forEach((btn) => {
      btn.addEventListener('click', () => stopListeningAudio())
    })
  }

  // Question bank page
  const bankSkillSelect = document.querySelector<HTMLSelectElement>('#pte-bank-skill')
  if (bankSkillSelect) {
    bankSkillSelect.addEventListener('change', () => {
      bankState.skill = bankSkillSelect.value as Skill
      bankState.taskType = undefined
      bankState.index = 0
      bankState.answerVisible = false
      render()
    })
  }
  const bankTaskSelect = document.querySelector<HTMLSelectElement>('#pte-bank-task')
  if (bankTaskSelect) {
    bankTaskSelect.addEventListener('change', () => {
      bankState.taskType = (bankTaskSelect.value || undefined) as TaskType | undefined
      bankState.index = 0
      bankState.answerVisible = false
      render()
    })
  }
  const bankShowAnswer = document.querySelector<HTMLButtonElement>('#pte-bank-show-answer')
  if (bankShowAnswer) {
    bankShowAnswer.addEventListener('click', () => {
      bankState.answerVisible = true
      render()
    })
  }
  const bankPrev = document.querySelector<HTMLButtonElement>('#pte-bank-prev')
  if (bankPrev) {
    bankPrev.addEventListener('click', () => {
      const list = getBankItems(bankState.skill, bankState.taskType, bankState.examType)
      if (list.length > 0 && bankState.index > 0) {
        bankState.index -= 1
        bankState.answerVisible = false
        render()
      }
    })
  }
  const bankNext = document.querySelector<HTMLButtonElement>('#pte-bank-next')
  if (bankNext) {
    bankNext.addEventListener('click', () => {
      const list = getBankItems(bankState.skill, bankState.taskType, bankState.examType)
      if (list.length > 0 && bankState.index < list.length - 1) {
        bankState.index += 1
        bankState.answerVisible = false
        render()
      }
    })
  }

  // Listening / Speaking: Play and Stop audio buttons + speed control
  document.querySelectorAll<HTMLSelectElement>('.pte-audio-speed').forEach((sel) => {
    sel.addEventListener('change', () => {
      const v = parseFloat(sel.value)
      if (!Number.isNaN(v) && v > 0) audioPlaybackRate = v
    })
  })
  document.querySelectorAll<HTMLButtonElement>('.pte-audio-btn--play').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-audio')
      if (text) {
        playListeningAudio(text)
        if (appState.practiceSkill === 'listening') {
          practiceTimerState.isPaused = false
          render()
        }
      }
    })
  })
  document.querySelectorAll<HTMLButtonElement>('.pte-audio-btn--stop').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopListeningAudio()
      if (appState.practiceSkill === 'listening') {
        practiceTimerState.isPaused = true
        render()
      }
    })
  })

  // Practice page: Check my answer button
  document.querySelectorAll<HTMLButtonElement>('.pte-check-answer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.pte-practice-card')
      if (!card) return
      const skill = card.getAttribute('data-skill') as PracticeSkill | null
      const taskType = card.getAttribute('data-task-type') || ''
      const itemIdx = card.getAttribute('data-item-index')
      const input = card.querySelector<HTMLTextAreaElement>('.pte-practice-input')
      const feedbackEl = card.querySelector<HTMLDivElement>('.pte-check-feedback')
      if (!skill || itemIdx === null || itemIdx === '' || !input || !feedbackEl) return
      const idx = parseInt(itemIdx, 10)
      if (Number.isNaN(idx) || idx < 0) return

      let modelAnswer = ''
      const isCore = true
      if (skill === 'speaking') {
        const items = getSpeakingItems(isCore ? 'core' : 'academic')
        const byType = taskType ? items.filter((i) => i.type === taskType) : items
        const item = byType[idx]
        modelAnswer = item?.modelAnswer ?? ''
      } else if (skill === 'writing') {
        const items = getWritingItems(taskType as WritingTaskType)
        const byType = taskType ? items.filter((i) => i.type === taskType) : items
        const item = byType[idx]
        modelAnswer = item?.modelAnswer ?? ''
      } else if (skill === 'reading') {
        const items = getReadingItems('core')
        const byType = taskType ? items.filter((i) => i.type === taskType) : items
        const item = byType[idx]
        modelAnswer = item?.modelAnswer ?? ''
      } else if (skill === 'listening') {
        const items = getListeningItems('core')
        const byType = taskType ? items.filter((i) => i.type === taskType) : items
        const item = byType[idx]
        modelAnswer = item?.modelAnswer ?? ''
      }
      if (!modelAnswer) {
        toast('Model answer not found.')
        return
      }

      const userAnswer = input.value.trim()
      const sTt = card.getAttribute('data-speaking-task-type')
      const spokenMicTask =
        skill === 'speaking' &&
        sTt &&
        ['read_aloud', 'repeat_sentence', 'describe_image', 'respond_to_situation', 'retell_lecture', 'answer_short_question'].includes(sTt)
      const hasRec = skill === 'speaking' && hasRecording()

      if (spokenMicTask && hasRec && !userAnswer) {
        const safeModel = (modelAnswer || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        const html = `<strong>✗ To check your spoken answer</strong><br><span class="muted">Click <strong>Transcribe (free)</strong> first to convert your recording to text, then <strong>Check my answer</strong> for band score.</span><br><br><strong>Model answer:</strong><br><span class="muted">${safeModel}</span>`
        setStoredFeedback(skill, taskType, idx, html, 'incorrect')
        feedbackEl.textContent = ''
        feedbackEl.classList.remove('pte-check-feedback--hidden', 'pte-check-feedback--correct', 'pte-check-feedback--incorrect')
        feedbackEl.classList.add('pte-check-feedback--incorrect')
        feedbackEl.innerHTML = html
        feedbackEl.classList.remove('pte-check-feedback--hidden')
        toast('Click Transcribe first, then Check.')
        return
      }

      const result = checkAnswer(
        taskType as TaskTypeForCheck,
        userAnswer,
        modelAnswer,
        taskType
      )

      const status = result.correct ? 'correct' : 'incorrect'
      const strong = result.correct ? '✓ ' : '✗ '
      const safeFeedback = (result.feedback || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const safeDetails = (result.details || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
      const bandHtml = result.bandScore !== undefined ? `<strong>Band score: ~${result.bandScore}</strong><br>` : ''
      const html = `${bandHtml}<strong>${strong}${safeFeedback}</strong>${safeDetails ? `<br><span class="muted">${safeDetails}</span>` : ''}`
      setStoredFeedback(skill, taskType, idx, html, status)

      feedbackEl.textContent = ''
      feedbackEl.classList.remove('pte-check-feedback--hidden', 'pte-check-feedback--correct', 'pte-check-feedback--incorrect')
      feedbackEl.classList.add(`pte-check-feedback--${status}`)
      feedbackEl.innerHTML = html
      feedbackEl.classList.remove('pte-check-feedback--hidden')

      toast(result.correct ? `✓ Correct! Band ~${result.bandScore ?? '—'}` : `See feedback below. Band ~${result.bandScore ?? '—'}`)
    })
  })

  // Practice page: Save API key
  document.querySelectorAll<HTMLButtonElement>('.pte-save-key-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.pte-ai-key-wrap')
      const input = wrap?.querySelector<HTMLInputElement>('.pte-api-key-input')
      const val = input?.value?.trim()
      setOpenAIKey(val || '')
      if (input) {
        if (val) {
          toast('API key saved.')
          input.value = ''
          input.placeholder = '•••••••• (key saved)'
        } else {
          toast('API key cleared.')
          input.placeholder = 'OpenAI API key (sk-...)'
        }
      }
    })
  })

  // Practice page: Transcribe (free) – browser-based, no API key
  document.querySelectorAll<HTMLButtonElement>('.pte-transcribe-free-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.pte-practice-card')
      if (!card) return
      if (isRecordingActive()) {
        stopRecording()
      }
      const blob = await waitForRecordingBlob()
      if (!blob || blob.size === 0) {
        toast('Record your answer first.')
        return
      }
      const input = card.querySelector<HTMLTextAreaElement>('.pte-practice-input')
      const feedbackEl = card.querySelector<HTMLDivElement>('.pte-check-feedback')
      if (!input || !feedbackEl) return
      const taskType = card.getAttribute('data-task-type') || ''
      const idxStr = card.getAttribute('data-item-index') ?? ''
      const idx = parseInt(idxStr, 10) || 0
      btn.disabled = true
      feedbackEl.classList.remove('pte-check-feedback--hidden')
      feedbackEl.classList.add('pte-check-feedback--incorrect')
      feedbackEl.innerHTML = '<span class="muted">Transcribing (free, first time may take 1 min to load model)...</span>'
      try {
        const text = await transcribeFree(blob)
        input.value = text
        const exam = 'core' as ExamKey
        if (taskType && !Number.isNaN(idx) && idx >= 0) setSavedAnswer(exam, 'speaking', taskType, idx, text)
        const html = `<strong>✓ Transcribed.</strong><br><span class="muted">Click <strong>Check my answer</strong> to get band score.</span>`
        setStoredFeedback('speaking', taskType, idx, html, 'correct')
        feedbackEl.classList.remove('pte-check-feedback--incorrect')
        feedbackEl.classList.add('pte-check-feedback--correct')
        feedbackEl.innerHTML = html
        toast('Transcribed! Click Check for band score.')
      } catch (e) {
        const msg = (e as Error).message || 'Failed'
        feedbackEl.innerHTML = `<strong>✗ Error</strong><br><span class="muted">${msg.replace(/</g, '&lt;')}</span>`
        toast('Transcription failed.')
      }
      btn.disabled = false
    })
  })

  // Practice page: Transcribe & get AI feedback (for recordings, needs OpenAI)
  document.querySelectorAll<HTMLButtonElement>('.pte-transcribe-feedback-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.pte-practice-card')
      if (!card) return
      const apiKey = getOpenAIKey()
      if (!apiKey) {
        toast('Add your OpenAI API key above first.')
        return
      }
      if (isRecordingActive()) {
        stopRecording()
      }
      const blob = await waitForRecordingBlob()
      if (!blob || blob.size === 0) {
        toast('Record your answer first, then click Transcribe.')
        return
      }
      const input = card.querySelector<HTMLTextAreaElement>('.pte-practice-input')
      const feedbackEl = card.querySelector<HTMLDivElement>('.pte-check-feedback')
      if (!input || !feedbackEl) return
      btn.disabled = true
      feedbackEl.classList.remove('pte-check-feedback--hidden')
      feedbackEl.classList.add('pte-check-feedback--incorrect')
      feedbackEl.innerHTML = '<span class="muted">Transcribing...</span>'
      try {
        const text = await transcribeAudio(blob, apiKey)
        input.value = text
        feedbackEl.innerHTML = '<span class="muted">Getting AI feedback...</span>'
        const modelEl = card.querySelector('#pte-speaking-answer')
        let modelAnswer = (modelEl?.textContent || '').replace(/^Model:\s*/i, '').trim()
        if (!modelAnswer) {
          const taskType = card.getAttribute('data-task-type') || ''
          const idx = parseInt(card.getAttribute('data-item-index') || '-1', 10)
          if (idx >= 0) {
            const items = getSpeakingItems('core')
            const byType = taskType ? items.filter((i: { type: string }) => i.type === taskType) : items
            modelAnswer = byType[idx]?.modelAnswer ?? ''
          }
        }
        const promptEl = card.querySelector('.pte-prompt__text')
        const taskPrompt = promptEl?.textContent || ''
        const taskType = card.getAttribute('data-task-type') || 'read_aloud'
        const { feedback, bandScore } = await getAIFeedbackWithScore(taskType, taskPrompt, text, modelAnswer, apiKey)
        const safeFb = (feedback || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
        feedbackEl.classList.remove('pte-check-feedback--incorrect')
        feedbackEl.classList.add('pte-check-feedback--correct')
        feedbackEl.innerHTML = bandScore !== undefined
          ? `<strong>Band Score: ${bandScore}</strong><br><br><span class="muted">${safeFb}</span>`
          : `<span class="muted">${safeFb}</span>`
        toast(bandScore !== undefined ? `Band score: ${bandScore}` : 'AI feedback ready.')
      } catch (e) {
        const msg = (e as Error).message || 'Failed'
        feedbackEl.innerHTML = `<strong>✗ Error</strong><br><span class="muted">${msg.replace(/</g, '&lt;')}</span>`
        toast('Error: ' + msg.slice(0, 50))
      }
      btn.disabled = false
    })
  })

  // Practice page: Get AI feedback & score (for text)
  document.querySelectorAll<HTMLButtonElement>('.pte-ai-feedback-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.pte-practice-card')
      if (!card) return
      const apiKey = getOpenAIKey()
      if (!apiKey) {
        toast('Add your OpenAI API key above first.')
        return
      }
      const input = card.querySelector<HTMLTextAreaElement>('.pte-practice-input')
      const feedbackEl = card.querySelector<HTMLDivElement>('.pte-check-feedback')
      if (!input || !feedbackEl) return
      const userAnswer = input.value.trim()
      if (!userAnswer) {
        toast('Type your answer (or transcribe your recording) first.')
        return
      }
      const modelEl = card.querySelector('#pte-speaking-answer, #pte-writing-answer, #pte-reading-answer, #pte-listening-answer')
      let modelAnswer = (modelEl?.textContent || '').replace(/^Model:\s*/i, '').trim()
      if (!modelAnswer) {
        const skill = card.getAttribute('data-skill')
        const taskType = card.getAttribute('data-task-type') || ''
        const idx = parseInt(card.getAttribute('data-item-index') || '-1', 10)
        if (skill && idx >= 0) {
          const isCore = true
          if (skill === 'speaking') {
            const items = getSpeakingItems(isCore ? 'core' : 'academic')
            const byType = taskType ? items.filter((i: { type: string }) => i.type === taskType) : items
            modelAnswer = byType[idx]?.modelAnswer ?? ''
          } else if (skill === 'writing') {
            const items = getWritingItems(taskType as WritingTaskType)
            const byType = taskType ? items.filter((i: { type: string }) => i.type === taskType) : items
            modelAnswer = byType[idx]?.modelAnswer ?? ''
          } else if (skill === 'reading') {
            const items = getReadingItems('core')
            const byType = taskType ? items.filter((i: { type: string }) => i.type === taskType) : items
            modelAnswer = byType[idx]?.modelAnswer ?? ''
          } else if (skill === 'listening') {
            const items = getListeningItems('core')
            const byType = taskType ? items.filter((i: { type: string }) => i.type === taskType) : items
            modelAnswer = byType[idx]?.modelAnswer ?? ''
          }
        }
      }
      const promptEl = card.querySelector('.pte-prompt__text')
      const taskPrompt = promptEl?.textContent || ''
      const taskType = card.getAttribute('data-task-type') || 'speaking'
      btn.disabled = true
      feedbackEl.classList.remove('pte-check-feedback--hidden')
      feedbackEl.innerHTML = '<span class="muted">Getting AI feedback...</span>'
      try {
        const { feedback, bandScore } = await getAIFeedbackWithScore(taskType, taskPrompt, userAnswer, modelAnswer, apiKey)
        const safeFb = (feedback || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
        feedbackEl.classList.remove('pte-check-feedback--incorrect')
        feedbackEl.classList.add('pte-check-feedback--correct')
        feedbackEl.innerHTML = bandScore !== undefined
          ? `<strong>Band Score: ${bandScore}</strong><br><br><span class="muted">${safeFb}</span>`
          : `<span class="muted">${safeFb}</span>`
        toast(bandScore !== undefined ? `Band score: ${bandScore}` : 'AI feedback ready.')
      } catch (e) {
        const msg = (e as Error).message || 'Failed'
        feedbackEl.classList.add('pte-check-feedback--incorrect')
        feedbackEl.innerHTML = `<strong>✗ Error</strong><br><span class="muted">${msg.replace(/</g, '&lt;')}</span>`
        toast('Error: ' + msg.slice(0, 50))
      }
      btn.disabled = false
    })
  })

  // Practice page: Show answer button
  document.querySelectorAll<HTMLButtonElement>('.pte-show-answer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.showAnswer
      if (!id) return
      const answerEl = document.getElementById(`answer-${id}`)
      if (!answerEl) return
      const isHidden = answerEl.classList.contains('pte-model-answer--hidden')
      if (isHidden) {
        answerEl.classList.remove('pte-model-answer--hidden')
        btn.textContent = 'Hide answer'
      } else {
        answerEl.classList.add('pte-model-answer--hidden')
        btn.textContent = 'Show answer'
      }
    })
  })

  // Practice page: save attempt from any card
  document.querySelectorAll<HTMLButtonElement>('.pte-practice-submit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.pte-practice-card')
      if (!card) return
      const kind = (card.getAttribute('data-kind') || 'speaking') as AttemptKind
      const input = card.querySelector<HTMLTextAreaElement>('.pte-practice-input')
      if (!input) return
      const value = escapeForText(input?.value ?? '')
      const sTt = card.getAttribute('data-speaking-task-type')
      const spokenMicTask =
        kind === 'speaking' && sTt && (sTt === 'read_aloud' || sTt === 'repeat_sentence')
      const recorded = spokenMicTask && hasRecording()
      const allowEmpty = kind === 'reading' || kind === 'listening'
      if (!allowEmpty && !value && !recorded) {
        toast(
          spokenMicTask
            ? 'Record your answer (mic) or add a note below, then save.'
            : kind === 'speaking'
              ? 'Please type a response first.'
              : 'Please write your answer first.',
        )
        return
      }
      const blob = getRecordedBlob()
      const textLen =
        value.length > 0 ? value.length : recorded && blob && blob.size > 0 ? Math.max(1, blob.size) : 0
      saveAttempt({ kind, at: Date.now(), textLen })
      const exam = 'core' as ExamKey
      const sIdx = card.getAttribute('data-speaking-item-index')
      if (kind === 'speaking' && sTt && sIdx !== null && sIdx !== '') {
        const n = parseInt(sIdx, 10)
        if (!Number.isNaN(n) && n >= 0) markItemComplete(exam, 'speaking', sTt, n)
      }
      const wIdx = card.getAttribute('data-writing-item-index')
      const wTt = card.getAttribute('data-writing-task-type')
      if (kind === 'writing' && wTt && wIdx !== null && wIdx !== '') {
        const n = parseInt(wIdx, 10)
        if (!Number.isNaN(n) && n >= 0) markItemComplete(exam, 'writing', wTt, n)
      }
      const rIdx = card.getAttribute('data-reading-item-index')
      const rTt = card.getAttribute('data-reading-task-type')
      if (kind === 'reading' && rTt && rIdx !== null && rIdx !== '') {
        const n = parseInt(rIdx, 10)
        if (!Number.isNaN(n) && n >= 0) markItemComplete(exam, 'reading', rTt, n)
      }
      const lIdx = card.getAttribute('data-listening-item-index')
      const lTt = card.getAttribute('data-listening-task-type')
      if (kind === 'listening' && lTt && lIdx !== null && lIdx !== '') {
        const n = parseInt(lIdx, 10)
        if (!Number.isNaN(n) && n >= 0) markItemComplete(exam, 'listening', lTt, n)
      }
      const taskType = (sTt || wTt || rTt || lTt) ?? ''
      const itemIdx = (sIdx ?? wIdx ?? rIdx ?? lIdx) ?? ''
      const idx = parseInt(String(itemIdx), 10)
      if (!Number.isNaN(idx) && idx >= 0 && taskType) {
        const textToSave = value || (recorded ? '(Recording saved)' : '')
        setSavedAnswer(exam, kind, taskType, idx, textToSave)
      }
      toast(`${kind.charAt(0).toUpperCase() + kind.slice(1)} attempt saved. Item marked complete.`)
      render()
    })
  })

  const clearBtn = document.querySelector<HTMLButtonElement>('#pte-clear-progress')
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      localStorage.removeItem(storageKey)
      localStorage.removeItem(SAVED_ANSWERS_KEY)
      clearAllTaskProgress()
      toast('Saved progress cleared.')
      setHash('progress')
      render()
    })
  }

  const startOverBtn = document.querySelector<HTMLButtonElement>('#pte-start-over')
  if (startOverBtn) {
    startOverBtn.addEventListener('click', () => {
      localStorage.removeItem(storageKey)
      localStorage.removeItem(SAVED_ANSWERS_KEY)
      clearAllTaskProgress()
      resetRecorder()
      stopPracticeTimer()
      toast('Cleared. You can start fresh.')
      render()
    })
  }

  // Practice timer: start when viewing a task, pause button. For speaking: auto-stop recording when time's up.
  const timerEl = document.querySelector<HTMLDivElement>('.pte-practice-timer')
  if (timerEl) {
    const taskType = timerEl.dataset.taskType || ''
    const skill = appState.practiceSkill
    const card = timerEl.closest('.pte-practice-card--speaking')
    const onTimeUp =
      skill === 'speaking'
        ? () => {
            stopRecording()
            stopWaveform()
            if (taskType === 'describe_image' && card) {
              const batchStart = parseInt(card.getAttribute('data-di-batch-start') ?? '0', 10)
              const diIdx = parseInt(card.getAttribute('data-di-image-index') ?? '0', 10)
              const total = parseInt(card.getAttribute('data-total-speaking') ?? '0', 10)
              const imagesInBatch = Math.min(3, total - batchStart)
              if (diIdx < imagesInBatch - 1) {
                resetRecorder()
                speakingState.diImageIndex = diIdx + 1
                practiceTimerState.autoStartNextDiImage = true
              } else {
                // Last image in batch: don't auto-advance – user stays to save, transcribe, play
              }
            } else {
              // Read Aloud, Repeat Sentence, etc.: don't auto-advance – user stays to save, transcribe, play
            }
            render()
          }
        : skill === 'writing'
          ? () => {
              const all = getWritingItems()
              const filtered = writingState.taskType ? all.filter((i) => i.type === writingState.taskType) : all
              const total = filtered.length
              if (total > 0) {
                writingState.index = Math.min(total - 1, writingState.index + 1)
              }
              render()
            }
          : skill === 'reading'
            ? () => {
                const all = getReadingItems('core')
                const filtered = readingState.taskType ? all.filter((i) => i.type === readingState.taskType) : all
                const total = filtered.length
                if (total > 0) {
                  readingState.index = Math.min(total - 1, readingState.index + 1)
                }
                render()
              }
            : skill === 'listening'
              ? () => {
                  const all = getListeningItems('core')
                  const filtered = listeningState.taskType ? all.filter((i) => i.type === listeningState.taskType) : all
                  const total = filtered.length
                  if (total > 0) {
                    listeningState.index = Math.min(total - 1, listeningState.index + 1)
                  }
                  render()
                }
              : undefined
    const prevKey = practiceTimerState.taskKey
    maybeStartPracticeTimer(skill, taskType, render, onTimeUp)
    if (practiceTimerState.taskKey !== prevKey) {
      setTimeout(render, 0)
    }
  }

  // Timer Start/Pause/Resume – delegated at document level (see below)
}

window.addEventListener('hashchange', () => {
  render()
})

// Timer Start/Pause/Resume – event delegation (survives re-renders)
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest?.('.pte-practice-timer-pause')
  if (!btn) return
  e.preventDefault()
  practiceTimerState.isPaused = !practiceTimerState.isPaused
  render()
})

if (isSupabaseConfigured()) {
  initAuth(render)
}

render()
