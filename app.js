import {buildPlan,formatTime,durationOf,positionAt} from './timer.js';
const $ = id => document.getElementById(id);
const presets = {
 circuit:{rounds:3,exercises:[['Kettlebell swings',40,20],['Push-ups',40,20],['Battle ropes',40,20]]},
 tabata:{rounds:8,exercises:[['Work interval',20,10]]},
 emom:{rounds:10,exercises:[['Exercise',40,20]]},
 amrap:{rounds:1,exercises:[['Complete as many rounds as possible',600,0]]}
};
const read=(key, fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{$('status').textContent='Local storage is unavailable.';return false}};
const make=(arr)=>arr.map(([name,duration,rest])=>({name,duration,rest,exerciseColor:'#d1f66a',restColor:'#8bc8e8'}));
let exercises=make(presets.circuit.exercises), saved=read('circuit-routines-v2',[]), history=read('circuit-history-v2',[]), sound=read('circuit-sound-v2',true), plan=[], mode='idle', elapsed=0, origin=0, lastIndex=-1, audioCtx;
if(!Array.isArray(saved))saved=[];if(!Array.isArray(history))history=[];
let activeName='Custom workout', activeDuration=0;
const clock=()=>performance.now()/1000;
const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='x';b.textContent=label;b.disabled=mode==='running'||mode==='paused';b.addEventListener('click',fn);return b;};
function settings(){return {rounds:Number($('rounds').value),prep:Number($('prep').value),exercises};}
function currentPlan(){const s=settings();return buildPlan(s.exercises,s.rounds,s.prep)}
function renderBuilder(){
 const ul=$('exercises');ul.replaceChildren();
 exercises.forEach((e,i)=>{
 const li=document.createElement('li');li.className='exercise';
 const dot=document.createElement('span');dot.className='dot';dot.style.background=e.exerciseColor;
 const content=document.createElement('span');content.className='ex-text';
 const name=document.createElement('strong');name.textContent=e.name;
 const detail=document.createElement('small');detail.textContent=e.duration+'s work · '+e.rest+'s rest';content.append(name,detail);
 const up=button('↑',()=>{if(i>0){[exercises[i-1],exercises[i]]=[exercises[i],exercises[i-1]];renderBuilder();preview()}});up.setAttribute('aria-label','Move '+e.name+' up');up.disabled=up.disabled||i===0;
 const down=button('↓',()=>{if(i<exercises.length-1){[exercises[i+1],exercises[i]]=[exercises[i],exercises[i+1]];renderBuilder();preview()}});down.setAttribute('aria-label','Move '+e.name+' down');down.disabled=down.disabled||i===exercises.length-1;
 const remove=button('×',()=>{exercises.splice(i,1);renderBuilder();preview()});remove.setAttribute('aria-label','Remove '+e.name);
 li.append(dot,content,up,down,remove);ul.append(li);
 });
 try{$('total').textContent=formatTime(durationOf(currentPlan()))}catch{$('total').textContent='—'}
}
function renderSaved(){const box=$('saved');const selected=box.value;box.replaceChildren(new Option('Choose a saved routine',''));saved.forEach((r,i)=>box.add(new Option(r.name,String(i))));if([...box.options].some(o=>o.value===selected))box.value=selected}
function renderHistory(){
 const ul=$('history');ul.replaceChildren();
 if(!history.length){const li=document.createElement('li');li.textContent='Your completed workouts will appear here.';ul.append(li)}
 history.slice(0,8).forEach(item=>{const li=document.createElement('li'),n=document.createElement('strong'),d=document.createElement('span');n.textContent=item.name;d.textContent=formatTime(item.duration)+' · '+new Date(item.date).toLocaleDateString();li.append(n,d);ul.append(li)});
}
function lockBuilder(){const locked=mode==='running'||mode==='paused';document.querySelectorAll('.builder input,.builder select,.builder button').forEach(e=>e.disabled=locked);renderBuilder()}
function preview(){
 if(mode!=='idle')return;
 let p=[];try{p=currentPlan()}catch{}
 $('phase').textContent='READY';$('activity').textContent='Get ready';$('timer').textContent=formatTime(p[0]?.duration??0);$('next').textContent=p.find(s=>s.type==='work')?.name??'Add an exercise';$('round-label').textContent='Round —';$('dial').style.setProperty('--progress','0deg');$('dial').style.setProperty('--accent','#d1f66a');$('total').textContent=p.length?formatTime(durationOf(p)):'—';$('start').disabled=!p.length;
}
function beep(freq=660){if(!sound||!audioCtx)return;try{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.15,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.22);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.23)}catch{}}
function unlockAudio(){try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume()}catch{}}
function soundUI(){$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',sound)}
$('sound').onclick=()=>{sound=!sound;write('circuit-sound-v2',sound);soundUI();if(sound){unlockAudio();beep()}};
function start(){
 unlockAudio();
 if(mode==='running'){elapsed=clock()-origin;mode='paused';$('start').textContent='Resume';$('status').textContent='Paused';return}
 if(mode==='paused'){origin=clock()-elapsed;mode='running';$('start').textContent='Pause';$('status').textContent='';return}
 try{plan=currentPlan()}catch(e){$('status').textContent=e.message;return}
 activeName=$('routine-name').value.trim()||'Custom workout';activeDuration=durationOf(plan);
 mode='running';elapsed=0;origin=clock();lastIndex=-1;$('start').textContent='Pause';$('skip').disabled=false;$('status').textContent='';lockBuilder();tick();
}
function finish(){mode='done';$('phase').textContent='COMPLETE';$('activity').textContent='Workout complete';$('timer').textContent='00:00';$('next').textContent='—';$('dial').style.setProperty('--progress','360deg');$('status').textContent='Workout complete.';$('start').textContent='Start again';$('skip').disabled=true;beep(880);history.unshift({name:activeName,duration:activeDuration,date:new Date().toISOString()});history=history.slice(0,100);write('circuit-history-v2',history);renderHistory();lockBuilder()}
function tick(){if(mode!=='running'&&mode!=='paused')return;if(mode==='running')elapsed=clock()-origin;const at=positionAt(plan,elapsed);if(at.done){finish();return}const s=at.step;if(at.index!==lastIndex){beep(s.type==='rest'?440:660);lastIndex=at.index}
 $('phase').textContent=s.type==='work'?'WORK':s.type==='prep'?'PREPARE':'RECOVER';$('activity').textContent=s.name;$('timer').textContent=formatTime(at.remaining);$('round-label').textContent=s.round?'Round '+s.round+' / '+settings().rounds:'Prepare';$('next').textContent=plan[at.index+1]?.name??'Finish';$('dial').style.setProperty('--accent',s.color);$('dial').style.setProperty('--progress',(360*(1-at.remaining/s.duration))+'deg');
}
function reset(){mode='idle';elapsed=0;origin=0;lastIndex=-1;$('status').textContent='';$('start').textContent='Start workout';$('skip').disabled=true;lockBuilder();preview()}
function skip(){if(!['running','paused'].includes(mode))return;const p=positionAt(plan,mode==='running'?clock()-origin:elapsed);if(p.done)return;elapsed=durationOf(plan.slice(0,p.index+1));origin=clock()-elapsed;tick()}
$('start').onclick=start;$('reset').onclick=reset;$('skip').onclick=skip;setInterval(tick,100);
document.querySelectorAll('.preset').forEach(b=>b.onclick=()=>{const p=presets[b.dataset.preset];exercises=make(p.exercises);$('rounds').value=p.rounds;$('routine-name').value=b.textContent;reset()});
$('add-form').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim();if(!name)return;exercises.push({name,duration:Number($('work').value),rest:Number($('rest').value),exerciseColor:$('work-color').value,restColor:$('rest-color').value});$('name').value='';reset()};
['rounds','prep'].forEach(id=>$(id).addEventListener('input',()=>{renderBuilder();preview()}));
$('save').onclick=()=>{try{currentPlan();const name=$('routine-name').value.trim();if(!name)throw new Error('Enter a routine name first');const existing=saved.findIndex(r=>r.name===name);const routine={name,...settings(),exercises:structuredClone(exercises)};if(existing>=0)saved[existing]=routine;else saved.push(routine);if(write('circuit-routines-v2',saved))$('status').textContent='Routine saved on this device.';renderSaved()}catch(e){$('status').textContent=e.message}};
$('load').onclick=()=>{if($('saved').value==='')return;const r=saved[Number($('saved').value)];if(!r)return;exercises=structuredClone(r.exercises);$('rounds').value=r.rounds;$('prep').value=r.prep;$('routine-name').value=r.name;reset();$('status').textContent='Routine loaded.'};
$('delete').onclick=()=>{if($('saved').value==='')return;saved.splice(Number($('saved').value),1);write('circuit-routines-v2',saved);renderSaved();$('status').textContent='Routine deleted.'};
renderBuilder();renderSaved();renderHistory();soundUI();preview();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
