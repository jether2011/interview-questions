(function(){
'use strict';
const data=window.STUDY_DATA||{topics:[]};const allQuestions=(data.topics||[]).flatMap(t=>(t.questions||[]).map(q=>({...q,topic:t.id})));
const $=id=>document.getElementById(id);
function qmatch(text){text=String(text||'').toLowerCase();const exact=allQuestions.find(q=>q.question.toLowerCase()===text);if(exact)return exact;const sysQuestions=allQuestions.filter(q=>q.topic==='system-design');const match=q=>q.question.toLowerCase().includes(text)||text.includes(q.question.toLowerCase());return sysQuestions.find(match)||allQuestions.find(match)||sysQuestions[0]||allQuestions[0]||{question:'',answer:'',references:[]}}
const scenarios=((window.DESIGN_SCENARIOS||{}).scenarios||[]).map(s=>({...s,question:qmatch(s.questionKey||s.title)}));
const storeKey='interview-lab-design-progress-v1';let progress=JSON.parse(localStorage.getItem(storeKey)||'{}');
const params=new URLSearchParams(location.search);const hashMatch=location.hash.match(/^#\/([^/]+)\/(\d+)/);const initialId=hashMatch?decodeURIComponent(hashMatch[1]):params.get('scenario');const initialScenario=Math.max(0,scenarios.findIndex(s=>s.id===initialId));const initialStep=hashMatch?parseInt(hashMatch[2],10):parseInt(params.get('step')||'1',10);const state={scenario:initialScenario,step:Math.max(0,initialStep-1),search:''};function save(){localStorage.setItem(storeKey,JSON.stringify(progress))}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function cur(){return scenarios[state.scenario]}
function renderList(){
 const el=$('scenarioList');el.innerHTML='';const q=state.search.toLowerCase();
 scenarios.forEach((s,i)=>{if(q&&!s.title.toLowerCase().includes(q)&&!s.summary.toLowerCase().includes(q))return;const b=document.createElement('button');b.className='scenario'+(i===state.scenario?' active':'');b.innerHTML='<h3>'+(progress[s.id]?'✓ ':'')+esc(s.title)+'</h3><p>'+esc(s.summary)+'</p>';b.onclick=()=>{state.scenario=i;state.step=0;renderAll()};el.appendChild(b)})
}
function renderMeta(){
 const s=cur();$('scenarioTitle').textContent=s.title;$('scenarioSummary').textContent=s.summary;
 $('scenarioStats').innerHTML='<span class="stat"><b>'+s.steps.length+'</b> guided steps</span><span class="stat"><b>'+s.checklist.length+'</b> interview checks</span><span class="stat"><b>'+s.nodes.length+'</b> architecture nodes</span>';
 $('scenarioSource').href=cur().question.topic==='food-delivery-system-design'?'../food-delivery-system-design.md':'../system-design.md';
 $('scenarioAnswer').textContent=s.question.answer||'';
 $('scenarioRefs').innerHTML=(s.question.references||[]).map(r=>r.url?'<a class="ref" target="_blank" rel="noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>':'<span class="ref">'+esc(r.label)+'</span>').join('')
}
function point(id){return cur().nodes.find(n=>n.id===id)}
function renderCanvas(){
 const s=cur(),svg=$('designCanvas'),step=state.step;let html='<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#6ee7f9"></path></marker></defs>';
 for(const e of s.edges.filter(e=>e.step<=step&&point(e.from)&&point(e.from).step<=step&&point(e.to)&&point(e.to).step<=step)){const a=point(e.from),b=point(e.to);const active=e.step===step;const x1=a.x+70,y1=a.y+30,x2=b.x+70,y2=b.y+30;const mx=(x1+x2)/2,my=(y1+y2)/2;html+='<path class="edge'+(active?' active':'')+'" marker-end="url(#arrow)" d="M'+x1+' '+y1+' Q'+mx+' '+(my-35)+' '+x2+' '+y2+'"/><text class="edge-label" x="'+mx+'" y="'+(my-18)+'" text-anchor="middle">'+esc(e.label)+'</text>'}
 const stepFocus=s.focus[step]||'';for(const n of s.nodes.filter(n=>n.step<=step)){const active=n.step===step||n.id===stepFocus;html+='<g class="node'+(active?' active':'')+'"><rect x="'+n.x+'" y="'+n.y+'" width="140" height="60" rx="14"></rect><text x="'+(n.x+70)+'" y="'+(n.y+25)+'" text-anchor="middle">'+esc(n.label)+'</text><text class="sub" x="'+(n.x+70)+'" y="'+(n.y+44)+'" text-anchor="middle">'+esc(n.sub)+'</text></g>'}
 svg.innerHTML=html;
}
function renderBrief(){
 const s=cur(),st=s.steps[state.step];$('stepKicker').textContent='Step '+(state.step+1)+' of '+s.steps.length;$('stepTitle').textContent=st.title;$('stepCount').textContent=(state.step+1)+' / '+s.steps.length;
 $('briefSteps').innerHTML=s.steps.map((x,i)=>'<div class="brief-step'+(i===state.step?' active':'')+'"><h4>'+(i+1)+'. '+esc(x.title)+'</h4><p>'+esc(x.body)+'</p></div>').join('');
 $('checklist').innerHTML=s.checklist.map((x,i)=>'<li class="'+(state.step>=Math.min(s.steps.length-1,Math.floor(i/2))?'done':'')+'">'+esc(x)+'</li>').join('');
}

function syncArchify(){const s=cur(),frame=$('archifyFrame'),link=$('archifyLink'),title=$('archifyTitle');if(!frame)return;const focus=s.focus[state.step]||s.focus[0]||s.nodes[0].id;const base='../diagrams/system-design-lab-'+s.id+'.html';if(title)title.textContent='Archify reference: '+s.title;if(link)link.href=base+'#focus='+encodeURIComponent(focus);const hash='focus='+encodeURIComponent(focus);if(frame.dataset.scenario!==s.id){frame.dataset.scenario=s.id;frame.dataset.focus=focus;frame.src=base+'?embed=1#'+hash;return}if(frame.dataset.focus===focus)return;frame.dataset.focus=focus;try{frame.contentWindow.location.hash=hash}catch(_){frame.src=base+'?embed=1#'+hash}}
function renderAll(){const s=cur();state.step=Math.max(0,Math.min(s.steps.length-1,state.step));history.replaceState(null,'','#/'+encodeURIComponent(s.id)+'/'+(state.step+1));renderList();renderMeta();renderCanvas();renderBrief();syncArchify();mountDesignBoard()}

function mountDesignBoard(){const host=$('designExcalidrawHost');if(!host)return;const s=cur();if(host.dataset.scenario===s.id)return;if(!window.mountExcalidraw){setTimeout(mountDesignBoard,250);return}if(window.__excalidrawRoot){try{window.__excalidrawRoot.unmount()}catch(_){}}host.innerHTML='<div class="lx-loading">Loading Excalidraw…</div>';host.dataset.scenario=s.id;window.mountExcalidraw(host,'interview-lab-excalidraw-system-design-'+s.id)}
function move(d){const s=cur();state.step=(state.step+d+s.steps.length)%s.steps.length;history.replaceState(null,'','#/'+encodeURIComponent(s.id)+'/'+(state.step+1));renderCanvas();renderBrief();syncArchify()}
$('nextStep').onclick=()=>move(1);$('prevStep').onclick=()=>move(-1);
$('scenarioSearch').oninput=e=>{state.search=e.target.value.trim();renderList()};
$('completeScenario').onclick=()=>{const s=cur();progress[s.id]=!progress[s.id];if(!progress[s.id])delete progress[s.id];save();renderList()};
$('revealAnswer').onclick=()=>{const p=$('answerPanel');p.hidden=!p.hidden;$('revealAnswer').textContent=p.hidden?'Reveal answer preview':'Hide answer preview'};
const themeKey='jinterview-theme-v1';const requestedTheme=new URLSearchParams(location.search).get('theme');document.documentElement.dataset.theme=(requestedTheme==='light'||requestedTheme==='dark')?requestedTheme:(localStorage.getItem(themeKey)||'dark');$('themeToggle').onclick=()=>{const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark';localStorage.setItem(themeKey,h.dataset.theme)};
$('resetProgress').onclick=()=>{if(confirm('Reset system-design progress?')){progress={};save();renderList()}};
$('clearDesignBoard').onclick=()=>{const s=cur();if(!confirm('Clear the local whiteboard for '+s.title+'?'))return;localStorage.removeItem('interview-lab-excalidraw-system-design-'+s.id);if(window.__excalidrawRoot)window.__excalidrawRoot.unmount();const host=$('designExcalidrawHost');delete host.dataset.scenario;host.innerHTML='<div class="lx-loading">Loading Excalidraw…</div>';mountDesignBoard()};
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);if(e.key.toLowerCase()==='c')$('completeScenario').click();if(e.key.toLowerCase()==='d')$('archifyFrame').scrollIntoView({behavior:'smooth',block:'start'})});
const designRailKey='interview-lab-design-rail-collapsed-v1';
const storedDesignRailCollapsed=localStorage.getItem(designRailKey);
let designRailCollapsed=storedDesignRailCollapsed===null?window.matchMedia('(max-width: 760px)').matches:storedDesignRailCollapsed==='1';
function applyDesignRailCollapsed(){document.querySelector('.design-app').classList.toggle('rail-collapsed',designRailCollapsed);const btn=document.getElementById('designRailToggle');if(btn)btn.title=designRailCollapsed?'Expand sidebar':'Collapse sidebar'}
const designRailBtn=document.getElementById('designRailToggle');
if(designRailBtn)designRailBtn.onclick=()=>{designRailCollapsed=!designRailCollapsed;localStorage.setItem(designRailKey,designRailCollapsed?'1':'0');applyDesignRailCollapsed()};
applyDesignRailCollapsed();
renderAll();
})();
