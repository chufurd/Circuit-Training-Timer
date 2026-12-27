import test from 'node:test';import assert from 'node:assert/strict';import {buildPlan,durationOf,positionAt,formatTime} from '../timer.js';
const ex=[{name:'Push-ups',duration:40,rest:20},{name:'Squats',duration:30,rest:10}];
test('rounds, preparation and no final rest',()=>{const plan=buildPlan(ex,2,5);assert.equal(plan.length,8);assert.equal(durationOf(plan),195);assert.equal(plan.at(-1).type,'work')});
test('zero rest and prep are omitted',()=>{assert.equal(buildPlan([{name:'A',duration:5,rest:0}],3,0).length,3)});
test('elapsed time crosses phases exactly',()=>{let p=buildPlan(ex,1,5);assert.equal(positionAt(p,5).step.name,'Push-ups');assert.equal(positionAt(p,45).step.type,'rest');assert.equal(positionAt(p,65).remaining,30);assert.equal(positionAt(p,95).done,true)});
test('invalid workouts rejected',()=>{assert.throws(()=>buildPlan([]));assert.throws(()=>buildPlan([{name:'',duration:2,rest:0}]));assert.throws(()=>buildPlan(ex,0));assert.throws(()=>buildPlan(ex,1,-1))});
test('time formatting rounds up',()=>{assert.equal(formatTime(61.1),'01:02');assert.equal(formatTime(-4),'00:00')});

import {workTimeAt,validateRoutine,parseRoutines,mergeRoutines,summarizeHistory} from '../timer.js';
const valid={name:'Strength',rounds:2,prep:5,exercises:[{name:'Squat',duration:30,rest:15,exerciseColor:'#d1f66a',restColor:'#8bc8e8'}]};
test('work time excludes preparation and rest',()=>{const plan=buildPlan(valid.exercises,2,5);assert.equal(workTimeAt(plan,4),0);assert.equal(workTimeAt(plan,40),30);assert.equal(workTimeAt(plan,60),40);assert.equal(workTimeAt(plan,200),60)});
test('routine export round-trip',()=>{const serialized=JSON.stringify({format:'circuit-routines',version:1,routines:[valid]});assert.deepEqual(parseRoutines(serialized),[valid]);assert.deepEqual(validateRoutine(valid),valid)});
test('invalid routine imports rejected',()=>{assert.throws(()=>parseRoutines('not json'));assert.throws(()=>parseRoutines('{"format":"other","version":1,"routines":[]}'));assert.throws(()=>validateRoutine({...valid,rounds:0}));assert.throws(()=>validateRoutine({...valid,exercises:[{...valid.exercises[0],exerciseColor:'bad'}]}))});
test('duplicate imports never overwrite existing routines',()=>{const merged=mergeRoutines([valid],[valid,valid]);assert.deepEqual(merged.map(r=>r.name),['Strength','Strength (2)','Strength (3)']);assert.equal(valid.name,'Strength')});
test('history aggregates measured work separately from legacy data',()=>{assert.deepEqual(summarizeHistory([{duration:95,workSeconds:60},{duration:100},{duration:-1}]),{sessions:2,duration:195,workSeconds:60,measuredSessions:1})});
