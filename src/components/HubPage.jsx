import FishBalance from './FishBalance'
import StudyPlanModal from './StudyPlanModal'
import Aquarium from './Aquarium'
import { getPlanSummary } from '../utils/studyPlan'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BookOpen, Brain, AlertTriangle, Library, LayoutDashboard,
  Sparkles, ArrowRight, Zap, ShoppingBag
} from 'lucide-react'
import wordsData from '../data/words'
import { calculateStreak, getMasteredCount, getFocusWordCount, getDueWords, loadAllProgress } from '../utils/srs'
import { playHubEnter } from '../utils/audio'

const MODULES = [
  {
    key: 'learn', label: '学习', icon: BookOpen,
    desc: '基于 SM-2 算法的智能卡片复习',
    gradient: 'from-primary-400 via-primary-500 to-primary-600',
    bgLight: 'bg-primary-50',
    color: 'text-primary-600',
    badge: null,
  },
  {
    key: 'quiz', label: '测验', icon: Brain,
    desc: '十题自测，错词自动归入重点',
    gradient: 'from-accent-400 via-accent-500 to-accent-600',
    bgLight: 'bg-accent-50',
    color: 'text-accent-600',
    badge: null,
  },
  {
    key: 'focus', label: '重点', icon: AlertTriangle,
    desc: '集中攻克星标词与易错词',
    gradient: 'from-rose-400 via-rose-500 to-rose-600',
    bgLight: 'bg-rose-50',
    color: 'text-rose-600',
    badgeKey: 'focusCount',
  },
  {
    key: 'wordlist', label: '词库', icon: Library,
    desc: '浏览全部 4,375 个四级词汇',
    gradient: 'from-emerald-400 via-emerald-500 to-emerald-600',
    bgLight: 'bg-emerald-50',
    color: 'text-emerald-600',
    badge: null,
  },
  {
    key: 'dashboard', label: '进度', icon: LayoutDashboard,
    desc: '学习数据统计与打卡记录',
    gradient: 'from-brand-400 via-brand-500 to-brand-600',
    bgLight: 'bg-brand-50',
    color: 'text-brand-600',
    badge: null,
  },
]

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardVar = {
  hidden: { opacity: 0, y: 30, scale: 0.96 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.4, 0.25, 1] },
  },
}

