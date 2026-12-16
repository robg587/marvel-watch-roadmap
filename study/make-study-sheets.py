# Builds the two blank results sheets for the studies. Run: python3 study/make-study-sheets.py
import hashlib, json, os, random
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation
here = os.path.dirname(os.path.abspath(__file__))
B = Font(bold=True); GREY = PatternFill('solid', fgColor='EEEEEE')

def head(ws, cols, widths):
    ws.append(cols)
    for c in ws[1]: c.font = B; c.fill = GREY; c.alignment = Alignment(wrap_text=True, vertical='top')
    for i, w in enumerate(widths): ws.column_dimensions[ws.cell(row=1, column=i + 1).column_letter].width = w
    ws.freeze_panes = 'C2'

def lst(ws, values, cells):
    v = DataValidation(type='list', formula1='"%s"' % ','.join(values), allow_blank=True); ws.add_data_validation(v)
    for c in cells: v.add(c)

def notes(ws, lines):
    for i, t in enumerate(lines, 1):
        c = ws.cell(row=i, column=1, value=t); c.alignment = Alignment(wrap_text=True)
        if i == 1: c.font = Font(bold=True, size=16)
    ws.column_dimensions['A'].width = 110

# ---------- time budget usability ----------
wb = Workbook(); notes(wb.active, [
    'Time budget usability: results', '',
    'Fill one row per person per scenario on the Scenarios tab. Rows are grouped by scenario, 5 people each.',
    'Use P01 to P05. No names. Leave a cell blank if you didn\'t get the answer. Don\'t guess.',
    'The Summary tab works out medians and counts by itself, and shows the success lines set before the study.',
    'See study/TIME-BUDGET-USABILITY.md for the script and questions.'])
wb.active.title = 'Start here'
S = ['S1 Doomsday, 6 h', 'S2 Thunderbolts*, 3 h', 'S3 Endgame, 4 h, IW seen', 'S4 No Way Home, 4 h', 'S5 Deadpool & Wolverine, 2 h, no TV']
ws = wb.create_sheet('Scenarios')
cols = ['Scenario', 'Person', 'Seconds to a plan', 'Gave up?', 'Found the panel alone?', 'Used it right?', 'Read the other groups?',
        'Relevance 1-5', 'Ease 1-7', 'Confidence 1-5', 'Would follow?', 'What they\'d change', 'Time saved (their minutes)', 'Time saved 1-5', 'Confusions, their words']
head(ws, cols, [30, 8, 10, 9, 10, 10, 11, 10, 8, 11, 10, 30, 12, 10, 40])
for s in S:
    for p in range(1, 6): ws.append([s, f'P{p:02d}'])
n = ws.max_row
lst(ws, ['No', 'Yes'], [f'D{r}' for r in range(2, n + 1)])
lst(ws, ['Yes', 'No', 'Partly'], [f'{c}{r}' for c in 'EFG' for r in range(2, n + 1)])
lst(ws, ['1', '2', '3', '4', '5'], [f'{c}{r}' for c in 'HJN' for r in range(2, n + 1)])
lst(ws, ['1', '2', '3', '4', '5', '6', '7'], [f'I{r}' for r in range(2, n + 1)])
lst(ws, ['Yes', 'Mostly', 'No'], [f'K{r}' for r in range(2, n + 1)])
for r in range(2, n + 1):
    for c in 'LO': ws[f'{c}{r}'].alignment = Alignment(wrap_text=True, vertical='top')
