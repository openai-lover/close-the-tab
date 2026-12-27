import './common.css'
import './style.css'
import {elem,playback} from './replay/player.ts'
import {inspectSwitch} from './decision/switch.ts'
import type {Scenario} from './anoma/practice.ts'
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
 if(elem('[data-run]').textContent==='Pause')elem('[data-run]').click()
 elem('#proof').innerHTML='<h2>Optional device practice</h2><p><a href="./device.html">Start the device trial ↗</a> to compare A, A, B and restored A with the Anoma SDK. Only use a fresh practice passkey. Each stage requires a separate approval.</p><p>Your passkey manager may sync the test entry. Remove it separately when done. The address and authentication results stay in this tab. No payment or account recovery is involved.</p>'
 document.querySelector('dialog')!.showModal()
}
playback([0,8,13,18,27,32,37],(i,fault)=>{
 document.body.dataset.session=i===0&&!fault?'closed':i<0&&!fault?'initial':'open'
 elem('.seal').setAttribute('aria-label',i>=6||fault?'Restart practice':i===0?'Reopen receiving card':'Turn receiving card')
 const restoring=i>=4, candidate=restoring?c:b, hasResult=i>=2&&i!==4
 const warning=fault||!approved, different=i===3&&!warning
 elem('article').className=warning?'missing':different?'shift':i>=5?'match':''
 write('which',warning?'Control':restoring?'Restored A′':i<1?'New session':'Changed B')
 write('address',warning?run.withoutReference.label:hasResult?candidate.label:i===1?'Passkey accepted':restoring?'Rebuilding…':'Awaiting reopen')
 write('valid',hasResult||warning?'✓ Valid format':i===1?'Same passkey':'')
 write('result',!approved?'Unverified':fault?'No reference':[
 'First session closed','Same passkey accepted','Both formats are valid','Different receiving address','Restoring the original setting','Same address on this device','Same address on this device'
 ][i]??'Change one setting in Anoma.')
 write('note',warning?'Preview paused. No match can be claimed.':[
 'The original stays here for comparison.','Only the practice setting changed.','Check all four public fields.','Preview paused. All four fields changed.','Fresh document, same passkey.','All four public fields match.','Preview only. Sharing stays off.'
 ][i]??'See if your receiving card still matches.')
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

   const {trial,preview}=await import('./anoma/practice.ts')
   const result=await trial()
   const recorded=inspectSwitch()
   const choices:[Scenario,string][]=[['repeat','Original'],['setting','Change setting'],['key','Swap key'],['restore','Restore'],['missing','No reference']]
   report.innerHTML=`<div data-verify-result data-state="measured">
    <h2>Would you share this card?</h2>
    <p>Try two synthetic keys. Every address passes the format check.</p>
    <div class="choices">${choices.map(([id,label])=>'<button data-pick="'+id+'">'+label+'</button>').join('')}</div>
    <div class="card-result">
      <div><span>Reference</span><code data-reference></code></div>
      <div><span>Candidate</span><code data-candidate></code></div>
      <div><strong data-verdict></strong><b data-count></b></div>
    </div>
    <small>Five SDK runs here in ${result.ms} ms · Simulated PRF outputs · No payment</small>
    <div class="recorded"><b>Separate test · Two virtual passkeys</b>
      <p>With setting A, swapping keys matched ${recorded.changed}/4 fields. Returning to the first matched ${recorded.restored}/4.</p>
      <strong>${recorded.checks} sign-ins checked · ${recorded.blocked} replays blocked</strong>
      <span>No physical device or user study.</span>
    </div></div>`
   const buttons=Array.from(report.querySelectorAll<HTMLButtonElement>('[data-pick]'))
   const choose=(s:Scenario)=>{
     const selected=preview(result,s)
     elem('[data-reference]').textContent=s==='missing'?'Unavailable':result.original
     elem('[data-candidate]').textContent=selected.label
     elem('[data-verdict]').textContent=selected.verdict
     elem('[data-count]').textContent=selected.matches===null?'Unknown':selected.matches+' / 4 fields'
     elem('.card-result').classList.toggle('declined',!selected.allow)
     for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.pick===s))
   }
   buttons.forEach((button,i)=>button.onclick=()=>choose(choices[i][0]))
   choose('repeat')
 } catch {
   report.innerHTML='<p data-verify-result data-state="inconclusive">Comparison incomplete. No receiving address verified. Check WebAssembly support and try again.</p>'
 } finally {again.disabled=false}
}
elem('[data-verify-now]').onclick=()=>{
 if(elem('[data-run]').textContent==='Pause')elem('[data-run]').click()
 void experiment()
}
again.onclick=experiment

elem('.seal').onclick=()=>elem(elem('[data-next]').hasAttribute('disabled')?'[data-restart]':'[data-next]').click()

elem('article').onclick=event=>{
 const hit=event.target as Element
 if(!hit.closest('button')&&!window.getSelection()?.toString())elem('.seal').click()
}
