import words from '../data/words.js'
import {localDay} from './date.js'
import {loadAllProgress, getWordProgress, calculateSrs, saveWordProgress, getFocusWords, getStarredWords} from './srs.js'
import {getTodayProgress, markWordStudied} from './studyPlan.js'

export const byId = new Map(words.map(w=>[w.id,w]))
export function shuffle(pool) {
  const copy = pool.slice()
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
export function unique(pool) {
  const names=new Set(), meanings=new Set()
  return pool.filter(w=>{
    if(!w || names.has(w.word.toLowerCase()) || meanings.has(w.definition))return false
    names.add(w.word.toLowerCase())
    meanings.add(w.definition)
    return true
  })
}
export const seas = []
export const stages = []
let offset=0
for(const [name,size,boss] of [
  ['新生浅滩',300,'瞌睡水母'],['珊瑚海岸',500,'泡泡河豚'],['摸鱼群岛',600,'请假章鱼'],
  ['风暴海域',700,'暴雨鲸'],['海盗港湾',700,'独眼蟹'],['海底火山',600,'熔岩鳗'],
  ['深渊禁区',600,'灯笼鱼王'],['上岸之门',375,'遗忘巨兽']
]){
  const sea={name,size,boss,start:stages.length,words:words.slice(offset,offset+size)}
  for(let i=0;i<size;i+=20) stages.push({sea,index:stages.length,num:i/20+1,words:sea.words.slice(i,i+20)})
  stages.push({sea,index:stages.length,boss,words:sea.words})
  sea.end=stages.length-1
  seas.push(sea)
  offset+=size
}
export function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('voyage:'+key))??fallback}catch{return fallback}
}
export function write(key,data){localStorage.setItem('voyage:'+key,JSON.stringify(data))}
export function dayNumber(day=localDay()){return Math.floor(Date.parse(day)/86400000)}
export const modes={match:'单词消消乐',spell:'拼写挑战',listen:'听音辨词',speed:'极速挑战',cloze:'例句填空',meaning:'英译中',reverse:'中译英'}
export const themes={
  校园:'course degree student professor library lecture classroom exam lesson graduate school homework college education scholarship textbook semester assignment academic campus university study dormitory science research subject',
  旅行:'passport ticket tourist airport flight journey hotel station travel train map guide luggage suitcase bus border trip visit camera abroad foreign custom passenger transport subway',
  职场:'career report meeting business office salary interview company employer employee service customer colleague industry market project contract manager team staff director secretary income profit budget',
  科技:'computer keyboard mouse software screen code program network data digital system equipment technology internet electronic device machine file monitor battery signal engine information machine memory',
  海洋:'ocean sea island ship fish beach wave sailor coast sand flood wind storm port salt deep shore stream tide water boat harbour whale lake river'
}
export function pools(){
 const progress=loadAllProgress()
 const groups={'混合练习':shuffle([...getTodayProgress().wordIds.map(id=>byId.get(id)),...getFocusWords(words)]),
   今日词汇:getTodayProgress().wordIds.map(id=>byId.get(id)),重点词:getFocusWords(words),我的收藏:getStarredWords(words),
   学过的词:words.filter(w=>progress[w.id]),四级全库:words,自选词本:read('custom',[]).map(id=>byId.get(id))}
 for(const [title,terms] of Object.entries(themes))groups[title]=words.filter(w=>terms.split(' ').includes(w.word.toLowerCase()))
 groups.混合练习=unique([...groups.混合练习,...shuffle(groups.学过的词),...shuffle(words)]).slice(0,40)
 for(const k in groups) groups[k]=unique(groups[k])
 return groups
}
export function stageWords(stage){
  if(!stage.boss)return shuffle(stage.words)
  const progress=loadAllProgress()
  const tough=shuffle(stage.words.filter(w=>progress[w.id]?.incorrectCount)).slice(0,6)
  return unique([...tough,...shuffle(stage.words)]).slice(0,12)
}
export function answerWord(w,correct,stage){
  const prev=getWordProgress(w.id)
  // Extra practice never advances the schedule of a word that is not due.
  if(!correct || (stage && (prev.status==='new' || (prev.nextReviewAt ? prev.nextReviewAt<=Date.now() : prev.nextReviewDate<=localDay())))){
    saveWordProgress(w.id,calculateSrs(prev,correct?'good':'again'))
    if(stage)markWordStudied(w.id,prev)
  }
}
export function reward(id,coins,addFish){
  const day=localDay()
  const record=read('rewards',{})
  const claimed=record.day===day ? record.ids : []
  if(claimed.includes(id))return 0
  write('rewards',{day,ids:[...claimed,id]})
  addFish(coins,'今日奖励')
  return coins
}
export function finishStage(index,hits,n){
  if(!stages[index] || n!==(stages[index].boss?12:stages[index].words.length) || hits<n*.8 || hits>n || index!==read('stage',0))return false
  write('stage',index+1)
  return true
}
export function profile(){
 const p=read('stats',{})
 const xp=p.xp||0
 const level=1+Math.floor(xp/100)
 const title=[[100,'咸鱼科技董事长'],[50,'首席咸鱼官'],[30,'摸鱼总监'],[20,'英语事业部经理'],[10,'单词组组长'],[5,'带薪背词员'],[1,'摸鱼实习生']].find(([l])=>level>=l)[1]
 return {xp,level,title,food:p.food||0}
}
export function logRound(mode,hits,n){
  const {xp,food}=profile()
  const earn=n>=4 && hits>=n*.8?1:0
  write('stats',{xp:xp+hits*3,food:food+earn})
  const log=read('log',{})
  const row=log[localDay()]||={hits:0,n:0,modes:[]}
  row.hits+=hits;row.n+=n
  if(!row.modes.includes(mode))row.modes.push(mode)
  write('log',log)
  return earn
}

const irregular={steal:'stole',kneel:'knelt',sink:'sank',misunderstand:'misunderstood'}
export function gap(w){
 const k=w.word.toLowerCase(), root=k.replace(/e$/,'')
 const forms=[k,irregular[k],k+'s',k+'es',k+'d',k+'ed',k+'ing',root+'ing',k+'er',k+'est',k+k.at(-1)+'ing',k+k.at(-1)+'ed',k.replace(/y$/,'ied'),k.replace(/y$/,'ies'),k.replace(/y$/,'ier'),k.replace(/y$/,'iest')]
 if(/[.']/.test(k))return w.example.replace(new RegExp(k.replaceAll('.', '\\.'),'gi'),'____')
 return w.example.replace(/[a-z]+(?:-[a-z]+)*/gi,t=>forms.includes(t.toLowerCase())?'____':t)
}