es = wb.create_sheet('End of session')
head(es, ['Person', 'Marvel films seen (about)', 'Prefers (for S1)', 'Why', 'One thing to change'], [8, 14, 18, 50, 50])
for p in range(1, 6): es.append([f'P{p:02d}'])
lst(es, ['Fewer than 10', '10 to 20', 'More than 20'], [f'B{r}' for r in range(2, 7)])
lst(es, ['Time plan', 'Crash course', 'Essentials', 'Something else', 'No preference'], [f'C{r}' for r in range(2, 7)])
sm = wb.create_sheet('Summary')
head(sm, ['Scenario', 'People with data', 'Median seconds', 'Gave up', 'Median relevance', 'Median ease', 'Median confidence', 'Would follow (yes or mostly)', 'Found panel alone'], [30, 10, 10, 8, 10, 8, 11, 12, 10])
for i, s in enumerate(S):
    a, b = 2 + i * 5, 6 + i * 5
    R = lambda c: f'Scenarios!{c}{a}:{c}{b}'
    sm.append([s, f'=COUNT({R("H")})', f'=IF(COUNT({R("C")}),MEDIAN({R("C")}),"")', f'=COUNTIF({R("D")},"Yes")',
               f'=IF(COUNT({R("H")}),MEDIAN({R("H")}),"")', f'=IF(COUNT({R("I")}),MEDIAN({R("I")}),"")', f'=IF(COUNT({R("J")}),MEDIAN({R("J")}),"")',
               f'=COUNTIF({R("K")},"Yes")+COUNTIF({R("K")},"Mostly")', f'=COUNTIF({R("E")},"Yes")'])
sm.append([])
sm.append(['Prefer the time plan', '=COUNTIF(\'End of session\'!C2:C6,"Time plan")'])
sm.append(['S4 warning understood', '(from your notes, count of 5)'])
sm.append([])
for t in ['Lines set before the study (from TIME-BUDGET-USABILITY.md):',
          'Keep building: median time under 90 s, relevance 4+, ease 5+, 4 of 5 would follow, 3 of 5 prefer it, 3 of 5 understand the S4 warning.',
          'Rethink: median time over 3 min, relevance 3 or less, ease 4 or less, 2 of 5 or fewer would follow, 1 of 5 or fewer prefer it or understand S4.',
          'In between: fix and test again. Numbers here need typed numbers in the Scenarios tab (pick-lists store text; Excel and Sheets count them as numbers once typed).']:
    sm.append([t])
wb.save(os.path.join(here, 'TIME-BUDGET-RESULTS-blank.xlsx'))

# ---------- comprehension ----------
qf = os.path.join(here, '..', 'content', 'briefings', 'QUESTIONS.json')
sha = hashlib.sha256(open(qf, 'rb').read()).hexdigest()
frozen = open(os.path.join(here, '..', 'content', 'briefings', 'QUESTIONS.sha256')).read().split()[0]
assert sha == frozen, 'QUESTIONS.json changed since it was frozen'
Q = json.load(open(qf))['targets']
wb = Workbook(); wb.active.title = 'Start here'
notes(wb.active, [
    'Briefing comprehension: results', '',
    'Run this only after the target\'s cards pass the fact check. See study/COMPREHENSION.md.',
    'Up to 15 people, P01 to P15. No names.',
    'Tabs, in the order you use them: Screener, Answers, After the target. Then Scorer copy and Key for scoring, then Per person.',
    'Scoring: delete the Key tab from a copy of this file, plus the Screener, Answers and Per person tabs, and send only Scorer copy to each scorer.',
    'The item codes in Scorer copy are shuffled, so scorers can\'t tell the group. Paste scores back into Per person using the Key.', '',
    'Questions file hash checked when this sheet was built: ' + sha[:16] + '...'])
for tid, t in Q.items():
    wb.active.append([]); wb.active.append([f'{t["title"]} questions:'])
    for i, q in enumerate(t['questions'], 1): wb.active.append([f'Q{i}. {q}'])
