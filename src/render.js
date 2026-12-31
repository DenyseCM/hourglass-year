const shot=require('./shot'),fs=require('fs');const N=+process.argv[2];fs.mkdirSync(`public/wall/${N}`,{recursive:true});
const [a,b]=(process.argv[3]||`1-${N}`).split('-').map(Number);
shot(Array.from({length:b-a+1},(_,k)=>k+a-1).map(i=>[N,i+1,1,`public/wall/${N}/${i+1}.jpg`]),1)
