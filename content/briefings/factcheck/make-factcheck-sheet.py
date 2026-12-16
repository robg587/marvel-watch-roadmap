# Builds FACTCHECK-blank.xlsx: one row per factual claim in the 24 draft briefing cards, for human reviewers.
# Run: python3 content/briefings/factcheck/make-factcheck-sheet.py
# Nothing here was checked against a source. The sheet is for people to do that.
import json, os, sys
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from claims import C
D = json.load(open(os.path.join(here, '..', 'cards-draft.json')))
cards = {c['id']: (t['title'], c) for t in D['targets'].values() for c in t['cards']}
E = {}
for line in open(os.path.join(here, 'titles.tsv')):
    i, t = line.rstrip('\n').split('\t'); E[i] = t
# sanity: every card has claims, every claim's titles are known, and note titles a claim needs that the card doesn't list
assert set(cards) == {c[0] for c in C}, 'cards without claims: %s' % (set(cards) - {c[0] for c in C})
extra = []
for cid, claim, frm, where, flag in C:
    for f in [x.strip() for x in frm.split(',')]:
        assert f in E, f
        if f not in cards[cid][1]['from']: extra.append((cid, f))
wb = Workbook(); ws = wb.active; ws.title = 'Start here'
for i, t in enumerate([
    'Briefing cards: claim-by-claim fact check', '',
    'The 24 draft cards are split into single claims, one per row. Please mark each claim on your own.',
    'Nobody has checked these claims yet. The "Where to look" hints were written from memory and can be wrong too.', '',
    'How to check a claim',
    '1. The title itself is the main source. Rewatch the scene if you can, or use your own clear memory of it.',
    '2. For a second source, use something official: the studio\'s own page or synopsis for the title, the streaming service\'s description, or press notes.',
    '3. Fan wikis, Wikipedia and recap sites are fine for finding where to look. Don\'t mark a claim correct on them alone.',
    '4. Write what you used in "Source used", like "rewatched ep 6" or "studio synopsis".', '',
    'Verdicts: Correct, Partly (true but worded wrong or too strong), Wrong, Can\'t tell.',
    'Also mark "Spoils the target?" if the claim gives away anything about the movie the card is written FOR.',
    'Spoilers for the older titles are expected. That\'s what the card replaces.', '',
    '"My doubt" is where the writer was least sure. An empty cell means no specific doubt. It does not mean checked.',
    'A card can be used only when every claim is Correct from two reviewers, and no claim spoils the target.'], 1):
    c = ws.cell(row=i, column=1, value=t); c.alignment = Alignment(wrap_text=True)
    if i in (1,): c.font = Font(bold=True, size=16)
    if t.startswith('How to check'): c.font = Font(bold=True)
ws.column_dimensions['A'].width = 110
cs = wb.create_sheet('Claims')
cs.append(['Claim', 'Card', 'For', 'Claim text', 'Comes from', 'Where to look', 'My doubt', 'Verdict', 'Spoils the target?', 'Source used', 'Fix or note'])
for c in cs[1]: c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='EEEEEE')
v = DataValidation(type='list', formula1='"Correct,Partly,Wrong,Can\'t tell"', allow_blank=True); cs.add_data_validation(v)
yn = DataValidation(type='list', formula1='"No,Yes,Not sure"', allow_blank=True); cs.add_data_validation(yn)
n = {}
for cid, claim, frm, where, flag in C:
    n[cid] = n.get(cid, 0) + 1
    cs.append([f'{cid}.{n[cid]}', cid, cards[cid][0], claim, ', '.join(E[f.strip()] for f in frm.split(',')), where, flag, None, None, None, None])
    r = cs.max_row; v.add(f'H{r}'); yn.add(f'I{r}')
    for col in 'DEFGK': cs[f'{col}{r}'].alignment = Alignment(wrap_text=True, vertical='top')
for col, w in zip('ABCDEFGHIJK', [11, 11, 18, 60, 26, 26, 40, 11, 11, 22, 34]): cs.column_dimensions[col].width = w
cs.freeze_panes = 'D2'
fs = wb.create_sheet('Full cards')
fs.append(['Card', 'For', 'Full card text', 'Card lists these sources', 'Claims also need'])
for c in fs[1]: c.font = Font(bold=True)
for cid, (title, c) in cards.items():
    fs.append([cid, title, c['text'], ', '.join(E[f] for f in c['from']), ', '.join(E[f] for k, f in extra if k == cid)])
    fs[f'C{fs.max_row}'].alignment = Alignment(wrap_text=True, vertical='top')
for col, w in zip('ABCDE', [11, 20, 90, 40, 30]): fs.column_dimensions[col].width = w
wb.save(os.path.join(here, 'FACTCHECK-blank.xlsx'))
print(len(C), 'claims,', len(cards), 'cards. Claims needing a title the card does not list:', extra)
