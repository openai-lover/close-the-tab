export interface Row {session:string;setting:string;label:string;format:boolean;fields:boolean[];same:boolean|null;credential:boolean;prf:boolean;verified:boolean;ms:number}
export function decide(rows:Row[],environment:string){
 const result=(status:string,reason:string)=>({status,reason,scope:'Redacted comparison transcript only'})
 if(environment!=='Chromium virtual authenticator'||rows.length!==3)return result('inconclusive','Missing or unsupported run')
 if(new Set(rows.map(r=>r.session)).size!==3 || rows.some((r,i)=>r.setting!=='ABA'[i]||!r.session||!r.credential||!r.verified||!r.format))return result('rejected','Session, credential or format mismatch')
 if(rows.some(r=>!r.prf||r.fields.length!==4))return result('inconclusive','Missing PRF or field comparison')
 if(rows[0].label!==rows[2].label||rows[1].same!==false||rows[2].same!==true||!rows[2].fields.every(Boolean)||rows[1].fields.every(Boolean))return result('rejected','Comparison missing the A/B/A′ contrast')
 return result('verified','Valid B differs and A′ matches A across four public fields')
}