export default function HubPage() {
  const navigate = useNavigate()
  const [showPlan,setShowPlan] = useState(false)
  const [,refresh] = useState(0)
  const mastered = getMasteredCount()
  const streak = calculateStreak()
  const stats = {focusCount:getFocusWordCount(wordsData)}
  const {todayLog,totalRemaining,totalReviewDue,newRemaining,reviewRemaining,totalNewAvailable,nextRetry} = getPlanSummary(wordsData,loadAllProgress())
  const done = todayLog.newDone + todayLog.reviewDone
  const percent = totalRemaining ? Math.round(done*100/(done+totalRemaining)) : 100
  const [greeting, setGreeting] = useState('')
  useEffect(()=>{
    const tick = () => refresh(n=>n+1)
    const timer = setInterval(tick,15000)
    window.addEventListener('focus',tick)
    return () => {clearInterval(timer);window.removeEventListener('focus',tick)}
  },[])
  useEffect(() => {
    const h = new Date().getHours()
    if (h < 6) setGreeting('夜深了，学习固然好，但也要注意休息')
    else if (h < 9) setGreeting('早安！早起的人儿有四级过')
    else if (h < 12) setGreeting('上午好，今天也是摸鱼的一天呢')
    else if (h < 14) setGreeting('中午了，吃饱了才有力气背单词')
    else if (h < 18) setGreeting('下午好，距离考试又近了一天')
    else if (h < 22) setGreeting('晚上好，今天也要翻身吗？')
    else setGreeting('夜深了，看完这页就睡吧')
  }, [])

  function handleEnter(key) {
    playHubEnter()
    navigate(`/study/${key}`)
  }

  return (
    <div className="min-h-dvh pb-8 px-4" style={{background:'linear-gradient(180deg,var(--skin-primary-light),#f6f8fc 460px)'}}>
      <header className="max-w-2xl mx-auto h-16 flex items-center justify-between">
        <button onClick={()=>navigate('/?intro=1')} className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Sparkles size={20} className="text-indigo-600"/>咸鱼学英语
        </button>
        <button onClick={()=>handleEnter('store')} className="flex gap-2 text-sm items-center text-indigo-800">
          <ShoppingBag size={16}/>商店<FishBalance/>
        </button>
      </header>

      <main className="max-w-2xl mx-auto">
        <section className="today-panel rounded-3xl text-white p-5 sm:p-7 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-indigo-50">{greeting}</span>
            <button onClick={()=>setShowPlan(true)} className="px-3 py-2 bg-white/15 rounded-xl text-xs shrink-0">调整计划</button>
          </div>
          <div className="flex items-end justify-between my-4">
            <h1 className="text-lg font-semibold">今日任务</h1>
            <span><strong className="text-3xl">{done}</strong> / {done+totalRemaining}</span>
          </div>
          <div className="bg-white/25 h-2 rounded-full overflow-hidden"><div className="h-full bg-teal-200 rounded-full" style={{width:percent+'%'}}/></div>
          <div className="flex justify-between text-sm my-4">
            <span>待复习 {reviewRemaining}</span><span>剩余新词 {newRemaining}</span><span>连续 {streak} 天</span>
          </div>
          {totalReviewDue>reviewRemaining && <p className="mb-3 text-xs">另有 {totalReviewDue-reviewRemaining} 词超出今日复习上限，可调整计划。</p>}
          {nextRetry && <p className="mb-3 text-xs">下次回练约在 {new Date(nextRetry).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})}</p>}
          <button onClick={()=>handleEnter(totalRemaining?'learn':'quiz')} className="flex justify-center items-center gap-2 bg-white rounded-2xl text-indigo-800 w-full py-3.5 font-bold">
            {totalRemaining ? done ? '继续学习' : '开始学习' : '本轮完成 · 去测验'}<ArrowRight size={18}/>
          </button>
        </section>
        <div className="flex justify-between text-xs text-slate-600 my-5">
          <span>已掌握 {mastered}</span><span>尚未学习 {totalNewAvailable}</span><span>共 {wordsData.length} 词</span>
        </div>
        <motion.div
          className="grid grid-cols-2 gap-3"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          {MODULES.slice(1).map(mod => {
            const Icon = mod.icon
            return (
              <motion.button
                key={mod.key}
                variants={cardVar}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleEnter(mod.key)}
                className="relative flex flex-col items-start p-4 sm:p-5 bg-white rounded-2xl border border-surface-100 text-left hover:shadow-soft-lg transition-all duration-200 group"
              >
                {/* Top badge strip */}
                <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${mod.gradient}`} />

                {/* Icon row */}
                <div className={`w-10 h-10 rounded-xl ${mod.bgLight} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className={`w-6 h-6 ${mod.color}`} />
                </div>

                {/* Text */}
                <h3 className="font-bold text-surface-800 text-base mb-1">{mod.label}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{mod.desc}</p>

                {/* Badge */}
                {mod.badgeKey === 'focusCount' && stats.focusCount > 0 && (
                  <span className="absolute top-3 right-3 flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-full">
                    {stats.focusCount}
                  </span>
                )}

                {/* Hover arrow */}
                <ArrowRight className="absolute bottom-4 right-4 w-4 h-4 text-surface-200 group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all duration-200 opacity-0 group-hover:opacity-100" />
              </motion.button>
            )
          })}
        </motion.div>
        <Aquarium mastered={mastered} total={wordsData.length}/>
        <div className="text-center"><button onClick={()=>navigate('/?intro=1')} className="text-sm text-slate-600 p-3">参观咸鱼科技 →</button></div>
      </main>
      {showPlan && <StudyPlanModal onClose={()=>setShowPlan(false)}/>} 
    </div>
  )
}
