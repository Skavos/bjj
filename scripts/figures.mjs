// Draws src/ui/drawings.ts: two people in 3D for every row of positions, seen from one side and
// traced to flat shapes, so that the app can colour them. Run: node scripts/figures.mjs
//
// The poses come from GrappleMap (https://github.com/Eelis/GrappleMap), which its authors released
// into the public domain. Only the ankle lock is posed by hand.
import { writeFileSync } from 'node:fs';

const v=(...a)=>a;
const DIGITS='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const JOINTS=['LToe','RToe','LHeel','RHeel','LAnkle','RAnkle','LKnee','RKnee','LHip','RHip','LShoulder','RShoulder','LElbow','RElbow','LWrist','RWrist','LHand','RHand','LFingers','RFingers','Core','Neck','Head'];
/** [the upper one, the lower one] */
function read(s){let i=0;const g=()=>(DIGITS.indexOf(s[i++])*62+DIGITS.indexOf(s[i++]))/1000;return [0,1].map(()=>Object.fromEntries(JOINTS.map(j=>[j,[g()-2,g(),g()-2]])))}

// Straight ankle lock: one sits and leans back, the other holds the foot under the armpit.
const seated={LHip:v(-.30,.11,.11),RHip:v(-.30,.11,-.11),Core:v(-.42,.27,0),LShoulder:v(-.64,.50,.17),RShoulder:v(-.64,.50,-.17),Neck:v(-.655,.545,0),Head:v(-.665,.70,0),
 LElbow:v(-.84,.31,.24),LWrist:v(-.95,.08,.26),LHand:v(-1,.04,.27),LFingers:v(-1.05,.03,.27),RElbow:v(-.84,.31,-.26),RWrist:v(-.92,.07,-.32),RHand:v(-.97,.04,-.33),RFingers:v(-1.02,.03,-.34),
 LKnee:v(.12,.27,.13),LAnkle:v(.53,.40,.19),LHeel:v(.58,.34,.2),LToe:v(.62,.57,.25),
 RKnee:v(-.06,.44,-.26),RAnkle:v(.14,.08,-.36),RHeel:v(.09,.03,-.36),RToe:v(.31,.03,-.40)};
const holding={LHip:v(.33,.11,-.11),RHip:v(.33,.11,.11),Core:v(.43,.28,0),LShoulder:v(.64,.53,-.17),RShoulder:v(.64,.53,.17),Neck:v(.655,.575,0),Head:v(.66,.73,0),
 RElbow:v(.64,.28,.30),RWrist:v(.42,.30,.18),RHand:v(.36,.32,.13),RFingers:v(.31,.34,.08),LElbow:v(.60,.29,-.26),LWrist:v(.42,.33,-.06),LHand:v(.37,.33,.0),LFingers:v(.32,.32,.06),
 RKnee:v(.06,.39,.30),RAnkle:v(-.27,.17,.22),RHeel:v(-.28,.10,.22),RToe:v(-.40,.29,.22),
 LKnee:v(.05,.30,-.30),LAnkle:v(-.30,.10,-.26),LHeel:v(-.32,.04,-.26),LToe:v(-.44,.20,-.26)};

