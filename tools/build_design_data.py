#!/usr/bin/env python3
"""Generate the browser-consumable System Design Lab scenario catalog."""
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
source=ROOT/'data/system-design-scenes.json'
out=ROOT/'app/assets/design-data.js'

def main():
    data=json.loads(source.read_text())
    scenarios=data.get('scenarios',[])
    required={'id','title','summary','nodes','edges','steps','checklist','focus'}
    for scenario in scenarios:
        missing=required-set(scenario)
        if missing: raise SystemExit(f"{scenario.get('id','?')} missing {sorted(missing)}")
        ids={n['id'] for n in scenario['nodes']}
        if len(ids)!=len(scenario['nodes']): raise SystemExit(f"{scenario['id']} has duplicate node ids")
        for edge in scenario['edges']:
            if edge['from'] not in ids or edge['to'] not in ids:
                raise SystemExit(f"{scenario['id']} edge references missing node: {edge}")
        if len(scenario['focus'])<len(scenario['steps']):
            raise SystemExit(f"{scenario['id']} needs one focus node per step")
        for node_id in scenario['focus']:
            if node_id not in ids: raise SystemExit(f"{scenario['id']} focus references missing node {node_id}")
    payload={'generatedBy':'tools/build_design_data.py','scenarios':scenarios}
    out.write_text('window.DESIGN_SCENARIOS = '+json.dumps(payload,ensure_ascii=False,indent=2)+';\n')
    print('design scenarios',len(scenarios),'nodes',sum(len(s['nodes']) for s in scenarios),'steps',sum(len(s['steps']) for s in scenarios))
if __name__=='__main__': main()
