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
const reviewKey='jinterview-review-v1';
let reviews=JSON.parse(localStorage.getItem(reviewKey)||'{}');
let mockTimer=null,mockDeadline=0;
const state={view:'home',topic:0,mode:'learn',question:0,section:0,search:'',revealed:false,track:'Backend engineering',lessonStep:0,lessonTopic:'',lessonQuestion:-1};
const railKey='interview-lab-rail-collapsed-v1';
const storedRailCollapsed=localStorage.getItem(railKey);
let railCollapsed=storedRailCollapsed===null?window.matchMedia('(max-width: 760px)').matches:storedRailCollapsed==='1';
let visualZoom=1.2;
let panMode=true;
const visualLessonData=window.VISUAL_LESSONS||{};
let lessonPlaying=false;
let lessonTimer=null;
function saveProgress(){localStorage.setItem(progressKey,JSON.stringify(progress))}
function saveStatus(){localStorage.setItem(statusKey,JSON.stringify(topicStatus))}
function saveReviews(){localStorage.setItem(reviewKey,JSON.stringify(reviews))}
function reviewEntry(t,q){return reviews[key(t,q)]||null}
function allQuestionRefs(){
 const out=[];
 topics.forEach((t,ti)=>t.questions.forEach((q,i)=>{const entry=reviewEntry(t,q);out.push({t,ti,q,i,entry,due:entry?entry.due:0})}));
 return out;
}
function dueQuestionRefs(){const now=Date.now();return allQuestionRefs().filter(x=>x.entry&&x.due<=now).sort((a,b)=>a.due-b.due)}
function formatDue(ts){
 const diff=ts-Date.now();
 if(diff<=0)return 'due now';
 const mins=Math.round(diff/60000);
 if(mins<60)return 'in '+mins+'m';
 const hours=Math.round(mins/60);
 if(hours<48)return 'in '+hours+'h';
 return 'in '+Math.round(hours/24)+'d';
}
function scheduleReview(t,q,rating){
 const now=Date.now(),k=key(t,q),old=reviews[k]||{interval:0,reps:0,lapses:0};
 const day=24*60*60*1000;
 let interval;
 if(rating==='again')interval=10*60*1000;
 else if(rating==='hard')interval=old.interval?Math.round(old.interval*1.2):day;
 else if(rating==='easy')interval=old.interval?Math.round(old.interval*3):4*day;
 else interval=old.interval?Math.round(old.interval*2):2*day;
 reviews[k]={interval,due:now+interval,reps:(old.reps||0)+1,lapses:(old.lapses||0)+(rating==='again'?1:0),lastRating:rating,updatedAt:now};
 progress[k]=true;saveProgress();saveReviews();
}
function stopMock(){if(mockTimer)clearInterval(mockTimer);mockTimer=null;mockDeadline=0}
function updateMockButton(){
 const btn=$('mockBtn');if(!btn)return;
 if(!mockDeadline){btn.textContent='Mock 2:00';btn.classList.remove('active');return}
 const left=Math.max(0,mockDeadline-Date.now()),sec=Math.ceil(left/1000);
 btn.textContent='Mock '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');btn.classList.add('active');
}
function startMock(){
 stopMock();mockDeadline=Date.now()+120000;updateMockButton();
 mockTimer=setInterval(()=>{updateMockButton();if(Date.now()>=mockDeadline){stopMock();state.revealed=true;renderAll()}},500);
}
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
 if(parts[0]==='track'&&parts[1]){const track=TRACK_ORDER.find(x=>trackSlug(x)===parts[1]);if(track){state.view='roadmap';state.track=track;return}}
 const ti=topics.findIndex(t=>t.id===parts[0]);if(ti<0){state.view='home';return}
 state.view='topic';state.topic=ti;state.mode='learn';
 if(parts[1]&&modes.includes(parts[1]))state.mode=parts[1];
 else if(parts[1]&&/^\d+$/.test(parts[1])){state.mode='practice';state.question=Math.max(0,parseInt(parts[1],10)-1)}
 if(parts[2]&&/^\d+$/.test(parts[2])){if(state.mode==='practice'||state.mode==='visual')state.question=Math.max(0,parseInt(parts[2],10)-1);if(state.mode==='learn')state.section=Math.max(0,parseInt(parts[2],10)-1)}
 clampState();
}
function clampState(){const t=topics[state.topic];if(!t)return;state.question=Math.max(0,Math.min(t.questions.length-1,state.question));state.section=Math.max(0,Math.min((t.sections.length||1)-1,state.section))}
function syncHash(){if(state.view==='home'){history.replaceState(null,'','#/');return}if(state.view==='roadmap'){history.replaceState(null,'','#/track/'+trackSlug(state.track));return}const t=topics[state.topic];let suffix='/'+encodeURIComponent(t.id)+'/'+state.mode;if(state.mode==='practice'||state.mode==='visual')suffix+='/'+(state.question+1);if(state.mode==='learn')suffix+='/'+(state.section+1);history.replaceState(null,'','#'+suffix)}
function groupName(t){return t.category==='ai'?'AI engineering':t.category==='design'?'System design':t.category==='company'?'Company interview prep':'Backend engineering'}
const TRACK_ORDER=['Backend engineering','AI engineering','System design','Company interview prep'];
const TRACK_INFO={
 'Backend engineering':'Java, Kotlin, Spring, microservices, distributed systems, data, messaging, Kubernetes, and blockchain.',
 'AI engineering':'LLM systems, production AI, cost control, agentic engineering, and AI product architecture.',
 'System design':'A dedicated visual lab for progressive architecture scenarios and interview delivery.',
 'Company interview prep':'Food-delivery marketplace technical concepts and system design patterns reported or inferred from public iFood, Uber Eats, and DoorDash evidence.'
};
const ROADMAPS={
 'Backend engineering':[
  {title:'Language foundations',outcome:'Reason precisely about the JVM, object model, collections, and concurrency before framework magic.',nodes:[
   {label:'Java object model',desc:'Collections, exceptions, streams, and language behavior.',topic:'java-fundamentals'},
   {label:'Concurrency control',desc:'Memory model, race conditions, pools, virtual threads, and contention.',topic:'java-multithreading'},
   {label:'Kotlin production style',desc:'Null safety, coroutines, structured concurrency, and interop.',topic:'kotlin-language'}]},
  {title:'Application engineering',outcome:'Build testable services with explicit boundaries and operational discipline.',nodes:[
   {label:'Spring service design',desc:'DI, transactions, security, data access, testing, and deployment.',topic:'spring-boot'},
   {label:'Design trade-offs',desc:'SOLID and patterns as communication tools, not decoration.',topic:'design-patterns-solid'}]},
  {title:'Data and messaging',outcome:'Protect correctness before optimizing throughput.',nodes:[
   {label:'Database correctness',desc:'Indexes, transactions, isolation, replication, and caching.',topic:'database-caching'},
   {label:'Event-driven integration',desc:'Delivery semantics, ordering, outbox, schema evolution, and replay.',topic:'messaging-event-driven'}]},
  {title:'Distributed production',outcome:'Explain resilience, consistency, deployment, and scaling as trade-offs.',nodes:[
   {label:'Microservice boundaries',desc:'Gateway, discovery, sagas, CQRS, resilience, and observability.',topic:'microservices-patterns'},
   {label:'Distributed systems',desc:'Consensus, replication, consistency, and failure containment.',topic:'distributed-systems-architecture'},
   {label:'Kubernetes operations',desc:'Workloads, probes, resources, HPA, rollout, and debugging.',topic:'docker-kubernetes'}]},
  {title:'Specialized depth',outcome:'Add a differentiating domain without skipping production fundamentals.',nodes:[
   {label:'Blockchain integration',desc:'EVM transactions, gas, reverts, contract security, and tests.',topic:'solidity-blockchain'}]}
 ],
 'AI engineering':[
  {title:'AI foundations',outcome:'Understand model capabilities, adaptation, retrieval, agents, and evaluation.',nodes:[
   {label:'LLM system fundamentals',desc:'Tokens, adaptation, RAG, agents, reasoning, and evaluation.',topic:'ai-engineering-foundations'}]},
  {title:'Production architecture',outcome:'Turn a model demo into an observable, secure, operable product capability.',nodes:[
   {label:'Production AI systems',desc:'Serving, pipelines, evaluation, security, monitoring, and governance.',topic:'production-ai-systems'}]},
  {title:'Cost and control loops',outcome:'Make quality, latency, and token cost measurable engineering constraints.',nodes:[
   {label:'AI cost optimization',desc:'Telemetry, caching, routing, context control, and cost loops.',topic:'ai-cost-optimization'}]},
  {title:'Agentic delivery',outcome:'Use agents safely with memory, validation, isolation, and explicit verification.',nodes:[
   {label:'Agentic engineering',desc:'Skills, MCP, hooks, worktrees, validation, and parallel agents.',topic:'agentic-engineering-claude-code'},
   {label:'AI product capstone',desc:'Decompose and verify a YouTube-like AI product end to end.',topic:'ai-product-engineering-youtube'}]}
 ],
 'System design':[
  {title:'Interview framework',outcome:'Clarify requirements, estimate scale, and communicate before drawing.',nodes:[
   {label:'Design fundamentals',desc:'CAP/PACELC, scaling, caching, sharding, API design, and estimation.',topic:'system-design'}]},
  {title:'Scaling primitives',outcome:'Master the reusable building blocks before end-to-end designs.',nodes:[
   {label:'Scaling path',desc:'DNS, CDN, load balancing, stateless services, cache, and database scaling.',href:'system-design.html#/scaling-path/1'},
   {label:'Data placement',desc:'Replication, failover, sharding, consistent hashing, and unique IDs.',href:'system-design.html#/sharding-consistent-hashing/1'},
   {label:'Events and realtime',desc:'Queues, delivery semantics, WebSockets, fan-out, and observability.',href:'system-design.html#/message-queues-events/1'}]},
  {title:'End-to-end designs',outcome:'Compose primitives under latency, consistency, and operational constraints.',nodes:[
   {label:'URL shortener',desc:'Write/read paths, keys, cache, analytics, and abuse controls.',href:'system-design.html#/url-shortener/1'},
   {label:'Notification system',desc:'Priority queues, providers, retries, templates, and delivery status.',href:'system-design.html#/notification-system/1'},
   {label:'News feed',desc:'Fan-out, ranking, pagination, celebrities, freshness, and metrics.',href:'system-design.html#/news-feed/1'}]},
  {title:'Marketplace application',outcome:'Apply the framework to geo, real-time operations, payments, and optimization.',nodes:[
   {label:'Food delivery marketplace',desc:'Ordering, discovery, dispatch, ETA, tracking, payments, and reliability.',href:'system-design.html#/food-delivery-platform/1'}]}
 ],
 'Company interview prep':[
  {title:'Evidence and concepts',outcome:'Know what is publicly evidenced versus inferred before memorizing answers.',nodes:[
   {label:'Technical evidence',desc:'iFood process signals, backend concepts, data, messaging, cloud, APIs, and production depth.',topic:'food-delivery-technical-interview'}]},
  {title:'Marketplace architecture',outcome:'Build the ordering, discovery, dispatch, payment, and reliability mental model.',nodes:[
   {label:'System design evidence',desc:'Ordering, search, dispatch, ETA, tracking, payments, experimentation, and scale.',topic:'food-delivery-system-design'}]},
  {title:'Mock delivery',outcome:'Practice the live architecture review under time pressure.',nodes:[
   {label:'Guided food-delivery design',desc:'Draw and defend the progressive marketplace architecture.',href:'system-design.html#/food-delivery-platform/1'},
   {label:'Mixed recall rehearsal',desc:'Return to both question banks and answer without notes.',topic:'food-delivery-system-design',mode:'review'}]}
 ]
};
function trackSlug(name){return name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function topicById(id){return topics.findIndex(t=>t.id===id)}
function roadmapNodeProgress(node){if(!node.topic)return null;const i=topicById(node.topic);return i>=0?counts(topics[i]):null}
function openRoadmap(track){state.view='roadmap';state.track=track;renderAll()}
function openRoadmapNode(node){if(node.href){location.href=node.href;return}if(node.topic){const i=topicById(node.topic);if(i>=0)openTopic(i,node.mode||'learn')}}
function renderRail(){
 const groups={};for(const {t,i} of filteredTopics()){(groups[groupName(t)] ||= []).push({t,i})}
 $('railGroups').innerHTML=Object.entries(groups).map(([name,items])=>'<section class="lx-rail-group"><h3>'+esc(name)+'</h3>'+items.map(({t,i})=>{const c=counts(t),st=effectiveStatus(t);return '<button class="lx-rail-item'+(state.view==='topic'&&i===state.topic?' active':'')+'" data-topic="'+i+'"><span class="lx-status-dot '+st+'"></span><span class="lx-rail-title">'+esc(t.title)+'</span><span class="lx-rail-count">'+c.done+'/'+c.total+'</span><span class="lx-mini-bar"><span style="width:'+c.pct+'%"></span></span></button>'}).join('')+'</section>').join('');
 document.querySelectorAll('.lx-rail-item').forEach(b=>b.onclick=()=>openTopic(+b.dataset.topic,'learn'));
}
function renderHome(){
 const totalQ=topics.reduce((a,t)=>a+t.questions.length,0),done=topics.reduce((a,t)=>a+counts(t).done,0),pct=totalQ?Math.round(done/totalQ*100):0;
 $('overallPercent').textContent=pct+'%';$('overallBar').style.width=pct+'%';$('overallText').textContent=done+' of '+totalQ+' questions completed';
 const due=dueQuestionRefs(),scheduled=allQuestionRefs().filter(x=>x.entry).length;
 const next=topics[continueTopic()];
 $('homeOrientation').innerHTML=[
  {id:'continue',k:'Continue',v:next?next.title:'Start learning',p:'Resume the recommended next topic in dependency order.'},
  {id:'review',k:'Due recall',v:String(due.length),p:due.length?'Spaced-repetition questions are ready now.':'No scheduled recall is due right now.'},
  {id:'visual',k:'Visual lesson',v:'Food delivery',p:'Practice the guided architecture explanation pilot.'},
  {id:'design',k:'System Design Lab',v:'17 scenarios',p:'Whiteboard progressive architecture delivery.'}
 ].map(x=>'<button class="lx-orientation-card" data-action="'+x.id+'"><span class="lx-kicker">'+x.k+'</span><b>'+esc(x.v)+'</b><p>'+esc(x.p)+'</p></button>').join('');
 $('homeOrientation').querySelectorAll('button').forEach(b=>b.onclick=()=>{
  if(b.dataset.action==='continue')openTopic(continueTopic(),'learn');
  else if(b.dataset.action==='visual'){const i=topicById('food-delivery-system-design');openTopic(i>=0?i:continueTopic(),'visual')}
  else if(b.dataset.action==='design')location.href='system-design.html#/food-delivery-platform/1';
  else if(due.length)openTopic(due[0].ti,'practice',due[0].i);else openTopic(continueTopic(),'review');
 });
 $('homeStats').innerHTML=[[topics.length,'interactive topics'],[totalQ,'interview questions'],[topics.reduce((a,t)=>a+t.sections.length,0),'deep-dive sections'],[scheduled,'scheduled recall items']].map(x=>'<div class="lx-metric"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('');
 $('trackCards').innerHTML=TRACK_ORDER.map(name=>{const desc=TRACK_INFO[name];const items=topics.filter(t=>groupName(t)===name);const q=items.reduce((a,t)=>a+t.questions.length,0),d=items.reduce((a,t)=>a+counts(t).done,0),p=q?Math.round(d/q*100):0;return '<article class="lx-track-card" data-track="'+esc(name)+'"><span class="lx-kicker">Roadmap</span><h3>'+name+'</h3><p>'+desc+'</p><div class="lx-progress-track"><div style="width:'+p+'%"></div></div><div class="lx-track-meta"><span>'+items.length+' topics</span><span>'+p+'% complete</span></div><button class="lx-secondary lx-roadmap-open">Open guided roadmap →</button></article>'}).join('');
 document.querySelectorAll('.lx-track-card').forEach(card=>card.onclick=()=>openRoadmap(card.dataset.track));
 $('topicCards').innerHTML=filteredTopics().map(({t,i})=>{const c=counts(t),st=effectiveStatus(t);return '<article class="lx-topic-card" data-topic="'+i+'"><div class="lx-card-top"><span class="lx-badge '+t.category+'">'+esc(groupName(t))+'</span><span class="lx-rail-count">'+c.pct+'%</span></div><h3>'+esc(t.title)+'</h3><p>'+esc(t.summary)+'</p><div class="lx-topic-progress"><div class="lx-progress-track"><div style="width:'+c.pct+'%"></div></div><small><span>'+c.done+'/'+c.total+' questions</span><span>'+t.sections.length+' sections</span></small></div><div class="lx-topic-actions"><button class="lx-status-btn '+(st==='learning'?'active':'')+'" data-status="learning">Learning</button><button class="lx-status-btn '+(st==='done'?'active':'')+'" data-status="done">Done</button></div></article>'}).join('');
 document.querySelectorAll('.lx-topic-card').forEach(card=>{
  card.onclick=()=>openTopic(+card.dataset.topic,'learn');
  card.querySelectorAll('.lx-status-btn').forEach(btn=>btn.onclick=e=>{e.stopPropagation();const t=topics[+card.dataset.topic];topicStatus[t.id]=topicStatus[t.id]===btn.dataset.status?'':btn.dataset.status;if(!topicStatus[t.id])delete topicStatus[t.id];saveStatus();renderAll(false)});
 });
}
function openTopic(index,mode='learn',question=0){state.view='topic';state.topic=index;state.mode=mode;state.question=question;state.section=0;state.revealed=false;state.lessonTopic='';state.lessonQuestion=-1;state.lessonStep=0;clearLessonPlayback();stopMock();clampState();renderAll()}
function renderTopic(){
 const t=topics[state.topic];clampState();
 $('topicKicker').textContent=groupName(t)+' · '+t.id.replaceAll('-',' ');
 $('topicTitle').textContent=t.title;$('topicSummary').textContent=t.summary;$('sourceLink').href=t.sourcePath;
 const st=effectiveStatus(t);$('topicStatusBtn').textContent=st==='done'?'Completed ✓':st==='learning'?'Learning · mark done':'Mark learning';
 document.querySelectorAll('.lx-modebar button').forEach(b=>b.classList.toggle('active',b.dataset.mode===state.mode));
 modes.forEach(m=>$('mode-'+m).hidden=m!==state.mode);
 if(state.mode!=='visual')clearLessonPlayback();
 renderLearn(t);renderPractice(t);renderVisual(t);renderReview(t);
}
function renderLearn(t){
 $('sectionNav').innerHTML=t.sections.map((s,i)=>'<button class="'+(i===state.section?'active':'')+'" data-section="'+i+'">'+String(i+1).padStart(2,'0')+' · '+esc(s.title)+'</button>').join('');
 $('sectionNav').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.section=+b.dataset.section;renderAll()});
 const s=t.sections[state.section];$('articleBody').innerHTML=s?'<h2>'+esc(s.title)+'</h2>'+renderMarkdown(s.body):'<p>No detailed sections found.</p>';
}
function sentences(text){return String(text||'').split(/(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean)}
function nuanceCue(answer){
 const ss=sentences(answer),x=String(answer||'').toLowerCase();
 const hit=ss.find(y=>/\b(but|however|trade|risk|failure|duplicate|stale|consistency|latency|cost|ordering|fallback|backpressure|retry|security)\b/i.test(y));
 if(hit)return hit;
 if(/(^|[^a-z])(llm|rag|agents?|tokens?|embeddings?|models?|ai)([^a-z]|$)/.test(x))return 'The senior nuance is uncertainty: model quality, retrieval grounding, cost, and safety must be evaluated continuously because behavior is probabilistic.';
 if(/evm|solidity|gas|smart contract|blockchain|nonce|reentrancy/.test(x))return 'The senior nuance is irreversibility: reverts, finality, gas, nonce ordering, and upgradeability change the correctness model.';
 if(/food delivery|marketplace|restaurant|courier|dispatch|\beta\b|ordering|order state|delivery/.test(x))return 'The senior nuance is the state boundary: synchronous user-facing correctness must be separated from asynchronous acceptance, dispatch, tracking, payment, and cancellation handoffs.';
 if(/kafka|sqs|sns|queue|event|consumer|outbox|schema/.test(x))return 'The senior nuance is the delivery boundary: ordering, duplication, replay, and schema compatibility are usually more important than broker throughput.';
 if(/cache|redis|cdn/.test(x))return 'The senior nuance is invalidation: every hit-ratio win creates a freshness, stampede, or memory/eviction trade-off.';
 if(/index|query|database|transaction|isolation|sql/.test(x))return 'The senior nuance is the correctness boundary: indexes and isolation improve one access pattern while adding write amplification, lock interaction, or replication risk.';
 if(/kubernetes|docker|container|probe|hpa|deploy/.test(x))return 'The senior nuance is operational coupling: probes, resources, rollout order, and autoscaling signals can turn a correct service into an unstable production system.';
 if(/\b(auth|security|token|tokens|payment|payments|idempotency|idempotent|api)\b/.test(x))return 'The senior nuance is failure handling: retries, partial provider success, replay, and authorization boundaries must be explicit rather than implicit.';
 if(/thread|concurrent|race|lock|atomic|synchron|virtual thread/.test(x))return 'The senior nuance is the memory model: atomicity, visibility, ordering, and contention are separate failures that require different controls.';
 if(/spring|dependency injection|transactional|bean|aop/.test(x))return 'The senior nuance is the framework boundary: proxies, transaction propagation, lifecycle, and auto-configuration are powerful only when their invisible triggers are understood.';
 if(/hashmap|equals|hashcode/.test(x))return 'The senior nuance is the hash contract: equality, hash distribution, collisions, capacity, and resizing determine correctness before they determine constant-factor performance.';
 if(/exception|checked|unchecked/.test(x))return 'The senior nuance is the API contract: checked exceptions expose recoverable external conditions, while unchecked exceptions usually signal programming errors and should not become control flow.';
 if(/stream|flatmap|map\s*\(|parallel stream/.test(x))return 'The senior nuance is laziness and ordering: intermediate operations do not run until a terminal operation, and parallelism can make ordering, side effects, and shared-state costs dominate.';
 if(/inheritance|polymorphism|encapsulation|abstraction|interface|class/.test(x))return 'The senior nuance is composition versus inheritance: reuse is valuable only when substitutability, encapsulation, and coupling costs remain explicit.';
 if(/kotlin|coroutine|null safety|flow/.test(x))return 'The senior nuance is structured concurrency: null safety and coroutines help only when cancellation, dispatcher choice, exception propagation, and Java interop are explicit.';
 if(/collection|jvm|java/.test(x))return 'The senior nuance is the platform contract: object identity, collection behavior, exceptions, and JVM execution details are correct only when their contracts remain explicit.';
 if(/microservice|distributed|consensus|replication|(^|[^a-z])(cap|pacelc)([^a-z]|$)|scale|sharding/.test(x))return 'The senior nuance is partial failure: consistency, latency, availability, and operational complexity cannot all be maximized at once.';
 return ss[1]||'State the constraint that makes the simple answer insufficient, then explain which alternative you rejected.';
}
function productionCue(text){
 const x=String(text||'').toLowerCase();
 if(/food delivery|marketplace|restaurant|courier|dispatch|\beta\b|ordering|order state|delivery/.test(x))return 'Measure order-state correctness, restaurant acceptance latency, dispatch success, tracking freshness, payment authorization/capture failure, cancellation/refund behavior, and delivery completion.';
 if(/kafka|sqs|sns|queue|event|consumer|outbox|schema/.test(x))return 'Measure consumer lag, duplicate rate, DLQ rate, replay time, and end-to-end freshness.';
 if(/(^|[^a-z])(llm|rag|agents?|tokens?|embeddings?|models?|ai)([^a-z]|$)/.test(x))return 'Measure quality evaluation, groundedness, latency, token cost, fallback rate, and regression by release.';
 if(/evm|solidity|gas|smart contract|blockchain|nonce|reentrancy/.test(x))return 'Measure revert rate, gas variance, nonce/confirmation behavior, and contract-test coverage.';
 if(/\b(auth|security|token|tokens|payment|payments|idempotency|idempotent|api)\b/.test(x))return 'Measure unauthorized attempts, validation failures, retry duplicates, provider errors, and audited state transitions.';
 if(/hashmap|equals|hashcode|collection|exception|stream|inheritance|polymorphism|encapsulation|abstraction|jvm|java|kotlin|coroutine/.test(x))return 'Measure correctness with contract and regression tests; for concurrency or hot paths, also measure contention, allocation, latency, and race reproduction.';
 if(/cache|redis|cdn|index|query|database|transaction|isolation|sql/.test(x))return 'Measure execution-plan behavior, lock or pool saturation, cache hit ratio, stale reads, and write amplification.';
 if(/kubernetes|docker|container|probe|hpa|deploy/.test(x))return 'Measure readiness transitions, restarts, throttling, rollout failure, scaling delay, and downstream saturation.';
 if(/spring|bean|transactional|jpa|aop|dependency injection/.test(x))return 'Measure startup and bean-wiring failures, transaction rollback boundaries, query count, security denials, actuator health, and integration-test coverage.';
 if(/solid|design pattern|factory|strategy|observer|builder|singleton|specification/.test(x))return 'Measure whether the abstraction reduces change cost: cyclomatic complexity, coupling, testability, regression rate, and the cost of adding the next requirement.';
 if(/scale|latency|throughput|design|distributed|microservice|consensus|replication/.test(x))return 'Measure p95/p99 latency, saturation, error rate, bottleneck movement, degradation behavior, and business impact.';
 return 'Measure correctness first, then latency, errors, saturation, and one business-visible outcome.';
}
function sectionScore(t,q,s){
 const terms=String(q.question+' '+q.answer+' '+(q.category||'')).toLowerCase().match(/[a-z0-9]{4,}/g)||[];
 const hay=(s.title+' '+s.body).toLowerCase();let score=0;
 for(const term of new Set(terms))if(hay.includes(term))score+=term.length>6?3:1;
 return score;
}
function relatedSections(t,q){return t.sections.map((s,i)=>({s,i,score:sectionScore(t,q,s)})).filter(x=>x.score>=3).sort((a,b)=>b.score-a.score).slice(0,2)}
function renderAnswerDepth(t,q){
 const nuance=nuanceCue(q.answer),prod=productionCue(q.question+' '+q.answer+' '+(q.category||''));
 const rel=relatedSections(t,q);
 $('answerDepth').innerHTML='<div class="lx-depth-frame"><div><span class="lx-depth-label">Complete answer frame</span><ol class="lx-depth-list"><li><b>Senior nuance:</b> '+esc(nuance)+'</li><li><b>Production close:</b> '+esc(prod)+'</li></ol></div><div><span class="lx-depth-label">Canonical depth</span>'+(rel.length?rel.map(x=>'<button class="lx-depth-link" data-section="'+x.i+'">'+esc(x.s.title)+' <span>open section →</span></button>').join(''):'<p class="lx-depth-empty">Use the topic sections to add one concrete example and one failure mode.</p>')+'</div></div>';
 $('answerDepth').querySelectorAll('.lx-depth-link').forEach(b=>b.onclick=()=>{state.mode='learn';state.section=+b.dataset.section;state.revealed=false;renderAll()});
}
function renderRoadmap(){
 const track=state.track,stages=ROADMAPS[track]||[];
 const items=topics.filter(t=>groupName(t)===track),q=items.reduce((a,t)=>a+t.questions.length,0),d=items.reduce((a,t)=>a+counts(t).done,0),p=q?Math.round(d/q*100):0;
 $('roadmapKicker').textContent='Guided roadmap · '+track;
 $('roadmapTitle').textContent=track+' roadmap';
 $('roadmapSummary').textContent=TRACK_INFO[track]+' Follow the stages in order, but use the nodes as recall checkpoints rather than passive reading material.';
 $('roadmapStats').innerHTML=[[stages.length,'roadmap stages'],[stages.reduce((a,x)=>a+x.nodes.length,0),'checkpoints'],[q,'questions'],[p+'%','track completion']].map(x=>'<div class="lx-metric"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('');
 $('roadmapBoard').innerHTML=stages.map((stage,si)=>'<section class="lx-roadmap-stage"><div class="lx-roadmap-stage-head"><span>'+String(si+1).padStart(2,'0')+'</span><div><h3>'+esc(stage.title)+'</h3><p>'+esc(stage.outcome)+'</p></div></div><div class="lx-roadmap-nodes">'+stage.nodes.map((node,ni)=>{const pr=roadmapNodeProgress(node),pct=pr?pr.pct:0,done=pr&&pr.total&&pr.done===pr.total;return '<button class="lx-roadmap-node'+(done?' done':'')+'" data-stage="'+si+'" data-node="'+ni+'"><span class="lx-roadmap-check">'+(done?'✓':si+1+'.'+(ni+1))+'</span><b>'+esc(node.label)+'</b><small>'+esc(node.desc)+'</small>'+(pr?'<span class="lx-roadmap-progress"><i style="width:'+pct+'%"></i></span><em>'+pr.done+'/'+pr.total+' questions</em>':'<em>interactive lab</em>')+'</button>'}).join('')+'</div></section>').join('');
 $('roadmapBoard').querySelectorAll('.lx-roadmap-node').forEach(b=>b.onclick=()=>{const node=stages[+b.dataset.stage].nodes[+b.dataset.node];openRoadmapNode(node)});
 $('roadmapContinueBtn').onclick=()=>{for(const stage of stages)for(const node of stage.nodes){const pr=roadmapNodeProgress(node);if(node.href||!pr||pr.done<pr.total)return openRoadmapNode(node)}};
}

function renderPracticeReview(t,q){
 const entry=reviewEntry(t,q);
 if(!state.revealed){$('reviewRating').innerHTML='';return}
 $('reviewRating').innerHTML='<span class="lx-depth-label">Recall confidence</span><div class="lx-rating-row">'+['again','hard','good','easy'].map(r=>'<button class="lx-rating '+r+'" data-rating="'+r+'">'+r+'</button>').join('')+'</div><small>'+(entry?'Next recall '+formatDue(entry.due)+' · '+entry.reps+' repetitions':'Rate after explaining aloud; this schedules the next recall.')+'</small>';
 $('reviewRating').querySelectorAll('button').forEach(b=>b.onclick=()=>{scheduleReview(t,q,b.dataset.rating);renderAll()});
}
function renderPractice(t){
 const q=t.questions[state.question],c=counts(t);if(!q)return;
 $('practiceProgress').textContent=c.done+'/'+c.total+' complete';
 $('questionList').innerHTML=questionItemsHtml(t);
 $('questionList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.question=+b.dataset.question;state.revealed=false;renderAll()});
 $('questionKicker').textContent=(q.category&&q.category!=='General'?q.category+' · ':'')+'Question '+(state.question+1)+' of '+t.questions.length;
 $('questionTitle').textContent=q.question;$('answerText').textContent=q.answer;renderAnswerDepth(t,q);
 $('questionRefs').innerHTML=q.references.map(r=>r.url?'<a target="_blank" rel="noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>':'<span>'+esc(r.label)+'</span>').join('');
 $('answerBox').classList.toggle('hidden',!state.revealed);$('coverReveal').hidden=state.revealed;$('revealBtn').textContent=state.revealed?'Hide answer':'Reveal answer';
 $('markBtn').textContent=progress[key(t,q)]?'Completed ✓':'Mark complete';renderPracticeReview(t,q);updateMockButton();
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
function lessonForTopic(t){
 const custom=visualLessonData[t.id];
 if(custom)return {...custom,pilot:true};
 const visual=visualFor(t,t.questions[state.question]||t.questions[0]);
 const focused=t.questions.filter(q=>q.focus).slice(0,6);
 const source=focused.length?focused:t.questions.slice(0,5);
 return {
  pilot:false,
  thesis:'Use the diagram as an explanation sequence: establish the boundary, follow the main path, identify ownership, then close with failure modes and production evidence.',
  appliesTo:[t.title,'interview whiteboarding','architecture explanation'],
  steps:source.map((q,i)=>({id:'question-'+i,title:'Explain: '+q.question,focus:q.focus||((visual.nodes||[])[0]||{}).id||'',duration:6,explanation:q.answer,interviewPrompt:q.question,seniorNuance:nuanceCue(q.answer),productionCheck:productionCue(q.question+' '+q.answer+' '+(q.category||''))})),
  tradeoffs:[['Correctness boundary','Makes ownership and failure behavior explicit','Requires discipline before scaling or optimization'],['Focused visual explanation','Helps the interviewer follow the architecture','Must still be backed by concrete production trade-offs'],['Canonical depth','Connects recall to auditable source material','Requires active review rather than passive reading']],
  failureModes:['The diagram is shown without a clear ordering of responsibilities','A scaling answer skips correctness and failure boundaries','Production metrics are not connected to the claimed design'],
  canonicalSections:(t.sections||[]).slice(0,4).map(s=>s.title)
 };
}
function clampLessonStep(lesson){state.lessonStep=Math.max(0,Math.min(lesson.steps.length-1,state.lessonStep||0))}
function lessonStepForQuestion(lesson,q){const idx=q&&q.focus?lesson.steps.findIndex(s=>s.focus===q.focus):-1;return idx>=0?idx:0}
function ensureLessonStep(t,lesson,q){
 if(state.lessonTopic!==t.id){state.lessonTopic=t.id;state.lessonQuestion=state.question;state.lessonStep=lessonStepForQuestion(lesson,q)}
 else if(state.lessonQuestion!==state.question){state.lessonQuestion=state.question;state.lessonStep=lessonStepForQuestion(lesson,q)}
 clampLessonStep(lesson);
}
function clearLessonPlayback(){lessonPlaying=false;if(lessonTimer)clearTimeout(lessonTimer);lessonTimer=null}
function currentLessonStep(lesson){clampLessonStep(lesson);return lesson.steps[state.lessonStep]}
function moveLessonStep(d){const t=topics[state.topic];if(!t)return;const lesson=lessonForTopic(t);state.lessonStep=(state.lessonStep+d+lesson.steps.length)%lesson.steps.length;renderAll()}
function scheduleLessonPlayback(){
 if(lessonTimer)clearTimeout(lessonTimer);
 if(!lessonPlaying)return;
 const t=topics[state.topic];if(!t)return;
 const lesson=lessonForTopic(t),step=currentLessonStep(lesson);
 lessonTimer=setTimeout(()=>{if(!lessonPlaying||state.mode!=='visual'||state.view!=='topic'){clearLessonPlayback();return}moveLessonStep(1);scheduleLessonPlayback()},Math.max(3,step.duration||6)*1000);
}
function toggleLessonPlayback(){lessonPlaying=!lessonPlaying;if(lessonPlaying)scheduleLessonPlayback();else clearLessonPlayback();renderAll(false)}
function findCanonicalSections(t,names){
 const out=[],used=new Set();
 for(const name of names||[]){const needle=String(name).toLowerCase();const idx=(t.sections||[]).findIndex((s,i)=>!used.has(i)&&(s.title.toLowerCase()===needle||s.title.toLowerCase().includes(needle)||needle.includes(s.title.toLowerCase())));if(idx>=0){used.add(idx);out.push({s:t.sections[idx],i:idx})}}
 return out;
}
function setDiagramFocus(frame,diagram,focus){const base=diagram.split('#')[0];const hash=focus?'focus='+encodeURIComponent(focus):'';const url=base+'?embed=1'+(hash?'#'+hash:'');if(frame.dataset.diagram!==diagram){frame.dataset.diagram=diagram;frame.dataset.focus=focus||'';frame.src=url;return}if(frame.dataset.focus===(focus||''))return;frame.dataset.focus=focus||'';if(!hash)return;try{frame.contentWindow.location.hash=hash}catch(_){frame.src=url}}
function sizeVisualCanvas(recenter=false){
 const viewport=$('visualViewport'),canvas=$('visualCanvas');if(!viewport||!canvas)return;
 const w=Math.max(320,viewport.clientWidth),h=Math.max(360,viewport.clientHeight);
 const first=!canvas.dataset.sized,oldW=canvas.clientWidth||w,oldH=canvas.clientHeight||h;
 const cx=first?.5:(viewport.scrollLeft+viewport.clientWidth/2)/oldW,cy=first?.5:(viewport.scrollTop+viewport.clientHeight/2)/oldH;
 canvas.style.width=Math.round(w*visualZoom)+'px';canvas.style.height=Math.round(h*visualZoom)+'px';canvas.dataset.sized='1';
 viewport.scrollLeft=Math.max(0,cx*canvas.clientWidth-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,cy*canvas.clientHeight-viewport.clientHeight/2);
 $('zoomLabel').textContent=Math.round(visualZoom*100)+'%';
}
function setPanMode(on){panMode=on;$('panModeBtn').classList.toggle('active',panMode);$('panModeBtn').textContent=panMode?'✋ Pan mode on':'✋ Pan mode off';$('panOverlay').hidden=!panMode;$('visualViewport').classList.toggle('panning',panMode)}
function setVisualZoom(z){visualZoom=Math.max(.85,Math.min(2.4,z));sizeVisualCanvas()}
function wireVisualPan(){
 const viewport=$('visualViewport'),overlay=$('panOverlay');if(!viewport||!overlay)return;
 let drag=null;
 overlay.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};try{overlay.setPointerCapture(e.pointerId)}catch(_){};overlay.classList.add('dragging');e.preventDefault()});
 overlay.addEventListener('pointermove',e=>{if(!drag)return;viewport.scrollLeft=drag.left-(e.clientX-drag.x);viewport.scrollTop=drag.top-(e.clientY-drag.y)});
 const end=()=>{drag=null;overlay.classList.remove('dragging')};
 overlay.addEventListener('pointerup',end);overlay.addEventListener('pointercancel',end);
 $('panModeBtn').onclick=()=>setPanMode(!panMode);
 $('zoomInBtn').onclick=()=>setVisualZoom(visualZoom+.15);$('zoomOutBtn').onclick=()=>setVisualZoom(visualZoom-.15);$('zoomResetBtn').onclick=()=>setVisualZoom(1.2);
 window.addEventListener('resize',()=>sizeVisualCanvas());
}

function renderVisual(t){
 const q=t.questions[state.question],visual=visualFor(t,q),lesson=lessonForTopic(t);
 ensureLessonStep(t,lesson,q);
 const step=currentLessonStep(lesson),focus=step.focus||(q&&q.focus)||((visual.nodes||[])[0]||{}).id||'';
 $('visualTitle').textContent=visual.title||'Learn how to read the architecture';
 const label=focusLabel(visual,focus);
 $('visualCaption').textContent=(lesson.pilot?'Pilot visual lesson':'Adaptive visual lesson')+' · step '+(state.lessonStep+1)+' of '+lesson.steps.length+(label?' · focus: '+label:'');
 $('visualThesis').textContent=lesson.thesis;
 $('visualScope').innerHTML=(lesson.appliesTo||[]).map(x=>'<span>'+esc(x)+'</span>').join('');
 $('visualStepCount').textContent=(state.lessonStep+1)+'/'+lesson.steps.length;
 $('visualStepList').innerHTML=lesson.steps.map((item,i)=>'<button class="lx-visual-step'+(i===state.lessonStep?' active':'')+(i<state.lessonStep?' done':'')+'" data-step="'+i+'"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(item.title)+'</b><small>'+esc(focusLabel(visual,item.focus)||item.focus)+'</small></button>').join('');
 $('visualStepList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.lessonStep=+b.dataset.step;renderAll()});
 $('visualCount').textContent=t.questions.length+' questions';
 $('visualQuestionList').innerHTML=questionItemsHtml(t);
 $('visualQuestionList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.question=+b.dataset.question;state.lessonQuestion=state.question;state.lessonStep=lessonStepForQuestion(lesson,t.questions[state.question]);state.revealed=false;renderAll()});
 $('visualStepTitle').textContent=step.title;
 $('visualStepExplain').textContent=step.explanation;
 $('visualInterviewPrompt').textContent=step.interviewPrompt;
 $('visualSeniorNuance').textContent=step.seniorNuance;
 $('visualProductionCheck').textContent=step.productionCheck;
 $('visualTradeoffs').innerHTML='<table><thead><tr><th>Decision</th><th>Why it helps</th><th>Cost</th></tr></thead><tbody>'+(lesson.tradeoffs||[]).map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join('')+'</tbody></table>';
 $('visualFailures').innerHTML=(lesson.failureModes||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
 const rel=findCanonicalSections(t,lesson.canonicalSections);
 $('visualDepth').innerHTML=(rel.length?rel.map(x=>'<button class="lx-depth-link" data-section="'+x.i+'">'+esc(x.s.title)+' <span>open canonical section →</span></button>').join(''):'<p class="lx-depth-empty">Use the topic sections to connect the visual explanation to canonical depth.</p>');
 $('visualDepth').querySelectorAll('.lx-depth-link').forEach(b=>b.onclick=()=>{state.mode='learn';state.section=+b.dataset.section;state.revealed=false;clearLessonPlayback();renderAll()});
 const mediaPanel=$('visualMediaPanel'),media=$('visualMedia');if(lesson.media){mediaPanel.hidden=false;media.src=lesson.media.src;media.poster=lesson.media.poster;$('visualMediaCaption').textContent=lesson.media.caption}else{mediaPanel.hidden=true;media.removeAttribute('src');media.removeAttribute('poster');media.load()}
 const frame=$('diagramFrame');setDiagramFocus(frame,visual.diagram||t.diagram,focus);
 $('diagramLink').href=(visual.diagram||t.diagram)+(focus?'#focus='+encodeURIComponent(focus):'');
 $('lessonPlayBtn').textContent=lessonPlaying?'Pause lesson':'Play lesson';
 $('lessonPlayBtn').classList.toggle('active',lessonPlaying);
 requestAnimationFrame(()=>sizeVisualCanvas());
}
function renderReview(t){
 const incomplete=t.questions.map((q,i)=>({q,i})).filter(x=>!progress[key(t,x.q)]);
 const sectionNames=t.sections.slice(0,5).map(s=>s.title);
 $('reviewChecklist').innerHTML=sectionNames.map(s=>'<li>Explain “'+esc(s)+'” aloud in two minutes.</li>').join('')+'<li>Draw the complete architecture from memory.</li><li>Name one scaling trade-off, one failure mode, and one measurement signal.</li>';
 $('reviewQueue').innerHTML=incomplete.length?incomplete.slice(0,8).map(x=>'<div class="lx-queue-item"><span>'+esc(x.q.question)+'</span><button data-question="'+x.i+'">Practice →</button></div>').join(''):'<p>All questions in this topic are complete. Use spaced repetition to keep recall fresh.</p>';
 $('reviewQueue').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.mode='practice';state.question=+b.dataset.question;state.revealed=false;renderAll()});
 const now=Date.now(),topicRefs=t.questions.map((q,i)=>({q,i,entry:reviewEntry(t,q)})).filter(x=>x.entry);
 const due=topicRefs.filter(x=>x.entry.due<=now).sort((a,b)=>a.entry.due-b.entry.due);
 const upcoming=topicRefs.filter(x=>x.entry.due>now).sort((a,b)=>a.entry.due-b.entry.due);
 $('dueReviewList').innerHTML=due.length?due.slice(0,7).map(x=>'<div class="lx-queue-item due"><span>'+esc(x.q.question)+'</span><button data-question="'+x.i+'">Recall now →</button></div>').join(''):upcoming.length?'<p>Next recall: “'+esc(upcoming[0].q.question)+'” '+formatDue(upcoming[0].entry.due)+'.</p>':'<p>No recall scheduled in this topic yet. Reveal an answer in practice mode and rate your recall confidence.</p>';
 $('dueReviewList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.mode='practice';state.question=+b.dataset.question;state.revealed=false;renderAll()});
 const refs=[];const seen=new Set();for(const r of t.references||[]){if(r.url&&!seen.has(r.url)){seen.add(r.url);refs.push(r)}}
 $('topicReferences').innerHTML=refs.slice(0,14).map(r=>'<a target="_blank" rel="noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>').join('');
}
function renderAll(updateHash=true){
 $('homeView').hidden=state.view!=='home';$('topicView').hidden=state.view!=='topic';$('roadmapView').hidden=state.view!=='roadmap';
 renderRail();if(state.view==='home')renderHome();else if(state.view==='roadmap')renderRoadmap();else renderTopic();
 if(updateHash)syncHash();
}
function toggleReveal(){state.revealed=!state.revealed;renderAll()}
function markQuestion(){const t=topics[state.topic],q=t.questions[state.question],k=key(t,q);progress[k]=!progress[k];if(!progress[k])delete progress[k];saveProgress();renderAll()}
function moveQuestion(d){const t=topics[state.topic];state.question=(state.question+d+t.questions.length)%t.questions.length;state.revealed=false;stopMock();renderAll()}
function moveSection(d){const t=topics[state.topic];state.section=(state.section+d+t.sections.length)%t.sections.length;renderAll()}
function continueTopic(){const learning=topics.findIndex(t=>effectiveStatus(t)==='learning'&&counts(t).done<counts(t).total);if(learning>=0)return learning;const incomplete=topics.findIndex(t=>counts(t).done<counts(t).total);return incomplete>=0?incomplete:0}
function applyRailCollapsed(){document.querySelector('.lx-app').classList.toggle('rail-collapsed',railCollapsed);$('railToggle').classList.toggle('active',!railCollapsed);$('railToggle').title=railCollapsed?'Expand sidebar':'Collapse sidebar'}
document.querySelectorAll('.lx-modebar button').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;renderAll()});
$('homeBtn').onclick=()=>{state.view='home';renderAll()};$('backBtn').onclick=()=>{state.view='home';renderAll()};$('roadmapBackBtn').onclick=()=>{state.view='home';renderAll()};
$('continueBtn').onclick=()=>openTopic(continueTopic(),'learn');$('startBtn').onclick=()=>openTopic(continueTopic(),'learn');
$('globalSearch').oninput=e=>{state.search=e.target.value.trim();if(state.view!=='home')renderRail();else renderAll(false)};
$('railToggle').onclick=()=>{railCollapsed=!railCollapsed;localStorage.setItem(railKey,railCollapsed?'1':'0');applyRailCollapsed()};
const themeKey='jinterview-theme-v1';const requestedTheme=new URLSearchParams(location.search).get('theme');document.documentElement.dataset.theme=(requestedTheme==='light'||requestedTheme==='dark')?requestedTheme:(localStorage.getItem(themeKey)||'dark');$('themeToggle').onclick=()=>{const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark';localStorage.setItem(themeKey,h.dataset.theme)};
$('topicStatusBtn').onclick=()=>{const t=topics[state.topic],st=effectiveStatus(t);topicStatus[t.id]=st==='learning'?'done':st==='done'?'':'learning';if(!topicStatus[t.id])delete topicStatus[t.id];saveStatus();renderAll()};
$('revealBtn').onclick=toggleReveal;$('coverReveal').onclick=toggleReveal;$('visualFocusBtn').onclick=()=>{state.mode='visual';renderAll()};$('markBtn').onclick=markQuestion;$('mockBtn').onclick=()=>{if(mockDeadline)stopMock();else startMock();updateMockButton()};$('nextQuestion').onclick=()=>moveQuestion(1);$('prevQuestion').onclick=()=>moveQuestion(-1);$('lessonPrevBtn').onclick=()=>moveLessonStep(-1);$('lessonNextBtn').onclick=()=>moveLessonStep(1);$('lessonPlayBtn').onclick=toggleLessonPlayback;
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='/'){e.preventDefault();$('globalSearch').focus();return}if(e.key==='Escape'&&state.view==='roadmap'){state.view='home';renderAll();return}if(state.view!=='topic')return;if(e.key==='Escape'){state.view='home';renderAll();return}if(e.key==='ArrowRight'){state.mode==='practice'?moveQuestion(1):state.mode==='learn'?moveSection(1):state.mode==='visual'?moveLessonStep(1):null}if(e.key==='ArrowLeft'){state.mode==='practice'?moveQuestion(-1):state.mode==='learn'?moveSection(-1):state.mode==='visual'?moveLessonStep(-1):null}if(e.key===' '&&state.mode==='visual'){e.preventDefault();toggleLessonPlayback()}if(e.key.toLowerCase()==='r'&&state.mode==='practice')toggleReveal();if(e.key.toLowerCase()==='d'&&state.mode==='practice')markQuestion();const modeIndex=parseInt(e.key,10)-1;if(modeIndex>=0&&modeIndex<modes.length){state.mode=modes[modeIndex];renderAll()}});
window.addEventListener('hashchange',()=>{parseHash();renderAll(false)});
applyRailCollapsed();wireVisualPan();setPanMode(true);parseHash();renderAll(false);syncHash();
})();
