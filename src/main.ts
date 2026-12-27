import './common.css'
import './style.css'
import './materials.css'
import {elem,playback} from './replay/player.ts'
import {inspectSwitch} from './decision/switch.ts'
import type {Scenario} from './anoma/practice.ts'
import run from '../evidence/address-match.json'
import {decide} from './decision/index.ts'
const [a,b,c]=run.rows
const approved=decide(run.rows,run.environment).status==='verified'
const write=(id:string,value:string)=>elem('#'+id).textContent=value
write('original',a.label)
const proof=()=>`<h2>Why did the address change?</h2>
<p>Chrome accepted the same virtual passkey. Anoma rebuilt a different address when only the setting changed.</p><details><summary>Compare the four public fields</summary><p>A is the saved address. B uses the new setting. A′ restores the original.</p>
<table><thead><tr><th>Compared with A</th><th>B</th><th>A′</th></tr></thead><tbody>
${['Authority key','Discovery key','Encryption key','Nullifier commitment'].map((name,i)=>'<tr><td>'+name+'</td><td>'+(b.fields[i]?'Same':'Different')+'</td><td>'+(c.fields[i]?'Same':'Different')+'</td></tr>').join('')}
<tr><td>Format</td><td>Valid</td><td>Valid</td></tr></tbody></table>
<p>A, B and A′ took ${a.ms}, ${b.ms} and ${c.ms} ms in this local test. Removing the original still produced an address in ${run.withoutReference.ms} ms, with no match verdict. The passkey input stayed fixed.</p></details>
<small>Anoma SDK ${run.sdk} · Chrome ${run.browser}<br>Recorded ${run.time}<br>Physical device untested. No funds, recovery claim or AnomaPay incident.</small>`
elem('[data-evidence]').addEventListener('click',()=>elem('#proof').innerHTML=proof())
elem('[data-device]').onclick=()=>{
 if(elem('[data-run]').textContent==='Pause')elem('[data-run]').click()
 elem('#proof').innerHTML='<h2>Optional device practice</h2><p><a href="./device.html">Start the device trial ↗</a> to compare A, A, B and restored A with the Anoma SDK. Only use a fresh practice passkey. Each stage requires a separate approval.</p><p>Your passkey manager may sync the test entry. Remove it separately when done. The address and authentication results stay in this tab. No payment or account recovery is involved.</p>'
 document.querySelector('dialog')!.showModal()
}
// Only the illustrated passkey is replayed. A live SDK comparison is a separate, opt-in action.
playback([0,8,19,27],(i,fault)=>{
 const warning=fault||!approved, initial=i<0&&!warning, restored=i>=2&&!warning
 const phase=warning?'missing':initial?'initial':restored?'match':'shift'
 document.body.dataset.session=phase
 document.body.dataset.step=String(i)
 elem('article').className=phase
 const label=warning?'Restore saved address':initial?'Close and reopen':i===0?'Compare addresses':i===1?'Restore first setting':i===2?'Preview card':'Remove saved address'
 elem('.seal').setAttribute('aria-label',label)
 elem('.seal').title=label
 elem('.seal').dataset.status=warning?'?':i===1?'×':restored?'✓':''
 elem('[data-next]').textContent=label
 elem('[data-fault]').textContent=fault?'Restore saved address':'Remove saved address'
 write('original',fault?'Unavailable':a.label)
 write('original-valid',fault?'': '✓ Valid format')
 write('which',fault?'New address':restored?'Restored setting':'Changed setting')
 write('address',fault?run.withoutReference.label:restored?c.label:b.label)
 write('valid','✓ Valid format')
 write('card-state',initial?'Practice only':warning?'No comparison':restored?'✓ Match':'≠ Different')
 const messages=[
  ['Same passkey.','New address.','One setting changed.','Anoma rebuilt a different address after the same sign-in.'],
  ['Both valid.','No match.','Keep the preview closed.','All four parts changed. A valid address can still be the wrong one.'],
  ['First setting.','First address.','All four parts match.','Anoma rebuilt the saved address with the original setting.'],
  ['Same address.','Preview ready.','Only the original setting worked.','In this recording the address matched again. Nothing was shared.']
 ]
 const [lead,outcome,result,note]=warning?['No reference.','No preview.',fault?'Saved address removed.':'Recording unverified.','Anoma can make an address, but we have nothing to compare it with.']:
  messages[i]??['Same passkey.','Same address?','','Before you share a payment link, check if Anoma can rebuild the same address.']
 write('lead',lead);write('outcome',outcome);write('result',result);write('note',note)
},'Close and reopen')
const lab=document.createElement('dialog')
lab.className='lab'
lab.setAttribute('aria-label','Anoma SDK comparison')
lab.innerHTML='<button data-verify-close>Close ×</button><small>Anoma SDK · Local test</small><div id="lab-report" aria-live="polite"></div><button data-repeat>Try a fresh input ↻</button>'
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
    <p>Change one thing. A valid address can still be different.</p>
    <div class="choices">${choices.map(([id,label])=>'<button data-pick="'+id+'">'+label+'</button>').join('')}</div>
    <div class="card-result">
      <div><span>Reference</span><code data-reference></code></div>
      <div><span>Candidate</span><code data-candidate></code></div>
      <div><strong data-verdict></strong><b data-count></b></div>
    </div>
    <small>Synthetic keys · No sign-in or payment</small>
    <details class="recorded"><summary>How we checked</summary><p>Five local SDK calls in ${result.ms} ms using simulated PRF outputs. A separate test used two virtual passkeys.</p>
      <p>With setting A, swapping keys matched ${recorded.changed}/4 fields. Returning to the first matched ${recorded.restored}/4.</p>
      <strong>${recorded.checks} sign-ins checked · ${recorded.blocked} replays blocked</strong>
      <span>No physical device or user study.</span>
    </details></div>`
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

elem('.seal').onclick=()=>{
 const mode=document.body.dataset.mode
 elem(mode==='ready'?'[data-run]':mode==='done'||mode==='fault'?'[data-fault]':'[data-next]').click()
}

elem('article').onclick=event=>{
 const hit=event.target as Element
 if(!hit.closest('button')&&!window.getSelection()?.toString())elem('.seal').click()
}
