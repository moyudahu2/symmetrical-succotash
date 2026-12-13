import {useState} from 'react'
import {Fish, Waves, Shell} from 'lucide-react'
import {useFish} from '../utils/FishContext'
import {loadDailyLog} from '../utils/studyPlan'
import {loadStudyDates} from '../utils/srs'
export default function Aquarium({mastered,total,store=false}) {
  const {count,addFish}=useFish()
  const [fed,setFed]=useState(()=>Number(localStorage.getItem('cet4-fed'))||0)
  const [reef,setReef]=useState(()=>localStorage.getItem('cet4-reef')==='yes')
  const days=loadStudyDates().sort()
  const studied=Object.values(loadDailyLog()).reduce((sum,d)=>sum+d.wordIds.length,0)
  const food=Math.max(0,Math.floor(studied/10)-fed)
  const badges=[
    ['咸鱼翻身',studied>=10,'背满 10 词'],
    ['三分钟热度',days.some((d,i)=>i>=2 && Date.parse(d)-Date.parse(days[i-2])===172800000),'连续学习 3 天'],
    ['王者归来',days.some((d,i)=>i>0 && Date.parse(d)-Date.parse(days[i-1])>=7*86400000),'间隔一周后回归'],
    ['鱼脑升级',mastered>=100,'掌握 100 词'],
    ['上岸的鱼',mastered>=total,'掌握全部词汇'],
  ]
  function feed(){
    if (!food) return
    localStorage.setItem('cet4-fed',String(fed+1))
    setFed(fed+1)
  }
  function decorate(){
    if (reef || count<20) return
    localStorage.setItem('cet4-reef','yes')
    setReef(true)
    addFish(-20,'贝壳小屋')
  }
  return <section className="bg-white rounded-2xl border border-slate-100 p-4 text-sm my-4">
    <div className="flex items-center justify-between mb-3"><h3 className="font-bold text-slate-800">我的鱼缸 · Lv.{1+Math.floor(fed/3)}</h3>
      <button className="bg-teal-50 text-teal-800 px-3 py-2 rounded-xl disabled:text-slate-500" disabled={!food} onClick={feed}>投喂 × {food}</button></div>
    <div className="tank relative h-24 overflow-hidden rounded-xl bg-gradient-to-b from-cyan-50 to-teal-200">
      <Waves className="absolute bottom-2 left-4 text-teal-600/40"/>
      <Fish key={fed} size={Math.min(62,32+fed*2)} aria-label="小咸鱼" className="pet absolute top-4 text-indigo-700 fill-indigo-200"/>
      {reef && <Shell size={34} className="absolute right-6 bottom-2 text-orange-600 fill-orange-200"/>}
    </div>
    <p className="mt-3 text-xs text-slate-600">每背 10 词获得 1 份鱼食，喂 3 次升一级。已喂 {fed} 次。</p>
    {store ? <button className="mt-3 text-indigo-700 disabled:text-slate-500" disabled={reef || count<20} onClick={decorate}>{reef?'已装饰贝壳小屋':'兑换贝壳小屋 · 20 鱼币'}</button> :
    <details className="mt-3 text-slate-700"><summary className="cursor-pointer">成就 · {badges.filter(b=>b[1]).length} / {badges.length}</summary>
      {badges.map(([title,ok,goal])=><div key={title} className="flex justify-between mt-2 text-xs"><span>{ok?'🏅':'○'} {title}</span><span>{goal}</span></div>)}
    </details>}
  </section>
}
