import { calculateSrs, getWordProgress } from '../utils/srs'
const grades = [
  ['again','忘了','bg-red-50 text-red-700 border-red-200'],
  ['hard','模糊','bg-amber-50 text-amber-800 border-amber-200'],
  ['good','认识','bg-emerald-50 text-emerald-800 border-emerald-200'],
  ['easy','太简单','bg-indigo-50 text-indigo-700 border-indigo-200'],
]
export default function RatingBar({word, disabled, onRate}) {
  const previous = getWordProgress(word.id)
  return <div className="grid grid-cols-4 gap-2">
    {grades.map(([key,label,color]) => {
      const days = calculateSrs(previous,key).interval
      return <button key={key} disabled={disabled} onClick={() => onRate(key)}
        className={'rounded-2xl py-3 border font-semibold text-sm btn-press disabled:opacity-60 '+color}>
        {label}<span className="block font-normal text-xs mt-1">{days ? days+' 天' : '10 分钟'}</span>
      </button>
    })}
  </div>
}
