import {useState} from 'react'
import {capture, check, restore, previous} from '../utils/backup'
export default function BackupPanel() {
  const [message, setMessage] = useState('')
  function download() {
    try {
      const file = check(capture())
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}))
      a.download = 'cet4-'+file.date+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),3000)
      setMessage('已请求下载，请在下载列表确认。')
    } catch { setMessage('没有可导出的有效学习记录。') }
  }
  async function load(input) {
    try {
      if (input && input.size > 10000000) throw Error()
      const file = check(input ? JSON.parse(await input.text()) : previous())
      if (!window.confirm('恢复 '+file.date+' 的备份（'+Object.keys(file.data[0]||{}).length+' 个学习记录）？将替换当前进度、星标、计划和打卡记录。建议先导出当前记录。')) return
      restore(file)
      window.location.reload()
    } catch { setMessage('未能恢复，请检查备份格式或浏览器可用空间。') }
  }
  let snapshot
  try { snapshot = previous() } catch {}
  return <section className="bg-white rounded-2xl p-5 my-4 text-sm text-slate-700">
    <h3 className="font-bold">学习备份</h3>
    <p className="text-xs my-3 leading-relaxed">进度、星标、计划和打卡保存在当前浏览器。每天首次打开时自动保留一份本地快照。换设备或清理缓存前，请导出文件。鱼币和装扮仅保留在本机。</p>
    <div className="flex flex-wrap items-center gap-3 text-indigo-700">
      <button onClick={download} className="rounded-xl p-3 bg-indigo-50">导出记录</button>
      <label className="rounded-xl p-3 bg-indigo-50 cursor-pointer focus-within:ring">导入记录<input className="sr-only" type="file" accept=".json" onChange={e=>{const f=e.target.files[0]; if(f) load(f); e.target.value=''}}/></label>
      {snapshot && <button onClick={()=>load()}>恢复 {snapshot.date} 快照</button>}
    </div><p role="status">{message}</p>
  </section>
}
