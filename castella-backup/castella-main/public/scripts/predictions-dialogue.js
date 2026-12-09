(function(root){
'use strict';
// Chat answers drawn only from the team's validation predictions. It never makes a new forecast.
const P=typeof module!=='undefined'?require('./predictions.js'):root.CastellaPredictions;
const f=n=>Math.round(Number(n)).toLocaleString('en-US');
const SOURCE='Our model · fold-5 validation predictions (p2p_scored_rows.csv)';
const CV_SOURCE='Our model · 5-fold cross-validation (p2p_results.json)';
function createAdapter(getData){
 return function(text,context={},env={}){
  const data=typeof getData==='function'?getData():getData;if(!data||!data.rows)return null;
  const q=String(text).toLowerCase().replace(/[’']/g,"'");
  const names=P.teams(data.rows);const team=P.findTeam(q,names);
  const cv=data.cv,cvMae=cv.mean,[lo,hi]=cv.interval,total=data.total;
  const modelWord=/\b(our model|the model|model's|random forest|predict(?:ed|ion|ions)?|validation)\b/.test(q);
  const priority=/\bpriori|\bstaff(?:ing)? up\b|extra staff|more staff|which (?:home )?games?\b|biggest (?:crowds?|games?)|busiest|top games?|highest (?:predicted|attendance)/.test(q);
  const accuracy=/\b(?:accura|how (?:good|reliable|wrong)|\bmae\b|typical error|cross.?valid|error)/.test(q)&&(modelWord||/\bmae\b|cross.?valid/.test(q));
  const reliance=/\b(?:rel(?:y|ies|ied) on|feature|importan|what drives|drivers?|why does the model)\b/.test(q)&&(modelWord||/feature|importan/.test(q));
  const future=/\b(?:next (?:week|season|game|year|sunday)|upcoming|this (?:season|sunday|week)|20(?:19|2\d)|future|will .{0,30}(?:draw|attract|get|have))\b/.test(q)&&!/\b(?:was|were|did|historical|reported)\b/.test(q);
  const operationsMath=/\b(?:cost|wage|payroll|how many staff|staff(?:ing)? ratio|parking|concession|entry lanes?|tickets?|show.?up|no.?show)\b/.test(q);
  if(operationsMath&&!modelWord)return null;
  const followUp=team&&context.active&&q.length<60&&!/historical|reported|average attendance|\b(?:19|20)\d\d\b|season/.test(q);
  if(!(modelWord||priority||accuracy||reliance||followUp||(future&&(team||/attendance|crowd|fans/.test(q)))))return null;
  const ctx={active:true,team:team||(/\ball teams|league|every team\b/.test(q)?'':context.team||'')};
  const make=(body,extra={})=>({text:body,source:SOURCE,context:ctx,actions:[],suggestions:[],...extra});
  const accuracyCard={kind:'evidence',title:'Our model’s overall accuracy',rows:[['Cross-validated MAE',`${f(cvMae)} fans`],['Approx. 95% interval',`${f(lo)}–${f(hi)} fans`],['Folds','5 (training data only)']],evidence:'Overall cross-validated result. Kept separate from any filtered selection.'};

  if(future&&(modelWord||priority||team))return make(`Castella doesn’t make new forecasts. It only shows predictions our model already made for ${f(total)} validation games (2015–2018), so a game in 2019 or later isn’t in it (2019 is our reserved test season). ${ctx.team?`I can show the ${ctx.team}’ validation games instead.`:'I can show any team’s validation games instead.'}`,{source:CV_SOURCE,card:accuracyCard,actions:[{type:'predictions',team:ctx.team}],suggestions:[ctx.team?`Show ${ctx.team.split(' ').at(-1)} validation games`:'Which teams draw the biggest predicted crowds?','How accurate is our model?']});

  if(accuracy)return make(`Our model’s typical error is ${f(cvMae)} fans per game (cross-validated MAE, 5 folds, approx. 95% interval ${f(lo)}–${f(hi)}). That’s the overall result. The ${f(total)} games you can browse are only the fifth fold, where the error was ${f(data.validation.fold5_mae)}.`,{source:CV_SOURCE,card:accuracyCard,actions:[{type:'predictions',team:ctx.team}],suggestions:['Which teams draw the biggest predicted crowds?','What does the model rely on?']});

  if(reliance){const top=data.features.top_features;const first=top[0],rest=top.slice(1,4);
   return make(`The model relies almost entirely on which team is at home: shuffling home_team worsens the validation error by about ${f(first.drop_in_score_when_shuffled)} fans, versus ${rest.map(x=>`${f(x.drop_in_score_when_shuffled)} for ${x.feature}`).join(', ')}. That shows what the model leans on, not what causes attendance.`,{source:'Our model · permutation importance on validation (p2p_results.json)',chart:{type:'bar',title:'Error increase when a feature is shuffled',unit:'fans',points:top.filter(x=>x.drop_in_score_when_shuffled>0).map((x,i)=>({label:x.feature,value:Math.round(x.drop_in_score_when_shuffled),highlight:i===0})),source:'p2p_results.json'},suggestions:['Which teams draw the biggest predicted crowds?','How accurate is our model?']})}

  if(ctx.team){const rows=P.select(data.rows,{team:ctx.team});const s=P.summarize(rows);const top=P.rank(rows).slice(0,5);const ok=P.resolvable(s.spread,cvMae);
   const body=`${ctx.team}: ${s.n} of ${f(total)} validation games. Predicted attendance ranged ${f(s.minPredicted)}–${f(s.maxPredicted)}, a spread of ${f(s.spread)} fans. ${ok?`That’s larger than our typical error (${f(cvMae)}), so the top games stand out from the bottom ones.`:`That’s smaller than our typical error (${f(cvMae)}), so the model can’t reliably tell these games apart. Plan staffing for the team’s level (about ${f(s.meanPredicted)}) rather than for one game.`}`;
   return make(body,{card:{kind:'evidence',title:`${ctx.team} · highest predicted games`,rows:top.map(r=>[`${r.year} wk ${r.week} vs ${r.away.split(' ').at(-1)}`,`${f(r.predicted)} predicted · ${f(r.actual)} actual`]),evidence:`${s.n} of ${f(total)} fold-5 validation games. MAE in this selection: ${f(s.mae)} (selection only, not the overall result).`},actions:[{type:'predictions',team:ctx.team}],suggestions:['Which teams draw the biggest predicted crowds?','What does the model rely on?','How accurate is our model?']})}

  const league=P.byTeam(data.rows);const top=league.slice(0,8);
  return make(`Across all ${f(total)} validation games, the biggest predicted crowds are at ${top.slice(0,3).map(t=>`${t.team} (avg ${f(t.meanPredicted)})`).join(', ')}. Differences between teams are much larger than our typical error of ${f(cvMae)}, so this is where the model is most useful. Name a team to see its games.`,{chart:{type:'bar',title:'Average predicted attendance by home team (top 8)',unit:'fans',points:top.map((t,i)=>({label:t.team.split(' ').at(-1),value:Math.round(t.meanPredicted),highlight:i===0})),source:SOURCE},actions:[{type:'predictions',team:''}],suggestions:['Show Colts validation games','How accurate is our model?','What does the model rely on?']});
 };
}
const api={createAdapter};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.CastellaPredictionsDialogue=api;
})(typeof window==='undefined'?globalThis:window);
