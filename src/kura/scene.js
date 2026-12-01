/* Ported from the Kura handoff (landing.html). Three r149 API. */
import * as THREE from 'three';
const T=THREE;
export default function startScene(root){
const canvas=root.querySelector('#stage');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){return null}
const texs=[],offs=[];let raf=0,dead=false;
const on=(el,ev,fn,o)=>{el.addEventListener(ev,fn,o);offs.push(()=>el.removeEventListener(ev,fn,o))};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.1,100);
camera.position.z=12;

/* studio environment: softboxes give the gold and foil something to reflect */
const env=new T.Scene(); env.background=new T.Color(0x2a0c06);
[[0xfff1cf,6,[0,6,4],[10,3]],[0xff8a3c,2.4,[-7,0,2],[3,9]],[0x7fb4ff,1.8,[7,1,1],[3,8]],[0xffffff,3,[3,2,8],[2,6]],[0xe0b060,1.5,[0,-6,3],[9,2]]].forEach(([c,i,p,s])=>{
 const m=new T.Mesh(new T.PlaneGeometry(...s),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));
 m.position.set(...p); m.lookAt(0,0,0); env.add(m)});
const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.03).texture;pm.dispose();
const key=new T.DirectionalLight(0xfff0d0,.9); key.position.set(3,4,6); scene.add(key);

const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;texs.push(t);return t};
/* guilloche rosette, the engraved line work used on certificates */
function rosette(g,x,y,R,color,petals,rings){g.strokeStyle=color;g.lineWidth=1.1;
 for(let k=0;k<rings;k++){g.beginPath();for(let i=0;i<=720;i++){const a=i/720*Math.PI*2,r=R*(.45+k/rings*.5)+R*.12*Math.sin(a*petals+k*.7);g[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}g.stroke()}}
const F=(s,fam,wt)=>`${fam==='d'?400:(wt||500)} ${s}px ${fam==='d'?"'Young Serif', Georgia, serif":"Poppins, sans-serif"}`;

function grain(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=(i%2?'rgba(255,255,255,':'rgba(0,0,0,')+Math.random()*a+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}}
function maze(g,w,h,color){let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;g.strokeStyle=color;g.lineWidth=6;
 for(let y=0;y<h;y+=34)for(let x=0;x<w;x+=34){const k=Math.floor(rnd()*4);g.beginPath();
  if(k===0){g.moveTo(x+5,y+5);g.lineTo(x+29,y+5);g.lineTo(x+29,y+29)}else if(k===1){g.moveTo(x+5,y+5);g.lineTo(x+5,y+29)}else if(k===2){g.moveTo(x+5,y+17);g.lineTo(x+29,y+17)}else{g.moveTo(x+29,y+5);g.lineTo(x+5,y+29);g.lineTo(x+29,y+29)}g.stroke()}}
