#!/usr/bin/env python3
"""Generate Archify architecture candidates from canonical System Design Lab scenes."""
import json, re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
source=ROOT/'data/system-design-scenes.json'
outdir=ROOT/'archify'

def kind(node):
    node_id=node['id'].lower()
    text=(node['id']+' '+node['label']+' '+node.get('sub','')).lower()
    if node_id in {'customer','restaurant','courier','dasher','rider','merchant'}: return 'external'
    if any(x in text for x in ['user','client','author','reader','writer']): return 'external'
    if any(x in text for x in ['dns','cdn','edge','cloud','observability','metrics','tracing','telemetry']): return 'cloud'
    if any(x in text for x in ['abuse','security','secret','auth provider','identity']): return 'security'
    if any(x in text for x in ['queue','stream','bus','pub/sub','topic','dlq','retry']): return 'messagebus'
    if node_id.endswith('db') or any(x in text for x in ['database','store','cache','redis','shard','replica','ledger','metadata','backup','index','projection']): return 'database'
    return 'backend'

def build(scenario):
    components=[]
    for node in scenario['nodes']:
        step=min(max(node.get('step',0),0),len(scenario['steps'])-1)
        item={
            'id':node['id'],
            'type':kind(node),
            'label':node['label'],
            'sublabel':node.get('sub',''),
            'explanation':scenario['steps'][step]['body']
        }
        components.append(item)
    connections=[]
    for edge in scenario['edges']:
        item={'from':edge['from'],'to':edge['to'],'label':edge.get('label','')}
        if any(x in edge.get('label','').lower() for x in ['async','requeue','publish','offload','event']): item['variant']='dashed'
        connections.append(item)
    slug='system-design-lab-'+scenario['id']
    return {
        'schema_version':1,
        'diagram_type':'architecture',
        'layout':{'mode':'auto'},
        'meta':{
            'title':scenario['title'],
            'output':'diagrams/'+slug+'.html',
            'quality_profile':'showcase',
            'locale':'en'
        },
        'components':components,
        'connections':connections
    }

def main():
    data=json.loads(source.read_text())
    written=[]
    for scenario in data['scenarios']:
        candidate=build(scenario)
        path=outdir/('system-design-lab-'+scenario['id']+'.json')
        path.write_text(json.dumps(candidate,indent=2,ensure_ascii=False)+'\n')
        written.append(path)
    print('archify candidates',len(written))
if __name__=='__main__': main()