const POSES={
  // GrappleMap: symmetric staggered standing
  stand: { yaw: 0, pitch: 5, flip: false, people: read('KhaCPET1aKFnNJaSOrXfaGHeMIbVOKV5bBHaMbiTOHRzgSGXQ0nrMyRrnzISOrv8NKNDvWInLZthQzKysyJrH8uQRiHgvaKrHvvER8GjvWKGGgvVR3FavFK7QurnKQNFwSK5LByzLwDoazKvuIazU9zKaFK2ryaNTiAMbGK7sAbLTyBTiwLzwChoTJxKnDNPvEnGQUzlwtMYyOwxShASsEKNCdtkSdEnuVJZF3u1ReE2v4JWGPvTQKGlv3JPH5vEQwwSrCPtzwxjPEBAyZPj') },
  // GrappleMap: distance closed guard
  guard: { yaw: 240, pitch: 12, flip: false, people: read('zfazzGwOazEXCecuAPzvcSFYBWa8AwySbHGBIEbgB7Eea0KWCmegCvALeaFSIOiYEpGxiYJtJzelEcGfemKnLkdHH0KxdLJDLVeDIHLresKgMJegJGMxdQKBCXhREUHVjzG4JMljHWwXgQzjuYiYBqzIeVAWwYgkC1y2f9A9xnhxChAogTHSEggOBtGdc7IqHWcfFeNQcGNwQicvIFJSaTPaPka2EiHlbRLZLfbaFLHgdbLXLzcnFpHCdNKUKKdkFsKobOIMPKcWLrRseNMc') },
  // GrappleMap: lockdown w/ double unders
  half: { yaw: 120, pitch: 15, flip: true, people: read('RoazAqG8aNsuO8cyCFG8ebt0P9bzCNG1cRuuQtaYJHF4aYA4MffCGGIGfDFwMieKORGTeKPaNFaTQ5FJaTRuJraJRhJTaOSOIebcRtK9baSSHcauRHL3avTrJffOJOJAftPnIYfRRYJuazxtFFaAvvIoaEA3GLaEy5IvbyzXHma2xLFbhdB4L7foAdFpbMGqIVbRFhGNbzPmL2bPOjFhd9LJONd0LgHThnLMLsgMK6I1h2LZKBhKLaKbhtLRJnhDKTIobMJEJAbVPHKXcwRR') },
  // GrappleMap: side control w/ near arm pin and far underhook
  side: { yaw: 240, pitch: 25, flip: false, people: read('wHazQgFDaDUhyZaFTcH5diTGy8a1RMIibST9Clb8LXOYa5UpGQfyQhI8e1TaNqfxJSQTeTN5MOaTKbTbaTOPQNaWLzTvaHKuRAbzMpSwbcJPRGbbNFR6avIMK4e1PiPLffLtRZeZJXxlazHaCTazApAGaEIPE7aGDqzTbyH5ElbFCDCihpKnFlhnF6GhbLL0IybNI2NDbsRUQubXNkI0aTR2OhbvJhJfaJWfPmduMYI1boXmPSeyNsJmcFXnQjeMOCKvbNMTPDb8PYRTcARd') },
  // GrappleMap: postured up mount
  mount: { yaw: 300, pitch: 12, flip: false, people: read('IeaBzAC5aAA7JDc5BXBycJDII6bLB3BybkDvLza3IsAGaYKoHneXEyDOeAFqIimVGDCPndHhIOihG0BFiIGLHpevIbDue6IhG6eoJsExfHIPGHdcJQFqeRJmEYiAEeFDnKG9FWpaJqBYaWryJlboq9DFaGuPIWaXuNDabNt2ITb3tUCWheyiHOhnx8DGb8CYHmcpC1Deb0MxINbzLTDIefIvMMa9JsHJdoI6JudQIKIYdpJwIOesJCJIcoJFH0dQKpFubXGXF4bVMHF1cHPg') },
  // GrappleMap: back w/ arm trapped
  back: { yaw: 240, pitch: 12, flip: false, people: read('BzdNG7CmflGLBGbEJ5DregJ7Bkc4JUEeeAIUzuf4PGKwd0GnEBbWM7IgbMMGEFhoSTJKhuQNCCg7OKKidtOqGqgLM5IwfNLgHkhrMwIgg6LaIzhqMzIkhWL6GScgQOHbh5RLHSkGRODAbBszJfazsLC5bywfHYaEwiDMcovjJcaPvDC6g6z8LPeUAkDAc2FXG9cGE9C7fuNPIBfSN9BSbxLyLCfWKCzgdxIUHmfuJHzpeuH7GhgcJBzUeyGYE5fPJxGic5JqFOf9OsF9icQb') },
  // GrappleMap: turtle behind
  turtle: { yaw: 300, pitch: 15, flip: false, people: read('T4azzxHdazysSrdrA8KXaEyvSTb9BDJTbzyQRcaYIhHrhmBHQOfkCUOlg8APOKiGKNJUjfIgPdd5KjHhfuJcLadyJwKbdgLuLLdnKHK6djKCK3dMLILYecKoOMiIEPL7jfJ4LdjzMAOcazzWGnazz8NAddCwHKdhCkN5bTCyGNcfCvOZblJnF3boJoMDfwEkITfkEtN6fnM2ILfjNCOXaTMcHqaUMGMMaZPNKSa0PgLTaIQFLvbkQmK2bpReMgauQUKRgqIbLxe0OaMje4QJ') },
  legs: { yaw: 0, pitch: 12, flip: false, people: [holding, seated] },
};

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function prims(p){
  const sh=mix(p.LShoulder,p.RShoulder,.5),hip=mix(p.LHip,p.RHip,.5),r=[];
  const c=(a,b,ra,rb,part=0,k=.035)=>r.push({a,b,ra,rb,part,k,torso:r.length<6});
  c(p.LShoulder,p.RShoulder,.078,.078,0,.06);c(mix(p.Core,sh,.45),mix(p.Core,sh,.85),.125,.125,0,.07);
  c(mix(p.LHip,p.Core,.9),mix(p.LShoulder,p.Core,.25),.1,.105,0,.06);c(mix(p.RHip,p.Core,.9),mix(p.RShoulder,p.Core,.25),.1,.105,0,.06);
  c(p.Core,hip,.125,.125,0,.06);c(p.LHip,p.RHip,.1,.1,0,.05);
  c(p.Neck,mix(p.Neck,p.Head,.5),.058,.055,3,.02);
  c(mix(p.Neck,p.Head,.95),mix(p.Neck,p.Head,1.25),.098,.105,3,.02);
  for(const s of ['L','R']){const g=n=>p[s+n];
    c(g('Hip'),g('Knee'),.1,.07);c(g('Knee'),mix(g('Knee'),g('Ankle'),.72),.069,.066,0,.02);
    c(mix(g('Knee'),g('Ankle'),.7),g('Ankle'),.042,.036,1,.008);c(g('Heel'),g('Toe'),.037,.03,1,.02);c(g('Ankle'),mix(g('Heel'),g('Toe'),.45),.036,.036,1,.03);
    c(g('Shoulder'),g('Elbow'),.071,.058);c(g('Elbow'),mix(g('Elbow'),g('Wrist'),.72),.057,.053,0,.02);
    c(mix(g('Elbow'),g('Wrist'),.7),g('Wrist'),.034,.029,1,.008);c(g('Wrist'),g('Fingers'),.032,.026,1,.02);}
  return r;
}
function view(players,{yaw=0,pitch=20,flip=false}){
  const y=yaw*Math.PI/180,q=pitch*Math.PI/180,cy=Math.cos(y),sy=Math.sin(y),cq=Math.cos(q),sq=Math.sin(q);
  // x right, y up, z towards the viewer
  return players.map(p=>Object.fromEntries(Object.entries(p).map(([k,[x,yy,z]])=>{let X=x*cy+z*sy,Z=-x*sy+z*cy;if(flip)X=-X;return [k,[X,yy*cq-Z*sq,yy*sq+Z*cq]]})));
}
function frame(players,pad=.13){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of players)for(const v of Object.values(p))for(let i=0;i<3;i++){a[i]=Math.min(a[i],v[i]);b[i]=Math.max(b[i],v[i])}return {x0:a[0]-pad,x1:b[0]+pad,y0:a[1]-pad,y1:b[1]+pad,z0:a[2]-pad-.05,z1:b[2]+pad+.05}}
function render(players,W,H,f=frame(players)){
  const s=Math.min(W/(f.x1-f.x0),H/(f.y1-f.y0)),ox=(f.x0+f.x1)/2-W/2/s,oy=(f.y0+f.y1)/2+H/2/s;
  const P=players.map(p=>prims(p).map(({a,b,ra,rb,part,k,torso})=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l2=d[0]**2+d[1]**2+d[2]**2,rr=ra-rb,a2=l2-rr*rr;return {a,ra,rb,part,k,torso,d,l2,rr,a2,il2:1/l2,x0:Math.min(a[0]-ra,b[0]-rb)-.14,x1:Math.max(a[0]+ra,b[0]+rb)+.14,y0:Math.min(a[1]-ra,b[1]-rb)-.14,y1:Math.max(a[1]+ra,b[1]+rb)+.14}}));
  let hitPart=0;
  // The belt: a band around the waist, square to the spine.
  const belts=players.map(p=>{const hip=mix(p.LHip,p.RHip,.5),c=mix(p.Core,hip,.42),v=[p.Core[0]-hip[0],p.Core[1]-hip[1],p.Core[2]-hip[2]],m=Math.hypot(...v);return {c,v:v.map(x=>x/m)}});let hitTorso=false;
  const cone=(q,x,y,z)=>{const px=x-q.a[0],py=y-q.a[1],pz=z-q.a[2],Y=px*q.d[0]+py*q.d[1]+pz*q.d[2],Z=Y-q.l2;
    const vx=px*q.l2-q.d[0]*Y,vy=py*q.l2-q.d[1]*Y,vz=pz*q.l2-q.d[2]*Y,x2=vx*vx+vy*vy+vz*vz,y2=Y*Y*q.l2,z2=Z*Z*q.l2,k=Math.sign(q.rr)*q.rr*q.rr*x2;
    if(Math.sign(Z)*q.a2*z2>k)return Math.sqrt(x2+z2)*q.il2-q.rb;if(Math.sign(Y)*q.a2*y2<k)return Math.sqrt(x2+y2)*q.il2-q.ra;return (Math.sqrt(x2*q.a2*q.il2)+Y*q.rr)*q.il2-q.ra};
  const dist=(list,x,y,z)=>{let d=1e3,best=1e3;for(const q of list){const e=cone(q,x,y,z);if(e<best){best=e;hitPart=q.part;hitTorso=q.torso}const h=Math.max(q.k-Math.abs(d-e),0)/q.k;d=Math.min(d,e)-h*h*q.k*.25}return d};
  const id=new Uint8Array(W*H),part=new Uint8Array(W*H),dep=new Float32Array(W*H).fill(-9),nor=new Float32Array(W*H*3);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=ox+(i+.5)/s,y=oy-(j+.5)/s,n=j*W+i;
    for(let w=0;w<2;w++){const l=P[w].filter(q=>x>q.x0&&x<q.x1&&y>q.y0&&y<q.y1);if(!l.length)continue;let z=f.z1,ok=false;for(let t=0;t<60&&z>f.z0;t++){const d=dist(l,x,y,z);if(d<.0012){ok=true;break}z-=d*.95}
      if(ok&&z>dep[n]){dist(l,x,y,z);dep[n]=z;id[n]=w+1;part[n]=hitTorso&&Math.abs((x-belts[w].c[0])*belts[w].v[0]+(y-belts[w].c[1])*belts[w].v[1]+(z-belts[w].c[2])*belts[w].v[2])<.02?2:hitPart;const e=.003,a=dist(l,x+e,y,z)-dist(l,x-e,y,z),b=dist(l,x,y+e,z)-dist(l,x,y-e,z),c=dist(l,x,y,z+e)-dist(l,x,y,z-e),m=Math.hypot(a,b,c)||1;nor[n*3]=a/m;nor[n*3+1]=b/m;nor[n*3+2]=c/m}}}
  return {W,H,id,part,dep,nor,s,ox,oy};
}