function drawCard(g,w,h,lock){
 g.fillStyle='#efe7da';g.fillRect(0,0,w,h);grain(g,w,h,9000,.07);
 g.textAlign='left';g.fillStyle='#240d09';g.font=F(60,'d');g.fillText('Hanako Yamada',56,104);
 g.font=F(26);g.fillText('Sample identity card',58,146);
 g.font=F(40,'b',600);g.fillText('0000 1234 5678',56,262);g.font=F(24);g.fillText('Valid until 2031',58,306);g.fillText('Not a real document',58,344);
 g.fillRect(540,252,w-540,10);
 g.textAlign='right';g.font=F(24,'b',600);g.fillText('Kura private vault',w-56,76);
 g.textAlign='left';g.fillStyle='#b83a14';g.font="800 360px Poppins, sans-serif";const word='KURA',ww=g.measureText(word).width;
 g.save();g.translate(28,h+46);g.scale((w-56)/ww,1);g.fillText(word,0,0);g.restore();
 if(lock>0){const y=h*lock;g.save();g.beginPath();g.rect(0,0,w,y);g.clip();g.fillStyle='#170b09';g.fillRect(0,0,w,h);maze(g,w,h,'rgba(246,235,211,.09)');grain(g,w,h,5000,.08);
  g.fillStyle='#f6ebd3';g.textAlign='left';g.font=F(64,'b',500);g.fillText('Hanako',64,128);g.fillText('Yamada',64,204);g.font=F(24,'b',500);g.fillText('Sealed record',66,258);
  g.save();g.translate(w-62,56);g.rotate(Math.PI/2);g.font=F(24,'b',500);g.fillText('kura private vault',0,0);g.restore();g.fillRect(w-58,360,5,h-360);g.restore();
  if(lock<1){g.fillStyle='#f2a65a';g.fillRect(0,y-5,w,10)}}
}
function roundShape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
/* slab with rounded corners and printed faces */
function bookShape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x,y+h);s.lineTo(x,y);return s}
function slab(w,h,d,r,edge,front,back,shape){const grp=new T.Group(),roundOf=shape||roundShape;
 grp.add(new T.Mesh(new T.ExtrudeGeometry(roundOf(w,h,r),{depth:d,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:3,curveSegments:16}).translate(0,0,-d/2),edge));
 const face=(map,z,flip)=>{const g=new T.ShapeGeometry(roundOf(w,h,r),16),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);
  const m=new T.Mesh(g,new T.MeshPhysicalMaterial({map,roughness:.78,clearcoat:.12,clearcoatRoughness:.4,envMapIntensity:.3}));m.position.z=z;if(flip)m.rotation.y=Math.PI;grp.add(m)};
 face(front,d/2+.017);face(back,-d/2-.017,true);return grp}
const gold=new T.MeshStandardMaterial({color:0xffc57a,metalness:1,roughness:.3,envMapIntensity:1.1});
const leather=new T.MeshPhysicalMaterial({color:0xc44a16,roughness:.55,clearcoat:.35,envMapIntensity:.6});
const paper=new T.MeshStandardMaterial({color:0xeee6d2,roughness:.9});

