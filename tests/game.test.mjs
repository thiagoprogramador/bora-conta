import test from 'node:test';
import assert from 'node:assert/strict';
import {generateQuestion, levelOf, multiplier, adjustTime, scoreFor, mergeScore, normalizeInitials, nameScore} from '../src/game.ts';
test('progression, combo and capped timer',()=>{
 assert.equal(levelOf(0),1);assert.equal(levelOf(10),2);assert.equal(multiplier(5),2);assert.equal(multiplier(30),10);
 assert.equal(adjustTime(59000,true,1),60000);assert.equal(adjustTime(3000,false,1),0);assert.equal(adjustTime(10000,true,50),16000);assert.equal(scoreFor(1,5),200);
});
test('questions contain exactly 4 unique choices and one valid answer, all levels',()=>{
 for(let level=1;level<=75;level++)for(let i=0;i<100;i++){const q=generateQuestion(level);assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.equal(q.choices.filter(v=>v===q.answer).length,1);assert.ok(Number.isInteger(q.answer));assert.ok(q.topic);}
});
test('local score never decreases record',()=>{assert.deepEqual(mergeScore({best:200,last:200},100),{best:200,last:100});assert.deepEqual(mergeScore({best:200,last:100},300),{best:300,last:300});});

test('arcade initials stay with the last score and only change the record on a new high score',()=>{
 assert.equal(normalizeInitials('a1b-cd'),'ABC');
 assert.deepEqual(nameScore({best:100,last:100},'AB'),{best:100,last:100});
 const record=nameScore({best:100,last:100},'ABC');
 assert.deepEqual(record,{best:100,last:100,bestInitials:'ABC',lastInitials:'ABC'});
 assert.deepEqual(nameScore(mergeScore(record,80),'XYZ'),{best:100,last:80,bestInitials:'ABC',lastInitials:'XYZ'});
 assert.deepEqual(nameScore(mergeScore(record,100),'XYZ'),{best:100,last:100,bestInitials:'ABC',lastInitials:'XYZ'});
 assert.deepEqual(nameScore(mergeScore(record,200),'XYZ'),{best:200,last:200,bestInitials:'XYZ',lastInitials:'XYZ'});
 assert.deepEqual(mergeScore(record,0),{best:100,last:0,bestInitials:'ABC'});
});