const blur=(a,W,H,r)=>{const k=[];for(let i=-3*r;i<=3*r;i++)k.push(Math.exp(-i*i/(2*r*r)));const s=k.reduce((x,y)=>x+y);const R=3*r;let t=new Float32Array(a.length),o=new Float32Array(a.length);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){let v=0;for(let q=-R;q<=R;q++)v+=k[q+R]*a[j*W+Math.min(W-1,Math.max(0,i+q))];t[j*W+i]=v/s}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){let v=0;for(let q=-R;q<=R;q++)v+=k[q+R]*t[Math.min(H-1,Math.max(0,j+q))*W+i];o[j*W+i]=v/s}return o};
const grow=(m,W,H,r)=>{const o=new Uint8Array(m.length);const L=[];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r)L.push([x,y]);for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(m[j*W+i])for(const[x,y]of L){const a=i+x,b=j+y;if(a>=0&&b>=0&&a<W&&b<H)o[b*W+a]=1}return o};
function loops(f,W,H,lv=.5){ // marching squares, field with a zero border
  const g=(i,j)=>i<0||j<0||i>=W||j>=H?0:f[j*W+i],seg=new Map(),key=(x,y)=>x+','+y;
  const T=[[],[[3,2]],[[2,1]],[[3,1]],[[1,0]],[[3,0],[1,2]],[[2,0]],[[3,0]],[[0,3]],[[0,2]],[[0,1],[2,3]],[[0,1]],[[1,3]],[[1,2]],[[2,3]],[]];
  const pt=(e,i,j)=>{const a=g(i,j),b=g(i+1,j),c=g(i+1,j+1),d=g(i,j+1),q=(u,v)=>(lv-u)/((v-u)||1e-9);return e===0?[i+q(a,b),j]:e===1?[i+1,j+q(b,c)]:e===2?[i+q(d,c),j+1]:[i,j+q(a,d)]};
  const id=(e,i,j)=>e===0?`h${i},${j}`:e===2?`h${i},${j+1}`:e===3?`v${i},${j}`:`v${i+1},${j}`;
  for(let j=-1;j<H;j++)for(let i=-1;i<W;i++){const c=(g(i,j)>lv?8:0)|(g(i+1,j)>lv?4:0)|(g(i+1,j+1)>lv?2:0)|(g(i,j+1)>lv?1:0);for(const[a,b]of T[c])seg.set(id(a,i,j),[id(b,i,j),pt(a,i,j)])}
  const out=[];while(seg.size){const s=seg.keys().next().value;let k=s;const l=[];while(seg.has(k)){const[n,p]=seg.get(k);seg.delete(k);l.push(p);k=n}out.push(l)}return out}
