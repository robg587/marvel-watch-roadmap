# Scores frozen R05 raw output against the author's frozen answers. Run by the author or a neutral scorer, after the freeze.
# Run: python3 eval/r05/score-r05.py <answers.xlsx> <raw-results.json> <out R05-SCORES.xlsx>
# List and Time cases get automatic counts. Behavior and Spoiler cases need a person: the sheet shows what the page
# recorded and leaves the verdict blank. Automatic counts can be overruled in the "Scorer verdict" column, with a note.
import hashlib, json, re, sys
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, Alignment, PatternFill
ans_f, raw_f, out_f = sys.argv[1:4]
norm = lambda s: re.sub(r'[^a-z0-9]', '', str(s).lower())
titles = lambda s: [t.strip() for t in str(s or '').split(';') if t.strip() and t.strip().lower() != 'none']
wb = load_workbook(ans_f, read_only=True)
rows = list(wb['Answers'].iter_rows(values_only=True)); hdr = rows[0]
A = {r[0]: dict(zip(hdr, r)) for r in rows[1:] if r[0] and any(r[1:])}
kinds = {}
if 'Cases' in wb.sheetnames:
    cr = list(wb['Cases'].iter_rows(values_only=True)); ch = cr[0]
    kinds = {r[0]: dict(zip(ch, r)).get('Kind') or 'List' for r in cr[1:] if r[0]}
raw = json.load(open(raw_f)); R = {r['id']: r for r in raw['results']}
out = Workbook(); ws = out.active; ws.title = 'Scores'
cols = ['ID', 'Kind', 'Target', 'Run status', 'Recommended (last state)', 'Must include missing', 'Must-not included', 'Extra (not required, not allowed)',
        'TP', 'FN', 'FP', 'Automatic result', 'Within time?', 'What the page recorded', 'Expected (author)', 'How sure (author)', 'Scorer verdict', 'Scorer note']
ws.append(cols)
for c in ws[1]: c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='EEEEEE'); c.alignment = Alignment(wrap_text=True)
for cid, a in A.items():
    r, kind = R.get(cid), kinds.get(cid, 'List')
    if not r:
        ws.append([cid, kind, '', 'Not run']); continue
    st = r['states'][-1] if r['states'] else {}
    must, fine, bad = titles(a.get('Must include')), titles(a.get('Fine either way')), titles(a.get('Must not include'))
    if kind == 'Time':
        fit = (st.get('fit') or {}).get('plan') if st else None
        got = [x['title'] for x in fit['recommended']] if fit else []
        within = (fit['minutesUsed'] <= (st['fit']['minutes'])) if fit else None
        recorded = (st.get('fit') or {}).get('text') or 'No time plan recorded (feature missing on this build?)'
    else:
        got = [c['title'] for c in st.get('cards', []) if not c.get('seen')]
        within = None
        recorded = '\n'.join(f"{c['title']}: {c.get('explanation') or ''} {c.get('description') or ''}".strip() for c in st.get('cards', []))
        if kind in ('Spoiler', 'Behavior'):
            recorded = '\n\n'.join(f"[{s['label']}] {s.get('summary') or ''} | warning: {s.get('warning') or '-'} | cards: " +
                                   ', '.join(c['title'] for c in s.get('cards', [])) +
                                   ('\n' + '\n'.join(f"  {c['title']}: {c.get('explanation') or ''} {c.get('description') or ''}" for c in s.get('cards', [])) if kind == 'Spoiler' else '') +
                                   (f"\n  goal card: {s.get('goalCard')}" if kind == 'Spoiler' and s.get('goalCard') else '')
                                   for s in r['states'])
    G = {norm(t) for t in got}; M = {norm(t) for t in must}; F = {norm(t) for t in fine}; X = {norm(t) for t in bad}
    miss = [t for t in must if norm(t) not in G]; hitbad = [t for t in got if norm(t) in X]
    extra = [t for t in got if norm(t) not in M | F | X]
    tp, fn, fp = len(M & G), len(miss), len(hitbad) + len(extra)
    auto = '' if kind in ('Behavior', 'Spoiler') else ('Not scorable' if r['status'] != 'Successfully executed' else ('Pass' if fn == 0 and fp == 0 and within is not False else 'Fail'))
    ws.append([cid, kind, r.get('target'), r['status'], '; '.join(got), '; '.join(miss), '; '.join(hitbad), '; '.join(extra),
               tp if kind in ('List', 'Time') else None, fn if kind in ('List', 'Time') else None, fp if kind in ('List', 'Time') else None,
               auto, within, recorded[:32000], a.get('Expected behavior (Behavior cases)') or a.get('Must not reveal (Spoiler cases)') or a.get('Why'), a.get('How sure')])
for row in ws.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
for col, w in zip('ABCDEFGHIJKLMNOPQR', [9, 9, 24, 14, 36, 24, 20, 24, 5, 5, 5, 11, 8, 60, 40, 10, 12, 30]): ws.column_dimensions[col].width = w
ws.freeze_panes = 'B2'
m = out.create_sheet('Provenance')
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
for k, v in [('Answers file', ans_f), ('Answers sha256', sha(ans_f)), ('Raw results', raw_f), ('Raw results sha256', sha(raw_f)),
             ('Build page sha256', raw['meta'].get('pageSha256')), ('Build commit', raw['meta'].get('commit')), ('App engine', raw['meta'].get('appVersion')),
             ('Run at', raw['meta'].get('executedAt')),
             ('Rules', 'List: pass needs every must-include title and nothing outside must-include plus fine-either-way. Time: the same on the time plan, and within the time. Behavior and Spoiler: scorer verdict only.')]:
    m.append([k, v])
m.column_dimensions['A'].width = 20; m.column_dimensions['B'].width = 90
out.save(out_f)
print('scored', len(A), 'cases into', out_f)
