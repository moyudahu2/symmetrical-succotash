import { localDay as today } from './date.js'
import { isDue } from './srs.js'
const PLAN_KEY = 'cet4-study-plan'
const LOG_KEY = 'cet4-daily-log'

const defaultPlan = {
  dailyNewWords: 10,
  dailyReviewLimit: 30,
}

export function loadPlan() {
  try {
    const raw = localStorage.getItem(PLAN_KEY)
    return raw ? { ...defaultPlan, ...JSON.parse(raw) } : { ...defaultPlan }
  } catch {
    return { ...defaultPlan }
  }
}

export function savePlan(plan) {
  localStorage.setItem(PLAN_KEY, JSON.stringify(plan))
}

export function loadDailyLog() {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveDailyLog(log) {
  localStorage.setItem(LOG_KEY, JSON.stringify(log))
}

export function markWordStudied(wordId, previous) {
  const log = loadDailyLog()
  const day = today()
  const entry = log[day] ||= { newDone: 0, reviewDone: 0, wordIds: [] }
  if (!entry.wordIds.includes(wordId)) entry.wordIds.push(wordId)
  if (previous.status === 'new' || !previous.nextReviewDate) entry.newDone++
  else entry.reviewDone++
  saveDailyLog(log)
}

export function getTodayProgress() {
  return loadDailyLog()[today()] || { newDone: 0, reviewDone: 0, wordIds: [] }
}

function tasks(words, progress) {
  const now = new Date()
  const plan = loadPlan()
  const todayLog = getTodayProgress()
  const due = words.filter(w => isDue(progress[w.id], now))
    .sort((a,b) => progress[a.id].nextReviewDate.localeCompare(progress[b.id].nextReviewDate))
  const fresh = words.filter(w => !progress[w.id] || progress[w.id].status === 'new')
  const reviewRemaining = Math.min(due.length, Math.max(0, plan.dailyReviewLimit - todayLog.reviewDone))
  const newRemaining = Math.min(fresh.length, Math.max(0, plan.dailyNewWords - todayLog.newDone))
  const waiting = Object.values(progress).map(p => p.nextReviewAt).filter(t => t > now.getTime())
  return { due, fresh, summary: {
    todayLog, plan, totalReviewDue: due.length, totalNewAvailable: fresh.length,
    reviewRemaining, newRemaining, totalRemaining: reviewRemaining + newRemaining,
    nextRetry: waiting.length ? Math.min(...waiting) : null,
  }}
}

export function getPlanSummary(words, progress) {
  return tasks(words, progress).summary
}

export function getTodayQueue(words, progress) {
  const { due, fresh, summary } = tasks(words, progress)
  // Stable order for the day, even if the learner leaves halfway through.
  const seed = Number(today().replaceAll('-', ''))
  const rank = w => Math.imul((w.id ^ seed), 2654435761) >>> 0
  fresh.sort((a,b) => rank(a) - rank(b))
  return [...due.slice(0, summary.reviewRemaining), ...fresh.slice(0, summary.newRemaining)]
}
