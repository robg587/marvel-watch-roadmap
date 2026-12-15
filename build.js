// Builds the single-file page: src/app.html with src/engine.js inlined where the marker sits.
const fs=require('fs'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8');
let app=rd('app.html');const eng=rd('engine.js')+'\n'+rd('evalcases.js')+'\n'+rd('budget.js');
// the assistant and eval code run inside the app's block, where they can see its state
if(app.split('/*@AI*/').length!==2)throw new Error('AI marker not found once');
app=app.replace('/*@AI*/',rd('ai.js')+'\n'+rd('lab.js')+'\n'+rd('feedback.js'));
const mark='<script>\n{\nconst E=window.MCUE;';
if(app.split(mark).length!==2)throw new Error('engine marker not found once');
fs.writeFileSync(path.join(__dirname,'index.html'),app.replace(mark,'<script>\n'+eng.replace(/<\/script/gi,'<\\/script')+'\n</script>\n'+mark));
console.log('built index.html',fs.statSync(path.join(__dirname,'index.html')).size,'bytes');
