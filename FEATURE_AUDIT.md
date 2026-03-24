# PTE Prep Now – Feature Audit vs Checklist

## ✅ WHAT YOU HAVE (Keep – Don't Remove)

### Core Structure
- ✅ All 4 modules: Reading, Listening, Writing, Speaking
- ✅ Analytics Dashboard (home dashboard, charts, metrics)
- ✅ Mock Tests (8 tests, section timers, navigation)
- ✅ Practice Mode (hub + task view, unlimited attempts)

### Speaking
- ✅ All question types: Read aloud, Repeat sentence, Describe image, Retell lecture, Answer short question, Respond to situation
- ✅ Recording: Start, Stop, Play, Clear
- ✅ Timer: Exam-style with Pause/Resume
- ✅ Playback of user recording
- ✅ AI: Free transcription (browser Whisper), optional OpenAI feedback
- ✅ Script: Show text, Compare user vs model answer
- ✅ Band score (rule-based)

### Writing
- ✅ Summarize written text, Write email, Write essay
- ✅ Word count (live)
- ✅ Timer (exam-style)
- ✅ Cut/Copy/Paste toolbar
- ✅ AI feedback (optional, needs API key)
- ✅ Model answer show/hide
- ✅ Saved answers persist

### Reading
- ✅ MC single, MC multiple, Reorder paragraphs, Fill blanks (Reading & R&W)
- ✅ Text input, scrollable, task tabs
- ✅ Rule-based answer check + band score

### Listening
- ✅ Summarize spoken text, MC, Fill blanks, Write from dictation
- ✅ Audio Play/Stop
- ✅ Multiple plays (practice mode)
- ✅ TTS playback from text

### Mock Test
- ✅ Full mock (2 hours), section timers
- ✅ Auto navigation, score estimate

### Practice
- ✅ Practice by question type
- ✅ Unlimited attempts
- ✅ Instant feedback
- ✅ Timer with pause

---

## ❌ MISSING (To Add)

### Speaking
- [ ] **Pause during recording** – MediaRecorder supports pause/resume
- [ ] **Waveform visualization** – Web Audio API
- [ ] **Re-record button** – Clear exists; could add explicit "Re-record"
- [ ] **Pronunciation/Fluency score** – Needs AI (e.g. Azure Speech, PTE scoring API)

### Writing
- [ ] **Auto-save** – Save on input change (debounced)

### Reading
- [ ] **Text highlighting** – Select and highlight in passage
- [ ] **Drag-and-drop reorder** – Instead of typing "B, C, D, A"
- [ ] **Highlight correct summary** – Listening task type

### Listening
- [ ] **Speed control** – 0.5x–1.5x for TTS
- [ ] **Progress bar** – Audio playback progress
- [ ] **Play-once mode** – Strict exam mode

### Mock Test
- [ ] **Mini tests** – Shorter section tests
- [ ] **No replay strict mode**

### Dashboard
- [ ] **Weak area detection**
- [ ] **Daily streak**
- [ ] **Export (CSV/PDF)**

### Advanced
- [ ] **Difficulty levels** (Easy/Medium/Hard)
- [ ] **Daily goals / Notifications**
- [ ] **Leaderboard**

---

## Priority for Implementation

**Quick wins:**
1. Auto-save for writing
2. Pause during recording
3. Speed control for listening (TTS)
4. Re-record button (label Clear as Re-record)

**Medium effort:**
5. Audio progress bar
6. Play-once mode toggle
7. Drag-and-drop reorder for Reading

**Complex (needs backend/APIs):**
8. Pronunciation/fluency scoring
9. Waveform visualization
10. Real audio files (instead of TTS)
