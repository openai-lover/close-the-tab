import {check} from './offline.ts'
import {decide} from '../src/decision/index.ts'
import run from '../evidence/address-match.json' with {type:'json'}
const sdk=await check(), transcript=decide(run.rows,run.environment)
console.log(JSON.stringify({sdk, transcript, physical:{status:'inconclusive',reason:'Hardware authenticator untested'}},null,2))
if(sdk.status!=='verified'||transcript.status!=='verified')process.exitCode=1
