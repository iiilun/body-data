import test from 'node:test';
import assert from 'node:assert/strict';
import {words} from '../dist/src/catalogue.js';
import {sceneWords} from '../dist/src/scene-copy.js';
import {poseInstructions,handAlignmentHints,handAlignmentTitles} from '../dist/src/onboarding-copy.js';
import {REFERENCE_LABELS,TOPIC_PATHS,FACE_STROKE} from '../dist/src/cube-art.js';
import {BREATHE_HAND_PATH,paintHuman,paintBreatheGuide} from '../dist/src/human-guide.js';

test('BREATHE has complete seven-language menu, movement, hand-only alignment and data definitions',()=>{
 for(const language of ['en','es','fr','zh','ja','ko','ar']){
  for(const value of [words[language].breathe,words[language].breatheTopic,sceneWords[language].breatheAction,sceneWords[language].breatheNote,sceneWords[language].breatheDefinition,poseInstructions[language].breathe,handAlignmentHints[language],handAlignmentTitles[language]])assert.ok(typeof value==='string'&&value.length>1,language);
 }
 assert.equal(REFERENCE_LABELS.breathe,'BREATHE');assert.equal(FACE_STROKE,20);assert.ok(TOPIC_PATHS.breathe.includes('C'));assert.ok(!TOPIC_PATHS.breathe.includes('Z'));
});
test('the BREATHE guide draws three complete flowing hand outlines without any filled body',()=>{
 const calls={starts:0,closes:0,strokes:0,lines:0,curves:0},ctx={save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){calls.starts++;},moveTo(){},lineTo(){calls.lines++;},bezierCurveTo(){calls.curves++;},closePath(){calls.closes++;},stroke(){calls.strokes++;}};
 paintBreatheGuide(ctx,1,{color:'#fff'});assert.equal(calls.starts,3);assert.equal(calls.closes,3);assert.equal(calls.strokes,3);assert.ok(calls.curves>30&&calls.lines>10);assert.equal(ctx.strokeStyle,'#fff');
 assert.ok(BREATHE_HAND_PATH.every(([, ...values])=>values.every(Number.isFinite)));
 calls.starts=calls.closes=calls.strokes=0;paintHuman(ctx,'breathe',2,{color:'#111'});assert.equal(calls.strokes,3);assert.equal(calls.starts,3);assert.equal(calls.closes,3);assert.equal(ctx.strokeStyle,'#111');
});
