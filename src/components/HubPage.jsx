import {useEffect,useState} from 'react'
import {useNavigate,useParams} from 'react-router-dom'
import {Home,Map,Gamepad2,BookOpen,Fish,ChevronRight,ArrowRight,Settings2,Library,Star,BarChart3,Headphones,Timer,Blocks,Keyboard,Lock,Flag,Check,Anchor,ShoppingBag,ClipboardList,Trophy,FileText,Download} from 'lucide-react'
import {getPlanSummary,loadDailyLog} from '../utils/studyPlan'
import {calculateStreak,getMasteredCount,loadAllProgress,getFocusWordCount,loadStudyDates} from '../utils/srs'
import {localDay} from '../utils/date'
import {modes,pools,seas,stages,profile,read,write,dayNumber,reward} from '../utils/voyage'
import {useFish} from '../utils/FishContext'
import words from '../data/words'
import StudyPlanModal from './StudyPlanModal'
import Challenges from './Challenges'
import Reading,{todayStory} from './Reading'
import {dispatches} from '../data/dispatch'
import {Beacon,Habitat} from './Seaside'
import './voyage.css'

const tabs=[['','学习',Home],['map','海图',Map],['games','游戏',Gamepad2],['read','阅读',BookOpen],['pet','鱼缸',Fish]]
const games=[['match',Blocks,'消除 6 组英汉配对'],['spell',Keyboard,'看释义，写出英文'],['listen',Headphones,'听单词选出拼写'],['speed',Timer,'60 秒极速抢答'],['cloze',FileText,'根据上下文选词'],['reverse',BookOpen,'由中文回想单词']]
const events=[['海底宝箱','match'],['拼写大赛','spell'],['声呐校准','listen'],['老板查岗','speed'],['缺字电报','cloze'],['逆流而上','reverse']]
const daily=()=>events[dayNumber()%events.length]
const route=key=>'/study'+(key?'/'+key:'')
export default function HubPage(){
 const {zone=''}=useParams(),nav=useNavigate()
 const {count}=useFish()
 const [round,play]=useState(null),[plan,setPlan]=useState(false)
 const [,redraw]=useState(0)
 useEffect(()=>{
   const refresh=()=>redraw(v=>v+1)
   window.addEventListener('focus',refresh)
   const id=setInterval(refresh,15000)
   return ()=>{clearInterval(id);window.removeEventListener('focus',refresh)}
 },[])
 useEffect(()=>{window.scrollTo(0,0)},[zone,round])
 function go(k){nav(route(k))}
 function start(config){play({...config,key:Date.now()})}
 const tab=tabs.find(t=>t[0]===zone)
 return <div className="voyage">
  <div className="vwrap">
   <header className="lineup mast">
    <button onClick={()=>go('')}><span className="logo"><Fish size={23}/></span>咸鱼学英语</button>
    <button onClick={()=>go('store')} className="coin"><ShoppingBag size={16}/>商店 <b>{count} 币</b></button>
   </header>
   {round?<Challenges key={round.key} config={round} leave={again=>again?start(round):play(null)}/>:<>
    {zone&&<div className="lineup sectiontitle"><h1>{({map:'海域探险',games:'摸鱼游戏厅',read:'每日阅读',pet:'我的鱼缸',report:'摸鱼周报'})[zone]}</h1>
      <button className="soft" onClick={()=>go('')}>回主页</button></div>}
    {zone==='map'?<Atlas start={start}/>:zone==='games'?<Arcade start={start}/>:zone==='read'?<Reading/>:zone==='pet'?<><Habitat/><Awards/></>:zone==='report'?<Report/>:<Desk go={go} start={start} adjust={()=>setPlan(true)}/>}
   </>}
  </div>
  {!round&&<nav aria-label="学习导航">{tabs.map(([k,name,Icon])=><button key={k} aria-current={k===tab?.[0]?'page':undefined} onClick={()=>{if(zone===k)window.scrollTo(0,0);else go(k)}}><Icon size={21}/>{name}</button>)}</nav>}
  {plan&&<StudyPlanModal onClose={()=>setPlan(false)}/>}
 </div>
}
function Desk({go,start,adjust}){
 const p=getPlanSummary(words,loadAllProgress()),done=p.todayLog.newDone+p.todayLog.reviewDone
 const current=read('stage',0),stage=stages[current],rank=profile()
 const [event,mode]=daily()
 const claims=read('rewards',{})
 const claimed=claims.day===localDay()&&claims.ids.includes(mode)
 const focus=getFocusWordCount(words)
 const story=todayStory()
 const [show,setShow]=useState(false)
 return <>
  <section className="ocean">
   <Beacon/>
   <div className="lineup"><span>连续学习 {calculateStreak()} 天</span><button onClick={adjust}><Settings2 size={15}/>调整计划</button></div>
   <h1>今日任务</h1><div className="bigcount">{done} <span>/ {done+p.totalRemaining}</span></div>
   <div className="meter"><i style={{width:(p.totalRemaining?100*done/(done+p.totalRemaining):100)+'%'}}/></div>
   <div className="mini">待复习 {p.reviewRemaining}　 ·　 剩余新词 {p.newRemaining}</div>
   {p.nextRetry&&<div className="mini">下次回练约在 {new Date(p.nextRetry).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})}</div>}
   {p.totalReviewDue>p.reviewRemaining&&<div className="mini">另有 {p.totalReviewDue-p.reviewRemaining} 词超出上限，可调整计划。</div>}
   <button className="primary" onClick={()=>go(p.totalRemaining?'learn':'quiz')}>{p.totalRemaining?(done?'继续学习':'开始学习'):'本轮完成 · 去测验'}<ArrowRight size={18}/></button>
  </section>
  <div className="shortcuts">{[['quiz',ClipboardList,'测验'],['focus',Star,'重点'],['wordlist',Library,'词库'],['dashboard',BarChart3,'进度']].map(([k,Icon,t])=><button key={k} onClick={()=>go(k)}><span><Icon size={22}/>{k==='focus'&&focus>0&&<sup>{focus}</sup>}</span>{t}</button>)}</div>
  <div className="lineup sectiontitle"><h2>今日探索</h2><button onClick={()=>go('report')}>查看周报 <ChevronRight size={15}/></button></div>
  <div className="twos features">
    <button onClick={()=>go('map')}><Map/><small>海域闯关 · {current}/{stages.length}</small><strong>{stage?.sea.name||'全境通关'}</strong><span>{stage?(stage.boss||'第 '+stage.num+' 关'):'再去逛逛'} →</span></button>
    <button onClick={()=>go('read')}><BookOpen/><small>双语短篇 · 第 {story+1} 期</small><strong>{dispatches[story][0]}</strong><span>去阅读 →</span></button>
  </div>
  <button className="vbox lineup event" onClick={()=>start({mode,pool:pools().混合练习})}><span><Trophy size={22}/></span><div><b>{event} · {modes[mode]}</b><p>{claimed?'今日鱼币已领取，还能继续练习':'答对 4 题，领取今日 5 鱼币'}</p></div><ChevronRight/></button>
  <div className="vbox"><button className="lineup full" onClick={()=>setShow(!show)}><b>Lv.{rank.level}　{rank.title}</b><span>员工日报 {show?'−':'＋'}</span></button>
    {show&&<><p>已掌握 {getMasteredCount()} 词 · 尚未学习 {p.totalNewAvailable} 词 · 共 {words.length} 词</p><p>{done?'今天已完成 '+done+' 次学习。小鱼建议趁热再来一局。':'今天的鱼食还在单词书里，快去捞吧。'}</p></>}
  </div>
  <a className="visit" href={import.meta.env.BASE_URL+"?intro=1"}>参观咸鱼科技 →</a>
 </>
}
function Atlas({start}){
 const current=read('stage',0)
 const [open,setOpen]=useState(stages[current]?.sea.start??0)
 const selected=seas.find(s=>s.start===open)
 return <>
  <section className="ocean smallsea"><Beacon/><span>航海日志 · {current}/{stages.length}</span><h2>{stages[current]?.sea.name||'成功上岸'}</h2><p>8 个海域 · 4,375 词</p></section>
  <p>每关最多 20 词，正确率达到 80% 解锁下一关。守关挑战从本海域抽取 12 词，优先复习错词。闯关新词计入今日学习，可超出计划。</p>
  {seas.map((s,i)=><div className="vbox" key={s.name}>
    <button className="lineup full" onClick={()=>setOpen(s.start)} aria-expanded={selected===s}>
     <b>{String(i+1).padStart(2,'0')}　{s.name}</b><span>{s.size} 词 · {current>s.end?'已通关':current<s.start?'未解锁':'探索中'} {selected===s?'−':'＋'}</span>
    </button>
    {selected===s&&<><div className="levelgrid">{stages.slice(s.start,s.end+1).map(level=>
      <button key={level.index} className={level.index===current?'now':level.index<current?'cleared':''} disabled={level.index>current} onClick={()=>start({stage:level,mode:'stage'})}>
      {level.boss?<Flag size={17}/>:level.num}{level.index>current?<Lock size={11}/>:level.index<current?<Check size={13}/>:null}</button>)}</div>
      <p>守关者 · {s.boss}　首次过关 +8 币，击败守关者 +30 币。</p></>}
  </div>)}
 </>
}
function Arcade({start}){
 const [group,setGroup]=useState(()=>read('range','混合练习')),[custom,setCustom]=useState(()=>read('custom',[])),[text,setText]=useState(''),[msg,setMsg]=useState('')
 const groups=pools(),pool=groups[group]||groups.混合练习
 function save(){
  const terms=new Set(text.toLowerCase().split(/[\s,，、;；]+/).filter(Boolean))
  const ids=words.filter(w=>terms.has(w.word.toLowerCase())).map(w=>w.id)
  if(!ids.length){setMsg('没有匹配到四级词，请检查拼写。');return}
  const list=[...new Set([...custom,...ids])]
  write('custom',list);setCustom(list);setText('')
  const unknown=[...terms].filter(t=>!words.some(w=>w.word.toLowerCase()===t))
  setMsg('已收录 '+list.length+' 词'+(unknown.length?'，未匹配 '+unknown.join('、'):''))
 }
 return <>
 <section className="vbox"><div className="lineup"><b>练习范围</b><span>{pool.length} 词</span></div>
 <select value={group} onChange={e=>{setGroup(e.target.value);write('range',e.target.value)}} aria-label="练习范围">{Object.keys(groups).map(k=><option key={k} value={k}>{k} · {groups[k].length}</option>)}</select>
 {group==='自选词本'&&<>
 <textarea placeholder="输入四级词，用空格或逗号分隔" value={text} onChange={e=>setText(e.target.value)} maxLength={4000}/>
 <button className="soft" onClick={save}>添加到词本</button><p role="status">{msg}</p>
 <div className="chips">{pool.map(w=><button key={w.id} onClick={()=>{const ids=custom.filter(id=>id!==w.id);write('custom',ids);setCustom(ids);setMsg('')}}>{w.word} ×</button>)}</div></>}
 <p>{pool.length<4?'至少需要 4 个不同单词，请换一个范围或添加单词。':group==='混合练习'?'优先练今日词和重点词，数量不足时从四级词库补齐。':'答错的词会自动进入重点回练。'}</p>
 </section>
 <div className="twos games">{games.map(([mode,Icon,note])=><button className="vbox" key={mode} disabled={pool.length<4} onClick={()=>start({mode,pool})}><Icon/><strong>{modes[mode]}</strong><p>{note}</p></button>)}</div>
 <p>每种游戏每天首次答对至少 4 题得 5 鱼币。极速纪录 {read('best',0)} 题。</p>
 </>
}
function Awards(){
 const days=loadStudyDates().sort(),mastered=getMasteredCount()
 const badges=[['咸鱼翻身',Object.keys(loadAllProgress()).length>=10,'学满 10 词'],['三分钟热度',days.some((d,i)=>i>=2&&dayNumber(d)-dayNumber(days[i-2])===2),'连续学习 3 天'],['王者归来',days.some((d,i)=>i>0&&dayNumber(d)-dayNumber(days[i-1])>=7),'间隔一周后回归'],['鱼脑升级',mastered>=100,'掌握 100 词'],['上岸的鱼',mastered>=words.length,'掌握全部词汇'],['启航',read('stage',0)>0,'通过第一关'],['海底书虫',read('stories',[]).length>=5,'读懂 5 篇故事']]
 const rank=profile()
 return <section className="vbox"><h3>Lv.{rank.level} · {rank.title}</h3><progress value={rank.xp%100} max="100"/><p>游戏和闯关每答对一题 +3 经验，每百点升一级。还差 {100-rank.xp%100} 经验。</p>
 <h3>成就 {badges.filter(b=>b[1]).length}/{badges.length}</h3>
 {badges.map(([title,ok,goal])=><div key={title} className="lineup"><b>{ok?'🏅':'○'} {title}</b><span>{goal}</span></div>)}</section>
}
function Report(){
 const log=loadDailyLog(),extra=read('log',{})
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);const day=localDay(d),r=log[day]
 return {day,n:r?r.newDone+r.reviewDone:0,...{hits:extra[day]?.hits||0,count:extra[day]?.n||0}}})
 const sum=k=>week.reduce((s,r)=>s+r[k],0)
 const top=Math.max(1,...week.map(d=>d.n))
 const lines=['近七天背词 '+sum('n')+' 次','连续学习 '+calculateStreak()+' 天','挑战与阅读得分 '+sum('hits')+' / '+sum('count'),'已掌握 '+getMasteredCount()+' 词']
 function download(){
  const c=document.createElement('canvas');c.width=900;c.height=1150
  const ctx=c.getContext('2d')
  ctx.fillStyle='#123962';ctx.fillRect(0,0,900,1150);ctx.fillStyle='#8bf1da';ctx.font='bold 38px sans-serif';ctx.fillText('咸鱼学英语   /   '+localDay(),72,106)
  ctx.fillStyle='white';ctx.font='bold 74px sans-serif';ctx.fillText('我的摸鱼周报',72,240)
  ctx.font='42px sans-serif';lines.forEach((s,i)=>ctx.fillText(s,72,355+i*83))
  week.forEach(({day,n},i)=>{const x=78+106*i,h=215*n/top;ctx.fillStyle='#84e6d4';ctx.fillRect(x,950-h,62,Math.max(h,3));ctx.fillStyle='#fff';ctx.font='26px sans-serif';ctx.fillText(n,x+4,930-h);ctx.fillText(day.slice(5),x-3,996)})
  ctx.fillText('咸鱼科技 · 英语事业部　/　'+profile().title,72,1090)
  const a=document.createElement('a');a.download='咸鱼周报-'+localDay()+'.png';a.href=c.toDataURL();a.click()
 }
 return <section className="vbox"><h3>{week[0].day} — {localDay()}</h3>
 {lines.map(t=><p key={t}>{t}</p>)}
 <div className="week">{week.map(({day,n})=><div key={day}>{n}<i style={{height:(n*104/top+3)+'px'}}/>{day.slice(5)}</div>)}</div>
 <p>柱高表示当天新学和复习次数。挑战成绩含闯关、游戏和首次读懂的短文，可能与学习次数重叠。</p>
 <button className="primary" onClick={download}><Download size={17}/>保存周报图片</button>
 <p>海域、装扮、自选词本和游戏记录仅保存在本机，原学习备份范围不变。</p></section>
}
