# Scores two returned cast review sheets (backlog B2). Prepares decisions only. It changes nothing in the app.
# Run: python3 review/score-review.py <reviewer1.xlsx> <reviewer2.xlsx> [out-prefix]
# Writes <out-prefix>-agreement.json and <out-prefix>-proposals.csv (default prefix: review/R)
#  - Agreement: percent agreement and Cohen's kappa on the role column, over rows both reviewers answered
#    with a real role ("Not sure" and blanks are left out and counted).
#  - Proposals: rows where both reviewers agree with each other but not with the app. Only these are candidates.
#    Each still needs a written reason before it is adopted (see CAST-REVIEW.md).
import csv, json, os, sys
from collections import Counter
from openpyxl import load_workbook

here = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) < 3:
    sys.exit('usage: python3 review/score-review.py <reviewer1.xlsx> <reviewer2.xlsx> [out-prefix]')
f1, f2 = sys.argv[1], sys.argv[2]
prefix = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, 'R')
key = json.load(open(os.path.join(here, 'cast-current.json')))
APP = {f"{r['id']}|{r['ch']}": ('Lead' if r['cur'] == 'Lead' else 'Co-lead with an arc') for r in key['rows']}
APP_TEAM = {f"{t['tk']}|{t['m']}": 'Core member' for t in key['teams']}
ROLES = ['Lead', 'Co-lead with an arc', 'Support', 'Cameo', 'Not in it']

def read(path):
    wb = load_workbook(path, data_only=True)
    out = {'roles': {}, 'notes': {}, 'missing': {}, 'teams': {}}
    for row in wb['Characters'].iter_rows(min_row=2, values_only=True):
        t, y, ty, ch, role, note, rk = (list(row) + [None] * 7)[:7]
        if not rk: continue
        if rk.endswith('|_missing'):
            if role or note: out['missing'][rk] = ' '.join(str(x) for x in (role, note) if x)
            continue
        out['roles'][rk] = (role or '').strip()
        if note: out['notes'][rk] = str(note)
    for row in wb['Teams'].iter_rows(min_row=2, values_only=True):
        team, person, core, note, rk = (list(row) + [None] * 5)[:5]
        if rk and not rk.split('|')[1].startswith('_'): out['teams'][rk] = (core or '').strip()
        elif rk and (core or note): out['missing'][rk] = ' '.join(str(x) for x in (person, core, note) if x)
    return out

def kappa(a, b, cats):
    n = len(a)
    if not n: return None
    po = sum(x == y for x, y in zip(a, b)) / n
    ca, cb = Counter(a), Counter(b)
    pe = sum(ca[c] * cb[c] for c in cats) / (n * n)
    return None if pe == 1 else (po - pe) / (1 - pe)

A, B = read(f1), read(f2)
both = [k for k in APP if A['roles'].get(k) in ROLES and B['roles'].get(k) in ROLES]
skipped = len(APP) - len(both)
ra, rb = [A['roles'][k] for k in both], [B['roles'][k] for k in both]
agree = [k for k in both if A['roles'][k] == B['roles'][k]]
tb = [k for k in APP_TEAM if A['teams'].get(k) in ('Core member', 'Not core') and B['teams'].get(k) in ('Core member', 'Not core')]
res = {
    'files': [os.path.basename(f1), os.path.basename(f2)],
    'characterRows': len(APP), 'bothAnswered': len(both), 'leftOutNotSureOrBlank': skipped,
    'percentAgreement': round(len(agree) / len(both), 3) if both else None,
    'cohensKappa': round(kappa(ra, rb, ROLES), 3) if both else None,
    'reviewersAgreeWithApp': sum(A['roles'][k] == APP[k] for k in agree),
    'reviewersAgreeAgainstApp': sum(A['roles'][k] != APP[k] for k in agree),
    'teamRowsBothAnswered': len(tb),
    'teamAgreement': round(sum(A['teams'][k] == B['teams'][k] for k in tb) / len(tb), 3) if tb else None,
    'missingSuggestions': {'reviewer1': A['missing'], 'reviewer2': B['missing']},
}
with open(prefix + '-agreement.json', 'w') as f: json.dump(res, f, indent=1)
with open(prefix + '-proposals.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['row_key', 'title_id', 'character', 'app_now', 'both_reviewers', 'note_1', 'note_2', 'decision', 'reason'])
    for k in agree:
        if A['roles'][k] != APP[k]:
            tid, chk = k.split('|')
            w.writerow([k, tid, chk, APP[k], A['roles'][k], A['notes'].get(k, ''), B['notes'].get(k, ''), '', ''])
    for k in tb:
        if A['teams'][k] == B['teams'][k] and A['teams'][k] != APP_TEAM[k]:
            w.writerow([k, 'team', k.split('|')[1], 'Core member', A['teams'][k], '', '', '', ''])
print(json.dumps({k: v for k, v in res.items() if k != 'missingSuggestions'}, indent=1))
print('wrote', prefix + '-agreement.json and', prefix + '-proposals.csv')
