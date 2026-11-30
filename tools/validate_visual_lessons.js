#!/usr/bin/env node
/* Validates guided visual lesson metadata against generated topic visual node IDs. */
const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const errors=[];
const window={};
eval(fs.readFileSync(path.join(root,'app/assets/data.js'),'utf8'));
eval(fs.readFileSync(path.join(root,'app/assets/visual-lessons.js'),'utf8'));
const topics=window.STUDY_DATA?.topics||[];
const lessons=window.VISUAL_LESSONS||{};
for(const [topicId,lesson] of Object.entries(lessons)){
 const topic=topics.find(t=>t.id===topicId);
 if(!topic){errors.push(`${topicId}: lesson references missing topic`);continue}
 if(!lesson.thesis||lesson.thesis.length<80)errors.push(`${topicId}: missing meaningful thesis`);
 if(!Array.isArray(lesson.steps)||lesson.steps.length<4)errors.push(`${topicId}: needs at least four guided steps`);
 const visual=(topic.visuals||[]).find(v=>v.id==='default')||(topic.visuals||[])[0]||{};
 const nodeIds=new Set((visual.nodes||[]).map(n=>n.id));
 const seen=new Set();
 for(const [index,step] of (lesson.steps||[]).entries()){
  if(!step.id||seen.has(step.id))errors.push(`${topicId} step ${index+1}: missing or duplicate id`);
  seen.add(step.id);
  if(!step.title||!step.explanation||!step.interviewPrompt||!step.seniorNuance||!step.productionCheck)errors.push(`${topicId} step ${step.id||index+1}: incomplete learning fields`);
  if(!nodeIds.has(step.focus))errors.push(`${topicId} step ${step.id||index+1}: focus ${step.focus} missing from visual nodes`);
 }
 for(const name of lesson.canonicalSections||[]){
  if(!(topic.sections||[]).some(s=>s.title.toLowerCase().includes(String(name).toLowerCase())||String(name).toLowerCase().includes(s.title.toLowerCase())))errors.push(`${topicId}: canonical section not found: ${name}`);
 }
 if(lesson.media){
  for(const key of ['src','poster']){
   if(!lesson.media[key]||!fs.existsSync(path.join(root,'app',lesson.media[key])))errors.push(`${topicId}: missing media ${key} ${lesson.media[key]}`);
  }
 }
}
if(errors.length){
 console.error('VISUAL LESSON VALIDATION FAILED');
 for(const e of errors)console.error('-',e);
 process.exit(1);
}
console.log(`VISUAL LESSON VALIDATION PASSED: ${Object.keys(lessons).length} lesson definitions`);
