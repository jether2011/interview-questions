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
        while i<len(lines) and not lines[i].startswith('| Question |'): i+=1
        if i<len(lines):
            i+=2
            while i<len(lines) and lines[i].strip().startswith('|'):
                parts=split_row(lines[i])
                if parts and len(parts)>=3 and not set(parts[0])<=set('-: '):
                    questions.append({'question':parts[0], 'answer':parts[1], 'references':refs_from_cell(parts[2],refmap)})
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
    return {'id':Path(path).stem,'title':title,'category':category,'summary':summary,'sourcePath':path.replace('ai/','../ai/') if path.startswith('ai/') else '../'+path,'diagram':diagram,'questions':questions,'sections':sections,'references':allrefs}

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
