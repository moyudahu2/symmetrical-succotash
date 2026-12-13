import assert from 'node:assert/strict'
import {seas,stages,stageWords,finishStage,read,reward,profile,logRound,pools,answerWord,gap} from '../src/utils/voyage.js'
import {getWordProgress,getFocusWords} from '../src/utils/srs.js'
import {getWordDetail} from '../src/utils/wordInfo.js'
import {getTodayProgress} from '../src/utils/studyPlan.js'
import {dispatches} from '../src/data/dispatch.js'
import words from '../src/data/words.js'

const db=new Map()
globalThis.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
assert.equal(seas.length,8)
assert.deepEqual(stages.filter(s=>!s.boss).flatMap(s=>s.words),words)
assert.equal(stages.length,227)
assert.equal(finishStage(1,20,20),false)
assert.equal(finishStage(0,15,20),false)
for(const s of stages){
 const n=stageWords(s).length
 assert.equal(n,s.boss?12:s.words.length)
 assert.ok(finishStage(s.index,Math.ceil(n*.8),n))
 assert.ok(!finishStage(s.index,n,n))
}
assert.equal(read('stage',0),stages.length)
let coins=0
for(let i=0;i<3;i++)reward('match',5,n=>coins+=n)
assert.equal(coins,5)
logRound('match',5,6)
assert.equal(profile().food,1)
assert.equal(profile().xp,15)
const w=words[0]
answerWord(w,true,true)
assert.equal(getTodayProgress().newDone,1)
answerWord(w,true,true)
assert.equal(getWordProgress(w.id).repetitions,1)
answerWord(w,false,false)
assert.equal(getFocusWords(words)[0].id,w.id)
assert.equal(pools().今日词汇[0].id,w.id)
assert.equal(getWordDetail(words.find(x=>x.word==='reservoir')).rootTip.includes('servoir 再次'),false)
assert.equal(dispatches.length,14)
assert.ok(dispatches.every(s=>s.length===7 && new Set(s.slice(4)).size===3))
assert.deepEqual(words.filter(w=>!gap(w).includes('____')).map(w=>w.word),[])
