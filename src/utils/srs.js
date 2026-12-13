import { localDay } from './date.js'
const STORAGE_KEY = 'cet4-word-progress'
const STREAK_KEY = 'cet4-study-dates'
const STARRED_KEY = 'cet4-starred-words'

const defaultSrs = {
  easeFactor: 2.5,
  interval: 0,
  repetitions: 0,
  nextReviewDate: null,
  status: 'new',
  correctCount: 0,
  incorrectCount: 0,
  consecutiveIncorrect: 0,
  lastResult: null,
}

// Four-grade adaptation. Older callers may still pass a boolean.
export function calculateSrs(previous, grade, now = new Date()) {
  const p = { ...defaultSrs, ...previous }
  const rating = grade === true ? 'good' : grade === false ? 'again' : grade
  const known = rating === 'good' || rating === 'easy'
  const easy = rating === 'easy'
  const again = rating === 'again'
  p.repetitions = known ? p.repetitions + 1 : 0
  p.consecutiveIncorrect = known ? 0 : (p.consecutiveIncorrect || 0) + 1
  p.lastResult = known
  p.correctCount += Number(known)
  p.incorrectCount += Number(!known)
  const days = p.repetitions <= 1 ? (easy ? 7 : 3)
    : Math.max(p.interval + 1, Math.round(p.interval * p.easeFactor * (easy ? 1.3 : 1)))
  p.interval = known ? Math.min(365, days) : again ? 0 : 1
  p.easeFactor = Math.max(1.3, Math.min(3, p.easeFactor + (easy ? .15 : known ? .05 : again ? -.2 : -.1)))
  const next = new Date(now)
  if (again) next.setTime(now.getTime() + 600000)
  else next.setDate(next.getDate() + p.interval)
  p.nextReviewAt = again ? next.getTime() : null
  p.nextReviewDate = localDay(next)
  p.status = p.repetitions >= 5 ? 'mastered' : known ? 'reviewing' : 'learning'
  return p
}

export function isDue(p, now = new Date()) {
  if (!p || p.status === 'new') return false
  return p.nextReviewAt ? p.nextReviewAt <= now.getTime()
    : !!p.nextReviewDate && p.nextReviewDate <= localDay(now)
}

export function loadAllProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveWordProgress(wordId, srsData) {
  const all = loadAllProgress()
  all[wordId] = srsData
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  recordStudyDate()
}

export function getWordProgress(wordId) {
  const all = loadAllProgress()
  return all[wordId] || { ...defaultSrs }
}

export function getDefaultSrs() {
  return { ...defaultSrs }
}

export function recordStudyDate() {
  const today = localDay()
  const dates = loadStudyDates()
  if (!dates.includes(today)) {
    dates.push(today)
    localStorage.setItem(STREAK_KEY, JSON.stringify(dates))
  }
}

export function loadStudyDates() {
  try {
    const raw = localStorage.getItem(STREAK_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function calculateStreak() {
  const dates = loadStudyDates().sort().reverse()
  if (dates.length === 0) return 0

  let streak = 1
  const today = localDay()
  const yesterday = localDay(new Date(new Date().setDate(new Date().getDate()-1)))

  if (dates[0] !== today && dates[0] !== yesterday) return 0

  for (let i = 1; i < dates.length; i++) {
    const curr = new Date(dates[i - 1])
    const prev = new Date(dates[i])
    const diff = (curr - prev) / 86400000
    if (diff === 1) {
      streak++
    } else {
      break
    }
  }
  return streak
}

export function getMasteredCount() {
  const all = loadAllProgress()
  return Object.values(all).filter(p => p.status === 'mastered').length
}

export function getDueWords(wordList) {
  const all = loadAllProgress()
  const now = new Date()
  return wordList.filter(w => isDue(all[w.id], now))
}

export function getTodayReviewCount(wordList) {
  return getDueWords(wordList).length
}

export function getOverallPercent(wordList) {
  const total = wordList.length
  const mastered = getMasteredCount()
  return total > 0 ? Math.round((mastered / total) * 100) : 0
}

// ════════════════════════════════════════════
// Key Word / Focus Review System
// ════════════════════════════════════════════

function loadStarredIds() {
  try {
    const raw = localStorage.getItem(STARRED_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveStarredIds(ids) {
  localStorage.setItem(STARRED_KEY, JSON.stringify(ids))
}

export function isStarred(wordId) {
  return loadStarredIds().includes(wordId)
}

export function toggleStarred(wordId) {
  const ids = loadStarredIds()
  const idx = ids.indexOf(wordId)
  if (idx >= 0) {
    ids.splice(idx, 1)
  } else {
    ids.push(wordId)
  }
  saveStarredIds(ids)
  return !(idx >= 0)
}

/** Words marked as starred by the user */
export function getStarredWords(wordList) {
  const starred = loadStarredIds()
  return wordList.filter(w => starred.includes(w.id))
}

/** Words with high error count or very low ease factor (struggled words) */
export function getDifficultWords(wordList, threshold) {
  const all = loadAllProgress()
  const t = threshold || 2
  return wordList.filter(w => {
    const p = all[w.id]
    if (!p) return false
    if (p.status === 'mastered') return false
    return (p.incorrectCount || 0) >= t || (p.easeFactor || 2.5) <= 1.5
  })
}

/** Words where the last answer was wrong */
export function getWeakWords(wordList) {
  const all = loadAllProgress()
  return wordList.filter(w => {
    const p = all[w.id]
    if (!p) return false
    return p.lastResult === false
  })
}

/** Combined focus word list: union of starred, difficult, and weak */
export function getFocusWords(wordList) {
  const all = loadAllProgress()
  const starred = loadStarredIds()
  const threshold = 2
  return wordList.filter(w => {
    const p = all[w.id]
    const isStarredWord = starred.includes(w.id)
    if (isStarredWord) return true
    if (!p || p.status === 'mastered') return false
    if ((p.incorrectCount || 0) >= threshold || (p.easeFactor || 2.5) <= 1.5) return true
    if (p.lastResult === false) return true
    return false
  })
}

export function getFocusWordCount(wordList) {
  return getFocusWords(wordList).length
}

export function getStarredCount() {
  return loadStarredIds().length
}

export function getDifficultCount(wordList) {
  const all = loadAllProgress()
  const threshold = 2
  return wordList.filter(w => {
    const p = all[w.id]
    if (!p || p.status === 'mastered') return false
    return (p.incorrectCount || 0) >= threshold || (p.easeFactor || 2.5) <= 1.5
  }).length
}

export function getWeakCount(wordList) {
  const all = loadAllProgress()
  return wordList.filter(w => {
    const p = all[w.id]
    if (!p) return false
    return p.lastResult === false
  }).length
}
