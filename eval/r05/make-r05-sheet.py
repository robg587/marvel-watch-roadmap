# Builds R05-CASES-blank.xlsx for the outside case author. Run: python3 eval/r05/make-r05-sheet.py
import os
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation
here = os.path.dirname(os.path.abspath(__file__))
B = Font(bold=True); GREY = PatternFill('solid', fgColor='EEEEEE'); ROWS = 60
AREAS = [('Continuity resets', 5), ('Ensemble casts', 4), ('Story links', 5), ('Efficiency', 3), ('Time budget', 4),
         ('Filters', 3), ('Key episodes', 2), ('Spoilers', 3), ('Unreleased titles', 2)]
CHANGES = ['TV off', 'TV on', 'Other studios off', 'Other studios on', 'Key episodes on', 'Key episodes off', 'Hide seen on', 'Hide seen off',
           'Level: Crash course', 'Level: Essentials', 'Level: Full context', 'Story order', 'Release order', 'Mark seen: (type the title)']

def lst(ws, values, rng, strict=True):
    v = DataValidation(type='list', formula1='"%s"' % ','.join(values), allow_blank=True)
    v.showErrorMessage = strict; ws.add_data_validation(v); v.add(rng)

def head(ws, cols, widths):
    ws.append(cols)
    for c in ws[1]: c.font = B; c.fill = GREY; c.alignment = Alignment(wrap_text=True, vertical='top')
    for i, w in enumerate(widths): ws.column_dimensions[ws.cell(row=1, column=i + 1).column_letter].width = w
    ws.freeze_panes = 'B2'

wb = Workbook(); st = wb.active; st.title = 'Start here'
for i, t in enumerate([
    'R05 test cases', '',
    'Please read AUTHOR-GUIDE.md first. In short:',
    '1. Write each case on the Cases tab, and your answer on the Answers tab, with the same ID.',
    '2. Don\'t open the app or its pages while you write.',
    '3. When done, copy the file, delete the Answers tab in the copy, and send the copy to the developer.',
    '4. Email the full file to a neutral person before the developer runs anything. That email is the freeze.', '',
    'Defaults if you leave a setting blank: Level Essentials, TV on, Other studios on, Key episodes off, Hide seen off.',
    'Titles: write the official title. Separate several titles with semicolons.',
    '"Then change": pick from the list, or type "Mark seen: " followed by a title.'], 1):
    c = st.cell(row=i, column=1, value=t); c.alignment = Alignment(wrap_text=True)
    if i == 1: c.font = Font(bold=True, size=16)
st.column_dimensions['A'].width = 100
cs = wb.create_sheet('Cases')
head(cs, ['ID', 'Area', 'Kind', 'Target', 'Level', 'TV', 'Other studios', 'Key episodes', 'Hide seen', 'Already seen', 'Then change 1', 'Then change 2', 'Then change 3', 'Hours (Time cases)', 'Notes'],
     [9, 18, 10, 30, 14, 7, 9, 9, 8, 30, 22, 22, 22, 10, 30])
for r in range(2, ROWS + 2): cs.cell(row=r, column=1, value=f'R05-{r - 1:02d}')
lst(cs, [a for a, _ in AREAS], f'B2:B{ROWS + 1}')
lst(cs, ['List', 'Behavior', 'Time', 'Spoiler'], f'C2:C{ROWS + 1}')
lst(cs, ['Crash course', 'Essentials', 'Full context'], f'E2:E{ROWS + 1}')
lst(cs, ['On', 'Off'], f'F2:I{ROWS + 1}')
lst(cs, CHANGES, f'K2:M{ROWS + 1}', strict=False)
an = wb.create_sheet('Answers')
head(an, ['ID', 'Must include', 'Fine either way', 'Must not include', 'Must not reveal (Spoiler cases)', 'Expected behavior (Behavior cases)', 'Why', 'How sure'],
     [9, 36, 30, 30, 36, 40, 40, 12])
for r in range(2, ROWS + 2): an.cell(row=r, column=1, value=f'R05-{r - 1:02d}')
lst(an, ['Sure', 'Fairly sure', 'Unsure'], f'H2:H{ROWS + 1}')
for ws in (cs, an):
    for row in ws.iter_rows(min_row=2, max_row=ROWS + 1):
        for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
cv = wb.create_sheet('Coverage')
head(cv, ['Area', 'Suggested', 'Written so far'], [20, 10, 14])
for a, n in AREAS: cv.append([a, n, f'=COUNTIF(Cases!B2:B{ROWS + 1},"{a}")'])
cv.append(['Total', sum(n for _, n in AREAS), f'=SUM(C2:C{len(AREAS) + 1})'])
wb.save(os.path.join(here, 'R05-CASES-blank.xlsx'))
print('built R05-CASES-blank.xlsx')
