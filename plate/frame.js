// Pulls the hourglass in from the screen edges, completes both spindles, and lifts the ribbon above the Lock Screen buttons.
// In: plate/g.png (painting), plate/scene-full.jpg and shine-full.png (from make.py). Out: public/art/scene.jpg and shine.png.
// Run from the project folder: node plate/frame.js
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
const uri=f=>`data:image/${f.endsWith('jpg')?'jpeg':'png'};base64,`+fs.readFileSync(path.join(__dirname,f)).toString('base64');
(async()=>{const b=await chromium.launch({channel:'chrome'}),p=await b.newPage();p.on('console',m=>console.log(m.text()));
const r=await p.evaluate(async src=>{
 const W=1320,H=2868,K=.87,TOP=730,RIB=-198; // frame scale, new top of the frame, ribbon shift
 const load=async d=>{const i=new Image;i.src=d;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(i,0,0);return{w:i.width,h:i.height,d:k.getImageData(0,0,i.width,i.height).data,c}};
 const G=await load(src.g),S=await load(src.s),Q=await load(src.q);
 const px=(I,x,y,n=3)=>{x=Math.max(0,Math.min(I.w-1.001,x));y=Math.max(0,Math.min(I.h-1.001,y));const a=x|0,b=y|0,u=x-a,v=y-b,o=[];for(let c=0;c<n;c++){const i=(b*I.w+a)*4+c,j=i+I.w*4;o[c]=(I.d[i]*(1-u)+I.d[i+4]*u)*(1-v)+(I.d[j]*(1-u)+I.d[j+4]*u)*v}return o};
 const lum=c=>.3*c[0]+.59*c[1]+.11*c[2],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
 const lerp=(T,y)=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const[a,p]=T[i-1],[b,q]=T[i];return p+(q-p)*(y-a)/(b-a||1)}return T[T.length-1][1]};
 const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
 // --- spindle outline: half-width at each height of the painting, traced then snapped to the painted edge
 const cr=y=>1355.7+(y-674)/1911*1.8,CL=17.5;
 const m=v=>1400+v/2.4,l=v=>2400+v/3,u=v=>560+v/3;
 const T=[[674,39.5],[698,39],[700,35],[708,34.5],[715,28],[727,23.8],[745,23.8],[757,30],[762,30.5],[765,34],[780,38.3],[793,33.5],[797,30.7],[805,28.7],[815,25],[1000,25],[1150,34],[1300,40],
  [m(0),40.6],[m(100),41],[m(180),38.5],[m(255),32],[m(261),40],[m(275),41.5],[m(300),41],[m(315),37],[m(330),31],[m(380),27],[m(430),32],[m(440),39],[m(458),39.6],[m(470),42],[m(500),49.5],[m(555),53],[m(610),48.5],[m(640),41],[m(650),40],[m(672),39.5],[m(690),33],[m(735),28],[m(785),34],[m(797),40],[m(825),42],[m(848),40],[m(858),32],[m(900),37.5],[m(950),40.6],[m(1100),41],[2100,38],[2250,30],[2330,25],
  [l(142),25],[l(149),31],[l(165),36.5],[l(215),38.7],[l(260),35],[l(280),32],[l(297),32],[l(320),27],[l(370),24.5],[l(430),32],[l(460),36.5],[l(484),37],[l(488),41.7],[2586,41.7]];
 const w0=[],HW=[];
 for(let y=674;y<2587;y++){const c=cr(y),t=lerp(T,y),free=(y>830&&y<1390)||(y>1870&&y<2440),R=free?9:3;let best=0,at=t;
  for(let h=t-R;h<=t+R;h+=.5){const g=lum(px(G,c-h-1.5,y))-lum(px(G,c-h+1.5,y))-Math.abs(h-t)*(free?.6:3);if(g>best){best=g;at=h}}w0.push(at)}
 for(let i=0;i<w0.length;i++){const y=i+674,free=(y>830&&y<1390)||(y>1870&&y<2440),k=free?20:2,a=w0.slice(Math.max(0,i-k),i+k+1);HW.push(med(a))}
 for(let q=0;q<2;q++)for(let i=1;i<HW.length-1;i++)HW[i]=(HW[i-1]+HW[i]*2+HW[i+1])/4;
 const half=y=>HW[cl(Math.round(y)-674,0,HW.length-1)];
 // coverage of the frame at u px outside a spindle's centre line
 const END=47.5;
 const cover=(u,y)=>{const e=(d)=>cl(d+.5);let a=0;
  if(y>=580&&y<=608){const t=cl((606-y)/24.5,0,1);a=Math.max(a,e(33*Math.pow(Math.max(0,1-Math.pow(t*1.06,2)),1/2)-Math.abs(u+1)-.8))}
  const board=(t,b)=>{const r=5,dx=Math.max(0,u-(END-r)),dy=Math.max(0,t+r-y,y-(b-r));return e(r-Math.hypot(dx,dy))};
  if(y>604&&y<683)a=Math.max(a,board(607,681)); if(y>2579&&y<2657)a=Math.max(a,board(2582,2655));
  if(y>=674&&y<=2586)a=Math.max(a,e(half(y)-Math.abs(u)-.8));
  if(y>=2650&&y<2687){const h=y<2672?39:39-Math.pow((y-2671)/13,2)*26;a=Math.max(a,e(h-Math.abs(u)-.6)*e(2683.5-y))}
  return a};
 // mirrored right side is in shade: match it to the lit left side where they overlap
 const gain=(y0,y1,a,b)=>{let A=[0,0,0],B=[0,0,0];for(let y=y0;y<y1;y+=3)for(let u=a;u<b;u+=2){const L=px(G,CL+u,y),R=px(G,cr(y)-u,y);for(let c=0;c<3;c++){A[c]+=L[c];B[c]+=R[c]}}return A.map((v,c)=>cl(v/B[c],1,1.6))};
 const gT=gain(625,665,4,38),gB=gain(2592,2640,4,38),gS=[1.12,1.12,1.12];console.log('match',[gT,gB,gS].map(g=>g.map(v=>v.toFixed(2))).join(' | '));
 // --- the map sheet behind everything
 let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const noise=(cell)=>{const w=Math.ceil(W/cell)+3,h=Math.ceil(H/cell)+3,a=new Float32Array(w*h).map(()=>rnd()+rnd()+rnd()-1.5);return(x,y)=>{x/=cell;y/=cell;const i=x|0,j=y|0,u=ss(0,1,x-i),v=ss(0,1,y-j),k=j*w+i;return(a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+w]*(1-u)+a[k+w+1]*u)*v}};
 const n1=noise(1.6),n2=noise(5),n3=noise(46);
 const tone=(x0,x1,y0,y1,S_=S)=>{const o=[[],[],[]];for(let y=y0;y<y1;y+=4)for(let x=x0;x<x1;x+=3){const c=px(S_,x,y);for(let k=0;k<3;k++)o[k].push(c[k])}return o.map(med)};
 // tone of the bottom map, ribbon healed over, as a coarse grid
 const gx=24,gy=12,BY0=2545,BY1=2860,grid=[];
 for(let j=0;j<=gy;j++){const row=[];for(let i=0;i<=gx;i++){const x=cl(i/gx*W,30,W-30),y=BY0+(BY1-BY0)*j/gy;row.push(x>330&&x<995&&y>2545&&y<2712?null:tone(x-28,x+28,cl(y-14,BY0-8,BY1-20),cl(y+14,BY0+8,BY1)))}grid.push(row)}
 for(let i=0;i<=gx;i++)for(let j=0;j<=gy;j++)if(!grid[j][i]){let b=j;while(!grid[b][i])b++;let L=i,R=i;while(L>=0&&!grid[j][L])L--;while(R<=gx&&!grid[j][R])R++;const side=mix(grid[j][L],grid[j][R],(i-L)/(R-L));grid[j][i]=null;(grid.f=grid.f||[]).push([j,i,mix(side,grid[b][i],.4)])}
 for(const[j,i,c]of grid.f||[])grid[j][i]=c;
 const bottom=(x,v)=>{const a=cl(x/W)*gx,b=cl(v)*gy,i=Math.min(gx-1,a|0),j=Math.min(gy-1,b|0);return mix(mix(grid[j][i],grid[j][i+1],a-i),mix(grid[j+1][i],grid[j+1][i+1],a-i),b-j)};
 const LT=[[760,tone(46,57,740,900,G)],[1000,tone(46,57,950,1100,G)],[1300,tone(60,130,1300,1420)],[1500,tone(60,110,1500,1640)],[2280,tone(60,110,1500,1640)]],RT=[[760,tone(1396,1405,725,815,G)],[1000,tone(1396,1405,1080,1200,G)],[1300,tone(1180,1262,1290,1420)],[1700,tone(1180,1262,1500,1640)],[2280,tone(1180,1262,1500,1640)]];
 const lerpC=(T,y)=>[0,1,2].map(c=>lerp(T.map(([a,v])=>[a,v[c]]),y));
 const out=new Float32Array(W*H*3),SHEET0=690;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*3;let c;
  if(y<SHEET0)c=px(S,x,y);else{const f=ss(2180,2420,y),up=f<1?mix(lerpC(LT,y),lerpC(RT,y),ss(300,1000,x)):null,dn=f>0?bottom(x,(y-2280)/(H-2280)):null;c=up&&dn?mix(up,dn,f):up||dn;
   const edge=1-.16*(1-ss(0,70,Math.min(x,W-1-x))),g=n1(x,y)*9+n2(x,y)*3+n3(x,y)*6;c=c.map(v=>v*edge+g)}
  out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2]}
 const put=(x,y,c,a)=>{const o=(y*W+x)*3;for(let k=0;k<3;k++)out[o+k]+=(c[k]-out[o+k])*a};
 const line=(x0,y0,x1,y1,al,dash)=>{const L=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/L,ny=-(x1-x0)/L;for(let y=Math.max(690,Math.floor(Math.min(y0,y1))-2);y<=Math.min(H-1,Math.max(y0,y1)+2);y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1))-2);x<=Math.min(W-1,Math.max(x0,x1)+2);x++){const t=((x-x0)*(x1-x0)+(y-y0)*(y1-y0))/L;if(t<0||t>L||(dash&&t%26>17))continue;const d=Math.abs((x-x0)*nx+(y-y0)*ny);const a=cl(1.5-d)*al*(.8+.4*n2(x,y));if(a>0)put(x,y,[104,72,40],cl(a))}};
 const fy=Y=>TOP+(Y-690)*K,fx=X=>660+(X-660)*K,D=1.1134;
 for(const Y of [866*D,1487*D]){line(0,fy(Y),fx(20),fy(Y),.42);line(fx(1300),fy(Y),W,fy(Y),.42)}
 line(fx(562),2290,650,H,.4);line(fx(759),2290,712,H,.4);line(fx(801),2290,1000,H,.45,1);line(1010,2290,W,2700,.42);line(250,2290,60,H,.35,1);
 // --- bookcase: take the old knob out of the right-hand corner
 for(let y=655;y<690;y++)for(let x=1262;x<W;x++){const t=(x-1262)/(W-1262);put(x,y,px(S,1240+t*22,y),ss(655,660,y)*ss(1262,1268,x))}
 // --- shelf edge under the bookcase, cut from the old top board
 const L0=690,L1=714;for(let y=L0;y<L1;y++)for(let x=0;x<W;x++){const t=(y-L0)/(L1-L0),c=px(S,180+x*(960/W),692+t*52);const s=(t<.12?.75+t*2:1)*(t>.8?1-(t-.8)*2.2:1);put(x,y,c.map(v=>v*s),1)}
 for(let y=L1;y<L1+46;y++)for(let x=0;x<W;x++){const s=1-.62*Math.pow(1-(y-L1)/46,1.6),o=(y*W+x)*3;out[o]*=s;out[o+1]*=s;out[o+2]*=s}
 // --- frame coverage and colour
 const A=new Float32Array(W*H),C=new Float32Array(W*H*3);
 const X0=30,X1=1290,Y0=700,Y1=Math.ceil(fy(2530));
 for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){
  const X=660+(x-660)/K,Y=690+(y-TOP)/K,gX=9+X*1.0272727,gY=603+(Y-690)/.88;let a,c;
  const right=gX-cr(gY),left=CL-gX;
  if(gX>703){ // right half
   a=right<0&&gY>=607&&gY<=2654?1:cover(right,gY);c=X>1267?px(G,gX,gY):px(S,X,Y);
   if(gY>2640&&right<-60&&gY>2654)a=0;
  }else{
   a=left<0&&gY>=607&&gY<=2654?1:cover(left,gY);const mir=(g)=>px(G,cr(gY)+left,gY).map((v,i)=>Math.min(255,v*g[i]));
   const top=gY<674,bot=gY>2586;
   if(top||bot){const g=top?gT:gB,t=ss(-24,-8,left);c=t>=1?mir(g):t<=0?px(S,X,Y):mix(px(S,X,Y),mir(g),t)}
   else{const t=left>0?1:cl(half(gY)-Math.abs(left)+.7);c=t>=1?mir(gS):t<=0?px(S,X,Y):mix(px(S,X,Y),mir(gS),t)}
  }
  const o=y*W+x;A[o]=a;C[o*3]=c[0];C[o*3+1]=c[1];C[o*3+2]=c[2]}
 // --- soft shadow, then the frame
 const blur=(a,r)=>{for(let q=0;q<2;q++){let b=new Float32Array(a.length);for(let y=600;y<H;y++){let s=0;for(let x=-r;x<W;x++){s+=(x+r<W?a[y*W+x+r]:0)-(x-r-1>=0?a[y*W+x-r-1]:0);if(x>=0)b[y*W+x]=s/(2*r+1)}}a=new Float32Array(a.length);for(let x=0;x<W;x++){let s=0;for(let y=600-r;y<H;y++){s+=(y+r<H?b[(y+r)*W+x]:0)-(y-r-1>=600?b[(y-r-1)*W+x]:0);if(y>=600)a[y*W+x]=s/(2*r+1)}}}return a};
 const sh=blur(A.slice(),9);
 for(let y=L1;y<H;y++)for(let x=0;x<W;x++){const s=1-.5*(sh[(y-9)*W+Math.max(0,x-3)]||0),o=(y*W+x)*3;out[o]*=s;out[o+1]*=s;out[o+2]*=s}
 for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const o=y*W+x;if(A[o]>0)put(x,y,[C[o*3],C[o*3+1],C[o*3+2]],A[o])}
 // --- ribbon, lifted
 const rc=document.createElement('canvas');rc.width=W;rc.height=H;const rk=rc.getContext('2d');rk.beginPath();
 [[348,1093],[413,1089],[413,1066],[958,1068],[958,1088],[1027,1094],[1003,1136],[1027,1181],[925,1181],[925,1160],[449,1158],[449,1183],[353,1183],[381,1136]].forEach(([x,y],i)=>rk[i?'lineTo':'moveTo'](346+(x-330)*.88,2549+(y+1650-2690)*.88+RIB));rk.fill();
 const rd=rk.getImageData(0,0,W,H).data,RA=new Float32Array(W*H);for(let i=0;i<W*H;i++)RA[i]=rd[i*4+3]/255;const rs=blur(RA.slice(),7);
 for(let y=2300;y<2560;y++)for(let x=300;x<1020;x++){const o=y*W+x,s=1-.45*rs[(y-9)*W+x];for(let k=0;k<3;k++)out[o*3+k]*=s;if(RA[o]>0)put(x,y,px(S,x,y-RIB),RA[o])}
 // --- save
 const c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d'),im=k.createImageData(W,H);for(let i=0;i<W*H;i++){im.data[i*4]=out[i*3];im.data[i*4+1]=out[i*3+1];im.data[i*4+2]=out[i*3+2];im.data[i*4+3]=255}k.putImageData(im,0,0);
 const s=document.createElement('canvas');s.width=W;s.height=H;const z=s.getContext('2d');z.imageSmoothingQuality='high';z.setTransform(K,0,0,K,660*(1-K),TOP-690*K);z.drawImage(Q.c,0,0);
 return[c.toDataURL('image/jpeg',.92),s.toDataURL('image/png')]},{g:uri('g.png'),s:uri('scene-full.jpg'),q:uri('shine-full.png')});
 ['scene.jpg','shine.png'].forEach((f,i)=>fs.writeFileSync(path.join(__dirname,'../public/art',f),Buffer.from(r[i].split(',')[1],'base64')));await b.close()})()
