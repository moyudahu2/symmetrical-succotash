import {useState,useRef,useEffect} from 'react'
import {profile,read,write} from '../utils/voyage'
import {loadDailyLog} from '../utils/studyPlan'
import {useFish} from '../utils/FishContext'
import {Shell, Anchor, Leaf, Gem, PencilLine, Check} from 'lucide-react'

export function Beacon(){
 return <svg className="beacon" viewBox="0 0 320 210" aria-hidden="true">
  <defs><linearGradient id="light" x1="1" x2="0"><stop stopColor="#fffbd7" stopOpacity=".65"/><stop offset="1" stopColor="#ffe6a0" stopOpacity="0"/></linearGradient></defs>
  <circle cx="209" cy="88" r="75" fill="#fff" opacity=".1"/><circle cx="209" cy="88" r="54" fill="#ffdf9d"/>
  <path fill="#91e8e0" d="M0 156Q75 135 142 147T320 132V210H0Z"/>
  <path fill="#459ec6" d="M0 166Q122 135 230 163T320 134V210H0Z"/>
  <path fill="#22679a" d="M0 179Q112 150 162 174T320 159V210H0Z"/>
  <g fill="#154775"><path d="M130 165L162 144 188 142 212 129 247 145 272 145 301 162Z"/>
  <path d="M184 150L195 61H218L227 150Z" fill="#fff9e8"/>
  <path d="M191 94L220 83 222 101 189 113ZM187 129L224 117 225 134 185 146Z" fill="#f06f43"/>
  <path d="M186 66H227V72H186ZM194 45H219V66H194ZM188 45L207 30 225 45ZM204 31V21H208V31Z"/>
  <path d="M199 50H214V62H199" fill="#ffce62"/>
  <path d="M194 52L25 18V98L194 61" fill="url(#light)"/>
  <path d="M202 150V137Q206 131 211 137V150ZM204 84V78H209V84Z"/>
  </g>
  <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
    <path d="M96 72q10 -4 15 4q4 -9 14 -10M115 97q7 -2 11 2q2 -6 8 -7M257 45q10 -4 15 4q4 -9 14 -10"/>
    <path opacity=".65" d="M127 170h49m-29 8h45m64 -9h30m-74 21h49m-150 -3h15"/>
  </g>
  <g className="skiff"><path fill="#fff" d="M76 160h49l-10 10H85ZM102 115v40H77Z"/><path fill="#ffad64" d="M106 126v29h17Z"/></g>
 </svg>
}

