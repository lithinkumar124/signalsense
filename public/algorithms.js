/* Original educational implementations. No network calls or external ML services. */
(function(root){
  'use strict';
  const stop=new Set('a an and are as at be been but by can did do does for from has have he her his how i in is it its of on or our she that the their they this to was we were what when where which who why will with you your'.split(' '));
  function tokenize(text){return (String(text).toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g)||[]).filter(x=>!stop.has(x));}
  function retrieve(document,query){
    const chunks=String(document).split(/\n\s*\n/).flatMap(p=>{const words=p.trim().split(/\s+/);const a=[];for(let i=0;i<words.length;i+=90)a.push(words.slice(i,i+110).join(' '));return a;}).filter(p=>p.trim());
    if(!chunks.length||!tokenize(query).length)return [];
    const docs=chunks.map(tokenize),df=new Map();
    docs.forEach(tokens=>new Set(tokens).forEach(t=>df.set(t,(df.get(t)||0)+1)));
    const idf=t=>Math.log((docs.length+1)/((df.get(t)||0)+1))+1;
    const vector=tokens=>{const v=new Map();tokens.forEach(t=>v.set(t,(v.get(t)||0)+1));v.forEach((n,t)=>v.set(t,(n/Math.max(tokens.length,1))*idf(t)));return v;};
    const q=vector(tokenize(query)),qnorm=Math.hypot(...q.values());
    return docs.map((tokens,i)=>{const v=vector(tokens);let dot=0;const matched=[];q.forEach((weight,t)=>{if(v.has(t)){dot+=weight*v.get(t);matched.push(t);}});return {text:chunks[i],index:i,score:dot/(Math.hypot(...v.values())*qnorm||1),matched,coverage:matched.length/q.size};}).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
  }
  function trainNaiveBayes(examples){
    const classes=['positive','negative'],vocab=new Set(),counts={positive:new Map(),negative:new Map()},totals={positive:0,negative:0},docs={positive:0,negative:0};
    examples.forEach(e=>{if(!classes.includes(e.label))throw new Error('Unsupported class');docs[e.label]++;tokenize(e.text).forEach(t=>{vocab.add(t);counts[e.label].set(t,(counts[e.label].get(t)||0)+1);totals[e.label]++;});});
    return {predict(text){const tokens=tokenize(text).filter(t=>vocab.has(t));if(!tokens.length)return {label:'unknown',positive:.5,negative:.5,knownTokens:[],evidence:[]};const scores={};classes.forEach(c=>{scores[c]=Math.log((docs[c]+1)/(examples.length+2));tokens.forEach(t=>scores[c]+=Math.log(((counts[c].get(t)||0)+1)/(totals[c]+vocab.size)));});const max=Math.max(...Object.values(scores)),p=Math.exp(scores.positive-max),n=Math.exp(scores.negative-max),positive=p/(p+n);const evidence=[...new Set(tokens)].map(word=>({word,weight:Math.log(((counts.positive.get(word)||0)+1)/(totals.positive+vocab.size))-Math.log(((counts.negative.get(word)||0)+1)/(totals.negative+vocab.size))})).sort((a,b)=>Math.abs(b.weight)-Math.abs(a.weight));return {label:positive>=.5?'positive':'negative',positive,negative:1-positive,knownTokens:tokens,evidence};},vocabularySize:vocab.size};
  }
  function assignClusters(points,centroids){return points.map(p=>{let best=0,min=Infinity;centroids.forEach((c,i)=>{const d=(p.x-c.x)**2+(p.y-c.y)**2;if(d<min){min=d;best=i;}});return best;});}
  function kmeansStep(points,centroids){const assignments=assignClusters(points,centroids);const next=centroids.map((c,j)=>{const selected=points.filter((p,i)=>assignments[i]===j);return selected.length?{x:selected.reduce((s,p)=>s+p.x,0)/selected.length,y:selected.reduce((s,p)=>s+p.y,0)/selected.length}:{...c};});const movement=next.reduce((s,c,i)=>s+Math.hypot(c.x-centroids[i].x,c.y-centroids[i].y),0);const finalAssignments=assignClusters(points,next);const inertia=points.reduce((sum,p,i)=>sum+(p.x-next[finalAssignments[i]].x)**2+(p.y-next[finalAssignments[i]].y)**2,0);return {centroids:next,assignments:finalAssignments,movement,inertia};}
  function evaluate(rows,threshold){let tp=0,fp=0,tn=0,fn=0;rows.forEach(r=>{if(r.score>=threshold){if(r.label===1)tp++;else fp++;}else if(r.label===1)fn++;else tn++;});const precision=tp+fp?tp/(tp+fp):0,recall=tp+fn?tp/(tp+fn):0;return {tp,fp,tn,fn,precision,recall,f1:precision+recall?2*precision*recall/(precision+recall):0,accuracy:rows.length?(tp+tn)/rows.length:0};}
  function parseEvaluationCSV(text){const lines=text.trim().split(/\r?\n/);if(lines.length<2)throw new Error('Provide a header and at least one data row.');const headers=lines.shift().trim().toLowerCase().split(',').map(h=>h.trim());const si=headers.indexOf('score'),li=headers.indexOf('label');if(si<0||li<0)throw new Error('Required CSV columns: score,label');if(lines.length>10000)throw new Error('Use at most 10,000 rows.');return lines.map((line,i)=>{const parts=line.split(',').map(p=>p.trim());if(!parts[si]||!parts[li])throw new Error('Missing value on row '+(i+2));const score=Number(parts[si]),label=Number(parts[li]);if(!Number.isFinite(score)||score<0||score>1||![0,1].includes(label))throw new Error('Row '+(i+2)+': score must be 0–1 and label must be 0 or 1.');return {score,label};});}
  const api={tokenize,retrieve,trainNaiveBayes,assignClusters,kmeansStep,evaluate,parseEvaluationCSV};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AILab=api;
})(typeof globalThis!=='undefined'?globalThis:this);
