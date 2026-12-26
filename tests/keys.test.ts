import {test} from 'node:test'
import assert from 'node:assert/strict'
import {check} from '../scripts/offline.ts'
import {rebuild,compare} from '../src/anoma/address.ts'
import {config} from '../src/session/config.ts'
import {decide} from '../src/decision/index.ts'
import run from '../evidence/address-match.json' with {type:'json'}
import manifest from '../src/session/manifest.json' with {type:'json'}
test('SDK A/B/A′ with a synthetic PRF result',async()=>{const r=await check();assert.ok(r.original.same);assert.deepEqual(r.changed.fields,[false,false,false,false])})
test('missing PRF fails closed',async()=>assert.rejects(rebuild({getClientExtensionResults:()=>({})},'A')))
test('invalid address rejected',async()=>{
 const addr=await rebuild({getClientExtensionResults:()=>({prf:{results:{first:new Uint8Array(32)}}})},'A')
 assert.throws(()=>compare(addr,addr.slice(0,-1)+'0'))
})
test('reject other origins and setting tampering',async()=>{
 await assert.rejects(config('https://example.org'))
 const x=structuredClone(manifest); x.manifest.settings.A='rogue'; await assert.rejects(config(x.manifest.origin,x))
})
test('virtual transcript and missing reference',()=>{
 assert.equal(decide(run.rows,run.environment).status,'verified')
 assert.equal(run.withoutReference.same,null)
 assert.equal(run.postsContainingPrf,0)
})
test('unsupported or incomplete recording',()=>{
 assert.equal(decide(run.rows,'production').status,'inconclusive')
 assert.equal(decide(run.rows.slice(0,1),run.environment).status,'inconclusive')
})
for(const [name,props] of Object.entries({credential:{credential:false},session:{session:run.rows[0].session},version:{setting:'X'},cancelled:{verified:false},stale:{same:true}})){
 test(name+' rejected',()=>{
 const rows=structuredClone(run.rows)
 Object.assign(rows[1],props)
 assert.equal(decide(rows,run.environment).status,'rejected')
 })
}

import {practice} from '../src/anoma/practice.ts'
test('browser practice varies the input between runs, holds it fixed within a run and exports only short labels',async()=>{
 const a=await practice(), b=await practice()
 assert.deepEqual(a.counts,[4,0,4])
 assert.deepEqual(b.counts,[4,0,4])
 assert.equal(a.labels[0],a.labels[3])
 assert.notEqual(a.labels[0],b.labels[0])
 assert.ok(a.labels.every(x=>x.length===16 && x.includes('…')))
 assert.deepEqual(Object.keys(a),['labels','counts','ms'])
})
import {trial,preview} from '../src/anoma/practice.ts'
import {inspectSwitch} from '../src/decision/switch.ts'
import observed from '../evidence/public/credential-switch.json' with {type:'json'}

test('two independent synthetic PRFs distinguish settings from credential replacement',async()=>{
 const t=await trial()
 assert.deepEqual((['repeat','setting','key','restore','missing'] as const).map(k=>preview(t,k).matches),[4,0,0,4,null])
 assert.deepEqual((['repeat','setting','key','restore','missing'] as const).map(k=>preview(t,k).allow),[true,false,false,true,false])
 assert.notEqual(t.cards.key.label,t.cards.setting.label)
 assert.equal(t.original,t.cards.restore.label)
 t.cards.key.label=t.original
 assert(!preview(t,'key').allow,'matching short labels alone are insufficient')
})
test('recorded credential switch requires two registrations and eight rejected replays',()=>{
 assert.deepEqual(inspectSwitch(),{checks:8,blocked:8,changed:0,restored:4})
 for(const field of ['blockedReplays','externalRequests','registrations','physicalAttempts','leakedExtensions'] as const){
  const variant=structuredClone(observed);variant[field]++
  assert.throws(()=>inspectSwitch(variant))
 }
 const changed=structuredClone(observed);changed.rows[3].matches=4
 assert.throws(()=>inspectSwitch(changed))
})