let navy,mustard,sage,ivory,card,cardTex,cardCtx,passport,cert,seal,orbit,ripple,stamp=0;
function build(){
 cardTex=tex(1012,638,(g,w,h)=>{cardCtx=g;drawCard(g,w,h,lock)});
 const backTex=tex(1012,638,(g,w,h)=>{g.fillStyle='#170b09';g.fillRect(0,0,w,h);maze(g,w,h,'rgba(246,235,211,.12)')});
 card=slab(3.6,2.27,.06,.05,paper,cardTex,backTex);
 const holo=new T.Mesh(new T.CircleGeometry(.27,48),new T.MeshPhysicalMaterial({map:tex(128,128,g=>{const c=g.createConicGradient(0,64,64);['#7ee8c8','#a9b8ff','#f2b8e0','#ffe59a','#7ee8c8'].forEach((k,i)=>c.addColorStop(i/4,k));g.fillStyle=c;g.fillRect(0,0,128,128);rosette(g,64,64,60,'rgba(255,255,255,.8)',12,6)}),metalness:.7,roughness:.22,iridescence:1,iridescenceIOR:1.8,iridescenceThicknessRange:[150,700]}));
 holo.scale.setScalar(.72);holo.position.set(1.27,.47,.056);card.add(holo);

 const crest=(g,x,y,c)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=3;
  for(let i=0;i<64;i++){const a=i/64*Math.PI*2;g.beginPath();g.arc(x+Math.cos(a)*158,y+Math.sin(a)*182,9,0,7);g.stroke()}
  [[140,164],[128,152],[96,118]].forEach(([a,b])=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.stroke()});
  for(const d of[-1,1])for(let i=0;i<9;i++){const a=Math.PI/2+d*(.35+i*.27);g.save();g.translate(x+Math.cos(a)*112,y+Math.sin(a)*135);g.rotate(a+d*1.1);g.beginPath();g.ellipse(0,0,17,6,0,0,7);g.fill();g.restore()}
  g.beginPath();g.moveTo(x-46,y-196);g.lineTo(x-30,y-228);g.lineTo(x-14,y-204);g.lineTo(x,y-238);g.lineTo(x+14,y-204);g.lineTo(x+30,y-228);g.lineTo(x+46,y-196);g.closePath();g.fill();
  g.textAlign='center';g.textBaseline='middle';g.font="700 130px 'Shippori Mincho', 'Noto Serif CJK JP', serif";g.fillText('蔵',x,y+6);g.textBaseline='alphabetic'};
 const booklet=(color,foil,title)=>{
  const draw=withArt=>tex(700,984,(g,w,h)=>{g.fillStyle=color;g.fillRect(0,0,w,h);grain(g,w,h,16000,.1);if(!withArt)return;
   g.fillStyle=foil;g.textAlign='center';g.font=F(40,'d');g.fillText('Kura private vault',w/2,112);g.font=F(88,'d');g.fillText('PASSPORT',w/2,222);
   crest(g,w/2,h*.54,foil);g.textAlign='center';g.font=F(28,'d');g.fillText('Sample for',w/2,h-122);g.font=F(46,'d');g.fillText(title,w/2,h-62)});
  const skin=new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.85,envMapIntensity:.35});
  const art=draw(true),plain=draw(false),b=new T.Group();
  const front=slab(2.2,3.1,.04,.14,skin,art,plain,bookShape);front.position.z=.11;
  const back=slab(2.2,3.1,.04,.14,skin,plain,plain,bookShape);back.position.z=-.11;
  const pages=new T.Mesh(new T.BoxGeometry(2.12,2.98,.17),paper);pages.position.x=-.03;
  const spine=new T.Mesh(new T.BoxGeometry(.05,3.1,.27),skin);spine.position.x=-1.1;
  b.add(front,back,pages,spine);return b};
 passport=booklet('#a82a1c','#f3d9a4','Hanako Yamada');
 navy=booklet('#1d1830','#e2bd72','Taro Yamada');
 mustard=booklet('#dd9a3c','#fff4dc','Sakura Sato');
 sage=booklet('#8d9a86','#fbf8ee','Ren Tanaka');
 ivory=booklet('#ece4d3','#a87722','Yui Suzuki');

 const certTex=tex(1100,778,(g,w,h)=>{g.fillStyle='#f6efdc';g.fillRect(0,0,w,h);g.strokeStyle='#a83a12';
  for(let i=0;i<4;i++){g.lineWidth=i?1:6;g.strokeRect(30+i*9,30+i*9,w-60-i*18,h-60-i*18)}
  rosette(g,w/2,h/2,280,'rgba(160,120,40,.2)',22,14);g.fillStyle='#3a0f0a';g.textAlign='center';
  g.font=F(78,'d',600);g.fillText('Certificate',w/2,210);g.font=F(30);g.fillText('A sample record for',w/2,300);g.font=F(60,'d');g.fillText('Hanako Yamada',w/2,400);
  rosette(g,w/2,590,82,'#c4481a',20,12)});
 cert=slab(3.5,2.48,.03,.03,paper,certTex,certTex);

 seal=new T.Group();
 const wax=new T.MeshPhysicalMaterial({color:0x6e1208,roughness:.36,clearcoat:.7,clearcoatRoughness:.28,envMapIntensity:.35});
 const blob=new T.Shape();for(let i=0;i<=160;i++){const a=i/160*Math.PI*2,r=1.05+.055*Math.sin(a*5+1)+.035*Math.sin(a*11);blob[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}
 seal.add(new T.Mesh(new T.ExtrudeGeometry(blob,{depth:.14,bevelEnabled:true,bevelSize:.1,bevelThickness:.11,bevelSegments:8}).translate(0,0,-.07),wax));
 [[.76,.07],[.6,.022]].forEach(([r,w])=>{const m=new T.Mesh(new T.TorusGeometry(r,w,20,120),wax);m.position.z=.18;seal.add(m)});
 const glyph=tex(256,256,g=>{g.textAlign='center';g.textBaseline='middle';g.font="700 190px 'Shippori Mincho', 'Noto Serif CJK JP', serif";g.fillStyle='#3a0703';g.fillText('蔵',132,140);g.fillStyle='#e88a62';g.fillText('蔵',126,132)});
 const ch=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:glyph,transparent:true,roughness:.4,envMapIntensity:.4}));ch.position.z=.2;seal.add(ch);
 ripple=new T.Mesh(new T.RingGeometry(.96,1,96),new T.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:0,depthTest:false}));scene.add(ripple);
 scene.add(card,passport,cert,seal,navy,mustard,sage,ivory);
}

