import words from '../data/words.js'
const notes={
  abandon:'abandon a plan 放弃计划 · abandon doing sth. 放弃做某事。注意名词形式 abandonment。',
  careful:'care + -ful → careful 小心的。反义词 careless 粗心的。',
  useful:'use + -ful → useful 有用的。反义词 useless。',
  unhappy:'un- 表示否定，unhappy 表示不开心的。',
  unable:'un- + able → unable。be unable to do sth. 无法做某事。',
  disagree:'dis- + agree → disagree。disagree with sb. 不同意某人的意见。',
  rewrite:'re- 表示重新，rewrite 表示重写。过去式 rewrote，过去分词 rewritten。',
  teacher:'teach + -er → teacher。-er 在这里表示从事某种工作的人。',
  worker:'work + -er → worker。与 workplace 工作场所一起记。',
  education:'educate 教育 → education 教育 → educational 教育的。',
  decision:'decide 决定 → decision 决定。make a decision 作决定。',
  difference:'different 不同的 → difference 差异。make a difference 产生影响。',
  development:'develop 发展 → development 发展。-ment 构成名词。',
  successful:'success 成功 → successful 成功的 → successfully 成功地。',
  possibility:'possible 可能的 → possibility 可能性。反义词 impossibility。',
  information:'不可数名词。一条信息用 a piece of information。',
  advice:'advice 是不可数名词，advise 是动词。give advice 提建议。',
  affect:'affect 常作动词，effect 常作名词。have an effect on 对……有影响。',
  borrow:'borrow sth. from sb. 向某人借入。lend sth. to sb. 借给某人。',
  rise:'rise 不及物，表示自行上升。raise 及物，表示使某物升高。',
  reservoir:'a water reservoir 蓄水池 · a reservoir of knowledge 知识宝库。',
  accommodation:'注意两组双写字母 cc 和 mm。book accommodation 预订住处。',
  economic:'economic 与经济有关，economical 指经济实惠、不浪费。',
  accept:'accept 接受，except 除……之外。accept an invitation 接受邀请。',
  quiet:'quiet 安静的，quite 相当。注意末尾两个字母的位置。',
  remember:'remember to do 记得去做，remember doing 记得做过。',
  stop:'stop doing 停止正在做的事，stop to do 停下来去做另一件事。',
  suggest:'suggest doing sth. 建议做某事。名词为 suggestion。',
  avoid:'avoid 后接名词或动名词。avoid making mistakes 避免犯错。',
  spend:'spend time doing sth. 花时间做某事。也可以用 spend time on sth.。',
}
export function getWordDetail(word){
  const tokens=s=>s.split(/[、，；;\s]+/).filter(t=>/^[一-龥]{2,6}$/.test(t))
  const meanings=new Set(tokens(word.definition))
  const relatedWords=words.filter(w=>w.id!==word.id && w.pos===word.pos && tokens(w.definition).some(t=>meanings.has(t))).slice(0,6)
  return {rootTip:notes[word.word]||null,relatedWords}
}
