(function(){
'use strict';
// Renders Explore → Staffing priorities from data/model/predictions.json (the team's own validation predictions).
const P=window.CastellaPredictions,D=window.CastellaPredictionsDialogue;
const mount=document.getElementById('predictionsMount');if(!mount)return;
const f=n=>Math.round(Number(n)).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={data:null,team:'',year:'',primetime:'',showAll:false,status:'loading'};
window.castellaPredictions={get data(){return state.data},adapter:D.createAdapter(()=>state.data),get status(){return state.status},
 applySelection(a){if(!state.data)return false;state.team=a.team&&P.teams(state.data.rows).includes(a.team)?a.team:'';state.year=a.year?String(a.year):'';state.primetime='';state.showAll=false;render();return true}};

function shell(){
 mount.innerHTML=`
 <article class="card cv-card" aria-labelledby="cvHead">
  <div class="label">Overall model accuracy · cross-validated</div>
  <div class="cv-row"><div><div class="metric" id="cvMetric">–</div><div class="small">fans · typical error per game (MAE)</div></div>
  <div class="small cv-detail" id="cvDetail"></div></div>
  <p class="small" style="margin:10px 0 0">This is the overall result from 5-fold cross-validation on the training data. Everything below is a filtered view of one validation fold and is labelled separately.</p>
 </article>
 <div class="card" style="margin-top:14px"><div class="form-grid">
  <div class="field"><label for="predTeam">Your home team</label><select id="predTeam"><option value="">All teams (league view)</option></select></div>
  <div class="field"><label for="predYear">Season</label><select id="predYear"><option value="">All validation seasons</option></select></div>
  <div class="field"><label for="predPrime">Kickoff</label><select id="predPrime"><option value="">All games</option><option value="1">Primetime only</option><option value="0">Not primetime</option></select></div>
 </div><p id="predStatus" class="small" role="status" style="margin-top:12px">Loading our model’s validation predictions…</p></div>
 <div id="predInsight" class="research-note" style="margin-top:14px"></div>
 <div class="grid cols3" id="predSummary" style="margin-top:14px"></div>
 <article class="card" style="margin-top:14px"><div class="row"><h2 id="predTableHead" style="margin:0">Games ranked by predicted attendance</h2><button class="btn secondary" id="predMore" hidden></button></div>
  <p class="small" id="predTableNote"></p><div class="pred-table-wrap"><table class="pred-table"><thead><tr><th scope="col">#</th><th scope="col">Game</th><th scope="col" class="num">Predicted</th><th scope="col" class="num">Actual</th><th scope="col" class="num">Actual − predicted</th><th scope="col">Predicted vs actual</th></tr></thead><tbody id="predRows"></tbody></table></div></article>
 <div class="grid cols2" style="margin-top:14px">
  <article class="card"><h2>What the model relies on</h2><p class="small">How much the validation error grows when one input is shuffled. This shows what the model leans on, not what causes attendance, and not which direction a feature pushes.</p><div id="predFeatures"></div></article>
  <article class="card"><h2>Limits</h2><ul class="small limits">
   <li>These are predictions our model already made for past games (2015–2018). Castella does not forecast new or future games.</li>
   <li>The 800 games are the fifth chronological validation fold only. Its error (<span id="fold5"></span> fans) is higher than the overall cross-validated 3,045.</li>
   <li>2015 is a partial season in this fold (32 games). 2019 is our reserved test season and never appears here.</li>
   <li>Attendance is the source-reported figure, not gate scans.</li>
   <li>When games are closer together than the typical error, treat them as tied.</li>
  </ul></article></div>
 <p class="source">Source: our team’s notebook export, <code>p2p_results.json</code> and <code>p2p_scored_rows.csv</code> (Random Forest). No other data feeds this page.</p>`;
}
function init(data){
 state.data=P.validate(data);state.status='ready';
 const cv=state.data.cv;document.getElementById('cvMetric').textContent=f(cv.mean);
 document.getElementById('cvDetail').innerHTML=`Approx. 95% interval <strong>${f(cv.interval[0])}–${f(cv.interval[1])}</strong><br>5 folds · training data only<br>Fold scores: ${cv.fold_scores.map(f).join(' · ')}`;
 document.getElementById('fold5').textContent=f(state.data.validation.fold5_mae);
 const team=document.getElementById('predTeam'),year=document.getElementById('predYear');
 for(const t of P.teams(state.data.rows))team.add(new Option(t,t));
 for(const y of state.data.validation.years)year.add(new Option(`${y}${y===2015?' (partial, 32 games)':''}`,String(y)));
 team.onchange=()=>{state.team=team.value;state.showAll=false;render()};year.onchange=()=>{state.year=year.value;state.showAll=false;render()};
 document.getElementById('predPrime').onchange=e=>{state.primetime=e.target.value;state.showAll=false;render()};
 document.getElementById('predMore').onclick=()=>{state.showAll=!state.showAll;render()};
 const feats=state.data.features.top_features,max=Math.max(...feats.map(x=>x.drop_in_score_when_shuffled));
 document.getElementById('predFeatures').innerHTML=feats.map(x=>`<div class="feat"><span>${esc(x.feature)}</span><span class="feat-bar"><i style="width:${Math.max(0,x.drop_in_score_when_shuffled)/max*100}%"></i></span><span class="num">${f(x.drop_in_score_when_shuffled)}</span></div>`).join('');
 render();
}
function render(){
 const d=state.data;if(!d)return;const cv=d.cv.mean;
 document.getElementById('predTeam').value=state.team;document.getElementById('predYear').value=state.year;document.getElementById('predPrime').value=state.primetime;
 const rows=P.select(d.rows,{team:state.team,year:state.year,primetime:state.primetime}),s=P.summarize(rows);
 const label=`${f(s.n)} of ${f(d.total)} validation games`;
 document.getElementById('predStatus').textContent=`Showing ${label} (fold 5, 2015–2018).`;
 const insight=document.getElementById('predInsight');
 if(!s.n){insight.innerHTML='<strong>No games match these filters.</strong>';}
 else if(state.team&&s.n<2){const g=rows[0];
  insight.innerHTML=`<strong>Only 1 game matches these filters.</strong> ${esc(state.team)} vs ${esc(g.away)} (${g.year}, week ${g.week}) was predicted at ${f(g.predicted)} fans. One game can’t be ranked against others, so widen the season or kickoff filters to compare games.`}
 else if(state.team){const ok=P.resolvable(s.spread,cv);
  insight.innerHTML=ok?`<strong>Recommendation:</strong> For the ${esc(state.team)} (${label}), predicted attendance spans ${f(s.minPredicted)}–${f(s.maxPredicted)} (${f(s.spread)} fans), more than our typical error of ${f(cv)}. Prioritize extra staffing preparation for the games at the top of the list.`
   :`<strong>Recommendation:</strong> For the ${esc(state.team)} (${label}), predicted attendance spans only ${f(s.minPredicted)}–${f(s.maxPredicted)} (${f(s.spread)} fans), less than our typical error of ${f(cv)}. The model can’t reliably rank these games against each other, so plan every home game for about ${f(s.meanPredicted)} fans rather than prioritizing one.`}
 else{const league=P.byTeam(rows);const a=league[0],z=league.at(-1);
  insight.innerHTML=`<strong>Recommendation:</strong> Our model separates stadiums far more than it separates games. Across ${label}, average predicted attendance ranges from ${f(z.meanPredicted)} (${esc(z.team)}) to ${f(a.meanPredicted)} (${esc(a.team)}), a gap far larger than the ${f(cv)}-fan typical error. Choose your team above to see its games.`}
 document.getElementById('predSummary').innerHTML=s.n?[
  ['Games in this selection',label],['Average predicted',f(s.meanPredicted)+' fans'],['Average actual',f(s.meanActual)+' fans'],
  ['Predicted range',`${f(s.minPredicted)}–${f(s.maxPredicted)}`],['Spread vs typical error',`${f(s.spread)} vs ${f(cv)}`],['MAE in this selection',`${f(s.mae)} fans`]
 ].map(([k,v],i)=>`<article class="card"><div class="label">${k}</div><div class="${i===0?'small strong':'metric small-metric'}">${v}</div>${i===5?'<div class="small">This selection only. Not the overall result.</div>':''}</article>`).join(''):'';
 const ranked=P.rank(rows),limit=state.showAll?ranked.length:15,shown=ranked.slice(0,limit);
 const lo=Math.min(...shown.flatMap(r=>[r.actual,r.predicted]))*0.98,hi=Math.max(...shown.flatMap(r=>[r.actual,r.predicted]))*1.01,pos=v=>((v-lo)/(hi-lo)*100).toFixed(1);
 const top=ranked[0]?.predicted;
 document.getElementById('predRows').innerHTML=shown.map((r,i)=>{const tied=top-r.predicted<cv;return `<tr${tied&&state.team?' class="tied"':''}><td>${i+1}</td><td><strong>${esc(r.home.split(' ').at(-1))}</strong> vs ${esc(r.away)}<div class="small">${r.year} · week ${r.week} · ${esc(r.day)}${r.primetime?' · primetime':''}</div></td><td class="num">${f(r.predicted)}</td><td class="num">${f(r.actual)}</td><td class="num">${r.error>0?'+':''}${f(r.error)}</td><td><span class="dumbbell" aria-label="Predicted ${f(r.predicted)}, actual ${f(r.actual)}"><i class="p" style="left:${pos(r.predicted)}%"></i><i class="a" style="left:${pos(r.actual)}%"></i></span></td></tr>`}).join('');
 document.getElementById('predTableNote').innerHTML=`${label}, highest predicted first. <span class="key p"></span> predicted <span class="key a"></span> actual.${state.team?' Shaded rows are within the typical error ('+f(cv)+') of the top game, so treat them as tied with it.':''}`;
 const more=document.getElementById('predMore');more.hidden=ranked.length<=15;more.textContent=state.showAll?'Show top 15':`Show all ${f(ranked.length)}`;
}
shell();
fetch('data/model/predictions.json?v=6de6de5b9938a3ec').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(init).catch(e=>{state.status='error';document.getElementById('predStatus').textContent='Our model’s predictions could not be loaded ('+e.message+').'});
})();
