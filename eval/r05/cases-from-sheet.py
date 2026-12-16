# Turns the author's Cases tab into cases.json for eval/blind/run.js. Reads no answers.
# Run: python3 eval/r05/cases-from-sheet.py <cases-only.xlsx> <out cases.json>
import json, sys
from openpyxl import load_workbook
src, out = sys.argv[1], sys.argv[2]
wb = load_workbook(src, read_only=True)
if 'Answers' in wb.sheetnames:
    sys.exit('This file still has the Answers tab. Don\'t open it. Ask the author for the copy without answers.')
LEVEL = {'Crash course': 'crash', 'Essentials': 'ess', 'Full context': 'full'}
ONOFF = {'On': True, 'Off': False}
CH = {'TV off': ('tv', False), 'TV on': ('tv', True), 'Other studios off': ('ext', False), 'Other studios on': ('ext', True),
      'Key episodes on': ('key', True), 'Key episodes off': ('key', False), 'Hide seen on': ('hide', True), 'Hide seen off': ('hide', False),
      'Level: Crash course': ('level', 'crash'), 'Level: Essentials': ('level', 'ess'), 'Level: Full context': ('level', 'full'),
      'Story order': ('order', 'story'), 'Release order': ('order', 'rel')}
titles = lambda s: [t.strip() for t in str(s or '').split(';') if t.strip()]
cases, problems = [], []
rows = list(wb['Cases'].iter_rows(values_only=True))
hdr = rows[0]; col = {h: i for i, h in enumerate(hdr)}
for r in rows[1:]:
    g = lambda h: r[col[h]] if col[h] < len(r) else None
    if not g('Target'): continue
    cid, kind = g('ID'), g('Kind') or 'List'
    s = {'level': LEVEL.get(g('Level'), 'ess')}
    for k, h in (('tv', 'TV'), ('ext', 'Other studios'), ('key', 'Key episodes'), ('hide', 'Hide seen')):
        if g(h) in ONOFF: s[k] = ONOFF[g(h)]
    s['seen'] = titles(g('Already seen'))
    steps = [{'do': 'record', 'label': 'start'}]
    for n in (1, 2, 3):
        v = g(f'Then change {n}')
        if not v: continue
        v = str(v).strip()
        if v.lower().startswith('mark seen:'): steps.append({'do': 'seenTitle', 'title': v.split(':', 1)[1].strip()})
        elif v in CH: k, val = CH[v]; steps.append({'do': k, 'value': val})
        else: problems.append(f'{cid}: change "{v}" not understood, skipped'); continue
        steps.append({'do': 'record', 'label': f'after change {n}'})
    if kind == 'Time':
        h = g('Hours (Time cases)')
        try: m = round(float(h) * 60)
        except (TypeError, ValueError): problems.append(f'{cid}: Time case without hours'); m = None
        if m: steps += [{'do': 'fit', 'minutes': m}, {'do': 'record', 'label': f'fit {m} minutes'}]
    cases.append({'id': cid, 'category': f'{g("Area")} ({kind})', 'kind': kind, 'target': g('Target'), 'settings': s, 'steps': steps,
                  'screenshots': kind in ('Spoiler', 'Behavior')})
json.dump(cases, open(out, 'w'), indent=1)
print(len(cases), 'cases written to', out)
for p in problems: print('note:', p)
