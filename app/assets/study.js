(function(){
'use strict';
const data=window.STUDY_DATA||{topics:[]};
const topics=data.topics.filter(t=>t.questions&&t.questions.length);
const $=id=>document.getElementById(id);
const state={topic:0,question:0,section:0,search:'',revealed:false,diagram:false};
function applyHash(){const m=location.hash.match(/^#\/([^/]+)\/(\d+)/);if(!m)return false;const ti=topics.findIndex(t=>t.id===decodeURIComponent(m[1]));if(ti<0)return false;state.topic=ti;state.question=Math.max(0,Math.min(topics[ti].questions.length-1,parseInt(m[2],10)-1));return true}
applyHash();
const storeKey='interview-lab-progress-v1';
let progress=JSON.parse(localStorage.getItem(storeKey)||'{}');
function save(){localStorage.setItem(storeKey,JSON.stringify(progress))}
function key(t,q){return t.id+'::'+q.question}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function inline(s){
 s=esc(s);
 s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
 s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
 s=s.replace(/\*([^*]+)\*/g,'<em>$1</em>');
 s=s.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,'<a href="$2" target="_blank" rel="noreferrer">$1</a>');
 return s;
}
function tableRow(line){return line.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim())}
function renderMarkdown(md){
 const lines=String(md||'').split(/\r?\n/);let out='',i=0;
 while(i<lines.length){
  const line=lines[i];
  if(!line.trim()){i++;continue}
  if(line.startsWith('```')){
   const lang=line.slice(3).trim();let code=[];i++;
   while(i<lines.length&&!lines[i].startsWith('```')){code.push(lines[i]);i++}
   i++;
   if(lang==='mermaid')out+='<div class="mermaid-note">Mermaid source retained from canonical notes. Use the Archify artifact for the interactive visual.</div>';
   out+='<pre><code>'+esc(code.join('\n'))+'</code></pre>';continue
  }
  if(/^###\s+/.test(line)){out+='<h3>'+inline(line.replace(/^###\s+/,''))+'</h3>';i++;continue}
  if(/^##\s+/.test(line)){out+='<h3>'+inline(line.replace(/^##\s+/,''))+'</h3>';i++;continue}
  if(line.trim().startsWith('|')&&lines[i+1]&&/^\|?\s*:?-{2,}/.test(lines[i+1])){
   const head=tableRow(line);i+=2;const rows=[];
   while(i<lines.length&&lines[i].trim().startsWith('|')){rows.push(tableRow(lines[i]));i++}
   out+='<table><thead><tr>'+head.map(x=>'<th>'+inline(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+inline(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';continue
  }
  if(/^\s*[-*]\s+/.test(line)){
   out+='<ul>';while(i<lines.length&&/^\s*[-*]\s+/.test(lines[i])){out+='<li>'+inline(lines[i].replace(/^\s*[-*]\s+/,''))+'</li>';i++}out+='</ul>';continue
  }
  if(/^\s*\d+\.\s+/.test(line)){
   out+='<ol>';while(i<lines.length&&/^\s*\d+\.\s+/.test(lines[i])){out+='<li>'+inline(lines[i].replace(/^\s*\d+\.\s+/,''))+'</li>';i++}out+='</ol>';continue
  }
  if(/^>\s?/.test(line)){let qs=[];while(i<lines.length&&/^>\s?/.test(lines[i])){qs.push(lines[i].replace(/^>\s?/,''));i++}out+='<blockquote><p>'+inline(qs.join(' '))+'</p></blockquote>';continue}
  if(/^---\s*$/.test(line)){i++;continue}
  let para=[];while(i<lines.length&&lines[i].trim()&&!/^(```|###|##|\s*[-*]\s+|\s*\d+\.\s+|---|\|)/.test(lines[i])){para.push(lines[i]);i++}
  if(para.length)out+='<p>'+inline(para.join(' '))+'</p>';
 }
 return out;
}
function counts(t){const done=t.questions.filter(q=>progress[key(t,q)]).length;return{done,total:t.questions.length}}
function filtered(){const q=state.search.toLowerCase();if(!q)return topics.map((t,i)=>[t,i]);return topics.map((t,i)=>[t,i]).filter(([t])=>t.title.toLowerCase().includes(q)||t.summary.toLowerCase().includes(q)||t.questions.some(x=>x.question.toLowerCase().includes(q)||x.answer.toLowerCase().includes(q)))}
function renderChapters(){
 const el=$('chapterList');el.innerHTML='';
 for(const [t,idx] of filtered()){
  const c=counts(t),b=document.createElement('button');b.className='chapter'+(idx===state.topic?' active':'');
  b.innerHTML='<span class="chapter-title">'+esc(t.title)+'</span><span class="progress-pill">'+c.done+'/'+c.total+'</span><span class="chapter-meta">'+esc(t.summary)+'</span>';
  b.onclick=()=>{state.topic=idx;state.question=0;state.section=0;state.revealed=false;state.diagram=false;renderAll()};el.appendChild(b)
 }
}
function firstMatchingQuestion(t){
 if(!state.search)return 0;const q=state.search.toLowerCase();const n=t.questions.findIndex(x=>x.question.toLowerCase().includes(q)||x.answer.toLowerCase().includes(q));return n>=0?n:0
}
function renderLessons(){
 const t=topics[state.topic],el=$('lessonList');el.innerHTML='';
 const q=state.search.toLowerCase();
 t.questions.forEach((item,i)=>{
  if(q&&!item.question.toLowerCase().includes(q)&&!item.answer.toLowerCase().includes(q)&&!t.title.toLowerCase().includes(q))return;
  const b=document.createElement('button');const done=progress[key(t,item)];
  b.className='lesson'+(i===state.question?' active':'')+(done?' done':'');
  b.innerHTML='<span class="num">'+String(i+1).padStart(2,'0')+'</span><span class="q">'+esc(item.question)+'</span><span class="done">✓</span>';
  b.onclick=()=>{state.question=i;state.revealed=false;renderQuestion()};el.appendChild(b)
 });
 const c=counts(t);$('lessonProgress').textContent=c.done+'/'+c.total+' complete';
}
function renderQuestion(){
 const t=topics[state.topic];if(!t)return;
 if(state.question>=t.questions.length)state.question=0;
 const q=t.questions[state.question];if(!q)return;
 $('topicTitle').textContent=t.title;$('topicSummary').textContent=t.summary;$('eyebrow').textContent=(t.category==='ai'?'AI track':'Core track')+' · '+t.id.replaceAll('-',' ');
 $('sourceLink').href=t.sourcePath;
 const total=topics.reduce((a,x)=>a+x.questions.length,0),done=topics.reduce((a,x)=>a+counts(x).done,0);
 $('stats').innerHTML='<span class="stat"><b>'+total+'</b> interview questions</span><span class="stat"><b>'+t.sections.length+'</b> deep-dive sections</span><span class="stat"><b>'+done+'</b> completed overall</span>';
 $('questionKicker').textContent='Question '+(state.question+1)+' of '+t.questions.length;
 $('questionTitle').textContent=q.question;
 $('answerText').innerHTML=inline(q.answer);
 $('questionRefs').innerHTML=q.references.map(r=>r.url?'<a class="ref" target="_blank" rel="noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>':'<span class="ref">'+esc(r.label)+'</span>').join('');
 $('answerBox').classList.toggle('hidden-answer',!state.revealed);
 $('revealBtn').textContent=state.revealed?'Hide answer':'Reveal answer';
 const qdone=progress[key(t,q)];$('markBtn').textContent=qdone?'Completed ✓':'Mark complete';
 history.replaceState(null,'','#/'+encodeURIComponent(t.id)+'/'+(state.question+1));
 renderLessons();renderDetails();renderDiagram();
}
function renderDetails(){
 const t=topics[state.topic];if(!t.sections.length){$('detailTabs').innerHTML='';$('detailBody').innerHTML='<div class="empty">No detailed sections were parsed for this topic.</div>';return}
 if(state.section>=t.sections.length)state.section=0;
 $('detailTabs').innerHTML='';
 t.sections.forEach((s,i)=>{const b=document.createElement('button');b.className='tab'+(i===state.section?' active':'');b.textContent=s.title;b.onclick=()=>{state.section=i;renderDetails()};$('detailTabs').appendChild(b)});
 const s=t.sections[state.section];
 $('detailBody').innerHTML='<h3>'+esc(s.title)+'</h3>'+renderMarkdown(s.body);
}
function renderDiagram(){
 const t=topics[state.topic],drawer=$('diagramDrawer');
 drawer.hidden=!state.diagram;
 if(state.diagram&&t.diagram){$('diagramFrame').src=t.diagram;$('diagramLink').href=t.diagram}
 $('diagramBtn').textContent=state.diagram?'Hide diagram':'Diagram';
}
function renderAll(){renderChapters();state.question=firstMatchingQuestion(topics[state.topic]);renderQuestion()}
function toggleReveal(){state.revealed=!state.revealed;renderQuestion()}
function mark(){const t=topics[state.topic],q=t.questions[state.question],k=key(t,q);progress[k]=!progress[k];if(!progress[k])delete progress[k];save();renderChapters();renderQuestion()}
function move(delta){const t=topics[state.topic];state.question=(state.question+delta+t.questions.length)%t.questions.length;state.revealed=false;renderQuestion()}
$('revealBtn').onclick=toggleReveal;$('coverReveal').onclick=toggleReveal;$('markBtn').onclick=mark;
$('diagramBtn').onclick=()=>{state.diagram=!state.diagram;renderDiagram()};
$('search').oninput=e=>{state.search=e.target.value.trim();renderAll()};
$('themeToggle').onclick=()=>{const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'};
$('resetProgress').onclick=()=>{if(confirm('Reset all local study progress?')){progress={};save();renderChapters();renderQuestion()}};
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);if(e.key.toLowerCase()==='r')toggleReveal();if(e.key.toLowerCase()==='d'){state.diagram=!state.diagram;renderDiagram()}});
window.addEventListener('hashchange',()=>{if(applyHash()){state.revealed=false;renderAll()}});
if(!topics.length){document.querySelector('.main').innerHTML='<div class="empty">No study data found. Run tools/build_study_data.py.</div>'}else renderAll();
})();
