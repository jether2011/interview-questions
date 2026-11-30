(function(){
'use strict';
const data=window.STUDY_DATA||{topics:[]};
const topics=data.topics.filter(t=>t.questions&&t.questions.length);
const $=id=>document.getElementById(id);
const modes=['learn','practice','visual','review'];
const progressKey='interview-lab-progress-v1';
const statusKey='interview-lab-topic-status-v2';
let progress=JSON.parse(localStorage.getItem(progressKey)||'{}');
let topicStatus=JSON.parse(localStorage.getItem(statusKey)||'{}');
const state={view:'home',topic:0,mode:'learn',question:0,section:0,search:'',revealed:false};
function saveProgress(){localStorage.setItem(progressKey,JSON.stringify(progress))}
function saveStatus(){localStorage.setItem(statusKey,JSON.stringify(topicStatus))}
function key(t,q){return t.id+'::'+q.question}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function inline(s){s=esc(s);s=s.replace(/`([^`]+)`/g,'<code>$1</code>');s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');s=s.replace(/\*([^*]+)\*/g,'<em>$1</em>');s=s.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,'<a href="$2" target="_blank" rel="noreferrer">$1</a>');return s}
function row(line){return line.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim())}
function renderMarkdown(md){
 const lines=String(md||'').split(/\r?\n/);let out='',i=0;
 while(i<lines.length){
  const line=lines[i];
  if(!line.trim()){i++;continue}
  if(line.startsWith('```')){const lang=line.slice(3).trim();const code=[];i++;while(i<lines.length&&!lines[i].startsWith('```')){code.push(lines[i]);i++}i++;if(lang==='mermaid')out+='<blockquote>Mermaid source retained. Use the Visual model mode for the interactive Archify artifact.</blockquote>';out+='<pre><code>'+esc(code.join('\n'))+'</code></pre>';continue}
  if(/^###\s+/.test(line)){out+='<h3>'+inline(line.replace(/^###\s+/,''))+'</h3>';i++;continue}
  if(/^##\s+/.test(line)){out+='<h2>'+inline(line.replace(/^##\s+/,''))+'</h2>';i++;continue}
  if(/^>\s?/.test(line)){const qs=[];while(i<lines.length&&/^>\s?/.test(lines[i])){qs.push(lines[i].replace(/^>\s?/,''));i++}out+='<blockquote>'+inline(qs.join(' '))+'</blockquote>';continue}
  if(line.trim().startsWith('|')&&lines[i+1]&&/^\|?\s*:?-{2,}/.test(lines[i+1])){const head=row(line);i+=2;const rows=[];while(i<lines.length&&lines[i].trim().startsWith('|')){rows.push(row(lines[i]));i++}out+='<table><thead><tr>'+head.map(x=>'<th>'+inline(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+inline(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';continue}
  if(/^\s*[-*]\s+/.test(line)){out+='<ul>';while(i<lines.length&&/^\s*[-*]\s+/.test(lines[i])){out+='<li>'+inline(lines[i].replace(/^\s*[-*]\s+/,''))+'</li>';i++}out+='</ul>';continue}
  if(/^\s*\d+\.\s+/.test(line)){out+='<ol>';while(i<lines.length&&/^\s*\d+\.\s+/.test(lines[i])){out+='<li>'+inline(lines[i].replace(/^\s*\d+\.\s+/,''))+'</li>';i++}out+='</ol>';continue}
  if(/^---\s*$/.test(line)){i++;continue}
  const para=[];while(i<lines.length&&lines[i].trim()&&!/^(```|###|##|>|\s*[-*]\s+|\s*\d+\.\s+|---|\|)/.test(lines[i])){para.push(lines[i]);i++}
  if(para.length)out+='<p>'+inline(para.join(' '))+'</p>';
 }
 return out;
}
function counts(t){const done=t.questions.filter(q=>progress[key(t,q)]).length;return{done,total:t.questions.length,pct:t.questions.length?Math.round(done/t.questions.length*100):0}}
function effectiveStatus(t){const c=counts(t);return topicStatus[t.id]||(c.total&&c.done===c.total?'done':c.done?'learning':'')}
function filteredTopics(){const q=state.search.toLowerCase();return topics.map((t,i)=>({t,i})).filter(({t})=>!q||t.title.toLowerCase().includes(q)||t.summary.toLowerCase().includes(q)||t.questions.some(x=>x.question.toLowerCase().includes(q)||x.answer.toLowerCase().includes(q)||String(x.category||'').toLowerCase().includes(q)))}
function parseHash(){
 const parts=location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
 if(!parts.length){state.view='home';return}
 const ti=topics.findIndex(t=>t.id===parts[0]);if(ti<0){state.view='home';return}
 state.view='topic';state.topic=ti;state.mode='learn';
 if(parts[1]&&modes.includes(parts[1]))state.mode=parts[1];
 else if(parts[1]&&/^\d+$/.test(parts[1])){state.mode='practice';state.question=Math.max(0,parseInt(parts[1],10)-1)}
 if(parts[2]&&/^\d+$/.test(parts[2])){if(state.mode==='practice'||state.mode==='visual')state.question=Math.max(0,parseInt(parts[2],10)-1);if(state.mode==='learn')state.section=Math.max(0,parseInt(parts[2],10)-1)}
 clampState();
}
function clampState(){const t=topics[state.topic];if(!t)return;state.question=Math.max(0,Math.min(t.questions.length-1,state.question));state.section=Math.max(0,Math.min((t.sections.length||1)-1,state.section))}
function syncHash(){if(state.view==='home'){history.replaceState(null,'','#/');return}const t=topics[state.topic];let suffix='/'+encodeURIComponent(t.id)+'/'+state.mode;if(state.mode==='practice'||state.mode==='visual')suffix+='/'+(state.question+1);if(state.mode==='learn')suffix+='/'+(state.section+1);history.replaceState(null,'','#'+suffix)}
function groupName(t){return t.category==='ai'?'AI engineering':t.category==='design'?'System design':t.category==='company'?'Company interview prep':'Backend engineering'}
function renderRail(){
 const groups={};for(const {t,i} of filteredTopics()){(groups[groupName(t)] ||= []).push({t,i})}
 $('railGroups').innerHTML=Object.entries(groups).map(([name,items])=>'<section class="lx-rail-group"><h3>'+esc(name)+'</h3>'+items.map(({t,i})=>{const c=counts(t),st=effectiveStatus(t);return '<button class="lx-rail-item'+(state.view==='topic'&&i===state.topic?' active':'')+'" data-topic="'+i+'"><span class="lx-status-dot '+st+'"></span><span class="lx-rail-title">'+esc(t.title)+'</span><span class="lx-rail-count">'+c.done+'/'+c.total+'</span><span class="lx-mini-bar"><span style="width:'+c.pct+'%"></span></span></button>'}).join('')+'</section>').join('');
 document.querySelectorAll('.lx-rail-item').forEach(b=>b.onclick=()=>openTopic(+b.dataset.topic,'learn'));
}
function renderHome(){
 const totalQ=topics.reduce((a,t)=>a+t.questions.length,0),done=topics.reduce((a,t)=>a+counts(t).done,0),pct=totalQ?Math.round(done/totalQ*100):0;
 $('overallPercent').textContent=pct+'%';$('overallBar').style.width=pct+'%';$('overallText').textContent=done+' of '+totalQ+' questions completed';
 $('homeStats').innerHTML=[[topics.length,'interactive topics'],[totalQ,'interview questions'],[topics.reduce((a,t)=>a+t.sections.length,0),'deep-dive sections'],[topics.filter(t=>t.diagram).length,'Archify diagrams']].map(x=>'<div class="lx-metric"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('');
 const tracks=[['Backend engineering','Java, Kotlin, Spring, microservices, distributed systems, data, messaging, Kubernetes, and blockchain.'],['AI engineering','LLM systems, production AI, cost control, agentic engineering, and AI product architecture.'],['System design','A dedicated visual lab for progressive architecture scenarios and interview delivery.'],['Company interview prep','Food-delivery marketplace technical concepts and system design patterns reported or inferred from public iFood, Uber Eats, and DoorDash evidence.']];
 $('trackCards').innerHTML=tracks.map(([name,desc])=>{const items=topics.filter(t=>groupName(t)===name);const q=items.reduce((a,t)=>a+t.questions.length,0),d=items.reduce((a,t)=>a+counts(t).done,0),p=q?Math.round(d/q*100):0;return '<article class="lx-track-card"><h3>'+name+'</h3><p>'+desc+'</p><div class="lx-progress-track"><div style="width:'+p+'%"></div></div><div class="lx-track-meta"><span>'+items.length+' topics</span><span>'+p+'% complete</span></div></article>'}).join('');
 $('topicCards').innerHTML=filteredTopics().map(({t,i})=>{const c=counts(t),st=effectiveStatus(t);return '<article class="lx-topic-card" data-topic="'+i+'"><div class="lx-card-top"><span class="lx-badge '+t.category+'">'+esc(groupName(t))+'</span><span class="lx-rail-count">'+c.pct+'%</span></div><h3>'+esc(t.title)+'</h3><p>'+esc(t.summary)+'</p><div class="lx-topic-progress"><div class="lx-progress-track"><div style="width:'+c.pct+'%"></div></div><small><span>'+c.done+'/'+c.total+' questions</span><span>'+t.sections.length+' sections</span></small></div><div class="lx-topic-actions"><button class="lx-status-btn '+(st==='learning'?'active':'')+'" data-status="learning">Learning</button><button class="lx-status-btn '+(st==='done'?'active':'')+'" data-status="done">Done</button></div></article>'}).join('');
 document.querySelectorAll('.lx-topic-card').forEach(card=>{
  card.onclick=()=>openTopic(+card.dataset.topic,'learn');
  card.querySelectorAll('.lx-status-btn').forEach(btn=>btn.onclick=e=>{e.stopPropagation();const t=topics[+card.dataset.topic];topicStatus[t.id]=topicStatus[t.id]===btn.dataset.status?'':btn.dataset.status;if(!topicStatus[t.id])delete topicStatus[t.id];saveStatus();renderAll(false)});
 });
}
function openTopic(index,mode='learn'){state.view='topic';state.topic=index;state.mode=mode;state.question=0;state.section=0;state.revealed=false;clampState();renderAll()}
function renderTopic(){
 const t=topics[state.topic];clampState();
 $('topicKicker').textContent=groupName(t)+' · '+t.id.replaceAll('-',' ');
 $('topicTitle').textContent=t.title;$('topicSummary').textContent=t.summary;$('sourceLink').href=t.sourcePath;
 const st=effectiveStatus(t);$('topicStatusBtn').textContent=st==='done'?'Completed ✓':st==='learning'?'Learning · mark done':'Mark learning';
 document.querySelectorAll('.lx-modebar button').forEach(b=>b.classList.toggle('active',b.dataset.mode===state.mode));
 modes.forEach(m=>$('mode-'+m).hidden=m!==state.mode);
 renderLearn(t);renderPractice(t);renderVisual(t);renderReview(t);
}
function renderLearn(t){
 $('sectionNav').innerHTML=t.sections.map((s,i)=>'<button class="'+(i===state.section?'active':'')+'" data-section="'+i+'">'+String(i+1).padStart(2,'0')+' · '+esc(s.title)+'</button>').join('');
 $('sectionNav').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.section=+b.dataset.section;renderAll()});
 const s=t.sections[state.section];$('articleBody').innerHTML=s?'<h2>'+esc(s.title)+'</h2>'+renderMarkdown(s.body):'<p>No detailed sections found.</p>';
}
function renderPractice(t){
 const q=t.questions[state.question],c=counts(t);if(!q)return;
 $('practiceProgress').textContent=c.done+'/'+c.total+' complete';
 $('questionList').innerHTML=questionItemsHtml(t);
 $('questionList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.question=+b.dataset.question;state.revealed=false;renderAll()});
 $('questionKicker').textContent=(q.category&&q.category!=='General'?q.category+' · ':'')+'Question '+(state.question+1)+' of '+t.questions.length;
 $('questionTitle').textContent=q.question;$('answerText').textContent=q.answer;
 $('questionRefs').innerHTML=q.references.map(r=>r.url?'<a target="_blank" rel="noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>':'<span>'+esc(r.label)+'</span>').join('');
 $('answerBox').classList.toggle('hidden',!state.revealed);$('coverReveal').hidden=state.revealed;$('revealBtn').textContent=state.revealed?'Hide answer':'Reveal answer';
 $('markBtn').textContent=progress[key(t,q)]?'Completed ✓':'Mark complete';
}

function questionItemsHtml(t){
 const categories=[];for(const q of t.questions){const c=q.category||'General';if(!categories.includes(c))categories.push(c)}
 if(categories.length<2)return t.questions.map((item,i)=>questionButtonHtml(t,item,i)).join('');
 let out='';for(const c of categories){out+='<div class="lx-question-group">'+esc(c)+'</div>';t.questions.forEach((item,i)=>{if((item.category||'General')===c)out+=questionButtonHtml(t,item,i)})}
 return out;
}
function questionButtonHtml(t,item,i){return '<button class="lx-question-item '+(i===state.question?'active':'')+'" data-question="'+i+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span><span class="q">'+esc(item.question)+'</span><span class="done">'+(progress[key(t,item)]?'✓':'')+'</span></button>'}

function visualFor(t,q){const visuals=t.visuals||[];const id=(q&&q.visual)||'default';return visuals.find(v=>v.id===id)||visuals.find(v=>v.id==='default')||visuals[0]||{id:'default',title:t.title+' visual model',diagram:t.diagram,nodes:t.diagramNodes||[]}}
function focusLabel(visual,focus){const n=(visual.nodes||[]).find(x=>x.id===focus);return n?n.label:''}
function setDiagramFocus(frame,diagram,focus){const base=diagram.split('#')[0];const hash=focus?'focus='+encodeURIComponent(focus):'';const url=base+'?embed=1'+(hash?'#'+hash:'');if(frame.dataset.diagram!==diagram){frame.dataset.diagram=diagram;frame.dataset.focus=focus||'';frame.src=url;return}if(frame.dataset.focus===(focus||''))return;frame.dataset.focus=focus||'';if(!hash)return;try{frame.contentWindow.location.hash=hash}catch(_){frame.src=url}}
function renderVisual(t){
 const q=t.questions[state.question],visual=visualFor(t,q),focus=(q&&q.focus)||((visual.nodes||[])[0]||{}).id||'';
 $('visualTitle').textContent=visual.title||'Explore the system boundary';
 const label=focusLabel(visual,focus);
 $('visualCaption').textContent=q?'Focus for “'+q.question+'”'+(label?': '+label:''):'Choose a question focus and inspect the matching architectural component.';
 $('visualCount').textContent=t.questions.length+' questions';
 $('visualQuestionList').innerHTML=questionItemsHtml(t);
 $('visualQuestionList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.question=+b.dataset.question;renderAll()});
 const frame=$('diagramFrame');setDiagramFocus(frame,visual.diagram||t.diagram,focus);
 $('diagramLink').href=(visual.diagram||t.diagram)+(focus?'#focus='+encodeURIComponent(focus):'');
}
function renderReview(t){
 const incomplete=t.questions.map((q,i)=>({q,i})).filter(x=>!progress[key(t,x.q)]);
 const sectionNames=t.sections.slice(0,5).map(s=>s.title);
 $('reviewChecklist').innerHTML=sectionNames.map(s=>'<li>Explain “'+esc(s)+'” aloud in two minutes.</li>').join('')+'<li>Draw the complete architecture from memory.</li><li>Name one scaling trade-off, one failure mode, and one measurement signal.</li>';
 $('reviewQueue').innerHTML=incomplete.length?incomplete.slice(0,8).map(x=>'<div class="lx-queue-item"><span>'+esc(x.q.question)+'</span><button data-question="'+x.i+'">Practice →</button></div>').join(''):'<p>All questions in this topic are complete. Use spaced repetition tomorrow.</p>';
 $('reviewQueue').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.mode='practice';state.question=+b.dataset.question;state.revealed=false;renderAll()});
 const refs=[];const seen=new Set();for(const r of t.references||[]){if(r.url&&!seen.has(r.url)){seen.add(r.url);refs.push(r)}}
 $('topicReferences').innerHTML=refs.slice(0,14).map(r=>'<a target="_blank" rel="noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>').join('');
}
function renderAll(updateHash=true){
 $('homeView').hidden=state.view!=='home';$('topicView').hidden=state.view!=='topic';
 renderRail();if(state.view==='home')renderHome();else renderTopic();
 if(updateHash)syncHash();
}
function toggleReveal(){state.revealed=!state.revealed;renderAll()}
function markQuestion(){const t=topics[state.topic],q=t.questions[state.question],k=key(t,q);progress[k]=!progress[k];if(!progress[k])delete progress[k];saveProgress();renderAll()}
function moveQuestion(d){const t=topics[state.topic];state.question=(state.question+d+t.questions.length)%t.questions.length;state.revealed=false;renderAll()}
function moveSection(d){const t=topics[state.topic];state.section=(state.section+d+t.sections.length)%t.sections.length;renderAll()}
function continueTopic(){const learning=topics.findIndex(t=>effectiveStatus(t)==='learning'&&counts(t).done<counts(t).total);if(learning>=0)return learning;const incomplete=topics.findIndex(t=>counts(t).done<counts(t).total);return incomplete>=0?incomplete:0}
document.querySelectorAll('.lx-modebar button').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;renderAll()});
$('homeBtn').onclick=()=>{state.view='home';renderAll()};$('backBtn').onclick=()=>{state.view='home';renderAll()};
$('continueBtn').onclick=()=>openTopic(continueTopic(),'learn');$('startBtn').onclick=()=>openTopic(continueTopic(),'learn');
$('globalSearch').oninput=e=>{state.search=e.target.value.trim();if(state.view!=='home')renderRail();else renderAll(false)};
$('themeToggle').onclick=()=>{const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'};
$('topicStatusBtn').onclick=()=>{const t=topics[state.topic],st=effectiveStatus(t);topicStatus[t.id]=st==='learning'?'done':st==='done'?'':'learning';if(!topicStatus[t.id])delete topicStatus[t.id];saveStatus();renderAll()};
$('revealBtn').onclick=toggleReveal;$('coverReveal').onclick=toggleReveal;$('visualFocusBtn').onclick=()=>{state.mode='visual';renderAll()};$('markBtn').onclick=markQuestion;$('nextQuestion').onclick=()=>moveQuestion(1);$('prevQuestion').onclick=()=>moveQuestion(-1);
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='/'){e.preventDefault();$('globalSearch').focus();return}if(state.view!=='topic')return;if(e.key==='Escape'){state.view='home';renderAll();return}if(e.key==='ArrowRight'){state.mode==='practice'?moveQuestion(1):state.mode==='learn'?moveSection(1):null}if(e.key==='ArrowLeft'){state.mode==='practice'?moveQuestion(-1):state.mode==='learn'?moveSection(-1):null}if(e.key.toLowerCase()==='r'&&state.mode==='practice')toggleReveal();if(e.key.toLowerCase()==='d'&&state.mode==='practice')markQuestion();const modeIndex=parseInt(e.key,10)-1;if(modeIndex>=0&&modeIndex<modes.length){state.mode=modes[modeIndex];renderAll()}});
window.addEventListener('hashchange',()=>{parseHash();renderAll(false)});
parseHash();renderAll(false);syncHash();
})();
