import saved from '../../evidence/public/credential-switch.json' with {type:'json'}

// This tests the aggregate recording for internal consistency only. Neither
// physical-device evidence nor a WebAuthn attestation is stored in the demo.
export function inspectSwitch(s=saved){
 const expected=[[1,'A',4],[1,'B',0],[1,'A',4],[2,'A',0],[2,'A',0],[1,'A',4],[1,'A',null]]
 if(s.sdk!=='2.0.1'||s.physicalAttempts!==0||s.participants!==0||s.registrations!==2||s.assertions!==8||
  s.blockedReplays!==s.assertions||s.leakedExtensions!==0||s.externalRequests!==0||
  s.freshComparisons!==7||s.rows.length!==expected.length)throw Error('Incomplete virtual comparison')
 for(const [i,t] of s.rows.entries()){
  const [credential,setting,matches]=expected[i]
  if(!t.verified||!Number.isInteger(t.ms)||t.ms<0||t.credential!==credential||t.setting!==setting||
    t.matches!==matches||t.same!==(matches===null?null:matches===4))throw Error('Inconsistent switch')
 }
 return {checks:s.assertions,blocked:s.blockedReplays,changed:s.rows[3].matches,restored:s.rows[5].matches}
}
