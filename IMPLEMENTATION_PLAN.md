# PTE Prep Now – Implementation Plan

**Goal:** Use AI + datasets, good UI, accurate scoring, and real exam simulation.  
**Data principle:** All content must match real PTE format (e.g. Read aloud = 4–5 line paragraphs, not 1–2 lines).

---

## Phase 1: Data accuracy (priority)

### 1.1 Fix incorrect formats
- [x] **Read aloud – Practice** (`speakingData.ts`): Already correct (170 items, 4–5 lines)
- [ ] **Read aloud – Question Bank** (`questions.ts`): Replace 1–2 line prompts with 4–5 line paragraphs
- [ ] **Read aloud – Mock test** (`mockTest.ts`): Replace short passages with 4–5 line paragraphs
- [ ] Audit other tasks (SWT word limits, Write email format, etc.) for PTE Core vs Academic accuracy

### 1.2 Single source of truth
- [ ] Use `speakingData.ts` Read aloud paragraphs as source for Question Bank and Mock test (avoid duplication)
- [ ] Add validation: word counts, line counts for Read aloud

---

## Phase 2: More practice material

### 2.1 Speaking
| Task                | Current | Target | Notes                                      |
|---------------------|---------|--------|--------------------------------------------|
| Read aloud          | 170     | 250+   | Add more prediction + general paragraphs   |
| Repeat sentence     | 200     | 300+   | Exam-style length and topics               |
| Describe image      | 50      | 100+   | More chart types, photos                   |
| Respond to situation| 80      | 120+   | PTE Core scenarios                         |
| Re-tell lecture     | 50      | 80+    | Academic only                              |
| Answer short Q      | 400     | 500+   | Cover more exam topics                     |

### 2.2 Writing, Reading, Listening
- [ ] Expand question bank (Writing: SWT, Write email, Write essay)
- [ ] More Fill in the blanks, Reorder paragraphs, Multiple choice
- [ ] Listening: more Summarize spoken text, Write from dictation

---

## Phase 3: Real exam simulation

### 3.1 Timers
- [ ] Per-task timers (e.g. Read aloud: 30–40 s prep, then record)
- [ ] Section timers (Speaking & Writing: 54 min, Reading: 30 min, Listening: 30 min)
- [ ] Countdown display with warning near end
- [ ] Auto-advance when time runs out (optional)

### 3.2 Mock test flow
- [ ] Task order matches real exam (Read aloud → Repeat sentence → …)
- [ ] Correct item counts per section (e.g. 6–7 Read aloud)
- [ ] Intro screen with instructions before each section
- [ ] No backtracking once a section is done (exam behaviour)

### 3.3 Recording and playback (Speaking)
- [ ] Record button + waveform for Read aloud, Repeat sentence, Describe image
- [ ] Playback to review before submitting
- [ ] Use browser MediaRecorder API (no backend needed for recording)

---

## Phase 4: AI scoring

### 4.1 Requirements
- API key (OpenAI or similar) – must not be hardcoded
- Backend or serverless function to call AI (do not expose key in frontend)

### 4.2 Speaking scoring (approximate)
- [ ] Fluency (pace, hesitations, false starts)
- [ ] Pronunciation (clarity, stress, intonation)
- [ ] Content (for Describe image, Re-tell lecture)
- Map AI feedback to 0–90 style scale or band

### 4.3 Writing scoring
- [ ] Grammar and vocabulary
- [ ] Coherence and cohesion
- [ ] Task response (e.g. SWT: main idea captured; Essay: argument structure)
- Use rubrics + optional AI for detailed feedback

### 4.4 Implementation options
- **Option A:** Serverless (Vercel/Netlify) + OpenAI API
- **Option B:** Supabase Edge Functions + OpenAI
- **Option C:** Local scoring rules only (no AI) – simpler, no API cost

---

## Phase 5: UI improvements

### 5.1 Layout and flow
- [ ] Cleaner practice cards with clear hierarchy
- [ ] Timer bar for timed tasks
- [ ] Progress indicator (e.g. "Task 3 of 7" in mock test)
- [ ] Responsive layout for mobile

### 5.2 Visual feedback
- [ ] Recording state (red dot, waveform)
- [ ] Success/error toasts for save attempt
- [ ] Score display after mock test
- [ ] Dark mode (optional)

### 5.3 Navigation
- [ ] Breadcrumbs or back button in mock test
- [ ] Skip / Next only where exam allows
- [ ] Clear section transitions

---

## Phase 6: Datasets and prediction material

### 6.1 Prediction tagging
- [x] Read aloud: 120 prediction + 50 general
- [ ] Add `isPrediction` to other tasks where relevant
- [ ] Filter: "Prediction only" for Repeat sentence, Describe image

### 6.2 Data structure
- [ ] Topic tags (climate, immigration, work, health, etc.)
- [ ] Difficulty tags (easy, medium, hard)
- [ ] Track which items appear most in real exams (from community/forums)

---

## Order of implementation

1. **Data accuracy** – Fix Read aloud in Question Bank and Mock test (Phase 1)
2. **More material** – Add paragraphs and items (Phase 2)
3. **Exam simulation** – Timers, flow, recording (Phase 3)
4. **UI polish** – Timers, progress, layout (Phase 5)
5. **AI scoring** – Backend + integration (Phase 4) – requires API setup
6. **Datasets** – Tags, filters, prediction expansion (Phase 6)

---

## Notes

- **PTE Core vs Academic:** Keep differences clear (no Re-tell lecture in Core, no Write email in Academic, etc.)
- **No copyrighted material:** Use original content or public-domain style passages
- **Accessibility:** Labels, keyboard navigation, screen reader support
