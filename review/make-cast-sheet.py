# Builds the blank cast review workbook for outside reviewers (backlog B2).
# Reviewers see the characters to rate but NOT how the app currently rates them, so they aren't anchored.
# The current ratings stay in cast-current.json, which is the key for scoring and is not sent out.
# Run: python3 review/make-cast-sheet.py   writes review/CAST-REVIEW-blank.xlsx
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, 'cast-current.json')))
wb = Workbook()

# ---------- Start here ----------
ws = wb.active
ws.title = 'Start here'
lines = [
    ('Marvel watch roadmap: cast review', 'h'),
    ('Thanks for helping. This takes about 45 to 60 minutes. You can stop and come back.', ''),
    ('', ''),
    ('What this is for', 'b'),
    ('The app decides what to watch before a title partly from who the main characters are. One person entered those roles. This review checks them.', ''),
    ('Please do it on your own. Don\'t compare answers with the other reviewer until you have both sent your sheet back.', ''),
    ('', ''),
    ('What to do', 'b'),
    ('1. On the "Characters" tab, pick a role for each character in each title, using the definitions below.', ''),
    ('2. If you are unsure, pick "Not sure". That is a useful answer. Don\'t guess.', ''),
    ('3. At the end of each title there is a row for anyone important who is missing. Add names there.', ''),
    ('4. On the "Teams" tab, say whether each person is a core member of the team.', ''),
    ('5. Add a short note wherever your answer needs a reason. Notes are optional.', ''),
    ('6. Save the file with your first name in the file name and send it back.', ''),
    ('', ''),
    ('Roles', 'b'),
    ('Lead: the story is about them. A team can be the lead (for example The Avengers).', ''),
    ('Co-lead with an arc: a main character whose own story moves forward in this title.', ''),
    ('Support: an important character, but their own story does not really move.', ''),
    ('Cameo: a short appearance, a scene or two.', ''),
    ('Not in it: they do not appear.', ''),
    ('Not sure: you don\'t know the title well enough.', ''),
    ('', ''),
    ('Spoilers', 'b'),
    ('The sheet names characters but describes no plots. Your notes may mention plot points. They will not be shown in the app.', ''),
    ('', ''),
    ('What happens next', 'b'),
    ('Only changes both reviewers agree on will be adopted. Every disagreement is logged with how it was decided. Agreement between reviewers is reported.', ''),
]
for i, (t, s) in enumerate(lines, 1):
    c = ws.cell(row=i, column=1, value=t)
    c.alignment = Alignment(wrap_text=True, vertical='top')
    if s == 'h': c.font = Font(bold=True, size=16)
    if s == 'b': c.font = Font(bold=True, size=12)
ws.column_dimensions['A'].width = 110
ws.cell(row=len(lines) + 2, column=1, value='Reviewer first name:').font = Font(bold=True)
ws.cell(row=len(lines) + 3, column=1, value='How well do you know Marvel films and shows? (casual / regular / deep fan):').font = Font(bold=True)

# ---------- Characters ----------
ch = wb.create_sheet('Characters')
hdr = ['Title', 'Year', 'Type', 'Character', 'Your role', 'Note (optional)', 'row_key']
ch.append(hdr)
for c in ch[1]: c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='EEEEEE')
roles = DataValidation(type='list', formula1='"Lead,Co-lead with an arc,Support,Cameo,Not in it,Not sure"', allow_blank=True)
ch.add_data_validation(roles)
by_title = {t['id']: [] for t in data['titles']}
meta = {t['id']: t for t in data['titles']}
for r in data['rows']:
    by_title[r['id']].append(r)
order = sorted(by_title, key=lambda i: (meta[i]['y'], meta[i]['t']))
grey = PatternFill('solid', fgColor='F7F7F7')
for tid in order:
    rs = sorted(by_title[tid], key=lambda r: r['name'])
    for r in rs:
        ch.append([r['t'], int(r['y']), r['ty'], r['name'], None, None, f"{tid}|{r['ch']}"])
        roles.add(f'E{ch.max_row}')
    m = meta[tid]
    ch.append([m['t'], int(m['y']), m['ty'], 'Anyone important missing? Name them and give each a role:' if rs else 'No characters listed yet. Name the main ones and give each a role:', None, None, f'{tid}|_missing'])
    for c in ch[ch.max_row]: c.fill = grey
    ch.cell(row=ch.max_row, column=4).font = Font(italic=True)
for col, w in zip('ABCDEFG', [42, 7, 9, 44, 22, 50, 4]):
    ch.column_dimensions[col].width = w
ch.column_dimensions['G'].hidden = True
ch.freeze_panes = 'A2'

# ---------- Teams ----------
tm = wb.create_sheet('Teams')
tm.append(['Team', 'Person', 'Core member?', 'Note (optional)', 'row_key'])
for c in tm[1]: c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='EEEEEE')
core = DataValidation(type='list', formula1='"Core member,Not core,Not sure"', allow_blank=True)
tm.add_data_validation(core)
for t in data['teams']:
    tm.append([t['team'], t['name'], None, None, f"{t['tk']}|{t['m']}"])
    core.add(f'C{tm.max_row}')
for team in sorted({t['team'] for t in data['teams']}):
    tm.append([team, 'Anyone else core to this team? Name them:', None, None, f'{team}|_missing'])
tm.append(['The Thunderbolts', 'Also consider every other member of the Thunderbolts* team', None, None, 'thunderbolts|_all'])
for col, w in zip('ABCDE', [22, 52, 16, 50, 4]):
    tm.column_dimensions[col].width = w
tm.column_dimensions['E'].hidden = True

out = os.path.join(here, 'CAST-REVIEW-blank.xlsx')
wb.save(out)
print('wrote', out, len(data['rows']), 'character rows,', len(by_title), 'titles,', len(data['teams']), 'team rows')