const area=l=>{let a=0;for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a/2)};
function rdp(l,e){const keep=new Uint8Array(l.length);const st=[[0,l.length-1]];keep[0]=keep[l.length-1]=1;while(st.length){const[a,b]=st.pop();let m=0,x=-1;const[ax,ay]=l[a],[bx,by]=l[b],d=Math.hypot(bx-ax,by-ay);for(let i=a+1;i<b;i++){const v=d<1e-6?Math.hypot(l[i][0]-ax,l[i][1]-ay):Math.abs((bx-ax)*(l[i][1]-ay)-(by-ay)*(l[i][0]-ax))/d;if(v>m){m=v;x=i}}if(m>e){keep[x]=1;st.push([a,x],[x,b])}}return l.filter((_,i)=>keep[i])}
function smooth(l,k){const n=l.length;let x=0,y=0,d='';const to=(p)=>{const X=Math.round(p[0]*k),Y=Math.round(p[1]*k);return [X,Y]};
  const f=(v)=>(v<0?'':' ')+v;const cut=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),t=Math.min(.5,14/k/2/L);return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
  for(let i=0;i<n;i++){const p=l[i],a=cut(p,l[(i+n-1)%n]),b=cut(p,l[(i+1)%n]);const A=to(a),P=to(p),B=to(b);
    if(i===0){d+=`M${A[0]}${f(A[1])}`;[x,y]=A}else if(A[0]!==x||A[1]!==y){d+=`l${A[0]-x}${f(A[1]-y)}`;[x,y]=A}
    if(B[0]!==x||B[1]!==y){d+=`q${P[0]-x}${f(P[1]-y)}${f(B[0]-x)}${f(B[1]-y)}`;[x,y]=B}}return d+'z'}
