export const formatTime = seconds => {
  const s = Math.max(0, Math.ceil(seconds));
  return [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
};
export function buildPlan(exercises, rounds = 1, prep = 5) {
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 50) throw new Error('Rounds must be between 1 and 50');
  if (!Number.isInteger(prep) || prep < 0 || prep > 60) throw new Error('Preparation must be 0–60 seconds');
  if (!Array.isArray(exercises) || !exercises.length) throw new Error('Add an exercise first');
  const steps = [];
  if (prep) steps.push({name:'Get ready', duration:prep, type:'prep', round:0, color:'#f4be65'});
  for(let round=1; round<=rounds; round++) {
    exercises.forEach((ex, i) => {
      if (!ex.name?.trim() || !Number.isInteger(ex.duration) || ex.duration < 1 || ex.duration > 3600 || !Number.isInteger(ex.rest) || ex.rest < 0 || ex.rest > 3600) throw new Error('Invalid exercise');
      steps.push({name:ex.name.trim(), duration:ex.duration,type:'work',round,color:ex.exerciseColor || '#d1f66a'});
      if (ex.rest > 0 && (round < rounds || i < exercises.length-1)) steps.push({name:'Rest',duration:ex.rest,type:'rest',round,color:ex.restColor || '#8bc8e8'});
    });
  }
  return steps;
}
export const durationOf = steps => steps.reduce((sum,s) => sum+s.duration,0);
export function positionAt(steps, elapsed) {
  let time=Math.max(0,elapsed);
  for(let i=0;i<steps.length;i++){
    if (time < steps[i].duration) return {index:i,step:steps[i],remaining:steps[i].duration-time,done:false};
    time-=steps[i].duration;
  }
  return {index:steps.length,step:null,remaining:0,done:true};
}

// Count only elapsed work phases, not preparation or recovery.
export function workTimeAt(steps, elapsed) {
  let time=Math.max(0,elapsed), work=0;
  for(const s of steps){
    const used=Math.min(time,s.duration);
    if(s.type==='work')work+=used;
    time-=used;
    if(time<=0)break;
  }
  return work;
}
const hex = v => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
export function validateRoutine(r){
  if(!r||typeof r!=='object'||typeof r.name!=='string'||!r.name.trim()||r.name.trim().length>80)throw new Error('Each routine needs a name (1–80 characters).');
  if(!Array.isArray(r.exercises)||r.exercises.length>100)throw new Error('Each routine must have 1–100 exercises.');
  const exercises=r.exercises.map(e=>{
    if(!e||typeof e.name!=='string'||!e.name.trim()||e.name.trim().length>80)throw new Error('Invalid exercise name.');
    if(!hex(e.exerciseColor)||!hex(e.restColor))throw new Error('Invalid exercise color.');
    return {name:e.name.trim(),duration:e.duration,rest:e.rest,exerciseColor:e.exerciseColor,restColor:e.restColor};
  });
  buildPlan(exercises,r.rounds,r.prep);
  return {name:r.name.trim(),rounds:r.rounds,prep:r.prep,exercises};
}
export function parseRoutines(text){
  if(typeof text!=='string'||text.length>1000000)throw new Error('Routine file is too large.');
  let data;try{data=JSON.parse(text)}catch{throw new Error('Invalid JSON routine file.')}
  if(data?.format!=='circuit-routines'||data.version!==1||!Array.isArray(data.routines)||!data.routines.length||data.routines.length>100)throw new Error('Unsupported routine file.');
  return data.routines.map(validateRoutine);
}
export function mergeRoutines(existing,incoming){
  const result=existing.map(validateRoutine),used=new Set(result.map(r=>r.name.toLowerCase()));
  for(const r of incoming.map(validateRoutine)){
    if(result.length>=100)throw new Error('A maximum of 100 routines can be saved.');
    let name=r.name,n=2;
    while(used.has(name.toLowerCase())){
      const suffix=' ('+n+++')';name=r.name.slice(0,80-suffix.length)+suffix;
    }
    used.add(name.toLowerCase());result.push({...r,name});
  }
  return result;
}
export function summarizeHistory(history){
  return history.reduce((t,r)=>{
    if(!r||!Number.isFinite(r.duration)||r.duration<0)return t;
    t.sessions++;t.duration+=r.duration;
    if(Number.isFinite(r.workSeconds)&&r.workSeconds>=0){t.workSeconds+=r.workSeconds;t.measuredSessions++}
    return t;
  },{sessions:0,duration:0,workSeconds:0,measuredSessions:0});
}
