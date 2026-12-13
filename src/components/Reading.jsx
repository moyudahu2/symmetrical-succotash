import {useState,useEffect} from 'react'
import {Volume2,Languages,ChevronLeft,ChevronRight} from 'lucide-react'
import {dispatches} from '../data/dispatch'
import {dayNumber,reward,shuffle,logRound,read,write} from '../utils/voyage'
import {getTodayProgress} from '../utils/studyPlan'
import {useFish} from '../utils/FishContext'
import words from '../data/words'
import WordDetailModal from './WordDetailModal'
import {listen} from './Challenges'

const dictionary=new Map(words.map(w=>[w.word.toLowerCase(),w]))
const lookup=t=>dictionary.get(t)||dictionary.get(t.replace(/s$/,''))||dictionary.get(t.replace(/ed$/,''))||dictionary.get(t.replace(/d$/,''))||dictionary.get(t.replace(/ing$/,''))
const parts=text=>text.split(/([a-zA-Z]+(?:'[a-zA-Z]+)?)/g)
export function todayStory(){
 const done=new Set(getTodayProgress().wordIds)
 const first=dayNumber()%dispatches.length
 const candidates=dispatches.map((_,i)=>(first+i)%dispatches.length)
 const relevance=i=>new Set(parts(dispatches[i][1]).map(t=>lookup(t.toLowerCase())?.id).filter(id=>done.has(id))).size
 return candidates.sort((a,b)=>relevance(b)-relevance(a))[0]
}
export default function Reading(){
 const [today]=useState(todayStory)
 const [index,go]=useState(today)
 return <><div className="lineup"><button className="soft" onClick={()=>go((index+dispatches.length-1)%dispatches.length)}><ChevronLeft size={16}/>上一篇</button>
 <button onClick={()=>go(today)}>{today===index?'今日推荐':'回到今日'} · {index+1}/{dispatches.length}</button>
 <button className="soft" onClick={()=>go((index+1)%dispatches.length)}>下一篇<ChevronRight size={16}/></button></div>
 <Article key={index} index={index}/></>
}
function Article({index}){
 const [title,body,zh,q,answer,...other]=dispatches[index]
 const [options]=useState(()=>shuffle([answer,...other]))
 const [translation,show]=useState(false),[selected,pick]=useState(null),[choice,setChoice]=useState('')
 const [error,fail]=useState(false),[playing,setPlaying]=useState(false)
 const [coins,setCoins]=useState(0)
 const {addFish}=useFish()
 const ids=new Set(getTodayProgress().wordIds)
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[])
 function submit(v){
  if(choice)return
  setChoice(v)
  if(v===answer){
   const completed=read('stories',[])
   if(!completed.includes(index)){write('stories',[...completed,index]);logRound('read',1,1)}
   setCoins(reward('read',5,addFish))
  }
 }
 function stop(){window.speechSynthesis?.cancel();setPlaying(false)}
 return <>
  <article className="vbox">
    <span className="kicker">咸鱼周刊　/　VOL. {String(index+1).padStart(2,'0')}</span>
    <h2>{title}</h2>
    <div className="twos"><button className="soft" onClick={()=>{if(playing)return stop();fail(false);setPlaying(true);listen(body,()=>{fail(true);setPlaying(false)},()=>setPlaying(false))}}><Volume2 size={16}/>{playing?'停止朗读':'全文朗读'}</button>
    <button className="soft" onClick={()=>show(!translation)}><Languages size={16}/>{translation?'隐藏译文':'显示译文'}</button></div>
    {error&&<p>当前设备无法播放英语语音，可直接阅读原文。</p>}
    <div className="story" lang="en">{parts(body).map((t,i)=>{
      const word=lookup(t.toLowerCase())
      return word?<button key={i} className={ids.has(word.id)?'todayword':''} onClick={()=>{stop();pick(word)}}>{t}</button>:t
    })}</div>
    <p>点按带下划线的词查释义，黄色标记表示今天学过。</p>
    {translation&&<div className="translation">{zh}</div>}
  </article>
  <section className="vbox"><h3>读懂了吗？</h3><h4>{q}</h4>
   <div className="answers">{options.map(v=><button key={v} disabled={!!choice} className={!choice?'':v===answer?'good':choice===v?'bad':''} onClick={()=>submit(v)}>{v}</button>)}</div>
   {choice&&<p role="status">{choice===answer?'答对了！'+(coins?' +5 鱼币':'今日阅读奖励已领取'):'正确答案是 '+answer+'。再读一遍原文，找找线索吧。'}</p>}
  </section>
  {selected&&<WordDetailModal word={selected} onClose={()=>pick(null)}/>}
 </>
}
