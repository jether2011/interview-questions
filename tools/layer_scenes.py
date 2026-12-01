#!/usr/bin/env python3
"""Materialize x/y positions for scene nodes missing coordinates, using the same
deterministic layered-by-step algorithm as the Archify generator (P4) — rank =
first-appearance step, one barycentric pass, input-order tiebreak. Positions are
written back into data/system-design-scenes.json so both the interactive canvas
and the Archify pipeline share identical curated geometry."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/system-design-scenes.json'

LAYERED_LEFT = 60
LAYERED_TOP = 70
LAYERED_COL_GAP = 200
LAYERED_ROW_GAP = 110


def layered_positions(scenario):
    nodes = scenario['nodes']
    index_of = {n['id']: i for i, n in enumerate(nodes)}
    positions = {}
    ranks = {}
    for n in nodes:
        step = min(max(n.get('step', 0), 0), max(len(scenario['steps']) - 1, 0))
        ranks.setdefault(step, []).append(n['id'])
    placed_index = {}
    for step in sorted(ranks):
        members = ranks[step]
        earlier = {nid: [] for nid in members}
        for edge in scenario['edges']:
            for a, b in ((edge['from'], edge['to']), (edge['to'], edge['from'])):
                if a in earlier and b in placed_index and b not in ranks[step]:
                    earlier[a].append(placed_index[b])
        def key(nid):
            vals = earlier[nid]
            return (0, sum(vals) / len(vals), index_of[nid]) if vals else (1, 0, index_of[nid])
        for row, nid in enumerate(sorted(members, key=key)):
            positions[nid] = (LAYERED_LEFT + step * LAYERED_COL_GAP, LAYERED_TOP + row * LAYERED_ROW_GAP)
            placed_index[nid] = row
    return positions


def main():
    data = json.loads(SOURCE.read_text())
    filled = 0
    for sc in data['scenarios']:
        missing = [n for n in sc['nodes'] if 'x' not in n or 'y' not in n]
        if not missing:
            continue
        pos = layered_positions(sc)
        for n in missing:
            x, y = pos[n['id']]
            # canvas node is 140x60 — keep inside the 1000x560 viewBox
            n['x'] = min(x, 820)
            n['y'] = min(y, 480)
            filled += 1
    SOURCE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    print(f'layered positions materialized for {filled} nodes')


if __name__ == '__main__':
    main()
