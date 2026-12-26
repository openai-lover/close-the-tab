import './common.css'
import './style.css'
import {elem,playback} from './replay/player.ts'
import run from '../evidence/address-match.json'
import {decide} from './decision/index.ts'
const [a,b,c]=run.rows
const approved=decide(run.rows,run.environment).status==='verified'
const write=(id:string,value:string)=>elem('#'+id).textContent=value
write('original',a.label)
const proof=()=>`<h2>Why was sharing paused?</h2>
<p>Only the SDK setting changed. Chrome verified the same virtual credential in each fresh document. The authenticator’s PRF input stayed fixed.</p>
<table><thead><tr><th>Compared with A</th><th>B</th><th>A′</th></tr></thead><tbody>
${['Authority key','Discovery key','Encryption key','Nullifier commitment'].map((name,i)=>'<tr><td>'+name+'</td><td>'+(b.fields[i]?'Same':'Different')+'</td><td>'+(c.fields[i]?'Same':'Different')+'</td></tr>').join('')}
<tr><td>Format</td><td>Valid</td><td>Valid</td></tr></tbody></table>
<p>A, B and A′ took ${a.ms}, ${b.ms} and ${c.ms} ms in this local test. Removing the original still produced an address in ${run.withoutReference.ms} ms, with no match verdict.</p>
<small>Anoma SDK ${run.sdk} · Chrome ${run.browser}<br>Recorded ${run.time}<br>Physical device untested. No funds, recovery claim or AnomaPay incident.</small>`
elem('[data-evidence]').addEventListener('click',()=>elem('#proof').innerHTML=proof())
elem('[data-device]').onclick=()=>{
 elem('#proof').innerHTML='<h2>Try on this device</h2><p>Run the dedicated local HTTPS practice server in the repository. Use a new practice passkey only.</p><p><code>npm run build &amp;&amp; npm run practice</code></p><p>Open the pinned practice origin, register, then rebuild A, B and A in fresh sessions. Never send funds. Unsupported passkeys leave this check unverified.</p>'
 document.querySelector('dialog')!.showModal()
}
playback([0,8,13,18,27,32,37],(i,fault)=>{
 const restoring=i>=4, candidate=restoring?c:b, hasResult=i>=2&&i!==4
 const warning=fault||!approved, different=i===3&&!warning
 elem('article').className=warning?'missing':different?'shift':i>=5?'match':''
 write('which',warning?'Control':restoring?'Restored A′':i<1?'New session':'Changed B')
 write('address',warning?run.withoutReference.label:hasResult?candidate.label:i===1?'Passkey accepted':restoring?'Rebuilding…':'Awaiting reopen')
 write('valid',hasResult||warning?'✓ Valid format':i===1?'Same passkey':'')
 write('result',!approved?'Unverified':fault?'No reference':[
 'First session closed','Same passkey accepted','Both formats are valid','Different receiving address','Restoring the original setting','Same address on this device','Same address on this device'
 ][i]??'Which address will reopen?')
 write('note',warning?'Preview paused. No match can be claimed.':[
 'The original stays here for comparison.','Only the practice setting changed.','Check all four public fields.','Preview paused. All four fields changed.','Fresh document, same passkey.','All four public fields match.','Preview only. Sharing stays off.'
 ][i]??'Only one belongs to the original setup.')
},'Close and reopen')

const lab=document.createElement('dialog')
lab.className='lab'
lab.setAttribute('aria-label','Anoma SDK comparison')
lab.innerHTML='<button data-verify-close>Close ×</button><small>Anoma SDK 2.0.1 · Browser experiment</small><div id="lab-report" aria-live="polite"></div><button data-repeat>Try a fresh input ↻</button>'
document.body.append(lab)
const again=lab.querySelector<HTMLButtonElement>('[data-repeat]')!
lab.querySelector('button')!.onclick=()=>lab.close()
async function experiment(){
 const report=elem('#lab-report')
 if(again.disabled)return
 again.disabled=true
 report.textContent='Rebuilding four receiving addresses locally…'
 if(!lab.open)lab.showModal()
 try {
   const {practice}=await import('./anoma/practice.ts')
   const {labels,counts,ms}=await practice()
   report.innerHTML=`<div data-verify-result data-state="measured">
    <h2>Valid address. Different recipient keys.</h2>
    <p>One fresh synthetic input, four SDK runs. Only the application setting changes.</p>
    <div class="baseline">Original A <code></code></div>
    <table><thead><tr><th>Setting</th><th>Valid address</th><th>Fields matching A</th></tr></thead>
    <tbody>${['Repeat A','Change to B','Restore A'].map((label,i)=>'<tr><td>'+label+'</td><td><code></code></td><td><strong>'+counts[i]+' / 4</strong></td></tr>').join('')}</tbody></table>
    <p class="verdict">Restoring A reproduces every public field.</p>
    <small>Computed here in ${ms} ms · Simulated PRF output. No passkey, payment or recovery test.</small></div>`
   report.querySelectorAll('code').forEach((node,i)=>node.textContent=labels[i])
 } catch {
   report.innerHTML='<p data-verify-result data-state="inconclusive">Comparison incomplete. No receiving address verified. Check WebAssembly support and try again.</p>'
 } finally {again.disabled=false}
}
elem('[data-verify-now]').onclick=experiment
again.onclick=experiment
