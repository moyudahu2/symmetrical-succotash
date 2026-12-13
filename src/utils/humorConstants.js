import { localDay } from './date.js'
// ─── 幽默文案系统 ───

export const LOADING = [
  '正在从大脑皮层里挖词...',
  '单词正在排队检票...',
  '正在唤醒沉睡的脑细胞...',
  '给单词穿衣服中，请稍候...',
  '正在用 5G 信号下载词汇...',
  '单词还在路上，堵车了...',
  '正在格式化你的大脑...',
  '量子波动速读引擎启动中...',
  '把单词从角落里薅出来...',
  '脑细胞正在热身...',
  '咸鱼正在翻面中...',
  '摸鱼模式加载中...',
  '鱼塘管理员正在赶来...',
]

export const CORRECT = [
  '这题简直是送分题！',
  '你的脑容量正在扩容 +1',
  '老板以为你在写代码，其实你在背单词',
  '这个单词已经被你拿下了',
  '准确率堪比 ChatGPT',
  '你的英语水平正在以肉眼可见的速度提升',
  '单词：我还没反应过来就被答对了',
  '四级考试：你有点东西啊',
  '这题是你家亲戚吧？这么熟',
  '目测你已经超过 90% 的考生了',
  '你的词汇量又膨胀了一圈',
  '这个单词已经被你驯服了',
  '这条咸鱼今天不咸了！',
  '摸鱼摸出了学术水平！',
  '今天的鱼塘你说了算！',
  '咸鱼翻身第一式：答对了！',
]

export const WRONG = [
  '这单词长得有点潦草，再看一眼',
  '大脑：已阅。手：选错了。',
  '没事，这个单词我们下次再收拾它',
  '单词：你再看看我，我有点眼熟',
  '看来这个单词还没跟你混熟',
  '错误是成功的垫脚石——爱因斯坦可能说过',
  '这个单词在躲着你，再抓它一次',
  '四级大纲：这个先放一放，下一个',
  '记不住是正常的，记住才不正常...不对',
  '距离学神还有 100 个单词的距离',
  '这题属于"以后一定会考"的那种',
  '没事，CET-4 又不是只有这一道题',
  '这条咸鱼今天有点咸...',
  '摸鱼失败，被单词逮住了！',
  '鱼塘管理员表示：再练练吧',
]

export const DONE = [
  '今日份脑细胞阵亡名单已更新，快去休息！',
  '单词库：今日打卡完成，明天继续营业',
  '你已经完成了今天的学习任务，功德圆满',
  '四级通过率又上升了 0.01%',
  '大脑已满载，请勿继续输入',
  '恭喜你，又离四级证书近了一步',
  '咸鱼科技认证：今天是摸鱼的一天',
  '任务完成！你的脑细胞申请了加班费',
  '学海无涯，但你今天已经游了很远',
  '很棒！你的努力我们看在眼里——虽然单词也是',
  '今日摸鱼任务达标，咸鱼可以翻面了！',
  '鱼塘今日投喂完毕，明天继续！',
]

export const LOADING_WORDS = '单词正在赶来...'

export const EMOJI_CORRECT = ['🎉', '🌟', '💪', '🎊', '✨', '🏆', '👑', '🚀', '🔥', '💯', '⭐', '🥇', '🐟', '🐠', '🎣']

export const EMOJI_WRONG = ['😅', '🤔', '💭', '😵', '🫠', '🤷', '💀', '😬', '🙃', '🥴', '🐡', '🦐']

export const PROGRESS_PHRASES = [
  '摸鱼进度',
  '距离大脑升级还差 {remain} 词',
  '脑容量加载中',
  '单词征服进度',
  '四级通关进度',
  '距离学神还有 {remain} 步',
  '今日份摸鱼已完成 {done}%',
]

