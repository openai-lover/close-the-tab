import {rebuild,compare,short} from './address.ts'
import settings from '../session/manifest.json' with {type:'json'}

export type Scenario='repeat'|'setting'|'key'|'restore'|'missing'
// Nothing in this browser exercise opens a passkey chooser. Only public
// comparisons and shortened labels survive the synthetic calculation.
export async function trial(){
  const start=performance.now()
  const inputs=[0,1].map(()=>crypto.getRandomValues(new Uint8Array(32)))
  const {A,B}=settings.manifest.settings
  const derive=(i:number,s:string)=>rebuild({getClientExtensionResults:()=>({prf:{results:{first:inputs[i]}}})},s)
  try {
    const original=await derive(0,A)
    const alternatives={repeat:await derive(0,A),setting:await derive(0,B),key:await derive(1,A),restore:await derive(0,A)}
    function score(candidate:string){
      const {same,fields}=compare(original,candidate)
      return {same,label:short(candidate),matches:fields.filter(Boolean).length}
    }
    const cards={repeat:score(alternatives.repeat),setting:score(alternatives.setting),
      key:score(alternatives.key),restore:score(alternatives.restore)}
    if(!cards.repeat.same||!cards.restore.same||cards.setting.matches||cards.key.matches||
       compare(alternatives.setting,alternatives.key).same)throw Error('Unexpected key comparison')
    return {original:short(original),cards,ms:Math.round(performance.now()-start)}
  } finally {for(const input of inputs)input.fill(0)}
}
export function preview(run:Awaited<ReturnType<typeof trial>>,choice:Scenario){
  if(choice==='missing')return {label:run.cards.restore.label,matches:null,allow:false,verdict:'Hold · No trusted reference'}
  const selected=run.cards[choice]
  const allow=selected.same&&selected.matches===4
  return {...selected,allow,verdict:allow?'Match · Preview available':'Hold · Different receiving keys'}
}
export async function practice(){
  const {original,cards,ms}=await trial()
  const rows=[cards.repeat,cards.setting,cards.restore]
  return {labels:[original,...rows.map(x=>x.label)],counts:rows.map(x=>x.matches),ms}
}
