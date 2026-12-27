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
