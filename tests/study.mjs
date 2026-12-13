import assert from 'node:assert/strict'
import words from '../src/data/words.js'
import {calculateSrs,getDueWords,isDue,saveWordProgress,loadAllProgress,getDefaultSrs} from '../src/utils/srs.js'
import {getTodayQueue,getPlanSummary,markWordStudied,savePlan} from '../src/utils/studyPlan.js'
import {capture,restore,check,autoBackup,previous} from '../src/utils/backup.js'
const cache = new Map()
globalThis.localStorage = {getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)}
assert.equal(words.length,4375)
assert.equal(new Set(words.map(w=>w.id)).size,4375)
assert.equal(getDueWords(words).length,0)
assert.equal(getPlanSummary(words,{}).totalRemaining,10)
const queue = getTodayQueue(words,{})
const first = queue[0]
const prior = getDefaultSrs()
const failed = calculateSrs(prior,'again')
saveWordProgress(first.id, failed)
markWordStudied(first.id,prior)
assert.equal(getDueWords(words).length,0)
assert.equal(isDue(failed,new Date(failed.nextReviewAt-1)),false)
assert.equal(isDue(failed,new Date(failed.nextReviewAt)),true)
assert.equal(getTodayQueue(words,loadAllProgress())[0].id,queue[1].id)
assert.equal(getPlanSummary(words,loadAllProgress()).totalNewAvailable,4374)
const due = {...failed,nextReviewAt:Date.now()-1}
saveWordProgress(first.id,due)
assert.equal(getTodayQueue(words,loadAllProgress())[0].id,first.id)
assert.equal(getDueWords(words).length,1)
for (const [rating,n] of [['again',0],['hard',1],['good',3],['easy',7]]) assert.equal(calculateSrs(prior,rating).interval,n)
const good = calculateSrs(due,'good')
saveWordProgress(first.id,good)
markWordStudied(first.id,due)
assert.equal(getPlanSummary(words,loadAllProgress()).todayLog.reviewDone,1)
autoBackup()
const file = capture()
assert.equal(previous().date,file.date)
savePlan({dailyNewWords:100,dailyReviewLimit:30})
assert.equal(getTodayQueue(words,loadAllProgress()).length,99)
restore(file)
assert.equal(getTodayQueue(words,loadAllProgress()).length,9)
assert.throws(()=>check({...file,data:[{},[],{},null,null]}))
assert.throws(()=>restore({format:'other'}))
assert.equal(loadAllProgress()[first.id].interval,3)
