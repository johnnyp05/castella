(function(root){
'use strict';
// Pure helpers over the team's own validation predictions (data/model/predictions.json).
// Nothing here makes a new prediction: every value is a row the notebook already scored,
// or a count/mean/MAE of those rows.
const COLS=['year','week','primetime','late_season','home','away','day','actual','predicted'];
function validate(data){
 if(!data||!Array.isArray(data.rows)||!data.cv||!data.validation)throw Error('Model export missing.');
 const rows=data.rows.map(r=>{if(!Array.isArray(r)||r.length!==COLS.length)throw Error('Bad prediction row.');const o={};COLS.forEach((c,i)=>o[c]=r[i]);
  if(!Number.isFinite(o.actual)||!Number.isFinite(o.predicted)||!Number.isInteger(o.year))throw Error('Bad prediction value.');if(o.year===2019)throw Error('Test-season rows are not allowed.');o.error=o.actual-o.predicted;return o});
 if(rows.length!==data.validation.rows)throw Error('Row count does not match the export.');
 return {...data,rows,total:rows.length};
}
function teams(rows){return [...new Set(rows.map(r=>r.home))].sort()}
function select(rows,{team='',year='',primetime=''}={}){
 return rows.filter(r=>(!team||r.home===team)&&(!year||r.year===Number(year))&&(primetime===''||r.primetime===Number(primetime)));
}
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
function summarize(rows){
 if(!rows.length)return {n:0,meanPredicted:null,meanActual:null,mae:null,minPredicted:null,maxPredicted:null,spread:null};
 const p=rows.map(r=>r.predicted);const minP=Math.min(...p),maxP=Math.max(...p);
 return {n:rows.length,meanPredicted:mean(p),meanActual:mean(rows.map(r=>r.actual)),mae:mean(rows.map(r=>Math.abs(r.error))),minPredicted:minP,maxPredicted:maxP,spread:maxP-minP};
}
function rank(rows){return [...rows].sort((a,b)=>b.predicted-a.predicted||a.year-b.year||a.week-b.week)}
// League view: each home team's mean predicted attendance across its validation games.
function byTeam(rows){
 const g=new Map();for(const r of rows){if(!g.has(r.home))g.set(r.home,[]);g.get(r.home).push(r)}
 return [...g].map(([team,list])=>({team,...summarize(list)})).sort((a,b)=>b.meanPredicted-a.meanPredicted);
}
// Is the gap between games bigger than the model's typical (cross-validated) error?
function resolvable(spread,cvMae){return Number.isFinite(spread)&&spread>cvMae}
// Matches "Colts", "Indianapolis", "Indianapolis Colts" to a home-team name in the rows.
function findTeam(text,names){
 const q=String(text).toLowerCase();
 for(const name of names){const words=name.toLowerCase().split(' ');const nick=words.at(-1);
  if(q.includes(name.toLowerCase()))return name;
  if(new RegExp(`\\b${nick}\\b`).test(q))return name}
 for(const name of names){const city=name.toLowerCase().split(' ').slice(0,-1).join(' ');if(city.length>3&&!/^(new york|los angeles)$/.test(city)&&q.includes(city))return name}
 return null;
}
const api={COLS,validate,teams,select,summarize,rank,byTeam,resolvable,findTeam,mean};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.CastellaPredictions=api;
})(typeof window==='undefined'?globalThis:window);
