# Fills the R03 block (rows 102-151) of a copy of the R02 workbook from ui-R03.json.
# Same method as R02: edit cells in place, keep each cell's style, leave every other row untouched.
import json,re,sys,zipfile,shutil,os
from xml.sax.saxutils import escape
here=os.path.dirname(os.path.abspath(__file__))
src=os.path.join(here,'Marvel_Roadmap_Evaluation-R02.xlsx');dst=os.path.join(here,'Marvel_Roadmap_Evaluation-R03.xlsx')
build=sys.argv[1]
R=json.load(open(os.path.join(here,'ui-R03.json')))
cases={c['id']:c for c in R['cases']}
NOTES={  # plain notes for the cases that still fail; the rest are generated
 'MW-06':'Missing Civil War. Scott Lang is support in Civil War under the rule that only co-leads with a real arc carry over, so the rule does not reach it. Not patched for this case. Listed in DISPUTED.md.',
 'MW-35':'Extra Daredevil. Kingpin is coded as a co-lead of Hawkeye, so the co-star rule adds his last big role. New failure (regression). Not patched for this case. Listed in DISPUTED.md.'}
def ev(c):
    if c['type']=='List':
        s='; '.join(c['got']) or '(nothing listed)'
        if c.get('levelUsed')=='#m-crash':s+=' [Crash course level]'
        return s
    k=c['checks'];return 'Checks: '+', '.join(f"{a} {'yes' if b else 'no'}" for a,b in k.items())+(f". Counter after hiding: \"{c['after']['counter']}\"" if c['id']=='MW-47' else '')
def note(c):
    if c['id'] in NOTES:return NOTES[c['id']]
    if c['type']=='List':
        if c['pass']:return 'Matches reference.'+(f" Permitted extras listed: {'; '.join(c['neutral'])}." if c['neutral'] else '')
        return f"Extra: {'; '.join(c['fpTitles']) or 'none'}. Missing: {'; '.join(c['fnTitles']) or 'none'}."
    return {'MW-45':'Release order holds.','MW-46':'Series hidden; warning names WandaVision.',
     'MW-47':'First Avenger hidden, Avengers stays, progress and time recomputed. Counter now shows left and total.',
     'MW-48':'Raimi and Webb films hidden, Homecoming and Far From Home kept, warning explains reduced context.',
     'MW-49':'Provisional banner. Confirmed facts, unknowns and per-card confirmed or inferred basis shown. No plot claims.',
     'MW-50':'Provisional banner. Doomsday marked not out yet. Confirmed and unknown parts shown separately.'}[c['id']]
def cell(ref,style,kind,val):
    if kind=='n':return f'<x:c r="{ref}" s="{style}" t="n"><x:v>{val}</x:v></x:c>'
    return f'<x:c r="{ref}" s="{style}" t="str"><x:v>{escape(str(val))}</x:v></x:c>'
tmp=dst+'.dir';shutil.rmtree(tmp,ignore_errors=True)
with zipfile.ZipFile(src) as z:z.extractall(tmp);names=z.namelist()
p=os.path.join(tmp,'xl/worksheets/sheet3.xml');s=open(p,encoding='utf-8').read()
n=0
for row in range(102,152):
    m=re.search(rf'<x:row r="{row}"[^>]*>(.*?)</x:row>',s,re.S);body=m.group(1)
    cid=re.search(rf'<x:c r="D{row}"[^>]*><x:v>(MW-\d+)</x:v>',body).group(1);c=cases[cid]
    vals={'B':('s',build),'C':('n',46371),'H':('s',ev(c)),'Q':('s',note(c))}
    if c['type']=='List':vals.update({'I':('n',c['tp']),'J':('n',c['fp']),'K':('n',c['fn']),'L':('s',c['gate'])})
    else:vals['L']=('s','Pass' if c['pass'] else 'Fail')
    nb=body
    for col,(kind,v) in vals.items():
        ref=f'{col}{row}';cm=re.search(rf'<x:c r="{ref}" s="(\d+)"\s*/>',nb)
        assert cm,(ref,'expected an empty cell');nb=nb.replace(cm.group(0),cell(ref,cm.group(1),kind,v));n+=1
    s=s.replace(body,nb,1)
open(p,'w',encoding='utf-8').write(s)
with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED) as z:
    for nm in names:z.write(os.path.join(tmp,nm),nm)
shutil.rmtree(tmp);print('wrote',dst,'cells',n)

# Step 2 (optional): the template's Scorecard holds stale cached zeros for R02 and R03. Excel recalculates
# on open (fullCalcOnLoad), but previewers show the cache. Write the values from a full LibreOffice recalc.
if len(sys.argv)>2:
    vals=json.load(open(sys.argv[2]))
    tmp=dst+'.dir';shutil.rmtree(tmp,ignore_errors=True)
    with zipfile.ZipFile(dst) as z:z.extractall(tmp);names=z.namelist()
    p=os.path.join(tmp,'xl/worksheets/sheet4.xml');s=open(p,encoding='utf-8').read();k=0
    for ref,v in vals.items():
        m=re.search(rf'<x:c r="{ref}"([^>]*?)( t="(?:n|str)")?>(<x:f>[^<]*</x:f>)(?:<x:v>[^<]*</x:v>)?</x:c>',s)
        if not m:continue
        attrs=m.group(1)
        new=(f'<x:c r="{ref}"{attrs} t="n">{m.group(3)}<x:v>{v}</x:v></x:c>' if isinstance(v,(int,float)) else f'<x:c r="{ref}"{attrs} t="str">{m.group(3)}<x:v>{escape(str(v or ""))}</x:v></x:c>')
        s=s.replace(m.group(0),new,1);k+=1
    open(p,'w',encoding='utf-8').write(s)
    with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED) as z:
        for nm in names:z.write(os.path.join(tmp,nm),nm)
    shutil.rmtree(tmp);print('scorecard cache cells',k)
