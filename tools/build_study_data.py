#!/usr/bin/env python3
"""Generate dependency-free study data for the static interview trainer."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOPICS = [
 ('java-fundamentals.md','core','Java Fundamentals','Core Java object model, collections, exceptions, and language behavior.'),
 ('java-multithreading.md','core','Java Multithreading','Concurrency primitives, Java Memory Model, deadlocks, virtual threads, and scaling.'),
 ('kotlin-language.md','core','Kotlin Language','Null safety, data/sealed classes, coroutines, structured concurrency, and Flow.'),
 ('spring-boot.md','core','Spring Boot','Auto-configuration, dependency injection, transactions, JPA, security, and testing.'),
 ('microservices-patterns.md','core','Microservices Patterns','Service boundaries, discovery, gateways, resilience, sagas, and observability.'),
 ('distributed-systems-architecture.md','core','Distributed Systems','Consensus, consistency, replication, failure containment, and distributed coordination.'),
 ('system-design.md','design','System Design','Interview framework, scalability, CAP/PACELC, caching, sharding, and classic designs.'),
 ('docker-kubernetes.md','core','Docker & Kubernetes','Containers, images, Kubernetes workloads, probes, resources, scaling, and deployment.'),
 ('database-caching.md','core','Database & Caching','Indexes, transactions, MVCC, Redis, cache patterns, and query performance.'),
 ('messaging-event-driven.md','core','Messaging & Events','Kafka, queues, delivery semantics, outbox, DLQ, schema evolution, and event sourcing.'),
 ('design-patterns-solid.md','core','Design Patterns & SOLID','SOLID principles and creational, structural, and behavioral patterns.'),
 ('solidity-blockchain.md','core','Solidity & Blockchain','EVM transactions, gas, security, contract testing, and Java integration.'),
 ('ai/ai-engineering-foundations.md','ai','AI Engineering Foundations','LLM foundations, adaptation, RAG, agents, reasoning, and evaluation.'),
 ('ai/production-ai-systems.md','ai','Production AI Systems','Production architecture, deployment, serving, evaluation, security, and operations.'),
 ('ai/ai-cost-optimization.md','ai','AI Cost Optimization','Token economics, observability, caching, context control, routing, and agent cost loops.'),
 ('ai/agentic-engineering-claude-code.md','ai','Agentic Engineering with Claude Code','Agentic loops, memory, skills, MCP, hooks, worktrees, validation, and parallel agents.'),
 ('ai/ai-product-engineering-youtube.md','ai','AI Product Engineering: YouTube','AI-assisted product decomposition, full-stack implementation, media pipelines, and verification.'),
 ('food-delivery-technical-interview.md','company','Food Delivery Technical Interviews','Evidence-backed backend concepts for iFood, Uber Eats, and DoorDash-style interviews: JVM, data, messaging, distributed systems, cloud, APIs, and production depth.'),
 ('food-delivery-system-design.md','company','Food Delivery System Design','Marketplace architecture scenarios covering ordering, discovery, geo search, dispatch, ETA, tracking, payments, reliability, and company-specific practice prompts.'),
]

def split_row(line):
    line=line.strip()
    if not (line.startswith('|') and line.endswith('|')): return None
    parts=[]; cur=''; esc=False
    for ch in line[1:-1]:
        if ch=='|' and not esc:
            parts.append(cur.strip()); cur=''
        else:
            cur+=ch
        esc=(ch=='\\' and not esc)
    parts.append(cur.strip())
    return parts

def refs_from_cell(cell, refmap):
    out=[]
    for label,url in re.findall(r'\[([^\]]+)\]\((https?://[^)]+)\)', cell):
        out.append({'label':label,'url':url})
    for rid in re.findall(r'\[(R\d+)\]', cell):
        if rid in refmap: out.append(refmap[rid])
        else: out.append({'label':rid,'url':''})
    return out

STOPWORDS=set('the a an and or of in to for with how why what when where is are vs at scale system design implement use does do you your'.split())
SYSTEM_DESIGN_FOCUS={
 'url shortener':'api','rate limiting':'algo','notification':'router','chat system':'msg','request latency':'trace','l4 vs l7':'lb',
 'horizontal vs vertical':'lb','cache-aside':'cache','consistent hashing':'hash','shard key':'router','replication':'primary','unique ids':'ids',
 'consensus':'leader','at-least-once':'queue','websockets':'gw1','news feed':'fanout','observability':'slo'}


COMPANY_TOPIC_FOCUS={
 'food-delivery-technical-interview':{
  'Interview evidence':'gateway','Backend':'orderapi','Data':'orderdb','Messaging':'bus','Distributed systems':'bus','Cloud and runtime':'observability','Observability':'observability','API design':'gateway','Security':'payment','Production depth':'observability'},
 'food-delivery-system-design':{
  'Interview evidence':'orderapi','Framework':'gateway','Ordering core':'orderapi','Discovery':'searchidx','Dispatch':'dispatch','ETA':'eta','Real-time':'tracking','Notifications':'notify','Payments':'payment','Scale':'bus','Reliability':'observability','Observability':'observability','Experimentation':'dispatch','Abuse and integrity':'payment','Multi-region':'geoindex'}
}

def company_focus(topic_id,question,nodes):
    wanted=COMPANY_TOPIC_FOCUS.get(topic_id,{}).get(question.get('category',''))
    if wanted and any(n.get('id')==wanted for n in nodes): return wanted
    return ''

SYSTEM_DESIGN_VISUALS=[
 ('url shortener','url-shortener'),('rate limiting','rate-limiter'),('notification','notification-system'),('chat system','chat-system'),
 ('request latency','request-lifecycle'),('l4 vs l7','load-balancing'),('horizontal vs vertical','scaling-path'),('cache-aside','caching-cdn'),
 ('consistent hashing','sharding-consistent-hashing'),('shard key','sharding-consistent-hashing'),('replication','replication-failover'),
 ('unique ids','unique-ids'),('consensus','consensus-leaders'),('at-least-once','message-queues-events'),('websockets','realtime-updates'),
 ('news feed','news-feed'),('observability','observability')]

def tokenize(text):
    return [x for x in re.findall(r'[a-z0-9]+',str(text).lower()) if len(x)>2 and x not in STOPWORDS]

def load_diagram_nodes(diagram):
    if not diagram: return []
    stem=Path(diagram).stem
    path=ROOT/'archify'/(stem+'.json')
    if not path.exists(): return []
    try:
        data=json.loads(path.read_text())
    except Exception:
        return []
    return [{'id':c.get('id',''),'label':c.get('label',''),'sublabel':c.get('sublabel',''),'explanation':c.get('explanation',''),'type':c.get('type','')} for c in data.get('components',[]) if c.get('id')]

def infer_focus(question,answer,nodes):
    if not nodes: return ''
    qtokens=tokenize(question)
    atokens=tokenize(answer)
    fallback=next((n['id'] for n in nodes if n.get('type')=='backend'),nodes[0]['id'])
    best=(0,fallback)
    qtext=(question+' '+answer).lower()
    for node in nodes:
        label=str(node.get('label','')).lower()
        sub=str(node.get('sublabel','')).lower()
        ntok=tokenize(label+' '+sub)
        score=0
        for tok in qtokens:
            if tok in ntok: score+=8
        for tok in atokens:
            if tok in ntok: score+=3
        if label and label in qtext: score+=15
        if node['id'].replace('-',' ') in qtext: score+=5
        if score>best[0]: best=(score,node['id'])
    return best[1]

def scenario_visual_for_question(question):
    lower=question.lower()
    for needle,slug in SYSTEM_DESIGN_VISUALS:
        if needle in lower: return slug
    return ''

def system_design_scene_titles():
    path=ROOT/'data/system-design-scenes.json'
    if not path.exists(): return {}
    try: return {x['id']:x.get('title',x['id']) for x in json.loads(path.read_text()).get('scenarios',[])}
    except Exception: return {}

def parse_topic(path, category, title, summary):
    text=(ROOT/path).read_text()
    refmap={}
    for line in text.splitlines():
        m=re.match(r'- \[(R\d+)\] (.*?) — (https?://\S+)\s*$', line)
        if m:
            label=m.group(2).strip()
            refmap[m.group(1)]={'label':label,'url':m.group(3)}
    dm=re.search(r'\((?:\.\./)?diagrams/([a-z0-9-]+\.html)\)', text)
    diagram='../diagrams/'+dm.group(1) if dm else ''
    lines=text.splitlines()
    start=None
    for i,l in enumerate(lines):
        if l.strip()=='## Interview Question Bank': start=i
    questions=[]; table_end=len(lines)
    if start is not None:
        i=start+1
        header=[]
        while i<len(lines):
            if lines[i].startswith('| Question |') or lines[i].startswith('| Category |'):
                header=split_row(lines[i]) or []
                break
            i+=1
        if i<len(lines):
            categorized=bool(header and header[0].strip().lower()=='category')
            i+=2
            while i<len(lines) and lines[i].strip().startswith('|'):
                parts=split_row(lines[i])
                if parts and not set(parts[0])<=set('-: '):
                    if categorized and len(parts)>=4:
                        questions.append({'category':parts[0], 'question':parts[1], 'answer':parts[2], 'references':refs_from_cell(parts[3],refmap)})
                    elif not categorized and len(parts)>=3:
                        questions.append({'category':'General', 'question':parts[0], 'answer':parts[1], 'references':refs_from_cell(parts[2],refmap)})
                i+=1
            table_end=i
    sections=[]
    detail='\n'.join(lines[table_end:])
    matches=list(re.finditer(r'^## (.+)$', detail, re.M))
    skip={'References','Source Track Reference','Rapid Review Checklist'}
    for idx,m in enumerate(matches):
        name=m.group(1).strip()
        if name in skip or name.startswith('Source '): continue
        end=matches[idx+1].start() if idx+1<len(matches) else len(detail)
        body=detail[m.end():end].strip()
        # Remove horizontal separators at boundaries while retaining content.
        body=re.sub(r'^---\s*|\s*---\s*$','',body).strip()
        if body:
            sections.append({'title':name,'body':body})
    allrefs=list(refmap.values())
    # Add direct references used in legacy question banks even when no central list exists.
    seen={(r['label'],r['url']) for r in allrefs}
    for q in questions:
        for r in q['references']:
            if r.get('url') and (r['label'],r['url']) not in seen:
                allrefs.append(r); seen.add((r['label'],r['url']))
    topic={'id':Path(path).stem,'title':title,'category':category,'summary':summary,'sourcePath':path.replace('ai/','../ai/') if path.startswith('ai/') else '../'+path,'diagram':diagram,'questions':questions,'sections':sections,'references':allrefs}
    visuals={}
    default_nodes=load_diagram_nodes(diagram)
    if diagram: visuals['default']={'id':'default','title':title+' visual model','diagram':diagram,'nodes':default_nodes}
    if topic['id']=='system-design':
        for q in questions:
            slug=scenario_visual_for_question(q['question'])
            if slug:
                diag='../diagrams/system-design-lab-'+slug+'.html'
                q['visual']=slug
                if slug not in visuals:
                    visuals[slug]={'id':slug,'title':system_design_scene_titles().get(slug,slug.replace('-',' ').title()),'diagram':diag,'nodes':load_diagram_nodes(diag)}
    for q in questions:
        visual=visuals.get(q.get('visual','default'),visuals.get('default',{'nodes':[]}))
        q['focus']=company_focus(topic['id'],q,visual.get('nodes',[])) or infer_focus(q['question'],q['answer'],visual.get('nodes',[]))
        if topic['id']=='system-design':
            lower=q['question'].lower()
            for needle,node_id in SYSTEM_DESIGN_FOCUS.items():
                if needle in lower and any(n.get('id')==node_id for n in visual.get('nodes',[])):
                    q['focus']=node_id
                    break
    topic['visuals']=list(visuals.values())
    topic['diagramNodes']=default_nodes
    return topic

def main():
    topics=[parse_topic(*t) for t in TOPICS]
    data={'generatedBy':'tools/build_study_data.py','topics':topics}
    out=ROOT/'app/assets/data.js'
    out.write_text('window.STUDY_DATA = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
    print('topics',len(topics),'questions',sum(len(t['questions']) for t in topics),'sections',sum(len(t['sections']) for t in topics))
    for t in topics:
        if not t['questions']: print('WARN no questions',t['id'])
        if not t['diagram']: print('WARN no diagram',t['id'])
if __name__=='__main__': main()
