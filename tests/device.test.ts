import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import data from '../src/trial/manifest.json' with {type:'json'}
import {config} from '../src/trial/verify.ts'
test('device trial is pinned to the single rehearsal origin', async()=>{
 const m=await config('https://close-the-tab-kyuminkim.vercel.app')
 assert.equal(m.rp,'close-the-tab-kyuminkim.vercel.app')
 await assert.rejects(config('https://example.org'))
})
test('device trial rejects changed settings, input and signature',async()=>{
 const cases=[structuredClone(data),structuredClone(data),structuredClone(data)]
 cases[0].manifest.settings.B='substituted'
 cases[1].manifest.input+='-new'
 cases[2].signature='AAAA'
 for(const m of cases)await assert.rejects(config(m.manifest.origin,m))
})
