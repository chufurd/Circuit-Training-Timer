import test from 'node:test';import assert from 'node:assert/strict';import {buildPlan,durationOf,positionAt,formatTime} from '../timer.js';
const ex=[{name:'Push-ups',duration:40,rest:20},{name:'Squats',duration:30,rest:10}];
test('rounds, preparation and no final rest',()=>{const plan=buildPlan(ex,2,5);assert.equal(plan.length,8);assert.equal(durationOf(plan),195);assert.equal(plan.at(-1).type,'work')});
test('zero rest and prep are omitted',()=>{assert.equal(buildPlan([{name:'A',duration:5,rest:0}],3,0).length,3)});
test('elapsed time crosses phases exactly',()=>{let p=buildPlan(ex,1,5);assert.equal(positionAt(p,5).step.name,'Push-ups');assert.equal(positionAt(p,45).step.type,'rest');assert.equal(positionAt(p,65).remaining,30);assert.equal(positionAt(p,95).done,true)});
test('invalid workouts rejected',()=>{assert.throws(()=>buildPlan([]));assert.throws(()=>buildPlan([{name:'',duration:2,rest:0}]));assert.throws(()=>buildPlan(ex,0));assert.throws(()=>buildPlan(ex,1,-1))});
test('time formatting rounds up',()=>{assert.equal(formatTime(61.1),'01:02');assert.equal(formatTime(-4),'00:00')});