/* [x,y,z, rotX,rotY,rotZ, scale] per object, per scene */
const hide=[0,-9,-4,0,0,0,.01];
function layout(i,wide){
 const all={passport:hide,card:hide,cert:hide,seal:hide,navy:hide,mustard:hide,sage:hide,ivory:hide};
 const L=[
  {navy:[-1.95,-.1,-1.1,.05,.45,.24,.82],mustard:[1.45,.42,-1.1,.04,-.35,-.2,.8],passport:[-1.05,.15,-.4,.06,.38,.1,.92],card:[.55,-.35,.9,-.08,-.32,-.1,.95],seal:[1.82,-.85,2.7,.1,-.4,0,.54],cert:hide},
  {passport:hide,card:[0,-.05,.9,-.05,.2,-.06,1.16],seal:hide,cert:hide},
  {navy:doc===0?[-1.55,-.05,-.5,.03,.25,.13,.84]:hide,mustard:doc===0?[1.55,-.05,-.5,.03,-.3,-.13,.84]:hide,sage:doc===0?[-.75,.12,0,.03,.1,.06,.92]:hide,ivory:doc===0?[.8,.12,.1,.03,-.2,-.07,.92]:hide,passport:doc===0?[0,0,.7,.04,-.15,0,1.02]:hide,card:doc===1?[0,0,.6,.04,-.3,-.04,1.18]:hide,cert:doc===2?[0,0,.4,.03,-.25,.02,1.14]:hide,seal:hide},
  {passport:hide,card:hide,cert:hide,seal:hide},
  {passport:hide,card:hide,cert:hide,seal:[0,0,.6,.08,-.3,0,1.3]}][i];
 const th=Math.tan(16*Math.PI/180)*12, halfW=th*camera.aspect, sec=secs[i];
 const head=sec.querySelector('h1,h2'), foot=sec.querySelector('.foot');
 const side=innerWidth>=900&&innerHeight<=760&&i!==3;
 const y0=sec.getBoundingClientRect().top, top=side?84:head.getBoundingClientRect().bottom-y0-innerHeight*.04, bottom=foot.getBoundingClientRect().top-y0-16;
 const room=Math.max(bottom-top,160)/innerHeight*th*2;
 const tall=[3.15,2.5,3.15,1,2.6][i];
 const k=Math.min(wide?(side?1.15:.93):1, (side?halfW*.52:halfW)/(i?2.5:3.3), room/(tall*1.08));
 const ox=side?halfW*.44:0;
 const oy=th*(1-(top+bottom)/innerHeight);
 const out={},M=Object.assign({},all,L);for(const n in M){const v=M[n];out[n]=v===hide?v:[v[0]*k+ox*(1-v[2]*k/12),v[1]*k+oy*(1-v[2]*k/12),v[2]*k,v[3],v[4],v[5],v[6]*k]}
 return out;
}

