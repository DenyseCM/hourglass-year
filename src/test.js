require('../public/hourglass.js'); const G=globalThis.Hourglass; const assert=require('assert');
const full=process.argv[2]==='all';
let worst=1e9, at='';
for(const N of (process.argv[3]?[+process.argv[3]]:[365,366])){ const m=G.build(N);
 for(let day=1;day<=N;day++){
  if(!full && day%20!==1 && day!==N) continue;
  const T=[1]; for(let i=0;i<60;i++)T.push(i/60);
  for(const t of T){ const s=G.state(m,day,t); const all=[...s.up,...s.down,s.faller];
   assert.equal(all.length,N); 
   if(t===1){assert.equal(s.down.length+1,day);assert.equal(s.up.length,N-day);assert(s.up.every(p=>p.y<G.NECK));assert([...s.down,s.faller].every(p=>p.y>G.NECK));}
   // only moving circles need pair checks mid-fall
   const mov= t===1?all:[s.faller,...s.up.slice(-40)];
   for(const a of mov){ 
     assert(Math.abs(a.x-G.CX)+G.R<=G.halfAt(a.y)+3,`wall ${N} ${day} ${t} ${a.x} ${a.y}`);
     for(const b of all) if(a!==b){const q=Math.hypot(a.x-b.x,a.y-b.y)-(a.r||G.R)-(b.r||G.R); if(q<worst){worst=q;at=`${N}/${day}/${t}`}}}
  }}}
console.log('smallest gap px',worst.toFixed(2),at);
