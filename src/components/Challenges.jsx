import {useEffect,useState,useRef} from 'react'
import {Volume2, ArrowLeft, Check, X, RotateCcw, Trophy} from 'lucide-react'
import words from '../data/words'
import {gap,modes,unique,shuffle,answerWord,reward,finishStage,logRound,write,read,stageWords} from '../utils/voyage'
import {useFish} from '../utils/FishContext'
import SpeakerBtn from './SpeakerBtn'

export function listen(text,onFail,onEnd){
  if(!window.speechSynthesis || !window.SpeechSynthesisUtterance){onFail();return}
  window.speechSynthesis.cancel()
  const u=new SpeechSynthesisUtterance(text)
  u.onend=()=>onEnd?.();u.lang='en-US';u.rate=.87
  u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))onFail()}
  window.speechSynthesis.speak(u)
}
function makeRound({mode,pool,stage}){
 const batch=stage?stageWords(stage):shuffle(pool).slice(0,mode==='match'?6:mode==='speed'?80:10)
 const distractors=shuffle(words)
 return batch.map((w,i)=>{
   const type=stage?(stage.boss?['reverse','meaning','cloze'][i%3]:i%2?'reverse':'meaning'):mode
   const options=shuffle(unique([w,...shuffle(batch),...distractors.slice(i,i+20)]).slice(0,4))
   return {w,type,options}
 })
}