sc = wb.create_sheet('Screener')
head(sc, ['Person', 'Target', 'Seen the target?', 'Older titles seen (count)', 'Older titles total', 'Group', 'Coin flip (A or B only)', 'Consent given?'], [8, 22, 10, 12, 10, 14, 12, 10])
for p in range(1, 16): sc.append([f'P{p:02d}'])
lst(sc, [Q[k]['title'].replace(',', '') for k in Q], [f'B{r}' for r in range(2, 17)])
lst(sc, ['No', 'Yes'], [f'C{r}' for r in range(2, 17)] + [f'H{r}' for r in range(2, 17)])
lst(sc, ['A No prep', 'B Briefing', 'C Familiar'], [f'F{r}' for r in range(2, 17)])
lst(sc, ['Heads', 'Tails'], [f'G{r}' for r in range(2, 17)])
an = wb.create_sheet('Answers')
head(an, ['Person', 'Reading time (min, group B)'] + [x for i in range(1, 6) for x in (f'Q{i} answer', f'Q{i} sure 1-5')] + ['Knows something about the target? (before)', 'What'],
     [8, 12] + [36, 8] * 5 + [14, 30])
for p in range(1, 16): an.append([f'P{p:02d}'])
lst(an, ['1', '2', '3', '4', '5'], [f'{an.cell(row=1, column=4 + 2 * i).column_letter}{r}' for i in range(5) for r in range(2, 17)])
lst(an, ['No', 'Yes'], [f'M{r}' for r in range(2, 17)])
af = wb.create_sheet('After the target')
head(af, ['Person', 'Watched it?', 'Easy to follow 1-5', 'Spoiled before?', 'What was spoiled', 'Confused when', 'Group B: rather have watched the titles?'], [8, 9, 10, 10, 30, 30, 14])
for p in range(1, 16): af.append([f'P{p:02d}'])
lst(af, ['Yes', 'No'], [f'{c}{r}' for c in 'BD' for r in range(2, 17)])
lst(af, ['1', '2', '3', '4', '5'], [f'C{r}' for r in range(2, 17)])
lst(af, ['Yes', 'No', 'Not sure'], [f'G{r}' for r in range(2, 17)])
# shuffled item codes for blind scoring: fixed seed so a rebuilt blank sheet matches
items = [(f'P{p:02d}', q) for p in range(1, 16) for q in range(1, 6)]
rng = random.Random(20261216); codes = rng.sample(range(1000, 10000), len(items)); order = list(range(len(items))); rng.shuffle(order)
sk = wb.create_sheet('Scorer copy')
head(sk, ['Item', 'Question number', 'Answer (paste)', 'Score 0-2', 'Factual errors', 'Note'], [8, 10, 60, 9, 9, 30])
for k in order: sk.append([codes[k], f'Q{items[k][1]}'])
lst(sk, ['0', '1', '2'], [f'D{r}' for r in range(2, sk.max_row + 1)])
ky = wb.create_sheet('Key')
head(ky, ['Item', 'Person', 'Question'], [8, 8, 10])
for k in range(len(items)): ky.append([codes[k], items[k][0], f'Q{items[k][1]}'])
pp = wb.create_sheet('Per person')
head(pp, ['Person', 'Group'] + [f'Q{i} final score' for i in range(1, 6)] + ['Comprehension 0-10', 'Mean sure 1-5', 'Factual errors (both scorers, settled)', 'Spoiler of the target (agreed)?'],
     [8, 12] + [9] * 5 + [12, 10, 12, 12])
for p in range(2, 17):
    pp.append([f'P{p - 1:02d}', f"=IF(Screener!F{p}=\"\",\"\",Screener!F{p})", None, None, None, None, None,
               f'=IF(COUNT(C{p}:G{p})=5,SUM(C{p}:G{p}),"")',
               f'=IF(COUNT(Answers!D{p},Answers!F{p},Answers!H{p},Answers!J{p},Answers!L{p}),AVERAGE(Answers!D{p},Answers!F{p},Answers!H{p},Answers!J{p},Answers!L{p}),"")'])
lst(pp, ['No', 'Yes'], [f'K{r}' for r in range(2, 17)])
pp.append([]); pp.append(['Sort by Group, then take the median of each group\'s Comprehension, Mean sure and Factual errors. Report every person\'s row too.'])
wb.save(os.path.join(here, 'COMPREHENSION-RESULTS-blank.xlsx'))
print('built TIME-BUDGET-RESULTS-blank.xlsx and COMPREHENSION-RESULTS-blank.xlsx; questions hash ok')
