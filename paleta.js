const lin=c=>(c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4,gam=c=>255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055);

// Phones lift the shadows and glossy ink reflects the room, so printed black comes out grey and every colour too light.
// Takes the darkest neutral swatch as black. The others are darkened by one curve, only as far as a good daylight
// photo has them (stronger turned dark browns black too); never lightens.
// Changes cells in place; returns how light that black was before (0-1), or null when no swatch looks black.
function fixBlack(cells){
 const rgb=cells.map(c=>[1,3,5].map(i=>parseInt(c.hex.slice(i,i+2),16))),lum=v=>.2126*lin(v[0])+.7152*lin(v[1])+.0722*lin(v[2]);
 const dark=rgb.map((v,i)=>[lum(v),i]).filter(([,i])=>Math.max(...rgb[i])<=125&&Math.max(...rgb[i])-Math.min(...rgb[i])<=25).sort((a,b)=>a[0]-b[0]);
 if(!dark.length)return null;
 const[was,at]=dark[0],BLACK=.06,p=Math.max(1,Math.log(BLACK)/Math.log(Math.max(1e-3,was))); // BLACK: tuned on three photos of one palette
 cells.forEach((c,i)=>{c.hex='#'+rgb[i].map(v=>Math.round(gam(lin(v)**p)).toString(16).padStart(2,'0')).join('')});
 cells[at].hex='#1d1d1d';
 return was;
}

