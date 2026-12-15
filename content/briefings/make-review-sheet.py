# Builds the blank briefing review sheet for two reviewers. Run: python3 content/briefings/make-review-sheet.py
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation
here = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(here, 'cards-draft.json')))
wb = Workbook(); ws = wb.active; ws.title = 'Start here'
for i, t in enumerate([
    'Briefing cards: review', '',
    'Each card is a short catch-up written for one movie. It replaces watching an older title.',
    'Please check each card on your own, without comparing with the other reviewer.', '',
    'For each card answer three things:',
    'Accurate? Is everything in it true to the titles it comes from?',
    'Spoils the target? Does it give away anything about the movie it is written FOR (not the older titles)?',
    'Clear? Would someone who has not seen the older titles understand it?', '',
    'Spoilers for the older titles are expected. Each card says which ones it reveals.',
    'If something is wrong or missing, say what in the last column. Rewording ideas are welcome.',
    'Last tab: one card was left out on purpose. Say whether you agree.'], 1):
    c = ws.cell(row=i, column=1, value=t); c.alignment = Alignment(wrap_text=True)
    if i == 1: c.font = Font(bold=True, size=16)
ws.column_dimensions['A'].width = 100
cs = wb.create_sheet('Cards')
cs.append(['Card', 'For', 'What it covers', 'Card text', 'Reveals', 'Accurate?', 'Spoils the target?', 'Clear?', 'Fix or note'])
for c in cs[1]: c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='EEEEEE')
yn = DataValidation(type='list', formula1='"Yes,No,Not sure"', allow_blank=True); cs.add_data_validation(yn)
for tid, t in D['targets'].items():
    for c in t['cards']:
        cs.append([c['id'], t['title'], c['need'], c['text'], ', '.join(c['spoils']), None, None, None, None])
        r = cs.max_row
        for col in 'FGH': yn.add(f'{col}{r}')
        for col in 'DE': cs[f'{col}{r}'].alignment = Alignment(wrap_text=True, vertical='top')
for col, w in zip('ABCDEFGHI', [11, 20, 24, 70, 28, 11, 12, 9, 40]): cs.column_dimensions[col].width = w
cs.freeze_panes = 'A2'
lo = wb.create_sheet('Left out')
lo.append(['For', 'What was left out', 'Why', 'Agree?', 'Note'])
for c in lo[1]: c.font = Font(bold=True)
for tid, t in D['targets'].items():
    for l in t.get('leftOut', []): lo.append([t['title'], l['need'], l['why'], None, None])
for col, w in zip('ABCDE', [24, 40, 70, 10, 40]): lo.column_dimensions[col].width = w
wb.save(os.path.join(here, 'BRIEFING-REVIEW-blank.xlsx')); print('wrote BRIEFING-REVIEW-blank.xlsx')