export const EASTER_EGGS = [
  { emoji: '🧠', text: '背单词就像吃薯片，停不下来的！', type: 'encourage' },
  { emoji: '🐟', text: '单词：你不要过来啊！！！', type: 'humor' },
  { emoji: '💡', text: '研究发现，背单词最好的时间是睡前——因为你一躺下就睡着了，根本不记得背了什么。', type: 'cold' },
  { emoji: '📖', text: 'CET-4 词汇量要求约 4500 词，相当于每天背 12 个词，坚持一年。当然，你也可以一天背完——然后忘掉 90%。', type: 'cold' },
  { emoji: '🤓', text: '你知道 "quiz" 这个词是怎么来的吗？据说是某个老师随手写的，后来成了"测验"的意思。哦对了，你正在做 quiz。', type: 'cold' },
  { emoji: '🫠', text: '背了忘，忘了背——人类的本质是复读机。', type: 'encourage' },
  { emoji: '🎯', text: '四级考试其实没有那么难——难的是你始终不翻开书。', type: 'encourage' },
  { emoji: '🐌', text: '慢一点没关系，只要不停下来。毕竟龟兔赛跑里，兔子也没在背单词。', type: 'encourage' },
  { emoji: '🤯', text: '你的脑子现在就像一个打开的浏览器——有 47 个标签页，但你就是找不到单词那个。', type: 'humor' },
  { emoji: '🌚', text: '当代大学生三大幻觉：明天开始背单词、这次一定能过、这题我见过。', type: 'humor' },
  { emoji: '🔁', text: '"abandon" 是四级词汇第一个词。有多少人背到 "abandon" 就 abandon 了？', type: 'cold' },
  { emoji: '🧩', text: '学英语就像拼拼图——你永远找不到最后一块，但拼完的那一刻还挺有成就感的。', type: 'encourage' },
  { emoji: '🎪', text: '背单词不是目的，过四级才是。过四级不是目的，不挂科才是。不挂科也不是目的——算了，人生苦短，开心就好。', type: 'humor' },
  { emoji: '🔋', text: '知识就是力量——但睡觉才能恢复精力。所以，累了就去睡，别硬撑。', type: 'encourage' },
  { emoji: '🎭', text: '你在背单词的时候，单词也在背你。', type: 'humor' },
  { emoji: '🧸', text: '四级证书的真正用途：毕业后用来垫桌脚。但前提是——你得先有。', type: 'humor' },
  { emoji: '🌊', text: '学海无涯，回头是岸。但你已经游了这么远了，再坚持一下吧。', type: 'encourage' },
  { emoji: '🎠', text: '有些单词长得很像，比如 "dessert"（甜点）和 "desert"（沙漠）。记住：甜点有两个 s，因为你想吃两份。', type: 'cold' },
  { emoji: '🦥', text: '树懒的速度大概是每秒 0.03 米。而你背一个单词的速度...算了，不提了。', type: 'humor' },
  { emoji: '🎁', text: '恭喜你触发隐藏彩蛋！奖励你一个知识点：这篇文案本身就是知识点。', type: 'humor' },
  { emoji: '🐠', text: '咸鱼的记忆只有 7 秒，所以每 7 秒你都会重新爱上背单词（大概吧）', type: 'cold' },
  { emoji: '🦈', text: '咸鱼界也有卷王——鲨鱼。但你已经是一条有梦想的咸鱼了！', type: 'encourage' },
  { emoji: '🎣', text: '单词就像鱼钩上的饵，你每次看它都忍不住咬一口。', type: 'humor' },
  { emoji: '🧂', text: '咸鱼为什么咸？因为你流下的汗水腌制的——别哭，背单词而已。', type: 'humor' },
  { emoji: '🛌', text: '咸鱼的人生哲学：能躺着背，绝不坐着学。你悟了吗？', type: 'encourage' },
]

export const EASTER_EGG_CONFIG = {
  consecCorrectThreshold: 5,
  timeThresholdMinutes: 10,
  triggerProbability: 0.06,
}

// ─── Milestone eggs (one-time guaranteed) ───
const MILESTONE_EGGS = {
  first100: { emoji: '🏅', text: '100 词成就达成！这条咸鱼已经学会翻面了——还有 44/45 的路要走，继续摸鱼吧！', type: 'milestone' },
  day3:     { emoji: '🔥', text: '连续打卡 3 天！你已经连续摸了 3 天的鱼，鱼塘管理员表示非常满意。继续保持！', type: 'milestone' },
}

const MILESTONE_KEY = 'egg_milestones_done'
const LAST_EGG_KEY = 'lastEggTime'
const COOLDOWN_MS = 48 * 60 * 60 * 1000 // 48 hours

function loadDone() {
  try { return JSON.parse(localStorage.getItem(MILESTONE_KEY) || '{}') } catch { return {} }
}

function saveDone(d) {
  try { localStorage.setItem(MILESTONE_KEY, JSON.stringify(d)) } catch {}
}

/** Check milestone conditions. Returns { egg, reason } or null. */
export function checkMilestone(studiedCount) {
  const done = loadDone()
  if (studiedCount >= 100 && !done.first100) {
    done.first100 = true
    saveDone(done)
    return { egg: MILESTONE_EGGS.first100, reason: 'first100' }
  }
  // consecutive check-in days: read from localStorage
  const checkinLog = localStorage.getItem('checkinLog')
  if (checkinLog) {
    try {
      const days = JSON.parse(checkinLog)
      if (days.length >= 3 && !done.day3) {
        done.day3 = true
        saveDone(done)
        return { egg: MILESTONE_EGGS.day3, reason: 'day3' }
      }
    } catch {}
  }
  return null
}

/** Whether the cooldown period has elapsed since last egg. */
export function isEggCooldownElapsed() {
  try {
    const last = Number(localStorage.getItem(LAST_EGG_KEY)) || 0
    return Date.now() - last >= COOLDOWN_MS
  } catch { return true }
}

/** Mark egg as shown (update cooldown). */
export function markEggShown() {
  try { localStorage.setItem(LAST_EGG_KEY, String(Date.now())) } catch {}
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

// ─── checkinLog management (used by FishContext / app init) ───
export function recordCheckIn() {
  const today = localDay()
  let log
  try { log = JSON.parse(localStorage.getItem('checkinLog') || '[]') } catch { log = [] }
  const last = log[log.length - 1]
  if (last === today) return // already checked in today
  if (last) {
    const prev = new Date(last)
    const diff = Math.round((new Date(today) - prev) / 86400000)
    if (diff === 1) {
      log.push(today) // consecutive
    } else {
      log = [today] // streak broken, restart
    }
  } else {
    log = [today]
  }
  // keep only last 30 entries
  if (log.length > 30) log = log.slice(-30)
  try { localStorage.setItem('checkinLog', JSON.stringify(log)) } catch {}
}
