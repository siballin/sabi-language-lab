// Launch a dedicated private Ollama server and the Sabi loopback server.
import {spawn} from 'node:child_process'
import {server} from './server.js'
const child=spawn('ollama',['serve'],{env:{...process.env,OLLAMA_HOST:'127.0.0.1:11435',OLLAMA_NO_CLOUD:'1'},stdio:'inherit',windowsHide:true})
let host,stopping=false
function stop(code=0){if(stopping)return;stopping=true;child.kill();host?.close();process.exitCode=code}
child.on('error',e=>{console.error('Could not start Ollama. Install Ollama or check PATH.',e.message);stop(1)})
child.on('exit',code=>{if(!stopping){console.error('Private Ollama process stopped. Check whether port 11435 is already in use.');stop(code||1)}})
host=server({localAI:true,remoteDaily:true})
host.on('error',e=>{console.error(e.message);stop(1)})
host.listen(Number(process.env.PORT||8080),'127.0.0.1',()=>console.log('Sabi local tutor: http://127.0.0.1:'+host.address().port+'/#local'))
process.on('SIGINT',()=>stop())
process.on('SIGTERM',()=>stop())