// Finds the n swatches of a printed palette strip and reads their colours.
// im: ImageData, a/b: taps on (or near) the first and last swatch, count: number of swatches (left out: found from the photo).
// Returns [{x,y,quad,hex,glare}] in order; glare = lamp or flash reflection, so hex is too light.
// Swatches may have uneven widths (bent page, perspective):
// the boundaries are found from the paper gaps between them, not from equal spacing.
function readPalette(im,a,b,count){
 const {data,width:W,height:H}=im,len=Math.hypot(b.x-a.x,b.y-a.y);
 const ux=(b.x-a.x)/len,uy=(b.y-a.y)/len; // along the strip; across it is (-uy,ux)
 const at=(t,s)=>{const x=Math.round(a.x+ux*t-uy*s),y=Math.round(a.y+uy*t+ux*s);return x<0||y<0||x>=W||y>=H?-1:(y*W+x)*4};
 const low=(t,s)=>{const i=at(t,s);return i<0?0:Math.min(data[i],data[i+1],data[i+2])}; // paper is high in every channel
 const pct=(v,q)=>v.sort((x,y)=>x-y)[Math.min(v.length-1,Math.floor(v.length*q))];
 const med=v=>pct([...v],.5),clamp=(v,l,h)=>Math.max(l,Math.min(h,v));

 const chain=n=>{
 const p=len/(n-1);
 // 1. how paper-like each cut across the strip is (1 = paper)
 const Q=20,st=p/Q,pad=2*Q,N=Math.round((n-1)*Q)+2*pad+1,raw=[];
 for(let k=0;k<N;k++){const v=[];for(let s=-.35;s<=.351;s+=.05)v.push(low((k-pad)*st,s*p));raw.push(pct(v,.3))}
 const paper=raw.map((_,k)=>Math.max(30,...raw.slice(Math.max(0,k-1.5*Q),k+1.5*Q+1)));
 const g=raw.map((v,k)=>v/paper[k]),G=k=>g[clamp(k,0,N-1)],sum=[0];for(const v of g)sum.push(sum.at(-1)+v);
 const inside=(l,r)=>{const m=Math.round((r-l)*.2);return(sum[r-m]-sum[l+m])/(r-l-2*m)};

 // 2. best chain of n cells: paper at the boundaries, ink inside, widths changing slowly
 const w0=Math.round(.65*Q),w1=Math.round(1.4*Q),nw=w1-w0+1,INF=1e9;
 const edge=k=>Math.max(G(k-1),G(k),G(k+1));
 let cost=new Float64Array(N*nw).fill(INF);const back=[];
 const cell=(l,r)=>2*inside(l,r)-2*edge(r)+.0;
 for(let l=0;l<=3*Q&&l<N;l++)for(let w=0;w<nw;w++){const r=l+w0+w;if(r<N)cost[r*nw+w]=cell(l,r)-edge(l)+.02*Math.abs((l+r)/2-pad)/Q}
 for(let i=1;i<n;i++){
  const next=new Float64Array(N*nw).fill(INF),bk=new Int16Array(N*nw);
  for(let l=0;l<N;l++)for(let w=0;w<nw;w++){const r=l+w0+w;if(r>=N)break;
   let best=INF,bi=0;for(let v=Math.max(0,w-5);v<=Math.min(nw-1,w+5);v++){const c=cost[l*nw+v]+6*((w-v)/Q)**2;if(c<best){best=c;bi=v}}
   if(best<INF){next[r*nw+w]=best+cell(l,r);bk[r*nw+w]=bi}}
  cost=next;back.push(bk)}
 let best=INF,r=0,w=0;for(let k=0;k<N;k++)for(let v=0;v<nw;v++){const c=cost[k*nw+v]+.02*Math.abs(k-(v+w0)/2-(N-1-pad))/Q;if(c<best){best=c;r=k;w=v}}
 const cuts=[r];for(let i=n-1;i>=0;i--){const l=r-w0-w;cuts.unshift(l);if(i){w=back[i-1][r*nw+w];r=l}}
 // how well n swatches explain the photo: every swatch holds ink, every boundary is paper, the ends are where the taps are.
 // One too many leaves a swatch of bare paper or a boundary inside the ink; one too few misses the taps.
 const off=(l,r,k)=>Math.abs((l+r)/2-k)/(r-l),ends=Math.max(off(cuts[0],cuts[1],pad),off(cuts[n-1],cuts[n],N-1-pad));
 const fit=ends>.6?-INF:cuts.slice(1).reduce((q,r,i)=>q+.94-inside(cuts[i],r),0)-4*cuts.reduce((q,k)=>q+1-Math.min(1,edge(k)),0)
  -15*cuts.slice(2).reduce((q,r,i)=>q+((r-2*cuts[i+1]+cuts[i])/Q)**2,0); // neighbours are about equally wide
 return{n,p,st,pad,N,paper,fit,T:cuts.map(k=>(k-pad)*st)}};
 let c=count?chain(count):null;
 if(!c)for(let k=2;k<=50&&len/(k-1)>=8;k++){const d=chain(k);if(!c||d.fit>c.fit)c=d}
 const{n,p,st,pad,N,paper,T}=c;

 // 3. extent across the strip, smoothed over neighbours (a very pale swatch has no clear edge)
 const smooth=v=>v.map((_,i)=>med(v.slice(Math.max(0,i-2),i+3)));
 const ext=T.slice(0,n).map((l,i)=>{const r=T[i+1],pw=paper[clamp(Math.round((l+r)/2/st)+pad,0,N-1)];
  const ink=s=>{const v=[];for(let q=.2;q<=.81;q+=.06)v.push(low(l+(r-l)*q,s));return med(v)<.86*pw};
  const go=d=>{let s=0,miss=0,last=0;while(Math.abs(s)<1.3*p&&miss<.12*p){s+=d;if(ink(s)){last=s;miss=0}else miss++}return last};
  return[go(-1),go(1)]});
 const hs=ext.map(e=>e[1]-e[0]),h=med(hs),ok=ext.map((e,i)=>Math.abs(hs[i]-h)<.2*h);
 const mid=smooth(ext.map((e,i)=>{let j=i;for(let d=1;!ok[j]&&d<n;d++)j=ok[i-d]?i-d:ok[i+d]?i+d:i;return(ext[j][0]+ext[j][1])/2}));

 // 4. colour: bands above and below the printed character, divided by the paper right next to the swatch
 const step=Math.max(1,p/40);
 const px=(l,r,s0,s1,out)=>{for(let t=l;t<=r;t+=step)for(let s=s0;s<=s1;s+=step){const i=at(t,s);if(i>=0)out.push([data[i],data[i+1],data[i+2]])}return out};
 const whites=T.slice(0,n).map((l,i)=>{const r=T[i+1],m=mid[i],v=[...px(l,r,m-.8*h,m-.57*h,[]),...px(l,r,m+.57*h,m+.8*h,[])].sort((x,y)=>x[0]+x[1]+x[2]-y[0]-y[1]-y[2]);
  const k=v.slice(Math.floor(v.length*.7),Math.ceil(v.length*.9));return[0,1,2].map(c=>k.reduce((q,x)=>q+x[c],0)/Math.max(1,k.length))});
 const white=[0,1,2].map(c=>smooth(whites.map(x=>x[c])));
 // glare makes the ink sparkle: neighbouring pixels differ far more than on the other swatches
 const grain=T.slice(0,n).map((l,i)=>{const r=T[i+1],e=(r-l)*.2,v=[],sum=j=>data[j]+data[j+1]+data[j+2];
  for(const d of[-1,1])for(let s=.27*h;s<=.4*h;s++)for(let t=l+e;t<=r-e;t++){const j=at(t,mid[i]+d*s),k=at(t+2,mid[i]+d*s);if(j>=0&&k>=0)v.push(Math.abs(sum(j)-sum(k))/3)}
  return v.length?med(v):0}),usual=med(grain);
 return T.slice(0,n).map((l,i)=>{const r=T[i+1],e=(r-l)*.17,m=mid[i];
  const v=[...px(l+e,r-e,m-.42*h,m-.27*h,[]),...px(l+e,r-e,m+.27*h,m+.42*h,[])];
  const rgb=[0,1,2].map(c=>gam(Math.min(1,lin(med(v.map(x=>x[c])))/Math.max(1e-3,lin(white[c][i])))));
  const P=(t,s)=>({x:a.x+ux*t-uy*s,y:a.y+uy*t+ux*s});
  return{...P((l+r)/2,m),quad:[P(l,m-h/2),P(r,m-h/2),P(r,m+h/2),P(l,m+h/2)],glare:grain[i]>Math.max(8,2.5*usual),hex:'#'+rgb.map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')}});
}