let doc=0,lock=0,target=0,mx=0,my=0,t0=performance.now(),last=t0;
const secs=[...root.querySelectorAll('main > section')];
function active(){const mid=innerHeight/2;let best=0,d=1e9;secs.forEach((s,i)=>{const r=s.getBoundingClientRect(),v=Math.abs(r.top+r.height/2-mid);if(v<d){d=v;best=i}});return best}
function size(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
let first=true;
function frame(now){
 if(dead)return;
 const dt=Math.min((now-last)/1000,.1);last=now;const t=(now-t0)/1000;
 const i=active();root.dataset.s=i;const wide=innerWidth>760,to=layout(i,wide),objs={passport,card,cert,seal,navy,mustard,sage,ivory};
 const e=(first||still)?1:1-Math.pow(.004,dt);
 let n=0;for(const name in objs){const o=objs[name],v=to[name];n++;
  const bob=still?0:Math.sin(t*.9+n*1.7)*.07, sway=still?0:Math.sin(t*.5+n)*.09;
  o.position.x+=(v[0]-o.position.x)*e;
  o.userData.y=(o.userData.y||0)+(v[1]-(o.userData.y||0))*e;o.position.y=o.userData.y+bob;
  o.position.z+=(v[2]-o.position.z)*e;
  const r=o.userData.r||(o.userData.r=[v[3],v[4],v[5]]);for(let a=0;a<3;a++)r[a]+=(v[3+a]-r[a])*e;
  o.rotation.set(r[0]+my*.18,r[1]+sway+mx*.32,r[2]);
  const s=o.scale.x+(v[6]-o.scale.x)*e;o.scale.setScalar(first?v[6]:s);o.visible=o.scale.x>.05}
 const onCard=i===1&&target===1;
 stamp=onCard?(still?1:Math.min(1,stamp+dt/.5)):0;
 if(onCard){card.updateMatrixWorld();const fall=1-stamp*stamp*stamp, sc=card.scale.x;
  seal.visible=true;seal.scale.setScalar(sc*.5*(1+fall*1.4));
  seal.position.copy(card.localToWorld(new T.Vector3(1.05,-.55,.22+fall*2.2)));seal.quaternion.copy(card.quaternion);seal.userData.y=seal.position.y;
  const age=(stamp>=1)?(ripple.userData.age=(ripple.userData.age||0)+dt):(ripple.userData.age=0);
  ripple.position.copy(seal.position);ripple.scale.setScalar(sc*(.6+age*3));ripple.material.opacity=stamp>=1&&!still?Math.max(0,.8-age*1.4):0}
 else{ripple.material.opacity=0}
 if(lock!==target&&(!target||stamp>=1||i!==1)){lock=still?target:Math.max(0,Math.min(1,lock+(target>lock?1:-1)*dt/.9));drawCard(cardCtx,1012,638,lock);cardTex.needsUpdate=true}
 first=false;renderer.render(scene,camera);raf=requestAnimationFrame(frame);
}
on(window,'resize',size);
on(window,'pointermove',e=>{if(still)return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
on(root.querySelector('#lockBtn'),'click',e=>{target=target?0:1;e.currentTarget.textContent=target?'Unlock the card':'Lock the card';
 root.querySelector('#lockState').textContent=`The card is ${target?'locked':'unlocked'}. This is a visual demonstration with made-up data.`});
root.querySelectorAll('[data-doc]').forEach(b=>on(b,'click',()=>{doc=+b.dataset.doc;root.querySelectorAll('[data-doc]').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
const fonts=document.fonts?Promise.race([Promise.all([document.fonts.load("400 40px 'Young Serif'"),document.fonts.load("400 40px 'Nothing You Could Do'"),document.fonts.load("700 40px 'Shippori Mincho'","蔵"),document.fonts.load("500 20px Poppins"),document.fonts.load("600 20px Poppins"),document.fonts.load("800 40px Poppins")]),new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
fonts.catch(()=>{}).then(()=>{if(dead)return;size();build();raf=requestAnimationFrame(frame)});
return ()=>{dead=true;cancelAnimationFrame(raf);offs.forEach(f=>f());
 scene.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.dispose())});
 texs.forEach(t=>t.dispose());if(scene.environment)scene.environment.dispose();env.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
 renderer.dispose();renderer.forceContextLoss()}
}
