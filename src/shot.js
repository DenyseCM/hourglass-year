// Renders wallpapers in headless Chrome. items: [total, day, t, file]; .jpg files are saved as JPEG.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core');const fs=require('fs'),http=require('http'),path=require('path');
module.exports=async(items,scale=1)=>{
 const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(u=='/r.html'?__dirname+'/r.html':path.join(__dirname,'../public',u),(e,d)=>{r.statusCode=e?404:200;if(u.endsWith('html'))r.setHeader('content-type','text/html');r.end(d)})});await new Promise(k=>s.listen(0,'127.0.0.1',k));
 const b=await chromium.launch(process.env.PLAYWRIGHT?{}:{channel:'chrome'});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://127.0.0.1:${s.address().port}/r.html`);
 await p.evaluate(async s=>{const G=Hourglass,c=document.getElementById('c');await G.ready;c.width=G.W*s;c.height=G.H*s;window.X=c.getContext('2d');X.scale(s,s);window.M={}},scale);
 for(const[n,d,t,f]of items){const u=await p.evaluate(([n,d,t,j])=>{M[n]=M[n]||Hourglass.build(n);Hourglass.draw(X,M[n],d,t);return document.getElementById('c').toDataURL(j?'image/jpeg':'image/png',.82)},[n,d,t,f.endsWith('jpg')]);fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'))}
 await b.close();s.close()};
