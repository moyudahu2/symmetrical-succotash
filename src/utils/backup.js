import {localDay} from './date.js'
import words from '../data/words.js'
const keys = ['cet4-word-progress','cet4-study-dates','cet4-starred-words','cet4-study-plan','cet4-daily-log']
const snapshotKey = 'cet4-previous-day'
const ids = new Set(words.map(w=>w.id))
const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s))
const list = v => Array.isArray(v) && v.every(id => ids.has(id))
const count = n => Number.isSafeInteger(n) && n >= 0
const object = o => !!o && typeof o === 'object' && !Array.isArray(o)
const valid = [
  o => object(o) && Object.entries(o).every(([id,p]) => ids.has(+id) && String(+id)===id && object(p)
    && ['new','mastered','reviewing','learning'].includes(p.status)
    && Number.isFinite(p.easeFactor) && p.easeFactor > 0 && count(p.interval) && count(p.repetitions)
    && count(p.correctCount) && count(p.incorrectCount)
    && (p.nextReviewDate === null ? p.status==='new' : day(p.nextReviewDate))
    && (p.nextReviewAt == null || count(p.nextReviewAt))),
  a => Array.isArray(a) && a.every(day),
  list,
  p => object(p) && count(p.dailyNewWords) && p.dailyNewWords>=1 && p.dailyNewWords<=100
    && count(p.dailyReviewLimit) && p.dailyReviewLimit>=5 && p.dailyReviewLimit<=100,
  o => object(o) && Object.entries(o).every(([d,v]) => day(d) && object(v) && list(v.wordIds) && count(v.newDone) && count(v.reviewDone)),
]
export function capture() {
  return {format:'cet4-v1', date:localDay(), data:keys.map(k=>JSON.parse(localStorage.getItem(k)))}
}
export function check(file) {
  if (file?.format !== 'cet4-v1' || !day(file.date) || !Array.isArray(file.data) ||
      file.data.length !== keys.length || !file.data.some(v=>v!==null) ||
      !file.data.every((v,i)=>v===null || valid[i](v))) throw Error('invalid backup')
  return file
}
export function autoBackup() {
  try {
    const old = JSON.parse(localStorage.getItem(snapshotKey))
    const file = capture()
    if (old?.date !== file.date && file.data[0]) localStorage.setItem(snapshotKey,JSON.stringify(check(file)))
  } catch {}
}
export function previous() { return JSON.parse(localStorage.getItem(snapshotKey)) }
function write(data) {
  data.forEach((v,i) => v === null ? localStorage.removeItem(keys[i]) : localStorage.setItem(keys[i],JSON.stringify(v)))
}
export function restore(file) {
  check(file)
  const before = capture()
  try { write(file.data) } catch (error) { write(before.data); throw error }
}
