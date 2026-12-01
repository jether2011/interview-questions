#!/usr/bin/env python3
"""Generate validated Archify architecture artifacts for System Design Lab scenarios.

P4 — deterministic generator. Reads canonical scenes from data/system-design-scenes.json,
emits one architecture candidate per scenario, then runs the archify `finalize` gates
(validate → deliver → strict check → browser-check) per artifact.

Layout contract:
  - Curated override wins: nodes carrying hand-placed x/y keep them (the positions the
    interactive canvas uses — the artifact mirrors what the learner sees).
  - Nodes without coordinates get layered-by-step placement: rank = the step at which the
    node first appears, columns flow left→right in narrative order; within a rank, one
    barycentric pass over edges from earlier ranks orders nodes to reduce crossings.
  - Fully deterministic: same input scenes → byte-identical candidates. Stable input order
    is the tiebreak everywhere.

Batch mode degrades gracefully: scenarios without geometry are skipped with a report line.
Run `python3 tools/build_design_archify.py` for the batch, `--scenario <id>` for one,
`--candidates-only` to emit candidates without running the finalize gates.
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/system-design-scenes.json'
OUTDIR = ROOT / 'archify'
DIAGRAMS = ROOT / 'diagrams'
WEB_DIAGRAMS = ROOT / 'apps/web/public/diagrams'

# Positions are scaled into archify geometry: the interactive canvas packs nodes tighter
# than archify's ~160x60 component boxes, so curated coordinates expand uniformly.
# Deterministic constant — the curated shape is preserved exactly, only spread.
POSITION_SCALE = 1.45

# Layered fallback geometry — same order of magnitude as the curated scene canvas.
LAYERED_LEFT = 60
LAYERED_TOP = 70
LAYERED_COL_GAP = 200
LAYERED_ROW_GAP = 110


def archify_bin() -> str:
    """Locate the archify CLI: ARCHIFY_BIN env, then the user-level skill install."""
    env = os.environ.get('ARCHIFY_BIN')
    if env and Path(env).exists():
        return env
    skill = Path.home() / '.agents/skills/archify/bin/archify.mjs'
    if skill.exists():
        return str(skill)
    raise SystemExit('archify CLI not found — set ARCHIFY_BIN to bin/archify.mjs')


def kind(node):
    node_id = node['id'].lower()
    text = (node['id'] + ' ' + node['label'] + ' ' + node.get('sub', '')).lower()
    if node_id in {'customer', 'restaurant', 'courier', 'dasher', 'rider', 'merchant'}:
        return 'external'
    if any(x in text for x in ['user', 'client', 'author', 'reader', 'writer']):
        return 'external'
    if any(x in text for x in ['dns', 'cdn', 'edge', 'cloud', 'observability', 'metrics', 'tracing', 'telemetry']):
        return 'cloud'
    if any(x in text for x in ['abuse', 'security', 'secret', 'auth provider', 'identity']):
        return 'security'
    if any(x in text for x in ['queue', 'stream', 'bus', 'pub/sub', 'topic', 'dlq', 'retry']):
        return 'messagebus'
    if node_id.endswith('db') or any(x in text for x in ['database', 'store', 'cache', 'redis', 'shard', 'replica', 'ledger', 'metadata', 'backup', 'index', 'projection']):
        return 'database'
    return 'backend'


def layered_positions(scenario):
    """Compute deterministic positions for nodes missing x/y.

    Rank = the step a node first appears in. Within a rank, one barycentric pass over
    edges from earlier ranks: each node's sort key is the mean rank-index of its already
    placed neighbors; nodes without earlier neighbors keep input order after connected ones.
    """
    nodes = scenario['nodes']
    index_of = {n['id']: i for i, n in enumerate(nodes)}
    positions = {}
    # rank assignment, clamped into steps bounds exactly like the old generator
    ranks = {}
    for n in nodes:
        step = min(max(n.get('step', 0), 0), max(len(scenario['steps']) - 1, 0))
        ranks.setdefault(step, []).append(n['id'])

    placed_index = {}  # node id -> within-rank index, for barycentric lookups
    for step in sorted(ranks):
        members = ranks[step]
        # single barycentric pass: mean within-rank index of neighbors in earlier ranks
        earlier_neighbors = {nid: [] for nid in members}
        for edge in scenario['edges']:
            for a, b in ((edge['from'], edge['to']), (edge['to'], edge['from'])):
                if a in earlier_neighbors and b in placed_index and b not in ranks[step]:
                    earlier_neighbors[a].append(placed_index[b])
        def sort_key(nid):
            vals = earlier_neighbors[nid]
            if vals:
                return (0, sum(vals) / len(vals), index_of[nid])
            return (1, 0, index_of[nid])
        ordered = sorted(members, key=sort_key)
        for row, nid in enumerate(ordered):
            positions[nid] = [LAYERED_LEFT + step * LAYERED_COL_GAP, LAYERED_TOP + row * LAYERED_ROW_GAP]
            placed_index[nid] = row
    return positions


def build(scenario):
    """One deterministic candidate. Curated x/y wins; layered-by-step fills the rest."""
    auto = layered_positions(scenario)
    components = []
    for node in scenario['nodes']:
        step = min(max(node.get('step', 0), 0), max(len(scenario['steps']) - 1, 0))
        item = {
            'id': node['id'],
            'type': kind(node),
            'label': node['label'],
            'sublabel': node.get('sub', ''),
            'explanation': scenario['steps'][step]['body'] if scenario['steps'] else node.get('sub', ''),
            'pos': [round(node['x'] * POSITION_SCALE), round(node['y'] * POSITION_SCALE)] if 'x' in node and 'y' in node else auto[node['id']]
        }
        components.append(item)
    connections = []
    for edge in scenario['edges']:
        item = {'from': edge['from'], 'to': edge['to'], 'label': edge.get('label', '')}
        if any(x in edge.get('label', '').lower() for x in ['async', 'requeue', 'publish', 'offload', 'event']):
            item['variant'] = 'dashed'
        connections.append(item)
    slug = 'system-design-lab-' + scenario['id']
    return {
        'schema_version': 1,
        'diagram_type': 'architecture',
        'layout': {'mode': 'auto'},
        'meta': {
            'title': scenario['title'],
            'output': 'diagrams/' + slug + '.html',
            'quality_profile': 'showcase',
            'locale': 'en'
        },
        'components': components,
        'connections': connections
    }


def finalize_one(bin_path, candidate_path, html_path, slug):
    """Run the full finalize gate chain for one candidate. Returns (ok, summary)."""
    cmd = [
        'node', bin_path, 'finalize', 'architecture', str(candidate_path), str(html_path),
        '--quality', 'showcase', '--json'
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    if proc.returncode != 0:
        tail = (proc.stdout or '')[-400:] + (proc.stderr or '')[-400:]
        return False, tail.strip() or f'exit {proc.returncode}'
    return True, 'gates passed'


def main():
    args = sys.argv[1:]
    only = None
    candidates_only = '--candidates-only' in args
    if '--scenario' in args:
        only = args[args.index('--scenario') + 1]

    data = json.loads(SOURCE.read_text())
    scenarios = data['scenarios']
    if only:
        scenarios = [s for s in scenarios if s['id'] == only]
        if not scenarios:
            raise SystemExit(f'no such scenario in {SOURCE.name}: {only}')

    OUTDIR.mkdir(exist_ok=True)
    written, skipped, finalized, failed = [], [], [], []
    bin_path = None if candidates_only else archify_bin()

    for scenario in scenarios:
        slug = 'system-design-lab-' + scenario['id']
        if not scenario.get('nodes') or not scenario.get('edges'):
            skipped.append(scenario['id'])
            print(f'skip {scenario["id"]}: no geometry yet (outline)')
            continue
        candidate = build(scenario)
        candidate_path = OUTDIR / (slug + '.json')
        candidate_path.write_text(json.dumps(candidate, indent=2, ensure_ascii=False) + '\n')
        written.append(candidate_path)
        if candidates_only:
            continue
        html_path = DIAGRAMS / (slug + '.html')
        ok, summary = finalize_one(bin_path, candidate_path, html_path, slug)
        if ok:
            finalized.append(scenario['id'])
            print(f'ok   {scenario["id"]}: {summary}')
        else:
            failed.append(scenario['id'])
            print(f'FAIL {scenario["id"]}: {summary}')

    # sync delivered artifacts into the SaaS public dir (identical copies, per repo convention)
    synced = 0
    if finalized and WEB_DIAGRAMS.exists():
        for sid in finalized:
            src = DIAGRAMS / ('system-design-lab-' + sid + '.html')
            dst = WEB_DIAGRAMS / src.name
            if src.exists():
                shutil.copy2(src, dst)
                synced += 1

    print(f'\narchify batch: {len(written)} candidates, {len(finalized)} finalized, '
          f'{len(failed)} failed, {len(skipped)} skipped, {synced} synced to web public')
    if failed:
        sys.exit(1)


if __name__ == '__main__':
    main()