const path=(f,W,H,k,min,e)=>loops(f,W,H).filter(l=>area(l)>min).map(l=>smooth(rdp([...l,l[0]],e).slice(0,-1),k)).join('');
function trace(r,{gap=5,line=2,k=1,light=[-.35,.75,.56],lv=.42}={}){
  const {W,H,id,part,dep,nor,s}=r,N=W*H,out=[];const crease=new Uint8Array(N);
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const n=j*W+i;if(!id[n])continue;for(const m of[n+1,n+W]){if(id[m]!==id[n])continue;if(Math.abs(dep[n]-dep[m])>.035||(part[n]!==part[m]&&(part[n]===1||part[m]===1)))crease[n]=1}}
  const cr=grow(crease,W,H,line);
  for(const w of[1,2]){const other=new Uint8Array(N);
    // The one behind keeps its distance, the one in front stays whole.
    for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const n=j*W+i;if(id[n]!==w)continue;for(const m of[n+1,n-1,n+W,n-W])if(id[m]&&id[m]!==w&&dep[m]>dep[n])other[m]=1}
    const og=grow(other,W,H,gap),base=new Float32Array(N),sh=new Float32Array(N),own=new Float32Array(N);
    for(let n=0;n<N;n++){const o=id[n]===w;own[n]=o?1:0;base[n]=o&&!og[n]&&!cr[n]&&part[n]!==2?1:0;sh[n]=o?Math.max(0,light[0]*nor[n*3]+light[1]*nor[n*3+1]+light[2]*nor[n*3+2]):0}
    const bs=blur(sh,W,H,4),bo=blur(own,W,H,4),b=blur(base,W,H,1),shade=new Float32Array(N);
    for(let n=0;n<N;n++)shade[n]=Math.min(b[n],own[n]?.5+(lv-bs[n]/bo[n])*3:0);
    out.push({base:path(b,W,H,k,220,.9),shade:path(shade,W,H,k,350,1.1)})}
  return out}

