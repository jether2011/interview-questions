#!/usr/bin/env python3
"""Repository validation for the interview study platform."""
import json,re,sys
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
        for q in t.get('questions',[]):
            if not q.get('answer'): errors.append(f"{t.get('id')} empty answer: {q.get('question')}")
            if not q.get('references'): errors.append(f"{t.get('id')} missing references: {q.get('question')}")
# Static assets.
for rel in ['index.html','app/index.html','app/system-design.html','app/assets/app.css','app/assets/redesign.css','app/assets/study.js','app/assets/design.js','app/assets/excalidraw-loader.js','.github/workflows/pages.yml']:
    if not (ROOT/rel).exists(): errors.append(f'missing {rel}')
if errors:
    print('VALIDATION FAILED')
    for e in errors: print('-',e)
    sys.exit(1)
print(f'VALIDATION PASSED: {len(md_files)} markdown files, {len(data.get("topics",[])) if data_path.exists() else 0} app topics')
