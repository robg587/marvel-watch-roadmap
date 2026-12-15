// Turns raw-results.json into a CSV with one row per recommended title per recorded state.
// States with no titles get one row with empty title columns, so no case or state is dropped.
// Run: node eval/blind/export.js <out-dir>
const fs=require('fs'),path=require('path');
const dir=process.argv[2];const {meta,results}=JSON.parse(fs.readFileSync(path.join(dir,'raw-results.json'),'utf8'));
const cols=['test_id','category','target','target_id','status','state_no','state_label','level','order','tv','ext','hide','key_episodes','seen_ids',
 'counter_number','counter_label','progress_text','progress_bar','time_left_displayed','list_titles','displayed_cards','remaining_titles','list_minutes','remaining_minutes',
 'summary','warning','provisional_banner','empty_state','position','title_id','title','release_date','type','universe','classification','basis','not_out_yet','seen',
 'runtime_displayed','runtime_minutes','key_episodes_available','key_episodes','explanation','provisional_basis','description','connection','watch',
 'unsupported','errors','app_version','page_sha256','commit','executed_at'];
const q=v=>{if(v==null)return '';const s=Array.isArray(v)?v.join(' | '):String(v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const rows=[cols.join(',')];
for(const r of results){
  const base={test_id:r.id,category:r.category,target:r.target,target_id:r.targetId,status:r.status,unsupported:r.unsupported,errors:r.errors.concat(r.harnessError?[r.harnessError]:[]),
    app_version:meta.appVersion,page_sha256:meta.pageSha256,commit:meta.commit,executed_at:meta.executedAt};
  const states=r.states.length?r.states:[null];
  states.forEach((s,i)=>{
    const sb=s?{state_no:i+1,state_label:s.label,level:s.settings.level,order:s.settings.order,tv:s.settings.tv,ext:s.settings.ext,hide:s.settings.hide,key_episodes:s.settings.key,seen_ids:s.settings.seen,
      counter_number:s.counter.number,counter_label:s.counter.label,progress_text:s.progress.text,progress_bar:s.progress.barPercent,time_left_displayed:s.timeLeftDisplayed,
      list_titles:s.totals.listTitles,displayed_cards:s.totals.displayedCards,remaining_titles:s.totals.remainingTitles,list_minutes:s.totals.listMinutes,remaining_minutes:s.totals.remainingMinutes,
      summary:s.summary,warning:s.warning,provisional_banner:s.provisionalBanner,empty_state:s.emptyState}:{};
    const cards=s&&s.cards.length?s.cards:[null];
    for(const c of cards){
      const cb=c?{position:c.position,title_id:c.id,title:c.title,release_date:c.releaseDate,type:c.type,universe:c.universe,classification:c.classification,basis:c.basis,
        not_out_yet:c.notOutYet,seen:c.seen,runtime_displayed:c.runtimeDisplayed,runtime_minutes:c.runtimeMinutes,key_episodes_available:c.keyEpisodesAvailable,
        key_episodes:c.keyEpisodes,explanation:c.explanation,provisional_basis:c.provisionalBasis,description:c.description,connection:c.connection,watch:c.watch}:{};
      const o={...base,...sb,...cb};rows.push(cols.map(k=>q(o[k])).join(','));
    }
  });
}
fs.writeFileSync(path.join(dir,'raw-results.csv'),rows.join('\n')+'\n');console.log('rows',rows.length-1);
