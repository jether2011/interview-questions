#!/usr/bin/env python3
"""Repository validation for the interview study platform."""
import json,re,sys,subprocess
from pathlib import Path
from urllib.parse import unquote,urlparse
ROOT=Path(__file__).resolve().parents[1]
errors=[]
md_files=sorted(ROOT.glob('*.md'))+sorted((ROOT/'ai').glob('*.md'))
link_re=re.compile(r'\[[^\]]*\]\(([^)]+)\)')
for p in md_files:
    text=p.read_text()
    for target in link_re.findall(text):
        target=target.strip().split()[0] if target.strip() else target
        if not target or target.startswith(('#','http://','https://','mailto:')): continue
        clean=unquote(urlparse(target).path)
        if not clean or clean.startswith('data:'): continue
        dest=(p.parent/clean).resolve()
        try: dest.relative_to(ROOT)
        except ValueError: continue
        if not dest.exists(): errors.append(f'{p.relative_to(ROOT)} -> missing {target}')
# Every topic should expose a question bank and an Archify artifact.
for p in md_files:
    if p.name in {'README.md','AGENTS.md','IMPLEMENTATION_PLAN.md'}: continue
    text=p.read_text()
    if '## Interview Question Bank' not in text and p.parent.name!='ai': errors.append(f'{p.relative_to(ROOT)} missing question bank')
# Data catalog integrity.
data_path=ROOT/'app/assets/data.js'
if not data_path.exists(): errors.append('app/assets/data.js missing; run tools/build_study_data.py')
else:
    raw=data_path.read_text()
    try:
        data=json.loads(re.sub(r'^window\.STUDY_DATA = |;\s*$','',raw.strip()))
    except Exception as e:
        errors.append(f'app/assets/data.js invalid JSON payload: {e}'); data={'topics':[]}
    for t in data.get('topics',[]):
        if not t.get('questions'): errors.append(f"{t.get('id')} has no questions")
        if not t.get('sections'): errors.append(f"{t.get('id')} has no detailed sections")
        if t.get('diagram'):
            dp=(ROOT/'app'/t['diagram']).resolve() if t['diagram'].startswith('../') else (ROOT/'app'/t['diagram']).resolve()
            # ../diagrams from app/ resolves to repository diagrams/.
            if not dp.exists(): errors.append(f"{t.get('id')} missing diagram {t['diagram']}")
        else: errors.append(f"{t.get('id')} missing diagram")
        visuals=t.get('visuals') or []
        for q in t.get('questions',[]):
            if not q.get('answer'): errors.append(f"{t.get('id')} empty answer: {q.get('question')}")
            if not q.get('references'): errors.append(f"{t.get('id')} missing references: {q.get('question')}")
            visual=next((v for v in visuals if v.get('id')==q.get('visual','default')),None) or next((v for v in visuals if v.get('id')=='default'),None)
            if visual and visual.get('nodes'):
                node_ids={n.get('id') for n in visual.get('nodes',[])}
                if q.get('focus') not in node_ids: errors.append(f"{t.get('id')} invalid visual focus for: {q.get('question')}")
# Static assets.
for rel in ['index.html','app/index.html','app/system-design.html','app/assets/app.css','app/assets/redesign.css','app/assets/study.js','app/assets/visual-lessons.js','app/manifest.webmanifest','app/assets/brand/favicon.ico','app/assets/brand/jinterview-icon-512.png','app/assets/fonts/Inter-Variable.woff2','app/assets/fonts/SpaceGrotesk-Variable.woff2','app/assets/media/food-delivery-visual-lesson.mp4','app/assets/design.js','app/assets/excalidraw-loader.js','app/assets/design-data.js','data/system-design-scenes.json','tools/build_design_data.py','tools/build_design_archify.py','.github/workflows/pages.yml']:
    if not (ROOT/rel).exists(): errors.append(f'missing {rel}')
# System Design Lab scenario catalog integrity.
design_data_path=ROOT/'app/assets/design-data.js'
if design_data_path.exists():
    try:
        design_data=json.loads(re.sub(r'^window\.DESIGN_SCENARIOS = |;\s*$','',design_data_path.read_text().strip()))
        for scenario in design_data.get('scenarios',[]):
            slug=scenario.get('id')
            artifact=ROOT/'diagrams'/('system-design-lab-'+slug+'.html')
            candidate=ROOT/'archify'/('system-design-lab-'+slug+'.json')
            if not artifact.exists(): errors.append(f'missing scenario Archify artifact {artifact.relative_to(ROOT)}')
            if not candidate.exists(): errors.append(f'missing scenario Archify candidate {candidate.relative_to(ROOT)}')
            if len(scenario.get('focus',[]))<len(scenario.get('steps',[])): errors.append(f'{slug} missing per-step Archify focus')
            node_steps={n.get('id'):n.get('step',0) for n in scenario.get('nodes',[])}
            for idx,focus in enumerate(scenario.get('focus',[])[:len(scenario.get('steps',[]))]):
                if focus not in node_steps: errors.append(f'{slug} step {idx+1} focus missing node {focus}')
                elif node_steps[focus]>idx: errors.append(f'{slug} step {idx+1} focus {focus} is not visible yet')
    except Exception as e:
        errors.append(f'app/assets/design-data.js invalid: {e}')

# Guided visual lesson metadata integrity.
try:
    node_check=subprocess.run(['node',str(ROOT/'tools/validate_visual_lessons.js')],cwd=ROOT,capture_output=True,text=True,timeout=15)
    if node_check.returncode: errors.append(node_check.stdout.strip()+node_check.stderr.strip())
except Exception as e:
    errors.append(f'visual lesson validator failed to run: {e}')

if errors:
    print('VALIDATION FAILED')
    for e in errors: print('-',e)
    sys.exit(1)
print(f'VALIDATION PASSED: {len(md_files)} markdown files, {len(data.get("topics",[])) if data_path.exists() else 0} app topics')