// As large as possible, standing on the lower edge.
function fit(v){const f=frame(v,.2),r=render(v,250,150,f);let x0=1e9,x1=-1,y0=1e9,y1=-1;for(let j=0;j<150;j++)for(let i=0;i<250;i++)if(r.id[j*250+i]){x0=Math.min(x0,i);x1=Math.max(x1,i+1);y0=Math.min(y0,j);y1=Math.max(y1,j+1)}
  const X=i=>r.ox+i/r.s,Y=j=>r.oy-j/r.s;const w=X(x1)-X(x0),h=Y(y0)-Y(y1),W=Math.max(w,h/.6)*1.02,H=W*.6,cx=(X(x0)+X(x1))/2,b=Y(y1)-H*.012;return {x0:cx-W/2,x1:cx+W/2,y0:b,y1:b+H,z0:f.z0,z1:f.z1}}

const W=1000,H=600;
const rows=Object.entries(POSES).map(([key,p])=>{
  const seen=view(p.people,p);const [o,u]=trace(render(seen,W,H,fit(seen)),{gap:6,line:2});
  return `  ${key}: {\n    u: ['${u.base}', '${u.shade}'],\n    o: ['${o.base}', '${o.shade}'],\n  },`;
});
writeFileSync(new URL('../src/ui/drawings.ts',import.meta.url),`// Made by scripts/figures.mjs, do not edit. Poses: GrappleMap, public domain.
type Person = readonly [body: string, shade: string];
/** Per row of positions the lower (\`u\`) and the upper (\`o\`) person, on ${W} x ${H}. */
export const DRAWINGS: Record<string, Readonly<Record<'u' | 'o', Person>>> = {\n${rows.join('\n')}\n};\n`);
