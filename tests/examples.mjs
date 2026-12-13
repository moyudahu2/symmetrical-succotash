import assert from 'node:assert/strict'
import words from '../src/data/words.js'
import examples from '../src/data/examples.js'

assert.equal(words.length,4375)
assert.equal(new Set(words.map(w => w.id)).size, words.length)
assert.equal(examples.length, new Set(examples.map(([id]) => id)).size)
const seen = new Set()
const irregular = {steal:'stole',kneel:'knelt',sink:'sank',misunderstand:'misunderstood'}
for (const {id,word,example:a,exampleTranslation:b} of words) {
  const key = word.toLowerCase()
  const label = id+' '+word
  assert.ok(a && b && a.trim()===a && b.trim()===b,label)
  assert.match(a,/[.?!]$/,label)
  assert.doesNotMatch(a,/[\u4e00-\u9fff]/,label)
  assert.match(b,/[\u4e00-\u9fff]/,label)
  assert.match(b,/[。！？]$/,label)
  assert.doesNotMatch(b,/[a-z]{3}/i,label)
  const normalized = a.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  assert.ok(!seen.has(normalized),label+' duplicate')
  seen.add(normalized)
  const forms = [key,key+'s',key+'es',key+'d',key+'ed',key+'ing',key+'er',key+'est',
    key.replace(/e$/,'')+'ing',key.replace(/y$/,'ied'),key.replace(/y$/,'ies'),
    key.replace(/y$/,'ier'),key.replace(/y$/,'iest'),key+key.at(-1)+'ed',key+key.at(-1)+'ing',irregular[key]]
  const tokens = a.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)
  assert.ok(forms.some(form=>form && tokens.includes(form)) || (/[.']/.test(key) && a.toLowerCase().includes(key)),label+' missing in '+a)
}