export default function Challenges({config,leave}){
 const [questions]=useState(()=>makeRound(config))
 const [right]=useState(()=>shuffle(questions))
 const [index,setIndex]=useState(0)
 const [choice,setChoice]=useState(null)
 const [typed,setTyped]=useState('')
 const [result,setResult]=useState(null)
 const [seconds,setSeconds]=useState(60)
 const [left,setLeft]=useState(null)
 const [wrong,setWrong]=useState(null)
 const [paired,setPaired]=useState([])
 const [audioError,setAudioError]=useState(false)
 const answers=useRef([]), closed=useRef(false), busy=useRef(false), timer=useRef()
 const {mode,stage}=config
 const {addFish}=useFish()
 const {w,type,options}=questions[index]
 const total=questions.length
 const [deadline]=useState(()=>Date.now()+60000)
 function finish(){
   if(closed.current)return
   closed.current=true
   const n=answers.current.length,hits=answers.current.filter(a=>a.ok).length
   const passed=stage && hits>=total*.8
   const unlocked=stage && finishStage(stage.index,hits,n)
   const food=n?logRound(mode,hits,n):0
   let coins=0
   if(unlocked){coins=stage.boss?30:8;addFish(coins,'新航线')}
   else if(!stage && hits>=Math.min(4,total))coins=reward(mode,5,addFish)
   if(mode==='speed')write('best',Math.max(read('best',0),hits))
   setResult({n,hits,passed,coins,food,unlocked})
 }
 useEffect(()=>{
  if(mode!=='speed'||result)return
  function tick(){
   const s=Math.max(0,Math.ceil((deadline-Date.now())/1000))
   setSeconds(s)
   if(!s)finish()
  }
  const t=setInterval(tick,200)
  return ()=>clearInterval(t)
 },[result])
 useEffect(()=>()=>{clearTimeout(timer.current);window.speechSynthesis?.cancel()},[])
 useEffect(()=>{if(result)window.scrollTo(0,0)},[result])
 function next(){
   if(closed.current)return
   if(index+1>=total){finish();return}
   setIndex(index+1);setChoice(null);setTyped('');setAudioError(false);busy.current=false
 }
 function answer(option){
   if(closed.current||busy.current)return
   if(mode==='speed'&&Date.now()>=deadline)return finish()
   busy.current=true
   const ok=option===w.id
   answers.current.push({w,ok})
   answerWord(w,ok,stage)
   setChoice({option,ok})
   if(mode==='speed')timer.current=setTimeout(next,400)
 }
 function pair(word){
   if(!left||paired.includes(left.id)||closed.current||busy.current)return
   const ok=left.id===word.id
   if(!ok){
     busy.current=true;setWrong(word.id)
     if(!answers.current.some(a=>a.w.id===left.id)){
       answers.current.push({w:left,ok:false});answerWord(left,false,false)
     }
     timer.current=setTimeout(()=>{setLeft(null);setWrong(null);busy.current=false},650)
     return
   }
   if(!answers.current.some(a=>a.w.id===left.id))answers.current.push({w:left,ok:true})
   setPaired([...paired,left.id]);setLeft(null)
   if(paired.length+1===total)finish()
 }
 const title=stage?stage.sea.name+' · '+(stage.boss||'第 '+stage.num+' 关'):modes[mode]
 const repeat=word=>{setAudioError(false);listen(word,()=>setAudioError(true))}
 if(result)return <div className="vbox center">
   <Trophy size={44} color="#d58a19" className="mx-auto"/>
   <h2>{stage?result.passed?'顺利通关！':'再试一次就更熟了':'本轮结算'}</h2>
   <p>{title} · {mode==='match'?'首次配对正确':'答对'} {result.hits} / {result.n}</p>
   <p>+{result.hits*3} 经验 · +{result.coins} 鱼币 · +{result.food} 鱼食</p>
   {stage&&!result.passed&&<p>答对 {Math.ceil(total*.8)} 题即可过关</p>}
   {mode==='speed'&&<p>个人最高纪录 {read('best',0)} 题</p>}
   <button className="primary" onClick={()=>leave(false)}>{stage?'返回海图':'返回游戏厅'}</button>
   <button className="soft" onClick={()=>leave(true)}><RotateCcw size={16}/>再来一轮</button>
   {answers.current.some(a=>!a.ok)&&<h3>已加入重点回练</h3>}
   {answers.current.filter(a=>!a.ok).map(({w})=><div key={w.id} className="missed"><b>{w.word} · {w.definition}</b><p>{w.example}</p><p>{w.exampleTranslation}</p></div>)}
 </div>
 const progress=mode==='match'?paired.length:index
 return <section className="challenge">
   <div className="lineup"><button className="soft" onClick={()=>leave(false)}><ArrowLeft size={16}/>退出</button><b>{title}</b><strong>{mode==='speed'?seconds+' 秒':(mode==='match'?progress:index+1)+' / '+total}</strong></div>
   <progress value={mode==='speed'?seconds:progress} max={mode==='speed'?60:total}/>
   {mode==='match'?<div className="vbox">
      <p role="status">{wrong?'配错了，再想想':left?'找到右侧对应的中文':'先选左边的英文，再选右边的中文'}</p>
      <div className="pairgrid">{[questions,right].map((list,col)=><div key={col}>{list.map(({w})=>
        <button key={w.id} disabled={paired.includes(w.id)||!!wrong} className={paired.includes(w.id)?'matched':(col===0&&left?.id===w.id)?'selected':col===1&&wrong===w.id?'bad':''} onClick={()=>col?pair(w):setLeft(w)}>
          {paired.includes(w.id)?<Check size={20}/>:col?w.definition:w.word}
        </button>)}</div>)}</div>
   </div>:<>
   <div className="vbox center">
     <p>{({meaning:'选出正确释义',speed:'选出正确释义',reverse:'根据中文选单词',cloze:'选出空格处的单词原形',spell:'根据释义拼写单词',listen:'听发音，选出对应单词'})[type]}</p>
     {type==='listen'?<button className="playvoice" aria-label="播放单词" onClick={()=>repeat(w.word)}><Volume2 size={36}/></button>:
      type==='cloze'?<h3 lang="en">{gap(w)}</h3>:<h2>{['spell','reverse'].includes(type)?w.definition:w.word}</h2>}
     {type==='spell'&&<p>{w.word.length} 个字符 · {w.word[0]} 开头 <button className="soft" onClick={()=>repeat(w.word)}>听提示</button></p>}
     {audioError&&<p role="alert">设备暂时无法朗读，请按释义作答。{w.definition}</p>}
     {type==='cloze'&&<p>{w.exampleTranslation}</p>}
   </div>
   {type==='spell'?<form className="vbox" onSubmit={e=>{e.preventDefault();answer(typed.trim().toLowerCase()===w.word.toLowerCase()?w.id:-1)}}>
      <input key={index} autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="输入英文单词" value={typed} disabled={!!choice} onChange={e=>setTyped(e.target.value)}/>
      {!choice&&<><button className="primary" disabled={!typed.trim()}>检查拼写</button><button type="button" className="soft" onClick={()=>answer(-1)}>想不起来</button></>}
   </form>:<div className="answers">
    {options.map((item,i)=><button key={item.id} disabled={!!choice} className={choice?(w.id===item.id?'good':choice.option===item.id?'bad':''):''} onClick={()=>answer(item.id)}>
    <span>{'ABCD'[i]}</span>{['meaning','speed'].includes(type)?item.definition:item.word}
    {choice&&w.id===item.id?<Check/>:choice?.option===item.id?<X/>:null}</button>)}
   </div>}
   {choice&&mode!=='speed'&&<div className="vbox" role="status">
     <strong style={{color:choice.ok?'#087665':'#ad3828'}}>{choice.ok?'答对了':'已加入重点'} · {w.word} <SpeakerBtn text={w.word}/></strong>
     <p>{w.definition}</p><h4>{w.example}</h4><p>{w.exampleTranslation}</p>
     <button autoFocus className="primary" onClick={next}>{index+1===total?'查看成绩':'下一题'}</button>
   </div>}
   </>}
 </section>
}