const items=[['reef','贝壳小屋',20,Shell],['plant','海草丛',12,Leaf],['anchor','古船锚',35,Anchor],['gem','蓝水晶',60,Gem]]
const forms=['小咸鱼','珊瑚鱼','泡泡河豚','月光鱼','上岸锦鲤']
export function Habitat(){
 const {count,addFish}=useFish()
 const [fed,setFed]=useState(()=>Number(localStorage.getItem('cet4-fed'))||0)
 const [name,setName]=useState(()=>read('name','小鱼干'))
 const [edit,setEdit]=useState(false)
 const [owns,setOwns]=useState(()=>read('decor',localStorage.getItem('cet4-reef')?['reef']:[]))
 const [target,setTarget]=useState(null),[remark,say]=useState('点点水面，我游过来。')
 const timer=useRef()
 useEffect(()=>()=>clearTimeout(timer.current),[])
 const level=1+Math.floor(fed/3),form=Math.min(4,level-1)
 const earned=Object.values(loadDailyLog()).reduce((sum,d)=>sum+d.wordIds.length,0)
 const food=Math.max(0,Math.floor(earned/10)+profile().food-fed)
 function move(x,y,feeding){
   if(feeding&&food>0){
    localStorage.setItem('cet4-fed',String(fed+1));setFed(fed+1)
    say((fed+1)%3===0?'升级了！下次我替你考听力。':'真香！这个单词我先替你记七秒。')
   }else say(['今天你背单词，我背着鱼鳍。','刚才那道题，我在水里都看懂了。','游一圈，再背一个吧。'][Math.floor(Math.random()*3)])
   setTarget({x,y,feeding})
   clearTimeout(timer.current);timer.current=setTimeout(()=>setTarget(null),2600)
 }
 function buy(id,price){
   if(owns.includes(id)||price>count)return
   write('decor',[...owns,id]);setOwns([...owns,id])
   if(id==='reef')localStorage.setItem('cet4-reef','yes')
   addFish(-price,'布置鱼缸')
 }
 const night=new Date().getHours()>=19||new Date().getHours()<6
 return <section className="vbox">
  <div className="lineup">
    {edit?<form onSubmit={e=>{e.preventDefault();const v=e.currentTarget.pet.value.trim();if(v){write('name',v);setName(v)}setEdit(false)}}><input autoFocus name="pet" defaultValue={name} maxLength={10} aria-label="鱼的名字"/><button className="soft">保存</button></form>:
    <button className="flex items-center gap-2 font-bold" onClick={()=>setEdit(true)}>{name}<PencilLine size={15}/></button>}
    <b>Lv.{level} · {forms[form]}</b>
  </div>
  <button aria-label="召唤小鱼" className={'reefbox '+(night?'night':'')} onClick={e=>{
    const r=e.currentTarget.getBoundingClientRect()
    move(e.detail?Math.max(16,Math.min(84,(e.clientX-r.left)*100/r.width)):48,e.detail?Math.max(20,Math.min(73,(e.clientY-r.top)*100/r.height)):40,false)
  }}>
   {Array.from({length:12},(_,i)=><i key={i} style={{left:((i*37)%97)+'%',animationDelay:-i*.87+'s'}}/>)}
   {items.map(([id,label,,Icon],i)=>owns.includes(id)&&<Icon key={id} aria-label={label} style={{position:'absolute',bottom:'9%',left:[60,10,34,82][i]+'%',color:['#ffb98c','#83e9bd','#b7befe','#9dfcff'][i]}} size={38}/>)}
   {target?.feeding&&<span className="pellet" style={{left:target.x+'%',top:target.y+'%'}}/>}
   <span className={'swimmer '+(target?'':'idle')} style={{left:(target?.x??48)+'%',top:(target?.y??42)+'%',width:72+form*10}}>
    <svg viewBox="0 0 112 82" style={{transform:target?.x<46?'scaleX(-1)':'none'}} aria-hidden="true">
     <g fill={['#ffb852','#ff8355','#f8da71','#9bd9ff','#fff4d1'][form]} stroke="#133956" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M36 35Q8 14 7 23L12 42 6 60Q12 68 36 50ZM45 25Q42 3 56 8L79 22Z"/>
      <ellipse cx="65" cy="42" rx="37" ry={form===2?35:26}/>
      {form>0&&<path d="M48 20Q65 41 47 64M65 17Q82 36 68 67" fill="none" stroke={form===4?'#f46851':'white'} strokeWidth="7"/>}
      <path d="M64 44Q35 33 48 53Q55 62 64 44Z"/>
      <circle cx="84" cy="36" r="5" fill="#133956"/><circle cx="85" cy="34" r="1.8" fill="#fff" stroke="none"/>
      <path d="M87 48Q92 55 98 47" fill="none"/>
     </g>
    </svg>
   </span>
  </button>
  <p role="status">{remark}</p><button className="primary" disabled={!food} onClick={()=>move(68,28,true)}>投喂 · 剩 {food} 份鱼食</button>
  <p>再喂 {3-fed%3} 次升级。每天累计学习 10 个不同的词，或完成至少 4 题且正确率达到 80% 的一轮挑战，可得鱼食。</p>
  <h3>海底商店</h3><div className="twos">{items.map(([id,label,price,Icon])=><button className="soft" key={id} disabled={owns.includes(id)||count<price} onClick={()=>buy(id,price)}>
  <Icon size={16}/>{label}{owns.includes(id)?<Check size={14}/>:price+' 币'}</button>)}</div>
 </section>
}
